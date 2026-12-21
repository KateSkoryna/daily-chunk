import type { AppLanguage } from '@daily-chunk/i18n';

import type { LanguagePair } from './language-pair';
import type { Level } from './level';

export const dailyGoals = [3, 5, 10, 15] as const;
export type DailyGoal = (typeof dailyGoals)[number];
export const defaultDailyGoal: DailyGoal = 5;

export const skills = ['speaking', 'writing', 'listening', 'reading'] as const;
export type Skill = (typeof skills)[number];

export const defaultDigestTime = '08:30';

export type Profile = {
  id: string;
  languages: LanguagePair;
  appLanguage: AppLanguage;
  level: Level;
  dailyGoal: DailyGoal;
  weakSkills: Skill[];
  digestTime: string;
  wordOfTheMoment: boolean;
  onboardedAt: string | null;
  currentStreak: number;
  longestStreak: number;
  lastStudyDate: string | null;
  createdAt: string;
  updatedAt: string;
};
