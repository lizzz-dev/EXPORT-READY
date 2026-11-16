import { Pool } from 'pg';
import { databaseUrl } from './config.js';

export function createPool(url: string, readOnly = true): Pool {
  const pool = new Pool({
    connectionString: databaseUrl(url), max: 4, connectionTimeoutMillis: 3000,
    idleTimeoutMillis: 10000, allowExitOnIdle: true,
    application_name: readOnly ? 'exportready_kb_reader' : 'exportready_kb_maintenance',
    options: `-c statement_timeout=3000 -c lock_timeout=3000${readOnly ? ' -c default_transaction_read_only=on' : ''}`,
  });
  // Do not print driver errors, connection strings or credentials.
  pool.on('error', () => console.error('KB database connection unavailable.'));
  return pool;
}

export async function assertReader(pool: Pool): Promise<void> {
  const role = await pool.query(`SELECT rolsuper, rolcreatedb, rolcreaterole, rolbypassrls
    FROM pg_roles WHERE rolname = current_user`);
  const row = role.rows[0];
  if (!row || row.rolsuper || row.rolcreatedb || row.rolcreaterole || row.rolbypassrls) {
    throw new Error('API requires a restricted read-only database role.');
  }
  const privileges = await pool.query(`SELECT
    has_schema_privilege(current_user, 'kb', 'CREATE') AS can_create,
    EXISTS (SELECT 1 FROM pg_auth_members WHERE member =
      (SELECT oid FROM pg_roles WHERE rolname = current_user)) AS has_memberships,
    EXISTS (SELECT 1 FROM pg_tables WHERE schemaname = 'kb' AND
      (has_table_privilege(current_user, schemaname || '.' || tablename, 'INSERT,UPDATE,DELETE,TRUNCATE')
       OR NOT has_table_privilege(current_user, schemaname || '.' || tablename, 'SELECT'))) AS unsafe`);
  if (privileges.rows[0]?.can_create || privileges.rows[0]?.unsafe || privileges.rows[0]?.has_memberships) {
    throw new Error('API database privileges are unsafe.');
  }
}
