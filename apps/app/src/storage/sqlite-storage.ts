import type { Storage } from '@daily-chunk/core';
import { asc, eq } from 'drizzle-orm';
import { openDatabaseAsync } from 'expo-sqlite';

import migrations from '../../drizzle/migrations';
import { createAsyncDatabase } from './async-database';
import { toBossRound, toBossRoundRow } from './boss-round-row';
import { toProfile, toProfileRow } from './profile-row';
import { runMigrations } from './run-migrations';
import { toLesson, toLessonRow } from './lesson-row';
import { toReviewLog, toReviewLogRow } from './review-log-row';
import {
  bossRoundTable,
  lessonTable,
  profileTable,
  reviewLogTable,
  wordTable,
} from './schema';
import { toWord, toWordRow } from './word-row';

export async function createSqliteStorage(
  databaseName = 'daily-chunk.db',
): Promise<Storage> {
  const sqlite = await openDatabaseAsync(databaseName);
  await runMigrations(sqlite, migrations);
  const database = createAsyncDatabase(sqlite);

  return {
    profile: {
      get: async () => {
        const [row] = await database.select().from(profileTable).limit(1);
        return row ? toProfile(row) : undefined;
      },
      save: async (profile) => {
        const row = toProfileRow(profile);
        await database
          .insert(profileTable)
          .values(row)
          .onConflictDoUpdate({ target: profileTable.id, set: row });
      },
    },
    words: {
      list: async () => {
        const rows = await database
          .select()
          .from(wordTable)
          .orderBy(asc(wordTable.createdAt), asc(wordTable.id));
        return rows.map(toWord);
      },
      saveMany: async (words) => {
        for (const word of words) {
          const row = toWordRow(word);
          await database
            .insert(wordTable)
            .values(row)
            .onConflictDoUpdate({ target: wordTable.id, set: row });
        }
      },
      remove: async (wordId) => {
        await database.delete(wordTable).where(eq(wordTable.id, wordId));
      },
    },
    lessons: {
      list: async () => {
        const rows = await database
          .select()
          .from(lessonTable)
          .orderBy(asc(lessonTable.number));
        return rows.map(toLesson);
      },
      save: async (lesson) => {
        const row = toLessonRow(lesson);
        await database
          .insert(lessonTable)
          .values(row)
          .onConflictDoUpdate({ target: lessonTable.id, set: row });
      },
      remove: async (lessonId) => {
        await database.delete(lessonTable).where(eq(lessonTable.id, lessonId));
      },
    },
    reviewLogs: {
      list: async () => {
        const rows = await database
          .select()
          .from(reviewLogTable)
          .orderBy(asc(reviewLogTable.reviewedAt), asc(reviewLogTable.id));
        return rows.map(toReviewLog);
      },
      saveMany: async (logs) => {
        for (const log of logs) {
          const row = toReviewLogRow(log);
          await database
            .insert(reviewLogTable)
            .values(row)
            .onConflictDoUpdate({ target: reviewLogTable.id, set: row });
        }
      },
    },
    bossRounds: {
      list: async () => {
        const rows = await database
          .select()
          .from(bossRoundTable)
          .orderBy(asc(bossRoundTable.finishedAt), asc(bossRoundTable.id));
        return rows.map(toBossRound);
      },
      save: async (round) => {
        const row = toBossRoundRow(round);
        await database
          .insert(bossRoundTable)
          .values(row)
          .onConflictDoUpdate({ target: bossRoundTable.id, set: row });
      },
    },
  };
}
