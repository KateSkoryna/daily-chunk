import { getTargetLanguagePack } from '@daily-chunk/languages';
import { describe, expect, it } from 'vitest';

import { firstTranslationDifference, translateResult } from './translate';

const { typingAlternatives } = getTargetLanguagePack('de');
const expected = 'Mein Zug ist verspätet, ich warte am Bahnhof.';

describe('firstTranslationDifference', () => {
  it('finds no difference in the same sentence', () => {
    expect(
      firstTranslationDifference(expected, expected, typingAlternatives),
    ).toBeNull();
  });

  it('ignores case, extra spaces and punctuation at the ends of words', () => {
    expect(
      firstTranslationDifference(
        '  mein zug ist verspätet ich warte am  bahnhof',
        expected,
        typingAlternatives,
      ),
    ).toBeNull();
  });

  it('accepts ae, oe, ue and ss for ä, ö, ü and ß', () => {
    expect(
      firstTranslationDifference(
        'Mein Zug ist verspaetet, ich warte am Bahnhof.',
        expected,
        typingAlternatives,
      ),
    ).toBeNull();
    expect(
      firstTranslationDifference(
        'Die Strasse fuehrt zum Bahnhof.',
        'Die Straße führt zum Bahnhof.',
        typingAlternatives,
      ),
    ).toBeNull();
  });

  it('names the first wrong word and the word that belongs there', () => {
    expect(
      firstTranslationDifference(
        'Mein Zug ist verspätet, ich warte in Bahnhof.',
        expected,
        typingAlternatives,
      ),
    ).toEqual({ wrongWord: 'in', rightWord: 'am' });
  });

  it('names an extra word with an empty right word', () => {
    expect(
      firstTranslationDifference(
        'Der Zug nach Berlin fährt von der Gleis drei ab.',
        'Der Zug nach Berlin fährt von Gleis drei ab.',
        typingAlternatives,
      ),
    ).toEqual({ wrongWord: 'der', rightWord: '' });
  });

  it('names a missing word inside the sentence with an empty wrong word', () => {
    expect(
      firstTranslationDifference(
        'Mein Zug ist verspätet, ich am Bahnhof.',
        expected,
        typingAlternatives,
      ),
    ).toEqual({ wrongWord: '', rightWord: 'warte' });
  });

  it('names a missing last word with an empty wrong word', () => {
    expect(
      firstTranslationDifference(
        'Mein Zug ist verspätet, ich warte am',
        expected,
        typingAlternatives,
      ),
    ).toEqual({ wrongWord: '', rightWord: 'Bahnhof' });
  });
});

describe('translateResult', () => {
  it('counts the solved sentences out of all sentences', () => {
    expect(translateResult([true, false, true])).toEqual({
      correct: 2,
      total: 3,
    });
  });
});
