import type { ApiError, SearchResponse } from '@next-tunes/shared';
import { Router } from 'express';
import { cached } from './cache.js';
import { searchItunes } from './itunes.js';

const DEFAULT_LIMIT = 10;
const MAX_LIMIT = 50;

/** Reads a whole number from the query string, or null when it is not one. */
function parseCount(value: unknown, fallback: number): number | null {
  if (value === undefined) {
    return fallback;
  }
  return typeof value === 'string' && /^\d{1,6}$/.test(value) ? Number(value) : null;
}

/**
 * GET /search?term=&offset=&limit=
 * iTunes ignores `offset`, so the full result list is fetched once per term,
 * cached for a few minutes, and paged from here.
 */
export function createSearchRouter(): Router {
  const router = Router();
  const search = cached(searchItunes, { ttlMs: 5 * 60_000, maxEntries: 100 });

  router.get<unknown, SearchResponse | ApiError>('/search', async (req, res) => {
    const term = typeof req.query.term === 'string' ? req.query.term.trim() : '';
    const offset = parseCount(req.query.offset, 0);
    const limit = parseCount(req.query.limit, DEFAULT_LIMIT);

    if (!term) {
      res.status(400).json({ error: 'Enter a search term.' });
      return;
    }
    if (offset === null || limit === null || limit === 0) {
      res.status(400).json({ error: 'offset and limit must be whole numbers, limit at least 1.' });
      return;
    }

    try {
      const all = await search(term.toLowerCase());
      const results = all.slice(offset, offset + Math.min(limit, MAX_LIMIT));
      res.json({ results, total: all.length });
    } catch (error) {
      console.error('iTunes search failed:', error);
      res.status(502).json({ error: 'iTunes is not responding. Please try again.' });
    }
  });

  return router;
}
