import { describe, expect, it } from 'vitest';

import { rankFor, rankStart } from './ranks';

describe('rankFor', () => {
  it('puts 0 lessons in rank 1 with 10 to go', () => {
    expect(rankFor(0)).toEqual({
      rank: 1,
      startsAt: 0,
      lessonsIntoRank: 0,
      lessonsToNext: 10,
    });
  });

  it('keeps 9 lessons in rank 1 with 1 to go', () => {
    expect(rankFor(9)).toMatchObject({
      rank: 1,
      lessonsIntoRank: 9,
      lessonsToNext: 1,
    });
  });

  it('moves to rank 2 at 10 lessons', () => {
    expect(rankFor(10)).toMatchObject({
      rank: 2,
      startsAt: 10,
      lessonsIntoRank: 0,
      lessonsToNext: 10,
    });
  });

  it('counts 13 lessons as 3 into rank 2 with 7 to go', () => {
    expect(rankFor(13)).toMatchObject({
      rank: 2,
      lessonsIntoRank: 3,
      lessonsToNext: 7,
    });
  });

  it('stops at rank 8 with no next rank', () => {
    expect(rankFor(75)).toEqual({
      rank: 8,
      startsAt: 70,
      lessonsIntoRank: 5,
      lessonsToNext: undefined,
    });
    expect(rankFor(200).lessonsIntoRank).toBe(10);
  });

  it('starts every rank 10 lessons after the one before', () => {
    expect(rankStart(1)).toBe(0);
    expect(rankStart(8)).toBe(70);
  });
});
