// A session's steps in the Garmin workout format (one level of repeats, targets per step).
import type { RunStep } from './plan';

type Target = { type: 'none' } | { type: 'pace'; min: string; max: string } | { type: 'heart_rate'; min: number; max: number };
export type WatchStep = { type: 'warmup' | 'interval' | 'recovery' | 'cooldown'; seconds?: number; meters?: number; target: Target; note?: string };
export type WatchRepeat = { type: 'repeat'; iterations: number; steps: WatchStep[] };

type Simple = Exclude<RunStep, { kind: 'repeat' }>;

function target(step: Simple): Target {
  // Garmin reads a pace range from slow to fast as min..max in m:ss per km.
  if (step.pace) return { type: 'pace', min: step.pace[1], max: step.pace[0] };
  if (step.hr) return { type: 'heart_rate', min: step.hr[0], max: step.hr[1] };
  return { type: 'none' };
}

function watchStep(step: Simple, type: WatchStep['type']): WatchStep {
  const length = step.minutes !== undefined ? { seconds: Math.round(step.minutes * 60) } : step.km !== undefined ? { meters: Math.round(step.km * 1000) } : {};
  return { type, ...length, target: target(step), ...(step.note ? { note: step.note } : {}) };
}

function flatType(step: Simple, index: number, count: number): WatchStep['type'] {
  if (step.kind === 'recover') return index === 0 ? 'warmup' : index === count - 1 ? 'cooldown' : 'recovery';
  return count > 1 && index === 0 && step.note?.includes('calentamiento') ? 'warmup' : 'interval';
}

export function watchSteps(steps: RunStep[]): (WatchStep | WatchRepeat)[] {
  return steps.map((step, i) =>
    step.kind === 'repeat'
      ? {
          type: 'repeat',
          iterations: step.times,
          steps: step.steps.map((inner) => {
            if (inner.kind === 'repeat') throw new Error('nested repeats are not supported on the watch');
            return watchStep(inner, inner.kind === 'recover' ? 'recovery' : 'interval');
          }),
        }
      : watchStep(step, flatType(step, i, steps.length)),
  );
}
