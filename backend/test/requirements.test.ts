import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, mkdir, writeFile, readFile, symlink, rm } from 'node:fs/promises';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { buildRequirements, safeRelativePath } from '../src/research/requirements.js';
import { REQUIREMENT_SCHEMA, validateSchema } from '../src/research/requirements-schema.js';
import { array, object, type Data } from '../src/research/corrections.js';
import { stableJson, sha256 } from '../src/research/consolidate.js';
import { parseCsv } from '../src/research/csv.js';
import { requirementFixture, known } from './fixtures/requirements.js';

const record = (r: Data) => object(array(r.records)[0]);
function changed(fn: (r: Data) => void, binding = false) { const f = requirementFixture(binding); fn(f.recipe);
  return { ...f.input, recipe: stableJson(f.recipe) }; }

test('register: 42 findings, 79 individual holds, 11 questions, two pairs and 14 families survive many-to-one extraction', () => {
  const f = requirementFixture(), before = stableJson(f), r = buildRequirements(f.input);
  assert.equal(r.dataset.records.length, 1); assert.equal(r.coverage.findingCoverage.length, 42);
  assert.equal(r.heldReviews.length, 79); assert.equal(r.unresolved.openQuestions.length, 11);
  assert.equal(r.unresolved.preservedUnresolvedPairs.length, 2); assert.equal(r.coverage.provisionalFamilyReviews.length, 14);
  assert.equal(stableJson(f), before); validateSchema(r.dataset, REQUIREMENT_SCHEMA);
  assert.equal(r.validation.approvedRules, 0); assert.equal(r.validation.executableRules, 0);
});
test('register: approved/executable/unknown hidden fields are refused', () => {
  for (const fn of [(r: Data) => { record(r).isExecutable = true; }, (r: Data) => { record(r).publicationAllowed = true; },
    (r: Data) => { record(r).regulatoryApprovalStatus = 'APPROVED'; }, (r: Data) => { record(r).surprise = true; }])
    assert.throws(() => buildRequirements(changed(fn)));
});
test('register: binding force requires inspected binding authority, never project or guidance authority', () => {
  assert.equal(buildRequirements(requirementFixture(true).input).validation.recordCount, 1);
  assert.throws(() => buildRequirements(changed(r => { record(r).recordType = 'BINDING_OBLIGATION'; record(r).normativeForce = 'BINDING_IF_APPLICABLE'; })), /mandatory/);
  assert.throws(() => buildRequirements(changed(r => {
    object(array(r.sources).find(s => object(s).sourceId === 'SYNTHETIC-BINDING')).verificationStatus = 'LOCATOR_ONLY';
  }, true)));
});
test('register: suggestions cannot silently become legally required evidence', () => {
  assert.throws(() => buildRequirements(changed(r => { record(r).legallyRequiredEvidence = known(['SYNTHETIC suggested file']); })), /mandatory evidence/);
});
test('register: unknown, unresolved and not-applicable values stay distinct; known exceptions cannot be empty', () => {
  for (const state of ['UNKNOWN', 'UNRESOLVED', 'NOT_APPLICABLE']) {
    const r = buildRequirements(changed(r => { record(r).exceptions = { state, value: null, reason: 'SYNTHETIC distinction.' }; }));
    assert.equal(object(r.dataset.records[0]!.exceptions).state, state);
  }
  assert.throws(() => buildRequirements(changed(r => { record(r).exceptions = known([]); })));
  assert.throws(() => buildRequirements(changed(r => { record(r).exceptions = { state: 'UNKNOWN', value: [], reason: 'SYNTHETIC' }; })));
});
test('register: omitted, duplicate and non-bidirectional finding coverage fail', () => {
  for (const fn of [(r: Data) => { array(r.coverage).pop(); }, (r: Data) => { array(r.coverage).push(array(r.coverage)[0]); },
    (r: Data) => { object(array(r.coverage)[0]).recordIds = []; }]) assert.throws(() => buildRequirements(changed(fn)), /coverage/i);
});
test('register: every held field needs one exact original-value disposition', () => {
  for (const fn of [(r: Data) => { array(r.heldReviews).pop(); }, (r: Data) => { array(r.heldReviews).push(array(r.heldReviews)[0]); },
    (r: Data) => { object(array(r.heldReviews)[0]).originalValueSha256 = '0'.repeat(64); }]) assert.throws(() => buildRequirements(changed(fn)), /held|Held/);
});
test('register: no automatic restoration of an unreviewed translation', () => {
  const f = requirementFixture(), corrected = JSON.parse(f.input.corrected), report = JSON.parse(f.input.report);
  corrected.records[0].currentDraft.heldAssertions[0].field = 'explanation_roman_urdu';report.appliedAmendments[0].field = 'explanation_roman_urdu';
  const h = object(array(f.recipe.heldReviews)[0]);h.field = 'explanation_roman_urdu';h.disposition = 'SUPPORTED_DRAFT_RESTORATION';h.proposedDraftValue = known('SYNTHETIC translation');
  const input = { ...f.input, corrected: stableJson(corrected), report: stableJson(report) };
  Object.assign(object(f.recipe.inputHashes), { corrected: sha256(input.corrected), report: sha256(input.report) });
  assert.throws(() => buildRequirements({ ...input, recipe: stableJson(f.recipe) }), /translation/);
});
test('register: fabricated ISO clauses and wrong editions are rejected', () => {
  const set = (r: Data, clause: string, edition = 'ISO 13485:2016') => { record(r).isoReferences = [{ edition, clause,
    sourceId: 'SYNTHETIC-BINDING', section: 'SYNTHETIC section', referenceOnly: true, standardTextIncluded: false }]; };
  assert.equal(buildRequirements(changed(r => set(r, '7.3'), true)).dataset.records.length, 1);
  assert.throws(() => buildRequirements(changed(r => set(r, '99.99'), true)), /ISO/);
  assert.throws(() => buildRequirements(changed(r => set(r, '7.3', 'ISO 13485:2099'), true)));
});
test('register: all original questions, pairs and correction links remain mandatory provenance', () => {
  assert.throws(() => buildRequirements(changed(r => { record(r).relatedQuestionIds = []; })), /Question/);
  assert.throws(() => buildRequirements(changed(r => { record(r).relatedCorrectionIds = []; })), /Correction/);
  const f = requirementFixture(), report = JSON.parse(f.input.report);report.preservedUnresolvedPairs.pop();
  const input = { ...f.input, report: stableJson(report) };object(f.recipe.inputHashes).report = sha256(input.report);
  assert.throws(() => buildRequirements({ ...input, recipe: stableJson(f.recipe) }), /pair/);
});
test('register: unique semantic identities and source/section/relationship closure are checked', () => {
  for (const fn of [(r: Data) => { array(r.records).push(record(r)); },
    (r: Data) => { object(array(record(r).sourceReferences)[0]).section = 'SYNTHETIC nonexistent section'; },
    (r: Data) => { record(r).relationships = [{ type: 'DEPENDS_ON', targetId: 'SYNTHETIC-MISSING' }]; },
    (r: Data) => { object(array(r.familyReviews)[0]).recordIds = ['SYNTHETIC-MISSING']; }]) assert.throws(() => buildRequirements(changed(fn)));
});
test('register: changed input hashes fail before any output', () => {
  const f = requirementFixture();assert.throws(() => buildRequirements({ ...f.input, corrected: f.input.corrected + '\n' }), /hash precondition/);
});
test('register: an explicit dependency cycle is rejected without confusing ordinary related links', () => {
  const f = requirementFixture(), first = record(f.recipe), second = JSON.parse(JSON.stringify(first));
  second.id = 'SYNTHETIC-RR-TWO';second.semanticKey = 'SYNTHETIC-TWO';
  first.relationships = [{ type: 'DEPENDS_ON', targetId: second.id }];
  second.relationships = [{ type: 'DEPENDS_ON', targetId: first.id }];
  array(f.recipe.records).push(second);
  for (const c of array(f.recipe.coverage).map(object)) c.recordIds = [first.id, second.id];
  assert.throws(() => buildRequirements({ ...f.input, recipe: stableJson(f.recipe) }), /Cyclic/);
  second.relationships = [{ type: 'RELATED_TO', targetId: first.id }];
  assert.equal(buildRequirements({ ...f.input, recipe: stableJson(f.recipe) }).dataset.records.length, 2);
});
test('register: unverified classification and renamed primary authority cannot gain criterion force', () => {
  assert.throws(() => buildRequirements(changed(r => {
    record(r).recordType = 'CLASSIFICATION_CRITERION';record(r).normativeForce = 'SOURCE_DERIVED_CRITERION';
  })), /classification/);
  assert.throws(() => buildRequirements(changed(r => { record(r).authorityCategory = 'BINDING_REGULATION'; })), /classification mismatch/);
});
test('register: calendar dates, authority locators and unsafe filenames fail closed', () => {
  assert.throws(() => buildRequirements(changed(r => { r.preparedDate = '2026-02-30'; })), /calendar/);
  assert.throws(() => buildRequirements(changed(r => { object(array(r.sources)[1]).canonicalUrl = known('https://localhost/private'); })), /locator/);
  for (const s of ['../secret', '/absolute', 'a\\b', 'C:/secret', 'a/../b', 'NUL.txt', 'a:stream']) assert.throws(() => safeRelativePath(s));
});
test('register: shuffled review arrays export deterministically and formula text stays inert in readable CSV', () => {
  const f = requirementFixture();record(f.recipe).title = '=SYNTHETIC()';const first = buildRequirements({ ...f.input, recipe: stableJson(f.recipe) });
  for (const k of ['sources', 'coverage', 'heldReviews', 'familyReviews']) array(f.recipe[k]).reverse();
  assert.deepEqual(buildRequirements({ ...f.input, recipe: stableJson(f.recipe) }), first);
  const rows = parseCsv(first.csv);assert.equal(rows[1]![2], "'=SYNTHETIC()");
  assert.deepEqual(JSON.parse(rows[1]![3]!), first.dataset.records[0]);
});
test('register CLI: reproducible new outputs, readback manifests, input preservation, tampering and junction boundaries', async () => {
  const root = await mkdtemp(join(tmpdir(), 'exportready-register-synthetic-'));
  try {
    const corrected = join(root, 'corrected'), review = join(root, 'review'), bundle = join(root, 'bundle');
    for (const p of [corrected, review, bundle]) await mkdir(p);await mkdir(join(bundle, 'captures'));
    const f = requirementFixture();
    for (const [path, data] of [[join(corrected, 'corrected-research.json'), f.input.corrected],
      [join(corrected, 'correction-application-report.json'), f.input.report], [join(review, 'reconciliation-register.json'), f.input.reconciliation],
      [join(review, 'provisional-requirement-map.json'), f.input.families], [join(bundle, 'authoring-recipe.json'), f.input.recipe],
      [join(bundle, 'REQUIREMENT_EXTRACTION_METHODOLOGY.md'), '# Extraction methodology\n' + 'SYNTHETIC scope and review methodology. '.repeat(30)],
      [join(bundle, 'captures', 'synthetic.txt'), 'SYNTHETIC capture']] as const) await writeFile(path, data);
    const cli = fileURLToPath(new URL('../scripts/build-requirements-register.js', import.meta.url));
    const args = [cli, '--corrected-dir', corrected, '--review-dir', review, '--bundle-dir', bundle];
    const run = (out: string) => execFileSync(process.execPath, [...args, '--output-dir', out], { encoding: 'utf8', stdio: 'pipe', timeout: 20000 });
    const a = join(root, 'a'), b = join(root, 'b');run(a);run(b);
    const replay = join(root, 'self-contained-replay');
    execFileSync(process.execPath, [cli, '--corrected-dir', join(a, 'inputs'), '--review-dir', join(a, 'inputs'),
      '--bundle-dir', a, '--output-dir', replay], { encoding: 'utf8', stdio: 'pipe', timeout: 20000 });
    const manifest = JSON.parse(await readFile(join(a, 'preservation-manifest.json'), 'utf8'));
    assert.equal(manifest.selfHashIncluded, false);
    for (const [name, entry] of Object.entries(manifest.outputs)) {
      const bytes = await readFile(join(a, name));assert.equal(sha256(bytes), (entry as { sha256: string }).sha256);
      assert.deepEqual(bytes, await readFile(join(b, name)));
      assert.deepEqual(bytes, await readFile(join(replay, name)));
    }
    assert.deepEqual(await readFile(join(a, 'preservation-manifest.json')), await readFile(join(b, 'preservation-manifest.json')));
    assert.throws(() => run(a), /exists/);assert.throws(() => run(join(corrected, 'nested')), /overlaps/);
    await symlink(corrected, join(root, 'alias'), 'junction');assert.throws(() => run(join(root, 'alias', 'nested')), /overlaps/);
    assert.equal(await readFile(join(corrected, 'corrected-research.json'), 'utf8'), f.input.corrected);
    const outside = join(root, 'outside');await mkdir(outside);await writeFile(join(outside, 'synthetic.txt'), 'SYNTHETIC capture');
    await symlink(outside, join(bundle, 'captures', 'escape'), 'junction');
    for (const s of array(f.recipe.sources).map(object)) object(array(s.captureFiles)[0]).path = 'captures/escape/synthetic.txt';
    await writeFile(join(bundle, 'authoring-recipe.json'), stableJson(f.recipe));
    assert.throws(() => run(join(root, 'escaped-output')), /escapes/);
    await writeFile(join(bundle, 'authoring-recipe.json'), f.input.recipe);
    await writeFile(join(bundle, 'captures', 'synthetic.txt'), 'SYNTHETIC tampered');assert.throws(() => run(join(root, 'c')), /hash\/size/);
  } finally {
    assert(root.startsWith(join(tmpdir(), 'exportready-register-synthetic-')));
    await rm(root, { recursive: true, force: true });
  }
});
