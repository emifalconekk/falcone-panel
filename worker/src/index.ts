import { Hono } from 'hono';

type Env = { Bindings: { APP_VERSION: string } };

const api = new Hono<Env>().basePath('/api');

api.get('/health', (c) => c.json({ ok: true, version: c.env.APP_VERSION }));
api.notFound((c) => c.json({ error: 'not_found' }, 404));

export default api;
