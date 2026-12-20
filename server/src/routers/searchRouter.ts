import { Router } from 'express';
import { searchItunes } from '../itunes.js';
import { isKind } from '../kinds.js';

export const searchRouter = Router();

searchRouter.get('/search', async (req, res) => {
  const term = typeof req.query.term === 'string' ? req.query.term.trim() : '';
  if (!term) {
    res.status(400).json({ error: 'Enter a search term.' });
    return;
  }

  // Optional: ?types=song,album. Missing or empty means every kind.
  const types =
    typeof req.query.types === 'string' ? req.query.types.split(',').filter(Boolean) : [];
  const kinds = types.filter(isKind);
  if (kinds.length !== types.length) {
    res.status(400).json({ error: 'Types must be song, artist or album.' });
    return;
  }

  try {
    const results = await searchItunes(term, kinds);
    res.json({ results });
  } catch (error) {
    console.error('iTunes search failed:', error);
    res.status(502).json({ error: 'iTunes is not responding. Please try again.' });
  }
});
