// Types shared by client and server. Types only: import with `import type`.

/** The iTunes fields we use. `wrapperType` tells the three kinds apart. */
export interface ItunesArtist {
  wrapperType: 'artist';
  artistId: number;
  artistName: string;
  artistLinkUrl?: string;
}

export interface ItunesAlbum {
  wrapperType: 'collection';
  collectionId: number;
  collectionName: string;
  artistName: string;
  artworkUrl100?: string;
  collectionViewUrl?: string;
}

export interface ItunesSong {
  wrapperType: 'track';
  trackId: number;
  trackName: string;
  artistName: string;
  artworkUrl100?: string;
  trackViewUrl?: string;
}

export type ItunesResult = ItunesArtist | ItunesAlbum | ItunesSong;

/** Body of a successful GET /api/search. `total` counts every result, not just this page. */
export interface SearchResponse {
  results: ItunesResult[];
  total: number;
}

/** Body of a failed GET /api/search. */
export interface ApiError {
  error: string;
}
