import { localDate } from '../dates';
import type { Env } from '../env';
import { syncGarmin, type GarminSyncResult } from './garmin';
import { mcpCaller } from './mcp-client';
import { syncOpenGym } from './opengym';
import { reconcilePlan } from './plan-status';
import { syncWeather } from './weather';

export type SyncReport = { garmin: GarminSyncResult | string; openGym: number | string; weather: number | string };

const GARMIN_DAYS = 3;

async function logged<T>(db: D1Database, source: string, task: () => Promise<T>): Promise<T | string> {
  try {
    const result = await task();
    await db.prepare('INSERT INTO sync_log (at, source, ok, detail) VALUES (?, ?, 1, ?)').bind(new Date().toISOString(), source, JSON.stringify(result)).run();
    return result;
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    await db.prepare('INSERT INTO sync_log (at, source, ok, detail) VALUES (?, ?, 0, ?)').bind(new Date().toISOString(), source, message).run();
    return `error: ${message}`;
  }
}

const notConfigured = (what: string) => Promise.reject(new Error(`${what} not configured`));

/** One sync of every source; each failure is logged and does not stop the others. */
export async function syncAll(env: Env, fetcher: typeof fetch = fetch): Promise<SyncReport> {
  const today = localDate(env.TIMEZONE);
  const [garmin, openGym, weather] = await Promise.all([
    logged(env.DB, 'garmin', () =>
      env.GARMIN_URL && env.GARMIN_KEY ? syncGarmin(env.DB, mcpCaller(env.GARMIN_URL, env.GARMIN_KEY, fetcher), today, GARMIN_DAYS) : notConfigured('Garmin'),
    ),
    logged(env.DB, 'opengym', () =>
      env.OPENGYM_URL && env.OPENGYM_TOKEN ? syncOpenGym(env.DB, env.OPENGYM_URL, env.OPENGYM_TOKEN, fetcher) : notConfigured('openGym'),
    ),
    logged(env.DB, 'weather', () => syncWeather(env.DB, fetcher)),
  ]);
  await reconcilePlan(env.DB, today);
  return { garmin, openGym, weather };
}
