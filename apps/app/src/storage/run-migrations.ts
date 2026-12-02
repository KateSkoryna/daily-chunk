export type Migrations = {
  journal: { entries: { idx: number; when: number; tag: string }[] };
  migrations: Record<string, string>;
};

export type MigrationDatabase = {
  execAsync: (source: string) => Promise<void>;
  getFirstAsync: <Row>(source: string) => Promise<Row | null>;
  runAsync: (
    source: string,
    ...params: (string | number)[]
  ) => Promise<unknown>;
  withTransactionAsync: (task: () => Promise<void>) => Promise<void>;
};

const createTable = `CREATE TABLE IF NOT EXISTS "__drizzle_migrations" (
  id SERIAL PRIMARY KEY,
  hash text NOT NULL,
  created_at numeric
)`;

export async function runMigrations(
  database: MigrationDatabase,
  { journal, migrations }: Migrations,
): Promise<void> {
  await database.execAsync(createTable);
  const last = await database.getFirstAsync<{ created_at: number }>(
    'SELECT created_at FROM "__drizzle_migrations" ORDER BY created_at DESC LIMIT 1',
  );
  const pending = journal.entries.filter(
    ({ when }) => last === null || Number(last.created_at) < when,
  );
  if (pending.length === 0) return;

  await database.withTransactionAsync(async () => {
    for (const { idx, when, tag } of pending) {
      const migration = migrations[`m${String(idx).padStart(4, '0')}`];
      if (!migration) throw new Error(`Missing migration: ${tag}`);
      for (const statement of migration.split('--> statement-breakpoint')) {
        await database.execAsync(statement);
      }
      await database.runAsync(
        'INSERT INTO "__drizzle_migrations" ("hash", "created_at") VALUES (?, ?)',
        '',
        when,
      );
    }
  });
}
