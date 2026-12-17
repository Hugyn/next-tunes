import path from 'node:path';
import express, { type Express } from 'express';

export interface AppOptions {
  /** Folder holding the built client (index.html and assets). */
  clientDist: string;
}

/**
 * Builds the Express app without starting it, so tests can drive it
 * through Supertest. The /api/search proxy is added in M2.
 */
export function createApp({ clientDist }: AppOptions): Express {
  const app = express();
  app.disable('x-powered-by');

  app.use(express.static(clientDist));

  // Client-side routes fall back to the app shell; /api paths never do.
  app.get(/^(?!\/api\/).*/, (_req, res) => {
    res.sendFile(path.join(clientDist, 'index.html'));
  });

  return app;
}
