import type { ItunesResult } from '@next-tunes/shared';

const ITUNES_URL = 'https://itunes.apple.com/search';
const ENTITIES = ['musicArtist', 'album', 'song'];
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

/** One call per type, because a single combined call leaves out most albums. */
export async function searchItunes(term: string): Promise<ItunesResult[]> {
  const lists = await Promise.all(ENTITIES.map((entity) => fetchEntity(term, entity)));
  return mix(lists);
}
