import { countPrimes, formatDuration } from './utils';

describe('shared utils', () => {
  it('counts primes deterministically', () => {
    expect(countPrimes(10)).toBe(4);
  });

  it('formats durations for demo metrics', () => {
    expect(formatDuration(12.345)).toBe('12.3 ms');
  });
});
