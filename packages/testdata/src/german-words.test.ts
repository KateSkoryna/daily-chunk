import { levels } from '@daily-chunk/core';
import { genderRoles, getTargetLanguagePack } from '@daily-chunk/languages';
import { describe, expect, it } from 'vitest';

import { germanWords } from './index';

const cyrillic = /[а-яё]/i;
const sentenceEnd = /[.?!]$/;
const dataLevels = levels.slice(0, 5);
const nouns = germanWords.filter((word) => word.partOfSpeech === 'noun');
const notNouns = germanWords.filter((word) => word.partOfSpeech !== 'noun');
const { articles } = getTargetLanguagePack('de');

describe('german test words', () => {
  it('has forty words with no lemma twice', () => {
    expect(germanWords).toHaveLength(40);
    const lemmas = germanWords.map((word) => word.lemma.toLowerCase());
    expect(new Set(lemmas).size).toBe(lemmas.length);
  });

  it.each(dataLevels)('has at least five words at level %s', (level) => {
    expect(
      germanWords.filter((word) => word.level === level).length,
    ).toBeGreaterThanOrEqual(5);
  });

  it('has no word above C1', () => {
    expect(germanWords.every((word) => dataLevels.includes(word.level))).toBe(
      true,
    );
  });

  it('mixes nouns of every gender with other parts of speech', () => {
    for (const gender of genderRoles) {
      expect(nouns.some((word) => word.gender === gender)).toBe(true);
    }
    for (const partOfSpeech of ['verb', 'adjective', 'adverb', 'conjunction']) {
      expect(
        germanWords.some((word) => word.partOfSpeech === partOfSpeech),
      ).toBe(true);
    }
  });

  it('gives every noun a gender and no other word one', () => {
    expect(nouns.every((word) => genderRoles.includes(word.gender!))).toBe(
      true,
    );
    expect(notNouns.every((word) => word.gender === undefined)).toBe(true);
  });

  it('writes nouns with a capital letter and other words in lower case', () => {
    for (const word of nouns) expect(word.lemma).toMatch(/^\p{Lu}/u);
    for (const word of notNouns) expect(word.lemma).toMatch(/^\p{Ll}/u);
  });

  it('writes the plural of a noun with the plural article', () => {
    for (const word of nouns.filter((noun) => noun.forms)) {
      expect(word.forms).toMatch(new RegExp(`^${articles.plural} `));
    }
  });

  it('keeps plural-only and no-plural nouns without a plural form', () => {
    const withoutForms = nouns.filter((word) => !word.forms);
    expect(withoutForms.map((word) => word.lemma).sort()).toEqual([
      'Eltern',
      'Gleichgewicht',
    ]);
    expect(withoutForms.every((word) => word.tip)).toBe(true);
  });

  it('has a sentence that ends with punctuation and a translation in both native languages', () => {
    for (const word of germanWords) {
      expect(word.sentence).toMatch(sentenceEnd);
      expect(word.sentenceTranslations.ru).toMatch(cyrillic);
      expect(word.translations.ru).toMatch(cyrillic);
      expect(word.sentenceTranslations.en).not.toMatch(cyrillic);
      expect(word.translations.en).not.toMatch(cyrillic);
      expect(word.sentenceTranslations.en).toBeTruthy();
      expect(word.translations.en).toBeTruthy();
    }
  });

  it('has a tip in both native languages wherever there is one', () => {
    for (const word of germanWords.filter((entry) => entry.tip)) {
      expect(word.tip?.ru).toMatch(cyrillic);
      expect(word.tip?.en).toBeTruthy();
      expect(word.tip?.en).not.toMatch(cyrillic);
    }
  });
});
