import type { AxiosRequestConfig, AxiosResponse } from 'axios';
import { HttpsProxyAgent } from 'https-proxy-agent';
import {
    __setGoogleHttpGetForTests,
    DEFAULT_GOOGLE_PROXY_URL,
    parseGoogleSearchHtml,
    resolveGoogleProxyUrl,
    searchGoogle
} from '../engines/google/index.js';
import { createQSearchRuntime } from '../runtime/createRuntime.js';
import { SearchResult } from '../types.js';

const PROXY_ENV_NAMES = [
    'QSEARCH_GOOGLE_PROXY_URL',
    'GOOGLE_PROXY_URL',
    'http_proxy',
    'https_proxy',
    'HTTP_PROXY',
    'HTTPS_PROXY'
];

// Realistic Google SERP fixture: two organic results (one via /url?q= wrapper),
// one internal Google link, one private-network link, and one duplicate URL.
const SERP_FIXTURE = `<!doctype html><html><body><div id="search">
<div class="g Ww4FFb">
  <div><span><a href="https://sqlite.org/wal.html" data-ved="2ahUKEwj"><h3 class="LC20lb MBeuO DKV0Md">Write-Ahead Logging</h3></a></span></div>
  <div class="VwiC3b yXK7lf MUxGbd yDYNvb lyLwlc">The default method by which SQLite <em>implements</em> atomic commit is a rollback journal.</div>
</div>
<div class="g Ww4FFb">
  <div><span><a href="/url?q=https%3A%2F%2Fexample.com%2Fwal-guide&amp;sa=U&amp;ved=2ahUKEwj"><h3 class="LC20lb">SQLite WAL Guide</h3></a></span></div>
  <div class="VwiC3b MUxGbd">A practical guide to enabling write-ahead logging.</div>
</div>
<div class="g">
  <a href="https://www.google.com/search?q=related+searches"><h3 class="LC20lb">Related searches</h3></a>
</div>
<div class="g">
  <a href="http://127.0.0.1/admin"><h3>Private admin</h3></a>
</div>
<div class="g">
  <a href="https://sqlite.org/wal.html#section"><h3>Duplicate WAL</h3></a>
</div>
</div></body></html>`;

function assert(condition: unknown, message: string): asserts condition {
    if (!condition) {
        throw new Error(message);
    }
}

function assertEqual<T>(actual: T, expected: T, label: string): void {
    if (actual !== expected) {
        throw new Error(`${label}: expected ${String(expected)}, got ${String(actual)}`);
    }
}

async function assertThrows(promise: Promise<unknown>, needle: string, label: string): Promise<void> {
    try {
        await promise;
    } catch (error) {
        const message = error instanceof Error ? error.message : String(error);
        if (!message.includes(needle)) {
            throw new Error(`${label}: expected error containing "${needle}", got "${message}"`);
        }
        return;
    }
    throw new Error(`${label}: expected an error but none was thrown`);
}

function htmlResponse(html: string, responseUrl?: string): AxiosResponse {
    return {
        data: html,
        status: 200,
        statusText: 'OK',
        headers: {},
        config: { headers: {} } as AxiosResponse['config'],
        ...(responseUrl ? { request: { res: { responseUrl } } } : {})
    };
}

// Clear every proxy-related env var, apply the given overrides, restore afterwards.
async function withEnv<T>(env: Record<string, string | undefined>, fn: () => Promise<T> | T): Promise<T> {
    const saved = new Map<string, string | undefined>();
    for (const name of PROXY_ENV_NAMES) {
        saved.set(name, process.env[name]);
    }
    try {
        for (const name of PROXY_ENV_NAMES) {
            delete process.env[name];
        }
        for (const [name, value] of Object.entries(env)) {
            if (value !== undefined) {
                process.env[name] = value;
            }
        }
        return await fn();
    } finally {
        for (const [name, value] of saved) {
            if (value === undefined) {
                delete process.env[name];
            } else {
                process.env[name] = value;
            }
        }
    }
}

async function testProxyResolution(): Promise<void> {
    await withEnv({}, () => {
        assertEqual(resolveGoogleProxyUrl(), DEFAULT_GOOGLE_PROXY_URL, 'built-in default proxy');
    });
    await withEnv({ GOOGLE_PROXY_URL: 'http://proxy-a:1' }, () => {
        assertEqual(resolveGoogleProxyUrl(), 'http://proxy-a:1', 'GOOGLE_PROXY_URL override');
    });
    await withEnv({
        GOOGLE_PROXY_URL: 'http://proxy-a:1',
        QSEARCH_GOOGLE_PROXY_URL: 'http://proxy-b:2'
    }, () => {
        assertEqual(resolveGoogleProxyUrl(), 'http://proxy-b:2', 'QSEARCH_GOOGLE_PROXY_URL wins');
    });
    await withEnv({ http_proxy: 'http://proxy-c:3' }, () => {
        assertEqual(resolveGoogleProxyUrl(), 'http://proxy-c:3', 'generic http_proxy fallback');
    });
    await withEnv({ GOOGLE_PROXY_URL: 'direct' }, () => {
        assertEqual<string | undefined>(resolveGoogleProxyUrl(), undefined, 'direct disables proxy');
    });
    await withEnv({ GOOGLE_PROXY_URL: 'OFF' }, () => {
        assertEqual<string | undefined>(resolveGoogleProxyUrl(), undefined, 'OFF disables proxy');
    });

    console.log('✓ Google proxy resolution');
}

async function testSearchRequestAndMapping(): Promise<void> {
    let requestedUrl = '';
    let requestedOptions: AxiosRequestConfig | undefined;
    __setGoogleHttpGetForTests(async (url, options) => {
        requestedUrl = url;
        requestedOptions = options;
        return htmlResponse(SERP_FIXTURE);
    });

    const results = await withEnv({}, async () => searchGoogle('sqlite wal 中文', 5));
    const headers = (requestedOptions?.headers ?? {}) as Record<string, string>;

    assertEqual(
        requestedUrl,
        'https://www.google.com/search?q=sqlite+wal+%E4%B8%AD%E6%96%87&num=5&hl=en&filter=0',
        'search URL with encoded query and num param'
    );
    assert(headers['User-Agent'].includes('Mozilla/5.0'), 'browser-like User-Agent');
    assertEqual(headers['Accept-Language'], 'en-US,en;q=0.9', 'Accept-Language header');
    assertEqual(requestedOptions?.timeout, 15000, 'request timeout');
    assertEqual(requestedOptions?.maxRedirects, 5, 'follows redirects');
    assertEqual(requestedOptions?.responseType, 'text', 'HTML response type');
    assertEqual(requestedOptions?.maxContentLength, 5 * 1024 * 1024, 'response size limit');
    assert(requestedOptions?.httpAgent instanceof HttpsProxyAgent, 'request goes through the Google proxy');

    assertEqual(results.length, 2, 'mapped result count after filtering and dedupe');
    assertEqual(results[0].title, 'Write-Ahead Logging', 'title');
    assertEqual(results[0].url, 'https://sqlite.org/wal.html', 'url');
    assertEqual(results[0].source, 'sqlite.org', 'source');
    assertEqual(results[0].engine, 'google', 'engine name');
    assertEqual(
        results[0].description,
        'The default method by which SQLite implements atomic commit is a rollback journal.',
        'snippet with tags stripped'
    );
    assertEqual(results[1].url, 'https://example.com/wal-guide', '/url?q= wrapper resolved');
    assertEqual(results[1].title, 'SQLite WAL Guide', 'wrapper title');
    assertEqual(results[1].description, 'A practical guide to enabling write-ahead logging.', 'wrapper snippet');

    console.log('✓ Google request and mapping');
}

async function testCaptchaDetection(): Promise<void> {
    // searchMode 'request' keeps the captcha error from being swallowed by the
    // auto-mode Playwright fallback (mirrors the Bing block-detection tests).
    __setGoogleHttpGetForTests(async () => htmlResponse(
        '<html><body>Our systems have detected unusual traffic from your computer network.</body></html>'
    ));
    await assertThrows(searchGoogle('blocked', 5, { searchMode: 'request' }), 'captcha', 'captcha body detection');

    __setGoogleHttpGetForTests(async () => htmlResponse(
        '<html><body></body></html>',
        'https://www.google.com/sorry/index?continue=https://www.google.com/search%3Fq%3Dtest'
    ));
    await assertThrows(searchGoogle('sorry', 5, { searchMode: 'request' }), 'captcha', 'sorry redirect detection');

    __setGoogleHttpGetForTests(async () => ({
        data: '',
        status: 429,
        statusText: 'Too Many Requests',
        headers: {},
        config: { headers: {} } as AxiosResponse['config']
    }));
    await assertThrows(searchGoogle('rate limited', 5, { searchMode: 'request' }), 'captcha', '429 status detection');

    console.log('✓ Google captcha detection');
}

async function testLimitClampAndEmptyInputs(): Promise<void> {
    let requestedUrl = '';
    __setGoogleHttpGetForTests(async (url) => {
        requestedUrl = url;
        return htmlResponse('<html><body></body></html>');
    });

    // 'request' keeps the empty stub page from triggering a live Playwright fallback.
    await searchGoogle('clamp', 75, { searchMode: 'request' });
    assert(requestedUrl.includes('num=20'), 'num clamped to Google maximum');

    assertEqual((await searchGoogle('zero', 0)).length, 0, 'zero limit returns nothing');
    assertEqual(parseGoogleSearchHtml('', 10).length, 0, 'empty html returns nothing');
    assertEqual(parseGoogleSearchHtml('<html><body>no results</body></html>', 10).length, 0, 'result-less html returns nothing');

    console.log('✓ Google limit clamp and empty inputs');
}

async function testDefaultRuntimeRegistration(): Promise<void> {
    __setGoogleHttpGetForTests(async () => htmlResponse(SERP_FIXTURE));

    const runtime = createQSearchRuntime();
    const result = await runtime.services.search.execute({
        query: 'runtime registration',
        engines: ['google'],
        limit: 5
    });

    assertEqual(result.partialFailures.length, 0, 'default runtime partial failures');
    assertEqual(result.totalResults, 2, 'default runtime result count');
    assertEqual(result.results[0].engine, 'google', 'default runtime engine registration');

    console.log('✓ Google default runtime registration');
}

async function testLiveGoogleSearch(): Promise<void> {
    __setGoogleHttpGetForTests();

    let results: SearchResult[];
    try {
        results = await searchGoogle('typescript compiler', 5);
    } catch (error) {
        const message = error instanceof Error ? error.message : String(error);
        if (message.includes('captcha') || message.includes('rate limited')) {
            console.log(`SKIP: Google live search blocked (captcha): ${message}`);
            return;
        }
        throw error;
    }

    if (results.length === 0) {
        console.log('SKIP: Google live search returned no parsable results (layout change or consent page)');
        return;
    }

    for (const result of results) {
        assert(result.url.startsWith('http'), 'live result url is http(s)');
        assertEqual(result.engine, 'google', 'live result engine');
    }
    console.log(`✓ Google live search (${results.length} results)`);
}

async function main(): Promise<void> {
    try {
        await testProxyResolution();
        await testSearchRequestAndMapping();
        await testCaptchaDetection();
        await testLimitClampAndEmptyInputs();
        await testDefaultRuntimeRegistration();
        await testLiveGoogleSearch();
        console.log('\nGoogle tests passed.');
    } finally {
        __setGoogleHttpGetForTests();
    }
}

main()
    .then(() => {
        process.exit(0);
    })
    .catch((error) => {
        console.error(error);
        process.exit(1);
    });
