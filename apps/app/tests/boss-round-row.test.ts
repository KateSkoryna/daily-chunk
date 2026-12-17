import type { BossRound } from '@daily-chunk/core';
import { describe, expect, it } from 'vitest';

import { toBossRound, toBossRoundRow } from '../src/storage/boss-round-row';

const round: BossRound = {
  id: 'boss-2026-12-01T10:00:00.000Z',
  lessonIds: ['lesson-1', 'lesson-2'],
  passed: true,
  xpEarned: 120,
  finishedAt: '2026-12-01T10:00:00.000Z',
  correctCount: 7,
  mistakes: 2,
  total: 9,
};

const roundWithoutDetails: BossRound = {
  id: 'boss-2026-11-20T10:00:00.000Z',
  lessonIds: ['lesson-1'],
  passed: true,
  xpEarned: 90,
  finishedAt: '2026-11-20T10:00:00.000Z',
};

describe('boss round row', () => {
  it('knows a repeated round again from its id', () => {
    const repeat: BossRound = {
      ...round,
      id: 'boss-repeat-2026-12-02T10:00:00.000Z',
      isRepeat: true,
    };

    expect(toBossRound(toBossRoundRow(repeat))).toEqual(repeat);
  });

  it('keeps a round saved before the mistakes were stored without them', () => {
    expect(toBossRound(toBossRoundRow(roundWithoutDetails))).toEqual(
      roundWithoutDetails,
    );
  });

  it('turns a round into a row and back without losing anything', () => {
    expect(toBossRound(toBossRoundRow(round))).toEqual(round);
  });

  it('keeps a failed round as false', () => {
    const failed: BossRound = { ...round, passed: false, xpEarned: 0 };

    expect(toBossRound(toBossRoundRow(failed)).passed).toBe(false);
  });
});
