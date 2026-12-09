import { isPrivateOrLocalHostname } from '../../utils/urlSafety.js';

// Shared HTML text helpers for the Google engines (web + Scholar).
// Google SERPs are scraped as plain HTML, so entity decoding and tag
// stripping happen here instead of pulling in a DOM dependency.

const NAMED_ENTITIES: Record<string, string> = {
    amp: '&',
    lt: '<',
    gt: '>',
    quot: '"',
    apos: "'",
    nbsp: ' ',
    middot: '·',
    hellip: '…',
    mdash: '—',
    ndash: '–',
    raquo: '»',
    laquo: '«',
    copy: '©',
    reg: '®',
    trade: '™'
};

function decodeEntity(body: string): string {
    if (body.startsWith('#x') || body.startsWith('#X')) {
        const code = Number.parseInt(body.slice(2), 16);
        return Number.isFinite(code) && code >= 0 && code <= 0x10ffff ? safeCodePoint(code) : '';
    }
    if (body.startsWith('#')) {
        const code = Number.parseInt(body.slice(1), 10);
        return Number.isFinite(code) && code >= 0 && code <= 0x10ffff ? safeCodePoint(code) : '';
    }
    return NAMED_ENTITIES[body.toLowerCase()] ?? `&${body};`;
}

function safeCodePoint(code: number): string {
    try {
        return String.fromCodePoint(code);
    } catch {
        return '';
    }
}

export function decodeHtmlEntities(text: string): string {
    return text.replace(/&(#x[0-9a-fA-F]+|#\d+|[a-zA-Z][a-zA-Z0-9]*);/g, (_, body: string) => decodeEntity(body));
}

export function stripTags(html: string): string {
    // Strip tags first, then decode entities, so escaped markup stays literal text.
    return decodeHtmlEntities(html.replace(/<[^>]*>/g, ' ')).replace(/\s+/g, ' ').trim();
}

// Validate an upstream href as a public http(s) URL, mirroring the keenable
// engine's URL rules: no credentials, no private/local targets, hash dropped.
export function toPublicHttpUrl(rawHref: string): URL | undefined {
    const href = decodeHtmlEntities(rawHref.trim());
    if (!href) {
        return undefined;
    }

    const normalized = href.startsWith('//') ? `https:${href}` : href;
    try {
        const parsed = new URL(normalized);
        if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
            return undefined;
        }
        if (parsed.username || parsed.password) {
            return undefined;
        }
        if (isPrivateOrLocalHostname(parsed.hostname)) {
            return undefined;
        }
        parsed.hash = '';
        return parsed;
    } catch {
        return undefined;
    }
}

export function isGoogleInternalHost(hostname: string): boolean {
    const host = hostname.toLowerCase();
    return host === 'google.com'
        || host.endsWith('.google.com')
        || host.endsWith('.googleusercontent.com')
        || host.endsWith('.gstatic.com');
}

// Google web result hrefs are either absolute URLs or /url?q=<encoded target>
// redirect wrappers (mobile/basic HTML). Resolve both to the real target.
export function parseGoogleResultUrl(rawHref: string): string | undefined {
    let href = decodeHtmlEntities(rawHref.trim());
    if (href.startsWith('/url?')) {
        try {
            const target = new URL(`https://www.google.com${href}`).searchParams.get('q');
            if (!target) {
                return undefined;
            }
            href = target;
        } catch {
            return undefined;
        }
    }

    const parsed = toPublicHttpUrl(href);
    if (!parsed || isGoogleInternalHost(parsed.hostname)) {
        return undefined;
    }
    return parsed.toString();
}

// Scholar wraps external targets in /scholar_url?url=<encoded target> redirect
// links; unwrap up to two hops so results point at the real paper page.
export function parseScholarResultUrl(rawHref: string, depth = 0): string | undefined {
    const parsed = toPublicHttpUrl(decodeHtmlEntities(rawHref.trim()));
    if (!parsed) {
        return undefined;
    }

    const host = parsed.hostname.toLowerCase();
    if (depth < 2 && (host === 'scholar.google.com' || host.endsWith('.scholar.google.com')) && parsed.pathname === '/scholar_url') {
        const target = parsed.searchParams.get('url');
        return target ? parseScholarResultUrl(target, depth + 1) : undefined;
    }

    if (isGoogleInternalHost(host)) {
        return undefined;
    }
    return parsed.toString();
}
