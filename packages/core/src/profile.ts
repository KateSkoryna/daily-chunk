import type { AppLanguage } from '@daily-chunk/i18n';

import type { LanguagePair } from './language-pair';
import type { Level } from './level';

export const dailyGoals = [3, 5, 10, 15] as const;
export type DailyGoal = (typeof dailyGoals)[number];
export const defaultDailyGoal: DailyGoal = 5;

export const skills = ['speaking', 'writing', 'listening', 'reading'] as const;
export type Skill = (typeof skills)[number];

export const defaultDigestTime = '08:30';

export const wordChecksPerDayOptions = [1, 2, 3] as const;
export type WordChecksPerDay = (typeof wordChecksPerDayOptions)[number];
export const defaultWordChecksPerDay: WordChecksPerDay = 3;

export const wordsPerLessonOptions = [4, 6, 8, 10] as const;
export type WordsPerLesson = (typeof wordsPerLessonOptions)[number];
export const defaultWordsPerLesson: WordsPerLesson = 6;

export const sexes = ['female', 'male', 'diverse'] as const;
export type Sex = (typeof sexes)[number] | 'unspecified';
export const defaultSex: Sex = 'unspecified';

export const digestSchedules = ['daily', 'weekdays'] as const;
export type DigestSchedule = (typeof digestSchedules)[number];
export const defaultDigestSchedule: DigestSchedule = 'daily';

export type Profile = {
  id: string;
  languages: LanguagePair;
  name: string;
  sex: Sex;
  appLanguage: AppLanguage;
  level: Level;
  dailyGoal: DailyGoal;
  wordsPerLesson: WordsPerLesson;
  weakSkills: Skill[];
  digestTime: string;
  digestSchedule: DigestSchedule;
  notificationsEnabled: boolean;
  wordOfTheMoment: boolean;
  wordChecksPerDay: WordChecksPerDay;
  onboardedAt: string | null;
  currentStreak: number;
  longestStreak: number;
  lastStudyDate: string | null;
  createdAt: string;
  updatedAt: string;
};
