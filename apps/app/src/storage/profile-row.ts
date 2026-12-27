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
    wordsPerLesson: profile.wordsPerLesson,
    name: profile.name,
    sex: profile.sex,
    notificationsEnabled: profile.notificationsEnabled,
    weakSkills: profile.weakSkills,
    digestTime: profile.digestTime,
    digestSchedule: profile.digestSchedule,
    wordOfTheMoment: profile.wordOfTheMoment,
    wordChecksPerDay: profile.wordChecksPerDay,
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
    wordsPerLesson: row.wordsPerLesson,
    name: row.name,
    sex: row.sex,
    notificationsEnabled: row.notificationsEnabled,
    weakSkills: row.weakSkills,
    digestTime: row.digestTime,
    digestSchedule: row.digestSchedule,
    wordOfTheMoment: row.wordOfTheMoment,
    wordChecksPerDay: row.wordChecksPerDay,
    onboardedAt: row.onboardedAt,
    currentStreak: row.currentStreak,
    longestStreak: row.longestStreak,
    lastStudyDate: row.lastStudyDate,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  };
}
