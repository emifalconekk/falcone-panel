import { describe, expect, it } from 'vitest';
import { formatDuration, parseDuration } from '../src/duration';

describe('parseDuration', () => {
  it('reads mm:ss and h:mm:ss as seconds', () => {
    expect(parseDuration('21:00')).toBe(1260);
    expect(parseDuration('1:48:04')).toBe(6484);
  });

  it.each(['', '21', '21:0', '21:60', 'abc', '-1:00', '1:60:00'])('rejects %j', (text) => {
    expect(parseDuration(text)).toBeNull();
  });
});

describe('formatDuration', () => {
  it('uses mm:ss under one hour and h:mm:ss from one hour', () => {
    expect(formatDuration(1260)).toBe('21:00');
    expect(formatDuration(6484)).toBe('1:48:04');
  });
});
