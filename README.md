# next-tunes

[![CI](https://github.com/Hugyn/next-tunes/actions/workflows/ci.yml/badge.svg)](https://github.com/Hugyn/next-tunes/actions/workflows/ci.yml)

Search the iTunes catalogue for artists, albums and songs. Results show 10 at a time, and scrolling down reveals 10 more. Built as a front-end technical test for Next.

- Pick what you're looking for (songs, artists, albums) in the card under the search box
- Recent searches are kept in the card, between visits
- Loading skeletons, a "no results" message, and errors with a retry

![Search results for "adele": artists, albums and songs as cards, with filter tags above](docs/screenshot.png)

## Run it

Requires Node 26 (see `.nvmrc`).

```bash
git clone https://github.com/Hugyn/next-tunes.git
cd next-tunes
npm install
npm start
```

Then open http://localhost:3000. `npm start` builds the app and serves it from Express.

For development, `npm run dev` runs the Vite dev server (http://localhost:5173) and the Express API together, with hot reload.

| Script              | What it does                          |
| ------------------- | ------------------------------------- |
| `npm test`          | Unit tests (client and server)        |
| `npm run lint`      | Biome lint and format check           |
| `npm run typecheck` | TypeScript, strict mode               |
| `npm run build`     | Production build of client and server |

## Stack

React + TypeScript (Vite), Redux Toolkit with `createAsyncThunk` (Redux Thunk is built in), Node + Express, Tailwind CSS v4, Vitest + React Testing Library, Biome, GitHub Actions.

Express serves the built client and proxies `/api/search` to iTunes, which does not allow calls straight from the browser.

## Paging

The iTunes `offset` parameter does not work (it returns overlapping pages), so each search fetches everything once and the browser shows 10 at a time. Scrolling never calls iTunes again.

The server makes one iTunes call per type, because a single combined call leaves out albums: 50 of each for all three types, 100 each for two, or 200 (the iTunes maximum) for one.

## What I would add in production

- Caching of iTunes replies on the server, and rate limiting on `/api/search` (iTunes allows about 20 calls a minute)
- End-to-end tests (Playwright) for search, scroll and no results
- Error monitoring, and a virtualised list for very long result sets

## Project structure

```
client/   React app
server/   Express server and iTunes proxy
shared/   Types shared by client and server
docs/     Backlog and screenshot
```
