import { addDays } from '@panel/core';

/** Links each planned run to a run done that day; past sessions without one become missed. */
export async function reconcilePlan(db: D1Database, today: string): Promise<void> {
  const from = addDays(today, -14);
  await db.batch([
    db
      .prepare(
        `UPDATE plan_sessions SET status = 'done', activity_id = (
           SELECT id FROM activities a WHERE a.date = plan_sessions.date AND a.sport = 'run' ORDER BY a.distance_m DESC LIMIT 1)
         WHERE date BETWEEN ? AND ? AND EXISTS (SELECT 1 FROM activities a WHERE a.date = plan_sessions.date AND a.sport = 'run')`,
      )
      .bind(from, today),
    db.prepare("UPDATE plan_sessions SET status = 'missed' WHERE date BETWEEN ? AND ? AND status = 'planned'").bind(from, addDays(today, -1)),
  ]);
}
