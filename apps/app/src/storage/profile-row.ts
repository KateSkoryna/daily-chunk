import type { Profile } from '@daily-chunk/core';

import type { profileTable } from './schema';

type ProfileRow = typeof profileTable.$inferSelect;

export function toProfileRow(profile: Profile): ProfileRow {
  return {
    id: profile.id,
    targetLanguage: profile.languages.targetLanguage,
    nativeLanguage: profile.languages.nativeLanguage,
    appLanguage: profile.appLanguage,
    level: profile.level,
    dailyGoal: profile.dailyGoal,
    weakSkills: profile.weakSkills,
    digestTime: profile.digestTime,
    wordOfTheMoment: profile.wordOfTheMoment,
    onboardedAt: profile.onboardedAt,
    currentStreak: profile.currentStreak,
    longestStreak: profile.longestStreak,
    lastStudyDate: profile.lastStudyDate,
    createdAt: profile.createdAt,
    updatedAt: profile.updatedAt,
  };
}

export function toProfile(row: ProfileRow): Profile {
  return {
    id: row.id,
    languages: {
      targetLanguage: row.targetLanguage,
      nativeLanguage: row.nativeLanguage,
    },
    appLanguage: row.appLanguage,
    level: row.level,
    dailyGoal: row.dailyGoal,
    weakSkills: row.weakSkills,
    digestTime: row.digestTime,
    wordOfTheMoment: row.wordOfTheMoment,
    onboardedAt: row.onboardedAt,
    currentStreak: row.currentStreak,
    longestStreak: row.longestStreak,
    lastStudyDate: row.lastStudyDate,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  };
}
