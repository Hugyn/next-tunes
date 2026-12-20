import type { ItunesResult, SearchResult } from '@next-tunes/shared';
import {
  createAsyncThunk,
  createSelector,
  createSlice,
  type PayloadAction,
} from '@reduxjs/toolkit';
import { toSearchResult } from './toSearchResult';

export const PAGE_SIZE = 10;

export type SearchKind = SearchResult['kind'];

/** Which kind of result to show: everything, or one kind only. */
export type ResultFilter = 'all' | SearchKind;

export interface SearchState {
  term: string;
  /** The kinds picked in the "I'm looking for" card. None means every kind. */
  kinds: SearchKind[];
  /** The kinds the current results were searched with. The card may have changed since. */
  searchedKinds: SearchKind[];
  results: SearchResult[];
  filter: ResultFilter;
  /** How many of the filtered results are on screen. */
  visibleCount: number;
  status: 'idle' | 'loading' | 'succeeded' | 'failed';
  error: string | null;
  /** ID of the latest search. Replies to any older search are ignored. */
  latestRequestId: string | null;
}

const initialState: SearchState = {
  term: '',
  kinds: [],
  searchedKinds: [],
  results: [],
  filter: 'all',
  visibleCount: 0,
  status: 'idle',
  error: null,
  latestRequestId: null,
};

function filterResults(results: SearchResult[], filter: ResultFilter): SearchResult[] {
  return filter === 'all' ? results : results.filter((result) => result.kind === filter);
}

const OFFLINE_MESSAGE = "Can't reach the server. Check your connection and try again.";
const GENERIC_MESSAGE = 'Something went wrong. Please try again.';

/**
 * Calls our server, which calls iTunes, and converts every result.
 * Searches only the kinds picked in the card, if any.
 */
export const searchMusic = createAsyncThunk<
  SearchResult[],
  string,
  { state: { search: SearchState } }
>('search/searchMusic', async (term, { getState }) => {
  const { kinds } = getState().search;
  const types = kinds.length > 0 ? `&types=${kinds.join(',')}` : '';
  let response: Response;
  try {
    response = await fetch(`/api/search?term=${encodeURIComponent(term)}${types}`);
  } catch {
    // fetch only throws when no reply came back at all: offline, or the server is down.
    throw new Error(OFFLINE_MESSAGE);
  }

  // An error page from a proxy may not be JSON; treat it as an empty body.
  const body = (await response.json().catch(() => ({}))) as {
    results?: ItunesResult[];
    error?: string;
  };

  if (!response.ok || !body.results) {
    throw new Error(body.error ?? GENERIC_MESSAGE);
  }
  return body.results.map(toSearchResult);
});

const searchSlice = createSlice({
  name: 'search',
  initialState,
  reducers: {
    /** Reveals the next 10 results, or as many as are left. */
    showMore: (state) => {
      const available = filterResults(state.results, state.filter).length;
      state.visibleCount = Math.min(state.visibleCount + PAGE_SIZE, available);
    },
    /** Picks or unpicks a kind in the "I'm looking for" card. Applies from the next search. */
    toggleKind: (state, action: PayloadAction<SearchKind>) => {
      const kind = action.payload;
      state.kinds = state.kinds.includes(kind)
        ? state.kinds.filter((k) => k !== kind)
        : [...state.kinds, kind];
    },
    /** Shows one kind of result, or all, starting again from the first 10. */
    setFilter: (state, action: PayloadAction<ResultFilter>) => {
      state.filter = action.payload;
      state.visibleCount = Math.min(PAGE_SIZE, filterResults(state.results, state.filter).length);
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(searchMusic.pending, (state, action) => {
        state.latestRequestId = action.meta.requestId;
        state.term = action.meta.arg;
        state.results = [];
        state.searchedKinds = state.kinds;
        state.filter = 'all';
        state.visibleCount = 0;
        state.status = 'loading';
        state.error = null;
      })
      .addCase(searchMusic.fulfilled, (state, action) => {
        if (action.meta.requestId !== state.latestRequestId) {
          return; // a reply to an older search: a newer one has started since
        }
        state.results = action.payload;
        state.visibleCount = Math.min(PAGE_SIZE, action.payload.length);
        state.status = 'succeeded';
      })
      .addCase(searchMusic.rejected, (state, action) => {
        if (action.meta.requestId !== state.latestRequestId) {
          return;
        }
        state.status = 'failed';
        state.error = action.error.message ?? GENERIC_MESSAGE;
      });
  },
});

export const { showMore, setFilter, toggleKind } = searchSlice.actions;
export const searchReducer = searchSlice.reducer;

// Selectors: components read search state only through these.
export const selectSearch = (state: { search: SearchState }) => state.search;

/** The results that match the chosen filter. */
export const selectFilteredResults = createSelector([selectSearch], (search) =>
  filterResults(search.results, search.filter),
);

/** The results on screen. Memoised, so components only re-render when they change. */
export const selectVisibleResults = createSelector(
  [selectFilteredResults, selectSearch],
  (filtered, search) => filtered.slice(0, search.visibleCount),
);

/** True while some of the filtered results are still hidden. */
export const selectHasMore = (state: { search: SearchState }) =>
  state.search.visibleCount < selectFilteredResults(state).length;
