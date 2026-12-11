import { describe, expect, it } from 'vitest';
import app from '../src/index';

const env = { APP_VERSION: 'dev' };

describe('API', () => {
  it('reports health with the deployed version', async () => {
    const response = await app.request('/api/health', {}, env);
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ ok: true, version: 'dev' });
  });

  it('answers unknown API routes with a JSON 404', async () => {
    const response = await app.request('/api/nope', {}, env);
    expect(response.status).toBe(404);
    expect(await response.json()).toEqual({ error: 'not_found' });
  });
});
