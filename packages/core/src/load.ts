// Exponentially weighted acute (7 d) and chronic (42 d) load, as in Runalyze's ATL/CTL.
const ACUTE_DAYS = 7;
const CHRONIC_DAYS = 42;

export type DailyLoad = { date: string; load: number };
export type LoadPoint = { date: string; acute: number; chronic: number; ratio: number | null };

export function loadSeries(days: DailyLoad[]): LoadPoint[] {
  const acuteK = 1 - Math.exp(-1 / ACUTE_DAYS);
  const chronicK = 1 - Math.exp(-1 / CHRONIC_DAYS);
  let acute = 0;
  let chronic = 0;
  return days.map((day) => {
    acute += (day.load - acute) * acuteK;
    chronic += (day.load - chronic) * chronicK;
    return { date: day.date, acute, chronic, ratio: chronic > 0 ? acute / chronic : null };
  });
}
