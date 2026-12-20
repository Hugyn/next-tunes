import type { ItunesResult } from '@next-tunes/shared';
import { configureStore } from '@reduxjs/toolkit';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  searchMusic,
  searchReducer,
  selectHasMore,
  selectVisibleResults,
  setFilter,
  showMore,
  toggleKind,
} from './searchSlice';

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

  it('sends the kinds picked in the card', async () => {
    fetchMock.mockResolvedValue(Response.json({ results: [] }));
    const store = makeStore();
    store.dispatch(toggleKind('song'));
    store.dispatch(toggleKind('album'));

    await store.dispatch(searchMusic('adele'));

    expect(fetchMock).toHaveBeenCalledWith('/api/search?term=adele&types=song,album');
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

  it('ignores a slow reply to an older search', async () => {
    // Each fetch waits until the test says which reply arrives.
    const replies: Record<string, (response: Response) => void> = {};
    fetchMock.mockImplementation(
      (url) =>
        new Promise((resolve) => {
          replies[new URL(url, 'http://test').searchParams.get('term') ?? ''] = resolve;
        }),
    );
    const store = makeStore();

    const adele = store.dispatch(searchMusic('adele'));
    const coldplay = store.dispatch(searchMusic('coldplay'));

    // The newer search answers first...
    replies.coldplay?.(Response.json({ results: [song(1)] }));
    await coldplay;
    // ...then the older one finally answers.
    replies.adele?.(Response.json({ results: [song(2), song(3)] }));
    await adele;

    const state = store.getState().search;
    expect(state.term).toBe('coldplay');
    expect(state.results.map((result) => result.id)).toEqual(['song-1']);
    expect(state.status).toBe('succeeded');
  });

  it('ignores a failure from an older search', async () => {
    let failAdele: (error: Error) => void = () => {};
    fetchMock
      .mockImplementationOnce(
        () =>
          new Promise((_, reject) => {
            failAdele = reject;
          }),
      )
      .mockResolvedValueOnce(Response.json({ results: [song(1)] }));
    const store = makeStore();

    const adele = store.dispatch(searchMusic('adele'));
    await store.dispatch(searchMusic('coldplay'));
    failAdele(new TypeError('Failed to fetch'));
    await adele;

    expect(store.getState().search).toMatchObject({ term: 'coldplay', status: 'succeeded' });
  });

  it('fails when the server cannot be reached', async () => {
    fetchMock.mockRejectedValue(new TypeError('Failed to fetch'));
    const store = makeStore();

    await store.dispatch(searchMusic('adele'));

    expect(store.getState().search).toMatchObject({
      status: 'failed',
      error: "Can't reach the server. Check your connection and try again.",
    });
  });

  it('fails with a general message when the error reply is not JSON', async () => {
    fetchMock.mockResolvedValue(new Response('<h1>Bad Gateway</h1>', { status: 502 }));
    const store = makeStore();

    await store.dispatch(searchMusic('adele'));

    expect(store.getState().search).toMatchObject({
      status: 'failed',
      error: 'Something went wrong. Please try again.',
    });
  });
});

describe('showMore', () => {
  it('reveals 10 more at a time, and stops at the last result', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => Response.json({ results: Array.from({ length: 25 }, (_, i) => song(i)) })),
    );
    const store = makeStore();
    await store.dispatch(searchMusic('adele'));

    store.dispatch(showMore());
    expect(store.getState().search.visibleCount).toBe(20);
    expect(selectHasMore(store.getState())).toBe(true);

    store.dispatch(showMore());
    expect(store.getState().search.visibleCount).toBe(25);
    expect(selectHasMore(store.getState())).toBe(false);

    vi.unstubAllGlobals();
  });

  it('goes back to 10 on a new search', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => Response.json({ results: Array.from({ length: 25 }, (_, i) => song(i)) })),
    );
    const store = makeStore();
    await store.dispatch(searchMusic('adele'));
    store.dispatch(showMore());

    await store.dispatch(searchMusic('coldplay'));

    expect(store.getState().search.visibleCount).toBe(10);
    vi.unstubAllGlobals();
  });
});

describe('setFilter', () => {
  const album = (id: number): ItunesResult => ({
    wrapperType: 'collection',
    collectionId: id,
    collectionName: `Album ${id}`,
    artistName: 'Adele',
  });

  it('shows 10 at a time from one kind only, and resets on a new search', async () => {
    const mixed = Array.from({ length: 15 }, (_, i) => [song(i), album(i)]).flat();
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => Response.json({ results: mixed })),
    );
    const store = makeStore();
    await store.dispatch(searchMusic('adele'));

    store.dispatch(setFilter('album'));
    expect(selectVisibleResults(store.getState()).map((r) => r.kind)).toEqual(
      Array(10).fill('album'),
    );

    store.dispatch(showMore());
    expect(selectVisibleResults(store.getState())).toHaveLength(15);
    expect(selectHasMore(store.getState())).toBe(false);

    await store.dispatch(searchMusic('coldplay'));
    expect(store.getState().search.filter).toBe('all');
    vi.unstubAllGlobals();
  });
});

describe('toggleKind', () => {
  it('picks a kind, then unpicks it', () => {
    const store = makeStore();

    store.dispatch(toggleKind('song'));
    expect(store.getState().search.kinds).toEqual(['song']);

    store.dispatch(toggleKind('song'));
    expect(store.getState().search.kinds).toEqual([]);
  });
});
