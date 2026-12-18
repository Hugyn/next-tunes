import type { SearchResult } from '@next-tunes/shared';
import { act, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { scrollIntoView } from '../../test/intersectionObserver';
import { renderWithStore } from '../../test/renderWithStore';
import { ResultsList } from './ResultsList';
import { searchMusic } from './searchSlice';

const song = (i: number): SearchResult => ({
  id: `song-${i}`,
  kind: 'song',
  title: `Song ${i}`,
  artistName: 'Adele',
});

// Drive the store with the thunk's own actions, so no network is involved.
const pending = searchMusic.pending('request-1', 'adele');
const fulfilled = (results: SearchResult[]) => searchMusic.fulfilled(results, 'request-1', 'adele');

describe('ResultsList', () => {
  it('shows nothing before the first search', () => {
    const { container } = renderWithStore(<ResultsList />);

    expect(container).toBeEmptyDOMElement();
  });

  it('shows a loading message while searching', () => {
    const { store } = renderWithStore(<ResultsList />);

    act(() => {
      store.dispatch(pending);
    });

    expect(screen.getByText('Searching…')).toBeInTheDocument();
  });

  it('shows the first 10 results with their title, type and artist', () => {
    const { store } = renderWithStore(<ResultsList />);

    act(() => {
      store.dispatch(pending);
      store.dispatch(fulfilled(Array.from({ length: 25 }, (_, i) => song(i))));
    });

    const items = within(screen.getByRole('list')).getAllByRole('listitem');
    expect(items).toHaveLength(10);
    expect(items[0]).toHaveTextContent('Song 0');
    expect(items[0]).toHaveTextContent('Song · Adele');
    expect(screen.getByRole('heading', { name: 'Results for “adele”' })).toBeInTheDocument();
  });

  it('reveals 10 more each time the user scrolls to the end, then says it is the end', () => {
    const { store } = renderWithStore(<ResultsList />);
    act(() => {
      store.dispatch(pending);
      store.dispatch(fulfilled(Array.from({ length: 25 }, (_, i) => song(i))));
    });
    const countItems = () => within(screen.getByRole('list')).getAllByRole('listitem').length;
    expect(countItems()).toBe(10);
    expect(screen.queryByText('End of results')).not.toBeInTheDocument();

    act(() => scrollIntoView());
    expect(countItems()).toBe(20);

    act(() => scrollIntoView());
    expect(countItems()).toBe(25);
    expect(screen.getByText('End of results')).toBeInTheDocument();
  });

  it('says so when nothing matches', () => {
    const { store } = renderWithStore(<ResultsList />);

    act(() => {
      store.dispatch(pending);
      store.dispatch(fulfilled([]));
    });

    expect(screen.getByText('No results for “adele”.')).toBeInTheDocument();
    expect(screen.queryByRole('list')).not.toBeInTheDocument();
  });

  it('shows the error when the search fails', () => {
    const { store } = renderWithStore(<ResultsList />);

    act(() => {
      store.dispatch(pending);
      store.dispatch(
        searchMusic.rejected(new Error('iTunes is not responding.'), 'request-1', 'adele'),
      );
    });

    expect(screen.getByText('iTunes is not responding.')).toBeInTheDocument();
  });
});
