import axios from 'axios';
import type { AxiosRequestConfig, AxiosResponse } from 'axios';
import { buildAxiosRequestOptions } from '../../utils/httpRequest.js';

// Google and Google Scholar are unreachable from some networks (for example
// mainland China) without a proxy. Proxy resolution order:
//   1. QSEARCH_GOOGLE_PROXY_URL (project convention)
//   2. GOOGLE_PROXY_URL (short alias)
//   3. generic http_proxy / https_proxy environment variables
//   4. built-in default below
// The special values direct / none / off (case-insensitive) disable proxying
// for the Google engines entirely.
export const DEFAULT_GOOGLE_PROXY_URL = 'http://127.0.0.1:9981';

// Google ignores num > ~20 for non-JavaScript requests, and Scholar caps num at 20.
export const GOOGLE_MAX_RESULTS = 20;
export const GOOGLE_SCHOLAR_MAX_RESULTS = 20;

const GOOGLE_SEARCH_URL = 'https://www.google.com/search';
const GOOGLE_SCHOLAR_SEARCH_URL = 'https://scholar.google.com/scholar';

export function buildGoogleSearchUrl(query: string, num: number): string {
    return `${GOOGLE_SEARCH_URL}?${new URLSearchParams({
        q: query,
        num: String(num),
        hl: 'en',
        filter: '0'
    }).toString()}`;
}

export function buildGoogleScholarSearchUrl(query: string, num: number): string {
    return `${GOOGLE_SCHOLAR_SEARCH_URL}?${new URLSearchParams({
        q: query,
        hl: 'en',
        num: String(num)
    }).toString()}`;
}

const GOOGLE_REQUEST_TIMEOUT_MS = 15000;
const GOOGLE_MAX_CONTENT_LENGTH = 5 * 1024 * 1024;

const GOOGLE_BROWSER_HEADERS: Record<string, string> = {
    'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
    Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,*/*;q=0.8',
    'Accept-Language': 'en-US,en;q=0.9'
};

type GoogleHttpGet = (url: string, options: AxiosRequestConfig) => Promise<AxiosResponse>;

let googleHttpGet: GoogleHttpGet = (url, options) => axios.get(url, options);

export function __setGoogleHttpGetForTests(impl?: GoogleHttpGet): void {
    googleHttpGet = impl ?? ((url, options) => axios.get(url, options));
}

function readProxyEnv(...names: string[]): string | undefined {
    for (const name of names) {
        const value = process.env[name]?.trim();
        if (value) {
            return value;
        }
    }
    return undefined;
}

export function resolveGoogleProxyUrl(): string | undefined {
    const explicit = readProxyEnv('QSEARCH_GOOGLE_PROXY_URL', 'GOOGLE_PROXY_URL');
    if (explicit) {
        if (['direct', 'none', 'off'].includes(explicit.toLowerCase())) {
            return undefined;
        }
        return explicit;
    }

    const generic = readProxyEnv('http_proxy', 'https_proxy', 'HTTP_PROXY', 'HTTPS_PROXY');
    if (generic) {
        return generic;
    }

    return DEFAULT_GOOGLE_PROXY_URL;
}

function looksLikeCaptcha(body: string): boolean {
    return body.includes('unusual traffic from your computer network')
        || body.includes('g-recaptcha')
        || body.includes('gs_captcha');
}

function finalResponseUrl(response: AxiosResponse): string {
    const request = response.request as { res?: { responseUrl?: string } } | undefined;
    return request?.res?.responseUrl ?? '';
}

export function getGoogleResponseFinalUrl(response: AxiosResponse): string {
    return finalResponseUrl(response);
}

// Google Scholar answers plain HTTP clients with a JavaScript gate hosted on
// www.google.com/sgsync ("Verifying your request") instead of results. The page
// runs an obfuscated program that redirects to a sgst-signed results URL; no
// header tuning passes it, so the caller has to run it in a real browser (see
// resolveGoogleSyncGateHtml in googlePlaywright.ts).
const GOOGLE_SYNC_GATE_URL_PATTERN = /\/\/www\.google\.com\/sgsync\b/;
const GOOGLE_SYNC_GATE_BODY_PATTERN = /verifying your request|please wait while we verify/i;

export function isGoogleSyncGateResponse(response: AxiosResponse, body: string): boolean {
    return GOOGLE_SYNC_GATE_URL_PATTERN.test(finalResponseUrl(response))
        || GOOGLE_SYNC_GATE_BODY_PATTERN.test(body);
}

// Shared GET for both Google engines: browser-like headers, the Google-specific
// proxy, and captcha/sorry detection so callers surface a clear engine error
// instead of parsing a block page.
export async function fetchGooglePage(url: string, label: string): Promise<AxiosResponse> {
    const proxyUrl = resolveGoogleProxyUrl();
    const response = await googleHttpGet(url, buildAxiosRequestOptions({
        headers: GOOGLE_BROWSER_HEADERS,
        responseType: 'text',
        timeout: GOOGLE_REQUEST_TIMEOUT_MS,
        maxRedirects: 5,
        maxContentLength: GOOGLE_MAX_CONTENT_LENGTH,
        ...(proxyUrl ? { proxyUrl } : {})
    }));

    if (response.status === 429 || finalResponseUrl(response).includes('/sorry/')) {
        throw new Error(`${label} is rate limited or blocked (captcha/sorry page)`);
    }

    const body = typeof response.data === 'string' ? response.data : '';
    if (looksLikeCaptcha(body)) {
        throw new Error(`${label} is rate limited or blocked (captcha/sorry page)`);
    }

    return response;
}

export function readGooglePageBody(response: AxiosResponse, label: string): string {
    const body = typeof response.data === 'string' ? response.data : '';
    if (!body) {
        throw new Error(`${label} returned an empty response`);
    }
    return body;
}
