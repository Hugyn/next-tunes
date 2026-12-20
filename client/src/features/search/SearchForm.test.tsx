import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { renderWithStore } from '../../test/renderWithStore';
import { SearchForm } from './SearchForm';

const fetchMock = vi.fn<(url: string) => Promise<Response>>();

describe('SearchForm', () => {
  beforeEach(() => {
    vi.stubGlobal('fetch', fetchMock);
    fetchMock.mockResolvedValue(Response.json({ results: [] }));
  });

  afterEach(() => {
    fetchMock.mockReset();
    vi.unstubAllGlobals();
  });

  it('searches for the trimmed term when Enter is pressed', async () => {
    const { store } = renderWithStore(<SearchForm />);

    await userEvent.type(
      screen.getByRole('searchbox', { name: /search for an artist/i }),
      '  adele {Enter}',
    );

    expect(store.getState().search.term).toBe('adele');
    expect(fetchMock).toHaveBeenCalledOnce();
  });

  it('searches when the button is clicked', async () => {
    const { store } = renderWithStore(<SearchForm />);

    await userEvent.type(screen.getByRole('searchbox'), 'coldplay');
    await userEvent.click(screen.getByRole('button', { name: 'Search' }));

    expect(store.getState().search.term).toBe('coldplay');
  });

  it('shows the animated placeholder only while the box is empty', async () => {
    renderWithStore(<SearchForm />);
    expect(screen.getByTestId('animated-placeholder')).toHaveTextContent(/^Search for/);

    await userEvent.type(screen.getByRole('searchbox'), 'a');
    expect(screen.queryByTestId('animated-placeholder')).not.toBeInTheDocument();

    await userEvent.clear(screen.getByRole('searchbox'));
    expect(screen.getByTestId('animated-placeholder')).toBeInTheDocument();
  });

  it('jumps to the search box with Ctrl+K', async () => {
    renderWithStore(<SearchForm />);
    expect(screen.getByRole('searchbox')).not.toHaveFocus();

    await userEvent.keyboard('{Control>}k{/Control}');

    expect(screen.getByRole('searchbox')).toHaveFocus();
  });

  it('does nothing for a blank term', async () => {
    const { store } = renderWithStore(<SearchForm />);

    await userEvent.type(screen.getByRole('searchbox'), '   {Enter}');

    expect(store.getState().search.status).toBe('idle');
    expect(fetchMock).not.toHaveBeenCalled();
  });
  describe('the "I\'m looking for" card', () => {
    const searchbox = () => screen.getByRole('searchbox', { name: /search for an artist/i });
    const card = () => screen.queryByRole('group', { name: "I'm looking for" });

    it('opens when the search box is focused', async () => {
      renderWithStore(<SearchForm />);
      expect(card()).not.toBeInTheDocument();

      await userEvent.click(searchbox());

      expect(card()).toBeInTheDocument();
    });

    it('toggles a kind on and off', async () => {
      renderWithStore(<SearchForm />);
      await userEvent.click(searchbox());
      const songs = screen.getByRole('button', { name: 'Songs' });

      await userEvent.click(songs);
      expect(songs).toHaveAttribute('aria-pressed', 'true');
      expect(card()).toBeInTheDocument();

      await userEvent.click(songs);
      expect(songs).toHaveAttribute('aria-pressed', 'false');
    });

    it('searches only the kinds picked', async () => {
      renderWithStore(<SearchForm />);
      await userEvent.click(searchbox());
      await userEvent.click(screen.getByRole('button', { name: 'Songs' }));

      await userEvent.type(searchbox(), 'adele{Enter}');

      expect(fetchMock).toHaveBeenCalledWith('/api/search?term=adele&types=song');
    });

    it('closes on Escape', async () => {
      renderWithStore(<SearchForm />);
      await userEvent.click(searchbox());

      await userEvent.keyboard('{Escape}');

      expect(card()).not.toBeInTheDocument();
    });

    it('closes when focus leaves the form', async () => {
      renderWithStore(
        <>
          <SearchForm />
          <button type="button">Elsewhere</button>
        </>,
      );
      await userEvent.click(searchbox());

      await userEvent.click(screen.getByRole('button', { name: 'Elsewhere' }));

      expect(card()).not.toBeInTheDocument();
    });
  });
});
