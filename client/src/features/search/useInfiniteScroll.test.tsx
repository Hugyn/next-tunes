import { act, render } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { activeObserverCount, scrollIntoView } from '../../test/intersectionObserver';
import { useInfiniteScroll } from './useInfiniteScroll';

function Marker(props: { onReachEnd: () => void; hasMore: boolean }) {
  const ref = useInfiniteScroll<HTMLDivElement>({ ...props, itemCount: 10 });
  return <div ref={ref} />;
}

describe('useInfiniteScroll', () => {
  it('calls onReachEnd when the marker scrolls into view', () => {
    const onReachEnd = vi.fn();
    render(<Marker onReachEnd={onReachEnd} hasMore />);

    act(() => scrollIntoView());

    expect(onReachEnd).toHaveBeenCalledOnce();
  });

  it('does not watch the marker when there is nothing more to show', () => {
    const onReachEnd = vi.fn();
    render(<Marker onReachEnd={onReachEnd} hasMore={false} />);

    act(() => scrollIntoView());

    expect(onReachEnd).not.toHaveBeenCalled();
  });

  it('stops watching when the component goes away', () => {
    const { unmount } = render(<Marker onReachEnd={vi.fn()} hasMore />);
    expect(activeObserverCount()).toBe(1);

    unmount();

    expect(activeObserverCount()).toBe(0);
  });
});
