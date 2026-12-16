import {
  answerProblems,
  crosswordProblems,
  storyProblems,
  type LanguagePair,
} from '@daily-chunk/core';
import { describe, expect, it } from 'vitest';

import { createMockAiService } from '../src/ai/mock-ai-service';
import {
  derLetzteZug,
  translateAttempt,
  translateSentences,
} from '../src/mocks/lesson-tasks';
import { demoWords } from '../src/mocks/words';

const russian: LanguagePair = { targetLanguage: 'de', nativeLanguage: 'ru' };
const english: LanguagePair = { targetLanguage: 'de', nativeLanguage: 'en' };
const ai = createMockAiService();

describe('mock AI service', () => {
  it('normalises the typed demo words and flags a plural', async () => {
    const { words } = await ai.normaliseWords({
      languages: russian,
      typedText: 'Bahnhöfe\nFahrkarte\nverspätet\nGleis',
    });

    expect(words.map((word) => word.lemma)).toEqual([
      'Bahnhof',
      'Fahrkarte',
      'verspätet',
      'Gleis',
    ]);
    expect(words.map((word) => word.wasPluralised)).toEqual([
      true,
      false,
      false,
      false,
    ]);
    expect(words[0]).toMatchObject({ typedText: 'Bahnhöfe', gender: 'masc' });
  });

  it('knows the forty test words as well as the demo words', async () => {
    const { words } = await ai.normaliseWords({
      languages: english,
      typedText: 'Äpfel\nsich entscheiden\neltern\nobwohl\nUnbekannt',
    });

    expect(words.map((word) => word.lemma)).toEqual([
      'Apfel',
      'sich entscheiden',
      'Eltern',
      'obwohl',
    ]);
    expect(words.map((word) => word.wasPluralised)).toEqual([
      true,
      false,
      false,
      false,
    ]);
    expect(words[2]).toMatchObject({ gender: 'plural', forms: undefined });
    expect(words[3]?.tip?.en).toContain('end of the clause');
  });

  it('does not take a verb or adjective form for a plural', async () => {
    const { words } = await ai.normaliseWords({
      languages: english,
      typedText: 'gegangen\ngröße',
    });

    expect(words).toEqual([]);
  });

  it('finds words typed in lower case and keeps the dictionary spelling', async () => {
    const { words } = await ai.normaliseWords({
      languages: russian,
      typedText: 'bahnhof\nbahnhöfe\nVERSPÄTET',
    });

    expect(words.map((word) => word.lemma)).toEqual([
      'Bahnhof',
      'Bahnhof',
      'verspätet',
    ]);
    expect(words.map((word) => word.wasPluralised)).toEqual([
      false,
      true,
      false,
    ]);
  });

  it('skips blank lines and words it does not know', async () => {
    const { words } = await ai.normaliseWords({
      languages: russian,
      typedText: '\n  Gleis  \nUnbekannt\n',
    });

    expect(words.map((word) => word.lemma)).toEqual(['Gleis']);
  });

  it.each(['ru', 'en'] as const)(
    'writes the story translation in the native language %s',
    async (nativeLanguage) => {
      const story = await ai.generateStory({
        languages: { targetLanguage: 'de', nativeLanguage },
        words: demoWords,
        level: 'B2',
        quizLanguage: 'target',
      });

      expect(story.translation).toBe(derLetzteZug.translations[nativeLanguage]);
    },
  );

  it('writes a story that follows every rule of the request', async () => {
    const story = await ai.generateStory({
      languages: english,
      words: demoWords,
      level: 'B2',
      quizLanguage: 'target',
    });
    const lessonWords = demoWords.filter((word) =>
      ['Bahnhof', 'Fahrkarte', 'Gleis'].includes(word.lemma),
    );

    expect(storyProblems(story, lessonWords, 'B2')).toEqual([]);
  });

  it('writes an article and a word gap for every lesson word, articles first', async () => {
    const lessonWords = demoWords.filter((word) =>
      ['Bahnhof', 'Fahrkarte', 'Gleis'].includes(word.lemma),
    );
    const { sentences } = await ai.generateGapSentences({
      languages: english,
      words: lessonWords,
    });

    expect(
      sentences.map((sentence) => [sentence.kind, sentence.answer]),
    ).toEqual([
      ['article', 'am'],
      ['article', 'meine'],
      ['article', 'vom'],
      ['word', 'Bahnhof'],
      ['word', 'Fahrkarte'],
      ['word', 'Gleis'],
    ]);
    expect(sentences[4]?.hint).toBe(
      'She is looking for her ticket in the bag.',
    );
    for (const sentence of sentences) {
      expect(sentence.options).toContain(sentence.answer);
      expect(lessonWords.map((word) => word.id)).toContain(sentence.wordId);
    }
  });

  it('writes one translation prompt per sentence with a lesson word', async () => {
    const lessonWords = demoWords.filter((word) =>
      ['Bahnhof', 'Fahrkarte', 'Gleis'].includes(word.lemma),
    );
    const { prompts } = await ai.generateTranslationPrompts({
      languages: russian,
      words: lessonWords,
    });
    const idOf = (lemma: string) =>
      lessonWords.find((word) => word.lemma === lemma)?.id;

    expect(prompts).toEqual([
      { prompt: translateSentences[0]!.prompt.ru, wordIds: [idOf('Bahnhof')] },
      {
        prompt: translateSentences[1]!.prompt.ru,
        wordIds: [idOf('Fahrkarte')],
      },
      { prompt: translateSentences[2]!.prompt.ru, wordIds: [idOf('Gleis')] },
    ]);
  });

  it('writes the three translation prompts for a lesson without the demo words', async () => {
    const { prompts } = await ai.generateTranslationPrompts({
      languages: english,
      words: [],
    });

    expect(prompts.map((prompt) => prompt.prompt)).toEqual(
      translateSentences.map((sentence) => sentence.prompt.en),
    );
    expect(prompts.every((prompt) => prompt.wordIds.length === 0)).toBe(true);
  });

  it('corrects the demo mistake in the native language', async () => {
    const result = await ai.checkTranslation({
      languages: russian,
      prompt: translateSentences[0]!.prompt.ru,
      attempt: translateAttempt,
    });

    expect(result.isCorrect).toBe(false);
    expect(result.correction).toMatchObject({
      wrongWord: 'in',
      rightWord: 'am',
      corrected: translateSentences[0]!.answer,
    });
    expect(result.correction?.explanation).toContain('на вокзале');
  });

  it('writes the gap hint in Russian when the native language is Russian', async () => {
    const { sentences } = await ai.generateGapSentences({
      languages: russian,
      words: demoWords.filter((word) => word.lemma === 'Fahrkarte'),
    });

    expect(sentences.map((sentence) => sentence.kind)).toEqual([
      'article',
      'word',
    ]);
    expect(sentences[1]?.hint).toBe('Она ищет свой билет в сумке.');
  });

  it('writes boss sentences for the words of the round, with one trap tile each', async () => {
    const roundWords = demoWords.filter((word) =>
      ['Bahnhof', 'Gleis'].includes(word.lemma),
    );
    const { sentences } = await ai.generateBossSentences({
      languages: english,
      words: roundWords,
    });

    expect(sentences.map((sentence) => sentence.answer)).toEqual([
      'Ich warte am Bahnhof.',
      'Der Zug fährt von Gleis drei ab.',
    ]);
    expect(sentences[0]?.prompt).toBe('I am waiting at the station.');
    for (const sentence of sentences) {
      expect(roundWords.map((word) => word.id)).toContain(sentence.wordId);
      expect(sentence.trap).not.toBe('');
    }
  });

  it('writes the boss sentence in Russian when the native language is Russian', async () => {
    const { sentences } = await ai.generateBossSentences({
      languages: russian,
      words: demoWords.filter((word) => word.lemma === 'Fahrkarte'),
    });

    expect(sentences[0]?.prompt).toBe('У меня нет билета на поезд.');
  });

  it('writes no boss sentence for a word it has none for', async () => {
    const { sentences } = await ai.generateBossSentences({
      languages: english,
      words: demoWords
        .map((word) => ({ ...word, lemma: 'Unbekannt' }))
        .slice(0, 1),
    });

    expect(sentences).toEqual([]);
  });

  it('writes no boss sentences without words', async () => {
    expect(
      await ai.generateBossSentences({ languages: english, words: [] }),
    ).toEqual({ sentences: [] });
  });

  it('flags a plural form as pluralised', async () => {
    const { words } = await ai.normaliseWords({
      languages: russian,
      typedText: 'Gleise',
    });

    expect(words[0]).toMatchObject({ lemma: 'Gleis', wasPluralised: true });
  });

  it('accepts the right sentence, also typed with ae and ue', async () => {
    for (const sentence of translateSentences) {
      const result = await ai.checkTranslation({
        languages: english,
        prompt: sentence.prompt.en,
        attempt: sentence.answer
          .replaceAll('ä', 'ae')
          .replaceAll('ü', 'ue')
          .toLowerCase(),
      });

      expect(result).toEqual({ isCorrect: true, correction: null });
    }
  });

  it('scores the read aloud demo with a tip in the native language', async () => {
    const result = await ai.scorePronunciation({
      languages: english,
      expectedText: 'Anna steht am Bahnhof.',
      recordingUri: 'file:///recording.m4a',
    });

    expect(result).toMatchObject({
      scorePercent: 86,
      verdict: 'clear',
      retryWords: ['Fahrkarte', 'läuft'],
    });
    expect(result.tip).toContain('LOYFT');
  });

  it('writes one answer exercise per word in the native language of the learner', async () => {
    const { exercises } = await ai.generateAnswerExercises({
      languages: russian,
      words: demoWords,
      level: 'B2',
    });

    expect(exercises.map((exercise) => exercise.wordId)).toEqual(
      demoWords.map((word) => word.id),
    );
    expect(exercises[0]?.translation).toMatch(/вокзале/);
    const { exercises: english } = await ai.generateAnswerExercises({
      languages: { targetLanguage: 'de', nativeLanguage: 'en' },
      words: demoWords,
      level: 'B2',
    });
    expect(english[0]?.translation).toMatch(/station/);
  });

  it('keeps every answer exercise inside the word range of the profile level', async () => {
    const { exercises } = await ai.generateAnswerExercises({
      languages: english,
      words: demoWords,
      level: 'B2',
    });

    expect(answerProblems(exercises, demoWords, 'B2')).toEqual([]);
  });

  it('gives the designed exercises to the first word when it knows none of the lesson words', async () => {
    const unknownWord = {
      ...demoWords[0]!,
      id: 'word-de-apfel',
      lemma: 'Apfel',
    };

    const { exercises } = await ai.generateAnswerExercises({
      languages: english,
      words: [unknownWord],
      level: 'B2',
    });

    expect(exercises.length).toBeGreaterThan(0);
    expect(
      exercises.every((exercise) => exercise.wordId === unknownWord.id),
    ).toBe(true);
  });

  it('gives no exercise when the lesson has no word', async () => {
    const { exercises } = await ai.generateAnswerExercises({
      languages: english,
      words: [],
      level: 'B2',
    });

    expect(exercises).toEqual([]);
  });

  it('builds the designed crossword from the lesson words, with the rest as link words', async () => {
    const lessonWords = demoWords.filter((word) => word.lemma !== 'verspätet');
    const { puzzle } = await ai.generateCrossword({
      languages: russian,
      words: lessonWords,
      level: 'B2',
    });

    expect(crosswordProblems(puzzle, lessonWords)).toEqual([]);
    expect(puzzle.entries.map((entry) => [entry.lemma, entry.wordId])).toEqual([
      ['Bahnhof', 'word-bahnhof'],
      ['Zug', null],
      ['Gleis', 'word-gleis'],
      ['Fahrkarte', 'word-fahrkarte'],
    ]);
    expect(puzzle.entries[0]?.clueTranslation).toContain('Здание');
  });

  it('translates the crossword clues and never gives the answer in a hint', async () => {
    const { puzzle } = await ai.generateCrossword({
      languages: english,
      words: demoWords,
      level: 'B2',
    });

    expect(puzzle.entries[0]?.clueTranslation).toBe(
      'A building where travellers and trains meet.',
    );
    for (const { hint, lemma } of puzzle.entries) {
      expect(hint).toContain('___');
      expect(hint).not.toContain(lemma);
    }
  });

  it('binds the designed gap sentences to a lesson word when no demo word is in the lesson', async () => {
    const { sentences } = await ai.generateGapSentences({
      languages: russian,
      words: [{ ...demoWords[0]!, id: 'word-x', lemma: 'Unbekannt' }],
    });

    expect(sentences).toHaveLength(6);
    expect(new Set(sentences.map((sentence) => sentence.wordId))).toEqual(
      new Set(['word-x']),
    );
  });

  it('writes no gap sentence for a lesson without words', async () => {
    const { sentences } = await ai.generateGapSentences({
      languages: russian,
      words: [],
    });

    expect(sentences).toEqual([]);
  });
});
