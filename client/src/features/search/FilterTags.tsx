import { useAppDispatch, useAppSelector } from '../../store';
import { type ResultFilter, selectSearch, setFilter } from './searchSlice';

const FILTERS: { value: ResultFilter; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'song', label: 'Songs' },
  { value: 'artist', label: 'Artists' },
  { value: 'album', label: 'Albums' },
];

/**
 * Tag buttons that show all results, or only one kind. Only the kinds the search
 * asked for get a tag, so there is never a tag that is sure to show nothing.
 */
export function FilterTags() {
  const { filter, searchedKinds } = useAppSelector(selectSearch);
  const dispatch = useAppDispatch();
  const tags = FILTERS.filter(
    ({ value }) => value === 'all' || searchedKinds.length === 0 || searchedKinds.includes(value),
  );

  return (
    <fieldset>
      <legend className="sr-only">Filter results</legend>
      <div className="flex flex-wrap gap-2">
        {tags.map(({ value, label }) => {
          const isActive = filter === value;
          return (
            <button
              key={value}
              type="button"
              aria-pressed={isActive}
              onClick={() => dispatch(setFilter(value))}
              className={`rounded-full border px-4 py-1.5 text-sm font-medium focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900 ${
                isActive
                  ? 'border-slate-900 bg-slate-900 text-white'
                  : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:text-slate-900'
              }`}
            >
              {label}
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}
