import { addDays, weekdayOf, type CalendarDay } from '@panel/core';
import { readProfile } from '../db/profile';
import { activitiesBetween, gymBetween, planBetween } from '../db/queries';
import { activityView, sessionView } from './shared';

const WEEKDAY_KEYS = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'] as const;

export async function buildCalendar(db: D1Database, from: string, to: string): Promise<CalendarDay[]> {
  const profile = await readProfile(db);
  const [plan, acts, gym] = await Promise.all([planBetween(db, from, to), activitiesBetween(db, from, to), gymBetween(db, from, to)]);
  const days: CalendarDay[] = [];
  for (let d = from; d <= to; d = addDays(d, 1)) {
    const run = plan.find((p) => p.date === d);
    days.push({
      date: d,
      run: run ? sessionView(run, profile) : null,
      gym: profile.gymSplit[WEEKDAY_KEYS[weekdayOf(d)]!] ?? null,
      done: { runs: acts.filter((a) => a.date === d && a.sport === 'run').map((a) => activityView(a, null)), gym: gym.some((g) => g.date === d) },
    });
  }
  return days;
}
