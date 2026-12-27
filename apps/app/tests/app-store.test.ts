import {
  bossRoundProgress,
  currentBossItem,
  currentLesson,
  lessonTaskTypes,
  totalXp,
} from '@daily-chunk/core';
import type {
  BossRound,
  Lesson,
  Profile,
  ReviewLog,
  Storage,
  Word,
} from '@daily-chunk/core';
import { describe, expect, it, vi } from 'vitest';

import { createMockAiService } from '../src/ai/mock-ai-service';
import { translateSentences } from '../src/mocks/lesson-tasks';
import { demoWords } from '../src/mocks/words';
import { createAppStore } from '../src/state/app-store';
import { seedFinishedLessons } from '../src/state/seed-finished-lessons';

function createFakeStorage(
  initial: {
    profile?: Profile;
    words?: Word[];
    lessons?: Lesson[];
    reviewLogs?: ReviewLog[];
    bossRounds?: BossRound[];
  } = {},
) {
  let profile = initial.profile;
  const words = new Map((initial.words ?? []).map((word) => [word.id, word]));
  const lessons = new Map(
    (initial.lessons ?? []).map((lesson) => [lesson.id, lesson]),
  );
  const reviewLogs = new Map(
    (initial.reviewLogs ?? []).map((log) => [log.id, log]),
  );
  const bossRounds = new Map(
    (initial.bossRounds ?? []).map((round) => [round.id, round]),
  );
  const storage: Storage = {
    profile: {
      get: async () => profile,
      save: async (next) => {
        profile = next;
      },
    },
    words: {
      list: async () => [...words.values()],
      saveMany: async (next) => {
        next.forEach((word) => words.set(word.id, word));
      },
      remove: async (wordId) => {
        words.delete(wordId);
      },
    },
    lessons: {
      list: async () => [...lessons.values()],
      save: async (lesson) => {
        lessons.set(lesson.id, lesson);
      },
      remove: async (lessonId) => {
        lessons.delete(lessonId);
      },
    },
    reviewLogs: {
      list: async () => [...reviewLogs.values()],
      saveMany: async (next) => {
        next.forEach((log) => reviewLogs.set(log.id, log));
      },
    },
    bossRounds: {
      list: async () => [...bossRounds.values()],
      save: async (round) => {
        bossRounds.set(round.id, round);
      },
    },
  };
  return {
    storage,
    savedWords: words,
    savedLessons: lessons,
    savedReviewLogs: reviewLogs,
  };
}

function createStoreWith(initial?: Parameters<typeof createFakeStorage>[0]) {
  const { storage, savedWords, savedLessons, savedReviewLogs } =
    createFakeStorage(initial);
  const store = createAppStore({
    getStorage: async () => storage,
    ai: createMockAiService(),
    now: () => new Date('2026-11-20T10:00:00.000Z'),
  });
  return { store, storage, savedWords, savedLessons, savedReviewLogs };
}

describe('app store', () => {
  it('creates and saves a profile on the first start, in the app language', async () => {
    const { store, storage } = createStoreWith();

    await store.getState().load('ru');

    expect(store.getState().status).toBe('ready');
    expect(store.getState().profile).toMatchObject({
      id: 'profile-local',
      languages: { targetLanguage: 'de', nativeLanguage: 'ru' },
    });
    expect(await storage.profile.get()).toEqual(store.getState().profile);
  });

  it('keeps the saved profile and words on a later start', async () => {
    const first = createStoreWith();
    await first.store.getState().load('en');
    await first.store.getState().addTypedWords('Gleis');

    const second = createAppStore({
      getStorage: async () => first.storage,
      ai: createMockAiService(),
      now: () => new Date('2026-11-21T10:00:00.000Z'),
    });
    await second.getState().load('ru');

    expect(second.getState().profile?.languages.nativeLanguage).toBe('en');
    expect(second.getState().words.map((word) => word.lemma)).toEqual([
      'Gleis',
    ]);
  });

  it('keeps a changed setting in storage for the next store', async () => {
    const first = createStoreWith();
    await first.store.getState().load('en');

    await first.store.getState().updateProfile({ dailyGoal: 10 });

    const second = createAppStore({
      getStorage: async () => first.storage,
      ai: createMockAiService(),
      now: () => new Date('2026-11-21T10:00:00.000Z'),
    });
    await second.getState().load('en');
    expect(second.getState().profile?.dailyGoal).toBe(10);
  });

  it('keeps the notification and language settings in storage', async () => {
    const first = createStoreWith();
    await first.store.getState().load('en');

    await first.store.getState().updateProfile({
      digestSchedule: 'weekdays',
      digestTime: '18:00',
      wordOfTheMoment: true,
      wordChecksPerDay: 1,
      appLanguage: 'ru',
      name: 'Kate',
      sex: 'female',
      notificationsEnabled: false,
    });

    const second = createAppStore({
      getStorage: async () => first.storage,
      ai: createMockAiService(),
      now: () => new Date('2026-11-21T10:00:00.000Z'),
    });
    await second.getState().load('en');
    expect(second.getState().profile).toMatchObject({
      digestSchedule: 'weekdays',
      digestTime: '18:00',
      wordOfTheMoment: true,
      wordChecksPerDay: 1,
      appLanguage: 'ru',
      name: 'Kate',
      sex: 'female',
      notificationsEnabled: false,
    });
  });

  it('loads only once', async () => {
    const getStorage = vi.fn(async () => createFakeStorage().storage);
    const store = createAppStore({
      getStorage,
      ai: createMockAiService(),
      now: () => new Date(),
    });

    await Promise.all([
      store.getState().load('en'),
      store.getState().load('en'),
    ]);

    expect(getStorage).toHaveBeenCalledTimes(1);
  });

  it('shows an error when the storage fails', async () => {
    const store = createAppStore({
      getStorage: async () => {
        throw new Error('database closed');
      },
      ai: createMockAiService(),
      now: () => new Date(),
    });

    await store.getState().load('en');

    expect(store.getState().status).toBe('error');
  });

  it('saves the typed words as new words in the profile native language', async () => {
    const { store, savedWords } = createStoreWith();
    await store.getState().load('en');

    const count = await store.getState().addTypedWords('Bahnhof\nGleis');

    expect(count).toBe(2);
    expect([...savedWords.keys()]).toEqual([
      'word-de-bahnhof',
      'word-de-gleis',
    ]);
    expect(store.getState().words[0]).toMatchObject({
      lemma: 'Bahnhof',
      reviewStage: 0,
      translations: { en: 'station' },
    });
  });

  it('drops new words from an earlier session when words are typed', async () => {
    const { store, savedWords, storage } = createStoreWith();
    await store.getState().load('en');
    await store.getState().addTypedWords('Gleis');

    const nextSession = createAppStore({
      getStorage: async () => storage,
      ai: createMockAiService(),
      now: () => new Date('2026-11-22T10:00:00.000Z'),
    });
    await nextSession.getState().load('en');
    await nextSession.getState().addTypedWords('Fahrkarte');

    expect(nextSession.getState().words.map((word) => word.lemma)).toEqual([
      'Fahrkarte',
    ]);
    expect([...savedWords.keys()]).toEqual(['word-de-fahrkarte']);
  });

  it('keeps the words typed in several rounds of this session', async () => {
    const { store } = createStoreWith();
    await store.getState().load('en');
    await store.getState().addTypedWords('Gleis');
    await store.getState().addTypedWords('Fahrkarte');

    expect(store.getState().words).toHaveLength(2);
    expect(store.getState().typedWordIds).toEqual([
      'word-de-gleis',
      'word-de-fahrkarte',
    ]);
  });

  it('starts a lesson with the typed words only', async () => {
    const { store } = createStoreWith();
    await store.getState().load('en');
    await store.getState().addTypedWords('Gleis\nFahrkarte\nbahnhof');
    const lesson = await store.getState().startLesson();

    expect(lesson.wordIds).toEqual([
      'word-de-gleis',
      'word-de-fahrkarte',
      'word-de-bahnhof',
    ]);
  });

  it('takes only as many words as the profile says a lesson takes', async () => {
    const { store } = createStoreWith();
    await store.getState().load('en');
    await store.getState().updateProfile({ wordsPerLesson: 4 });
    await store
      .getState()
      .addTypedWords('Gleis\nFahrkarte\nBahnhof\nZug\nTisch\nStuhl');
    const lesson = await store.getState().startLesson();

    expect(lesson.wordIds).toHaveLength(4);
  });

  it('remembers a typed plural for the Confirm notice', async () => {
    const { store } = createStoreWith();
    await store.getState().load('ru');

    await store.getState().addTypedWords('Bahnhöfe');

    expect(store.getState().pluralInput).toEqual({
      typed: 'Bahnhöfe',
      savedWordId: 'word-de-bahnhof',
    });
  });

  it('does not overwrite a word that is already saved', async () => {
    const { store, savedWords } = createStoreWith();
    await store.getState().load('en');
    await store.getState().addTypedWords('Gleis');
    const scheduled = {
      ...savedWords.get('word-de-gleis')!,
      reviewStage: 2 as const,
    };
    savedWords.set(scheduled.id, scheduled);

    await store.getState().addTypedWords('Gleis');

    expect(savedWords.get('word-de-gleis')?.reviewStage).toBe(2);
    expect(store.getState().words).toHaveLength(1);
  });

  it('saves a word typed twice once', async () => {
    const { store, savedWords } = createStoreWith();
    await store.getState().load('en');

    const count = await store.getState().addTypedWords('Bahnhof\nBahnhöfe');

    expect(count).toBe(1);
    expect(store.getState().words).toHaveLength(1);
    expect(savedWords.size).toBe(1);
  });

  it('keeps the words of overlapping calls', async () => {
    const { store } = createStoreWith();
    await store.getState().load('en');

    await Promise.all([
      store.getState().addTypedWords('Bahnhof'),
      store.getState().addTypedWords('Gleis'),
    ]);

    expect(
      store
        .getState()
        .words.map((word) => word.lemma)
        .sort(),
    ).toEqual(['Bahnhof', 'Gleis']);
  });

  it('counts only words that are still new', async () => {
    const first = createStoreWith();
    await first.store.getState().load('en');
    await first.store.getState().addTypedWords('Gleis');
    const reviewed = {
      ...first.savedWords.get('word-de-gleis')!,
      reviewStage: 1 as const,
    };
    first.savedWords.set(reviewed.id, reviewed);
    const second = createAppStore({
      getStorage: async () => first.storage,
      ai: createMockAiService(),
      now: () => new Date(),
    });
    await second.getState().load('en');

    expect(await second.getState().addTypedWords('Gleis')).toBe(0);
  });

  it('adds nothing for text it cannot normalise', async () => {
    const { store } = createStoreWith();
    await store.getState().load('en');

    expect(await store.getState().addTypedWords('Unbekannt')).toBe(0);
    expect(store.getState().words).toEqual([]);
  });

  it('adds nothing before the profile is loaded', async () => {
    const { store } = createStoreWith();

    expect(await store.getState().addTypedWords('Gleis')).toBe(0);
  });

  it('starts lesson 1 with the new words and saves it', async () => {
    const { store, savedLessons } = createStoreWith();
    await store.getState().load('en');
    await store.getState().addTypedWords('Bahnhof\nFahrkarte\nGleis');

    const lesson = await store.getState().startLesson();

    expect(lesson).toMatchObject({
      id: 'lesson-1',
      number: 1,
      wordIds: ['word-de-bahnhof', 'word-de-fahrkarte', 'word-de-gleis'],
      completedAt: null,
    });
    expect(savedLessons.get('lesson-1')).toEqual(lesson);
    expect(store.getState().lessons).toEqual([lesson]);
  });

  it('keeps one open lesson when the lesson is started twice', async () => {
    const { store, savedLessons } = createStoreWith();
    await store.getState().load('en');
    await store.getState().addTypedWords('Bahnhof\nFahrkarte');
    await store.getState().startLesson();
    await store.getState().addTypedWords('Gleis');

    const lesson = await store.getState().startLesson();

    expect(savedLessons.size).toBe(1);
    expect(lesson.wordIds).toHaveLength(3);
    expect(store.getState().lessons).toHaveLength(1);
  });

  it('loads the saved lessons on a later start', async () => {
    const first = createStoreWith();
    await first.store.getState().load('en');
    await first.store.getState().addTypedWords('Gleis');
    await first.store.getState().startLesson();
    const second = createAppStore({
      getStorage: async () => first.storage,
      ai: createMockAiService(),
      now: () => new Date(),
    });

    await second.getState().load('en');

    expect(second.getState().lessons.map((lesson) => lesson.id)).toEqual([
      'lesson-1',
    ]);
  });

  it('does not start a lesson without words', async () => {
    const { store, savedLessons } = createStoreWith();
    await store.getState().load('en');

    await expect(store.getState().startLesson()).rejects.toThrow(
      'A lesson needs at least one word',
    );
    expect(savedLessons.size).toBe(0);
  });

  it('saves a task result on the open lesson', async () => {
    const { store, savedLessons } = createStoreWith();
    await store.getState().load('en');
    await store.getState().addTypedWords('Bahnhof\nFahrkarte\nGleis');
    await store.getState().startLesson();

    await store
      .getState()
      .finishSection('flashcards', { correct: 2, total: 3 });

    expect(savedLessons.get('lesson-1')?.taskResults).toEqual({
      flashcards: { correct: 2, total: 3 },
    });
    expect(store.getState().lessons[0]?.taskResults.flashcards).toEqual({
      correct: 2,
      total: 3,
    });
  });

  it('keeps the other task results when one is saved', async () => {
    const { store } = createStoreWith();
    await store.getState().load('en');
    await store.getState().addTypedWords('Gleis');
    await store.getState().startLesson();
    await store
      .getState()
      .finishSection('flashcards', { correct: 1, total: 1 });

    await store.getState().finishSection('listen', { correct: 3, total: 4 });

    expect(store.getState().lessons[0]?.taskResults).toEqual({
      flashcards: { correct: 1, total: 1 },
      listen: { correct: 3, total: 4 },
    });
  });

  it('refuses a task result when no lesson is open', async () => {
    const { store } = createStoreWith();
    await store.getState().load('en');

    await expect(
      store.getState().finishSection('flashcards', { correct: 1, total: 1 }),
    ).rejects.toThrow('There is no open lesson');
  });

  it('loads the crossword of the open lesson once, with its words', async () => {
    const { store } = createStoreWith();
    await store.getState().load('ru');
    await store.getState().addTypedWords('Bahnhof\nFahrkarte\nGleis');
    const lesson = await store.getState().startLesson();

    await Promise.all([
      store.getState().loadCrossword(lesson.id),
      store.getState().loadCrossword(lesson.id),
    ]);
    const puzzle = store.getState().crosswords[lesson.id];

    expect(
      puzzle?.entries
        .filter((entry) => entry.wordId)
        .map((entry) => entry.wordId),
    ).toEqual(['word-de-bahnhof', 'word-de-gleis', 'word-de-fahrkarte']);
    expect(puzzle?.entries[0]?.clueTranslation).toContain('Здание');
  });

  it('loads the gap sentences of the open lesson once, for its words', async () => {
    const { store } = createStoreWith();
    await store.getState().load('en');
    await store.getState().addTypedWords('Bahnhof\nFahrkarte\nGleis');
    const lesson = await store.getState().startLesson();

    await Promise.all([
      store.getState().loadGapSentences(lesson.id),
      store.getState().loadGapSentences(lesson.id),
    ]);

    expect(
      store
        .getState()
        .gapSentences[lesson.id]?.map((sentence) => sentence.wordId),
    ).toEqual([
      'word-de-bahnhof',
      'word-de-fahrkarte',
      'word-de-gleis',
      'word-de-bahnhof',
      'word-de-fahrkarte',
      'word-de-gleis',
    ]);
  });

  it('loads the translation prompts of the open lesson for its words', async () => {
    const { store } = createStoreWith();
    await store.getState().load('en');
    await store.getState().addTypedWords('Bahnhof\nFahrkarte\nGleis');
    const lesson = await store.getState().startLesson();

    await Promise.all([
      store.getState().loadTranslationPrompts(lesson.id),
      store.getState().loadTranslationPrompts(lesson.id),
    ]);

    expect(
      store
        .getState()
        .translationPrompts[lesson.id]?.map((prompt) => prompt.wordIds),
    ).toEqual([['word-de-bahnhof'], ['word-de-fahrkarte'], ['word-de-gleis']]);
  });

  it('checks a translation in the languages of the profile', async () => {
    const { store } = createStoreWith();
    await store.getState().load('en');

    const result = await store
      .getState()
      .checkTranslation(
        translateSentences[0]!.prompt.en,
        'Mein Zug ist verspätet, ich warte in Bahnhof.',
      );

    expect(result.correction).toMatchObject({
      wrongWord: 'in',
      rightWord: 'am',
      explanation: translateSentences[0]!.explanation.en,
    });
  });

  it('gives 20 XP for a section once', async () => {
    const { store } = createStoreWith();
    await store.getState().load('en');
    await store.getState().addTypedWords('Gleis');
    await store.getState().startLesson();
    const result = { correct: 1, total: 1 };

    const first = await store.getState().finishSection('flashcards', result);
    expect(first).toMatchObject({
      sectionXp: 20,
      sectionsXp: 20,
      finishedCount: 1,
      nextTask: 'crossword',
      lessonEnd: undefined,
    });
    expect(store.getState().sectionReward).toEqual(first);

    store.getState().leaveSectionReward();
    const repeat = await store.getState().finishSection('flashcards', result);
    expect(repeat).toBe('crossword');
    expect(store.getState().sectionReward).toBeUndefined();
    expect(store.getState().lessons[0]?.xpEarned).toBe(20);
  });

  async function finishLesson(initial?: Parameters<typeof createStoreWith>[0]) {
    const created = createStoreWith(initial);
    const { store } = created;
    await store.getState().load('en');
    await store.getState().addTypedWords('Gleis');
    await store.getState().startLesson();
    for (const task of lessonTaskTypes) {
      await store.getState().finishSection(task, { correct: 1, total: 1 });
    }
    return created;
  }

  it('keeps the streak of a just finished lesson when a setting changes', async () => {
    const { store, storage } = await finishLesson();

    await store.getState().updateProfile({ dailyGoal: 10 });

    expect(await storage.profile.get()).toMatchObject({
      dailyGoal: 10,
      currentStreak: 1,
    });
    expect(store.getState().profile?.currentStreak).toBe(1);
  });

  it('saves the finished lesson, its XP and its words before the reward is left', async () => {
    const { store, storage, savedLessons, savedWords } = await finishLesson();

    expect(store.getState().sectionReward).toMatchObject({
      sectionsXp: 140,
      nextTask: undefined,
      lessonEnd: {
        lessonBonus: 100,
        streakBonus: 0,
        streakDays: 1,
        accuracyPercent: 100,
      },
    });
    expect(
      store
        .getState()
        .sectionReward?.lessonEnd?.reviewWords.map((word) => word.id),
    ).toEqual(['word-de-gleis']);
    expect(totalXp(await storage.lessons.list())).toBe(240);
    expect(savedLessons.get('lesson-1')?.completedAt).not.toBeNull();
    expect(savedWords.get('word-de-gleis')?.reviewStage).toBe(1);
    expect(store.getState().lessons[0]?.completedAt).toBeNull();

    store.getState().leaveSectionReward();
    expect(totalXp(store.getState().lessons)).toBe(240);
    expect(store.getState().lessons[0]?.completedAt).not.toBeNull();
    expect(store.getState().words[0]?.reviewStage).toBe(1);
  });

  it('saves one review log for each of the three words of a finished lesson', async () => {
    const created = createStoreWith();
    const { store, storage, savedReviewLogs } = created;
    await store.getState().load('en');
    await store.getState().addTypedWords('Bahnhof\nFahrkarte\nGleis');
    await store.getState().startLesson();
    for (const task of lessonTaskTypes) {
      await store.getState().finishSection(task, { correct: 1, total: 1 });
    }

    const logs = await storage.reviewLogs.list();
    expect(savedReviewLogs.size).toBe(3);
    expect(logs.map((log) => log.source)).toEqual([
      'lesson',
      'lesson',
      'lesson',
    ]);
    expect(logs.map((log) => log.wordId).sort()).toEqual([
      'word-de-bahnhof',
      'word-de-fahrkarte',
      'word-de-gleis',
    ]);
    expect(logs).toSatisfy((all: ReviewLog[]) =>
      all.every(
        (log) =>
          log.wasCorrect &&
          log.stageBefore === 0 &&
          log.stageAfter === 1 &&
          log.reviewedAt === '2026-11-20T10:00:00.000Z',
      ),
    );

    expect(store.getState().reviewLogs).toEqual([]);
    store.getState().leaveSectionReward();
    expect(store.getState().reviewLogs).toEqual(logs);
  });

  it('loads the saved boss rounds on a later start', async () => {
    const round: BossRound = {
      id: 'boss-2026-12-01T10:00:00.000Z',
      lessonIds: ['lesson-1'],
      passed: true,
      xpEarned: 120,
      finishedAt: '2026-12-01T10:00:00.000Z',
    };
    const created = createStoreWith({ bossRounds: [round] });

    expect(created.store.getState().bossRounds).toEqual([]);
    await created.store.getState().load('en');

    expect(created.store.getState().bossRounds).toEqual([round]);
  });

  it('loads the saved review logs on a later start', async () => {
    const created = createStoreWith();
    await created.store.getState().load('en');
    await created.store.getState().addTypedWords('Gleis');
    await created.store.getState().startLesson();
    for (const task of lessonTaskTypes) {
      await created.store
        .getState()
        .finishSection(task, { correct: 1, total: 1 });
    }

    const second = createAppStore({
      getStorage: async () => created.storage,
      ai: createMockAiService(),
      now: () => new Date('2026-11-21T10:00:00.000Z'),
    });
    await second.getState().load('en');

    expect(second.getState().reviewLogs.map((log) => log.wordId)).toEqual([
      'word-de-gleis',
    ]);
  });

  it('never deletes a finished lesson when the player leaves it', async () => {
    const { store, savedLessons, savedWords } = await finishLesson();

    await store.getState().pauseLesson();

    expect(savedLessons.has('lesson-1')).toBe(true);
    expect(savedWords.has('word-de-gleis')).toBe(true);
    expect(store.getState().lessons[0]?.completedAt).not.toBeNull();
  });

  it('adds the streak bonus on a milestone day', async () => {
    const base = createStoreWith();
    await base.store.getState().load('en');
    const profile = base.store.getState().profile!;
    const { store } = await finishLesson({
      profile: { ...profile, currentStreak: 6, lastStudyDate: '2026-11-19' },
    });

    expect(store.getState().sectionReward?.lessonEnd).toMatchObject({
      lessonBonus: 100,
      streakBonus: 60,
      streakDays: 7,
    });
    store.getState().leaveSectionReward();
    expect(store.getState().profile).toMatchObject({
      currentStreak: 7,
    });
  });

  const right = { correct: 1, total: 1 };

  function restart(created: ReturnType<typeof createStoreWith>) {
    return createAppStore({
      getStorage: async () => created.storage,
      ai: createMockAiService(),
      now: () => new Date('2026-11-20T11:00:00.000Z'),
    });
  }

  async function startedLesson() {
    const created = createStoreWith();
    await created.store.getState().load('en');
    await created.store.getState().addTypedWords('Gleis');
    await created.store.getState().startLesson();
    return created;
  }

  it('keeps an open lesson when the typed text is not recognised', async () => {
    const created = await startedLesson();
    const store = restart(created);
    await store.getState().load('en');

    await store.getState().addTypedWords('Unbekannt');

    expect(store.getState().lessons).toHaveLength(1);
  });

  it('keeps both sections when two saves overlap and the first is slower', async () => {
    const { store, storage, savedLessons } = await startedLesson();
    const save = storage.lessons.save;
    vi.spyOn(storage.lessons, 'save').mockImplementationOnce(async (lesson) => {
      await new Promise((resolve) => setTimeout(resolve, 30));
      await save(lesson);
    });

    await Promise.all([
      store.getState().finishSection('crossword', right),
      store.getState().finishSection('flashcards', right),
    ]);

    expect(savedLessons.get('lesson-1')).toMatchObject({
      taskResults: { crossword: right, flashcards: right },
      xpEarned: 40,
    });
  });

  it('keeps the finished lesson when it is left while the last section is saved', async () => {
    const { store, storage, savedLessons } = await startedLesson();
    for (const task of lessonTaskTypes.slice(0, 6)) {
      await store.getState().finishSection(task, right);
    }

    await Promise.all([
      store.getState().finishSection('translate', right),
      store.getState().pauseLesson(),
    ]);

    expect(savedLessons.get('lesson-1')?.completedAt).not.toBeNull();
    expect(totalXp(await storage.lessons.list())).toBe(240);
    expect(totalXp(store.getState().lessons)).toBe(240);
  });

  it('gives the lesson XP once when the last section is saved twice', async () => {
    const { store, storage } = await finishLesson();

    await store.getState().finishSection('translate', { correct: 1, total: 1 });

    expect(totalXp(await storage.lessons.list())).toBe(240);
  });

  function createTickingStore(storage = createFakeStorage().storage) {
    let minutes = 0;
    const store = createAppStore({
      getStorage: async () => storage,
      ai: createMockAiService(),
      now: () => new Date(Date.UTC(2026, 10, 20, 10, minutes++)),
    });
    return { store, storage };
  }

  async function twoLessons() {
    const created = createTickingStore();
    const { getState } = created.store;
    await getState().load('en');
    await getState().addTypedWords('Gleis');
    await getState().startLesson();
    await getState().finishSection('flashcards', right);
    await getState().pauseLesson();
    await getState().addTypedWords('Bahnhof');
    await getState().startLesson();
    return created;
  }

  it('keeps a paused lesson, its words and its XP, and adds nothing to the total', async () => {
    const { store, storage, savedLessons, savedWords } = await startedLesson();
    await store.getState().finishSection('flashcards', right);
    await store.getState().finishSection('crossword', right);

    await Promise.all([
      store.getState().pauseLesson(),
      store.getState().pauseLesson(),
    ]);

    expect(savedLessons.get('lesson-1')).toMatchObject({
      xpEarned: 40,
      completedAt: null,
    });
    expect(savedWords.has('word-de-gleis')).toBe(true);
    expect(totalXp(await storage.lessons.list())).toBe(0);
    expect(store.getState()).toMatchObject({
      typedWordIds: [],
      sectionReward: undefined,
    });
  });

  it('starts another lesson for new words and leaves the paused one as it was', async () => {
    const { store, storage } = await twoLessons();

    expect(await storage.lessons.list()).toMatchObject([
      { number: 1, wordIds: ['word-de-gleis'], xpEarned: 20 },
      { number: 2, wordIds: ['word-de-bahnhof'], taskResults: {}, xpEarned: 0 },
    ]);
    expect((await storage.words.list()).map((word) => word.lemma)).toEqual([
      'Gleis',
      'Bahnhof',
    ]);
    expect(currentLesson(store.getState().lessons)?.number).toBe(2);
  });

  it('starts another lesson when the first one was paused without a section', async () => {
    const { store } = await startedLesson();
    await store.getState().pauseLesson();
    await store.getState().addTypedWords('Bahnhof');

    expect((await store.getState().startLesson()).number).toBe(2);
    expect(store.getState().lessons).toHaveLength(2);
  });

  it('goes on with an opened lesson where it was left, also after a restart', async () => {
    const { store, storage } = await twoLessons();
    await store.getState().openLesson('lesson-1');
    await store.getState().finishSection('crossword', right);

    const later = createTickingStore(storage);
    await later.store.getState().load('en');

    expect(currentLesson(later.store.getState().lessons)).toMatchObject({
      number: 1,
      taskResults: { flashcards: right, crossword: right },
      xpEarned: 40,
    });
    expect(later.store.getState().lessons[1]?.taskResults).toEqual({});
  });

  it('undoes every section of every lesson but keeps the lessons and words', async () => {
    const { store, storage } = await twoLessons();
    const words = store.getState().words;

    await store.getState().resetLessonProgress();

    const saved = await storage.lessons.list();
    expect(saved.map((lesson) => lesson.wordIds)).toEqual(
      store.getState().lessons.map((lesson) => lesson.wordIds),
    );
    expect(saved).toHaveLength(2);
    for (const lesson of [...saved, ...store.getState().lessons]) {
      expect(lesson).toMatchObject({
        taskResults: {},
        xpEarned: 0,
        completedAt: null,
      });
    }
    expect(await storage.words.list()).toEqual(words);
    expect(totalXp(store.getState().lessons)).toBe(0);
  });

  it('undoes the sections only after a section that is still being saved', async () => {
    const { store, storage } = await twoLessons();
    const finishing = store.getState().finishSection('crossword', right);
    const resetting = store.getState().resetLessonProgress();
    await Promise.all([finishing, resetting]);

    for (const lesson of await storage.lessons.list()) {
      expect(lesson.taskResults).toEqual({});
    }
    expect(totalXp(store.getState().lessons)).toBe(0);
  });

  it('counts only the lesson that is finished', async () => {
    const { store, storage } = await twoLessons();
    await store.getState().openLesson('lesson-1');
    for (const task of lessonTaskTypes.slice(1)) {
      await store.getState().finishSection(task, right);
    }
    store.getState().leaveSectionReward();

    expect(totalXp(store.getState().lessons)).toBe(240);
    expect(totalXp(await storage.lessons.list())).toBe(240);
    expect(currentLesson(store.getState().lessons)?.number).toBe(2);
    expect(
      store
        .getState()
        .words.map(({ lemma, reviewStage }) => [lemma, reviewStage]),
    ).toEqual([
      ['Gleis', 1],
      ['Bahnhof', 0],
    ]);
  });

  it('finishes the open lesson when another one is opened while its last section is saved', async () => {
    const { store, storage } = await twoLessons();
    for (const task of lessonTaskTypes.slice(0, 6)) {
      await store.getState().finishSection(task, right);
    }

    const opening = store.getState().openLesson('lesson-1');
    const finishing = store.getState().finishSection('translate', right);
    await Promise.all([opening, finishing]);

    const lessonTwo = (
      lessons: { number: number; completedAt: string | null }[],
    ) => lessons.find(({ number }) => number === 2);
    expect(lessonTwo(store.getState().lessons)?.completedAt).not.toBeNull();
    expect(lessonTwo(await storage.lessons.list())?.completedAt).not.toBeNull();
    expect(totalXp(store.getState().lessons)).toBe(
      totalXp(await storage.lessons.list()),
    );
    expect(currentLesson(store.getState().lessons)?.number).toBe(1);
    await expect(store.getState().openLesson('lesson-2')).rejects.toThrow(
      'There is no such unfinished lesson',
    );
  });

  it('opens only an unfinished lesson', async () => {
    const { store } = await finishLesson();

    await expect(store.getState().openLesson('lesson-1')).rejects.toThrow(
      'There is no such unfinished lesson',
    );
  });

  it('does not put a word of an unfinished lesson into another lesson', async () => {
    const { store } = await startedLesson();
    await store.getState().pauseLesson();

    expect(await store.getState().addTypedWords('Gleis')).toBe(0);
    expect(store.getState().takenWordIds).toEqual(['word-de-gleis']);

    expect(await store.getState().addTypedWords('Gleis\nBahnhof')).toBe(1);
    expect((await store.getState().startLesson()).wordIds).toEqual([
      'word-de-bahnhof',
    ]);
  });

  it('starts another lesson after a section even without a pause', async () => {
    const { store } = await startedLesson();
    await store.getState().finishSection('flashcards', right);
    await store.getState().addTypedWords('Bahnhof');

    expect(await store.getState().startLesson()).toMatchObject({
      number: 2,
      wordIds: ['word-de-bahnhof'],
    });
  });

  it('keeps the words of an unfinished lesson when words are typed after a restart', async () => {
    const created = await startedLesson();
    const store = restart(created);
    await store.getState().load('en');

    await store.getState().addTypedWords('Bahnhof');

    expect([...created.savedWords.keys()]).toEqual([
      'word-de-gleis',
      'word-de-bahnhof',
    ]);
  });

  it('saves a slow section into its own lesson when the lesson is paused', async () => {
    const { store, storage, savedLessons } = await startedLesson();
    const save = storage.lessons.save;
    vi.spyOn(storage.lessons, 'save').mockImplementationOnce(async (lesson) => {
      await new Promise((resolve) => setTimeout(resolve, 30));
      await save(lesson);
    });

    await Promise.all([
      store.getState().finishSection('crossword', right),
      store.getState().finishSection('flashcards', right),
      store.getState().pauseLesson(),
    ]);
    await store.getState().addTypedWords('Bahnhof');
    await store.getState().startLesson();

    expect(savedLessons.get('lesson-1')).toMatchObject({
      taskResults: { crossword: right, flashcards: right },
      xpEarned: 40,
    });
    expect(savedLessons.get('lesson-2')?.taskResults).toEqual({});
    expect(store.getState().sectionReward).toBeUndefined();
  });

  it('saves a queued section into the lesson it was done in when another one is opened', async () => {
    const { store, storage } = await twoLessons();
    const save = storage.lessons.save;
    vi.spyOn(storage.lessons, 'save').mockImplementationOnce(async (lesson) => {
      await new Promise((resolve) => setTimeout(resolve, 30));
      await save(lesson);
    });

    const opening = store.getState().openLesson('lesson-1');
    await new Promise((resolve) => setTimeout(resolve, 5));
    await Promise.all([
      opening,
      store.getState().finishSection('crossword', right),
      store.getState().finishSection('listen', right),
    ]);

    const [first, second] = await storage.lessons.list();
    expect(first?.taskResults).toEqual({ flashcards: right });
    expect(second?.taskResults).toEqual({ crossword: right, listen: right });
  });

  it('keeps a section that is done while its lesson is opened again', async () => {
    const { store, storage, savedLessons } = await startedLesson();
    const save = storage.lessons.save;
    vi.spyOn(storage.lessons, 'save').mockImplementationOnce(async (lesson) => {
      await new Promise((resolve) => setTimeout(resolve, 30));
      await save(lesson);
    });

    const opening = store.getState().openLesson('lesson-1');
    await new Promise((resolve) => setTimeout(resolve, 5));
    await Promise.all([
      opening,
      store.getState().finishSection('flashcards', right),
    ]);

    expect(savedLessons.get('lesson-1')?.taskResults).toEqual({
      flashcards: right,
    });
    expect(store.getState().lessons[0]?.taskResults).toEqual({
      flashcards: right,
    });
  });

  it('moves a word in review and saves a review log when it is answered', async () => {
    const { store, savedWords, savedReviewLogs } = createStoreWith();
    await store.getState().load('en');
    await store.getState().addTypedWords('Bahnhof\nFahrkarte\nGleis');
    await store.getState().startLesson();
    for (const task of lessonTaskTypes) {
      await store.getState().finishSection(task, { correct: 1, total: 1 });
    }
    store.getState().leaveSectionReward();
    savedReviewLogs.clear();

    await store.getState().answerReview('word-de-bahnhof', true);
    await store.getState().answerReview('word-de-gleis', false);

    expect(savedWords.get('word-de-bahnhof')).toMatchObject({
      reviewStage: 2,
      nextReviewAt: '2026-11-23T10:00:00.000Z',
    });
    expect(savedWords.get('word-de-gleis')).toMatchObject({
      reviewStage: 1,
      nextReviewAt: '2026-11-21T10:00:00.000Z',
    });
    expect(
      [...savedReviewLogs.values()].map((log) => [
        log.wordId,
        log.source,
        log.wasCorrect,
        log.stageBefore,
        log.stageAfter,
      ]),
    ).toEqual([
      ['word-de-bahnhof', 'review', true, 1, 2],
      ['word-de-gleis', 'review', false, 1, 1],
    ]);
    expect(
      store.getState().words.find((word) => word.id === 'word-de-bahnhof'),
    ).toMatchObject({ reviewStage: 2 });
    expect(store.getState().reviewLogs).toHaveLength(5);
  });

  it('refuses to add finished lessons before the lessons are loaded', async () => {
    const { store } = createStoreWith();

    await expect(store.getState().addFinishedLessons(4)).rejects.toThrow(
      'not loaded',
    );
  });

  describe('boss round', () => {
    const now = new Date('2026-11-01T10:00:00.000Z');
    const readyStore = (finishedCount = 5) =>
      createStoreWith({
        words: demoWords,
        lessons: seedFinishedLessons([], demoWords, finishedCount, now),
      });

    it('does not start before 5 lessons are finished', async () => {
      const { store } = readyStore(4);
      await store.getState().load('en');

      expect(await store.getState().startBossRound()).toBe(false);
      expect(store.getState().bossSession).toBeUndefined();
    });

    it('starts a round with items for the words of the 5 lessons', async () => {
      const { store } = readyStore();
      await store.getState().load('en');

      expect(await store.getState().startBossRound()).toBe(true);
      const session = store.getState().bossSession;

      expect(session?.items.map((item) => item.part)).toContain('build');
      expect(session?.answers).toEqual([]);
    });

    it('records answers and costs a life for a wrong one', async () => {
      const { store } = readyStore();
      await store.getState().load('en');
      await store.getState().startBossRound();
      const first = currentBossItem(store.getState().bossSession!)!;

      store.getState().answerBossItem(first.answer, 0);
      store.getState().answerBossItem('nonsense', 1);

      expect(
        store.getState().bossSession?.answers.map((a) => a.wasCorrect),
      ).toEqual([true, false]);
    });

    it('saves a passed round, logs and schedules the words, and adds the XP', async () => {
      const { store, storage } = readyStore();
      await store.getState().load('en');
      const xpBefore = totalXp(
        store.getState().lessons,
        store.getState().bossRounds,
      );
      await store.getState().startBossRound();
      for (
        let item = currentBossItem(store.getState().bossSession!);
        item;
        item = currentBossItem(store.getState().bossSession!)
      ) {
        store
          .getState()
          .answerBossItem(
            item.answer,
            store.getState().bossSession!.answers.length,
          );
      }

      const { result, round } = await store.getState().finishBossRound();

      expect(result.passed).toBe(true);
      expect(round).toMatchObject({ passed: true, xpEarned: result.xpEarned });
      expect(await storage.bossRounds.list()).toEqual([round]);
      expect(store.getState().bossRounds).toEqual([round]);
      expect(store.getState().bossSession).toBeUndefined();
      const savedWords = await storage.words.list();
      const answeredIds = result.words.map((answered) => answered.wordId);
      expect(
        savedWords
          .filter((word) => answeredIds.includes(word.id))
          .every((word) => word.reviewStage === 1 && word.nextReviewAt),
      ).toBe(true);
      const logs = (await storage.reviewLogs.list()).filter(
        (log) => log.source === 'boss',
      );
      expect(logs.length).toBe(result.words.length);
      expect(logs.every((log) => log.wasCorrect)).toBe(true);
      expect(
        totalXp(store.getState().lessons, store.getState().bossRounds),
      ).toBe(xpBefore + result.xpEarned);
    });

    it('ignores an answer for an item that is not the current one', async () => {
      const { store } = readyStore();
      await store.getState().load('en');
      await store.getState().startBossRound();

      store.getState().answerBossItem('nonsense', 1);
      store.getState().answerBossItem('nonsense', 0);
      store.getState().answerBossItem('nonsense', 0);

      expect(store.getState().bossSession?.answers).toHaveLength(1);
    });

    it('plays a past round again as often as wanted without touching the counter', async () => {
      const { store } = readyStore();
      await store.getState().load('en');
      await store.getState().startBossRound();
      store.getState().answerBossItem('nonsense', 0);
      store.getState().answerBossItem('nonsense', 1);
      store.getState().answerBossItem('nonsense', 2);
      const { round: failed } = await store.getState().finishBossRound();
      const progressBefore = bossRoundProgress(
        store.getState().lessons,
        store.getState().bossRounds,
      );

      for (let play = 0; play < 2; play += 1) {
        expect(await store.getState().startBossRound(failed.id)).toBe(true);
        for (
          let item = currentBossItem(store.getState().bossSession!);
          item;
          item = currentBossItem(store.getState().bossSession!)
        ) {
          store
            .getState()
            .answerBossItem(
              item.answer,
              store.getState().bossSession!.answers.length,
            );
        }
        const { round } = await store.getState().finishBossRound();
        expect(round).toMatchObject({
          passed: true,
          isRepeat: true,
          lessonIds: failed.lessonIds,
        });
      }

      expect(store.getState().bossRounds).toHaveLength(3);
      expect(
        bossRoundProgress(
          store.getState().lessons,
          store.getState().bossRounds,
        ),
      ).toEqual(progressBefore);
    });

    it('does not start for an unknown round id when it is not ready', async () => {
      const { store } = readyStore(4);
      await store.getState().load('en');

      expect(await store.getState().startBossRound('missing-round')).toBe(
        false,
      );
    });

    it('fills the mistakes of a round saved before they were stored', async () => {
      const oldRound: BossRound = {
        id: 'boss-2026-11-20T10:00:00.000Z',
        lessonIds: ['lesson-1'],
        passed: true,
        xpEarned: 90,
        finishedAt: '2026-11-20T10:00:00.000Z',
      };
      const { store, storage } = createStoreWith({ bossRounds: [oldRound] });
      await store.getState().load('en');

      await store.getState().seedOldBossRounds();

      const expected = { ...oldRound, correctCount: 9, mistakes: 0, total: 9 };
      expect(store.getState().bossRounds).toEqual([expected]);
      expect(await storage.bossRounds.list()).toEqual([expected]);
    });

    it('saves the round once when finish is pressed twice', async () => {
      const { store, storage } = readyStore();
      await store.getState().load('en');
      await store.getState().startBossRound();
      store.getState().answerBossItem('nonsense', 0);

      const finishes = await Promise.allSettled([
        store.getState().finishBossRound(),
        store.getState().finishBossRound(),
      ]);

      expect(finishes.map((finish) => finish.status).sort()).toEqual([
        'fulfilled',
        'rejected',
      ]);
      expect(await storage.bossRounds.list()).toHaveLength(1);
    });

    it('refuses to finish when there is no round', async () => {
      const { store } = readyStore();
      await store.getState().load('en');

      await expect(store.getState().finishBossRound()).rejects.toThrow(
        'no boss round',
      );
    });

    it('drops the round when it is left, also while it is still loading', async () => {
      const { store } = readyStore();
      await store.getState().load('en');

      const starting = store.getState().startBossRound();
      store.getState().leaveBossRound();

      expect(await starting).toBe(false);
      expect(store.getState().bossSession).toBeUndefined();
    });

    it('saves a failed round after 3 wrong answers and keeps the counter', async () => {
      const { store, storage } = readyStore();
      await store.getState().load('en');
      await store.getState().startBossRound();
      for (let wrong = 0; wrong < 3; wrong += 1) {
        store.getState().answerBossItem('nonsense', wrong);
      }

      const { result, round } = await store.getState().finishBossRound();

      expect(result).toMatchObject({ passed: false, heartsLeft: 0 });
      expect(round.passed).toBe(false);
      expect(await storage.bossRounds.list()).toEqual([round]);
      expect(await store.getState().startBossRound()).toBe(true);
    });

    it('starts again from 0 lessons after a passed round', async () => {
      const { store } = readyStore();
      await store.getState().load('en');
      await store.getState().startBossRound();
      for (
        let item = currentBossItem(store.getState().bossSession!);
        item;
        item = currentBossItem(store.getState().bossSession!)
      ) {
        store
          .getState()
          .answerBossItem(
            item.answer,
            store.getState().bossSession!.answers.length,
          );
      }
      await store.getState().finishBossRound();

      expect(await store.getState().startBossRound()).toBe(false);
    });
  });
});
