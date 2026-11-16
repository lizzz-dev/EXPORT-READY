import { createServer } from 'node:http';
import { createApp } from './app.js';
import { portNumber } from './config.js';
import { assertReader, createPool } from './db.js';
import { KnowledgeRepository } from './repository.js';

async function main() {
  if (process.env.HOST && process.env.HOST !== '127.0.0.1') {
    throw new Error('Only loopback binding is supported.');
  }
  if (process.env.NODE_ENV === 'production') throw new Error('Production use is not supported.');
  const port = portNumber(process.env.PORT);
  const pool = createPool(process.env.KB_DATABASE_URL ?? '');
  try { await assertReader(pool); } catch (error) { await pool.end(); throw error; }
  const server = createServer({ maxHeaderSize: 16384 }, createApp(new KnowledgeRepository(pool)));
  server.requestTimeout = 10000;
  server.headersTimeout = 10000;
  server.maxRequestsPerSocket = 100;
  server.maxConnections = 64;
  server.on('error', async () => {
    console.error('KB local HTTP service could not start.'); await pool.end(); process.exitCode = 1;
  });
  // Deliberately fixed; no configurable external interface or proxy mode.
  server.listen(port, '127.0.0.1', () => console.log(`SYNTHETIC-ONLY KB API: http://127.0.0.1:${port}`));
  const stop = () => {
    const timeout = setTimeout(() => { server.closeAllConnections(); }, 5000);
    timeout.unref();
    server.close(() => { void pool.end().then(() => clearTimeout(timeout)); });
  };
  process.once('SIGINT', stop); process.once('SIGTERM', stop);
}

main().catch(() => {
  console.error('KB startup failed. Check local configuration and the restricted reader role.');
  process.exitCode = 1;
});
