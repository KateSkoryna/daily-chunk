import {
  areAllSectionsFinished,
  createInitialProfile,
  createWordFromNormalised,
  finishedSections,
  isNewWord,
  nextOpenSection,
  progressAfterLesson,
  quizLanguage,
  scheduleAfterAnswer,
  sectionXp,
  startLesson as buildLesson,
  wordIdFor,
  type AiService,
  type AnswerExercise,
  type CrosswordPuzzle,
  type GapSentence,
  type Lesson,
  type LessonTaskType,
  type TaskResult,
  type TranslationCheckResponse,
  type TranslationPrompt,
  type Profile,
  type Storage,
  type StoryResponse,
  type Word,
} from '@daily-chunk/core';
import type { AppLanguage } from '@daily-chunk/i18n';
import { createStore } from 'zustand/vanilla';

export type PluralInput = { typed: string; savedWordId: string };

export type SectionReward = {
  lessonNumber: number;
  task: LessonTaskType;
  finishedCount: number;
  sectionXp: number;
  sectionsXp: number;
  nextTask: LessonTaskType | undefined;
  lessonEnd:
    | { lessonBonus: number; streakBonus: number; streakDays: number }
    | undefined;
};

type FinishedLesson = { lesson: Lesson; profile: Profile; words: Word[] };

function localDate(date: Date): string {
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${month}-${day}`;
}

export type AppState = {
  status: 'idle' | 'loading' | 'ready' | 'error';
  profile: Profile | undefined;
  words: Word[];
  lessons: Lesson[];
  stories: Record<string, StoryResponse>;
  answerExercises: Record<string, AnswerExercise[]>;
  crosswords: Record<string, CrosswordPuzzle>;
  gapSentences: Record<string, GapSentence[]>;
  translationPrompts: Record<string, TranslationPrompt[]>;
  pluralInput: PluralInput | undefined;
  typedWordIds: string[];
  sectionReward: SectionReward | undefined;
  load: (appLanguage: AppLanguage) => Promise<void>;
  addTypedWords: (typedText: string) => Promise<number>;
  abandonLesson: () => Promise<void>;
  startLesson: () => Promise<Lesson>;
  finishSection: (
    task: LessonTaskType,
    result: TaskResult,
  ) => Promise<SectionReward | LessonTaskType>;
  leaveSectionReward: (onlyOf?: LessonTaskType) => void;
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

  let finishedLesson: FinishedLesson | undefined;
  let isAbandoning = false;
  let pendingFinish: Promise<unknown> = Promise.resolve();

  return createStore<AppState>((set, get) => {
    const saveSection: AppState['finishSection'] = async (task, result) => {
      const { lessons, profile, words } = get();
      const openLesson = lessons.find((lesson) => lesson.completedAt === null);
      if (!openLesson || !profile) throw new Error('There is no open lesson');
      const gainedXp = openLesson.taskResults[task] ? 0 : sectionXp;
      const lesson: Lesson = {
        ...openLesson,
        taskResults: { ...openLesson.taskResults, [task]: result },
        xpEarned: openLesson.xpEarned + gainedXp,
      };
      const storage = await getStorage();
      const reward: SectionReward = {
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
        const learnedWords = words
          .filter((word) => lesson.wordIds.includes(word.id) && isNewWord(word))
          .map((word) => ({
            ...word,
            ...scheduleAfterAnswer(word.reviewStage, true, finishedAt),
            updatedAt: timestamp,
          }));
        const finished: FinishedLesson = {
          lesson: { ...lesson, xpEarned, completedAt: timestamp },
          profile: { ...profile, ...progress, updatedAt: timestamp },
          words: learnedWords,
        };
        await storage.words.saveMany(finished.words);
        await storage.lessons.save(finished.lesson);
        await storage.profile.save(finished.profile);
        finishedLesson = finished;
        reward.lessonEnd = {
          lessonBonus,
          streakBonus,
          streakDays: progress.currentStreak,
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

    const closeOpenLesson = async () => {
      const openLesson = get().lessons.find(
        (lesson) => lesson.completedAt === null,
      );
      const storage = await getStorage();
      const { profile } = get();
      if (openLesson && profile && openLesson.xpEarned > 0) {
        const rewarded: Profile = {
          ...profile,
          xp: profile.xp + openLesson.xpEarned,
          updatedAt: now().toISOString(),
        };
        await storage.profile.save(rewarded);
        set((state) => ({
          profile: rewarded,
          lessons: state.lessons.map((lesson) =>
            lesson.id === openLesson.id ? { ...lesson, xpEarned: 0 } : lesson,
          ),
        }));
      }
      if (openLesson) await storage.lessons.remove(openLesson.id);
      set((state) => ({
        lessons: state.lessons.filter((lesson) => lesson.id !== openLesson?.id),
        stories: {},
        answerExercises: {},
        crosswords: {},
        gapSentences: {},
        translationPrompts: {},
        sectionReward: undefined,
      }));
    };

    const closeLeftoverLesson = async () => {
      await pendingFinish.catch(() => undefined);
      if (finishedLesson) get().leaveSectionReward();
      const openLesson = get().lessons.find(
        (lesson) => lesson.completedAt === null,
      );
      if (!openLesson) return;
      const isFromThisSession = openLesson.wordIds.every((wordId) =>
        get().typedWordIds.includes(wordId),
      );
      if (!isFromThisSession || finishedSections(openLesson).length > 0) {
        await closeOpenLesson();
      }
    };

    return {
      status: 'idle',
      profile: undefined,
      words: [],
      lessons: [],
      stories: {},
      answerExercises: {},
      crosswords: {},
      gapSentences: {},
      translationPrompts: {},
      pluralInput: undefined,
      typedWordIds: [],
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
          });
        } catch {
          set({ status: 'error' });
        }
      },

      addTypedWords: async (typedText) => {
        const { profile } = get();
        if (!profile) return 0;
        const { languages } = profile;
        const { words: normalisedWords } = await ai.normaliseWords({
          languages,
          typedText,
        });
        if (normalisedWords.length > 0) await closeLeftoverLesson();
        const typedWordIds = new Set(
          normalisedWords.map((normalisedWord) =>
            wordIdFor(languages.targetLanguage, normalisedWord.lemma),
          ),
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
              ...new Set([...state.typedWordIds, ...typedWordIds]),
            ],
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

      abandonLesson: async () => {
        if (isAbandoning) return;
        isAbandoning = true;
        try {
          await pendingFinish.catch(() => undefined);
          if (finishedLesson) {
            get().leaveSectionReward();
            return;
          }
          const newWords = get().words.filter(isNewWord);
          await closeOpenLesson();
          set((state) => ({
            words: state.words.filter((word) => !isNewWord(word)),
            typedWordIds: [],
            pluralInput: undefined,
          }));
          const storage = await getStorage();
          await Promise.allSettled(
            newWords.map((word) => storage.words.remove(word.id)),
          );
        } finally {
          isAbandoning = false;
        }
      },

      startLesson: async () => {
        const { words, lessons } = get();
        const { typedWordIds } = get();
        const lessonWords = words.filter(
          (word) =>
            isNewWord(word) &&
            (typedWordIds.length === 0 || typedWordIds.includes(word.id)),
        );
        const lesson = buildLesson(lessons, lessonWords, now());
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
        }));
        return lesson;
      },

      finishSection: (task, result) => {
        if (isAbandoning) {
          return Promise.reject(new Error('The lesson is being left'));
        }
        const request = pendingFinish
          .catch(() => undefined)
          .then(() => {
            const shown = get().sectionReward;
            return shown && (shown.task === task || finishedLesson)
              ? shown
              : saveSection(task, result);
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
          typedWordIds: [],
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
