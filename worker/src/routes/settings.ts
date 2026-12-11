import { Hono } from 'hono';
import type { AppEnv } from '../env';
import { readProfile, writeSetting } from '../db/profile';

const PHASES = new Set(['maintain', 'cut', 'bulk']);

export const settings = new Hono<AppEnv>()
  .get('/', async (c) => {
    const profile = await readProfile(c.env.DB);
    const month = new Date().toISOString().slice(0, 7);
    const cost = await c.env.DB.prepare('SELECT COALESCE(SUM(usd), 0) AS usd FROM ai_costs WHERE at LIKE ?').bind(`${month}%`).first<{ usd: number }>();
    return c.json({ caloriePhase: profile.caloriePhase, aiUsdThisMonth: cost?.usd ?? 0, aiConfigured: Boolean(c.env.ANTHROPIC_API_KEY) });
  })
  .put('/calorie-phase', async (c) => {
    const { phase } = await c.req.json<{ phase?: unknown }>();
    if (typeof phase !== 'string' || !PHASES.has(phase)) return c.json({ error: 'invalid_phase' }, 400);
    const profile = await readProfile(c.env.DB);
    await writeSetting(c.env.DB, 'profile', { ...profile, caloriePhase: phase });
    return c.json({ ok: true });
  });
