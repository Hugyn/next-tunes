import type { SearchResult } from '@next-tunes/shared';

const KIND_LABELS = { artist: 'Artist', album: 'Album', song: 'Song' } as const;

/**
 * One search result as a card: artwork on the left, then the title, with the type
 * and artist under it. The whole card links to the result on Apple Music.
 */
export function ResultItem({ result }: { result: SearchResult }) {
  return (
    <li className="relative flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-3 shadow-xs has-[a:focus-visible]:outline-2 has-[a:focus-visible]:outline-offset-2 has-[a:focus-visible]:outline-slate-900 has-[a]:hover:border-slate-300 has-[a]:hover:shadow-sm">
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
        <p className="truncate font-medium text-slate-900">
          {result.url ? (
            // The link covers the whole card (::after), so a click anywhere opens it,
            // but it is still one link, named by the title, for keyboard and screen readers.
            <a
              href={result.url}
              target="_blank"
              rel="noopener noreferrer"
              className="outline-none after:absolute after:inset-0 after:rounded-2xl"
            >
              {result.title} <span className="sr-only">(opens Apple Music in a new tab)</span>
            </a>
          ) : (
            result.title
          )}
        </p>
        <p className="truncate text-sm text-slate-600">
          {KIND_LABELS[result.kind]} · {result.artistName}
        </p>
      </div>
    </li>
  );
}
