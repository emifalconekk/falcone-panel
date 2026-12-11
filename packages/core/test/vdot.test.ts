import { describe, expect, it } from 'vitest';
import { raceTimeForVdot, vdotFromRace } from '../src/vdot';

describe('vdotFromRace', () => {
  it('matches the Daniels tables for the 5K goals', () => {
    expect(vdotFromRace(5000, 21 * 60)).toBeCloseTo(47.0, 1);
    expect(vdotFromRace(5000, 20 * 60)).toBeCloseTo(49.8, 1);
  });

  it('works for other distances', () => {
    expect(vdotFromRace(21097.5, 6484)).toBeGreaterThan(35);
  });

  it('rejects distances outside 1500–42195 m', () => {
    expect(() => vdotFromRace(800, 120)).toThrow(RangeError);
    expect(() => vdotFromRace(50000, 18000)).toThrow(RangeError);
  });
});

describe('raceTimeForVdot', () => {
  it('is the inverse of vdotFromRace', () => {
    expect(Math.abs(raceTimeForVdot(5000, 47.0) - 1260)).toBeLessThan(5);
    expect(raceTimeForVdot(5000, vdotFromRace(5000, 1420))).toBeCloseTo(1420, 0);
  });

  it('rejects a VDOT outside 20–85', () => {
    expect(() => raceTimeForVdot(5000, 90)).toThrow(RangeError);
    expect(() => raceTimeForVdot(5000, 10)).toThrow(RangeError);
  });
});
