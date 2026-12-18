// Types shared by client and server. Types only: import with `import type`.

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

/** One shape for every kind of result, ready for the UI. */
export interface SearchResult {
  /** Unique across kinds, e.g. "album-403037872". */
  id: string;
  kind: 'artist' | 'album' | 'song';
  title: string;
  artistName: string;
  /** iTunes sends no artwork for artists. */
  artworkUrl?: string;
  /** Page for this result on Apple Music. */
  url?: string;
}
