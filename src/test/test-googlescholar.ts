import type { AxiosResponse } from 'axios';
import { __setGoogleHttpGetForTests } from '../engines/google/index.js';
import { parseGoogleScholarHtml, searchGoogleScholar } from '../engines/googlescholar/index.js';
import { createQSearchRuntime } from '../runtime/createRuntime.js';
import { SearchResult } from '../types.js';

// Realistic Scholar SERP fixture: a direct PDF link, a /scholar_url redirect
// wrapper, a citation-only entry without a link, and a private-network link.
const SCHOLAR_FIXTURE = `<html><body><div id="gs_res_ccl_mid">
<div class="gs_r gs_or gs_scl"><div class="gs_ri">
  <h3 class="gs_rt"><a id="link1" href="https://www.usenix.org/system/files/conference/osdi14/osdi14-paper-yuan.pdf" data-clk="x">[PDF] TimelyRide: A Practical Ride-Sharing System</a></h3>
  <div class="gs_a">L Yuan, Q Chen - 14th USENIX Symposium on Networked Systems, 2014 - usenix.org</div>
  <div class="gs_rs">TimelyRide batches nearby ride requests and routes drivers with <b>real-time</b> traffic forecasts.</div>
</div></div>
<div class="gs_r gs_or gs_scl"><div class="gs_ri">
  <h3 class="gs_rt"><a href="https://scholar.google.com/scholar_url?url=https%3A%2F%2Fexample.org%2Fpapers%2Fwal&amp;hl=en&amp;sa=X">Write-Ahead Logging Revisited</a></h3>
  <div class="gs_a">A Author, B Author - Journal of Systems, 2020 - example.org</div>
  <div class="gs_rs">We revisit write-ahead logging for modern NVMe storage.</div>
</div></div>
<div class="gs_r gs_or gs_scl"><div class="gs_ri">
  <h3 class="gs_rt">[CITATION] Citation-only entry without a link</h3>
  <div class="gs_a">C Author - 2019</div>
</div></div>
<div class="gs_r gs_or gs_scl"><div class="gs_ri">
  <h3 class="gs_rt"><a href="http://127.0.0.1/paper">Private paper</a></h3>
  <div class="gs_a">D Author - 2018</div>
</div></div>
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

async function testSearchRequestAndMapping(): Promise<void> {
    let requestedUrl = '';
    __setGoogleHttpGetForTests(async (url) => {
        requestedUrl = url;
        return htmlResponse(SCHOLAR_FIXTURE);
    });

    const results = await searchGoogleScholar('write-ahead logging', 5);

    assertEqual(
        requestedUrl,
        'https://scholar.google.com/scholar?q=write-ahead+logging&hl=en&num=5',
        'scholar search URL'
    );

    assertEqual(results.length, 2, 'citation-only and private entries are skipped');
    assertEqual(results[0].title, 'TimelyRide: A Practical Ride-Sharing System', 'title');
    assertEqual(results[0].url, 'https://www.usenix.org/system/files/conference/osdi14/osdi14-paper-yuan.pdf', 'direct pdf link');
    assertEqual(results[0].source, 'www.usenix.org', 'source');
    assertEqual(results[0].engine, 'googlescholar', 'engine name');
    assertEqual(
        results[0].description,
        'L Yuan, Q Chen - 14th USENIX Symposium on Networked Systems, 2014 - usenix.org | TimelyRide batches nearby ride requests and routes drivers with real-time traffic forecasts.',
        'author line and snippet joined'
    );
    assertEqual(results[1].url, 'https://example.org/papers/wal', 'scholar_url redirect unwrapped');
    assertEqual(results[1].title, 'Write-Ahead Logging Revisited', 'wrapped title');

    console.log('✓ Google Scholar request and mapping');
}

async function testCaptchaDetection(): Promise<void> {
    // searchMode 'request' keeps the captcha error from being swallowed by the
    // auto-mode Playwright fallback (mirrors the Bing block-detection tests).
    __setGoogleHttpGetForTests(async () => htmlResponse(
        '<html><body><div class="gs_captcha">Our systems have detected unusual traffic from your computer network.</div></body></html>'
    ));
    await assertThrows(searchGoogleScholar('blocked', 5, { searchMode: 'request' }), 'captcha', 'captcha body detection');

    __setGoogleHttpGetForTests(async () => htmlResponse(
        '<html><body></body></html>',
        'https://scholar.google.com/sorry/index?continue=https://scholar.google.com/scholar%3Fq%3Dtest'
    ));
    await assertThrows(searchGoogleScholar('sorry', 5, { searchMode: 'request' }), 'captcha', 'sorry redirect detection');

    console.log('✓ Google Scholar captcha detection');
}

async function testLimitClampAndEmptyInputs(): Promise<void> {
    let requestedUrl = '';
    __setGoogleHttpGetForTests(async (url) => {
        requestedUrl = url;
        return htmlResponse('<html><body></body></html>');
    });

    // 'request' keeps the empty stub page from triggering a live Playwright fallback.
    await searchGoogleScholar('clamp', 75, { searchMode: 'request' });
    assert(requestedUrl.includes('num=20'), 'num clamped to Scholar maximum');

    assertEqual((await searchGoogleScholar('zero', 0)).length, 0, 'zero limit returns nothing');
    assertEqual(parseGoogleScholarHtml('', 10).length, 0, 'empty html returns nothing');
    assertEqual(parseGoogleScholarHtml('<html><body>no results</body></html>', 10).length, 0, 'result-less html returns nothing');

    console.log('✓ Google Scholar limit clamp and empty inputs');
}

async function testDefaultRuntimeRegistration(): Promise<void> {
    __setGoogleHttpGetForTests(async () => htmlResponse(SCHOLAR_FIXTURE));

    const runtime = createQSearchRuntime();
    const result = await runtime.services.search.execute({
        query: 'runtime registration',
        engines: ['googlescholar'],
        limit: 5
    });

    assertEqual(result.partialFailures.length, 0, 'default runtime partial failures');
    assertEqual(result.totalResults, 2, 'default runtime result count');
    assertEqual(result.results[0].engine, 'googlescholar', 'default runtime engine registration');

    console.log('✓ Google Scholar default runtime registration');
}

async function testLiveGoogleScholarSearch(): Promise<void> {
    __setGoogleHttpGetForTests();

    let results: SearchResult[];
    try {
        results = await searchGoogleScholar('write-ahead logging', 5);
    } catch (error) {
        const message = error instanceof Error ? error.message : String(error);
        if (message.includes('captcha') || message.includes('rate limited')) {
            console.log(`SKIP: Google Scholar live search blocked (captcha): ${message}`);
            return;
        }
        throw error;
    }

    if (results.length === 0) {
        console.log('SKIP: Google Scholar live search returned no parsable results (layout change or consent page)');
        return;
    }

    for (const result of results) {
        assert(result.url.startsWith('http'), 'live result url is http(s)');
        assertEqual(result.engine, 'googlescholar', 'live result engine');
    }
    console.log(`✓ Google Scholar live search (${results.length} results)`);
}

async function main(): Promise<void> {
    try {
        await testSearchRequestAndMapping();
        await testCaptchaDetection();
        await testLimitClampAndEmptyInputs();
        await testDefaultRuntimeRegistration();
        await testLiveGoogleScholarSearch();
        console.log('\nGoogle Scholar tests passed.');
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
