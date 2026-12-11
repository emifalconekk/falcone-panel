import { upsert } from '../db/upsert';

type Set = { done?: boolean };
type Workout = { d?: string; start?: number; name?: string; title?: string; entries?: { id: string; sets?: Set[] }[] };

const MS_PER_DAY = 86_400_000;

/** Reads the openGym app state (GET /api/data with the paired token) and stores each workout. */
export async function syncOpenGym(db: D1Database, baseUrl: string, token: string, fetcher: typeof fetch = fetch): Promise<number> {
  const response = await fetcher(`${baseUrl.replace(/\/+$/, '')}/api/data`, { headers: { Authorization: `Bearer ${token}` } });
  if (!response.ok) throw new Error(`openGym: HTTP ${response.status}`);
  const { state } = (await response.json()) as { state?: { workouts?: Workout[] } };
  const rows = (state?.workouts ?? [])
    .map((w) => {
      // Montevideo is UTC-3 all year (no daylight saving since 2015).
      const date = w.d ?? (w.start ? new Date(w.start - 3 * 3_600_000).toISOString().slice(0, 10) : null);
      if (!date) return null;
      const sets = (w.entries ?? []).reduce((n, e) => n + (e.sets ?? []).filter((s) => s.done).length, 0);
      return { id: String(w.start ?? date), date, name: w.name ?? w.title ?? 'Gimnasio', sets, exercises: JSON.stringify((w.entries ?? []).map((e) => e.id)) };
    })
    .filter((r): r is NonNullable<typeof r> => r !== null && r.sets > 0)
    // Only the recent past is needed on each run; the first import brings everything.
    .filter((r) => Date.now() - Date.parse(r.date) < 400 * MS_PER_DAY);
  if (rows.length) await db.batch(rows.map((r) => upsert(db, 'gym_sessions', 'id', r)));
  return rows.length;
}
