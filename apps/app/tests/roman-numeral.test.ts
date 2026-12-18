import { describe, expect, it } from 'vitest';

import { romanNumeral } from '../src/lib/roman-numeral';

describe('romanNumeral', () => {
  it('writes the eight ranks', () => {
    expect([1, 2, 3, 4, 5, 6, 7, 8].map(romanNumeral)).toEqual([
      'I',
      'II',
      'III',
      'IV',
      'V',
      'VI',
      'VII',
      'VIII',
    ]);
  });
});
