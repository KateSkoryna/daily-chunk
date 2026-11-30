import type {
  AiService,
  NormalisedWord,
  TranslationCorrection,
  Word,
} from '@daily-chunk/core';

import { crosswordPuzzleFor } from '../mocks/crossword';
import { gapFills } from '../mocks/gap-fill';
import {
  answerExercises,
  derLetzteZug,
  readAloudResult,
  translateTask,
} from '../mocks/lesson-tasks';
import { demoWords } from '../mocks/words';

function findDemoWord(
  typedWord: string,
): { word: Word; wasPluralised: boolean } | undefined {
  const typedLowerCase = typedWord.toLowerCase();
  const exactMatch = demoWords.find(
    (word) => word.lemma.toLowerCase() === typedLowerCase,
  );
  if (exactMatch) return { word: exactMatch, wasPluralised: false };
  const pluralMatch = demoWords.find((word) =>
    word.forms?.toLowerCase().endsWith(` ${typedLowerCase}`),
  );
  return pluralMatch && { word: pluralMatch, wasPluralised: true };
}

function toNormalisedWord(
  word: Word,
  typedText: string,
  wasPluralised: boolean,
): NormalisedWord {
  return {
    typedText,
    wasPluralised,
    lemma: word.lemma,
    partOfSpeech: word.partOfSpeech,
    gender: word.gender,
    forms: word.forms,
    sentence: word.sentence,
    sentenceTranslations: word.sentenceTranslations,
    tip: word.tip,
    translations: word.translations,
  };
}

export function createMockAiService(): AiService {
  return {
    async normaliseWords({ typedText }) {
      const typedWords = typedText
        .split('\n')
        .map((line) => line.trim())
        .filter(Boolean);
      const words = typedWords.flatMap((typedWord) => {
        const match = findDemoWord(typedWord);
        return match
          ? [toNormalisedWord(match.word, typedWord, match.wasPluralised)]
          : [];
      });
      return { words };
    },

    async generateStory({ languages }) {
      return {
        level: 'B2',
        text: derLetzteZug.text,
        highlightedWords: derLetzteZug.highlightedWords,
        translation: derLetzteZug.translations[languages.nativeLanguage],
        questions: derLetzteZug.questions.map(
          ({ question, answer, wrongAnswers }) => ({
            question,
            answer,
            options: [answer, ...wrongAnswers],
          }),
        ),
      };
    },

    async generateCrossword({ languages, words }) {
      return {
        puzzle: crosswordPuzzleFor(words, languages.nativeLanguage),
      };
    },

    async generateAnswerExercises({ languages, words }) {
      const exercises = words.flatMap((word) =>
        answerExercises
          .filter((exercise) => exercise.lemma === word.lemma)
          .map(({ lemma, translations, ...exercise }) => ({
            ...exercise,
            wordId: word.id,
            translation: translations[languages.nativeLanguage],
          })),
      );
      return { exercises };
    },

    async generateGapSentences({ languages, words }) {
      const [firstWord] = words;
      if (!firstWord) return { sentences: [] };
      const lessonGapFills = gapFills.filter((gapFill) =>
        words.some((word) => word.lemma === gapFill.lemma),
      );
      const sentences = (
        lessonGapFills.length > 0 ? lessonGapFills : gapFills
      ).map(({ lemma, hints, ...sentence }) => ({
        ...sentence,
        wordId: words.find((word) => word.lemma === lemma)?.id ?? firstWord.id,
        hint: hints[languages.nativeLanguage],
      }));
      return { sentences };
    },

    async checkTranslation({ languages, attempt }) {
      const { correction } = translateTask;
      const isCorrect = attempt.trim() === correction.corrected;
      const mockCorrection: TranslationCorrection = {
        wrongWord: correction.wrongWord,
        rightWord: correction.rightWord,
        corrected: correction.corrected,
        explanation: correction.explanation[languages.nativeLanguage],
      };
      return {
        isCorrect,
        correction: isCorrect ? null : mockCorrection,
      };
    },

    async scorePronunciation({ languages }) {
      return {
        scorePercent: readAloudResult.scorePercent,
        verdict: readAloudResult.verdict,
        retryWords: readAloudResult.retryWords,
        tip: readAloudResult.pronunciationTips[languages.nativeLanguage],
      };
    },
  };
}
