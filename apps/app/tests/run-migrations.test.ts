import { readFileSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import { describe, expect, it } from 'vitest';

import journal from '../drizzle/meta/_journal.json';
import {
  runMigrations,
  type MigrationDatabase,
} from '../src/storage/run-migrations';

const first = {
  journal: { entries: [{ idx: 0, when: 100, tag: '0000_first' }] },
  migrations: { m0000: 'CREATE TABLE word (id text);' } as Record<
    string,
    string
  >,
};
const both = {
  journal: {
    entries: [
      ...first.journal.entries,
      { idx: 1, when: 200, tag: '0001_second' },
    ],
  },
  migrations: {
    ...first.migrations,
    m0001:
      'ALTER TABLE word ADD tip text;--> statement-breakpoint\nCREATE TABLE lesson (id text);',
  } as Record<string, string>,
};

function appMigrations(count: number) {
  const entries = journal.entries.slice(0, count);
  return {
    journal: { entries },
    migrations: Object.fromEntries(
      entries.map(({ idx, tag }) => [
        `m${String(idx).padStart(4, '0')}`,
        readFileSync(new URL(`../drizzle/${tag}.sql`, import.meta.url), 'utf8'),
      ]),
    ),
  };
}

function createDatabase() {
  const sqlite = new DatabaseSync(':memory:');
  const database: MigrationDatabase = {
    execAsync: async (source) => sqlite.exec(source),
    getFirstAsync: async <Row>(source: string) =>
      (sqlite.prepare(source).get() as Row | undefined) ?? null,
    runAsync: async (source, ...params) =>
      sqlite.prepare(source).run(...params),
    withTransactionAsync: async (task) => {
      sqlite.exec('BEGIN');
      try {
        await task();
        sqlite.exec('COMMIT');
      } catch (error) {
        sqlite.exec('ROLLBACK');
        throw error;
      }
    },
  };
  const applied = () =>
    sqlite
      .prepare(
        'SELECT created_at FROM __drizzle_migrations ORDER BY created_at',
      )
      .all()
      .map((row) => row.created_at);
  const columns = (table: string) =>
    sqlite
      .prepare(`PRAGMA table_info(${table})`)
      .all()
      .map((row) => row.name);
  return { sqlite, database, applied, columns };
}

describe('runMigrations', () => {
  it('runs every migration of a new database in order', async () => {
    const { database, applied, columns } = createDatabase();

    await runMigrations(database, both);

    expect(applied()).toEqual([100, 200]);
    expect(columns('word')).toEqual(['id', 'tip']);
    expect(columns('lesson')).toEqual(['id']);
  });

  it('runs only the new ones and keeps the data of a database Drizzle migrated', async () => {
    const { sqlite, database, applied, columns } = createDatabase();
    sqlite.exec(`
      CREATE TABLE __drizzle_migrations (id SERIAL PRIMARY KEY, hash text NOT NULL, created_at numeric);
      INSERT INTO __drizzle_migrations (hash, created_at) VALUES ('', 100);
      CREATE TABLE word (id text);
      INSERT INTO word VALUES ('Gleis');
    `);

    await runMigrations(database, both);

    expect(applied()).toEqual([100, 200]);
    expect(columns('word')).toEqual(['id', 'tip']);
    expect(sqlite.prepare('SELECT id FROM word').get()).toMatchObject({
      id: 'Gleis',
    });
  });

  it('does nothing the second time', async () => {
    const { database, applied } = createDatabase();
    await runMigrations(database, both);

    await runMigrations(database, both);

    expect(applied()).toEqual([100, 200]);
  });

  it('undoes everything when a statement fails, so the next start can try again', async () => {
    const { database, applied, columns } = createDatabase();
    const broken = {
      ...both,
      migrations: {
        ...both.migrations,
        m0001: `${both.migrations.m0001}--> statement-breakpoint\nNOT SQL;`,
      },
    };

    await expect(runMigrations(database, broken)).rejects.toThrow();
    expect(applied()).toEqual([]);
    expect(columns('word')).toEqual([]);

    await runMigrations(database, both);
    expect(applied()).toEqual([100, 200]);
  });

  it('names a migration that is missing', async () => {
    const { database } = createDatabase();

    await expect(
      runMigrations(database, { ...both, migrations: first.migrations }),
    ).rejects.toThrow('Missing migration: 0001_second');
  });

  it('keeps the profile and an open lesson of an older database when the XP moves to the lessons', async () => {
    const { sqlite, database, columns } = createDatabase();
    await runMigrations(database, appMigrations(5));
    sqlite.exec(`
      INSERT INTO profile (id, target_language, native_language, app_language, xp, current_streak, longest_streak, created_at, updated_at)
        VALUES ('profile', 'de', 'ru', 'ru', 140, 1, 1, '2026-11-20', '2026-11-20');
      INSERT INTO lesson (id, number, word_ids, task_results, xp_earned, started_at, completed_at)
        VALUES ('lesson-1', 1, '[]', '{}', 20, '2026-11-20', NULL);
    `);

    await runMigrations(database, appMigrations(6));

    expect(columns('profile')).not.toContain('xp');
    expect(
      sqlite.prepare('SELECT id, current_streak FROM profile').get(),
    ).toMatchObject({
      id: 'profile',
      current_streak: 1,
    });
    expect(
      sqlite.prepare('SELECT xp_earned, last_opened_at FROM lesson').get(),
    ).toMatchObject({ xp_earned: 20, last_opened_at: null });
  });
});
