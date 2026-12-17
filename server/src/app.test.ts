import path from 'node:path';
import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { createApp } from './app.js';

const app = createApp({
  clientDist: path.resolve(import.meta.dirname, '../test/fixtures/client'),
});

describe('static client', () => {
  it.each(['/', '/some/client/route'])('serves index.html at %s', async (url) => {
    const res = await request(app).get(url);

    expect(res.status).toBe(200);
    expect(res.text).toContain('client shell');
  });

  it('does not serve the client for unknown /api paths', async () => {
    const res = await request(app).get('/api/unknown');

    expect(res.status).toBe(404);
  });
});
