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

  it("shows an artist's first letter when there is no artwork", () => {
    renderItem({ id: 'artist-1', kind: 'artist', title: 'adele', artistName: 'adele' });

    expect(screen.queryByRole('presentation')).not.toBeInTheDocument();
    expect(screen.getByText('A')).toBeInTheDocument();
    expect(screen.getByRole('listitem')).toHaveTextContent('Artist · adele');
  });
});
