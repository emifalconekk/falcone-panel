import { Hono } from 'hono';
import { addDays, checkMove, mondayOf, weekdayOf } from '@panel/core';
import { isDate, localDate } from '../dates';
import type { AppEnv } from '../env';
import { readProfile } from '../db/profile';
import { planBetween } from '../db/queries';
import type { PlanRow } from '../db/rows';

const WEEKDAY_KEYS = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'] as const;
const LEG_DAY = /pierna|leg/i;

export const plan = new Hono<AppEnv>().put('/sessions/:id/date', async (c) => {
  const { date: target } = await c.req.json<{ date?: unknown }>();
  if (!isDate(target)) return c.json({ error: 'invalid_date' }, 400);
  const db = c.env.DB;
  const run = await db.prepare('SELECT * FROM plan_sessions WHERE id = ?').bind(c.req.param('id')).first<PlanRow>();
  if (!run) return c.json({ error: 'not_found' }, 404);
  const monday = mondayOf(run.date);
  const week = await planBetween(db, monday, addDays(monday, 6));
  const profile = await readProfile(db);
  const legDays = Array.from({ length: 7 }, (_, i) => addDays(monday, i)).filter((d) =>
    LEG_DAY.test(profile.gymSplit[WEEKDAY_KEYS[weekdayOf(d)]!] ?? ''),
  );
  const check = checkMove(run, target, week, legDays, localDate(c.env.TIMEZONE));
  if (!check.ok) return c.json({ error: 'rule', reason: check.reason }, 409);
  await db
    .prepare('UPDATE plan_sessions SET date = ?, moved_from = COALESCE(moved_from, ?) WHERE id = ?')
    .bind(target, run.date, run.id)
    .run();
  return c.json({ ok: true });
});
