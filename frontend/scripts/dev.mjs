import { createServer } from 'vite';
import { fileURLToPath } from 'node:url';

if (process.argv.length !== 2 || process.env.NODE_ENV === 'production') {
  console.error('This command supports local development only; host overrides are not accepted.');
  process.exitCode = 1;
} else {
  const server = await createServer({
    root: fileURLToPath(new URL('../', import.meta.url)),
    configFile: fileURLToPath(new URL('../vite.config.ts', import.meta.url)),
    server: { host: '127.0.0.1', port: 5173, strictPort: true },
  });
  await server.listen();
  server.printUrls();
  const stop = async () => { await server.close(); };
  process.once('SIGINT', stop); process.once('SIGTERM', stop);
}
