import { useEffect, useRef } from 'react';

interface Options {
  /** Called when the marker scrolls into view. */
  onReachEnd: () => void;
  /** False when there is nothing more to show: the marker is not watched. */
  hasMore: boolean;
  /**
   * How many items are on screen. Watching starts again when it changes, so if
   * the marker is still in view after 10 more appear, it fires again.
   */
  itemCount: number;
}

/**
 * Returns a ref for a marker element placed after a list. When the marker
 * comes within 200px of the bottom of the screen, `onReachEnd` is called.
 */
export function useInfiniteScroll<T extends Element>({ onReachEnd, hasMore, itemCount }: Options) {
  const markerRef = useRef<T>(null);

  // biome-ignore lint/correctness/useExhaustiveDependencies: itemCount is a deliberate trigger, see Options
  useEffect(() => {
    const marker = markerRef.current;
    if (!hasMore || !marker) {
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          onReachEnd();
        }
      },
      { rootMargin: '0px 0px 200px 0px' },
    );
    observer.observe(marker);

    return () => observer.disconnect();
  }, [onReachEnd, hasMore, itemCount]);

  return markerRef;
}
