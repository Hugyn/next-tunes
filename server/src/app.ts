import path from 'node:path';
import express, { type Express } from 'express';
import { createSearchRouter } from './searchRouter.js';

export interface AppOptions {
  /** Folder holding the built client (index.html and assets). */
  clientDist: string;
}

/**
 * Builds the Express app without starting it, so tests can drive it
 * through Supertest.
 */
export function createApp({ clientDist }: AppOptions): Express {
  const app = express();
  app.disable('x-powered-by');

  app.use('/api', createSearchRouter());
  app.use(express.static(clientDist));

  // Client-side routes fall back to the app shell; /api paths never do.
  app.get(/^(?!\/api\/).*/, (_req, res) => {
    res.sendFile(path.join(clientDist, 'index.html'));
  });

  return app;
}
