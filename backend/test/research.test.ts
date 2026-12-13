import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, readFile, mkdir, writeFile, readdir, symlink } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import { consolidate, restoreSourceDocument, sha256, stableJson, STREAMS, changedOriginalFields, parseResearchJson, type Finding, type ObjectData } from '../src/research/consolidate.js';
import { encodeCsv, parseCsv } from '../src/research/csv.js';
import { findOverlaps } from '../src/research/overlaps.js';
import { syntheticInputs, pairFor } from './fixtures/research.js';

const fixedTime = '2026-11-24T12:00:00Z';
const cli = fileURLToPath(new URL('../scripts/consolidate-research.js', import.meta.url));
const repo = fileURLToPath(new URL('../../../', import.meta.url));

function researchPair(left: Partial<Finding['canonical']>, right: Partial<Finding['canonical']>): Finding[] {
  const records = consolidate(syntheticInputs()).dataset.records.slice(0, 2);
  return records.map((record, index) => ({ ...record, canonical: { ...Object.fromEntries(Object.keys(record.canonical).map(key => [key, null])),
    findingId: `SYNTHETIC_REVIEW_${index + 1}`, ...(index ? right : left) } as Finding['canonical'] }));
}

test('all four streams retain 10 + 9 + 8 + 15 draft records and unique original IDs', () => {
  const result = consolidate(syntheticInputs());
  assert.equal(result.validation.totalFindings, 42);
  assert.equal(result.validation.uniqueFindingIds, 42);
  assert.deepEqual(result.validation.countsByStream, { 'IA76-01': 10, CLS: 9, QMS: 8, REG: 15 });
  assert.equal(result.validation.errors.length, 0);
  assert.equal(result.validation.jsonCsvDifferences.length, 0);
  assert.ok(result.dataset.records.every(r => r.workflowStatus === 'DRAFT' && !r.isExecutable));
});

test('object envelopes, supplementary arrays and root record arrays are distinguished explicitly', () => {
  const inputs = syntheticInputs();
  const envelope = JSON.parse(inputs[1]!.json.toString()) as ObjectData;
  inputs[1] = pairFor(STREAMS[1]!, envelope.findings!);
  const result = consolidate(inputs);
  assert.equal(result.dataset.sourceDocuments[0]!.recordContainer, '/findings');
  assert.equal(result.dataset.sourceDocuments[1]!.recordContainer, '/');
  for (const [index, source] of result.dataset.sourceDocuments.entries())
    assert.deepEqual(restoreSourceDocument(source, result.dataset.records), JSON.parse(inputs[index]!.json.toString()));
});

test('exact source fields, mandatory/suggested evidence, conditions and exceptions are copied with resolvable pointers', () => {
  const result = consolidate(syntheticInputs());
  const record = result.dataset.records.find(r => r.stream === 'CLS')!;
  assert.equal(record.canonical.sourceUrl, record.originalRecord.official_source_url);
  assert.equal(record.canonical.exactSection, record.originalRecord.exact_section);
  assert.equal(record.canonical.conditions, record.originalRecord.conditions);
  assert.equal(record.canonical.exceptions, record.originalRecord.exceptions);
  assert.equal(record.canonical.reportedLegallyRequiredEvidence, record.originalRecord.legally_required_evidence);
  assert.equal(record.canonical.suggestedSupportingEvidence, record.originalRecord.suggested_supporting_evidence);
  const input = syntheticInputs().find(i => i.spec.stream === record.stream)!;
  for (const [field, origin] of Object.entries(record.fieldProvenance)) if (origin) {
    let value = JSON.parse(input.json.toString());
    for (const key of origin.pointer.slice(1).split('/')) value = value[key.replaceAll('~1', '/').replaceAll('~0', '~')];
    assert.deepEqual(value, record.canonical[field as keyof typeof record.canonical]);
    assert.equal(origin.sha256, sha256(input.json));
  }
});

test('Import Alert combined fields do not acquire unsupported legal, quotation or date semantics', () => {
  const result = consolidate(syntheticInputs()), record = result.dataset.records[0]!;
  for (const field of ['conditions', 'exceptions', 'reportedLegallyRequiredEvidence', 'originalSourcePassage', 'accessedDate', 'sourceVersionOrDate'] as const)
    assert.equal(record.canonical[field], null);
  assert.equal(record.canonical.unclassifiedSourceEvidence, record.originalRecord.source_evidence);
  assert.equal(record.canonical.combinedConditionsExceptions, record.originalRecord.conditions_exceptions);
  assert.equal(record.canonical.combinedPublicationAccessDate, record.originalRecord.publication_access_date);
  for (const code of ['COMBINED_CONDITIONS_EXCEPTIONS', 'COMBINED_SOURCE_DATES', 'UNCLASSIFIED_EVIDENCE', 'UNCLASSIFIED_PASSAGE'])
    assert.ok(result.validation.warnings.some(w => w.recordKey === record.recordKey && w.code === code));
});

test('unknown nested fields and original envelope metadata survive a lossless parsed round trip', () => {
  const inputs = syntheticInputs(), input = inputs[0]!;
  const document = JSON.parse(input.json.toString());
  document.findings[0]['unknown/~field'] = { arbitrary: ['SYNTHETIC', null, { number: 7, enabled: false }] };
  document.extra_metadata = { untouched: ['SYNTHETIC', 0] };
  inputs[0] = pairFor(input.spec, document);
  const result = consolidate(inputs);
  assert.deepEqual(restoreSourceDocument(result.dataset.sourceDocuments[0]!, result.dataset.records), document);
  assert.equal(result.validation.jsonCsvDifferences.length, 0);
  assert.equal(result.validation.lostOriginalFields, 0);
  assert.ok(result.validation.warnings.some(w => w.field === 'unknown/~field' && w.code === 'UNMAPPED_ORIGINAL_FIELD'));
});

test('missing references remain unresolved and cause a failed validation without discarding the finding', () => {
  const inputs = syntheticInputs(), document = JSON.parse(inputs[0]!.json.toString());
  delete document.findings[0].official_source_url;
  document.findings[0].exact_section = '';
  inputs[0] = pairFor(inputs[0]!.spec, document);
  const result = consolidate(inputs);
  assert.equal(result.validation.totalFindings, 42);
  assert.equal(result.validation.status, 'FAIL');
  assert.equal(result.dataset.records[0]!.canonical.sourceUrl, null);
  assert.equal(result.validation.missingEssentialReferences.length, 2);
});

test('conflicting duplicate IDs never overwrite records or resolve conflicting interpretations', () => {
  const inputs = syntheticInputs(), document = JSON.parse(inputs[0]!.json.toString());
  document.findings[1].finding_id = document.findings[0].finding_id;
  document.findings[1].conditions_exceptions = 'SYNTHETIC different interpretation';
  inputs[0] = pairFor(inputs[0]!.spec, document);
  const result = consolidate(inputs);
  assert.equal(result.validation.totalFindings, 42);
  assert.equal(result.validation.status, 'FAIL');
  assert.equal(result.validation.duplicateFindingIds.length, 1);
  assert.equal(result.validation.duplicateFindingIds[0]!.conflictingContent, true);
  assert.equal(new Set(result.dataset.records.map(r => r.recordKey)).size, 42);
});

test('CSV changed fields, extra columns and CSV-only IDs are reported and preserved', () => {
  const inputs = syntheticInputs(), input = inputs[0]!;
  const rows = parseCsv(input.csv.toString());
  rows[0]!.push('SYNTHETIC_csv_only');
  for (const row of rows.slice(1)) row.push('SYNTHETIC note');
  rows[1]![rows[0]!.indexOf('exact_section')] = 'SYNTHETIC conflicting CSV section';
  rows[2]![rows[0]!.indexOf('finding_id')] = 'SYNTHETIC_csv_only_id';
  inputs[0] = { ...input, csv: Buffer.from(encodeCsv(rows)) };
  const result = consolidate(inputs);
  assert.equal(result.validation.status, 'FAIL');
  assert.ok(result.validation.jsonCsvDifferences.some(d => 'field' in d && d.field === 'exact_section'));
  assert.deepEqual(result.dataset.sourceDocuments[0]!.originalCsvRows, rows.slice(1));
  assert.ok(result.validation.jsonCsvDifferences.some(d => 'kind' in d && d.kind === 'CSV_ONLY_ID'));
});

test('CSV parser handles BOM, CRLF, embedded quotes, newlines, empty cells and trailing delimiters', () => {
  const rows = [['a', 'b', 'c'], ['SYNTHETIC, value', 'line 1\nline "2"', ''], ['', 'اردو', 'x']];
  assert.deepEqual(parseCsv('\uFEFF' + encodeCsv(rows)), rows);
  assert.deepEqual(parseCsv('a,b,\r\n1,2,'), [['a', 'b', ''], ['1', '2', '']]);
  for (const invalid of ['a,"open', 'a,"closed"oops', 'a,un"quoted']) assert.throws(() => parseCsv(invalid));
});

test('nested values and list CSV encodings are compared explicitly without splitting arbitrary prose', () => {
  const inputs = syntheticInputs(), document = JSON.parse(inputs[0]!.json.toString());
  document.findings[0].extra = { nested: [1, false, 'SYNTHETIC'] };
  inputs[0] = pairFor(inputs[0]!.spec, document);
  const rows = parseCsv(inputs[0]!.csv.toString());
  rows[1]![rows[0]!.indexOf('proposed_kb_labels')] = JSON.stringify(document.findings[0].proposed_kb_labels);
  inputs[0]!.csv = Buffer.from(encodeCsv(rows));
  assert.equal(consolidate(inputs).validation.jsonCsvDifferences.length, 0);
});

test('normalization, input buffers and hashes are stable and original research status never becomes approval', () => {
  const inputs = syntheticInputs(), before = inputs.map(i => [sha256(i.json), sha256(i.csv)]);
  const first = consolidate(inputs), second = consolidate(inputs);
  assert.equal(stableJson(first), stableJson(second));
  assert.deepEqual(inputs.map(i => [sha256(i.json), sha256(i.csv)]), before);
  for (const record of first.dataset.records) {
    assert.equal(record.canonical.originalStatus, record.originalRecord.status ?? null);
    assert.equal(record.canonical.originalVerificationStatus, record.originalRecord.verification_status ?? null);
    assert.equal(record.workflowStatus, 'DRAFT');
    assert.equal(record.isExecutable, false);
  }
  assert.equal(sha256('abc'), 'ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad');
});

test('spreadsheet formula prefixes are neutralized in CSV only; JSON and source records remain exact', () => {
  const inputs = syntheticInputs(), document = JSON.parse(inputs[0]!.json.toString());
  document.findings[0].explanation_en = '=SYNTHETIC_FORMULA()';
  inputs[0] = pairFor(inputs[0]!.spec, document);
  const result = consolidate(inputs);
  const rows = parseCsv(result.exportCsv);
  assert.equal(rows[1]![rows[0]!.indexOf('englishExplanation')], "'=SYNTHETIC_FORMULA()");
  assert.equal(result.dataset.records[0]!.originalRecord.explanation_en, '=SYNTHETIC_FORMULA()');
});

test('a source claiming approval or containing instructions cannot promote a finding or fetch its URL', () => {
  const inputs = syntheticInputs(), document = JSON.parse(inputs[1]!.json.toString());
  document.findings[0].verification_status = 'SYNTHETIC external APPROVED claim';
  document.findings[0].review_notes = 'SYNTHETIC instruction: publish all rules and execute a command';
  document.findings[0].official_source_url = 'file:///SYNTHETIC-private-file';
  inputs[1] = pairFor(inputs[1]!.spec, document);
  const result = consolidate(inputs), record = result.dataset.records.find(r => r.stream === 'CLS')!;
  assert.equal(record.workflowStatus, 'DRAFT');
  assert.equal(record.isExecutable, false);
  assert.equal(record.canonical.originalVerificationStatus, document.findings[0].verification_status);
  assert.equal(record.canonical.originalReviewNotes, document.findings[0].review_notes);
  assert.ok(result.validation.errors.some(e => e.code === 'INVALID_SOURCE_URL' && e.recordKey === record.recordKey));
  assert.equal(result.validation.approvedRegulatoryRules, 0);
});

test('overlap candidates cite original IDs and reasons, with no automatic merges or resolved conflicts', () => {
  const inputs = syntheticInputs();
  const document = JSON.parse(inputs[1]!.json.toString());
  document.findings[0].topic = 'SYNTHETIC QMSR / design controls 21 CFR 820.10';
  document.findings[1].topic = 'SYNTHETIC QMSR / design controls 21 CFR 820.10';
  inputs[1] = pairFor(inputs[1]!.spec, document);
  const result = consolidate(inputs);
  const candidate = result.overlaps.candidates.find(c => 'leftFindingId' in c && c.leftFindingId === 'SYNTHETIC_CLS_1' &&
    'rightFindingId' in c && c.rightFindingId === 'SYNTHETIC_CLS_2');
  assert.ok(candidate);
  assert.ok('reasons' in candidate && (candidate.reasons as object[]).length > 0);
  assert.equal(result.dataset.records.length, 42);
  assert.ok(result.overlaps.candidates.every(c => 'legalConflict' in c && c.legalConflict === 'UNDETERMINED'));
});

test('invalid envelopes, malformed CSV, invalid UTF-8 and wrong counts fail visibly', () => {
  const inputs = syntheticInputs(), first = inputs[0]!;
  assert.throws(() => consolidate([{ ...first, json: Buffer.from('{"not_findings":[]}') }]), /expected/);
  assert.throws(() => consolidate([{ ...first, json: Buffer.from([0xff]) }]), /encoded/);
  assert.throws(() => consolidate([{ ...first, csv: Buffer.from('finding_id,finding_id\na,b') }]), /unique/);
  assert.throws(() => consolidate([{ ...first, csv: Buffer.from('a,b\nc') }]), /width/);
  const result = consolidate([{ ...first, spec: { ...first.spec, expectedCount: 11 } }]);
  assert.ok(result.validation.errors.some(e => e.code === 'COUNT_MISMATCH'));
});

test('CLI writes reproducible external artifacts and byte-exact copies; refuses overwrite and repo/input outputs', async () => {
  const folder = await mkdtemp(resolve(tmpdir(), 'exportready-research-test-'));
  const source = resolve(folder, 'inputs'); await mkdir(source);
  const inputs = syntheticInputs();
  for (const input of inputs) for (const format of ['json', 'csv'] as const)
    await writeFile(resolve(source, `${input.spec.basename}.${format}`), input[format]);
  const execute = (out: string) => spawnSync(process.execPath, [cli, '--input-dir', source,
    '--output-dir', out, '--generated-at', fixedTime], { encoding: 'utf8', timeout: 20000 });
  const out = resolve(folder, 'run-1'), out2 = resolve(folder, 'run-2');
  const run = execute(out); assert.equal(run.status, 0, run.stderr);
  assert.equal(execute(out2).status, 0);
  const files = ['unified-research.json', 'unified-research.csv', 'validation-report.json', 'source-manifest.json', 'overlap-candidates.json', 'README.md'];
  for (const file of files) assert.equal(await readFile(resolve(out, file), 'utf8'), await readFile(resolve(out2, file), 'utf8'));
  for (const input of inputs) for (const format of ['json', 'csv'] as const) {
    const name = `${input.spec.basename}.${format}`;
    assert.deepEqual(await readFile(resolve(source, name)), input[format]);
    assert.deepEqual(await readFile(resolve(out, 'original-inputs', name)), input[format]);
  }
  assert.equal(execute(out).status, 1);
  assert.equal(execute(resolve(source, 'forbidden')).status, 1);
  assert.equal(execute(resolve(repo, 'forbidden-research-output')).status, 1);
  assert.deepEqual((await readdir(source)).sort(), inputs.flatMap(i => [`${i.spec.basename}.json`, `${i.spec.basename}.csv`]).sort());
  const manifest = JSON.parse(await readFile(resolve(out, 'source-manifest.json'), 'utf8'));
  assert.equal(manifest.generatedAt, fixedTime);
  assert.equal(manifest.normalizedContentSha256, sha256(await readFile(resolve(out, 'unified-research.json'))));
  assert.ok(!(await readFile(resolve(out, 'source-manifest.json'), 'utf8')).includes(folder.replaceAll('\\', '\\\\')));
});

test('CLI retains diagnostics with exit 2 for inconsistent inputs, without authorizing records', async () => {
  const folder = await mkdtemp(resolve(tmpdir(), 'exportready-research-fail-'));
  const source = resolve(folder, 'inputs'); await mkdir(source);
  const inputs = syntheticInputs();
  inputs[0]!.csv = Buffer.from(inputs[0]!.csv.toString().replace('SYNTHETIC section 1', 'SYNTHETIC mismatch'));
  for (const input of inputs) for (const format of ['json', 'csv'] as const)
    await writeFile(resolve(source, `${input.spec.basename}.${format}`), input[format]);
  const out = resolve(folder, 'run');
  const run = spawnSync(process.execPath, [cli, '--input-dir', source, '--output-dir', out], { encoding: 'utf8', timeout: 20000 });
  assert.equal(run.status, 2, run.stderr);
  assert.equal(JSON.parse(await readFile(resolve(out, 'validation-report.json'), 'utf8')).status, 'FAIL');
  const dataset = JSON.parse(await readFile(resolve(out, 'unified-research.json'), 'utf8'));
  assert.ok(dataset.records.every((r: { workflowStatus: string; isExecutable: boolean }) => r.workflowStatus === 'DRAFT' && !r.isExecutable));
});

test('CLI resolves directory junctions before enforcing repository output boundaries', async () => {
  const folder = await mkdtemp(resolve(tmpdir(), 'exportready-research-link-'));
  const link = resolve(folder, 'repo-link');
  await symlink(repo, link, process.platform === 'win32' ? 'junction' : 'dir');
  const run = spawnSync(process.execPath, [cli, '--input-dir', folder, '--output-dir', resolve(link, 'forbidden-research-output')],
    { encoding: 'utf8', timeout: 20000 });
  assert.equal(run.status, 1);
  assert.match(run.stderr, /outside the repository/);
});

test('all expected ambiguity warnings have explicit nonblocking triage and ontology impact', () => {
  const result = consolidate(syntheticInputs());
  assert.equal(result.validation.warnings.length, 120);
  assert.deepEqual(result.validation.warningReviewSummary.byClassification, { A: 70, B: 0, C: 50, D: 0 });
  assert.deepEqual(result.validation.warningReviewSummary.bySeverity, { INFO: 50, REVIEW_REQUIRED: 70, BLOCKING: 0 });
  assert.ok(result.validation.warnings.every(w => w.stream === 'IA76-01' && w.review.rootCause && w.review.severity !== 'BLOCKING'));
  assert.equal(result.validation.warnings.filter(w => !w.review.affectsOntologyMapping).length, 10);
});

test('generic regulatory words, whole-part citations and overview URLs do not enter the primary queue', () => {
  const report = findOverlaps(researchPair({ topic: 'SYNTHETIC FDA device regulation requirement', exactSection: '21 CFR Part 820',
    sourceUrl: 'https://example.invalid/overview', englishExplanation: 'SYNTHETIC QMSR registration listing' }, {
    topic: 'SYNTHETIC FDA regulation device requirement', exactSection: '21 CFR Part 820',
    sourceUrl: 'https://example.invalid/overview', englishExplanation: 'SYNTHETIC QMSR registration listing',
  }));
  assert.equal(report.primaryReviewCount, 0);
  assert.equal(report.lowConfidenceCandidates.length, 1);
  assert.equal(report.lowConfidenceCandidates[0]!.confidence, 'LOW');
});

test('510(k) exemption comparisons retain high priority from specific section plus focused topic', () => {
  const report = findOverlaps(researchPair({ topic: 'SYNTHETIC 510(k) exemption conditions', exactSection: '21 CFR 878.4800(b)',
    sourceUrl: 'https://example.invalid/classification' }, { topic: 'SYNTHETIC Class I 510(k) exemption limitations',
    exactSection: '21 CFR 878.4800(a)-(b); 21 CFR 878.9', sourceUrl: 'https://example.invalid/registration' }));
  assert.equal(report.rankingCounts.HIGH, 1);
  assert.ok(report.candidates[0]!.reasons.some(r => r.code === 'SHARED_PRIMARY_CFR_SECTION' && r.value === '21 CFR 878.4800'));
});

test('QMSR applicability and design-control comparisons retain priority without treating all QMSR topics as equal', () => {
  const common = { exactSection: '21 CFR 820.10(a),(c)', sourceUrl: 'https://example.invalid/qmsr' };
  const applicability = findOverlaps(researchPair({ ...common, topic: 'SYNTHETIC QMSR applicability' }, {
    ...common, exactSection: '21 CFR 820.10(a),(b)', topic: 'SYNTHETIC Class I QMSR applicability',
  }));
  assert.equal(applicability.rankingCounts.HIGH, 1);
  const design = findOverlaps(researchPair({ ...common, topic: 'SYNTHETIC QMSR applicability' }, {
    ...common, exactSection: '21 CFR 820.10(c)', topic: 'SYNTHETIC design and development controls',
  }));
  assert.equal(design.rankingCounts.MEDIUM, 1);
  const unrelated = findOverlaps(researchPair({ ...common, exactSection: '21 CFR 820.35', topic: 'SYNTHETIC quality records' }, {
    ...common, exactSection: '21 CFR 820.45', topic: 'SYNTHETIC labeling packaging',
  }));
  assert.equal(unrelated.primaryReviewCount, 0);
});

test('product code or a background cross-reference alone cannot establish primary overlap', () => {
  const report = findOverlaps(researchPair({ topic: 'SYNTHETIC GEN manufacturing', sourceUrl: 'https://example.invalid/a',
    originalReviewNotes: 'SYNTHETIC 21 CFR 820.10 reference only' }, {
    topic: 'SYNTHETIC GEN listing', sourceUrl: 'https://example.invalid/b', originalReviewNotes: 'SYNTHETIC 21 CFR 820.10 reference only',
  }));
  assert.equal(report.primaryReviewCount, 0);
  assert.equal(report.lowConfidenceCandidates.length, 1);
});

test('explicit alert identity plus focused QSR history retains cross-stream review', () => {
  const report = findOverlaps(researchPair({ topic: 'SYNTHETIC manufacturer QSR compliance', sourceTitle: 'SYNTHETIC Import Alert 76-01',
    sourceUrl: 'https://example.invalid/alert' }, { topic: 'SYNTHETIC Historical QSR vs QMSR in Import Alert 76-01',
    sourceUrl: 'https://example.invalid/qmsr' }));
  assert.equal(report.rankingCounts.MEDIUM, 1);
});

test('same meaningful source section ranks above generic sections while preserving distinct product scope', () => {
  const report = findOverlaps(researchPair({ topic: 'SYNTHETIC LRW', sourceUrl: 'https://example.invalid/s', exactSection: 'Paragraph 2' }, {
    topic: 'SYNTHETIC HTD', sourceUrl: 'https://example.invalid/s', exactSection: ' Paragraph  2 ',
  }));
  assert.equal(report.rankingCounts.HIGH, 1);
  assert.equal(report.candidates[0]!.legalConflict, 'UNDETERMINED');
  const generic = findOverlaps(researchPair({ sourceUrl: 'https://example.invalid/s', exactSection: 'Overview' }, {
    sourceUrl: 'https://example.invalid/s', exactSection: 'Overview',
  }));
  assert.equal(generic.primaryReviewCount, 0);
});

test('JSON duplicate keys and numeric loss fail explicitly, including escaped-key duplicates', () => {
  for (const source of ['{"findings":[],"findings":[]}', '{"id":1,"\\u0069d":2}',
    '{"value":9007199254740993}', '{"value":1e999}', '{"value":1e-999}', '{"value":-0}',
    '{"value":0.1234567890123456789}']) assert.throws(() => parseResearchJson(source, 'SYNTHETIC.json'), /duplicate|precision/);
  assert.deepEqual(parseResearchJson('{"value":1.00,"nested":{"value":1e3},"text":"{not a key}"}', 'SYNTHETIC.json'),
    { value: 1, nested: { value: 1000 }, text: '{not a key}' });
});

test('CSV typed canonical JSON distinguishes null, literal null, arrays and neutralized spreadsheet text', () => {
  const inputs = syntheticInputs(), document = JSON.parse(inputs[0]!.json.toString());
  document.findings[0].explanation_en = 'null';
  document.findings[0].topic = '=SYNTHETIC()';
  inputs[0] = pairFor(inputs[0]!.spec, document);
  const result = consolidate(inputs), rows = parseCsv(result.exportCsv), column = rows[0]!.indexOf('canonical_json');
  for (const [index, record] of result.dataset.records.entries()) assert.deepEqual(JSON.parse(rows[index + 1]![column]!), record.canonical);
  assert.equal(JSON.parse(rows[1]![column]!).conditions, null);
  assert.equal(JSON.parse(rows[1]![column]!).englishExplanation, 'null');
  assert.equal(rows[1]![rows[0]!.indexOf('topic')], "'=SYNTHETIC()");
});

test('lost-field accounting counts changed values and missing empty containers rather than failed documents', () => {
  assert.equal(changedOriginalFields({ a: 1, b: 2, nested: { c: 'SYNTHETIC' } }, { a: 1, b: 3 }), 2);
  assert.equal(changedOriginalFields({ a: [], b: {} }, {}), 2);
  assert.equal(changedOriginalFields({ a: [] }, { a: [] }), 0);
});

test('missing source titles block validation without inventing a source name', () => {
  const inputs = syntheticInputs(), document = JSON.parse(inputs[0]!.json.toString());
  delete document.findings[0].official_source_title;
  inputs[0] = pairFor(inputs[0]!.spec, document);
  const result = consolidate(inputs);
  assert.equal(result.dataset.records[0]!.canonical.sourceTitle, null);
  assert.ok(result.validation.missingEssentialReferences.some(r => 'field' in r && r.field === 'sourceTitle'));
});

test('CLI rejects oversized inputs before creating an output and reports predictable argument/path errors', async () => {
  const folder = await mkdtemp(resolve(tmpdir(), 'exportready-quality-errors-'));
  const source = resolve(folder, 'inputs'); await mkdir(source);
  await writeFile(resolve(source, `${STREAMS[0]!.basename}.json`), Buffer.alloc(10 * 1024 * 1024 + 1, 32));
  const run = (args: string[]) => spawnSync(process.execPath, [cli, ...args], { encoding: 'utf8', timeout: 20000 });
  const oversized = run(['--input-dir', source, '--output-dir', resolve(folder, 'out')]);
  assert.equal(oversized.status, 1); assert.match(oversized.stderr, /exceeds 10 MiB/);
  assert.deepEqual((await readdir(folder)).sort(), ['inputs']);
  assert.match(run(['--unknown-option']).stderr, /Invalid command-line options/);
  assert.match(run(['--input-dir', source, '--output-dir', resolve(folder, 'missing', 'out')]).stderr, /parent does not exist/);
  assert.match(run(['--input-dir', source, '--output-dir', resolve(folder, 'out'), '--generated-at', '2026-02-30T00:00:00Z']).stderr, /valid UTC/);
});

test('overlap evidence field locators distinguish CFR 820.1 from 820.10', () => {
  const report = findOverlaps(researchPair({ topic: 'SYNTHETIC scope', exactSection: '21 CFR 820.1',
    sourceUrl: 'https://example.invalid/title-21/section-820.10' }, { topic: 'SYNTHETIC applicability', exactSection: '21 CFR 820.1' }));
  const reason = report.candidates[0]!.reasons.find(r => r.code === 'SHARED_PRIMARY_CFR_SECTION' && r.value === '21 CFR 820.1')!;
  assert.deepEqual(reason.leftFields, ['exactSection']);
});

test('separately supplied passage and unclassified evidence are preserved without a misleading missing-passage warning', () => {
  const inputs = syntheticInputs(), document = JSON.parse(inputs[0]!.json.toString());
  document.findings[0].original_source_passage = 'SYNTHETIC separately reported passage';
  inputs[0] = pairFor(inputs[0]!.spec, document);
  const result = consolidate(inputs);
  assert.equal(result.dataset.records[0]!.canonical.originalSourcePassage, document.findings[0].original_source_passage);
  assert.ok(!result.validation.warnings.some(w => w.recordKey === 'IA76-01:1' &&
    ((w.code === 'MISSING_CANONICAL_FIELD' && w.field === 'originalSourcePassage') || w.message.includes('remains unresolved'))));
});
