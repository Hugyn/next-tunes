import { type FormEvent, useEffect, useRef, useState } from 'react';
import { useAppDispatch } from '../../store';
import { searchMusic } from './searchSlice';

// The placeholder's last word rolls through these, in order. The `word-roll`
// animation in index.css is timed for exactly four words.
const ROLLING_WORDS = ['songs', 'artists', 'albums', 'music'] as const;

// The first word is repeated at the end, so the loop restarts without a jump.
const ROLLING_COLUMN = [...ROLLING_WORDS, ROLLING_WORDS[0]];

const isMac = typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.userAgent);

export function SearchForm() {
  const dispatch = useAppDispatch();
  const inputRef = useRef<HTMLInputElement>(null);
  const [isEmpty, setIsEmpty] = useState(true);

  // Ctrl+K (⌘K on a Mac) jumps to the search box from anywhere on the page.
  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        inputRef.current?.focus();
      }
    }
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, []);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const term = String(new FormData(event.currentTarget).get('term') ?? '').trim();
    if (term) {
      void dispatch(searchMusic(term));
    }
  }

  return (
    // biome-ignore lint/a11y/useSemanticElements: the newer <search> element is not yet recognised by every screen reader or by Testing Library, so the form carries the search landmark role
    <form role="search" onSubmit={handleSubmit} className="relative w-full">
      <label htmlFor="search-term" className="sr-only">
        Search for an artist, album or song
      </label>
      <input
        ref={inputRef}
        id="search-term"
        name="term"
        type="search"
        onChange={(event) => setIsEmpty(event.target.value === '')}
        aria-keyshortcuts="Control+K Meta+K"
        className="h-12 w-full rounded-3xl border border-slate-200 bg-white pr-4 pl-12 text-slate-900 shadow-sm placeholder:text-slate-500 focus:border-slate-300 focus:outline-2 focus:outline-offset-2 focus:outline-slate-900 sm:pr-24"
      />
      {/* Animated placeholder. A native placeholder cannot animate, so this sits
          over the empty input. Screen readers use the label instead. */}
      {isEmpty && (
        <span
          aria-hidden="true"
          data-testid="animated-placeholder"
          className="pointer-events-none absolute inset-y-0 left-12 flex items-center gap-1 text-slate-500"
        >
          Search for
          <span className="inline-block h-6 overflow-hidden">
            <span className="flex animate-word-roll flex-col motion-reduce:animate-none">
              {ROLLING_COLUMN.map((word, i) => (
                // biome-ignore lint/suspicious/noArrayIndexKey: the list is fixed and the first word appears twice
                <span key={i} className="leading-6">
                  {word}
                </span>
              ))}
            </span>
          </span>
        </span>
      )}
      <button
        type="submit"
        aria-label="Search"
        className="absolute inset-y-0 left-0 flex w-12 items-center justify-center rounded-l-2xl text-slate-500 hover:text-slate-900 focus:outline-2 focus:outline-offset-2 focus:outline-slate-900"
      >
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          className="size-5"
        >
          <circle cx="11" cy="11" r="7" />
          <path d="m20 20-3.5-3.5" />
        </svg>
      </button>
      {/* Shortcut hint: shown on screens wide enough to have a keyboard. */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 right-3 hidden items-center gap-1 sm:flex"
      >
        <kbd className="rounded-md border border-slate-200 bg-slate-50 px-1.5 py-0.5 font-sans text-xs text-slate-600">
          {isMac ? '⌘' : 'Ctrl'}
        </kbd>
        <kbd className="rounded-md border border-slate-200 bg-slate-50 px-1.5 py-0.5 font-sans text-xs text-slate-600">
          K
        </kbd>
      </span>
    </form>
  );
}
