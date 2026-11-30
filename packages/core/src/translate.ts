import type { TargetLanguagePack } from '@daily-chunk/languages';

import type { TaskResult } from './lesson';

type TypingAlternatives = TargetLanguagePack['typingAlternatives'];

export type TranslationDifference = { wrongWord: string; rightWord: string };

const edgePunctuation = /^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu;

function wordsOf(sentence: string): string[] {
  return sentence
    .split(/\s+/)
    .map((word) => word.replace(edgePunctuation, ''))
    .filter(Boolean);
}

function typedForm(word: string, typingAlternatives: TypingAlternatives) {
  return Object.entries(typingAlternatives).reduce(
    (folded, [letter, typed]) => folded.replaceAll(letter, typed),
    word.toLowerCase(),
  );
}

export function firstTranslationDifference(
  attempt: string,
  expected: string,
  typingAlternatives: TypingAlternatives,
): TranslationDifference | null {
  const attemptWords = wordsOf(attempt);
  const expectedWords = wordsOf(expected);
  const length = Math.max(attemptWords.length, expectedWords.length);

  const isSameWord = (attemptIndex: number, expectedIndex: number) =>
    typedForm(attemptWords[attemptIndex] ?? '', typingAlternatives) ===
    typedForm(expectedWords[expectedIndex] ?? '', typingAlternatives);

  for (let index = 0; index < length; index += 1) {
    if (isSameWord(index, index)) continue;
    const wrongWord = attemptWords[index] ?? '';
    const rightWord = expectedWords[index] ?? '';
    if (wrongWord && rightWord && isSameWord(index + 1, index)) {
      return { wrongWord, rightWord: '' };
    }
    if (wrongWord && rightWord && isSameWord(index, index + 1)) {
      return { wrongWord: '', rightWord };
    }
    return { wrongWord, rightWord };
  }
  return null;
}

export function translateResult(solved: readonly boolean[]): TaskResult {
  return {
    correct: solved.filter(Boolean).length,
    total: solved.length,
  };
}
