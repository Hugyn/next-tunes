# iTunes search technical test: project backlog

Working copy of [backlog.pdf](backlog.pdf). Tick tasks here as they merge to `main`.

## Overview

A small, well-tested React + TypeScript app that searches the iTunes Search API, shows 10 results at a time, loads 10 more on scroll, and says so when nothing matches. The graders care most about unit tests and markup structure; presentation is secondary.

## Agreed stack and decisions

| Area               | Choice                                                          | Why                                                                                                                                                                  |
| ------------------ | --------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Build tool         | Vite + React + TypeScript                                       | Fast dev server and build; React and TypeScript are required                                                                                                         |
| State              | Redux Toolkit with `createAsyncThunk`                           | RTK ships Redux Thunk by default, so this meets the Redux + Redux Thunk requirement; say so in the README                                                            |
| Server             | Node + Express                                                  | Serves the built static files (required) and proxies `/api/search` to iTunes to avoid CORS                                                                           |
| Not used           | Next.js, TanStack Start, TanStack Query                         | They bring their own server or replace the Redux thunks the brief asks for                                                                                           |
| Components         | Function components and hooks only                              | The brief prefers hooks over classes                                                                                                                                 |
| UI                 | Tailwind CSS v4 (`@tailwindcss/vite`)                           | Utility classes sit on real semantic elements, so markup stays visible; Styled Components is in maintenance mode, MUI hides markup behind `Box`/`Stack`              |
| Tests              | Vitest + React Testing Library                                  | Same API as Jest with almost no config under Vite; README says why                                                                                                   |
| Lint and format    | Biome                                                           | One tool and one config for linting and formatting, with accessibility and React hooks rules; ESLint needed TypeScript 6 and a peer-dependency override for jsx-a11y |
| CI                 | GitHub Actions: lint, typecheck, test, build                    | Shows a production-grade workflow                                                                                                                                    |
| Node               | 26 (current LTS), pinned in `.nvmrc` and `engines`              | Reproducible installs                                                                                                                                                |
| Hosting (optional) | Render, Railway or Fly.io                                       | Hosts that run Express; only once the core work is solid                                                                                                             |
| Repo layout        | One repo, plain npm workspaces: client, server, optional shared | One install, one set of root scripts. Reviewer flow: clone, `npm install`, `npm start`                                                                               |

## How to use this backlog

Work the milestones in order; each one ends in a state you could submit.

**Priority**

- **Must**: required by the brief or by the agreed decisions.
- **Should**: what a senior candidate is expected to show. Do these before any Could.
- **Could**: polish and extras. Only once every Must and Should is done.

**Definition of done for every task**

- Code is on `main` through a pull request with green CI (lint, typecheck, tests, build).
- New logic has unit tests; new components have React Testing Library tests that query by role or label.
- No TypeScript `any`.
- The README is updated if the task changes how to run, test or understand the app.

**Working rhythm:** one small branch and PR per task or pair of tasks, with conventional commit messages (`feat:`, `test:`, `chore:`).

## Schedule (deadline Monday 21 December 2026)

| Day        | Target                                                    |
| ---------- | --------------------------------------------------------- |
| Thu 17 Dec | M0, M1                                                    |
| Fri 18 Dec | M2, M3                                                    |
| Sat 19 Dec | M4, M5                                                    |
| Sun 20 Dec | M6, M7                                                    |
| Mon 21 Dec | Fresh-clone check, buffer, submit; M8 only if time allows |

## Milestones and tasks

### M0. Repository and tooling

Goal: an empty but fully wired project that anyone can clone, install and run.

- [ ] **Must** · Create one GitHub repository (public, or private with the reviewers invited), with `main` as the default branch and a Node `.gitignore`.
- [x] **Must** · Set up plain npm workspaces (no Turborepo): a root `package.json` with `"workspaces": ["client", "server", "shared"]` and one root `package-lock.json`.
- [x] **Must** · Scaffold `client/` with Vite + React + TypeScript.
- [x] **Must** · Scaffold `server/` with Express + TypeScript (built with `tsc`, run in dev with `tsx watch`).
- [x] **Should** · Add `shared/` for the iTunes and `SearchResult` types used by both client and server; skip it if the types stay small.
- [x] **Must** · Add a root `tsconfig.base.json` with `strict` on, extended by each workspace.
- [x] **Must** · Pin the Node version (`.nvmrc` and `engines` in the root `package.json`, current LTS).
- [x] **Must** · Add Biome (lint and format, with accessibility and React hooks rules) once at the root, covering all workspaces. Replaces the original ESLint + Prettier plan; see the decisions table.
- [x] **Must** · Add the test runner (Vitest + jsdom for the client, Vitest for the server) with React Testing Library, `@testing-library/user-event` and `jest-dom`; one smoke test per workspace.
- [x] **Must** · Root scripts that drive every workspace: `dev` (client and server together, for example with `concurrently`), `test`, `build`, `start`, plus `lint` and `typecheck`. Each runs with `--workspaces` or `-w <name>`.
- [x] **Must** · Make `npm start` build when needed (a `prestart` that runs `build`) and then start Express serving the client, so the reviewer flow is just clone, `npm install`, `npm start`.
- [x] **Should** · Set up Tailwind CSS v4 in the client and record the reason for the README.
- [ ] **Should** · Protect `main`: require a PR and passing CI before merge.
- [ ] **Could** · Add Husky + lint-staged to lint and format on commit.

Acceptance: from a fresh clone, `npm install` then `npm start` serves the app on one port; `npm run dev` runs client and server together; `npm test`, `npm run lint` and `npm run typecheck` pass across all workspaces from the root.

### M1. Continuous integration (GitHub Actions)

Goal: every PR and push to `main` is checked automatically from day one.

- [x] **Must** · Add one workflow, `.github/workflows/ci.yml`, triggered on `pull_request` and `push` to `main`.
- [x] **Must** · One job that runs the root scripts, so CI checks exactly what a reviewer runs: checkout, `setup-node` with npm cache and the pinned version, `npm ci`, `npm run lint`, `npm run typecheck`, `npm test` (with coverage), `npm run build`.
- [x] **Must** · Make the workflow fail on any lint error, type error, failing test or failed build in any workspace.
- [ ] **Should** · Upload the coverage reports as a workflow artifact and set a coverage floor (for example 80% lines) once the core code exists.
- [x] **Should** · Add a CI status badge to the README.
- [ ] **Could** · Add Dependabot for npm and GitHub Actions updates.
- [ ] **Could** · Add a smoke step that runs `npm start` and checks that `/` and `/api/search?term=test` respond (with the iTunes call mocked or allowed to fail gracefully).

Acceptance: a PR with a deliberate failing test shows a red check and cannot merge; a clean PR shows green.

### M2. Express server and iTunes proxy

Goal: one Node process serves the built app and proxies search calls, so the browser never calls iTunes directly.

- [x] **Must** · Spike (timebox 1 hour): call the iTunes Search API by hand and confirm how to get artists, albums and songs (`media=music` with `entity=musicArtist,album,song` or separate calls), and whether `offset` works for paging or the app should fetch up to `limit=200` once and reveal 10 at a time. Record the decision for the README.
- [x] **Must** · Create the Express app in TypeScript (`server/`), with the app built separately from `listen()` so it can be tested.
- [x] **Must** · Serve the client workspace's built `dist/` folder with `express.static`, plus a fallback that returns `index.html` for unknown non-API routes.
- [x] **Must** · Add `GET /api/search?term=&offset=&limit=` that validates input, calls `https://itunes.apple.com/search`, and returns JSON.
- [x] **Must** · Return a clear 400 for a missing or empty `term`, and a 502 with a short message when iTunes fails or times out.
- [x] **Must** · Unit test the route with Supertest, mocking the outbound fetch (success, empty results, bad input, upstream failure).
- [x] **Should** · Add a timeout on the outbound call (for example 8 seconds) and cap `limit`.
- [x] **Should** · In development, set Vite's `server.proxy` so `/api` goes to the Express server.
- [ ] **Could** · Add `helmet`, `compression` and a short in-memory cache for repeated queries.

Acceptance: `npm run build && npm start` serves the app on one port, and `/api/search?term=adele` returns results with no CORS errors in the browser.

### M3. Data layer: types, API client and Redux

Goal: all search state lives in one Redux slice driven by thunks, and is fully unit tested without the UI.

- [ ] **Must** · Define TypeScript types (in the shared workspace, so client and server agree) for the raw iTunes result and a normalised `SearchResult` (id, kind: artist, album or song, title, artist name, artwork URL, link).
- [ ] **Must** · Write a pure `normaliseResult` function with unit tests for each kind and for missing fields.
- [ ] **Must** · Write `searchApi` (fetch wrapper for `/api/search`) with tests for success and error responses.
- [ ] **Must** · Configure the store with Redux Toolkit; add typed `useAppDispatch` and `useAppSelector` hooks.
- [ ] **Must** · Create a `search` slice with state: `term`, `items`, `status` (idle, loading, succeeded, failed), `error`, `hasMore`, `offset`.
- [ ] **Must** · Add `searchMusic` thunk (new search, resets items) and `loadMore` thunk (appends the next 10).
- [ ] **Must** · Unit test reducers and thunks: pending, fulfilled, rejected, reset on new term, append on load more, `hasMore` false at the end.
- [ ] **Must** · Guard against races: a slow response for an old term must not overwrite results for a newer one (check the request id or term in the fulfilled handler) and tests prove it.
- [ ] **Should** · Prevent duplicate `loadMore` calls while one is in flight (thunk `condition`).
- [ ] **Should** · Add memoised selectors (for example `selectVisibleResults`, `selectIsEmpty`) with tests.
- [ ] **Could** · De-duplicate results by id when pages overlap.

Acceptance: the slice and thunks are covered by unit tests with the API mocked; no component reads iTunes data except through selectors.

### M4. Search form

Goal: a semantic, accessible search form that starts a search.

- [ ] **Must** · Build `SearchForm` as a real `<form role="search">` with a visible `<label>`, an `<input type="search">` and a submit `<button>`.
- [ ] **Must** · Submitting dispatches `searchMusic`; empty or whitespace-only input does not search.
- [ ] **Must** · RTL tests: typing and pressing Enter or clicking the button dispatches once with the trimmed term; empty input does nothing.
- [ ] **Should** · Disable or mark the button busy while a new search is loading.
- [ ] **Could** · Search as you type with a debounce (300 ms), keeping submit for keyboard users.
- [ ] **Could** · Keep the term in the URL (`?q=`) so a search can be shared and survives a refresh.

Acceptance: the brief's "Given I am using the search form, when I conduct a search" works by keyboard and mouse.

### M5. Results list and infinite scroll

Goal: results show 10 at a time, with 10 more revealed as the user scrolls.

- [ ] **Must** · Build `ResultsList` as a `<ul>` of `ResultItem` `<li>` elements; each shows artwork (with `alt` text), title, artist and a type label (Artist, Album or Song).
- [ ] **Must** · Show the first 10 results after a search.
- [ ] **Must** · Write a `useInfiniteScroll` hook with `IntersectionObserver` on a sentinel element after the list; when it becomes visible and `hasMore` is true, dispatch `loadMore`.
- [ ] **Must** · Stop loading when there are no more results and show a short "End of results" line.
- [ ] **Must** · Unit test the hook with a mocked `IntersectionObserver` (fires load once, not while loading, not when `hasMore` is false, disconnects on unmount).
- [ ] **Must** · RTL test: after a search the list has 10 items; after the sentinel intersects it has 20.
- [ ] **Should** · Add a visible "Load more" button as a fallback for keyboard and screen reader users, and for browsers without `IntersectionObserver`.
- [ ] **Should** · Group or filter results by type (Artists, Albums, Songs) with headings, if the spike shows mixed results read better grouped.
- [ ] **Could** · Skeleton placeholders while the next page loads.
- [ ] **Could** · Lazy-load artwork (`loading="lazy"`) and fixed image sizes to avoid layout shift.

Acceptance: the brief's "it should limit to 10 items at a time, and when I scroll down another 10 items should be revealed" is demonstrated by tests and by hand.

### M6. Empty, loading and error states

Goal: the user always knows what is happening.

- [ ] **Must** · Show "No results for "term"" when a search returns nothing (the brief's second scenario).
- [ ] **Must** · Show a loading indicator for a new search and a smaller one for the next page.
- [ ] **Must** · Show a friendly error message with a "Try again" button when the request fails.
- [ ] **Must** · RTL tests for each state: no results, loading, error, retry dispatches again.
- [ ] **Should** · Show a short prompt before the first search ("Search for an artist, album or song").
- [ ] **Should** · Wrap the app in an error boundary with a fallback message.

Acceptance: searching for nonsense text such as `qwxzjvkqpzzx` (iTunes matches loosely, and `zzqqxxyy` does return results) shows the no-results message, and stopping the server shows the error state.

### M7. Accessibility, structure and README

Goal: clean markup the graders can read, and a README that explains every choice.

- [ ] **Must** · Page landmarks: `<header>` with an `<h1>`, `<main>`, the search form, and a results `<section>` with a heading.
- [ ] **Must** · Announce result counts and state changes in an `aria-live="polite"` region ("20 results loaded", "No results").
- [ ] **Must** · Full keyboard path with visible focus styles; colour contrast meets WCAG 2.2 AA.
- [ ] **Should** · Add `vitest-axe` checks on the main states.
- [ ] **Should** · Responsive layout from 320 px wide to desktop.
- [ ] **Must** · README: what the app does, how to install, run in dev, build, start, test and lint, and the Node version.
- [ ] **Must** · README: stack choices and why (Vite over Next.js, RTK `createAsyncThunk` as Redux Thunk, the Express proxy for CORS, Tailwind, Vitest, the paging approach from the M2 spike).
- [ ] **Must** · README: testing approach (what is unit tested, how, and the coverage figure) and the CI pipeline.
- [ ] **Should** · README: what I would add in production (RTK Query caching, end-to-end tests with Playwright, rate limiting and caching on the proxy, monitoring and error reporting, virtualised lists for long results, i18n).
- [ ] **Should** · README: trade-offs and known limitations, and a screenshot or short GIF.
- [ ] **Must** · Final check from a fresh clone: the reviewer flow (clone, `npm install`, `npm start`) works with nothing else, and `npm ci`, `npm test`, `npm run build`, `npm start` all work with only the README to go on.

Acceptance: someone who never saw this project can run it and understand every decision from the README alone.

### M8. Optional extras (only after M7)

Goal: extra credit, never at the cost of the core.

- [ ] **Could** · Deploy to Render, Railway or Fly.io; put the live link at the top of the README.
- [ ] **Could** · Add a deploy job to GitHub Actions that runs after CI passes on `main`.
- [ ] **Could** · Add one or two Playwright end-to-end tests (search, scroll, no results) against a mocked API, run in CI.
- [ ] **Could** · Add a Dockerfile for a reproducible run.
- [ ] **Could** · Add audio previews for songs using the API's `previewUrl`, with accessible play controls.
- [ ] **Could** · Add a dark mode that follows `prefers-color-scheme`.

## Brief requirements checklist

Tick the last column before submitting.

| Brief requirement                                        | Where            | Proof                                                                  | Done |
| -------------------------------------------------------- | ---------------- | ---------------------------------------------------------------------- | ---- |
| Search for an artist, album or song                      | M2 spike, M3, M4 | Search form tests; manual check with an artist, an album and a song    | [ ]  |
| Results show matching artists, albums and/or songs       | M3, M5           | `normaliseResult` tests; type label on each item                       | [ ]  |
| Limit to 10 items at a time                              | M3, M5           | List test shows 10 items after a search                                | [ ]  |
| Scroll down reveals 10 more                              | M5               | `useInfiniteScroll` tests; list test shows 20 after the sentinel fires | [ ]  |
| Notify when there are no results                         | M6               | No-results RTL test                                                    | [ ]  |
| Proxy calls through Node/Express to avoid CORS           | M2               | Supertest route tests; no CORS errors in the browser                   | [ ]  |
| Markup structure                                         | M4, M5, M7       | Landmarks, `<form role="search">`, `<ul>`/`<li>`, axe checks           | [ ]  |
| Unit testing, at least                                   | M0 to M7         | CI test step and coverage report                                       | [ ]  |
| React, TypeScript, Redux, Redux Thunk                    | M0, M3           | `strict` TypeScript; RTK `createAsyncThunk`                            | [ ]  |
| Node + Express static serving                            | M2               | `npm start` serves `dist/`                                             | [ ]  |
| Encouraged: hooks, Jest-style tests + RTL, CSS framework | M0, M4, M5       | Function components only; Vitest + RTL; Tailwind                       | [ ]  |

## Risks and fallbacks

- **iTunes paging is unreliable.** `offset` is not in Apple's documentation. Fallback: fetch up to 200 results in one call and reveal 10 at a time from the store, and explain it in the README.
- **iTunes rate limits** (roughly 20 calls a minute). Fallback: debounce input, cache repeated queries in the proxy, and mock the API in every test so CI never calls iTunes.
- **`IntersectionObserver` in jsdom.** It does not exist there. Fallback: a small reusable mock in the test setup file.
- **Scope creep.** No M8 work until every Must and Should in M0 to M7 is ticked.
- **Fresh-clone failures.** Fallback: pinned Node version, `npm ci` in CI, and the final fresh-clone check in M7.

## Open questions

- Resolved: deadline Monday 21 December 2026; submit as a GitHub repo (Hugo creates it and shares the link); Vitest; Tailwind CSS v4.
