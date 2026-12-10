# AGENTS.md

Instructions for AI coding agents working in this repository.

## Project overview

**qsearch** — a multi-engine web search and content-fetch service exposed three ways from one codebase:

1. **MCP server** (stdio and/or Streamable HTTP + legacy SSE) for MCP clients
2. **CLI** (`qsearch <command>`) for one-shot actions
3. **Local HTTP daemon** (`qsearch serve`) for repeated low-friction calls

No search-engine API keys are required. Forked from `Aas-ee/open-webSearch` and renamed to **qsearch**; npm package is scoped as `@open1s/qsearch` (the unscoped `qsearch` name is taken on npm), installed command is still `qsearch`.

## Commands

```bash
npm ci                # install dependencies
npm run build         # tsc + chmod build/index.js (build/ is generated, never edit)
npm test              # tsc + run ALL tests in parallel (src/test/*.ts)
npm run test:list     # list test files the runner will execute
npm run test:cli-search   # run one test: tsc + node build/test/<name>.js
npm run serve         # start the local daemon (default port 3210)
```

CLI smoke checks (no test framework needed):

```bash
QSEARCH_QUIET_STARTUP=true node build/index.js --help
QSEARCH_QUIET_STARTUP=true node build/index.js status
```

## Testing — what "passing" means

- Tests are plain Node scripts with hand-rolled assertions in `src/test/*.ts`, compiled to `build/test/`. No test framework.
- `npm test` runs everything **in parallel** and **fail-fasts** on the first non-network failure (kills the other running tests). A single non-network failure usually means your change broke something.
- **Network failures are excused** (exit 0): `EAI_AGAIN`, `ENOTFOUND`, `ECONNRESET`, timeouts, TLS errors, HTTP 429/5xx, etc. Live-web tests (`test-bing-live`, `test-article-fetch-live`, `test-dialog-capture`, …) flake on real-site drift; that is pre-existing, not caused by your change. Confirm by re-running the specific test solo before blaming yourself.
- `test-bing-playwright-cross-restart-concurrency` is excluded from the full run (needs a real Playwright browser); run it directly when touching `src/utils/playwrightClient.ts`.
- The runner fails if `build/test/` contains a compiled test with no matching `src/test/*.ts` source — clean stale artifacts via `npm run build`, don't hand-delete.
- `test-browser-sharing` and `test-no-window` are Windows-only; elsewhere they print `SKIP:` and exit 0.

## Architecture map

```
src/index.ts                  entrypoint: CLI dispatch, then MCP stdio/HTTP/SSE startup
src/cli/runCli.ts             all CLI parsing, human/JSON output, daemon discovery + --spawn
src/adapters/http/localDaemon.ts   Express daemon: /health, /status, /search, /fetch-*
src/runtime/runtimeTypes.ts   QSearchRuntime — the central type: { config, services }
src/runtime/createRuntime.ts  createQSearchRuntime(): wires default engines + fetch services
src/core/search/              engine-agnostic search service, engine name normalization
src/core/fetch/               article/github/web fetch service wrappers
src/core/validation/          URL safety (blocks private/local network targets)
src/engines/<name>/           one dir per engine: baidu bing brave csdn duckduckgo exa
                              github hackernews juejin keenable linuxdo sogou startpage web zhihu
src/tools/setupTools.ts       MCP tool registration (zod schemas, per-tool env-renamable names)
src/config.ts                 env -> AppConfig, validation warnings, Playwright availability check
src/utils/playwrightClient.ts browser pool, cross-process locks, profile dirs
src/test/                     all tests
docs/architecture/            design docs; docs/http-api.md documents the daemon HTTP API
skills/qsearch/               user-facing agent skill; skills/qsearch-maintainer/ for this repo
```

Data flow: CLI/MCP/daemon all call the same `QSearchRuntime.services` (`search`, `fetchWeb`, `fetchCsdnArticle`, `fetchJuejinArticle`, `fetchLinuxDoArticle`, `fetchGithubReadme`). Add new capabilities as a service on the runtime, then wire it into `setupTools.ts` (MCP) and `runCli.ts` (CLI) — and the daemon in `localDaemon.ts` if it needs HTTP exposure.

## Conventions

- **TypeScript, strict, ESM.** `"module": "Node16"` — relative imports **must** end in `.js` (they resolve to compiled output). Target ES2022.
- Mixed Chinese/English comments are normal; keep the surrounding style of the file you edit.
- CLI and daemon return a uniform JSON envelope: `{ status, data, error, hint }` with error `code`s like `invalid_arguments`, `daemon_unavailable`, `daemon_timeout`, `browser_unavailable`, `validation_failed`. Reuse these codes; don't invent new shapes.
- Env vars this project owns are prefixed `QSEARCH_` (e.g. `QSEARCH_DAEMON_PORT`, `QSEARCH_PROFILE_DIR`, `QSEARCH_DEBUG`, `QSEARCH_QUIET_STARTUP`). Generic passthrough env (`DEFAULT_SEARCH_ENGINE`, `SEARCH_MODE`, `USE_PROXY`, `PROXY_URL`, `PLAYWRIGHT_*`, `MODE`, `ENABLE_CORS`) keeps its upstream name for compatibility — don't rename those.
- MCP tool names are user-configurable via `MCP_TOOL_*` env vars (`'<disabled>'` unregisters a tool); never hardcode tool-name checks against defaults only.
- `.gitattributes` forces LF. `.dockerignore` excludes `*.md`; npm `files` ships only `build/`.

## Rename guardrail (qsearch fork)

This repo was mechanically renamed from open-websearch. When editing:

- Never reintroduce `open-websearch` / `OpenWebSearch` / `OPEN_WEBSEARCH_*` / `open-web-search` spellings. New identifiers use `qsearch` / `QSearch` / `QSEARCH_`.
- Repo URLs point at `open1s/qsearch`; docker images at `ghcr.io/open1s/qsearch`. The `upstream` git remote intentionally still points at `Aas-ee/open-webSearch` for pulling fixes — leave it.
- MCP tool names (`search`, `fetchWebContent`, …) are client-facing API and were deliberately **not** renamed; don't rename them casually.

## Version control

This workspace is **jj-colocated** (`.jj` + `.git` share the working copy). Prefer `jj` commands (`jj st`, `jj log`, `jj describe`, `jj git push`). Do **not** `git commit --amend` here: jj tracks change-ids, and a git-side amend duplicates the change-id and leaves the repo divergent (fix with `jj abandon` of the stale duplicate). Push with `jj git push`, which moves the `main` bookmark.

## Release

Publishing is handled by `.github/workflows/publish.yml` (tag push `v*`, or manual run for an existing tag). Four jobs: `verify` (tag must equal `package.json` version, build, chromium for the browser tests, `npm test`, pack tarball), `npm` (publish to npmjs.com), `docker` (multi-arch image to `ghcr.io`), `release` (GitHub Release + tarball asset).

- npm publishes with **Trusted Publishing** (GitHub OIDC, `permissions: id-token: write`, npm `>= 11.5.1` on Node 24). Do not reintroduce an `NPM_TOKEN` / `NODE_AUTH_TOKEN` secret or a `registry-url` `.npmrc` token placeholder.
- Only `https://registry.npmjs.org` and `ghcr.io` are targeted; no Aliyun ACR / mirror publishing. `package.json` carries `publishConfig.access: "public"` and the `repository` field provenance needs.
- The trusted publisher is configured on npmjs.com (org `open1s`, repo `qsearch`, workflow `publish.yml`, no environment, **npm publish allowed** — publishers created after 2026-09-03 permit staged publishes only by default) or with `npm trust github @open1s/qsearch --file publish.yml --repo open1s/qsearch`. It needs an existing package, so the first version is published once by hand; the `npm` job stops with those steps in its job summary while the package is absent (npm reports the OIDC refusal as `ENEEDAUTH`, not as a missing publisher).

## Gotchas

- `build/` is generated; if behavior looks stale, rebuild before debugging.
- The daemon binds `127.0.0.1:3210` by default; CLI auto-discovers it and falls back to direct execution. `--daemon-url` is for search/fetch, `--base-url` only for `status` — the CLI enforces this.
- URL validation blocks private/loopback/local-network targets for `fetch-web` and the daemon fetch endpoints; tests rely on this (e.g. `http://localhost:3000/secret` must fail with `validation_failed`).
- Playwright is optional at runtime: `SEARCH_MODE=auto` silently degrades to request-only when no browser is available; forced `playwright` surfaces `browser_unavailable` instead. Preserve this behavior in changes to config or the playwright client.
- Engine HTTP headers include the brand string `'qsearch'` (`User-Agent`, `X-Keenable-Title`); `test-keenable` asserts it.

## Google engines (google, googlescholar)

Both engines follow the Bing pattern — HTTP request first, Playwright fallback when blocked/empty (`SEARCH_MODE=auto`) — with their own proxy (`QSEARCH_GOOGLE_PROXY_URL` / `GOOGLE_PROXY_URL` / `http_proxy`) and a dedicated ephemeral browser (the shared pool bakes in the global proxy).

Live-verified constraints (2025-12; re-verify before "simplifying"):

- **The Google browser must run headed.** Google's bot scoring flags headless Chrome regardless of stealth patches — every headless probe lands on `/sorry/` (reCAPTCHA Enterprise), while the same binary headed through the same proxy auto-passes. `src/engines/google/googlePlaywright.ts` therefore defaults to headed (`QSEARCH_GOOGLE_HEADLESS=true` forces headless; display-less machines fall back to headless on launch failure). Do not "fix" this back to `config.playwrightHeadless`.
- **Do not hardcode a User-Agent** in the Google context: Google cross-checks the UA header against `navigator.userAgentData` brands; a stale override is a bot signal.
- **Result links come wrapped in encrypted `/goto?url=…` redirects** (the old plaintext `/url?q=` is gone). `resolveGoogleGotoRedirects` unwraps them with `maxRedirects: 0` fetches that must carry click-context headers (Referer + `Sec-Fetch-*`); without them the endpoint serves a JS interstitial with no recoverable target. Unresolvable links are dropped.
- **`page.evaluate` with a script string does not auto-invoke** the function it evaluates to — the extract scripts are called as `(${script})()`. Passing the bare string returns `undefined` and zero results, silently.
- **scholar.google.com is stricter than www.google.com**: it hard-blocks (no captcha to pass) IPs it dislikes, and its block page exposes proxy exit instability (`IP … ≠ …`). If scholar returns `captcha/sorry page` errors while web works, the proxy's exit nodes are burned for scholar — switching proxy node is the fix, not code.
