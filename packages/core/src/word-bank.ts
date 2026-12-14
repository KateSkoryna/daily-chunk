import {
  genderRoles,
  getTargetLanguagePack,
  type GenderRole,
  type NativeLanguage,
} from '@daily-chunk/languages';

import { partsOfSpeech, type PartOfSpeech, type Word } from './word';

export const wordBankStatuses = ['new', 'learning', 'learned'] as const;

export type WordBankStatus = (typeof wordBankStatuses)[number];

export const wordBankTabs = ['all', ...wordBankStatuses] as const;

export type WordBankTab = (typeof wordBankTabs)[number];

export type WordBankFilter = {
  status: WordBankTab;
  selectedPartsOfSpeech: PartOfSpeech[];
  genders: GenderRole[];
  search: string;
};

export const wordBankSorts = [
  'newest',
  'oldest',
  'alphabetical',
  'stage',
] as const;

export type WordBankSort = (typeof wordBankSorts)[number];

export type WordBankCounts = Record<WordBankStatus | 'total', number>;

export function wordBankStatus(word: Word): WordBankStatus {
  if (word.learnedAt !== null) return 'learned';
  return word.reviewStage === 0 ? 'new' : 'learning';
}

export function wordBankCounts(words: Word[]): WordBankCounts {
  const counts = { total: words.length, new: 0, learning: 0, learned: 0 };
  for (const word of words) counts[wordBankStatus(word)] += 1;
  return counts;
}

export function selectPartOfSpeech(
  filter: WordBankFilter,
  partOfSpeech: PartOfSpeech,
  isSelected: boolean,
): WordBankFilter {
  const selectedPartsOfSpeech = partsOfSpeech.filter((candidate) =>
    candidate === partOfSpeech
      ? isSelected
      : filter.selectedPartsOfSpeech.includes(candidate),
  );

  return {
    ...filter,
    selectedPartsOfSpeech,
    genders: canFilterByGender(selectedPartsOfSpeech) ? filter.genders : [],
  };
}

export function selectGender(
  filter: WordBankFilter,
  gender: GenderRole,
  isSelected: boolean,
): WordBankFilter {
  const genders = genderRoles.filter((candidate) =>
    candidate === gender ? isSelected : filter.genders.includes(candidate),
  );

  return { ...filter, genders };
}

export function canFilterByGender(
  selectedPartsOfSpeech: PartOfSpeech[],
): boolean {
  return (
    selectedPartsOfSpeech.length === 1 && selectedPartsOfSpeech[0] === 'noun'
  );
}

const compareBySort = {
  newest: (first, second) => second.createdAt.localeCompare(first.createdAt),
  oldest: (first, second) => first.createdAt.localeCompare(second.createdAt),
  alphabetical: (first, second) =>
    first.lemma.localeCompare(second.lemma, first.targetLanguage),
  stage: (first, second) => first.reviewStage - second.reviewStage,
} satisfies Record<WordBankSort, (first: Word, second: Word) => number>;

export function sortWordBank(words: Word[], sort: WordBankSort): Word[] {
  return [...words].sort(compareBySort[sort]);
}

function foldAccents(text: string): string {
  return text.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '');
}

function typedSpellings(
  text: string,
  alternatives: Readonly<Record<string, string>>,
): string[] {
  return [...text].reduce<string[]>(
    (spellings, character) => {
      const alternative = alternatives[character];
      const choices = alternative ? [character, alternative] : [character];
      return spellings.flatMap((start) =>
        choices.map((choice) => start + choice),
      );
    },
    [''],
  );
}

function matchesSearch(
  word: Word,
  search: string,
  nativeLanguage: NativeLanguage,
): boolean {
  const query = search.trim().toLowerCase();
  if (query === '') return true;

  const { typingAlternatives } = getTargetLanguagePack(word.targetLanguage);

  return (
    typedSpellings(word.lemma.toLowerCase(), typingAlternatives).some(
      (spelling) => foldAccents(spelling).includes(foldAccents(query)),
    ) || (word.translations[nativeLanguage] ?? '').toLowerCase().includes(query)
  );
}

export function filterWordBank(
  words: Word[],
  { status, selectedPartsOfSpeech, genders, search }: WordBankFilter,
  nativeLanguage: NativeLanguage,
): Word[] {
  return words.filter(
    (word) =>
      (status === 'all' || wordBankStatus(word) === status) &&
      (selectedPartsOfSpeech.length === 0 ||
        selectedPartsOfSpeech.includes(word.partOfSpeech)) &&
      (genders.length === 0 ||
        (word.gender !== undefined && genders.includes(word.gender))) &&
      matchesSearch(word, search, nativeLanguage),
  );
}
