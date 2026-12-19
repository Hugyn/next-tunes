import { useCallback } from 'react';
import { useAppDispatch, useAppSelector } from '../../store';
import { FilterTags } from './FilterTags';
import { ResultItem } from './ResultItem';
import {
  searchMusic,
  selectHasMore,
  selectSearch,
  selectVisibleResults,
  showMore,
} from './searchSlice';
import { useInfiniteScroll } from './useInfiniteScroll';

// Used in "No songs for …" when a filter matches nothing.
const FILTER_NAMES = { all: 'results', song: 'songs', artist: 'artists', album: 'albums' } as const;

export function ResultsList() {
  const { term, status, error, results, filter } = useAppSelector(selectSearch);
  const visibleResults = useAppSelector(selectVisibleResults);
  const hasMore = useAppSelector(selectHasMore);
  const dispatch = useAppDispatch();
  const handleReachEnd = useCallback(() => dispatch(showMore()), [dispatch]);
  const markerRef = useInfiniteScroll<HTMLDivElement>({
    onReachEnd: handleReachEnd,
    hasMore,
    itemCount: visibleResults.length,
  });

  if (status === 'idle') {
    return null;
  }

  return (
    <section aria-labelledby="results-heading">
      {status === 'succeeded' && results.length > 0 && (
        <div className="mb-4">
          <FilterTags />
        </div>
      )}

      <h2 id="results-heading" className="text-lg font-semibold text-slate-900">
        Results for “{term}”
      </h2>

      {status === 'loading' && <p className="mt-4 text-slate-700">Searching…</p>}

      {status === 'failed' && (
        // role="alert" makes screen readers announce the error as soon as it appears.
        <div role="alert" className="mt-4 flex flex-col items-start gap-3">
          <p className="text-red-700">{error}</p>
          <button
            type="button"
            onClick={() => void dispatch(searchMusic(term))}
            className="rounded-3xl bg-slate-900 px-5 py-2 text-sm font-medium text-white hover:bg-slate-700 focus:outline-2 focus:outline-offset-2 focus:outline-slate-900"
          >
            Try again
          </button>
        </div>
      )}

      {status === 'succeeded' && results.length === 0 && (
        <p className="mt-4 text-slate-700">No results for “{term}”.</p>
      )}

      {status === 'succeeded' && results.length > 0 && visibleResults.length === 0 && (
        <p className="mt-4 text-slate-700">
          No {FILTER_NAMES[filter]} for “{term}”.
        </p>
      )}

      {visibleResults.length > 0 && (
        <ul className="mt-4 flex flex-col gap-3">
          {visibleResults.map((result) => (
            <ResultItem key={result.id} result={result} />
          ))}
        </ul>
      )}

      {/* Invisible marker: when it scrolls into view, 10 more results appear. */}
      <div ref={markerRef} aria-hidden="true" />

      {/* Blurred fade at the bottom of the screen while more results are coming,
          a hint that the list carries on. Purely visual. */}
      {hasMore && (
        <div
          aria-hidden="true"
          data-testid="scroll-fade"
          className="pointer-events-none fixed inset-x-0 bottom-0 h-28 bg-linear-to-t from-slate-50 to-transparent backdrop-blur-[2px] [mask-image:linear-gradient(to_top,black_30%,transparent)]"
        />
      )}

      {status === 'succeeded' && results.length > 0 && !hasMore && (
        <p className="mt-4 text-center text-sm text-slate-700">End of results</p>
      )}
    </section>
  );
}
