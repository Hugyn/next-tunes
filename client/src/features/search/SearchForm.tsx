import type { FormEvent } from 'react';
import { useAppDispatch } from '../../store';
import { searchMusic } from './searchSlice';

export function SearchForm() {
  const dispatch = useAppDispatch();

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const term = String(new FormData(event.currentTarget).get('term') ?? '').trim();
    if (term) {
      void dispatch(searchMusic(term));
    }
  }

  return (
    // biome-ignore lint/a11y/useSemanticElements: the newer <search> element is not yet recognised by every screen reader or by Testing Library, so the form carries the search landmark role
    <form role="search" onSubmit={handleSubmit} className="flex flex-col gap-2">
      <label htmlFor="search-term" className="font-medium text-slate-900">
        Search for an artist, album or song
      </label>
      <div className="flex gap-2">
        <input
          id="search-term"
          name="term"
          type="search"
          className="min-w-0 flex-1 rounded border border-slate-400 px-3 py-2 focus:outline-2 focus:outline-offset-2 focus:outline-blue-700"
        />
        <button
          type="submit"
          className="rounded bg-blue-700 px-4 py-2 font-medium text-white hover:bg-blue-800 focus:outline-2 focus:outline-offset-2 focus:outline-blue-700"
        >
          Search
        </button>
      </div>
    </form>
  );
}
