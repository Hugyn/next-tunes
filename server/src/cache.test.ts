import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cached } from './cache.js';

describe('cached', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('loads again once the entry has expired', async () => {
    const load = vi.fn(async (key: string) => key);
    const get = cached(load, { ttlMs: 1_000, maxEntries: 10 });

    await get('a');
    await get('a');
    expect(load).toHaveBeenCalledTimes(1);

    vi.advanceTimersByTime(1_000);
    await get('a');
    expect(load).toHaveBeenCalledTimes(2);
  });

  it('drops the oldest entry when full', async () => {
    const load = vi.fn(async (key: string) => key);
    const get = cached(load, { ttlMs: 1_000, maxEntries: 2 });

    await get('a');
    await get('b');
    await get('c');
    await get('b');
    expect(load).toHaveBeenCalledTimes(3);

    await get('a');
    expect(load).toHaveBeenCalledTimes(4);
  });
});
