import { useCallback } from 'react';
import { useAppDispatch, useAppSelector } from '../../store';
import { selectHasMore, selectSearch, selectVisibleResults, showMore } from './searchSlice';
import { useInfiniteScroll } from './useInfiniteScroll';

const KIND_LABELS = { artist: 'Artist', album: 'Album', song: 'Song' } as const;

export function ResultsList() {
  const { term, status, error, results } = useAppSelector(selectSearch);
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
    <section aria-labelledby="results-heading" className="mt-8">
      <h2 id="results-heading" className="text-lg font-semibold text-slate-900">
        Results for “{term}”
      </h2>

      {status === 'loading' && <p className="mt-4 text-slate-700">Searching…</p>}

      {status === 'failed' && <p className="mt-4 text-red-700">{error}</p>}

      {status === 'succeeded' && results.length === 0 && (
        <p className="mt-4 text-slate-700">No results for “{term}”.</p>
      )}

      {visibleResults.length > 0 && (
        <ul className="mt-4 divide-y divide-slate-200">
          {visibleResults.map((result) => (
            <li key={result.id} className="py-3">
              <p className="font-medium text-slate-900">{result.title}</p>
              <p className="text-sm text-slate-700">
                {KIND_LABELS[result.kind]} · {result.artistName}
              </p>
            </li>
          ))}
        </ul>
      )}

      {/* Invisible marker: when it scrolls into view, 10 more results appear. */}
      <div ref={markerRef} aria-hidden="true" />

      {status === 'succeeded' && results.length > 0 && !hasMore && (
        <p className="mt-4 text-center text-sm text-slate-700">End of results</p>
      )}
    </section>
  );
}
