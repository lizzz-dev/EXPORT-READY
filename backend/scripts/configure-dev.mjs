import { randomBytes } from 'node:crypto';
import { existsSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

// Keep owner credentials out of the API's environment. Never overwrite local work.
const ownerFile = fileURLToPath(new URL('../../.env', import.meta.url));
const readerFile = fileURLToPath(new URL('../.env', import.meta.url));
if (existsSync(ownerFile) || existsSync(readerFile)) {
  console.error('Local configuration already exists; preserve it and configure manually.');
  process.exitCode = 1;
} else {
  const owner = randomBytes(32).toString('hex');
  const reader = randomBytes(32).toString('hex');
  writeFileSync(ownerFile, [
    `KB_OWNER_PASSWORD=${owner}`,
    `KB_READER_PASSWORD=${reader}`,
    `KB_ADMIN_DATABASE_URL=postgresql://kb_owner:${owner}@127.0.0.1:55432/exportready_kb`,
    '',
  ].join('\n'), { flag: 'wx', mode: 0o600 });
  writeFileSync(readerFile, [
    `KB_DATABASE_URL=postgresql://exportready_kb_reader:${reader}@127.0.0.1:55432/exportready_kb`,
    'PORT=3001', '',
  ].join('\n'), { flag: 'wx', mode: 0o600 });
  console.log('Created ignored local configuration. Secrets were not printed.');
}
