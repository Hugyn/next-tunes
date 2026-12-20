import { type FocusEvent, type FormEvent, useEffect, useRef, useState } from 'react';
import { useAppDispatch } from '../../store';
import { SearchFilters, type SearchKind } from './SearchFilters';
import { searchMusic } from './searchSlice';

// The placeholder's last word rolls through these, in order. The `word-roll`
// animation in index.css is timed for exactly four words.
const ROLLING_WORDS = ['songs', 'artists', 'albums', 'music'] as const;

// The first word is repeated at the end, so the loop restarts without a jump.
const ROLLING_COLUMN = [...ROLLING_WORDS, ROLLING_WORDS[0]];

export function SearchForm() {
  const dispatch = useAppDispatch();
  const inputRef = useRef<HTMLInputElement>(null);
  const [isEmpty, setIsEmpty] = useState(true);
  const [isOpen, setIsOpen] = useState(false);
  // Kept here for now; it moves to the store when the server can search by kind.
  const [kinds, setKinds] = useState<SearchKind[]>([]);

  function toggleKind(kind: SearchKind) {
    setKinds((current) =>
      current.includes(kind) ? current.filter((k) => k !== kind) : [...current, kind],
    );
  }

  // The card stays open while focus is anywhere in the form, and closes when it leaves.
  function handleBlur(event: FocusEvent<HTMLFormElement>) {
    if (!event.currentTarget.contains(event.relatedTarget)) {
      setIsOpen(false);
    }
  }

  // Ctrl+K (⌘K on a Mac) still jumps to the search box from anywhere on the page.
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
      setIsOpen(false);
    }
  }

  return (
    // biome-ignore lint/a11y/useSemanticElements: the newer <search> element is not yet recognised by every screen reader or by Testing Library, so the form carries the search landmark role
    // biome-ignore lint/a11y/noNoninteractiveElementInteractions: focus, blur and Escape bubble up from the input and chips inside; the form itself is not clickable
    <form
      role="search"
      onSubmit={handleSubmit}
      onFocus={() => setIsOpen(true)}
      onBlur={handleBlur}
      onKeyDown={(event) => event.key === 'Escape' && setIsOpen(false)}
      className="relative w-full"
    >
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
        className="h-14 w-full rounded-full border border-slate-200 bg-white pr-28 pl-12 text-lg text-slate-900 shadow-sm placeholder:text-slate-500 focus:border-slate-300 focus:outline-2 focus:outline-offset-2 focus:outline-slate-900"
      />
      {/* Animated placeholder. A native placeholder cannot animate, so this sits
          over the empty input. Screen readers use the label instead. */}
      {isEmpty && (
        <span
          aria-hidden="true"
          data-testid="animated-placeholder"
          className="pointer-events-none absolute inset-y-0 left-12 flex items-center gap-1 text-lg text-slate-500"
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
      {/* Magnifier: decoration only, the Search button does the work. */}
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-slate-500"
      >
        <circle cx="11" cy="11" r="7" />
        <path d="m20 20-3.5-3.5" />
      </svg>
      <button
        type="submit"
        className="absolute inset-y-1.5 right-1.5 rounded-3xl bg-slate-900 px-5 text-sm font-medium text-white hover:bg-slate-700 focus:outline-2 focus:outline-offset-2 focus:outline-slate-900"
      >
        Search
      </button>
      {isOpen && <SearchFilters selected={kinds} onToggle={toggleKind} />}
    </form>
  );
}
