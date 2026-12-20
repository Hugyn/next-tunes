import type { ReactNode } from 'react';
import type { SearchKind } from './searchSlice';

const KINDS: { value: SearchKind; label: string }[] = [
  { value: 'song', label: 'Songs' },
  { value: 'artist', label: 'Artists' },
  { value: 'album', label: 'Albums' },
];

interface SearchFiltersProps {
  /** The kinds picked. None picked means search everything. */
  selected: SearchKind[];
  onToggle: (kind: SearchKind) => void;
  /** Shown under the chips, such as recent searches. */
  children?: ReactNode;
}

/** The card under the search box: toggle chips for what the user is looking for. */
export function SearchFilters({ selected, onToggle, children }: SearchFiltersProps) {
  return (
    <div
      // Clicking the card's blank space focuses the card, not the page, so it stays open.
      // -1 keeps it out of the Tab order.
      tabIndex={-1}
      className="absolute inset-x-0 top-full z-20 mt-2 rounded-3xl border border-slate-200 bg-white p-5 shadow-lg outline-none"
    >
      <fieldset>
        <legend className="text-sm text-slate-600">I'm looking for</legend>
        <div className="mt-3 flex flex-wrap gap-2">
          {KINDS.map(({ value, label }) => {
            const isOn = selected.includes(value);
            return (
              <button
                key={value}
                type="button"
                aria-pressed={isOn}
                // Keeps focus in the search box on click: Safari does not focus buttons
                // when clicked, so the card would close before the click landed.
                onMouseDown={(event) => event.preventDefault()}
                onClick={() => onToggle(value)}
                className={`flex items-center gap-2 rounded-lg border px-3 py-1.5 text-sm font-medium focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900 ${
                  isOn
                    ? 'border-slate-300 bg-white text-slate-900 shadow-xs'
                    : 'border-transparent bg-slate-100 text-slate-600 hover:text-slate-900'
                }`}
              >
                {label}
                {isOn && (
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
                )}
              </button>
            );
          })}
        </div>
      </fieldset>
      {children}
    </div>
  );
}
