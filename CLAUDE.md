# iTunes Search – Next Front-End Technical Test

Senior front-end technical test for Next retail. Deadline: Monday 21 December 2026.
Brief: not kept in the repo (Next's document); the Spec section below and the README restate it in our own words.
Backlog and milestones: docs/BACKLOG.md (work milestone by milestone, tick tasks off as they merge). docs/backlog.pdf is the original; BACKLOG.md is the working copy.

## Spec

- Search form for artists, albums or songs using the iTunes Search API
- Show 10 results, reveal 10 more on scroll (infinite scroll)
- Show a clear "no results" message when nothing matches
- Handle loading and error states; keep it accessible (semantic markup, labels, keyboard, aria-live for status)

## Stack (required by the brief, do not swap)

- React + TypeScript, built with Vite
- Redux Toolkit + createAsyncThunk (covers Redux + Redux Thunk)
- Node + Express: serves the built client statically and proxies /api/search to iTunes (avoids CORS)
- Vitest + React Testing Library + user-event + jest-dom (unit tests are essential to graders)
- Styling: Tailwind CSS v4 via @tailwindcss/vite; utility classes on semantic elements, no div soup
- Node 26 (current LTS), pinned in .nvmrc and root package.json engines
- Do NOT use Next.js, TanStack Start or TanStack Query: they replace the Express server or the Redux thunks the brief asks for

## Repo layout (npm workspaces, no Turborepo)

- client/ Vite + React app
- server/ Express static server + iTunes proxy
- shared/ shared types for iTunes responses (types only, imported with `import type`)

Root scripts: dev, test, lint, lint:fix, format, typecheck, build, start (start builds first).
Reviewer flow must stay: clone, npm install, npm start.

## Working rhythm

- Priority: every Must, then every Should, before any Could. No M8 work until M0 to M7 are done.
- One small branch and PR per task or pair of tasks; nothing reaches main without green CI
- Conventional commits (feat:, fix:, test:, chore:, docs:, ci:); a readable history is graded
- Commit and push on feature branches is fine; open PRs, but Hugo merges
- No Claude attribution anywhere: no `Co-Authored-By: Claude` trailers in commits, no "Generated with Claude Code" in PRs
- Tick the task in docs/BACKLOG.md in the same PR that completes it

## Conventions

- Function components and hooks only, no classes
- Strict TypeScript, no `any`, no non-null assertions (`!`)
- Keep API calls in thunks, not in components; components read state only through selectors
- Every feature lands with unit tests; keep CI green
- RTL tests query by role or label, not test ids or class names
- Never call the real iTunes API in tests: mock fetch in server tests and searchApi in client tests
- IntersectionObserver is mocked once in the client test setup (jsdom lacks it)
- CI: one GitHub Actions workflow running lint, typecheck, test, build on every push and PR
- README explains decisions and what would change in production

## Decisions log (record here as they are made)

- Lint and format: Biome (one tool, one biome.json at the root) instead of ESLint + Prettier. ESLint needed TypeScript 6 (typescript-eslint stops at 6.0) and an npm override for jsx-a11y on ESLint 10; Biome needs neither. Trade-off: fewer type-aware lint rules than typescript-eslint.
- Paging: iTunes `offset` returns overlapping pages, and a combined `entity=musicArtist,album,song` call leaves out most albums. So the server makes one call per entity (50 each, country GB), interleaves them, caches the list per term for 5 minutes, and pages it: `/api/search?term=&offset=&limit=` returns `{ results, total }`. The client calls it with offset for each next 10.
- "No results" manual check: use `qwxzjvkqpzzx`. iTunes matches loosely and `zzqqxxyy` returns results.
