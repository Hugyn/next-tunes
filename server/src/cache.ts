interface Entry<T> {
  value: Promise<T>;
  expiresAt: number;
}

/**
 * Remembers the result of an async lookup by key for `ttlMs`.
 * Simultaneous calls share one lookup, and failures are not remembered.
 */
export function cached<T>(
  load: (key: string) => Promise<T>,
  { ttlMs, maxEntries }: { ttlMs: number; maxEntries: number },
): (key: string) => Promise<T> {
  const entries = new Map<string, Entry<T>>();

  return (key) => {
    const hit = entries.get(key);
    if (hit && hit.expiresAt > Date.now()) {
      return hit.value;
    }
    entries.delete(key);

    // A Map keeps insertion order, so the first key is the oldest.
    const [oldest] = entries.keys();
    if (oldest !== undefined && entries.size >= maxEntries) {
      entries.delete(oldest);
    }

    const value = load(key).catch((error: unknown) => {
      entries.delete(key);
      throw error;
    });
    entries.set(key, { value, expiresAt: Date.now() + ttlMs });
    return value;
  };
}
