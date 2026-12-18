import type { SearchResult } from '@next-tunes/shared';

const KIND_LABELS = { artist: 'Artist', album: 'Album', song: 'Song' } as const;

/** One search result as a card: artwork on the left, then the title, with the type and artist under it. */
export function ResultItem({ result }: { result: SearchResult }) {
  return (
    <li className="flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-3 shadow-xs">
      {result.artworkUrl ? (
        // alt is empty: the title next to it already says what the image shows.
        <img
          src={result.artworkUrl}
          alt=""
          width={64}
          height={64}
          loading="lazy"
          className="size-16 shrink-0 rounded-lg bg-slate-100 object-cover"
        />
      ) : (
        // iTunes has no artwork for artists: show their first letter instead.
        <div
          aria-hidden="true"
          className={`flex size-16 shrink-0 items-center justify-center bg-slate-200 text-2xl font-semibold text-slate-600 ${
            result.kind === 'artist' ? 'rounded-full' : 'rounded-lg'
          }`}
        >
          {result.title.charAt(0).toUpperCase()}
        </div>
      )}

      <div className="min-w-0 flex-1">
        <p className="truncate font-medium text-slate-900">{result.title}</p>
        <p className="truncate text-sm text-slate-600">
          {KIND_LABELS[result.kind]} · {result.artistName}
        </p>
      </div>
    </li>
  );
}
