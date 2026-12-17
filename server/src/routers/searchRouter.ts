import { Router } from 'express';
import { searchItunes } from '../itunes.js';

export const searchRouter = Router();

searchRouter.get('/search', async (req, res) => {
  const term = typeof req.query.term === 'string' ? req.query.term.trim() : '';
  if (!term) {
    res.status(400).json({ error: 'Enter a search term.' });
    return;
  }

  try {
    const results = await searchItunes(term);
    res.json({ results });
  } catch (error) {
    console.error('iTunes search failed:', error);
    res.status(502).json({ error: 'iTunes is not responding. Please try again.' });
  }
});
