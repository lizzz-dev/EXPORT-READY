import { fileURLToPath } from 'node:url';
import { defineConfig, type Plugin } from 'vite';

const root = fileURLToPath(new URL('.', import.meta.url));
const apiTarget = 'http://127.0.0.1:3001';

function localBoundary(): Plugin {
  return {
    name: 'exportready-local-boundary',
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const hosts = ['127.0.0.1:5173', 'localhost:5173'];
        const local = ['127.0.0.1', '::ffff:127.0.0.1'].includes(req.socket.remoteAddress ?? '');
        if (!local || !hosts.includes(req.headers.host ?? '') ||
          (req.headers.origin && !hosts.map(host => `http://${host}`).includes(req.headers.origin)) ||
          req.headers['sec-fetch-site'] === 'cross-site') {
          res.statusCode = 403; res.end('Local access only.'); return;
        }
        res.setHeader('Cache-Control', 'no-store');
        res.setHeader('X-Content-Type-Options', 'nosniff');
        res.setHeader('Referrer-Policy', 'no-referrer');
        const path = (req.url ?? '').split('?')[0] ?? '';
        if (path.startsWith('/api/') || path === '/health') {
          if (req.method !== 'GET') { res.statusCode = 405; res.end('Read only.'); return; }
          if (!/^\/api\/v1\/(sources(?:\/[a-f0-9-]{36}(?:\/(?:sections|ontology))?)?|concepts|relationships)$/.test(path) && path !== '/health') {
            res.statusCode = 404; res.end('Not found.'); return;
          }
        }
        next();
      });
    },
  };
}

// Same-origin GETs do not need CORS. Only Host changes at the proxy; Origin,
// Sec-Fetch-Site and backend authorization/input restrictions are preserved.
export default defineConfig({
  plugins: [localBoundary()],
  server: {
    host: '127.0.0.1', port: 5173, strictPort: true, cors: false,
    allowedHosts: ['localhost', '127.0.0.1'],
    fs: { strict: true, allow: [root] },
    proxy: {
      '/api': { target: apiTarget, changeOrigin: true, timeout: 10000, proxyTimeout: 10000 },
      '/health': { target: apiTarget, changeOrigin: true, timeout: 10000, proxyTimeout: 10000 },
    },
  },
  build: { sourcemap: false },
});
