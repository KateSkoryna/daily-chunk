import {
  firstTranslationDifference,
  type AiService,
  type NormalisedWord,
} from '@daily-chunk/core';
import { getTargetLanguagePack } from '@daily-chunk/languages';
import { germanWords } from '@daily-chunk/testdata';

import { bossSentences } from '../mocks/boss-sentences';
import { crosswordPuzzleFor } from '../mocks/crossword';
import { gapFills } from '../mocks/gap-fill';
import {
  answerExercises,
  derLetzteZug,
  readAloudResult,
  translateSentences,
} from '../mocks/lesson-tasks';
import { demoWords } from '../mocks/words';

type KnownWord = Omit<NormalisedWord, 'typedText' | 'wasPluralised'>;

const knownWords: readonly KnownWord[] = [...demoWords, ...germanWords];

function findKnownWord(
  typedWord: string,
): { word: KnownWord; wasPluralised: boolean } | undefined {
  const typedLowerCase = typedWord.toLowerCase();
  const exactMatch = knownWords.find(
    (word) => word.lemma.toLowerCase() === typedLowerCase,
  );
  if (exactMatch) return { word: exactMatch, wasPluralised: false };
  const pluralMatch = knownWords.find(
    (word) =>
      word.partOfSpeech === 'noun' &&
      word.forms?.toLowerCase().endsWith(` ${typedLowerCase}`),
  );
  return pluralMatch && { word: pluralMatch, wasPluralised: true };
}

function toNormalisedWord(
  word: KnownWord,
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
        const match = findKnownWord(typedWord);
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
      const [firstWord] = words;
      if (!firstWord) return { exercises: [] };
      const lessonExercises = answerExercises.filter((exercise) =>
        words.some((word) => word.lemma === exercise.lemma),
      );
      const exercises = (
        lessonExercises.length > 0 ? lessonExercises : answerExercises
      ).map(({ lemma, translations, ...exercise }) => ({
        ...exercise,
        wordId: words.find((word) => word.lemma === lemma)?.id ?? firstWord.id,
        translation: translations[languages.nativeLanguage],
      }));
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

    async generateTranslationPrompts({ languages, words }) {
      const lessonSentences = translateSentences.filter((sentence) =>
        sentence.lemmas.some((lemma) =>
          words.some((word) => word.lemma === lemma),
        ),
      );
      const sentences =
        lessonSentences.length > 0 ? lessonSentences : translateSentences;
      return {
        prompts: sentences.map((sentence) => ({
          prompt: sentence.prompt[languages.nativeLanguage],
          wordIds: words
            .filter((word) => sentence.lemmas.includes(word.lemma))
            .map((word) => word.id),
        })),
      };
    },

    async checkTranslation({ languages, prompt, attempt }) {
      const sentence = translateSentences.find(
        (candidate) => candidate.prompt[languages.nativeLanguage] === prompt,
      );
      if (!sentence) throw new Error('The mock does not know this sentence');
      const difference = firstTranslationDifference(
        attempt,
        sentence.answer,
        getTargetLanguagePack(languages.targetLanguage).typingAlternatives,
      );
      if (!difference) return { isCorrect: true, correction: null };
      return {
        isCorrect: false,
        correction: {
          ...difference,
          corrected: sentence.answer,
          explanation: sentence.explanation[languages.nativeLanguage],
        },
      };
    },

    async generateBossSentences({ languages, words }) {
      const sentences = bossSentences.flatMap(
        ({ lemma, prompt, ...sentence }) => {
          const word = words.find((candidate) => candidate.lemma === lemma);
          return word
            ? [
                {
                  ...sentence,
                  wordId: word.id,
                  prompt: prompt[languages.nativeLanguage],
                },
              ]
            : [];
        },
      );
      return { sentences };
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
