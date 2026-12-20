import { useCallback, useState } from 'react';

export const RECENT_SEARCHES_KEY = 'next-tunes:recent-searches';
export const MAX_RECENT_SEARCHES = 5;

/** Reads the saved list. Anything missing, broken or not a list of strings counts as empty. */
function load(): string[] {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(RECENT_SEARCHES_KEY) ?? '[]');
    return Array.isArray(saved) ? saved.filter((item) => typeof item === 'string') : [];
  } catch {
    return [];
  }
}

function save(searches: string[]) {
  try {
    localStorage.setItem(RECENT_SEARCHES_KEY, JSON.stringify(searches));
  } catch {
    // Storage can be full or blocked (some private modes): history just isn't kept.
  }
}

/** The last few search terms, newest first, kept in localStorage between visits. */
export function useRecentSearches() {
  const [searches, setSearches] = useState(load);

  const update = useCallback((change: (current: string[]) => string[]) => {
    setSearches((current) => {
      const next = change(current);
      save(next);
      return next;
    });
  }, []);

  /** Puts a term first. The same term typed differently ("Adele", "adele") is kept once. */
  const add = useCallback(
    (term: string) =>
      update((current) =>
        [term, ...current.filter((item) => item.toLowerCase() !== term.toLowerCase())].slice(
          0,
          MAX_RECENT_SEARCHES,
        ),
      ),
    [update],
  );

  const remove = useCallback(
    (term: string) => update((current) => current.filter((item) => item !== term)),
    [update],
  );

  const clear = useCallback(() => update(() => []), [update]);

  return { searches, add, remove, clear };
}
