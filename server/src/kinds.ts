import type { SearchResult } from '@next-tunes/shared';

export type SearchKind = SearchResult['kind'];

/** Every kind, in the order the mixed results show them. */
export const ALL_KINDS: readonly SearchKind[] = ['artist', 'album', 'song'];

export function isKind(value: string): value is SearchKind {
  return (ALL_KINDS as readonly string[]).includes(value);
}
