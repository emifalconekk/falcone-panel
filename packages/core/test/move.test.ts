import { describe, expect, it } from 'vitest';
import { checkMove, type WeekRun } from '../src/move';

// Invented week: Monday 2030-03-04 is leg day.
const WEEK: WeekRun[] = [
  { id: 'q', date: '2030-03-06', kind: 'quality' },
  { id: 'e', date: '2030-03-07', kind: 'easy' },
  { id: 'l', date: '2030-03-09', kind: 'long' },
];
const LEG_DAYS = ['2030-03-04'];
const TODAY = '2030-03-05';

describe('checkMove', () => {
  it('moves an easy run to a free day', () => {
    expect(checkMove(WEEK[1]!, '2030-03-08', WEEK, LEG_DAYS, TODAY)).toEqual({ ok: true });
  });

  it('refuses past days, other weeks and days that already have a run', () => {
    expect(checkMove(WEEK[1]!, '2030-03-04', WEEK, LEG_DAYS, TODAY).ok).toBe(false);
    expect(checkMove(WEEK[1]!, '2030-03-11', WEEK, LEG_DAYS, TODAY).ok).toBe(false);
    expect(checkMove(WEEK[1]!, '2030-03-09', WEEK, LEG_DAYS, TODAY).ok).toBe(false);
  });

  it('keeps hard sessions apart and away from leg day', () => {
    expect(checkMove(WEEK[0]!, '2030-03-08', WEEK, LEG_DAYS, TODAY)).toEqual({ ok: false, reason: 'Quedaría pegada a otra sesión exigente.' });
    expect(checkMove(WEEK[0]!, '2030-03-05', WEEK, LEG_DAYS, TODAY)).toEqual({ ok: false, reason: 'Choca con el día de pierna.' });
    expect(checkMove(WEEK[0]!, '2030-03-10', WEEK, LEG_DAYS, TODAY).ok).toBe(false);
    expect(checkMove(WEEK[2]!, '2030-03-10', WEEK, LEG_DAYS, TODAY)).toEqual({ ok: true });
  });
});
