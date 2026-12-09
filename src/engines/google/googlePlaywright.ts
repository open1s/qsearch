import { existsSync } from 'node:fs';
import { AppConfig, checkPlaywrightModeConfiguration, config, getEffectiveSearchMode } from '../../config.js';
import { SearchResult } from '../../types.js';
import { getSystemBrowserCandidates } from '../../utils/browserPaths.js';
import { loadPlaywrightClient, PlaywrightModule } from '../../utils/playwrightClient.js';
import {
    buildGoogleScholarSearchUrl,
    buildGoogleSearchUrl,
    GOOGLE_MAX_RESULTS,
    GOOGLE_SCHOLAR_MAX_RESULTS,
    resolveGoogleProxyUrl
} from './googleHttp.js';
import { parseGoogleResultUrl, parseScholarResultUrl } from './htmlText.js';

// Playwright fallback for the Google engines. Google deprecated the no-JS HTML
// results page (2025), so from IPs it does not trust the plain HTTP request
// only returns a JS interstitial. A real browser still gets results, so both
// Google engines follow the Bing pattern: HTTP request first, browser fallback
// when the request is blocked or empty (SEARCH_MODE=auto), or forced browser
// (SEARCH_MODE=playwright).
//
// The browser must run headed: Google's bot scoring flags headless Chrome no
// matter how the context is patched, and every headless probe lands on the
// /sorry/ captcha, while the same binary headed through the same proxy passes
// the enterprise reCAPTCHA automatically. Set QSEARCH_GOOGLE_HEADLESS=true to
// force headless anyway; on display-less machines the launch falls back to
// headless on its own.
//
// Unlike Bing, this path launches a dedicated ephemeral browser instead of the
// shared pooled one: the shared browser process bakes its proxy into launch
// args (global USE_PROXY/PROXY_URL), and the Google engines need their own
// proxy (QSEARCH_GOOGLE_PROXY_URL / GOOGLE_PROXY_URL / http_proxy), which
// cannot coexist with a different global proxy in one process.

export type GooglePlaywrightSearch = (query: string, limit: number) => Promise<SearchResult[]>;
export type GoogleSyncGateResolver = (gateUrl: string) => Promise<string | undefined>;

type RawPlaywrightResult = {
    title: string;
    url: string;
    description: string;
};

const GOOGLE_CONSENT_COOKIE = {
    name: 'CONSENT',
    value: 'YES+cb.20220419-08-p0.en+FX+700',
    domain: '.google.com',
    path: '/'
};

// No userAgent override: a hardcoded UA drifts out of sync with the real
// browser binary, and Google cross-checks the UA header against
// navigator.userAgentData brands — a mismatch is a bot signal on its own.
const GOOGLE_BROWSER_CONTEXT_OPTIONS = {
    locale: 'en-US',
    viewport: { width: 1920, height: 1080 },
    deviceScaleFactor: 1,
    colorScheme: 'light'
};

// Compact version of the Bing anti-detection script; a string so no build
// transform can inject helpers into the page context.
const GOOGLE_STEALTH_INIT_SCRIPT = `
    Object.defineProperty(navigator, 'webdriver', { get: () => false });
    if (navigator.__proto__ && navigator.__proto__.webdriver !== undefined) {
        delete navigator.__proto__.webdriver;
    }
    Object.defineProperty(navigator, 'languages', { get: () => ['en-US', 'en'] });
    Object.defineProperty(navigator, 'platform', { get: () => 'MacIntel' });
    Object.defineProperty(navigator, 'hardwareConcurrency', { get: () => 8 });
    if (!window.chrome) {
        window.chrome = {
            app: { InstallState: 'installed', RunningState: 'running', getDetails: () => null, getIsInstalled: () => false },
            runtime: {}
        };
    }
`;

// Result titles are anchors wrapping an <h3>; snippets are the VwiC3b blocks
// that follow each title anchor in document order.
// Exported for tests: the scripts run inside the page context, so unit tests
// can execute them against fixture DOM.
export const GOOGLE_WEB_EXTRACT_SCRIPT = `() => {
    const matches = [...document.querySelectorAll('a h3')]
        .map((h3) => ({ h3, anchor: h3.closest('a') }))
        .filter((match) => match.anchor);
    const snippetEls = [...document.querySelectorAll('.VwiC3b, .s3v9rd, [data-sncf]')];
    const results = [];
    const seen = new Set();
    for (let index = 0; index < matches.length; index++) {
        const { h3, anchor } = matches[index];
        const href = anchor.href || '';
        if (!/^https?:/i.test(href) || seen.has(href)) {
            continue;
        }
        seen.add(href);
        const next = matches[index + 1] ? matches[index + 1].anchor : null;
        let snippet = '';
        for (const el of snippetEls) {
            const afterAnchor = anchor.compareDocumentPosition(el) & Node.DOCUMENT_POSITION_FOLLOWING;
            const beforeNext = !next || (el.compareDocumentPosition(next) & Node.DOCUMENT_POSITION_FOLLOWING);
            if (afterAnchor && beforeNext) {
                snippet = (el.textContent || '').replace(/\\s+/g, ' ').trim();
                break;
            }
        }
        results.push({
            title: (h3.textContent || '').replace(/\\s+/g, ' ').trim(),
            url: href,
            description: snippet
        });
    }
    return results;
}`;

export const GOOGLE_SCHOLAR_EXTRACT_SCRIPT = `() => {
    const results = [];
    const seen = new Set();
    for (const h3 of document.querySelectorAll('.gs_rt')) {
        const anchor = h3.querySelector('a');
        if (!anchor) {
            continue;
        }
        const href = anchor.href || '';
        if (!/^https?:/i.test(href) || seen.has(href)) {
            continue;
        }
        seen.add(href);
        const container = h3.closest('.gs_ri') || h3.parentElement;
        const authorLine = container ? ((container.querySelector('.gs_a') || {}).textContent || '').trim() : '';
        const snippet = container ? ((container.querySelector('.gs_rs') || {}).textContent || '').trim() : '';
        results.push({
            title: (h3.textContent || '').replace(/\\s+/g, ' ').trim(),
            url: href,
            description: [authorLine, snippet].filter(Boolean).join(' | ')
        });
    }
    return results;
}`;

const CAPTCHA_BODY_PATTERN = /unusual traffic|g-recaptcha|gs_captcha|detected unusual/i;
const SORRY_URL_PATTERN = /\/sorry\//;

function getGoogleUiTimeoutMs(): number {
    return Math.min(config.playwrightNavigationTimeoutMs, 15000);
}

// Headed by default (see the file header); QSEARCH_GOOGLE_HEADLESS=true forces
// headless for environments that accept the captcha risk.
function resolveGoogleHeadless(): boolean {
    const explicit = process.env.QSEARCH_GOOGLE_HEADLESS ?? process.env.GOOGLE_HEADLESS;
    if (explicit !== undefined && explicit.trim() !== '') {
        return !['1', 'true', 'yes'].includes(explicit.trim().toLowerCase());
    }
    return false;
}

function buildGoogleProxyOption(): { server: string; username?: string; password?: string } | undefined {
    const proxyUrl = resolveGoogleProxyUrl();
    if (!proxyUrl) {
        return undefined;
    }
    try {
        const parsed = new URL(proxyUrl);
        return {
            server: `${parsed.protocol}//${parsed.hostname}${parsed.port ? `:${parsed.port}` : ''}`,
            username: parsed.username ? decodeURIComponent(parsed.username) : undefined,
            password: parsed.password ? decodeURIComponent(parsed.password) : undefined
        };
    } catch (error) {
        console.warn(`Invalid Google proxy URL "${proxyUrl}", launching the browser without a proxy:`, error);
        return undefined;
    }
}

// Same resolution order as checkPlaywrightModeConfiguration: explicit path,
// client-bundled browser, then system Chrome/Edge.
function resolveBrowserExecutablePath(playwright: PlaywrightModule): string | undefined {
    if (config.playwrightExecutablePath && existsSync(config.playwrightExecutablePath)) {
        return config.playwrightExecutablePath;
    }
    try {
        const bundled = (playwright.chromium as unknown as { executablePath?: () => string }).executablePath?.();
        if (bundled && existsSync(bundled)) {
            return bundled;
        }
    } catch {
        // Bundled browser not installed; fall through to system candidates.
    }
    for (const candidate of getSystemBrowserCandidates()) {
        if (existsSync(candidate)) {
            return candidate;
        }
    }
    return undefined;
}

function asBrowserUnavailableError(error: Error): Error {
    (error as Error & { code?: string }).code = 'browser_unavailable';
    return error;
}

type GooglePlaywrightBrowser = Awaited<ReturnType<PlaywrightModule['chromium']['launch']>>;
type GooglePlaywrightContext = Awaited<ReturnType<GooglePlaywrightBrowser['newContext']>>;
type GooglePlaywrightPage = Awaited<ReturnType<GooglePlaywrightContext['newPage']>>;

const GOOGLE_GOTO_URL_PATTERN = /\/\/www\.google\.com\/goto\?/;

// Google's current UI wraps result links in encrypted /goto redirects instead
// of the old plaintext /url?q=. The wrapper endpoint answers a plain 302 with
// the real target in Location — but only to requests that look like an actual
// click (Referer + Sec-Fetch headers); without them it serves a JS
// interstitial page with no recoverable target.
async function resolveGoogleGotoRedirects(context: GooglePlaywrightContext, rawResults: RawPlaywrightResult[]): Promise<void> {
    const wrapped = rawResults.filter((raw) => GOOGLE_GOTO_URL_PATTERN.test(raw.url));
    if (wrapped.length === 0) {
        return;
    }
    const resolveOnce = async (raw: RawPlaywrightResult): Promise<boolean> => {
        try {
            const response = await context.request.fetch(raw.url, {
                maxRedirects: 0,
                timeout: 10000,
                headers: {
                    'referer': 'https://www.google.com/',
                    'sec-fetch-mode': 'navigate',
                    'sec-fetch-dest': 'document',
                    'sec-fetch-site': 'same-origin',
                    'sec-fetch-user': '?1',
                    'upgrade-insecure-requests': '1'
                }
            });
            const location = response.headers()['location'];
            if (location && /^https?:/i.test(location)) {
                raw.url = new URL(location, raw.url).toString();
                return true;
            }
        } catch {
            // Fall through to the retry / keep the wrapper URL.
        }
        return false;
    };

    await Promise.all(wrapped.map(resolveOnce));
    // The endpoint intermittently serves its JS interstitial instead of the
    // 302; one spaced retry recovers most of those.
    const unresolved = wrapped.filter((raw) => GOOGLE_GOTO_URL_PATTERN.test(raw.url));
    if (unresolved.length > 0) {
        await new Promise((resolve) => setTimeout(resolve, 750));
        await Promise.all(unresolved.map(resolveOnce));
    }
}

type GoogleBrowserSession = {
    browser: GooglePlaywrightBrowser;
    context: GooglePlaywrightContext;
    page: GooglePlaywrightPage;
};

// Shared browser bootstrap for both the results search and the verification
// gate solver: same binary, proxy, stealth patch and consent cookie.
async function openGoogleBrowserSession(playwright: PlaywrightModule): Promise<GoogleBrowserSession> {
    const executablePath = resolveBrowserExecutablePath(playwright);
    if (!executablePath) {
        throw asBrowserUnavailableError(new Error(
            'No usable browser binary was found for the Google Playwright fallback: PLAYWRIGHT_EXECUTABLE_PATH is unset, the Playwright client has no installed bundled browser, and no system Chrome/Edge was detected.'
        ));
    }

    const browser = await launchGoogleBrowser(playwright, executablePath);
    try {
        const context = await browser.newContext(GOOGLE_BROWSER_CONTEXT_OPTIONS);
        await context.addCookies([GOOGLE_CONSENT_COOKIE]);
        const page = await context.newPage();
        await page.addInitScript(GOOGLE_STEALTH_INIT_SCRIPT);
        return { browser, context, page };
    } catch (error) {
        await browser.close().catch(() => undefined);
        throw error;
    }
}

async function launchGoogleBrowser(playwright: PlaywrightModule, executablePath: string): Promise<GooglePlaywrightBrowser> {
    const launchOptions = {
        executablePath,
        proxy: buildGoogleProxyOption(),
        args: [
            '--no-sandbox',
            '--disable-setuid-sandbox',
            '--disable-blink-features=AutomationControlled',
            '--disable-quic',
            '--disable-dev-shm-usage',
            '--no-first-run',
            '--disable-gpu',
            // Keep the headed window out of the way without hiding it from the OS.
            '--window-position=2400,2400'
        ]
    };
    const headless = resolveGoogleHeadless();
    try {
        return await playwright.chromium.launch({ ...launchOptions, headless });
    } catch (error) {
        if (headless) {
            throw error;
        }
        // Headed Chrome cannot start without a display (servers, CI): retry headless.
        console.warn('Headed Google browser launch failed, retrying headless:', error);
        return await playwright.chromium.launch({ ...launchOptions, headless: true });
    }
}

// Google fronts results with interstitials that clear on their own in a real
// browser: the enterprise reCAPTCHA scores the session and redirects back to
// the results page a few seconds later. Wait through that cycle instead of
// extracting from the gate page, reloading when a challenge refuses to clear.
async function waitForGoogleResults(page: GooglePlaywrightPage, waitSelector: string, label: string): Promise<void> {
    const challengeTimeoutMs = Math.max(getGoogleUiTimeoutMs(), 20000);
    const maxReloads = 2;

    for (let attempt = 0; ; attempt++) {
        if (SORRY_URL_PATTERN.test(page.url())) {
            if (attempt >= maxReloads) {
                throw new Error(`${label} is rate limited or blocked (captcha/sorry page)`);
            }
            const cleared = await page.waitForURL((url: URL) => !SORRY_URL_PATTERN.test(String(url)), { timeout: challengeTimeoutMs }).then(() => true).catch(() => false);
            if (!cleared) {
                await page.reload({ waitUntil: 'domcontentloaded', timeout: config.playwrightNavigationTimeoutMs }).catch(() => undefined);
            }
            continue;
        }

        const found = await page.waitForSelector(waitSelector, { timeout: challengeTimeoutMs }).then(() => true).catch(() => false);
        if (found) {
            return;
        }
        if (SORRY_URL_PATTERN.test(page.url())) {
            continue; // redirected to a challenge while waiting for results
        }
        const bodyText = (await page.locator('body').textContent().catch(() => '')) || '';
        if (CAPTCHA_BODY_PATTERN.test(bodyText)) {
            throw new Error(`${label} is rate limited or blocked (captcha/sorry page)`);
        }
        return; // genuinely empty page; let extraction report zero results
    }
}

async function runPlaywrightSearch(
    searchUrl: string,
    waitSelector: string,
    extractScript: string,
    mapResult: (raw: RawPlaywrightResult) => SearchResult | undefined,
    label: string,
    limit: number
): Promise<SearchResult[]> {
    const playwright = await loadPlaywrightClient();
    if (!playwright) {
        throw asBrowserUnavailableError(new Error(
            'Playwright client is not available. Install `playwright`/`playwright-core` manually or configure PLAYWRIGHT_MODULE_PATH.'
        ));
    }

    const { browser, context, page } = await openGoogleBrowserSession(playwright);

    try {
        await page.goto(searchUrl, {
            waitUntil: 'domcontentloaded',
            timeout: Math.max(config.playwrightNavigationTimeoutMs, 30000)
        });

        // EU consent interstitial: accept it and continue when it appears.
        if (String(page.url()).includes('consent.google.com')) {
            const acceptButton = page.locator('button:has-text("Accept all"), button:has-text("I agree")').first();
            if (await acceptButton.isVisible().catch(() => false)) {
                await acceptButton.click({ timeout: 5000 }).catch(() => undefined);
                await page.waitForLoadState('domcontentloaded', { timeout: getGoogleUiTimeoutMs() }).catch(() => undefined);
            }
        }

        await waitForGoogleResults(page, waitSelector, label);

        // Playwright does not auto-invoke a function-valued string expression
        // (unlike a real function argument), so call the extract explicitly.
        const rawResults = (await page.evaluate(`(${extractScript})()`)) as RawPlaywrightResult[];
        await resolveGoogleGotoRedirects(context, Array.isArray(rawResults) ? rawResults : []);

        const results: SearchResult[] = [];
        const seenUrls = new Set<string>();
        for (const raw of Array.isArray(rawResults) ? rawResults : []) {
            const mapped = mapResult(raw);
            if (!mapped || seenUrls.has(mapped.url)) {
                continue;
            }
            seenUrls.add(mapped.url);
            results.push(mapped);
            if (results.length >= limit) {
                break;
            }
        }
        return results;
    } finally {
        await browser.close().catch(() => undefined);
    }
}

const GOOGLE_SYNC_GATE_SIGNED_URL_PATTERN = /[?&]sgst=/;
const GOOGLE_SYNC_GATE_TIMEOUT_MS = 25000;

// Google Scholar's sgsync gate is a plain HTML page whose obfuscated inline
// program redirects the browser to a sgst-signed results URL. A real browser
// runs that program; the signed URL it lands on is then readable by the plain
// HTTP client, which is how Scholar results are reached from an IP Google does
// not trust. The browser itself cannot load the signed URL (Scholar answers it
// with /sorry), so the HTML is fetched through the browser's request context,
// which carries the cookie the gate has just set.
export async function runGoogleSyncGateResolver(gateUrl: string): Promise<string | undefined> {
    const playwright = await loadPlaywrightClient();
    if (!playwright) {
        throw asBrowserUnavailableError(new Error(
            'Playwright client is not available. Install `playwright`/`playwright-core` manually or configure PLAYWRIGHT_MODULE_PATH.'
        ));
    }

    const { browser, context, page } = await openGoogleBrowserSession(playwright);
    try {
        let signedUrl = '';
        page.on('response', (response: { url: () => string }) => {
            const url = response.url();
            if (!signedUrl && GOOGLE_SYNC_GATE_SIGNED_URL_PATTERN.test(url)) {
                signedUrl = url;
            }
        });

        await page.goto(gateUrl, {
            waitUntil: 'domcontentloaded',
            timeout: Math.max(config.playwrightNavigationTimeoutMs, 30000)
        });

        const deadline = Date.now() + GOOGLE_SYNC_GATE_TIMEOUT_MS;
        while (!signedUrl && Date.now() < deadline) {
            if (SORRY_URL_PATTERN.test(page.url())) {
                return undefined; // the gate escalated to a hard block
            }
            await new Promise((resolve) => setTimeout(resolve, 250));
        }

        if (!signedUrl) {
            return undefined;
        }

        const response = await context.request.get(signedUrl, {
            maxRedirects: 5,
            timeout: GOOGLE_SYNC_GATE_TIMEOUT_MS
        });
        if (SORRY_URL_PATTERN.test(response.url())) {
            return undefined;
        }
        return (await response.text()) || undefined;
    } finally {
        await browser.close().catch(() => undefined);
    }
}

async function runGoogleWebPlaywrightSearch(query: string, limit: number): Promise<SearchResult[]> {
    const maxResults = Math.min(limit, GOOGLE_MAX_RESULTS);
    return runPlaywrightSearch(
        buildGoogleSearchUrl(query, maxResults),
        'a h3',
        GOOGLE_WEB_EXTRACT_SCRIPT,
        (raw) => {
            const url = parseGoogleResultUrl(raw.url);
            if (!url) {
                return undefined;
            }
            return {
                title: raw.title || new URL(url).hostname,
                url,
                description: raw.description.slice(0, 500),
                source: new URL(url).hostname,
                engine: 'google'
            };
        },
        'Google web search',
        maxResults
    );
}

async function runGoogleScholarPlaywrightSearch(query: string, limit: number): Promise<SearchResult[]> {
    const maxResults = Math.min(limit, GOOGLE_SCHOLAR_MAX_RESULTS);
    return runPlaywrightSearch(
        buildGoogleScholarSearchUrl(query, maxResults),
        '.gs_rt',
        GOOGLE_SCHOLAR_EXTRACT_SCRIPT,
        (raw) => {
            const url = parseScholarResultUrl(raw.url);
            if (!url) {
                return undefined;
            }
            return {
                title: raw.title || new URL(url).hostname,
                url,
                description: raw.description.slice(0, 500),
                source: new URL(url).hostname,
                engine: 'googlescholar'
            };
        },
        'Google Scholar search',
        maxResults
    );
}

let googleWebPlaywrightSearch: GooglePlaywrightSearch = runGoogleWebPlaywrightSearch;
let googleScholarPlaywrightSearch: GooglePlaywrightSearch = runGoogleScholarPlaywrightSearch;
let googleSyncGateResolver: GoogleSyncGateResolver = runGoogleSyncGateResolver;

export function resolveGoogleSyncGateHtml(gateUrl: string): Promise<string | undefined> {
    return googleSyncGateResolver(gateUrl);
}

export function searchGoogleWithPlaywright(query: string, limit: number): Promise<SearchResult[]> {
    return googleWebPlaywrightSearch(query, limit);
}

export function searchGoogleScholarWithPlaywright(query: string, limit: number): Promise<SearchResult[]> {
    return googleScholarPlaywrightSearch(query, limit);
}

export function __setGooglePlaywrightSearchForTests(impl?: { web?: GooglePlaywrightSearch; scholar?: GooglePlaywrightSearch }): void {
    googleWebPlaywrightSearch = impl?.web ?? runGoogleWebPlaywrightSearch;
    googleScholarPlaywrightSearch = impl?.scholar ?? runGoogleScholarPlaywrightSearch;
}

export function __setGoogleSyncGateResolverForTests(impl?: GoogleSyncGateResolver): void {
    googleSyncGateResolver = impl ?? runGoogleSyncGateResolver;
}

// Shared mode dispatch for both Google engines, mirroring the Bing engine:
// forced request/playwright are honored as-is, auto runs HTTP first and falls
// back to the browser when the request is blocked or returns nothing.
export async function runGoogleSearchWithModeFallback(
    label: string,
    options: { searchMode?: AppConfig['searchMode'] } | undefined,
    httpSearch: () => Promise<SearchResult[]>,
    playwrightSearch: () => Promise<SearchResult[]>
): Promise<SearchResult[]> {
    const effectiveSearchMode = options?.searchMode ?? getEffectiveSearchMode(config);

    if (effectiveSearchMode === 'playwright') {
        const availability = checkPlaywrightModeConfiguration(config);
        if (!availability.available) {
            throw asBrowserUnavailableError(new Error(
                `Playwright mode is required but the Playwright configuration is invalid: ${availability.reason}`
            ));
        }
        return playwrightSearch();
    }

    if (effectiveSearchMode === 'request') {
        return httpSearch();
    }

    try {
        const results = await httpSearch();
        if (results.length > 0) {
            return results;
        }
        console.warn(`Request-based ${label} returned no results, falling back to Playwright mode`);
    } catch (requestError) {
        console.warn(`Request-based ${label} failed, falling back to Playwright mode:`, requestError);
    }
    return playwrightSearch();
}
