import { SearchResult } from '../../types.js';
import {
    buildGoogleScholarSearchUrl,
    fetchGooglePage,
    readGooglePageBody,
    GOOGLE_SCHOLAR_MAX_RESULTS
} from '../google/googleHttp.js';
import { parseScholarResultUrl, stripTags } from '../google/htmlText.js';
import { runGoogleSearchWithModeFallback, searchGoogleScholarWithPlaywright } from '../google/googlePlaywright.js';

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
        () => searchGoogleScholarWithPlaywright(query, normalizedLimit)
    );
}
