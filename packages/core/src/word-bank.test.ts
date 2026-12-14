import { describe, expect, it } from 'vitest';

import type { Word } from './word';
import {
  filterWordBank,
  canFilterByGender,
  selectGender,
  selectPartOfSpeech,
  sortWordBank,
  wordBankCounts,
  wordBankStatus,
  type WordBankFilter,
} from './word-bank';

const base = {
  targetLanguage: 'de',
  partOfSpeech: 'noun',
  sentence: '',
  sentenceTranslations: { en: '', ru: '' },
  reviewStage: 1,
  nextReviewAt: null,
  learnedAt: null,
  createdAt: '2026-11-17T08:00:00Z',
  updatedAt: '2026-11-17T08:00:00Z',
} satisfies Partial<Word>;

const fridge: Word = {
  ...base,
  id: 'fridge',
  lemma: 'Kühlschrank',
  gender: 'masc',
  translations: { en: 'fridge', ru: 'холодильник' },
};
const ticket: Word = {
  ...base,
  id: 'ticket',
  lemma: 'Fahrkarte',
  gender: 'fem',
  reviewStage: 0,
  translations: { en: 'ticket', ru: 'билет' },
};
const street: Word = {
  ...base,
  id: 'street',
  lemma: 'Straße',
  gender: 'fem',
  translations: { en: 'street', ru: 'улица' },
};
const parents: Word = {
  ...base,
  id: 'parents',
  lemma: 'Eltern',
  gender: 'plural',
  translations: { en: 'parents', ru: 'родители' },
};
const late: Word = {
  ...base,
  id: 'late',
  lemma: 'verspätet',
  partOfSpeech: 'adjective',
  translations: { en: 'late', ru: 'с опозданием' },
};
const platform: Word = {
  ...base,
  id: 'platform',
  lemma: 'Gleis',
  gender: 'neut',
  reviewStage: 5,
  learnedAt: '2026-12-01T08:00:00Z',
  translations: { en: 'platform', ru: 'путь' },
};

const words = [fridge, ticket, street, parents, late, platform];

function found(
  filter: Partial<WordBankFilter>,
  nativeLanguage = 'en' as const,
) {
  return filterWordBank(
    words,
    {
      status: 'learning',
      selectedPartsOfSpeech: [],
      genders: [],
      search: '',
      ...filter,
    },
    nativeLanguage,
  ).map((word) => word.lemma);
}

describe('wordBankStatus', () => {
  it('is new at stage 0, learned with a learned date and learning otherwise', () => {
    expect(wordBankStatus(ticket)).toBe('new');
    expect(wordBankStatus(fridge)).toBe('learning');
    expect(wordBankStatus(platform)).toBe('learned');
  });
});

describe('wordBankCounts', () => {
  it('counts all words and each status', () => {
    expect(wordBankCounts(words)).toEqual({
      total: 6,
      new: 1,
      learning: 4,
      learned: 1,
    });
  });

  it('is all zero without words', () => {
    expect(wordBankCounts([])).toEqual({
      total: 0,
      new: 0,
      learning: 0,
      learned: 0,
    });
  });
});

describe('filterWordBank', () => {
  it('keeps the words of one status', () => {
    expect(found({ status: 'new' })).toEqual(['Fahrkarte']);
    expect(found({ status: 'learned' })).toEqual(['Gleis']);
  });

  it('keeps every status under all', () => {
    expect(found({ status: 'all' })).toHaveLength(words.length);
  });

  it('keeps every selected part of speech', () => {
    expect(found({ selectedPartsOfSpeech: ['adjective'] })).toEqual([
      'verspätet',
    ]);
    expect(
      found({ selectedPartsOfSpeech: ['noun', 'adjective'] }),
    ).toHaveLength(4);
    expect(found({ selectedPartsOfSpeech: ['verb'] })).toEqual([]);
    expect(found({ selectedPartsOfSpeech: ['noun'] })).toEqual([
      'Kühlschrank',
      'Straße',
      'Eltern',
    ]);
  });

  it('keeps the nouns of every selected gender, plural apart', () => {
    expect(found({ genders: ['fem'] })).toEqual(['Straße']);
    expect(found({ genders: ['plural'] })).toEqual(['Eltern']);
    expect(found({ genders: ['masc', 'plural'] })).toEqual([
      'Kühlschrank',
      'Eltern',
    ]);
    expect(found({ status: 'learned', genders: ['neut'] })).toEqual(['Gleis']);
  });

  it('searches inside the filtered words', () => {
    expect(
      found({
        selectedPartsOfSpeech: ['noun'],
        genders: ['masc'],
        search: 'kuh',
      }),
    ).toEqual(['Kühlschrank']);
    expect(
      found({
        selectedPartsOfSpeech: ['noun'],
        genders: ['fem'],
        search: 'kuh',
      }),
    ).toEqual([]);
  });

  it('searches the word without minding case or umlauts', () => {
    expect(found({ search: 'kuhlschrank' })).toEqual(['Kühlschrank']);
    expect(found({ search: 'KUEHL' })).toEqual(['Kühlschrank']);
    expect(found({ search: ' kühl ' })).toEqual(['Kühlschrank']);
    expect(found({ search: 'strasse' })).toEqual(['Straße']);
  });

  it('accepts umlauts spelled in different ways in one word', () => {
    const breakfast = { ...fridge, lemma: 'Frühstück' };
    for (const search of ['fruehstuck', 'fruhstueck', 'fruehstueck']) {
      expect(
        filterWordBank(
          [breakfast],
          {
            status: 'learning',
            selectedPartsOfSpeech: [],
            genders: [],
            search,
          },
          'en',
        ),
      ).toEqual([breakfast]);
    }
  });

  it('searches the translation of the native language only', () => {
    expect(found({ search: 'fridge' })).toEqual(['Kühlschrank']);
    expect(found({ search: 'холод' })).toEqual([]);
    expect(
      filterWordBank(
        words,
        {
          status: 'learning',
          selectedPartsOfSpeech: [],
          genders: [],
          search: 'холод',
        },
        'ru',
      ),
    ).toEqual([fridge]);
  });

  it('finds nothing for a word that is not there', () => {
    expect(found({ search: 'zebra' })).toEqual([]);
  });
});

describe('selectPartOfSpeech', () => {
  const masculineNouns: WordBankFilter = {
    status: 'all',
    selectedPartsOfSpeech: ['noun'],
    genders: ['masc'],
    search: '',
  };

  it('keeps the genders only while nouns alone are selected', () => {
    const withVerbs = selectPartOfSpeech(masculineNouns, 'verb', true);
    expect(withVerbs.selectedPartsOfSpeech).toEqual(['noun', 'verb']);
    expect(withVerbs.genders).toEqual([]);

    const nothing = selectPartOfSpeech(masculineNouns, 'noun', false);
    expect(nothing.selectedPartsOfSpeech).toEqual([]);
    expect(nothing.genders).toEqual([]);
  });

  it('keeps the usual order and never selects twice', () => {
    const verbs = selectPartOfSpeech(masculineNouns, 'noun', false);
    const both = selectPartOfSpeech(
      selectPartOfSpeech(verbs, 'verb', true),
      'noun',
      true,
    );
    expect(both.selectedPartsOfSpeech).toEqual(['noun', 'verb']);
    expect(selectPartOfSpeech(both, 'verb', true)).toEqual(both);
  });
});

describe('selectGender', () => {
  const nouns: WordBankFilter = {
    status: 'all',
    selectedPartsOfSpeech: ['noun'],
    genders: [],
    search: '',
  };

  it('adds and removes genders in the usual order', () => {
    const two = selectGender(selectGender(nouns, 'plural', true), 'masc', true);
    expect(two.genders).toEqual(['masc', 'plural']);
    expect(selectGender(two, 'masc', false).genders).toEqual(['plural']);
  });
});

describe('canFilterByGender', () => {
  it('is true for nouns alone', () => {
    expect(canFilterByGender(['noun'])).toBe(true);
    expect(canFilterByGender([])).toBe(false);
    expect(canFilterByGender(['verb'])).toBe(false);
    expect(canFilterByGender(['noun', 'verb'])).toBe(false);
  });
});

describe('sortWordBank', () => {
  const older = {
    ...fridge,
    createdAt: '2026-11-01T08:00:00Z',
    reviewStage: 3 as const,
  };
  const newer = { ...ticket, createdAt: '2026-11-20T08:00:00Z' };
  const middle = { ...street, createdAt: '2026-11-10T08:00:00Z' };
  const lemmas = (sort: Parameters<typeof sortWordBank>[1]) =>
    sortWordBank([older, newer, middle], sort).map((word) => word.lemma);

  it('sorts by date added, by word and by review stage', () => {
    expect(lemmas('newest')).toEqual(['Fahrkarte', 'Straße', 'Kühlschrank']);
    expect(lemmas('oldest')).toEqual(['Kühlschrank', 'Straße', 'Fahrkarte']);
    expect(lemmas('alphabetical')).toEqual([
      'Fahrkarte',
      'Kühlschrank',
      'Straße',
    ]);
    expect(lemmas('stage')).toEqual(['Fahrkarte', 'Straße', 'Kühlschrank']);
  });
});
