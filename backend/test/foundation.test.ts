import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { once } from 'node:events';
import { createServer, request, type Server } from 'node:http';
import { after, before, test } from 'node:test';
import type { Pool } from 'pg';
import { createApp } from '../src/app.js';
import { databaseUrl, portNumber } from '../src/config.js';
import { assertReader, createPool } from '../src/db.js';
import { fixture, fixtureId, seedSynthetic } from '../src/fixtures.js';
import { hash, migrate, migrationFiles } from '../src/migrations.js';
import { KnowledgeRepository } from '../src/repository.js';

const adminUrl = databaseUrl(process.env.KB_ADMIN_DATABASE_URL);
const admin = createPool(adminUrl, false);
const databaseName = `exportready_kb_test_${randomUUID().replaceAll('-', '')}`;
let owner: Pool, reader: Pool, server: Server, base: string;

before(async () => {
  // Only this freshly generated database is created/dropped; never reset the dev DB.
  assert.match(databaseName, /^exportready_kb_test_[a-f0-9]{32}$/);
  await admin.query(`CREATE DATABASE "${databaseName}"`);
  const url = new URL(adminUrl); url.pathname = `/${databaseName}`;
  owner = createPool(url.href, false);
  assert.equal(await migrate(owner), 1);
  await seedSynthetic(owner);
  url.username = 'exportready_kb_reader'; url.password = process.env.KB_READER_PASSWORD ?? '';
  reader = createPool(url.href);
  await assertReader(reader);
  server = createServer(createApp(new KnowledgeRepository(reader)));
  server.listen(0, '127.0.0.1'); await once(server, 'listening');
  const address = server.address(); assert(address && typeof address !== 'string');
  assert.equal(address.address, '127.0.0.1');
  base = `http://127.0.0.1:${address.port}`;
});

after(async () => {
  if (server) { server.closeIdleConnections(); await new Promise<void>(resolve => server.close(() => resolve())); }
  if (reader) await reader.end();
  if (owner) await owner.end();
  // Exact generated identifier, checked again immediately before destructive cleanup.
  assert.match(databaseName, /^exportready_kb_test_[a-f0-9]{32}$/);
  await admin.query(`DROP DATABASE IF EXISTS "${databaseName}"`);
  await admin.end();
});

const rejected = async (sql: string, values: unknown[], code: string) => {
  await assert.rejects(owner.query(sql, values), (error: unknown) =>
    typeof error === 'object' && error !== null && 'code' in error && error.code === code);
};
const get = (path: string, init?: RequestInit) => fetch(`${base}${path}`, init);
// Use raw HTTP for Host/Sec-Fetch-* attacks; fetch can replace reserved headers.
const rawStatus = (path: string, headers: Record<string, string>) => new Promise<number>((resolve, reject) => {
  const req = request(`${base}${path}`, { headers }, res => {
    res.resume(); res.once('end', () => resolve(res.statusCode ?? 0));
  });
  req.once('error', reject); req.end();
});

test('VFY-INTEGRATION-AUTO: migrations and synthetic seed repeat without rewriting records', async () => {
  const before = await owner.query('SELECT * FROM kb.source_versions ORDER BY id');
  assert.equal(await migrate(owner), 0);
  await seedSynthetic(owner);
  assert.deepEqual((await owner.query('SELECT * FROM kb.source_versions ORDER BY id')).rows, before.rows);
  assert.equal((await owner.query('SELECT count(*)::int AS count FROM kb.rule_review_events')).rows[0].count, 1);
});

test('VFY-INTEGRATION-AUTO: changed migration checksum and failed DDL fail safely', async () => {
  const files = await migrationFiles();
  await assert.rejects(migrate(owner, files.map(f => ({ ...f, sql: `${f.sql}\n-- changed` }))), /checksum/);
  await assert.rejects(migrate(owner, [...files, {
    name: '002_synthetic_failure.sql', sql: 'CREATE TABLE kb.rollback_probe(id integer); SELECT missing_column;',
  }]));
  assert.equal((await owner.query("SELECT to_regclass('kb.rollback_probe') AS value")).rows[0].value, null);
  assert.equal((await owner.query('SELECT count(*)::int AS count FROM kb_meta.migrations')).rows[0].count, 1);
});

test('VFY-SOURCE-AUTO: source hashes, duplicate versions and missing references are checked', async () => {
  await rejected(`INSERT INTO kb.source_sections(id, source_version_id, section_key, heading_path,
    locator, section_text, text_sha256) VALUES($1,$2,'BAD','Synthetic','paragraph 1','wrong',$3)`,
  [randomUUID(), fixture.sourceVersion, hash(fixture.text)], '23514');
  await rejected(`INSERT INTO kb.source_sections(id, source_version_id, section_key, heading_path,
    locator, section_text, text_sha256) VALUES($1,$2,'MISSING','Synthetic','paragraph 1',$3,$4)`,
  [randomUUID(), randomUUID(), fixture.text, hash(fixture.text)], '23503');
  await rejected(`INSERT INTO kb.source_versions(id,source_id,version_no,title,publisher,
    original_url,jurisdiction,authority_category,unknown_dates_reason,retrieved_at,permitted_use,snapshot_text,snapshot_sha256)
    SELECT $1,source_id,version_no,title,publisher,original_url,jurisdiction,authority_category,
    unknown_dates_reason,retrieved_at,permitted_use,snapshot_text,snapshot_sha256 FROM kb.source_versions WHERE id=$2`,
  [randomUUID(), fixture.sourceVersion], '23505');
  await rejected(`INSERT INTO kb.sources(id,source_key,is_synthetic) VALUES($1,'SYNTHETIC_SOURCE',true)`,
    [randomUUID()], '23505');
});

test('VFY-GOVERNANCE-AUTO: source, rule, citation and review history reject update/delete/truncate', async () => {
  await rejected('UPDATE kb.source_versions SET title=$1 WHERE id=$2', ['changed', fixture.sourceVersion], '55000');
  await rejected('DELETE FROM kb.source_sections WHERE id=$1', [fixture.section], '55000');
  await rejected('UPDATE kb.draft_rule_versions SET interpretation=$1 WHERE id=$2', ['changed', fixture.ruleVersion], '55000');
  await rejected('DELETE FROM kb.rule_source_links WHERE rule_version_id=$1', [fixture.ruleVersion], '55000');
  await rejected('TRUNCATE kb.rule_review_events', [], '55000');
});

test('VFY-SEMANTICS-AUTO: typed relationship domain/range and exact version links are enforced', async () => {
  await rejected(`INSERT INTO kb.relationship_versions(id,relationship_id,version_no,predecessor_id,
    subject_version_id,subject_kind,object_version_id,object_kind,predicate_version_id,source_section_id,
    rationale,applicability_notes) VALUES($1,$2,2,$3,$4,'device_category',$5,'evidence_kind',$6,$7,'Synthetic','Unknown')`,
  [randomUUID(), fixture.relationship, fixture.relationshipVersion, fixture.productVersion,
    fixture.evidenceVersion, fixture.predicate, fixture.section], '23503');
});

test('VFY-GOVERNANCE-AUTO: successor source preserves old section and relationship references', async () => {
  const newVersion = fixtureId(100);
  const old = (await owner.query('SELECT * FROM kb.source_versions WHERE id=$1', [fixture.sourceVersion])).rows[0];
  await owner.query(`INSERT INTO kb.source_versions(id,source_id,version_no,predecessor_id,title,publisher,
    original_url,jurisdiction,authority_category,unknown_dates_reason,retrieved_at,permitted_use,snapshot_text,snapshot_sha256)
    SELECT $1,source_id,2,id,title,publisher,original_url,jurisdiction,authority_category,
    unknown_dates_reason,retrieved_at,permitted_use,snapshot_text,snapshot_sha256 FROM kb.source_versions WHERE id=$2`,
  [newVersion, fixture.sourceVersion]);
  const traversal = (await new KnowledgeRepository(reader).ontology(fixture.source, { limit: 50, offset: 0 }))[0];
  assert.equal(traversal?.source_version_id, fixture.sourceVersion);
  assert.equal(traversal?.source_section_id, fixture.section);
  assert.deepEqual((await owner.query('SELECT * FROM kb.source_versions WHERE id=$1', [fixture.sourceVersion])).rows[0], old);
  await rejected(`INSERT INTO kb.source_versions(id,source_id,version_no,predecessor_id,title,publisher,
    original_url,jurisdiction,authority_category,unknown_dates_reason,retrieved_at,permitted_use,snapshot_text,snapshot_sha256)
    SELECT $1,source_id,4,id,title,publisher,original_url,jurisdiction,authority_category,
    unknown_dates_reason,retrieved_at,permitted_use,snapshot_text,snapshot_sha256 FROM kb.source_versions WHERE id=$2`,
  [randomUUID(), newVersion], '23503');
});

test('VFY-RULES-AUTO: real records, verified sources, approval/publication and execution are blocked', async () => {
  await rejected(`INSERT INTO kb.sources(id,source_key,is_synthetic) VALUES($1,'SYNTHETIC_REAL',false)`, [randomUUID()], '23514');
  await rejected(`INSERT INTO kb.source_versions(id,source_id,version_no,predecessor_id,title,publisher,
    original_url,jurisdiction,authority_category,unknown_dates_reason,retrieved_at,permitted_use,
    snapshot_text,snapshot_sha256,review_status,last_verified_at)
    SELECT $1,source_id,3,id,title,publisher,original_url,jurisdiction,authority_category,
    unknown_dates_reason,retrieved_at,permitted_use,snapshot_text,snapshot_sha256,'verified',now()
    FROM kb.source_versions WHERE id=$2`, [randomUUID(), fixtureId(100)], '23514');
  await rejected(`INSERT INTO kb.rule_review_events(id,rule_version_id,review_status,actor_ref,rationale)
    VALUES($1,$2,'approved','SYNTHETIC_REVIEWER','Cannot approve')`, [randomUUID(), fixture.ruleVersion], '23514');
  await rejected(`INSERT INTO kb.draft_rule_versions(id,rule_id,version_no,predecessor_id,interpretation,
    applicability_notes,evidence_notes,uncertainty,author_ref,publication_status,is_executable)
    SELECT $1,rule_id,2,id,interpretation,applicability_notes,evidence_notes,uncertainty,author_ref,'published',false
    FROM kb.draft_rule_versions WHERE id=$2`, [randomUUID(), fixture.ruleVersion], '23514');
  await rejected(`INSERT INTO kb.draft_rule_versions(id,rule_id,version_no,predecessor_id,interpretation,
    applicability_notes,evidence_notes,uncertainty,author_ref,is_executable)
    SELECT $1,rule_id,2,id,interpretation,applicability_notes,evidence_notes,uncertainty,author_ref,true
    FROM kb.draft_rule_versions WHERE id=$2`, [randomUUID(), fixture.ruleVersion], '23514');
});

test('SEC-SOURCE: API role cannot write, create objects, mutate review state or use owner credentials', async () => {
  await assertReader(reader);
  await assert.rejects(assertReader(owner), /restricted/);
  const url = new URL(adminUrl); url.pathname = `/${databaseName}`;
  url.username = 'exportready_kb_reader'; url.password = process.env.KB_READER_PASSWORD ?? '';
  // Turn off the client's read-only option to test PostgreSQL grants independently.
  const restricted = createPool(url.href, false);
  try {
    for (const sql of ['DELETE FROM kb.sources', 'CREATE TABLE kb.unauthorized(id int)',
      "INSERT INTO kb.sources VALUES ('10000000-0000-4000-8000-000000000999','SYNTHETIC_NO',true,now())"]) {
      await assert.rejects(restricted.query(sql), (e: unknown) =>
        typeof e === 'object' && e !== null && 'code' in e && e.code === '42501');
    }
  } finally { await restricted.end(); }
});

test('VFY-SOURCE-AUTO: live read API retrieves PostgreSQL records and exact citations', async () => {
  for (const path of ['/health', '/api/v1/sources', '/api/v1/concepts', '/api/v1/relationships']) {
    const response = await get(path); assert.equal(response.status, 200);
    assert.equal((await response.json()).mode, 'SYNTHETIC_ONLY');
    assert.equal(response.headers.get('cache-control'), 'no-store');
    assert.equal(response.headers.get('x-powered-by'), null);
  }
  const response = await get(`/api/v1/sources/${fixture.source}/ontology`);
  const result = await response.json();
  assert.equal(result.data[0].source_section_id, fixture.section);
  assert.equal(result.data[0].source_version_id, fixture.sourceVersion);
  assert.equal(result.data[0].predicate_key, 'PRODUCT_HAS_CLASSIFICATION');
  assert.equal(result.data[0].original_url, 'https://example.invalid/exportready/synthetic');
  const sections = await (await get(`/api/v1/sources/${fixture.source}/sections`)).json();
  assert.equal(sections.data[0].section_text, fixture.text);
  assert.equal(sections.data[0].text_sha256, hash(fixture.text));
  const concepts = await (await get('/api/v1/concepts?limit=1&offset=1')).json();
  assert.equal(concepts.data.length, 1);
  assert.equal(concepts.pagination.offset, 1);
});

test('ABUSE-TH-05: invalid inputs, unknown factory selectors and injection attempts are rejected', async () => {
  for (const path of ['/api/v1/sources/not-a-uuid', '/api/v1/sources?limit=0', '/api/v1/sources?limit=51',
    '/api/v1/concepts?limit=1&limit=2', '/api/v1/sources?offset=-1', '/api/v1/sources?offset=10001',
    '/api/v1/sources?factoryId=other', '/api/v1/relationships?limit=1%3BDROP%20TABLE%20kb.sources',
    '/health?factory_id=other', '/api/v1/sources/%ZZ']) {
    const response = await get(path); assert.equal(response.status, 400, path);
    assert.equal((await response.json()).error.code, 'INVALID_REQUEST');
  }
  assert.equal((await owner.query('SELECT count(*)::int AS count FROM kb.sources')).rows[0].count, 1);
});

test('ABUSE-TH-24: only local reads; no write, private, publication or assessment endpoints', async () => {
  for (const method of ['POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS', 'HEAD']) {
    assert.equal((await get('/api/v1/sources', { method })).status, 405);
  }
  for (const path of ['/api/v1/evidence', '/api/v1/factories', '/api/v1/rules/publish', '/api/v1/assessments']) {
    assert.equal((await get(path)).status, 404);
  }
  assert.equal((await get(`/api/v1/sources/${randomUUID()}`)).status, 404);
  assert.equal((await get('/api/v1/sources', { headers: { Origin: 'https://evil.example' } })).status, 403);
  assert.equal(await rawStatus('/api/v1/sources', { Host: 'rebind.example:3001' }), 403);
  assert.equal(await rawStatus('/api/v1/sources', { 'Sec-Fetch-Site': 'cross-site' }), 403);
  // Forwarded headers confer no authority; factory selectors still fail.
  assert.equal((await get('/api/v1/sources?factoryId=other', { headers: { 'X-Forwarded-For': '127.0.0.1' } })).status, 400);
});

test('ABUSE-TH-24: database outage returns safe 503 without internal errors or credentials', async () => {
  const broken = createPool(adminUrl); await broken.end();
  const faultServer = createServer(createApp(new KnowledgeRepository(broken)));
  faultServer.listen(0, '127.0.0.1'); await once(faultServer, 'listening');
  try {
    const address = faultServer.address(); assert(address && typeof address !== 'string');
    const response = await fetch(`http://127.0.0.1:${address.port}/api/v1/sources`);
    assert.equal(response.status, 503);
    const body = await response.text();
    assert.match(body, /SERVICE_UNAVAILABLE/);
    for (const secret of [process.env.KB_OWNER_PASSWORD, process.env.KB_READER_PASSWORD, adminUrl]) {
      if (secret) assert(!body.includes(secret));
    }
    assert(!/stack|postgresql:|SELECT|pool|password/i.test(body));
  } finally {
    faultServer.closeIdleConnections(); await new Promise<void>(resolve => faultServer.close(() => resolve()));
  }
});

test('ABUSE-TH-24: local configuration rejects remote databases and malformed ports', () => {
  for (const value of ['postgresql://u:p@evil.example/exportready_kb',
    'postgresql://u:p@127.0.0.1/production', 'postgresql://u:p@127.0.0.1/exportready_kb?sslmode=disable']) {
    assert.throws(() => databaseUrl(value));
  }
  for (const value of ['0', '65536', '-1', '3001x']) assert.throws(() => portNumber(value));
  assert.equal(portNumber('3001'), 3001);
});

test('ABUSE-TH-21: concurrent requests are bounded and capacity recovers', async () => {
  const repository = new KnowledgeRepository(reader);
  const releases: (() => void)[] = [];
  repository.healthy = () => new Promise<void>(resolve => releases.push(resolve));
  const bounded = createServer(createApp(repository));
  bounded.listen(0, '127.0.0.1'); await once(bounded, 'listening');
  const address = bounded.address(); assert(address && typeof address !== 'string');
  const url = `http://127.0.0.1:${address.port}/health`;
  const pending = Array.from({ length: 16 }, () => fetch(url));
  try {
    for (let attempt = 0; releases.length < 16 && attempt < 100; attempt++) {
      await new Promise(resolve => setTimeout(resolve, 10));
    }
    assert.equal(releases.length, 16);
    assert.equal((await fetch(url)).status, 429);
  } finally {
    for (const release of releases) release();
    await Promise.all(pending);
    repository.healthy = async () => {};
    assert.equal((await fetch(url)).status, 200);
    bounded.closeIdleConnections(); await new Promise<void>(resolve => bounded.close(() => resolve()));
  }
});
