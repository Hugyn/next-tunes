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

M2 to M7 were trimmed to what is needed, so every task there counts as a Must.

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

- [x] **Must** · Create one GitHub repository (public, or private with the reviewers invited), with `main` as the default branch and a Node `.gitignore`.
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

- [x] Check how the iTunes API behaves and decide on paging: no `offset`, one call per type, show 10 at a time in the browser
- [x] Express serves the built client
- [x] `GET /api/search?term=` calls iTunes and returns JSON, with clear errors (400 for no term, 502 if iTunes fails)
- [x] Tests for the route, with iTunes mocked
- [x] Mix the results, so the first 10 are not all artists
- [x] Vite sends `/api` to Express in dev
- [x] Write the paging decision in the README
- [x] Optional `types=song,artist,album` on `/api/search`: fewer types fetch more of each (3 × 50, 2 × 100, 1 × 200), 400 for an unknown type

Done when: searching `/api/search?term=adele` works in `npm run dev` and `npm start`.

### M3. Redux

- [x] Turn the three iTunes shapes into one `SearchResult` (id, type, title, artist, artwork, link)
- [x] `searchMusic` thunk calls `/api/search`
- [x] Search slice holds the term, results, status, error and how many results are visible
- [x] `showMore` reveals 10 more; a new search goes back to 10
- [x] Ignore a slow reply to an older search
- [x] Unit tests for the slice and the thunk

Done when: the whole search works in tests, without any UI.

### M4. Search form

- [x] `<form role="search">` with a label (hidden visually to match the design, read by screen readers), a search input and a submit button
- [x] Submitting starts a search; a blank term does nothing
- [x] Tests: search with Enter, search with the button, blank term

Done when: you can search by keyboard and by mouse.

### M5. Results list and infinite scroll

- [x] `<ul>` of results: artwork, title, artist and type, linking to Apple Music; a placeholder for artists, who have no artwork
- [x] Show 10 results, then 10 more on scroll (`IntersectionObserver`)
- [x] "End of results" line
- [x] Tests: 10 results after a search, 20 after scrolling

- [x] Extra: filter tags (All, Songs, Artists, Albums) that keep the 10-at-a-time scrolling within the filter; only the searched types get a tag, and none after a single-type search
- [x] Extra: "I'm looking for" card under the search box, with type chips that decide what the search fetches
- [x] Extra: recent searches in the card (last 5, kept in localStorage), to run again, remove or clear
- [x] Extra: logo in the header

Done when: the brief's "10 at a time, 10 more on scroll" works in tests and by hand.

### M6. Empty, loading and error states

- [x] "No results for …" message
- [x] Loading state: shimmering skeleton cards, then the results fade in
- [x] Error message with a "Try again" button
- [x] Short prompt before the first search
- [x] Tests for each state

Done when: `qwxzjvkqpzzx` shows the no-results message, and stopping the server shows the error.

### M7. Accessibility and README

- [x] Page structure: `<header>` with `<h1>`, `<main>`, and a results `<section>` with a heading
- [x] Screen readers hear result counts and "no results" (`aria-live`)
- [x] Visible focus, readable contrast, and a layout that works from 320 px wide
- [x] README, kept short on purpose: what it does, how to run it, the stack, the paging decision, what I would add in production, a screenshot
- [x] Final check from a fresh clone: `npm install`, `npm start`

Done when: someone new can run the project and understand it from the README alone.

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

| Brief requirement                                        | Where            | Proof                                                               | Done |
| -------------------------------------------------------- | ---------------- | ------------------------------------------------------------------- | ---- |
| Search for an artist, album or song                      | M2 spike, M3, M4 | Search form tests; manual check with an artist, an album and a song | [x]  |
| Results show matching artists, albums and/or songs       | M3, M5           | `SearchResult` tests; type label on each item                       | [x]  |
| Limit to 10 items at a time                              | M3, M5           | List test shows 10 items after a search                             | [x]  |
| Scroll down reveals 10 more                              | M5               | List test shows 20 items after scrolling                            | [x]  |
| Notify when there are no results                         | M6               | No-results RTL test                                                 | [x]  |
| Proxy calls through Node/Express to avoid CORS           | M2               | Supertest route tests; no CORS errors in the browser                | [x]  |
| Markup structure                                         | M4, M5, M7       | Landmarks, `<form role="search">`, `<ul>`/`<li>`                    | [x]  |
| Unit testing, at least                                   | M0 to M7         | CI test step and coverage report                                    | [x]  |
| React, TypeScript, Redux, Redux Thunk                    | M0, M3           | `strict` TypeScript; RTK `createAsyncThunk`                         | [x]  |
| Node + Express static serving                            | M2               | `npm start` serves `dist/`                                          | [x]  |
| Encouraged: hooks, Jest-style tests + RTL, CSS framework | M0, M4, M5       | Function components only; Vitest + RTL; Tailwind                    | [x]  |

## Risks and fallbacks

- **iTunes paging.** `offset` does not work. Each search fetches everything once (50 of each type, or 100 or 200 when fewer types are picked), and the browser shows 10 at a time.
- **iTunes rate limit** (about 20 calls a minute, and each search makes 1 to 3). Search on submit, not on every keystroke, and mock the API in every test.
- **`IntersectionObserver` in jsdom.** It does not exist there. Fallback: a small reusable mock in the test setup file.
- **Scope creep.** No M8 work until every Must and Should in M0 to M7 is ticked.
- **Fresh-clone failures.** Fallback: pinned Node version, `npm ci` in CI, and the final fresh-clone check in M7.

## Open questions

- Resolved: deadline Monday 21 December 2026; submit as a GitHub repo (Hugo creates it and shares the link); Vitest; Tailwind CSS v4.
