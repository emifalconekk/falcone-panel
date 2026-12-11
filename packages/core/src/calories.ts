export type CaloriePhase = 'maintain' | 'cut' | 'bulk';

const CUT_EXTRA_KCAL = 300;

/** Daily burn goal: maintain = 4-week average, cut = average + 300, bulk = no goal. */
export function calorieGoal(phase: CaloriePhase, last28DaysBurned: number[]): number | null {
  if (phase === 'bulk' || last28DaysBurned.length === 0) return null;
  const average = Math.round(last28DaysBurned.reduce((a, b) => a + b, 0) / last28DaysBurned.length);
  return phase === 'cut' ? average + CUT_EXTRA_KCAL : average;
}

export function shouldSuggestWalk(day: { burned: number; goal: number | null; tomorrowIsHard: boolean }): boolean {
  return day.goal !== null && day.burned < day.goal && !day.tomorrowIsHard;
}
