import {
  type FocusEvent,
  type FormEvent,
  type KeyboardEvent as ReactKeyboardEvent,
  useEffect,
  useRef,
  useState,
} from 'react';
import { useRecentSearches } from '../../hooks/useRecentSearches';
import { useAppDispatch, useAppSelector } from '../../store';
import { RecentSearches } from './RecentSearches';
import { SearchFilters } from './SearchFilters';
import { searchMusic, selectSearch, toggleKind } from './searchSlice';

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
  const { kinds } = useAppSelector(selectSearch);
  const recent = useRecentSearches();

  // The card stays open while focus is anywhere in the form, and closes when it leaves.
  function handleBlur(event: FocusEvent<HTMLFormElement>) {
    if (!event.currentTarget.contains(event.relatedTarget)) {
      setIsOpen(false);
    }
  }

  // Escape closes the card. A search box also clears its text on Escape, so that is
  // stopped while the card is open: the first Escape closes, a second one clears.
  function handleKeyDown(event: ReactKeyboardEvent<HTMLFormElement>) {
    if (event.key === 'Escape' && isOpen) {
      event.preventDefault();
      setIsOpen(false);
    }
  }

  // Ctrl+K (⌘K on a Mac) still jumps to the search box from anywhere on the page.
  useEffect(() => {
    function handleShortcut(event: KeyboardEvent) {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        inputRef.current?.focus();
      }
    }
    document.addEventListener('keydown', handleShortcut);
    return () => document.removeEventListener('keydown', handleShortcut);
  }, []);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const term = String(new FormData(event.currentTarget).get('term') ?? '').trim();
    if (term) {
      search(term);
    }
  }

  function search(term: string) {
    void dispatch(searchMusic(term));
    recent.add(term);
    setIsOpen(false);
  }

  /** Runs a recent search again, with its term back in the box. */
  function pickRecent(term: string) {
    if (inputRef.current) {
      inputRef.current.value = term;
      inputRef.current.focus();
    }
    setIsEmpty(false);
    search(term);
  }

  // Once the list is empty its buttons are gone, so focus goes back to the box, not the page.
  function removeRecent(term: string) {
    recent.remove(term);
    if (recent.searches.length === 1) {
      inputRef.current?.focus();
    }
  }

  function clearRecent() {
    recent.clear();
    inputRef.current?.focus();
  }

  return (
    // biome-ignore lint/a11y/useSemanticElements: the newer <search> element is not yet recognised by every screen reader or by Testing Library, so the form carries the search landmark role
    // biome-ignore lint/a11y/noNoninteractiveElementInteractions: focus, blur and Escape bubble up from the input and chips inside; the form itself is not clickable
    <form
      role="search"
      onSubmit={handleSubmit}
      onFocus={() => setIsOpen(true)}
      onBlur={handleBlur}
      onKeyDown={handleKeyDown}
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
        // Turns off the browser's list of past searches, which would cover the card.
        autoComplete="off"
        // After a search the card closes but focus stays here, so clicking or typing
        // in the box opens it again.
        onClick={() => setIsOpen(true)}
        onChange={(event) => {
          setIsEmpty(event.target.value === '');
          setIsOpen(true);
        }}
        aria-keyshortcuts="Control+K Meta+K"
        className="h-14 w-full rounded-full border border-slate-200 bg-white pr-28 pl-12 text-base text-slate-900 sm:text-lg shadow-sm placeholder:text-slate-500 focus:border-slate-300 focus:outline-2 focus:outline-offset-2 focus:outline-slate-900"
      />
      {/* Animated placeholder. A native placeholder cannot animate, so this sits
          over the empty input. Screen readers use the label instead. */}
      {isEmpty && (
        <span
          aria-hidden="true"
          data-testid="animated-placeholder"
          className="pointer-events-none absolute inset-y-0 left-12 flex items-center gap-1 text-base text-slate-500 sm:text-lg"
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
        className="absolute inset-y-1.5 right-1.5 rounded-3xl bg-slate-900 px-5 text-sm font-medium text-white hover:bg-slate-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900"
      >
        Search
      </button>
      {isOpen && (
        <SearchFilters selected={kinds} onToggle={(kind) => dispatch(toggleKind(kind))}>
          <RecentSearches
            searches={recent.searches}
            onPick={pickRecent}
            onRemove={removeRecent}
            onClear={clearRecent}
          />
        </SearchFilters>
      )}
    </form>
  );
}
