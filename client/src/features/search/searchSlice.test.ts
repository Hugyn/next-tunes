import type { ItunesResult } from '@next-tunes/shared';
import { configureStore } from '@reduxjs/toolkit';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { searchMusic, searchReducer } from './searchSlice';

const fetchMock = vi.fn<(url: string) => Promise<Response>>();

const song = (id: number): ItunesResult => ({
  wrapperType: 'track',
  trackId: id,
  trackName: `Song ${id}`,
  artistName: 'Adele',
});

function makeStore() {
  return configureStore({ reducer: { search: searchReducer } });
}

describe('searchMusic', () => {
  beforeEach(() => {
    vi.stubGlobal('fetch', fetchMock);
  });

  afterEach(() => {
    fetchMock.mockReset();
    vi.unstubAllGlobals();
  });

  it('is loading while the request is on its way', () => {
    fetchMock.mockReturnValue(new Promise(() => {}));
    const store = makeStore();

    void store.dispatch(searchMusic('adele'));

    expect(store.getState().search).toMatchObject({
      term: 'adele',
      status: 'loading',
      results: [],
    });
  });

  it('calls the server with the encoded term', async () => {
    fetchMock.mockResolvedValue(Response.json({ results: [] }));

    await makeStore().dispatch(searchMusic('guns & roses'));

    expect(fetchMock).toHaveBeenCalledWith('/api/search?term=guns%20%26%20roses');
  });

  it('stores the converted results and shows the first 10', async () => {
    fetchMock.mockResolvedValue(
      Response.json({ results: Array.from({ length: 25 }, (_, i) => song(i)) }),
    );
    const store = makeStore();

    await store.dispatch(searchMusic('adele'));

    const state = store.getState().search;
    expect(state.status).toBe('succeeded');
    expect(state.results).toHaveLength(25);
    expect(state.results[0]).toMatchObject({ id: 'song-0', kind: 'song', title: 'Song 0' });
    expect(state.visibleCount).toBe(10);
  });

  it('succeeds with no results when nothing matches', async () => {
    fetchMock.mockResolvedValue(Response.json({ results: [] }));
    const store = makeStore();

    await store.dispatch(searchMusic('qwxzjvkqpzzx'));

    expect(store.getState().search).toMatchObject({
      status: 'succeeded',
      results: [],
      visibleCount: 0,
    });
  });

  it("fails with the server's message", async () => {
    fetchMock.mockResolvedValue(
      Response.json({ error: 'iTunes is not responding. Please try again.' }, { status: 502 }),
    );
    const store = makeStore();

    await store.dispatch(searchMusic('adele'));

    expect(store.getState().search).toMatchObject({
      status: 'failed',
      error: 'iTunes is not responding. Please try again.',
    });
  });

  it('fails when the server cannot be reached', async () => {
    fetchMock.mockRejectedValue(new TypeError('Failed to fetch'));
    const store = makeStore();

    await store.dispatch(searchMusic('adele'));

    expect(store.getState().search.status).toBe('failed');
  });
});
