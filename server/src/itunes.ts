import type { ItunesResult } from '@next-tunes/shared';

const ITUNES_URL = 'https://itunes.apple.com/search';
const ENTITIES = ['musicArtist', 'album', 'song'] as const;
const RESULTS_PER_ENTITY = 50;
const TIMEOUT_MS = 8_000;

async function fetchEntity(term: string, entity: string): Promise<ItunesResult[]> {
  const params = new URLSearchParams({
    term,
    entity,
    media: 'music',
    country: 'GB',
    limit: String(RESULTS_PER_ENTITY),
  });
  const response = await fetch(`${ITUNES_URL}?${params}`, {
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  if (!response.ok) {
    throw new Error(`iTunes responded with ${response.status}`);
  }
  const body = (await response.json()) as { results: ItunesResult[] };
  return body.results;
}

/** Takes one item from each list in turn: [a1, b1, c1, a2, b2, c2, ...]. */
export function interleave<T>(lists: T[][]): T[] {
  const longest = Math.max(0, ...lists.map((list) => list.length));
  return Array.from({ length: longest }, (_, i) =>
    lists.flatMap((list) => list.slice(i, i + 1)),
  ).flat();
}

/**
 * Finds artists, albums and songs for a term, best matches of each first.
 * One call per entity, because a combined call leaves out most albums.
 */
export async function searchItunes(term: string): Promise<ItunesResult[]> {
  return interleave(await Promise.all(ENTITIES.map((entity) => fetchEntity(term, entity))));
}
