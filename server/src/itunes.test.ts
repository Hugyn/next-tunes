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

  it('throws when iTunes responds with an error', async () => {
    fetchMock.mockImplementation(async () => new Response('', { status: 403 }));

    await expect(searchItunes('adele')).rejects.toThrow('iTunes responded with 403');
  });
});
