import { describe, expect, it } from 'vitest';

import type { GapSentence } from './ai';
import { areAllGapsPicked, gapFillResult } from './gap-fill';

const article: GapSentence = {
  wordId: 'word-gleis',
  kind: 'article',
  before: 'Der Zug fährt',
  after: 'Gleis drei.',
  answer: 'vom',
  options: ['vom', 'von der', 'von den'],
  hint: 'von + dem = vom.',
};

const word: GapSentence = {
  wordId: 'word-fahrkarte',
  kind: 'word',
  before: 'Sie sucht ihre',
  after: 'in der Tasche.',
  answer: 'Fahrkarte',
  options: ['Fahrkarte', 'Fahrkarten', 'Bahnhof', 'Gleis'],
  hint: 'She is looking for her ticket in the bag.',
};

describe('areAllGapsPicked', () => {
  it('is true only when every sentence has a pick', () => {
    expect(areAllGapsPicked([article, word], [])).toBe(false);
    expect(areAllGapsPicked([article, word], ['vom', null])).toBe(false);
    expect(areAllGapsPicked([article, word], ['vom', 'Gleis'])).toBe(true);
  });
});

describe('gapFillResult', () => {
  it('counts every right pick out of all sentences', () => {
    expect(gapFillResult([article, word], ['vom', 'Fahrkarte'])).toEqual({
      correct: 2,
      total: 2,
    });
  });

  it('counts a wrong pick and a missing pick as wrong', () => {
    expect(gapFillResult([article, word], ['von der'])).toEqual({
      correct: 0,
      total: 2,
    });
    expect(gapFillResult([article, word], ['vom', 'Gleis'])).toEqual({
      correct: 1,
      total: 2,
    });
  });

  it('scores six sentences', () => {
    const six = [article, word, article, word, article, word];
    const picks = ['vom', 'Fahrkarte', 'vom', 'Gleis', 'von den', 'Fahrkarte'];

    expect(gapFillResult(six, picks)).toEqual({ correct: 4, total: 6 });
  });
});
