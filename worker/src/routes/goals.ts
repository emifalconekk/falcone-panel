import { Hono } from 'hono';
import { isDate } from '../dates';
import type { AppEnv } from '../env';
import { allGoals } from '../db/queries';
import { goalView } from '../views/shared';

type GoalInput = { kind?: unknown; distanceM?: unknown; targetSec?: unknown; date?: unknown; surface?: unknown; wakeTime?: unknown };

const MIN_RACE_M = 1500;
const MAX_RACE_M = 42195;

function validRace(b: GoalInput): boolean {
  return (
    typeof b.distanceM === 'number' && b.distanceM >= MIN_RACE_M && b.distanceM <= MAX_RACE_M &&
    typeof b.targetSec === 'number' && b.targetSec > 0 &&
    isDate(b.date) && (b.surface === 'street' || b.surface === 'treadmill')
  );
}

function validWake(b: GoalInput): boolean {
  return typeof b.wakeTime === 'string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(b.wakeTime);
}

export const goals = new Hono<AppEnv>()
  .get('/', async (c) => c.json((await allGoals(c.env.DB)).map((g) => goalView(g, null))))
  .post('/', async (c) => {
    const b = await c.req.json<GoalInput>();
    if (!((b.kind === 'race' && validRace(b)) || (b.kind === 'wake' && validWake(b)))) return c.json({ error: 'invalid_goal' }, 400);
    const row = await c.env.DB
      .prepare('INSERT INTO goals (kind, distance_m, target_s, date, surface, wake_time, created_at) VALUES (?, ?, ?, ?, ?, ?, ?) RETURNING id')
      .bind(b.kind, b.kind === 'race' ? b.distanceM : null, b.kind === 'race' ? b.targetSec : null, b.kind === 'race' ? b.date : null, b.kind === 'race' ? b.surface : null, b.kind === 'wake' ? b.wakeTime : null, new Date().toISOString())
      .first<{ id: number }>();
    return c.json({ id: row!.id }, 201);
  })
  .delete('/:id', async (c) => {
    const result = await c.env.DB.prepare('DELETE FROM goals WHERE id = ?').bind(Number(c.req.param('id'))).run();
    return result.meta.changes ? c.json({ ok: true }) : c.json({ error: 'not_found' }, 404);
  });
