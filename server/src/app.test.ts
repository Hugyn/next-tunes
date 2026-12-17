import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createApp } from './app.js';

describe('createApp', () => {
  let clientDist: string;

  // A throwaway folder standing in for the built client.
  beforeAll(() => {
    clientDist = mkdtempSync(path.join(tmpdir(), 'next-tunes-client-'));
    writeFileSync(path.join(clientDist, 'index.html'), '<!doctype html><title>shell</title>');
  });

  afterAll(() => {
    rmSync(clientDist, { recursive: true, force: true });
  });

  it('serves the client index.html at /', async () => {
    const res = await request(createApp({ clientDist })).get('/');

    expect(res.status).toBe(200);
    expect(res.type).toBe('text/html');
    expect(res.text).toContain('<title>shell</title>');
  });

  it('falls back to index.html for client-side routes', async () => {
    const res = await request(createApp({ clientDist })).get('/some/client/route');

    expect(res.status).toBe(200);
    expect(res.text).toContain('<title>shell</title>');
  });

  it('never serves the app shell for unknown /api paths', async () => {
    const res = await request(createApp({ clientDist })).get('/api/unknown');

    expect(res.status).toBe(404);
  });
});
