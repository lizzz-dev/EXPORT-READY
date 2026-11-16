import { createPool } from '../src/db.js';
import { migrate } from '../src/migrations.js';
import { seedSynthetic } from '../src/fixtures.js';

const pool = createPool(process.env.KB_ADMIN_DATABASE_URL ?? '', false);
try {
  switch (process.argv[2]) {
    case 'migrate': console.log(`Applied ${await migrate(pool)} migration(s).`); break;
    case 'seed': await seedSynthetic(pool); console.log('SYNTHETIC fixtures stored. No approved rules.'); break;
    case 'reader': {
      const password = process.env.KB_READER_PASSWORD;
      if (!password || !/^[a-f0-9]{64}$/.test(password)) throw new Error('Reader secret is missing.');
      // PostgreSQL cannot bind DDL passwords directly; format the literal on the
      // server using a bound parameter. Never log the resulting statement.
      const result = await pool.query<{ sql: string }>(
        "SELECT format('ALTER ROLE exportready_kb_reader LOGIN PASSWORD %L', $1::text) AS sql", [password]);
      await pool.query(result.rows[0]!.sql);
      console.log('Restricted local reader configured. Secret was not printed.');
      break;
    }
    default: throw new Error('Unknown maintenance operation.');
  }
} catch {
  console.error('KB maintenance failed. Check local configuration and migration/fixture integrity.');
  process.exitCode = 1;
} finally { await pool.end(); }
