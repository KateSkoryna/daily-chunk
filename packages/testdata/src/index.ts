import type { Level, Word } from '@daily-chunk/core';

import germanWordsJson from './german-words.json';

export type TestWord = Pick<
  Word,
  | 'lemma'
  | 'partOfSpeech'
  | 'gender'
  | 'forms'
  | 'sentence'
  | 'sentenceTranslations'
  | 'translations'
  | 'tip'
> & { level: Level };

export const germanWords: readonly TestWord[] = germanWordsJson as TestWord[];
