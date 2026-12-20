import request from 'supertest';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { createApp } from '../app.js';
import { searchItunes } from '../itunes.js';

vi.mock('../itunes.js');

const app = createApp({ clientDist: 'unused-in-this-test' });

describe('GET /api/search', () => {
  afterEach(() => {
    vi.resetAllMocks();
  });

  it('returns the results for the trimmed term', async () => {
    const adele = { wrapperType: 'artist' as const, artistId: 1, artistName: 'Adele' };
    vi.mocked(searchItunes).mockResolvedValue([adele]);

    const res = await request(app).get('/api/search').query({ term: ' adele ' });

    expect(res.status).toBe(200);
    expect(res.body).toEqual({ results: [adele] });
    expect(searchItunes).toHaveBeenCalledWith('adele', []);
  });

  it('passes the chosen types on', async () => {
    vi.mocked(searchItunes).mockResolvedValue([]);

    await request(app).get('/api/search').query({ term: 'adele', types: 'song,album' });

    expect(searchItunes).toHaveBeenCalledWith('adele', ['song', 'album']);
  });

  it('answers 400 for an unknown type', async () => {
    const res = await request(app).get('/api/search').query({ term: 'adele', types: 'song,video' });

    expect(res.status).toBe(400);
    expect(res.body).toEqual({ error: 'Types must be song, artist or album.' });
    expect(searchItunes).not.toHaveBeenCalled();
  });

  it('returns an empty list when nothing matches', async () => {
    vi.mocked(searchItunes).mockResolvedValue([]);

    const res = await request(app).get('/api/search').query({ term: 'nothing' });

    expect(res.status).toBe(200);
    expect(res.body).toEqual({ results: [] });
  });

  it.each(['/api/search', '/api/search?term=%20'])(
    'answers 400 without a term: %s',
    async (url) => {
      const res = await request(app).get(url);

      expect(res.status).toBe(400);
      expect(searchItunes).not.toHaveBeenCalled();
    },
  );

  it('answers 502 when iTunes fails', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    vi.mocked(searchItunes).mockRejectedValue(new Error('iTunes responded with 403'));

    const res = await request(app).get('/api/search').query({ term: 'adele' });

    expect(res.status).toBe(502);
    expect(res.body).toEqual({ error: 'iTunes is not responding. Please try again.' });
  });
});
