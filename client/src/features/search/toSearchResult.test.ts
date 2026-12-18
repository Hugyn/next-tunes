import { describe, expect, it } from 'vitest';
import { toSearchResult } from './toSearchResult';

describe('toSearchResult', () => {
  it('converts an artist', () => {
    expect(
      toSearchResult({
        wrapperType: 'artist',
        artistId: 1,
        artistName: 'Adele',
        artistLinkUrl: 'https://music.apple.com/artist/1',
      }),
    ).toEqual({
      id: 'artist-1',
      kind: 'artist',
      title: 'Adele',
      artistName: 'Adele',
      url: 'https://music.apple.com/artist/1',
    });
  });

  it('converts an album', () => {
    expect(
      toSearchResult({
        wrapperType: 'collection',
        collectionId: 2,
        collectionName: '21',
        artistName: 'Adele',
        artworkUrl100: 'https://example.com/21.jpg',
        collectionViewUrl: 'https://music.apple.com/album/2',
      }),
    ).toEqual({
      id: 'album-2',
      kind: 'album',
      title: '21',
      artistName: 'Adele',
      artworkUrl: 'https://example.com/21.jpg',
      url: 'https://music.apple.com/album/2',
    });
  });

  it('converts a song', () => {
    expect(
      toSearchResult({
        wrapperType: 'track',
        trackId: 3,
        trackName: 'Hello',
        artistName: 'Adele',
        artworkUrl100: 'https://example.com/25.jpg',
        trackViewUrl: 'https://music.apple.com/song/3',
      }),
    ).toEqual({
      id: 'song-3',
      kind: 'song',
      title: 'Hello',
      artistName: 'Adele',
      artworkUrl: 'https://example.com/25.jpg',
      url: 'https://music.apple.com/song/3',
    });
  });

  it('leaves artwork and link out when iTunes has none', () => {
    const result = toSearchResult({
      wrapperType: 'track',
      trackId: 3,
      trackName: 'Hello',
      artistName: 'Adele',
    });

    expect(result.artworkUrl).toBeUndefined();
    expect(result.url).toBeUndefined();
  });
});
