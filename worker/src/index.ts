import { Hono } from 'hono';
import type { AppEnv } from './env';
import { goals } from './routes/goals';
import { memory } from './routes/memory';
import { plan } from './routes/plan';
import { screens } from './routes/screens';
import { settings } from './routes/settings';
import { weight } from './routes/weight';

const api = new Hono<AppEnv>().basePath('/api');

api.get('/health', (c) => c.json({ ok: true, version: c.env.APP_VERSION }));
api.route('/', screens);
api.route('/plan', plan);
api.route('/goals', goals);
api.route('/memory', memory);
api.route('/settings', settings);
api.route('/weight', weight);
api.notFound((c) => c.json({ error: 'not_found' }, 404));

export default api;
