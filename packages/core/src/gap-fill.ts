import type { GapSentence } from './ai';
import type { TaskResult } from './lesson';

export type GapFillChoices = (string | null)[];

export function areAllGapsPicked(
  sentences: readonly unknown[],
  choices: GapFillChoices,
): boolean {
  return sentences.every((_sentence, index) => Boolean(choices[index]));
}

export function gapFillResult(
  sentences: Pick<GapSentence, 'answer'>[],
  choices: GapFillChoices,
): TaskResult {
  return {
    correct: sentences.filter(
      (sentence, index) => choices[index] === sentence.answer,
    ).length,
    total: sentences.length,
  };
}
