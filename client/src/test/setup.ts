// Runs before every client test file.
import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterEach } from 'vitest';
import { installFakeIntersectionObserver } from './intersectionObserver';

installFakeIntersectionObserver();

// Unmount whatever the previous test rendered and forget saved searches,
// so tests never share a DOM or localStorage.
afterEach(() => {
  cleanup();
  localStorage.clear();
});
