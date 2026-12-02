import { drizzle } from 'drizzle-orm/sqlite-proxy';
import type { SQLiteBindParams, SQLiteStatement } from 'expo-sqlite';

type AsyncSqlite = {
  prepareAsync: (
    source: string,
  ) => Promise<
    Pick<SQLiteStatement, 'executeForRawResultAsync' | 'finalizeAsync'>
  >;
};

export function createAsyncDatabase(sqlite: AsyncSqlite) {
  return drizzle(async (query, params, method) => {
    const statement = await sqlite.prepareAsync(query);
    try {
      const result = await statement.executeForRawResultAsync(
        params as SQLiteBindParams,
      );
      if (method === 'run') return { rows: [] };
      const rows = await result.getAllAsync();
      return { rows: method === 'get' ? rows[0]! : rows };
    } finally {
      await statement.finalizeAsync();
    }
  });
}
