import { act, renderHook } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { MAX_RECENT_SEARCHES, RECENT_SEARCHES_KEY, useRecentSearches } from './useRecentSearches';

describe('useRecentSearches', () => {
  it('starts empty', () => {
    const { result } = renderHook(() => useRecentSearches());

    expect(result.current.searches).toEqual([]);
  });

  it('puts the newest search first and keeps a repeated term once', () => {
    const { result } = renderHook(() => useRecentSearches());

    act(() => {
      result.current.add('adele');
      result.current.add('drake');
      result.current.add('Adele');
    });

    expect(result.current.searches).toEqual(['Adele', 'drake']);
  });

  it(`keeps only the last ${MAX_RECENT_SEARCHES}`, () => {
    const { result } = renderHook(() => useRecentSearches());

    act(() => {
      for (const term of ['a', 'b', 'c', 'd', 'e', 'f']) {
        result.current.add(term);
      }
    });

    expect(result.current.searches).toEqual(['f', 'e', 'd', 'c', 'b']);
  });

  it('removes one search, or clears them all', () => {
    const { result } = renderHook(() => useRecentSearches());
    act(() => {
      result.current.add('adele');
      result.current.add('drake');
    });

    act(() => result.current.remove('adele'));
    expect(result.current.searches).toEqual(['drake']);

    act(() => result.current.clear());
    expect(result.current.searches).toEqual([]);
  });

  it('remembers searches between visits', () => {
    const first = renderHook(() => useRecentSearches());
    act(() => first.result.current.add('adele'));
    first.unmount();

    const { result } = renderHook(() => useRecentSearches());

    expect(result.current.searches).toEqual(['adele']);
  });

  it('ignores saved data that is broken', () => {
    localStorage.setItem(RECENT_SEARCHES_KEY, '{not json');

    const { result } = renderHook(() => useRecentSearches());

    expect(result.current.searches).toEqual([]);
  });
});
