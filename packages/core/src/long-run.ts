// BJSM 2025: injury risk rises when one run exceeds the longest of the last 30 days by >10 %.
const WINDOW_DAYS = 30;
const MAX_JUMP = 1.1;

export type RunDistance = { date: string; distanceKm: number };

export function longRunCapKm(runs: RunDistance[], today: string): number | null {
  const recent = runs.filter((r) => {
    const days = (Date.parse(today) - Date.parse(r.date)) / 86_400_000;
    return days >= 0 && days <= WINDOW_DAYS;
  });
  if (recent.length === 0) return null;
  return Math.max(...recent.map((r) => r.distanceKm)) * MAX_JUMP;
}
