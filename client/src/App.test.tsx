import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import App from './App';
import { renderWithStore } from './test/renderWithStore';

describe('App', () => {
  it('renders the page heading', () => {
    renderWithStore(<App />);

    expect(screen.getByRole('heading', { level: 1, name: 'next-tunes' })).toBeInTheDocument();
  });

  it('renders the header, main and search landmarks', () => {
    renderWithStore(<App />);

    expect(screen.getByRole('banner')).toBeInTheDocument();
    expect(screen.getByRole('main')).toBeInTheDocument();
    expect(screen.getByRole('search')).toBeInTheDocument();
  });
});
