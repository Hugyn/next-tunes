import type { ItunesResult } from '@next-tunes/shared';
import request from 'supertest';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createApp } from './app.js';

const artist = (id: number): ItunesResult => ({
  wrapperType: 'artist',
  artistId: id,
  artistName: `Artist ${id}`,
});
const album = (id: number): ItunesResult => ({
  wrapperType: 'collection',
  collectionId: id,
  collectionName: `Album ${id}`,
  artistName: 'Adele',
});
const song = (id: number): ItunesResult => ({
  wrapperType: 'track',
  trackId: id,
  trackName: `Song ${id}`,
  artistName: 'Adele',
});

const fetchMock = vi.fn<(url: string, init?: RequestInit) => Promise<Response>>();

/** Makes the fake iTunes answer each entity with its own list. */
function mockItunes(lists: Record<string, ItunesResult[]>) {
  fetchMock.mockImplementation(async (url) => {
    const entity = new URL(url).searchParams.get('entity') ?? '';
    return Response.json({ results: lists[entity] ?? [] });
  });
}

function search(
  query: Record<string, string | undefined>,
  app = createApp({ clientDist: 'unused' }),
) {
  return request(app).get('/api/search').query(query);
}

describe('GET /api/search', () => {
  beforeEach(() => {
    vi.stubGlobal('fetch', fetchMock);
    vi.spyOn(console, 'error').mockImplementation(() => {});
  });

  afterEach(() => {
    fetchMock.mockReset();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it('mixes artists, albums and songs', async () => {
    mockItunes({ musicArtist: [artist(1)], album: [album(1), album(2)], song: [song(1), song(2)] });

    const res = await search({ term: 'adele' });

    expect(res.status).toBe(200);
    expect(res.body).toEqual({
      results: [artist(1), album(1), song(1), album(2), song(2)],
      total: 5,
    });
  });

  it('returns 10 results by default and the next 10 by offset, without asking iTunes again', async () => {
    const songs = Array.from({ length: 25 }, (_, i) => song(i));
    mockItunes({ song: songs });
    const app = createApp({ clientDist: 'unused' });

    const first = await search({ term: 'adele' }, app);
    const second = await search({ term: ' Adele ', offset: '10' }, app);
    const last = await search({ term: 'adele', offset: '20' }, app);

    expect(first.body).toEqual({ results: songs.slice(0, 10), total: 25 });
    expect(second.body.results).toEqual(songs.slice(10, 20));
    expect(last.body.results).toEqual(songs.slice(20));
    expect(fetchMock).toHaveBeenCalledTimes(3); // one per entity
  });

  it('returns an empty list when nothing matches', async () => {
    mockItunes({});

    const res = await search({ term: 'qwxzjvkqpzzx' });

    expect(res.status).toBe(200);
    expect(res.body).toEqual({ results: [], total: 0 });
  });

  it('caps limit at 50', async () => {
    mockItunes({ album: Array.from({ length: 50 }, (_, i) => album(i)), song: [song(1)] });

    const res = await search({ term: 'adele', limit: '500' });

    expect(res.body.results).toHaveLength(50);
  });

  it.each([
    { name: 'a missing term', query: {} },
    { name: 'a blank term', query: { term: '   ' } },
    { name: 'a negative offset', query: { term: 'adele', offset: '-1' } },
    { name: 'a limit that is not a number', query: { term: 'adele', limit: 'ten' } },
    { name: 'a limit of 0', query: { term: 'adele', limit: '0' } },
  ])('answers 400 for $name without calling iTunes', async ({ query }) => {
    const res = await search(query);

    expect(res.status).toBe(400);
    expect(res.body.error).toEqual(expect.any(String));
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('answers 502 when iTunes returns an error', async () => {
    fetchMock.mockImplementation(async () => new Response('rate limited', { status: 403 }));

    const res = await search({ term: 'adele' });

    expect(res.status).toBe(502);
    expect(res.body).toEqual({ error: 'iTunes is not responding. Please try again.' });
  });

  it('does not remember a failure, so a retry can succeed', async () => {
    const app = createApp({ clientDist: 'unused' });
    fetchMock.mockRejectedValue(new DOMException('timed out', 'TimeoutError'));
    const failed = await search({ term: 'adele' }, app);

    mockItunes({ song: [song(1)] });
    const retried = await search({ term: 'adele' }, app);

    expect(failed.status).toBe(502);
    expect(retried.body.results).toEqual([song(1)]);
  });
});
