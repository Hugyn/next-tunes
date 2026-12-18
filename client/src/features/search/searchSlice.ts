import type { ItunesResult, SearchResult } from '@next-tunes/shared';
import { createAsyncThunk, createSelector, createSlice } from '@reduxjs/toolkit';
import { toSearchResult } from './toSearchResult';

export const PAGE_SIZE = 10;

export interface SearchState {
  term: string;
  results: SearchResult[];
  /** How many of `results` are on screen. */
  visibleCount: number;
  status: 'idle' | 'loading' | 'succeeded' | 'failed';
  error: string | null;
}

const initialState: SearchState = {
  term: '',
  results: [],
  visibleCount: 0,
  status: 'idle',
  error: null,
};

/** Calls our server, which calls iTunes, and converts every result. */
export const searchMusic = createAsyncThunk('search/searchMusic', async (term: string) => {
  const response = await fetch(`/api/search?term=${encodeURIComponent(term)}`);
  const body = (await response.json()) as { results?: ItunesResult[]; error?: string };

  if (!response.ok || !body.results) {
    throw new Error(body.error ?? 'Something went wrong. Please try again.');
  }
  return body.results.map(toSearchResult);
});

const searchSlice = createSlice({
  name: 'search',
  initialState,
  reducers: {
    /** Reveals the next 10 results, or as many as are left. */
    showMore: (state) => {
      state.visibleCount = Math.min(state.visibleCount + PAGE_SIZE, state.results.length);
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(searchMusic.pending, (state, action) => {
        state.term = action.meta.arg;
        state.results = [];
        state.visibleCount = 0;
        state.status = 'loading';
        state.error = null;
      })
      .addCase(searchMusic.fulfilled, (state, action) => {
        state.results = action.payload;
        state.visibleCount = Math.min(PAGE_SIZE, action.payload.length);
        state.status = 'succeeded';
      })
      .addCase(searchMusic.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.error.message ?? 'Something went wrong. Please try again.';
      });
  },
});

export const { showMore } = searchSlice.actions;
export const searchReducer = searchSlice.reducer;

// Selectors: components read search state only through these.
export const selectSearch = (state: { search: SearchState }) => state.search;

/** The results on screen. Memoised, so components only re-render when they change. */
export const selectVisibleResults = createSelector([selectSearch], (search) =>
  search.results.slice(0, search.visibleCount),
);

/** True while some results are still hidden. */
export const selectHasMore = (state: { search: SearchState }) =>
  state.search.visibleCount < state.search.results.length;
