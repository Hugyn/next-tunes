import { Skeleton } from '../../components/Skeleton';

const CARD_COUNT = 5;

/** Grey cards shaped like ResultItem, shown while a search is loading. */
export function ResultsSkeleton() {
  return (
    <ul aria-hidden="true" className="mt-4 flex flex-col gap-3">
      {Array.from({ length: CARD_COUNT }, (_, index) => (
        <li
          // The cards never reorder, so the index is a stable key.
          // biome-ignore lint/suspicious/noArrayIndexKey: static placeholder list
          key={index}
          className="flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-3 shadow-xs"
        >
          <Skeleton className="size-16 shrink-0 rounded-lg" />
          <div className="flex min-w-0 flex-1 flex-col gap-2">
            <Skeleton className="h-4 w-1/2 rounded-md" />
            <Skeleton className="h-3 w-1/3 rounded-md" />
          </div>
        </li>
      ))}
    </ul>
  );
}
