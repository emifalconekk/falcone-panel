// Invented data with the API's shapes; the e2e tests run the built app against these.
import type { Page, Route } from '@playwright/test';

export const TODAY = '2030-03-06';

const session = {
  id: 's1', date: TODAY, kind: 'quality', title: '5 × 3 min a ritmo 5K', status: 'planned', activityId: null,
  street: [{ kind: 'run', minutes: 10, note: 'trote' }, { kind: 'repeat', times: 5, steps: [{ kind: 'run', minutes: 3, pace: ['4:20', '4:30'] }, { kind: 'recover', minutes: 2 }] }],
  treadmill: [{ kind: 'run', minutes: 8, note: 'caminata 5 km/h' }, { kind: 'repeat', times: 5, steps: [{ kind: 'run', minutes: 3, hr: [170, 180] }, { kind: 'recover', minutes: 2 }] }],
};

const goals = [
  { id: 1, kind: 'race', label: '5K sub-22', date: '2030-05-01', distanceM: 5000, targetSec: 1320, surface: 'street', wakeTime: null, vdotNeeded: 44.6, vdotNow: 40.2, progress: 0.4 },
];

export const today = {
  date: TODAY, isSunday: false, sync: { lastAt: new Date().toISOString(), hasToday: true },
  widgets: { sleepScore: 74, sleepHours: 6.5, bodyBattery: 70, restingHr: 52, restingHrBaseline: 51, hrv: 60, hrvWeekly: 58, hrvRange: [50, 70], vdot: 40.2, loadRatio: 1.1 },
  run: session, gym: { name: 'Push', done: false }, bestHour: { time: '20:00', tempC: 21 },
  calories: { burned: 1500, goal: 2400, suggestWalk: true }, goals, weeklySummary: null,
};

const calendar = Array.from({ length: 35 }, (_, i) => {
  const date = new Date(Date.UTC(2030, 2, 6 + i - 16)).toISOString().slice(0, 10);
  return { date, run: date === TODAY ? session : null, gym: null, done: { runs: [], gym: false } };
});

type Handler = (route: Route, body: unknown) => unknown;

/** Serves the API from memory; `overrides` replace a "METHOD /path" answer. */
export async function mockApi(page: Page, overrides: Record<string, Handler> = {}) {
  const threads: { id: string; title: string; messages: { id: number; role: string; text: string; at: string }[] }[] = [];
  const defaults: Record<string, Handler> = {
    'GET /auth/me': () => ({ signedIn: true }),
    'GET /today': () => today,
    'GET /calendar': () => calendar,
    'GET /goals': () => goals,
    'GET /settings': () => ({ caloriePhase: 'maintain', aiUsdThisMonth: 0.42, aiConfigured: true }),
    'GET /memory': () => [],
    'GET /threads': () => threads.map((t) => ({ id: t.id, title: t.title, kind: 'free', updatedAt: `${TODAY}T10:00:00Z`, preview: null })),
    'POST /threads': () => {
      threads.push({ id: 't1', title: 'Charla', messages: [] });
      return { id: 't1' };
    },
    'GET /threads/t1': () => threads[0],
    'POST /threads/t1/messages': (_route, body) => {
      const t = threads[0]!;
      t.messages.push({ id: 1, role: 'user', text: (body as { text: string }).text, at: '' }, { id: 2, role: 'assistant', text: 'Dale, vamos con eso.', at: '' });
      return { ok: true };
    },
  };
  await page.route('**/api/**', async (route) => {
    const url = new URL(route.request().url());
    const key = `${route.request().method()} ${url.pathname.replace(/^\/api/, '')}`;
    const handler = overrides[key] ?? defaults[key];
    if (!handler) return route.fulfill({ status: 404, json: { error: 'not_found' } });
    const body = route.request().postDataJSON() as unknown;
    const result = await handler(route, body);
    if (result !== undefined) await route.fulfill({ json: result });
  });
}
