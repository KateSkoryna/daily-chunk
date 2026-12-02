import { describe, expect, it } from 'vitest';

import { daysSince, localDate } from '../src/lib/local-date';

describe('local dates', () => {
  it('writes the date of the device day', () => {
    expect(localDate(new Date(2026, 0, 5, 23, 30))).toBe('2026-01-05');
  });

  it('counts calendar days, not hours', () => {
    const now = new Date(2026, 11, 2, 0, 30);
    expect(daysSince(new Date(2026, 11, 1, 23, 50).toISOString(), now)).toBe(1);
    expect(daysSince(new Date(2026, 11, 2, 0, 10).toISOString(), now)).toBe(0);
    expect(daysSince(new Date(2026, 10, 28, 12, 0).toISOString(), now)).toBe(4);
  });
});
