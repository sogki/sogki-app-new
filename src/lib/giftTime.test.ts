import { describe, expect, it } from 'vitest';
import { formatCountdown, formatWait } from './giftTime';

describe('formatCountdown', () => {
  it('formats sub-day durations as HH:MM:SS', () => {
    expect(formatCountdown(0)).toBe('00:00:00');
    expect(formatCountdown(61_000)).toBe('00:01:01');
    expect(formatCountdown(12 * 3_600_000 + 3_000)).toBe('12:00:03');
  });

  it('adds days for 24h and over', () => {
    expect(formatCountdown(25 * 3_600_000)).toBe('1d 01:00:00');
  });

  it('rounds partial seconds up and clamps negatives', () => {
    expect(formatCountdown(500)).toBe('00:00:01');
    expect(formatCountdown(-5000)).toBe('00:00:00');
  });
});

describe('formatWait', () => {
  it('formats plain-English waits', () => {
    expect(formatWait(30_000)).toBe('1 minute');
    expect(formatWait(0)).toBe('less than a minute');
    expect(formatWait(45 * 60_000)).toBe('45 minutes');
    expect(formatWait(5 * 3_600_000 + 12 * 60_000)).toBe('5 hours 12 minutes');
    expect(formatWait(24 * 3_600_000)).toBe('1 day');
    expect(formatWait(27 * 3_600_000)).toBe('1 day 3 hours');
  });
});
