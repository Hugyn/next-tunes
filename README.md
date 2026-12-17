# next-tunes

[![CI](https://github.com/Hugyn/next-tunes/actions/workflows/ci.yml/badge.svg)](https://github.com/Hugyn/next-tunes/actions/workflows/ci.yml)

Search the iTunes catalogue for artists, albums and songs. Results arrive 10 at a time, and scrolling down reveals 10 more.

Built as a front-end technical test for Next.

> **Status: in progress.** This README grows with each milestone. Sections marked _(coming in Mx)_ describe planned work that is not on `main` yet. Progress is tracked in [docs/BACKLOG.md](docs/BACKLOG.md).

## What it does

- A search form for an artist, album or song.
- Matching artists, albums and songs, shown 10 at a time.
- 10 more results when you scroll to the bottom, with a "Load more" button for keyboard and screen reader users.
- A clear message when a search has no results, plus loading and error states with a retry.

## Getting started

Requires Node 26 (see `.nvmrc`).

```bash
git clone https://github.com/Hugyn/next-tunes.git
cd next-tunes
npm install
npm start          # builds the client and server, then serves the app on one port
```

| Script                  | What it does                                              |
| ----------------------- | --------------------------------------------------------- |
| `npm run dev`           | Vite dev server and Express API together, with hot reload |
| `npm test`              | Unit tests in every workspace                             |
| `npm run test:coverage` | Unit tests with a coverage report per workspace           |
| `npm run lint`          | Biome lint and format check                               |
| `npm run lint:fix`      | Applies Biome's safe fixes and formatting                 |
| `npm run typecheck`     | TypeScript in strict mode, every workspace                |
| `npm run build`         | Production build of client and server                     |
| `npm start`             | Builds, then starts Express serving the built client      |

## Stack and why

| Area            | Choice                                | Why                                                                                                                                                                                                                                                                                                             |
| --------------- | ------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Build           | Vite + React + TypeScript             | React and TypeScript are required; Vite gives a fast dev server and a plain static build that Express can serve                                                                                                                                                                                                 |
| State           | Redux Toolkit with `createAsyncThunk` | Redux Toolkit includes Redux Thunk by default, so `createAsyncThunk` meets the Redux + Redux Thunk requirement with less boilerplate                                                                                                                                                                            |
| Server          | Node + Express                        | Serves the built client as static files (required) and proxies `/api/search` to iTunes, because the iTunes API does not allow cross-origin calls from the browser                                                                                                                                               |
| Styling         | Tailwind CSS v4                       | The brief encourages a CSS framework. Tailwind's classes sit directly on semantic elements (`<form>`, `<ul>`, `<li>`), so the markup stays easy to read. MUI would wrap it in layout components, and Styled Components is in maintenance mode                                                                   |
| Tests           | Vitest + React Testing Library        | Vitest shares Vite's config and keeps Jest's API (`describe`, `it`, `expect`), so the tests read like Jest tests with less setup                                                                                                                                                                                |
| Lint and format | Biome                                 | One fast tool and one config file for linting and formatting, including accessibility and React hooks rules. ESLint + Prettier would need six packages, and typescript-eslint does not support TypeScript 7 yet. Trade-off: Biome has fewer type-aware rules, which strict TypeScript and the tests make up for |
| CI              | GitHub Actions                        | Lint, typecheck, test and build on every push and pull request                                                                                                                                                                                                                                                  |

**Not used:** Next.js and TanStack Start bring their own server, which clashes with the required Express static serving. TanStack Query and RTK Query would replace the Redux thunks the brief asks for.

## Project structure

One repository with plain npm workspaces:

```
client/   Vite + React app
server/   Express static server and iTunes proxy
shared/   TypeScript types shared by client and server
docs/     Backlog
```

## Paging approach

I tried the real iTunes API before choosing how to page. Two things ruled out the obvious approach:

- **`offset` does not work.** Apple does not document it, and asking for results 11 to 20 returned mostly the first 10 again.
- **One call for all three types leaves out albums.** A combined search for "adele" returned 210 results and not one album.

So the Express server makes one call per type (artists, albums, songs), up to 50 results each, and mixes them so each page shows all three. It keeps that list in memory for 5 minutes and hands it out 10 at a time through `GET /api/search?term=&offset=&limit=`. Scrolling is fast and does not call iTunes again.

The cost is three iTunes calls per new search, against a limit Apple puts at about 20 calls a minute, and at most 150 results per search.

## Testing _(more coming in M2 to M6)_

Vitest runs the tests in each workspace: in a simulated browser (jsdom) for the client and in plain Node for the server. The `shared` workspace holds types only, so it has nothing to run.

Unit tests cover the Express route (with Supertest and a mocked iTunes), the data layer (result normalising, the API client, the Redux slice and thunks, including stale-response races), the infinite scroll hook and every component state. Components are tested with React Testing Library through roles and labels. No test calls the real iTunes API.

## Accessibility

- Page landmarks: `<header>`, `<main>`, `<form role="search">` and a results `<section>` with a heading
- A visible label on the search input, and a full keyboard path with visible focus
- Result counts and state changes announced through an `aria-live` region
- Colour contrast checked against WCAG 2.2 AA

## What I would add in production _(coming in M7)_

## Trade-offs and known limitations _(coming in M7)_
