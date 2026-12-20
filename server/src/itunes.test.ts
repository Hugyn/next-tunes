import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { searchItunes } from './itunes.js';

const fetchMock = vi.fn<(url: string) => Promise<Response>>();

describe('searchItunes', () => {
  beforeEach(() => {
    vi.stubGlobal('fetch', fetchMock);
  });

  afterEach(() => {
    fetchMock.mockReset();
    vi.unstubAllGlobals();
  });

  it('returns artists, albums and songs for the term', async () => {
    fetchMock.mockImplementation(async (url) => {
      const { searchParams } = new URL(url);
      return Response.json({
        results: [`${searchParams.get('entity')}: ${searchParams.get('term')}`],
      });
    });

    expect(await searchItunes('adele')).toEqual([
      'musicArtist: adele',
      'album: adele',
      'song: adele',
    ]);
  });

  it('mixes the types, even when one has fewer results', async () => {
    const lists: Record<string, string[]> = {
      musicArtist: ['artist 1'],
      album: ['album 1', 'album 2'],
      song: ['song 1', 'song 2'],
    };
    fetchMock.mockImplementation(async (url) =>
      Response.json({ results: lists[new URL(url).searchParams.get('entity') ?? ''] }),
    );

    expect(await searchItunes('adele')).toEqual([
      'artist 1',
      'album 1',
      'song 1',
      'album 2',
      'song 2',
    ]);
  });

  it.each([
    { kinds: [], entities: ['musicArtist', 'album', 'song'], limit: '50' },
    { kinds: ['song', 'album'] as const, entities: ['album', 'song'], limit: '100' },
    { kinds: ['song'] as const, entities: ['song'], limit: '200' },
  ])('asks for $limit each of $entities', async ({ kinds, entities, limit }) => {
    fetchMock.mockImplementation(async () => Response.json({ results: [] }));

    await searchItunes('adele', kinds);

    const asked = fetchMock.mock.calls.map(([url]) => new URL(url).searchParams);
    expect(asked.map((params) => params.get('entity'))).toEqual(entities);
    expect(asked.every((params) => params.get('limit') === limit)).toBe(true);
  });

  it('throws when iTunes responds with an error', async () => {
    fetchMock.mockImplementation(async () => new Response('', { status: 403 }));

    await expect(searchItunes('adele')).rejects.toThrow('iTunes responded with 403');
  });
});
