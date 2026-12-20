interface RecentSearchesProps {
  searches: string[];
  onPick: (term: string) => void;
  onRemove: (term: string) => void;
  onClear: () => void;
}

/** The "Recent" part of the search card: past searches to run again, below a dividing line. */
export function RecentSearches({ searches, onPick, onRemove, onClear }: RecentSearchesProps) {
  if (searches.length === 0) {
    return null;
  }

  return (
    <div className="mt-5 border-t border-slate-200 pt-4">
      <div className="flex items-center justify-between">
        <h2 id="recent-searches-heading" className="text-sm text-slate-600">
          Recent
        </h2>
        <button
          type="button"
          onClick={onClear}
          className="rounded text-sm text-slate-600 hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900"
        >
          Clear all
        </button>
      </div>
      <ul aria-labelledby="recent-searches-heading" className="mt-2 flex flex-col">
        {searches.map((term) => (
          <li key={term} className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onPick(term)}
              className="flex min-w-0 flex-1 items-center gap-3 rounded-lg px-2 py-2 text-left text-slate-900 hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-slate-900"
            >
              {/* Clock: decoration only. */}
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                className="size-4 shrink-0 text-slate-500"
              >
                <circle cx="12" cy="12" r="9" />
                <path d="M12 7v5l3 2" />
              </svg>
              <span className="truncate">{term}</span>
            </button>
            <button
              type="button"
              onClick={() => onRemove(term)}
              aria-label={`Remove ${term} from recent searches`}
              className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-slate-900"
            >
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
                className="size-3.5"
              >
                <path d="M6 6l12 12M18 6 6 18" />
              </svg>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
