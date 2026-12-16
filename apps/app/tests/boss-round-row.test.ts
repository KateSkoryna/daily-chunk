import type { BossRound } from '@daily-chunk/core';
import { describe, expect, it } from 'vitest';

import { toBossRound, toBossRoundRow } from '../src/storage/boss-round-row';

const round: BossRound = {
  id: 'boss-2026-12-01T10:00:00.000Z',
  lessonIds: ['lesson-1', 'lesson-2'],
  passed: true,
  xpEarned: 120,
  finishedAt: '2026-12-01T10:00:00.000Z',
};

describe('boss round row', () => {
  it('turns a round into a row and back without losing anything', () => {
    expect(toBossRound(toBossRoundRow(round))).toEqual(round);
  });

  it('keeps a failed round as false', () => {
    const failed: BossRound = { ...round, passed: false, xpEarned: 0 };

    expect(toBossRound(toBossRoundRow(failed)).passed).toBe(false);
  });
});
