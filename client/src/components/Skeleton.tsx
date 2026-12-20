import { useEffect, useRef } from 'react';

/** A soft light band. Fixed to the viewport, so every skeleton on the page shimmers as one. */
const BAND = 'linear-gradient(90deg, transparent, rgb(255 255 255 / 0.7), transparent)';

const SWEEP: Keyframe[] = [{ backgroundPosition: '-50vw 0' }, { backgroundPosition: '150vw 0' }];
const SWEEP_MS = 1800;

function useShimmer() {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const element = ref.current;
    // jsdom and old browsers have no Web Animations API: show a still placeholder.
    if (!element || typeof element.animate !== 'function') return;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const animation = element.animate(SWEEP, {
      duration: SWEEP_MS,
      iterations: Number.POSITIVE_INFINITY,
      easing: 'ease-in-out',
    });
    // Starting every skeleton at the same moment keeps their bands lined up.
    animation.startTime = 0;
    const sync = () => (reducedMotion.matches ? animation.pause() : animation.play());
    sync();
    reducedMotion.addEventListener('change', sync);
    return () => {
      reducedMotion.removeEventListener('change', sync);
      animation.cancel();
    };
  }, []);

  return ref;
}

/**
 * A grey loading placeholder with a quiet shimmer. Size and shape it with classes.
 * Hidden from screen readers: the page announces loading in its status message.
 */
export function Skeleton({ className = 'h-4 w-full rounded-lg' }: { className?: string }) {
  const shimmer = useShimmer();

  return (
    <span
      ref={shimmer}
      aria-hidden="true"
      className={`block bg-slate-200 ${className}`}
      style={{
        backgroundImage: BAND,
        backgroundSize: '50vw 100%',
        backgroundRepeat: 'no-repeat',
        backgroundAttachment: 'fixed',
      }}
    />
  );
}
