import { Hono } from 'hono';
import type { AppEnv, Env } from './env';
import { goals } from './routes/goals';
import { memory } from './routes/memory';
import { plan } from './routes/plan';
import { screens } from './routes/screens';
import { settings } from './routes/settings';
import { weight } from './routes/weight';
import { syncAll } from './sync/run';

const api = new Hono<AppEnv>().basePath('/api');

api.get('/health', (c) => c.json({ ok: true, version: c.env.APP_VERSION }));
api.route('/', screens);
api.route('/plan', plan);
api.route('/goals', goals);
api.route('/memory', memory);
api.route('/settings', settings);
api.route('/weight', weight);
api.post('/sync', async (c) => c.json(await syncAll(c.env)));
api.notFound((c) => c.json({ error: 'not_found' }, 404));

async function scheduled(_event: ScheduledController, env: Env, ctx: ExecutionContext): Promise<void> {
  ctx.waitUntil(syncAll(env).then(() => undefined));
}

// Hono's app already is a fetch handler; the cron handler rides on the same default export.
export default Object.assign(api, { scheduled });
