import { randomUUID } from 'node:crypto';
import express, { type ErrorRequestHandler } from 'express';
import type { KnowledgeRepository, Page } from './repository.js';

class InputError extends Error {}
const uuid = /^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i;

function page(query: Record<string, unknown>): Page {
  if (Object.keys(query).some(key => !['limit', 'offset'].includes(key))) throw new InputError();
  const integer = (value: unknown, fallback: number, min: number, max: number) => {
    if (value === undefined) return fallback;
    if (typeof value !== 'string' || !/^(0|[1-9]\d*)$/.test(value) || value.length > 5 ||
      Number(value) < min || Number(value) > max) throw new InputError();
    return Number(value);
  };
  return { limit: integer(query.limit, 20, 1, 50), offset: integer(query.offset, 0, 0, 10000) };
}

function identifier(value: unknown): string {
  if (typeof value !== 'string' || !uuid.test(value)) throw new InputError();
  return value;
}

export function createApp(repository: KnowledgeRepository) {
  const app = express();
  app.disable('x-powered-by');
  app.set('trust proxy', false);
  app.set('query parser', 'simple');
  let activeRequests = 0;
  app.use((req, res, next) => {
    res.locals.requestId = randomUUID();
    res.set({
      'X-Request-Id': res.locals.requestId,
      'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff',
      'X-Frame-Options': 'DENY', 'Cross-Origin-Resource-Policy': 'same-origin',
      'Content-Security-Policy': "default-src 'none'; frame-ancestors 'none'",
    });
    const reject = (status: number, code: string) => res.status(status).json({
      error: { code, requestId: res.locals.requestId }, mode: 'SYNTHETIC_ONLY',
    });
    if (activeRequests >= 16) { reject(429, 'BUSY'); return; }
    activeRequests++;
    let released = false;
    const release = () => { if (!released) { activeRequests--; released = true; } };
    res.once('finish', release); res.once('close', release);
    const remote = req.socket.remoteAddress;
    const localPort = req.socket.localPort;
    const allowedHosts = [`127.0.0.1:${localPort}`, `localhost:${localPort}`];
    if (!['127.0.0.1', '::ffff:127.0.0.1'].includes(remote ?? '') ||
        !allowedHosts.includes(req.headers.host ?? '') ||
        (req.headers.origin !== undefined &&
          !allowedHosts.map(host => `http://${host}`).includes(req.headers.origin)) ||
        req.headers['sec-fetch-site'] === 'cross-site') {
      reject(403, 'LOCAL_ACCESS_ONLY'); return;
    }
    if (req.method !== 'GET') { res.set('Allow', 'GET'); reject(405, 'READ_ONLY'); return; }
    if (req.originalUrl.length > 2048 || req.headers['transfer-encoding'] ||
        (req.headers['content-length'] && req.headers['content-length'] !== '0')) {
      reject(400, 'INVALID_REQUEST'); return;
    }
    next();
  });
  const send = (res: express.Response, data: unknown, pagination?: Page) =>
    res.json({ mode: 'SYNTHETIC_ONLY', data, ...(pagination ? { pagination } : {}) });
  app.get('/health', async (req, res) => {
    if (Object.keys(req.query).length) throw new InputError();
    await repository.healthy();
    send(res, { status: 'ok', authentication: 'NOT_IMPLEMENTED', regulatory_rules_approved: 0 });
  });
  app.get('/api/v1/sources', async (req, res) => {
    const pagination = page(req.query); send(res, await repository.sources(pagination), pagination);
  });
  app.get('/api/v1/concepts', async (req, res) => {
    const pagination = page(req.query); send(res, await repository.concepts(pagination), pagination);
  });
  app.get('/api/v1/relationships', async (req, res) => {
    const pagination = page(req.query); send(res, await repository.relationships(pagination), pagination);
  });
  app.get('/api/v1/sources/:id', async (req, res) => {
    const id = identifier(req.params.id);
    if (Object.keys(req.query).length) throw new InputError();
    const source = await repository.source(id);
    if (!source) { res.status(404).json({ error: { code: 'NOT_FOUND' }, mode: 'SYNTHETIC_ONLY' }); return; }
    send(res, source);
  });
  app.get('/api/v1/sources/:id/sections', async (req, res) => {
    const id = identifier(req.params.id), pagination = page(req.query);
    if (!await repository.source(id)) {
      res.status(404).json({ error: { code: 'NOT_FOUND' }, mode: 'SYNTHETIC_ONLY' }); return;
    }
    send(res, await repository.sections(id, pagination), pagination);
  });
  app.get('/api/v1/sources/:id/ontology', async (req, res) => {
    const id = identifier(req.params.id), pagination = page(req.query);
    if (!await repository.source(id)) {
      res.status(404).json({ error: { code: 'NOT_FOUND' }, mode: 'SYNTHETIC_ONLY' }); return;
    }
    send(res, await repository.ontology(id, pagination), pagination);
  });
  app.use((_req, res) => { res.status(404).json({ error: { code: 'NOT_FOUND' }, mode: 'SYNTHETIC_ONLY' }); });
  const onError: ErrorRequestHandler = (error, _req, res, _next) => {
    const invalid = error instanceof InputError || error instanceof URIError;
    // Never serialize error messages, SQL, stack traces or driver configuration.
    res.status(invalid ? 400 : 503).json({
      mode: 'SYNTHETIC_ONLY', error: {
        code: invalid ? 'INVALID_REQUEST' : 'SERVICE_UNAVAILABLE', requestId: res.locals.requestId,
      },
    });
  };
  app.use(onError);
  return app;
}
