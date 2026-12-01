import type {
  CrosswordEntry,
  CrosswordPuzzle,
  Translations,
  Word,
} from '@daily-chunk/core';
import type { NativeLanguage } from '@daily-chunk/languages';

export type MockCrosswordEntry = Omit<
  CrosswordEntry,
  'wordId' | 'clueTranslation'
> & { clueTranslations: Required<Translations> };

export const crosswordRows = 7;
export const crosswordColumns = 9;

export const crosswordEntries = [
  {
    number: 1,
    direction: 'down',
    row: 0,
    column: 2,
    answer: 'BAHNHOF',
    lemma: 'Bahnhof',
    gender: 'masc',
    clue: 'Ein Gebäude, in dem sich Reisende und Züge treffen.',
    clueTranslations: {
      ru: 'Здание, где встречаются пассажиры и поезда.',
      en: 'A building where travellers and trains meet.',
    },
    hint: 'Ich warte am ___.',
  },
  {
    number: 2,
    direction: 'across',
    row: 0,
    column: 6,
    answer: 'ZUG',
    lemma: 'Zug',
    gender: 'masc',
    clue: 'Er fährt auf Schienen und hält am Bahnhof.',
    clueTranslations: {
      ru: 'Он едет по рельсам и останавливается на вокзале.',
      en: 'It runs on rails and stops at the station.',
    },
    hint: 'Der ___ fährt heute von Gleis drei ab.',
  },
  {
    number: 3,
    direction: 'down',
    row: 0,
    column: 8,
    answer: 'GLEIS',
    lemma: 'Gleis',
    gender: 'neut',
    clue: 'Zwei Schienen mit einer Nummer, von denen der Zug abfährt.',
    clueTranslations: {
      ru: 'Два рельса с номером, от которых отправляется поезд.',
      en: 'Two rails with a number that the train leaves from.',
    },
    hint: 'Der Zug fährt heute von ___ drei ab.',
  },
  {
    number: 4,
    direction: 'across',
    row: 2,
    column: 0,
    answer: 'FAHRKARTE',
    lemma: 'Fahrkarte',
    gender: 'fem',
    clue: 'Ohne sie darfst du nicht mitfahren. Du kaufst sie am Automaten.',
    clueTranslations: {
      ru: 'Без него ехать нельзя. Его покупают в автомате.',
      en: 'You may not ride without it. You buy it from the machine.',
    },
    hint: 'Sie sucht ihre ___ in der Tasche.',
  },
] satisfies MockCrosswordEntry[];

export const crosswordGivenCells = ['2,2', '0,8', '2,8'];

export function crosswordPuzzleFor(
  words: Word[],
  nativeLanguage: NativeLanguage,
): CrosswordPuzzle {
  return {
    rows: crosswordRows,
    columns: crosswordColumns,
    givenCells: crosswordGivenCells,
    entries: crosswordEntries.map(({ clueTranslations, ...entry }) => ({
      ...entry,
      wordId: words.find((word) => word.lemma === entry.lemma)?.id ?? null,
      clueTranslation: clueTranslations[nativeLanguage],
    })),
  };
}
