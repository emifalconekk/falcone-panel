import type { HourForecast } from '@panel/core';
import { writeSetting } from '../db/profile';

// Montevideo; the forecast only needs the city.
const FORECAST_URL =
  'https://api.open-meteo.com/v1/forecast?latitude=-34.9&longitude=-56.16&hourly=temperature_2m,precipitation_probability&timezone=America%2FMontevideo&forecast_days=2';

export async function syncWeather(db: D1Database, fetcher: typeof fetch = fetch): Promise<number> {
  const response = await fetcher(FORECAST_URL);
  if (!response.ok) throw new Error(`Open-Meteo: HTTP ${response.status}`);
  const { hourly } = (await response.json()) as { hourly: { time: string[]; temperature_2m: number[]; precipitation_probability: (number | null)[] } };
  const hours: HourForecast[] = hourly.time.map((time, i) => ({ time, tempC: hourly.temperature_2m[i]!, precipProb: hourly.precipitation_probability[i] ?? 0 }));
  await writeSetting(db, 'forecast', hours);
  return hours.length;
}
