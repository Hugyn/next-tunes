import { describe, expect, it } from 'vitest';
import { store } from './index';

describe('store', () => {
  it('starts with an empty, idle search', () => {
    expect(store.getState().search).toEqual({
      term: '',
      kinds: [],
      searchedKinds: [],
      results: [],
      filter: 'all',
      visibleCount: 0,
      status: 'idle',
      error: null,
      latestRequestId: null,
    });
  });
});
