// Gradual plan: alarm fixed at 08:00; bedtime moves 20 min earlier every 3 days down to 23:30.
const WAKE = '08:00';
const GOAL_BEDTIME = '23:30';
const STEP_MIN = 20;
const STEP_DAYS = 3;
const PHONE_DOWN_BEFORE_MIN = 30;

/** Minutes after noon, so 23:30 < 01:30 compares correctly. */
function fromNoon(hhmm: string): number {
  const [h, m] = hhmm.split(':').map(Number) as [number, number];
  return ((h - 12 + 24) % 24) * 60 + m;
}

function toClock(minutesFromNoon: number): string {
  const total = (minutesFromNoon + 12 * 60) % (24 * 60);
  return `${String(Math.floor(total / 60)).padStart(2, '0')}:${String(total % 60).padStart(2, '0')}`;
}

export type SleepSchedule = { wake: string; bedtime: string; phoneDown: string; reachedGoal: boolean };

export function sleepSchedule(input: { startBedtime: string; startDate: string; today: string }): SleepSchedule {
  const days = Math.max(0, Math.floor((Date.parse(input.today) - Date.parse(input.startDate)) / 86_400_000));
  const goal = fromNoon(GOAL_BEDTIME);
  const bedtime = Math.max(goal, fromNoon(input.startBedtime) - Math.floor(days / STEP_DAYS) * STEP_MIN);
  return { wake: WAKE, bedtime: toClock(bedtime), phoneDown: toClock(bedtime - PHONE_DOWN_BEFORE_MIN), reachedGoal: bedtime === goal };
}
