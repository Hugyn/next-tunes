// jsdom has no IntersectionObserver, so tests use this fake one.
// Call `scrollIntoView()` to pretend every watched element became visible.

const observers = new Set<FakeIntersectionObserver>();

class FakeIntersectionObserver implements IntersectionObserver {
  readonly root = null;
  readonly rootMargin = '';
  readonly thresholds = [];
  readonly scrollMargin = '';
  private readonly targets = new Set<Element>();
  private readonly callback: IntersectionObserverCallback;

  constructor(callback: IntersectionObserverCallback) {
    this.callback = callback;
    observers.add(this);
  }

  observe(target: Element) {
    this.targets.add(target);
  }

  unobserve(target: Element) {
    this.targets.delete(target);
  }

  disconnect() {
    this.targets.clear();
    observers.delete(this);
  }

  takeRecords() {
    return [];
  }

  trigger() {
    const entries = [...this.targets].map(
      (target) => ({ target, isIntersecting: true }) as IntersectionObserverEntry,
    );
    if (entries.length > 0) {
      this.callback(entries, this);
    }
  }
}

export function installFakeIntersectionObserver() {
  globalThis.IntersectionObserver = FakeIntersectionObserver;
}

/** Makes every watched element "visible", as if the user had scrolled to it. */
export function scrollIntoView() {
  for (const observer of [...observers]) {
    observer.trigger();
  }
}

/** How many observers are watching something right now. */
export function activeObserverCount() {
  return observers.size;
}
