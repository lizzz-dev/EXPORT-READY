import { createHash } from 'node:crypto';
import { readdir, readFile } from 'node:fs/promises';
import type { Pool } from 'pg';

export type Migration = { name: string; sql: string };
export const hash = (text: string): string => createHash('sha256').update(text).digest('hex');

export async function migrationFiles(): Promise<Migration[]> {
  const directory = new URL('../../migrations/', import.meta.url);
  const names = (await readdir(directory)).filter(name => /^\d{3}_[a-z0-9_]+\.sql$/.test(name)).sort();
  return Promise.all(names.map(async name => ({ name, sql: await readFile(new URL(name, directory), 'utf8') })));
}

export async function migrate(pool: Pool, files?: Migration[]): Promise<number> {
  const migrations = files ?? await migrationFiles();
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    await client.query('SELECT pg_advisory_xact_lock(187301, 1)');
    await client.query(`CREATE SCHEMA IF NOT EXISTS kb_meta;
      REVOKE ALL ON SCHEMA kb_meta FROM PUBLIC;
      CREATE TABLE IF NOT EXISTS kb_meta.migrations (
        name text PRIMARY KEY, sha256 text NOT NULL, applied_at timestamptz NOT NULL DEFAULT CURRENT_TIMESTAMP
      )`);
    const applied = await client.query<{ name: string; sha256: string }>('SELECT name, sha256 FROM kb_meta.migrations ORDER BY name');
    const known = new Map(applied.rows.map(row => [row.name, row.sha256]));
    if (applied.rows.some(row => !migrations.some(file => file.name === row.name))) {
      throw new Error('Applied migration is missing from the migration set.');
    }
    let count = 0;
    for (const file of migrations) {
      if (known.has(file.name)) {
        if (known.get(file.name) !== hash(file.sql)) throw new Error('Applied migration checksum changed.');
        continue;
      }
      await client.query(file.sql);
      await client.query('INSERT INTO kb_meta.migrations(name, sha256) VALUES ($1, $2)', [file.name, hash(file.sql)]);
      count++;
    }
    await client.query('COMMIT');
    return count;
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally { client.release(); }
}
