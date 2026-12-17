import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { createApp } from './app.js';

describe('createApp', () => {
  it('answers HTTP requests (smoke test)', async () => {
    const app = createApp({ clientDist: 'unused-in-this-test' });

    const res = await request(app).get('/api/unknown');

    expect(res.status).toBe(404);
  });
});
