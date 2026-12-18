import type { ItunesResult, SearchResult } from '@next-tunes/shared';

/** Turns any iTunes result into one SearchResult shape. */
export function toSearchResult(result: ItunesResult): SearchResult {
  switch (result.wrapperType) {
    case 'artist':
      return {
        id: `artist-${result.artistId}`,
        kind: 'artist',
        title: result.artistName,
        artistName: result.artistName,
        url: result.artistLinkUrl,
      };
    case 'collection':
      return {
        id: `album-${result.collectionId}`,
        kind: 'album',
        title: result.collectionName,
        artistName: result.artistName,
        artworkUrl: result.artworkUrl100,
        url: result.collectionViewUrl,
      };
    case 'track':
      return {
        id: `song-${result.trackId}`,
        kind: 'song',
        title: result.trackName,
        artistName: result.artistName,
        artworkUrl: result.artworkUrl100,
        url: result.trackViewUrl,
      };
  }
}
