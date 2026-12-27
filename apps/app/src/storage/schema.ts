import type {
  DailyGoal,
  DigestSchedule,
  LanguagePair,
  Level,
  LessonTaskType,
  TaskResult,
  PartOfSpeech,
  ReviewSource,
  ReviewStage,
  Skill,
  Translations,
  Sex,
  WordChecksPerDay,
  WordsPerLesson,
} from '@daily-chunk/core';
import type { AppLanguage } from '@daily-chunk/i18n';
import type { GenderRole } from '@daily-chunk/languages';
import { integer, sqliteTable, text } from 'drizzle-orm/sqlite-core';

export const profileTable = sqliteTable('profile', {
  id: text('id').primaryKey(),
  targetLanguage: text('target_language')
    .$type<LanguagePair['targetLanguage']>()
    .notNull(),
  nativeLanguage: text('native_language')
    .$type<LanguagePair['nativeLanguage']>()
    .notNull(),
  appLanguage: text('app_language').$type<AppLanguage>().notNull(),
  level: text('level').$type<Level>().notNull().default('B2'),
  currentStreak: integer('current_streak').notNull(),
  longestStreak: integer('longest_streak').notNull(),
  lastStudyDate: text('last_study_date'),
  createdAt: text('created_at').notNull(),
  updatedAt: text('updated_at').notNull(),
  dailyGoal: integer('daily_goal').$type<DailyGoal>().notNull().default(5),
  name: text('name').notNull().default(''),
  sex: text('sex').$type<Sex>().notNull().default('unspecified'),
  notificationsEnabled: integer('notifications_enabled', { mode: 'boolean' })
    .notNull()
    .default(true),
  wordsPerLesson: integer('words_per_lesson')
    .$type<WordsPerLesson>()
    .notNull()
    .default(6),
  weakSkills: text('weak_skills', { mode: 'json' })
    .$type<Skill[]>()
    .notNull()
    .default([]),
  digestTime: text('digest_time').notNull().default('08:30'),
  digestSchedule: text('digest_schedule')
    .$type<DigestSchedule>()
    .notNull()
    .default('daily'),
  wordOfTheMoment: integer('word_of_the_moment', { mode: 'boolean' })
    .notNull()
    .default(true),
  wordChecksPerDay: integer('word_checks_per_day')
    .$type<WordChecksPerDay>()
    .notNull()
    .default(3),
  onboardedAt: text('onboarded_at'),
});

export const wordTable = sqliteTable('word', {
  id: text('id').primaryKey(),
  targetLanguage: text('target_language')
    .$type<LanguagePair['targetLanguage']>()
    .notNull(),
  lemma: text('lemma').notNull(),
  partOfSpeech: text('part_of_speech').$type<PartOfSpeech>().notNull(),
  gender: text('gender').$type<GenderRole>(),
  forms: text('forms'),
  sentence: text('sentence').notNull(),
  sentenceTranslations: text('sentence_translations', { mode: 'json' })
    .$type<Translations>()
    .notNull(),
  sourceUrl: text('source_url'),
  tip: text('tip', { mode: 'json' }).$type<Translations>(),
  translations: text('translations', { mode: 'json' })
    .$type<Translations>()
    .notNull(),
  reviewStage: integer('review_stage').$type<ReviewStage>().notNull(),
  nextReviewAt: text('next_review_at'),
  learnedAt: text('learned_at'),
  createdAt: text('created_at').notNull(),
  updatedAt: text('updated_at').notNull(),
});

export const lessonTable = sqliteTable('lesson', {
  id: text('id').primaryKey(),
  number: integer('number').notNull(),
  wordIds: text('word_ids', { mode: 'json' }).$type<string[]>().notNull(),
  taskResults: text('task_results', { mode: 'json' })
    .$type<Partial<Record<LessonTaskType, TaskResult>>>()
    .notNull(),
  xpEarned: integer('xp_earned').notNull(),
  startedAt: text('started_at'),
  lastOpenedAt: text('last_opened_at'),
  completedAt: text('completed_at'),
});

export const reviewLogTable = sqliteTable('review_log', {
  id: text('id').primaryKey(),
  wordId: text('word_id').notNull(),
  source: text('source').$type<ReviewSource>().notNull(),
  wasCorrect: integer('was_correct', { mode: 'boolean' }).notNull(),
  stageBefore: integer('stage_before').$type<ReviewStage>().notNull(),
  stageAfter: integer('stage_after').$type<ReviewStage>().notNull(),
  reviewedAt: text('reviewed_at').notNull(),
});

export const bossRoundTable = sqliteTable('boss_round', {
  id: text('id').primaryKey(),
  lessonIds: text('lesson_ids', { mode: 'json' }).$type<string[]>().notNull(),
  passed: integer('passed', { mode: 'boolean' }).notNull(),
  xpEarned: integer('xp_earned').notNull(),
  finishedAt: text('finished_at').notNull(),
  correctCount: integer('correct_count'),
  mistakes: integer('mistakes'),
  total: integer('total'),
});
