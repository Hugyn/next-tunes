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
