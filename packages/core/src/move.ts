// Moving a run is the rare case: same week only, never onto another run, never in the past,
// and hard sessions (quality, long, test) neither back to back nor on or right after leg day.
import { addDays, mondayOf, type SessionKind } from './plan';

export type WeekRun = { id: string; date: string; kind: SessionKind };
export type MoveCheck = { ok: true } | { ok: false; reason: string };

const HARD = new Set<SessionKind>(['quality', 'long', 'test']);

export function checkMove(run: WeekRun, target: string, weekRuns: WeekRun[], legDays: string[], today: string): MoveCheck {
  if (target < today) return { ok: false, reason: 'Ese día ya pasó.' };
  if (mondayOf(target) !== mondayOf(run.date)) return { ok: false, reason: 'Solo se mueve dentro de la misma semana.' };
  const others = weekRuns.filter((r) => r.id !== run.id);
  if (others.some((r) => r.date === target)) return { ok: false, reason: 'Ya hay otra corrida ese día.' };
  if (!HARD.has(run.kind)) return { ok: true };
  const neighbours = [addDays(target, -1), addDays(target, 1)];
  if (others.some((r) => HARD.has(r.kind) && neighbours.includes(r.date))) {
    return { ok: false, reason: 'Quedaría pegada a otra sesión exigente.' };
  }
  if (legDays.includes(target) || legDays.includes(addDays(target, -1))) {
    return { ok: false, reason: 'Choca con el día de pierna.' };
  }
  return { ok: true };
}
