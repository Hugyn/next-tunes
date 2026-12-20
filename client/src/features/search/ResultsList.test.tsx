import type { SearchResult } from '@next-tunes/shared';
import { act, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { scrollIntoView } from '../../test/intersectionObserver';
import { renderWithStore } from '../../test/renderWithStore';
import { ResultsList } from './ResultsList';
import { searchMusic, toggleKind } from './searchSlice';

const song = (i: number): SearchResult => ({
  id: `song-${i}`,
  kind: 'song',
  title: `Song ${i}`,
  artistName: 'Adele',
});

// Drive the store with the thunk's own actions, so no network is involved.
const pending = searchMusic.pending('request-1', 'adele');
const fulfilled = (results: SearchResult[]) => searchMusic.fulfilled(results, 'request-1', 'adele');

/** The visible results area (a labelled <section>), not the hidden announcement. */
const resultsSection = () => screen.getByRole('region', { name: /results for/i });

describe('ResultsList', () => {
  it('shows a prompt before the first search, and no results section', () => {
    renderWithStore(<ResultsList />);

    expect(
      screen.getByText('Search for an artist, album or song to get started.'),
    ).toBeInTheDocument();
    expect(screen.queryByRole('heading')).not.toBeInTheDocument();
    expect(screen.getByRole('status')).toBeEmptyDOMElement();
  });

  it('tells screen readers what is happening as results load, scroll and filter', async () => {
    const album = (i: number): SearchResult => ({
      id: `album-${i}`,
      kind: 'album',
      title: `Album ${i}`,
      artistName: 'Adele',
    });
    const { store } = renderWithStore(<ResultsList />);
    const status = screen.getByRole('status');

    act(() => {
      store.dispatch(pending);
    });
    expect(status).toHaveTextContent('Searching for “adele”…');

    act(() => {
      store.dispatch(fulfilled([...Array.from({ length: 24 }, (_, i) => song(i)), album(1)]));
    });
    expect(status).toHaveTextContent('Showing 10 of 25 results for “adele”.');

    act(() => scrollIntoView());
    expect(status).toHaveTextContent('Showing 20 of 25 results for “adele”.');

    await userEvent.click(screen.getByRole('button', { name: 'Albums' }));
    expect(status).toHaveTextContent('Showing 1 of 1 albums for “adele”.');

    await userEvent.click(screen.getByRole('button', { name: 'Artists' }));
    expect(status).toHaveTextContent('No artists for “adele”.');
  });

  it('announces when nothing matches the search', () => {
    const { store } = renderWithStore(<ResultsList />);

    act(() => {
      store.dispatch(pending);
      store.dispatch(fulfilled([]));
    });

    expect(screen.getByRole('status')).toHaveTextContent('No results for “adele”.');
  });

  it('marks the results as busy while searching', () => {
    const { store } = renderWithStore(<ResultsList />);

    act(() => {
      store.dispatch(pending);
    });

    expect(resultsSection()).toHaveAttribute('aria-busy', 'true');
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

    expect(screen.getByTestId('scroll-fade')).toBeInTheDocument();

    act(() => scrollIntoView());
    expect(countItems()).toBe(25);
    expect(screen.getByText('End of results')).toBeInTheDocument();
    expect(screen.queryByTestId('scroll-fade')).not.toBeInTheDocument();
  });

  it('filters by kind with the tags, and shows all again with All', async () => {
    const album = (i: number): SearchResult => ({
      id: `album-${i}`,
      kind: 'album',
      title: `Album ${i}`,
      artistName: 'Adele',
    });
    const { store } = renderWithStore(<ResultsList />);
    act(() => {
      store.dispatch(pending);
      store.dispatch(fulfilled([song(1), album(1), song(2), album(2)]));
    });
    const titles = () =>
      within(screen.getByRole('list'))
        .getAllByRole('listitem')
        .map((item) => item.querySelector('p')?.textContent);
    expect(screen.getByRole('group', { name: 'Filter results' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'All' })).toHaveAttribute('aria-pressed', 'true');

    await userEvent.click(screen.getByRole('button', { name: 'Albums' }));
    expect(titles()).toEqual(['Album 1', 'Album 2']);
    expect(screen.getByRole('button', { name: 'Albums' })).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByRole('button', { name: 'All' })).toHaveAttribute('aria-pressed', 'false');

    await userEvent.click(screen.getByRole('button', { name: 'All' }));
    expect(titles()).toEqual(['Song 1', 'Album 1', 'Song 2', 'Album 2']);
  });

  it('shows no filter tags after a search for one kind only', () => {
    const { store } = renderWithStore(<ResultsList />);

    act(() => {
      store.dispatch(toggleKind('song'));
      store.dispatch(pending);
      store.dispatch(fulfilled([song(1)]));
    });

    expect(screen.queryByRole('group', { name: 'Filter results' })).not.toBeInTheDocument();
  });

  it('only offers tags for the kinds searched', () => {
    const { store } = renderWithStore(<ResultsList />);

    act(() => {
      store.dispatch(toggleKind('song'));
      store.dispatch(toggleKind('album'));
      store.dispatch(pending);
      store.dispatch(fulfilled([song(1)]));
    });

    const tags = within(screen.getByRole('group', { name: 'Filter results' }));
    expect(tags.getAllByRole('button').map((tag) => tag.textContent)).toEqual([
      'All',
      'Songs',
      'Albums',
    ]);
  });

  it('says so when a filter matches nothing', async () => {
    const { store } = renderWithStore(<ResultsList />);
    act(() => {
      store.dispatch(pending);
      store.dispatch(fulfilled([song(1)]));
    });

    await userEvent.click(screen.getByRole('button', { name: 'Artists' }));

    expect(within(resultsSection()).getByText('No artists for “adele”.')).toBeInTheDocument();
  });

  it('says so when nothing matches', () => {
    const { store } = renderWithStore(<ResultsList />);

    act(() => {
      store.dispatch(pending);
      store.dispatch(fulfilled([]));
    });

    expect(within(resultsSection()).getByText('No results for “adele”.')).toBeInTheDocument();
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

    expect(screen.getByRole('alert')).toHaveTextContent('iTunes is not responding.');
  });

  it('searches again for the same term when Try again is clicked', async () => {
    const itunesSong = {
      wrapperType: 'track',
      trackId: 1,
      trackName: 'Hello',
      artistName: 'Adele',
    };
    const fetchMock = vi.fn(async () => Response.json({ results: [itunesSong] }));
    vi.stubGlobal('fetch', fetchMock);
    const { store } = renderWithStore(<ResultsList />);
    act(() => {
      store.dispatch(pending);
      store.dispatch(
        searchMusic.rejected(new Error('iTunes is not responding.'), 'request-1', 'adele'),
      );
    });

    await userEvent.click(screen.getByRole('button', { name: 'Try again' }));

    expect(fetchMock).toHaveBeenCalledWith('/api/search?term=adele');
    expect(await screen.findByText('Hello')).toBeInTheDocument();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    vi.unstubAllGlobals();
  });
});
