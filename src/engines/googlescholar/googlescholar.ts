import { SearchResult } from '../../types.js';
import {
    buildGoogleScholarSearchUrl,
    fetchGooglePage,
    getGoogleResponseFinalUrl,
    isGoogleSyncGateResponse,
    readGooglePageBody,
    GOOGLE_SCHOLAR_MAX_RESULTS
} from '../google/googleHttp.js';
import { parseScholarResultUrl, stripTags } from '../google/htmlText.js';
import { resolveGoogleSyncGateHtml, runGoogleSearchWithModeFallback, searchGoogleScholarWithPlaywright } from '../google/googlePlaywright.js';

const GOOGLE_SCHOLAR_DESCRIPTION_CHARACTERS = 500;

// Scholar prefixes titles with a document-type badge ([PDF], [CITATION],
// [BOOK], [HTML]) either as a separate span or inside the anchor text.
const TITLE_BADGE_REGEX = /^\[[^\]]*\]\s*/;

const RESULT_BLOCK_SPLIT_REGEX = /<h3[^>]*class="[^"]*gs_rt[^"]*"[^>]*>/i;
const LINK_REGEX = /<a\b[^>]*\shref="([^"]*)"[^>]*>([\s\S]*?)<\/a>/i;
const AUTHOR_LINE_REGEX = /<div[^>]*class="[^"]*gs_a[^"]*"[^>]*>([\s\S]*?)<\/div>/i;
const SNIPPET_REGEX = /<div[^>]*class="[^"]*gs_rs[^"]*"[^>]*>([\s\S]*?)<\/div>/i;

function firstMatch(html: string, regex: RegExp): string {
    const match = regex.exec(html);
    return match ? stripTags(match[1]) : '';
}

export function parseGoogleScholarHtml(html: string, limit: number): SearchResult[] {
    if (limit <= 0) {
        return [];
    }

    const blocks = html.split(RESULT_BLOCK_SPLIT_REGEX).slice(1);
    const results: SearchResult[] = [];
    const seenUrls = new Set<string>();

    for (const block of blocks) {
        if (results.length >= limit) {
            break;
        }

        const h3End = block.indexOf('</h3>');
        if (h3End === -1) {
            continue;
        }
        const h3Inner = block.slice(0, h3End);
        const afterH3 = block.slice(h3End + '</h3>'.length);

        const linkMatch = LINK_REGEX.exec(h3Inner);
        const title = stripTags(linkMatch ? linkMatch[2] : h3Inner).replace(TITLE_BADGE_REGEX, '');
        if (!title || !linkMatch) {
            // Citation-only entries have no resolvable link; skip them like keenable skips URL-less hits.
            continue;
        }

        const url = parseScholarResultUrl(linkMatch[1]);
        if (!url) {
            continue;
        }
        if (seenUrls.has(url)) {
            continue;
        }
        seenUrls.add(url);

        const authorLine = firstMatch(afterH3, AUTHOR_LINE_REGEX);
        const snippet = firstMatch(afterH3, SNIPPET_REGEX);
        const description = [authorLine, snippet]
            .filter(Boolean)
            .join(' | ')
            .slice(0, GOOGLE_SCHOLAR_DESCRIPTION_CHARACTERS);

        results.push({
            title,
            url,
            description,
            source: new URL(url).hostname,
            engine: 'googlescholar'
        });
    }

    return results;
}

async function searchGoogleScholarWithHttp(query: string, limit: number): Promise<SearchResult[]> {
    const maxResults = Math.min(limit, GOOGLE_SCHOLAR_MAX_RESULTS);
    const response = await fetchGooglePage(buildGoogleScholarSearchUrl(query, maxResults), 'Google Scholar search');
    const html = readGooglePageBody(response, 'Google Scholar search');
    return parseGoogleScholarHtml(html, maxResults);
}

// Google Scholar serves the plain HTTP client a JavaScript verification gate
// (www.google.com/sgsync) instead of results, and serves the browser itself a
// /sorry block, so neither path reaches results on its own. The request
// reveals the gate URL, a real browser runs the gate's program, and the
// sgst-signed URL that produces is readable by the plain HTTP client.
// Returns undefined when there is no gate to solve, so the regular request and
// browser paths stay in charge of every other outcome.
async function searchGoogleScholarThroughSyncGate(query: string, limit: number): Promise<SearchResult[] | undefined> {
    const maxResults = Math.min(limit, GOOGLE_SCHOLAR_MAX_RESULTS);

    let gateUrl: string;
    try {
        const response = await fetchGooglePage(buildGoogleScholarSearchUrl(query, maxResults), 'Google Scholar search');
        const body = readGooglePageBody(response, 'Google Scholar search');
        if (!isGoogleSyncGateResponse(response, body)) {
            return undefined;
        }
        gateUrl = getGoogleResponseFinalUrl(response);
    } catch {
        return undefined; // let the mode dispatch surface the real error
    }

    if (!gateUrl) {
        return undefined;
    }

    const html = await resolveGoogleSyncGateHtml(gateUrl);
    if (!html) {
        return undefined;
    }
    return parseGoogleScholarHtml(html, maxResults);
}

// Browser path for Scholar: solve the verification gate first, and only fall
// back to driving the results page directly when the gate cannot be resolved.
async function searchGoogleScholarWithBrowser(query: string, limit: number): Promise<SearchResult[]> {
    const gated = await searchGoogleScholarThroughSyncGate(query, limit);
    if (gated && gated.length > 0) {
        return gated;
    }
    if (gated) {
        console.warn('Google Scholar verification gate returned no results, trying the results page directly');
    }
    return searchGoogleScholarWithPlaywright(query, limit);
}

export async function searchGoogleScholar(
    query: string,
    limit: number,
    options?: { searchMode?: 'request' | 'auto' | 'playwright' }
): Promise<SearchResult[]> {
    const normalizedLimit = Math.floor(limit);
    if (!Number.isFinite(normalizedLimit) || normalizedLimit <= 0) {
        return [];
    }

    return runGoogleSearchWithModeFallback(
        'Google Scholar search',
        options,
        () => searchGoogleScholarWithHttp(query, normalizedLimit),
        () => searchGoogleScholarWithBrowser(query, normalizedLimit)
    );
}
