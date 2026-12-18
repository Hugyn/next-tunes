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

  it('does nothing for a blank term', async () => {
    const { store } = renderWithStore(<SearchForm />);

    await userEvent.type(screen.getByRole('searchbox'), '   {Enter}');

    expect(store.getState().search.status).toBe('idle');
    expect(fetchMock).not.toHaveBeenCalled();
  });
});
