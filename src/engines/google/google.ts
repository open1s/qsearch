import { SearchResult } from '../../types.js';
import { fetchGooglePage, readGooglePageBody, buildGoogleSearchUrl, GOOGLE_MAX_RESULTS } from './googleHttp.js';
import { parseGoogleResultUrl, stripTags } from './htmlText.js';
import { runGoogleSearchWithModeFallback, searchGoogleWithPlaywright } from './googlePlaywright.js';

const GOOGLE_DESCRIPTION_CHARACTERS = 500;

const TITLE_ANCHOR_REGEX = /<a\b[^>]*\shref="([^"]*)"[^>]*>([\s\S]*?)<\/a>/gi;
const SNIPPET_REGEX = /<div[^>]*class="[^"]*(?:VwiC3b|gs_rs)[^"]*"[^>]*>([\s\S]*?)<\/div>/i;

type TitleAnchor = {
    url: string;
    title: string;
    start: number;
    end: number;
};

function findTitleAnchors(html: string): TitleAnchor[] {
    const anchors: TitleAnchor[] = [];
    TITLE_ANCHOR_REGEX.lastIndex = 0;

    let match: RegExpExecArray | null;
    while ((match = TITLE_ANCHOR_REGEX.exec(html)) !== null) {
        const inner = match[2];
        // Result titles are rendered inside an <h3>; other anchors are nav/footer links.
        if (!/<h3[\s>]/i.test(inner)) {
            continue;
        }
        const url = parseGoogleResultUrl(match[1]);
        if (!url) {
            continue;
        }
        const title = stripTags(inner);
        if (!title) {
            continue;
        }
        anchors.push({
            url,
            title,
            start: match.index,
            end: match.index + match[0].length
        });
    }

    return anchors;
}

function findSnippet(html: string, from: number, to: number): string {
    const region = html.slice(from, to);
    const match = SNIPPET_REGEX.exec(region);
    if (!match) {
        return '';
    }
    return stripTags(match[1]).slice(0, GOOGLE_DESCRIPTION_CHARACTERS);
}

export function parseGoogleSearchHtml(html: string, limit: number): SearchResult[] {
    if (limit <= 0) {
        return [];
    }

    const anchors = findTitleAnchors(html);
    const results: SearchResult[] = [];
    const seenUrls = new Set<string>();

    for (let index = 0; index < anchors.length && results.length < limit; index++) {
        const anchor = anchors[index];
        if (seenUrls.has(anchor.url)) {
            continue;
        }
        seenUrls.add(anchor.url);

        // Snippets live between this title anchor and the next one.
        const regionEnd = index + 1 < anchors.length
            ? anchors[index + 1].start
            : Math.min(html.length, anchor.end + 4000);
        const description = findSnippet(html, anchor.end, regionEnd);

        results.push({
            title: anchor.title,
            url: anchor.url,
            description,
            source: new URL(anchor.url).hostname,
            engine: 'google'
        });
    }

    return results;
}

async function searchGoogleWithHttp(query: string, limit: number): Promise<SearchResult[]> {
    const maxResults = Math.min(limit, GOOGLE_MAX_RESULTS);
    const response = await fetchGooglePage(buildGoogleSearchUrl(query, maxResults), 'Google web search');
    const html = readGooglePageBody(response, 'Google web search');
    return parseGoogleSearchHtml(html, maxResults);
}

export async function searchGoogle(
    query: string,
    limit: number,
    options?: { searchMode?: 'request' | 'auto' | 'playwright' }
): Promise<SearchResult[]> {
    const normalizedLimit = Math.floor(limit);
    if (!Number.isFinite(normalizedLimit) || normalizedLimit <= 0) {
        return [];
    }

    return runGoogleSearchWithModeFallback(
        'Google web search',
        options,
        () => searchGoogleWithHttp(query, normalizedLimit),
        () => searchGoogleWithPlaywright(query, normalizedLimit)
    );
}
