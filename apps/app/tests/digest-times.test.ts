import { describe, expect, it } from 'vitest';

import { digestTimes } from '../src/features/settings/digest-times';

describe('digestTimes', () => {
  it('lists every half hour from 06:00 to 22:00', () => {
    expect(digestTimes).toHaveLength(33);
    expect(digestTimes[0]).toBe('06:00');
    expect(digestTimes[1]).toBe('06:30');
    expect(digestTimes.at(-1)).toBe('22:00');
  });

  it('includes the default time of the digest', () => {
    expect(digestTimes).toContain('08:30');
  });
});
