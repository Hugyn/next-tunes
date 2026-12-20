import type { ItunesResult } from '@next-tunes/shared';
import { ALL_KINDS, type SearchKind } from './kinds.js';

const ITUNES_URL = 'https://itunes.apple.com/search';
const TIMEOUT_MS = 8_000;

/** The iTunes `entity` for each kind. */
const ENTITIES = { artist: 'musicArtist', album: 'album', song: 'song' } as const;

/**
 * Results to ask for per kind. iTunes paging (offset) is unreliable, so each search
 * fetches everything up front: the fewer the kinds, the more of each, up to the
 * iTunes maximum of 200.
 */
const LIMITS = { 1: 200, 2: 100, 3: 50 } as const;

async function fetchEntity(term: string, entity: string, limit: number): Promise<ItunesResult[]> {
  const params = new URLSearchParams({
    term,
    entity,
    media: 'music',
    country: 'GB',
    limit: String(limit),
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

/** Takes one from each list in turn, so the first results show every type. */
function mix(lists: ItunesResult[][]): ItunesResult[] {
  const longest = Math.max(...lists.map((list) => list.length));
  const mixed: ItunesResult[] = [];
  for (let i = 0; i < longest; i++) {
    for (const list of lists) {
      const result = list[i];
      if (result) {
        mixed.push(result);
      }
    }
  }
  return mixed;
}

/**
 * One call per kind, because a single combined call leaves out most albums.
 * With no kinds given, searches all three.
 */
export async function searchItunes(
  term: string,
  kinds: readonly SearchKind[] = ALL_KINDS,
): Promise<ItunesResult[]> {
  const picked = ALL_KINDS.filter((kind) => kinds.length === 0 || kinds.includes(kind));
  const limit = LIMITS[picked.length as keyof typeof LIMITS];
  const lists = await Promise.all(picked.map((kind) => fetchEntity(term, ENTITIES[kind], limit)));
  return mix(lists);
}
