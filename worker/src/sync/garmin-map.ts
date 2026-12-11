// Maps Garmin Worker responses (python-garminconnect shapes) to D1 rows.
import { effectiveVdot } from '@panel/core';
import type { ActivityRow, DayRow } from '../db/rows';

export type GarminActivity = {
  activityId: number;
  name: string;
  type: string;
  startLocal: string;
  distanceKm?: number;
  durationMin?: number;
  avgHR?: number;
  maxHR?: number;
  calories?: number;
  elevationGain?: number;
  trainingLoad?: number;
  aerobicTE?: number;
};

export type GarminSleep = {
  dailySleepDTO?: {
    sleepTimeSeconds?: number;
    deepSleepSeconds?: number;
    lightSleepSeconds?: number;
    remSleepSeconds?: number;
    awakeSleepSeconds?: number;
    sleepStartTimestampLocal?: number;
    sleepEndTimestampLocal?: number;
    sleepScores?: { overall?: { value?: number } };
  };
  restingHeartRate?: number;
};

export type GarminHrv = {
  hrvSummary?: { lastNightAvg?: number; weeklyAvg?: number; status?: string; baseline?: { balancedLow?: number; balancedUpper?: number } };
};

export type GarminSummary = {
  totalKilocalories?: number;
  activeKilocalories?: number;
  totalSteps?: number;
  restingHeartRate?: number;
  bodyBatteryHighestValue?: number;
  bodyBatteryLowestValue?: number;
  bodyBatteryChargedValue?: number;
};

const SPORTS: Record<string, ActivityRow['sport']> = {
  running: 'run',
  treadmill_running: 'run',
  trail_running: 'run',
  track_running: 'run',
  walking: 'walk',
  strength_training: 'strength',
};

/** Garmin "local" timestamps are epoch ms of the wall-clock time, so read them as UTC. */
function localIso(ms: number | undefined): string | null {
  return ms === undefined ? null : new Date(ms).toISOString().slice(0, 19);
}

export function activityRow(a: GarminActivity, maxHr: number): ActivityRow {
  const sport = SPORTS[a.type] ?? 'other';
  const distanceM = a.distanceKm === undefined ? null : a.distanceKm * 1000;
  const durationS = a.durationMin === undefined ? null : a.durationMin * 60;
  const startLocal = a.startLocal.replace(' ', 'T');
  const vdot =
    sport === 'run' && distanceM && durationS ? effectiveVdot({ distanceM, durationSec: durationS, avgHr: a.avgHR ?? null }, maxHr) : null;
  return {
    id: String(a.activityId),
    date: startLocal.slice(0, 10),
    start_local: startLocal,
    sport,
    surface: sport === 'run' ? (a.type === 'treadmill_running' ? 'treadmill' : 'street') : null,
    name: a.name,
    distance_m: distanceM,
    duration_s: durationS,
    avg_hr: a.avgHR ?? null,
    max_hr: a.maxHR ?? null,
    calories: a.calories ?? null,
    elevation_gain: a.elevationGain ?? null,
    training_load: a.trainingLoad ?? null,
    aerobic_te: a.aerobicTE ?? null,
    feel: null,
    rpe: null,
    temp_c: null,
    effective_vdot: vdot,
    analyzed_at: null,
  };
}

export function dayRow(date: string, sleep: GarminSleep | null, hrv: GarminHrv | null, summary: GarminSummary | null, now: string): DayRow {
  const s = sleep?.dailySleepDTO;
  const h = hrv?.hrvSummary;
  return {
    date,
    sleep_score: s?.sleepScores?.overall?.value ?? null,
    sleep_seconds: s?.sleepTimeSeconds ?? null,
    deep_seconds: s?.deepSleepSeconds ?? null,
    light_seconds: s?.lightSleepSeconds ?? null,
    rem_seconds: s?.remSleepSeconds ?? null,
    awake_seconds: s?.awakeSleepSeconds ?? null,
    sleep_start: localIso(s?.sleepStartTimestampLocal),
    sleep_end: localIso(s?.sleepEndTimestampLocal),
    hrv_last_night: h?.lastNightAvg ?? null,
    hrv_weekly: h?.weeklyAvg ?? null,
    hrv_status: h?.status ?? null,
    hrv_balanced_low: h?.baseline?.balancedLow ?? null,
    hrv_balanced_high: h?.baseline?.balancedUpper ?? null,
    resting_hr: summary?.restingHeartRate ?? sleep?.restingHeartRate ?? null,
    body_battery_high: summary?.bodyBatteryHighestValue ?? null,
    body_battery_low: summary?.bodyBatteryLowestValue ?? null,
    body_battery_charged: summary?.bodyBatteryChargedValue ?? null,
    calories_total: summary?.totalKilocalories ?? null,
    calories_active: summary?.activeKilocalories ?? null,
    steps: summary?.totalSteps ?? null,
    training_status: null,
    synced_at: now,
  };
}
