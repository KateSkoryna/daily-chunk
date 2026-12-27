import {
  addWordsToLesson,
  defaultWordsPerLesson,
  answerBossItem as answerBossRoundItem,
  areAllSectionsFinished,
  bossResult,
  bossRoundLessons,
  repeatedRoundLessons,
  createBossRound,
  createBossSession,
  createInitialProfile,
  createReviewLog,
  createWordFromNormalised,
  currentLesson,
  finishedSections,
  isBossRoundReady,
  isNewWord,
  isUnfinished,
  lessonAccuracy,
  nextOpenedAt,
  nextOpenSection,
  progressAfterLesson,
  quizLanguage,
  scheduleAfterAnswer,
  sectionXp,
  startLesson as buildLesson,
  wordIdFor,
  wordIdsInUnfinishedLessons,
  wordsForLesson,
  type AiService,
  type AnswerExercise,
  type BossResult,
  type BossRound,
  type BossSession,
  type CrosswordPuzzle,
  type GapSentence,
  type Lesson,
  type LessonTaskType,
  type TaskResult,
  type TranslationCheckResponse,
  type TranslationPrompt,
  type Profile,
  type ReviewLog,
  type Storage,
  type StoryResponse,
  type Word,
} from '@daily-chunk/core';
import type { AppLanguage } from '@daily-chunk/i18n';
import { getTargetLanguagePack } from '@daily-chunk/languages';
import { createStore } from 'zustand/vanilla';

import { localDate } from '../lib/local-date';
import { seedBossRoundDetails } from './seed-boss-round-details';
import { seedFinishedLessons } from './seed-finished-lessons';

export type PluralInput = { typed: string; savedWordId: string };

export type SectionReward = {
  lessonId: string;
  lessonNumber: number;
  task: LessonTaskType;
  finishedCount: number;
  sectionXp: number;
  sectionsXp: number;
  nextTask: LessonTaskType | undefined;
  lessonEnd:
    | {
        lessonBonus: number;
        streakBonus: number;
        streakDays: number;
        accuracyPercent: number | undefined;
        reviewWords: Word[];
      }
    | undefined;
};

export type ProfileChanges = Partial<
  Pick<
    Profile,
    | 'name'
    | 'sex'
    | 'notificationsEnabled'
    | 'appLanguage'
    | 'languages'
    | 'level'
    | 'dailyGoal'
    | 'wordsPerLesson'
    | 'weakSkills'
    | 'digestTime'
    | 'digestSchedule'
    | 'wordOfTheMoment'
    | 'wordChecksPerDay'
    | 'onboardedAt'
  >
>;

type FinishedLesson = {
  lesson: Lesson;
  profile: Profile;
  words: Word[];
  reviewLogs: ReviewLog[];
};

export type AppState = {
  status: 'idle' | 'loading' | 'ready' | 'error';
  profile: Profile | undefined;
  words: Word[];
  lessons: Lesson[];
  reviewLogs: ReviewLog[];
  bossRounds: BossRound[];
  bossSession: BossSession | undefined;
  stories: Record<string, StoryResponse>;
  answerExercises: Record<string, AnswerExercise[]>;
  crosswords: Record<string, CrosswordPuzzle>;
  gapSentences: Record<string, GapSentence[]>;
  translationPrompts: Record<string, TranslationPrompt[]>;
  pluralInput: PluralInput | undefined;
  typedWordIds: string[];
  takenWordIds: string[];
  sectionReward: SectionReward | undefined;
  load: (appLanguage: AppLanguage) => Promise<void>;
  updateProfile: (changes: ProfileChanges) => Promise<void>;
  addTypedWords: (typedText: string) => Promise<number>;
  pauseLesson: () => Promise<void>;
  openLesson: (lessonId: string) => Promise<void>;
  resetLessonProgress: () => Promise<void>;
  addFinishedLessons: (count: number) => Promise<void>;
  seedOldBossRounds: () => Promise<void>;
  startLesson: () => Promise<Lesson>;
  finishSection: (
    task: LessonTaskType,
    result: TaskResult,
  ) => Promise<SectionReward | LessonTaskType>;
  leaveSectionReward: (onlyOf?: LessonTaskType) => void;
  answerReview: (wordId: string, wasCorrect: boolean) => Promise<void>;
  startBossRound: (
    repeatedRoundId?: string,
    blockLessonId?: string,
  ) => Promise<boolean>;
  answerBossItem: (given: string, itemIndex: number) => void;
  finishBossRound: () => Promise<{ result: BossResult; round: BossRound }>;
  leaveBossRound: () => void;
  loadStory: (lessonId: string) => Promise<void>;
  loadAnswerExercises: (lessonId: string) => Promise<void>;
  loadCrossword: (lessonId: string) => Promise<void>;
  loadGapSentences: (lessonId: string) => Promise<void>;
  loadTranslationPrompts: (lessonId: string) => Promise<void>;
  checkTranslation: (
    prompt: string,
    attempt: string,
  ) => Promise<TranslationCheckResponse>;
};

type AppStoreDependencies = {
  getStorage: () => Promise<Storage>;
  ai: AiService;
  now: () => Date;
};

export function createAppStore({ getStorage, ai, now }: AppStoreDependencies) {
  const pendingStories = new Map<string, Promise<void>>();
  const pendingAnswerExercises = new Map<string, Promise<void>>();
  const pendingCrosswords = new Map<string, Promise<void>>();
  const pendingGapSentences = new Map<string, Promise<void>>();
  const pendingTranslationPrompts = new Map<string, Promise<void>>();

  let bossRequest = 0;
  let bossSource: { lessonIds: string[]; isRepeat: boolean } | undefined;
  let finishedLesson: FinishedLesson | undefined;
  let pendingFinish: Promise<unknown> = Promise.resolve();

  return createStore<AppState>((set, get) => {
    const saveSection = async (
      lessonId: string | undefined,
      task: LessonTaskType,
      result: TaskResult,
    ) => {
      const { lessons, profile, words } = get();
      const openLesson = lessons.find(
        (lesson) => lesson.id === lessonId && isUnfinished(lesson),
      );
      if (!openLesson || !profile) throw new Error('There is no open lesson');
      const gainedXp = openLesson.taskResults[task] ? 0 : sectionXp;
      const lesson: Lesson = {
        ...openLesson,
        taskResults: { ...openLesson.taskResults, [task]: result },
        xpEarned: openLesson.xpEarned + gainedXp,
      };
      const storage = await getStorage();
      const reward: SectionReward = {
        lessonId: lesson.id,
        lessonNumber: lesson.number,
        task,
        finishedCount: finishedSections(lesson).length,
        sectionXp: gainedXp,
        sectionsXp: lesson.xpEarned,
        nextTask: nextOpenSection(lesson, task),
        lessonEnd: undefined,
      };

      if (areAllSectionsFinished(lesson)) {
        const finishedAt = now();
        const { xpEarned, lessonBonus, streakBonus, ...progress } =
          progressAfterLesson(profile, lesson.xpEarned, localDate(finishedAt));
        const timestamp = finishedAt.toISOString();
        const newWords = words.filter(
          (word) => lesson.wordIds.includes(word.id) && isNewWord(word),
        );
        const learnedWords = newWords.map((word) => ({
          ...word,
          ...scheduleAfterAnswer(word.reviewStage, true, finishedAt),
          updatedAt: timestamp,
        }));
        const finished: FinishedLesson = {
          lesson: { ...lesson, xpEarned, completedAt: timestamp },
          profile: { ...profile, ...progress, updatedAt: timestamp },
          words: learnedWords,
          reviewLogs: newWords.map((word) =>
            createReviewLog(word, true, 'lesson', finishedAt),
          ),
        };
        await storage.words.saveMany(finished.words);
        await storage.reviewLogs.saveMany(finished.reviewLogs);
        await storage.lessons.save(finished.lesson);
        await storage.profile.save(finished.profile);
        finishedLesson = finished;
        reward.lessonEnd = {
          lessonBonus,
          streakBonus,
          streakDays: progress.currentStreak,
          accuracyPercent: lessonAccuracy(lesson),
          reviewWords: learnedWords,
        };
      } else {
        await storage.lessons.save(lesson);
      }

      const isRepeat = gainedXp === 0 && !reward.lessonEnd;
      set((state) => ({
        lessons: state.lessons.map((saved) =>
          saved.id === lesson.id ? lesson : saved,
        ),
        sectionReward: isRepeat ? undefined : reward,
      }));
      return isRepeat && reward.nextTask ? reward.nextTask : reward;
    };

    const settleFinishedSections = async () => {
      let settled: Promise<unknown>;
      do {
        settled = pendingFinish;
        await settled.catch(() => undefined);
      } while (settled !== pendingFinish);
      if (finishedLesson) get().leaveSectionReward();
    };

    const growingLesson = () => {
      const lesson = currentLesson(get().lessons);
      const isUntouched =
        lesson !== undefined &&
        finishedSections(lesson).length === 0 &&
        lesson.wordIds.every((wordId) => get().typedWordIds.includes(wordId));
      return isUntouched ? lesson : undefined;
    };

    return {
      status: 'idle',
      profile: undefined,
      words: [],
      lessons: [],
      reviewLogs: [],
      bossRounds: [],
      bossSession: undefined,
      stories: {},
      answerExercises: {},
      crosswords: {},
      gapSentences: {},
      translationPrompts: {},
      pluralInput: undefined,
      typedWordIds: [],
      takenWordIds: [],
      sectionReward: undefined,

      load: async (appLanguage) => {
        if (get().status !== 'idle') return;
        set({ status: 'loading' });
        try {
          const storage = await getStorage();
          const savedProfile = await storage.profile.get();
          const profile =
            savedProfile ??
            createInitialProfile(
              { targetLanguage: 'de', nativeLanguage: appLanguage },
              appLanguage,
              now(),
            );
          if (!savedProfile) await storage.profile.save(profile);
          set({
            status: 'ready',
            profile,
            words: await storage.words.list(),
            lessons: await storage.lessons.list(),
            reviewLogs: await storage.reviewLogs.list(),
            bossRounds: await storage.bossRounds.list(),
          });
        } catch {
          set({ status: 'error' });
        }
      },

      updateProfile: async (changes) => {
        await settleFinishedSections();
        const { profile } = get();
        if (!profile) return;
        const updated = {
          ...profile,
          ...changes,
          updatedAt: now().toISOString(),
        };
        set({ profile: updated });
        const storage = await getStorage();
        await storage.profile.save(updated);
      },

      addTypedWords: async (typedText) => {
        const { profile } = get();
        if (!profile) return 0;
        const { languages } = profile;
        const { words: normalisedWords } = await ai.normaliseWords({
          languages,
          typedText,
        });
        if (normalisedWords.length === 0) {
          set({ takenWordIds: [], pluralInput: undefined });
          return 0;
        }
        await settleFinishedSections();
        const recognisedIds = new Set(
          normalisedWords.map((normalisedWord) =>
            wordIdFor(languages.targetLanguage, normalisedWord.lemma),
          ),
        );
        const growing = growingLesson();
        const lessonWordIds = wordIdsInUnfinishedLessons(get().lessons);
        const takenWordIds = wordIdsInUnfinishedLessons(
          get().lessons.filter((lesson) => lesson.id !== growing?.id),
        );
        const typedWordIds = new Set(
          [...recognisedIds].filter((wordId) => !takenWordIds.has(wordId)),
        );
        const knownIds = new Set(get().words.map((word) => word.id));
        const createdWords = new Map(
          normalisedWords.map((normalisedWord) => {
            const word = createWordFromNormalised(
              normalisedWord,
              languages.targetLanguage,
              now(),
            );
            return [word.id, word] as const;
          }),
        );
        const newWords = [...createdWords.values()].filter(
          (word) => !knownIds.has(word.id),
        );
        const staleWords = get().words.filter(
          (word) =>
            isNewWord(word) &&
            !lessonWordIds.has(word.id) &&
            !typedWordIds.has(word.id) &&
            !get().typedWordIds.includes(word.id),
        );
        const storage = await getStorage();
        for (const staleWord of staleWords) {
          await storage.words.remove(staleWord.id);
        }
        await storage.words.saveMany(newWords);
        const pluralWord = normalisedWords.find(
          (normalisedWord) => normalisedWord.wasPluralised,
        );
        set((state) => {
          const savedIds = new Set(state.words.map((word) => word.id));
          return {
            words: [
              ...state.words.filter((word) => !staleWords.includes(word)),
              ...newWords.filter((word) => !savedIds.has(word.id)),
            ],
            typedWordIds: [
              ...new Set([
                ...state.typedWordIds.filter(
                  (wordId) => !takenWordIds.has(wordId),
                ),
                ...typedWordIds,
              ]),
            ],
            takenWordIds: [...recognisedIds].filter((wordId) =>
              takenWordIds.has(wordId),
            ),
            pluralInput: pluralWord && {
              typed: pluralWord.typedText,
              savedWordId: wordIdFor(
                languages.targetLanguage,
                pluralWord.lemma,
              ),
            },
          };
        });
        return get().words.filter(
          (word) => typedWordIds.has(word.id) && isNewWord(word),
        ).length;
      },

      pauseLesson: async () => {
        await settleFinishedSections();
        set({
          sectionReward: undefined,
          typedWordIds: [],
          takenWordIds: [],
          pluralInput: undefined,
        });
      },

      answerReview: async (wordId, wasCorrect) => {
        const word = get().words.find((saved) => saved.id === wordId);
        if (!word) return;
        const answeredAt = now();
        const answeredWord: Word = {
          ...word,
          ...scheduleAfterAnswer(word.reviewStage, wasCorrect, answeredAt),
          updatedAt: answeredAt.toISOString(),
        };
        const log = createReviewLog(word, wasCorrect, 'review', answeredAt);
        const storage = await getStorage();
        await storage.words.saveMany([answeredWord]);
        await storage.reviewLogs.saveMany([log]);
        set((state) => ({
          words: state.words.map((saved) =>
            saved.id === wordId ? answeredWord : saved,
          ),
          reviewLogs: [...state.reviewLogs, log],
        }));
      },

      startBossRound: async (repeatedRoundId, blockLessonId) => {
        bossRequest += 1;
        const request = bossRequest;
        set({ bossSession: undefined });
        const { profile, lessons, bossRounds, words } = get();
        const repeatedRound = bossRounds.find(
          (round) => round.id === repeatedRoundId,
        );
        if (
          !profile ||
          (repeatedRound === undefined &&
            !isBossRoundReady(lessons, bossRounds))
        ) {
          return false;
        }
        const roundLessons = repeatedRound
          ? repeatedRoundLessons(lessons, repeatedRound)
          : bossRoundLessons(lessons, bossRounds, blockLessonId);
        const roundWordIds = new Set(
          roundLessons.flatMap((lesson) => lesson.wordIds),
        );
        const roundWords = words.filter((word) => roundWordIds.has(word.id));
        const { sentences } = await ai.generateBossSentences({
          languages: profile.languages,
          words: roundWords,
        });
        if (request !== bossRequest) return false;
        const bossSession = createBossSession(roundWords, sentences, {
          nativeLanguage: profile.languages.nativeLanguage,
          pack: getTargetLanguagePack(profile.languages.targetLanguage),
          seed: now().toISOString(),
        });
        bossSource = {
          lessonIds: roundLessons.map((lesson) => lesson.id),
          isRepeat: repeatedRound !== undefined,
        };
        set({ bossSession });
        return true;
      },

      answerBossItem: (given, itemIndex) => {
        set((state) =>
          state.bossSession && state.bossSession.answers.length === itemIndex
            ? { bossSession: answerBossRoundItem(state.bossSession, given) }
            : {},
        );
      },

      finishBossRound: async () => {
        const { bossSession, words } = get();
        if (!bossSession || !bossSource)
          throw new Error('There is no boss round to finish');
        set({ bossSession: undefined });
        const finishedAt = now();
        const result = bossResult(bossSession);
        const round = createBossRound(
          result,
          bossSource.lessonIds,
          finishedAt,
          bossSession.items.length,
          bossSource.isRepeat,
        );
        const answeredWords: Word[] = [];
        const logs: ReviewLog[] = [];
        for (const { wordId, wasCorrect } of result.words) {
          const word = words.find((saved) => saved.id === wordId);
          if (!word) continue;
          answeredWords.push({
            ...word,
            ...scheduleAfterAnswer(word.reviewStage, wasCorrect, finishedAt),
            updatedAt: finishedAt.toISOString(),
          });
          logs.push(createReviewLog(word, wasCorrect, 'boss', finishedAt));
        }
        const storage = await getStorage();
        await storage.words.saveMany(answeredWords);
        await storage.reviewLogs.saveMany(logs);
        await storage.bossRounds.save(round);
        set((state) => ({
          words: state.words.map(
            (saved) =>
              answeredWords.find((answered) => answered.id === saved.id) ??
              saved,
          ),
          reviewLogs: [...state.reviewLogs, ...logs],
          bossRounds: [...state.bossRounds, round],
        }));
        return { result, round };
      },

      leaveBossRound: () => {
        bossRequest += 1;
        bossSource = undefined;
        set({ bossSession: undefined });
      },

      resetLessonProgress: async () => {
        await get().pauseLesson();
        const request = pendingFinish
          .catch(() => undefined)
          .then(async () => {
            if (finishedLesson) get().leaveSectionReward();
            const storage = await getStorage();
            const lessons = get().lessons.map((lesson) => ({
              ...lesson,
              taskResults: {},
              xpEarned: 0,
              completedAt: null,
            }));
            for (const lesson of lessons) await storage.lessons.save(lesson);
            set({ lessons });
          });
        pendingFinish = request;
        return request;
      },

      addFinishedLessons: async (count) => {
        if (get().status !== 'ready') {
          throw new Error('The lessons are not loaded yet');
        }
        await get().pauseLesson();
        const request = pendingFinish
          .catch(() => undefined)
          .then(async () => {
            const { lessons, words } = get();
            const added = seedFinishedLessons(lessons, words, count, now());
            const storage = await getStorage();
            for (const lesson of added) await storage.lessons.save(lesson);
            set((state) => ({ lessons: [...state.lessons, ...added] }));
          });
        pendingFinish = request;
        return request;
      },

      seedOldBossRounds: async () => {
        if (get().status !== 'ready') {
          throw new Error('The rounds are not loaded yet');
        }
        const storage = await getStorage();
        const seeded = get().bossRounds.map(seedBossRoundDetails);
        for (const round of seeded) await storage.bossRounds.save(round);
        set({ bossRounds: seeded });
      },

      openLesson: async (lessonId) => {
        await get().pauseLesson();
        const request = pendingFinish
          .catch(() => undefined)
          .then(async () => {
            if (finishedLesson) get().leaveSectionReward();
            const { lessons } = get();
            const lesson = lessons.find(({ id }) => id === lessonId);
            if (!lesson || !isUnfinished(lesson)) {
              throw new Error('There is no such unfinished lesson');
            }
            const opened: Lesson = {
              ...lesson,
              lastOpenedAt: nextOpenedAt(lessons, now()),
            };
            const storage = await getStorage();
            await storage.lessons.save(opened);
            set((state) => ({
              lessons: state.lessons.map((saved) =>
                saved.id === lessonId ? opened : saved,
              ),
            }));
          });
        pendingFinish = request;
        return request;
      },

      startLesson: async () => {
        const { words, lessons, typedWordIds, profile } = get();
        const maxWords = profile?.wordsPerLesson ?? defaultWordsPerLesson;
        const lessonWords = wordsForLesson(words, lessons, typedWordIds);
        const growing = growingLesson();
        const lesson = growing
          ? addWordsToLesson(growing, lessonWords, maxWords)
          : buildLesson(lessons, lessonWords, now(), maxWords);
        if (lesson.wordIds.length === 0) {
          throw new Error('A lesson needs at least one word');
        }
        const storage = await getStorage();
        await storage.lessons.save(lesson);
        set((state) => ({
          lessons: [
            ...state.lessons.filter((saved) => saved.id !== lesson.id),
            lesson,
          ],
          typedWordIds: [
            ...new Set([...state.typedWordIds, ...lesson.wordIds]),
          ],
        }));
        return lesson;
      },

      finishSection: (task, result) => {
        const lessonId = currentLesson(get().lessons)?.id;
        const request = pendingFinish
          .catch(() => undefined)
          .then(() => {
            const shown = get().sectionReward;
            return shown &&
              shown.lessonId === lessonId &&
              (shown.task === task || finishedLesson)
              ? shown
              : saveSection(lessonId, task, result);
          });
        pendingFinish = request;
        return request;
      },

      leaveSectionReward: (onlyOf) => {
        if (onlyOf && get().sectionReward?.task !== onlyOf) return;
        const finished = finishedLesson;
        finishedLesson = undefined;
        if (!finished) {
          set({ sectionReward: undefined });
          return;
        }
        set((state) => ({
          sectionReward: undefined,
          profile: finished.profile,
          lessons: state.lessons.map((lesson) =>
            lesson.id === finished.lesson.id ? finished.lesson : lesson,
          ),
          words: state.words.map(
            (word) =>
              finished.words.find((learned) => learned.id === word.id) ?? word,
          ),
          reviewLogs: [...state.reviewLogs, ...finished.reviewLogs],
          typedWordIds: [],
          takenWordIds: [],
          pluralInput: undefined,
        }));
      },

      loadStory: (lessonId) => {
        const { profile, lessons, words, stories } = get();
        const lesson = lessons.find((candidate) => candidate.id === lessonId);
        if (!profile || !lesson || stories[lessonId]) return Promise.resolve();
        const pendingStory = pendingStories.get(lessonId);
        if (pendingStory) return pendingStory;
        const lessonWords = lesson.wordIds.flatMap((wordId) =>
          words.filter((word) => word.id === wordId),
        );
        const request = ai
          .generateStory({
            languages: profile.languages,
            words: lessonWords,
            level: profile.level,
            quizLanguage: quizLanguage(profile.level),
          })
          .then((story) => {
            const isLessonOpen = get().lessons.some(
              (candidate) => candidate.id === lessonId,
            );
            if (isLessonOpen) {
              set((state) => ({
                stories: { ...state.stories, [lessonId]: story },
              }));
            }
          })
          .finally(() => pendingStories.delete(lessonId));
        pendingStories.set(lessonId, request);
        return request;
      },

      loadAnswerExercises: (lessonId) => {
        const { profile, lessons, words, answerExercises } = get();
        const lesson = lessons.find((candidate) => candidate.id === lessonId);
        if (!profile || !lesson || answerExercises[lessonId]) {
          return Promise.resolve();
        }
        const pendingExercises = pendingAnswerExercises.get(lessonId);
        if (pendingExercises) return pendingExercises;
        const lessonWords = lesson.wordIds.flatMap((wordId) =>
          words.filter((word) => word.id === wordId),
        );
        const request = ai
          .generateAnswerExercises({
            languages: profile.languages,
            words: lessonWords,
            level: profile.level,
          })
          .then(({ exercises }) => {
            const isLessonOpen = get().lessons.some(
              (candidate) => candidate.id === lessonId,
            );
            if (isLessonOpen) {
              set((state) => ({
                answerExercises: {
                  ...state.answerExercises,
                  [lessonId]: exercises,
                },
              }));
            }
          })
          .finally(() => pendingAnswerExercises.delete(lessonId));
        pendingAnswerExercises.set(lessonId, request);
        return request;
      },

      loadCrossword: (lessonId) => {
        const { profile, lessons, words, crosswords } = get();
        const lesson = lessons.find((candidate) => candidate.id === lessonId);
        if (!profile || !lesson || crosswords[lessonId]) {
          return Promise.resolve();
        }
        const pendingCrossword = pendingCrosswords.get(lessonId);
        if (pendingCrossword) return pendingCrossword;
        const lessonWords = lesson.wordIds.flatMap((wordId) =>
          words.filter((word) => word.id === wordId),
        );
        const request = ai
          .generateCrossword({
            languages: profile.languages,
            words: lessonWords,
            level: profile.level,
          })
          .then(({ puzzle }) => {
            const isLessonOpen = get().lessons.some(
              (candidate) => candidate.id === lessonId,
            );
            if (isLessonOpen) {
              set((state) => ({
                crosswords: { ...state.crosswords, [lessonId]: puzzle },
              }));
            }
          })
          .finally(() => pendingCrosswords.delete(lessonId));
        pendingCrosswords.set(lessonId, request);
        return request;
      },

      loadGapSentences: (lessonId) => {
        const { profile, lessons, words, gapSentences } = get();
        const lesson = lessons.find((candidate) => candidate.id === lessonId);
        if (!profile || !lesson || gapSentences[lessonId]) {
          return Promise.resolve();
        }
        const pendingSentences = pendingGapSentences.get(lessonId);
        if (pendingSentences) return pendingSentences;
        const lessonWords = lesson.wordIds.flatMap((wordId) =>
          words.filter((word) => word.id === wordId),
        );
        const request = ai
          .generateGapSentences({
            languages: profile.languages,
            words: lessonWords,
          })
          .then(({ sentences }) => {
            const isLessonOpen = get().lessons.some(
              (candidate) => candidate.id === lessonId,
            );
            if (isLessonOpen) {
              set((state) => ({
                gapSentences: { ...state.gapSentences, [lessonId]: sentences },
              }));
            }
          })
          .finally(() => pendingGapSentences.delete(lessonId));
        pendingGapSentences.set(lessonId, request);
        return request;
      },

      loadTranslationPrompts: (lessonId) => {
        const { profile, lessons, words, translationPrompts } = get();
        const lesson = lessons.find((candidate) => candidate.id === lessonId);
        if (!profile || !lesson || translationPrompts[lessonId]) {
          return Promise.resolve();
        }
        const pendingPrompts = pendingTranslationPrompts.get(lessonId);
        if (pendingPrompts) return pendingPrompts;
        const lessonWords = lesson.wordIds.flatMap((wordId) =>
          words.filter((word) => word.id === wordId),
        );
        const request = ai
          .generateTranslationPrompts({
            languages: profile.languages,
            words: lessonWords,
          })
          .then(({ prompts }) => {
            const isLessonOpen = get().lessons.some(
              (candidate) => candidate.id === lessonId,
            );
            if (isLessonOpen) {
              set((state) => ({
                translationPrompts: {
                  ...state.translationPrompts,
                  [lessonId]: prompts,
                },
              }));
            }
          })
          .finally(() => pendingTranslationPrompts.delete(lessonId));
        pendingTranslationPrompts.set(lessonId, request);
        return request;
      },

      checkTranslation: async (prompt, attempt) => {
        const { profile } = get();
        if (!profile) throw new Error('The profile is not loaded');
        return ai.checkTranslation({
          languages: profile.languages,
          prompt,
          attempt,
        });
      },
    };
  });
}
