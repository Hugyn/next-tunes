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

  it('throws when iTunes responds with an error', async () => {
    fetchMock.mockImplementation(async () => new Response('', { status: 403 }));

    await expect(searchItunes('adele')).rejects.toThrow('iTunes responded with 403');
  });
});
