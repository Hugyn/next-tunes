import { useAppSelector } from '../../store';
import { selectSearch, selectVisibleResults } from './searchSlice';

const KIND_LABELS = { artist: 'Artist', album: 'Album', song: 'Song' } as const;

export function ResultsList() {
  const { term, status, error, results } = useAppSelector(selectSearch);
  const visibleResults = useAppSelector(selectVisibleResults);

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
    </section>
  );
}
