import type { SearchResult } from '@next-tunes/shared';
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { ResultItem } from './ResultItem';

function renderItem(result: SearchResult) {
  return render(
    <ul>
      <ResultItem result={result} />
    </ul>,
  );
}

describe('ResultItem', () => {
  it('shows the artwork, title, artist and type', () => {
    renderItem({
      id: 'album-1',
      kind: 'album',
      title: '21',
      artistName: 'Adele',
      artworkUrl: 'https://example.com/21.jpg',
    });

    const item = screen.getByRole('listitem');
    expect(item).toHaveTextContent('21');
    expect(item).toHaveTextContent('Album · Adele');
    // Decorative image (empty alt), so it has the "presentation" role.
    expect(screen.getByRole('presentation')).toHaveAttribute('src', 'https://example.com/21.jpg');
  });

  it('links to the result on Apple Music, in a new tab', () => {
    renderItem({
      id: 'song-1',
      kind: 'song',
      title: 'Hello',
      artistName: 'Adele',
      url: 'https://music.apple.com/gb/song/1',
    });

    const link = screen.getByRole('link', { name: /hello/i });
    expect(link).toHaveAttribute('href', 'https://music.apple.com/gb/song/1');
    expect(link).toHaveAttribute('target', '_blank');
    expect(link).toHaveAttribute('rel', 'noopener noreferrer');
    expect(link).toHaveAccessibleName('Hello (opens Apple Music in a new tab)');
  });

  it('shows the title without a link when there is no URL', () => {
    renderItem({ id: 'song-1', kind: 'song', title: 'Hello', artistName: 'Adele' });

    expect(screen.queryByRole('link')).not.toBeInTheDocument();
    expect(screen.getByText('Hello')).toBeInTheDocument();
  });

  it("shows an artist's first letter when there is no artwork", () => {
    renderItem({ id: 'artist-1', kind: 'artist', title: 'adele', artistName: 'adele' });

    expect(screen.queryByRole('presentation')).not.toBeInTheDocument();
    expect(screen.getByText('A')).toBeInTheDocument();
    expect(screen.getByRole('listitem')).toHaveTextContent('Artist · adele');
  });
});
