import { describe, expect, it } from 'vitest';
import { watchSteps } from '../src/watch';

describe('watchSteps', () => {
  it('turns a street quality session into warm-up, a repeat and its targets', () => {
    expect(
      watchSteps([
        { kind: 'run', minutes: 10, hr: [120, 140], note: 'trote suave de calentamiento' },
        { kind: 'repeat', times: 5, steps: [{ kind: 'run', minutes: 3, pace: ['4:20', '4:30'] }, { kind: 'recover', minutes: 2 }] },
      ]),
    ).toEqual([
      { type: 'warmup', seconds: 600, target: { type: 'heart_rate', min: 120, max: 140 }, note: 'trote suave de calentamiento' },
      {
        type: 'repeat',
        iterations: 5,
        steps: [
          { type: 'interval', seconds: 180, target: { type: 'pace', min: '4:30', max: '4:20' } },
          { type: 'recovery', seconds: 120, target: { type: 'none' } },
        ],
      },
    ]);
  });

  it('makes the treadmill walks a warm-up and a cool-down, and keeps distances in meters', () => {
    const steps = watchSteps([
      { kind: 'recover', minutes: 5, note: 'caminata' },
      { kind: 'run', km: 6.5, hr: [130, 150] },
      { kind: 'recover', minutes: 5, note: 'caminata' },
    ]);
    expect(steps.map((s) => s.type)).toEqual(['warmup', 'interval', 'cooldown']);
    expect(steps[1]).toMatchObject({ meters: 6500 });
  });
});
