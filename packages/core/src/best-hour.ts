// Coach heat rule: run early or after 19:30, never midday; prefer cool and dry hours.
export type HourForecast = { time: string; tempC: number; precipProb: number };

const RAIN_LIKELY = 50;

function allowed(time: string): boolean {
  const [h, m] = time.slice(11, 16).split(':').map(Number) as [number, number];
  const minutes = h * 60 + m;
  return (minutes >= 6 * 60 && minutes <= 9 * 60) || (minutes >= 19 * 60 + 30 && minutes <= 23 * 60);
}

export function bestRunWindow(hours: HourForecast[]): HourForecast | null {
  const options = hours.filter((h) => allowed(h.time));
  const dry = options.filter((h) => h.precipProb < RAIN_LIKELY);
  const pool = dry.length > 0 ? dry : options;
  return pool.reduce<HourForecast | null>((best, h) => (best === null || h.tempC < best.tempC ? h : best), null);
}
