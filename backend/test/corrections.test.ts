import assert from 'node:assert/strict';
import { test } from 'node:test';
import { mkdtemp, mkdir, readFile, writeFile, rm, symlink } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { applyCorrections, CURRENT_FIELDS, DRAFT_REVIEW, OVERLAY_SCHEMA, CORRECTION_IDS, parse, object, array,
  type Data } from '../src/research/corrections.js';
import { consolidate, sha256, stableJson } from '../src/research/consolidate.js';
import { parseCsv } from '../src/research/csv.js';
import { syntheticInputs } from './fixtures/research.js';

function fixture() {
  const inputs = syntheticInputs(), result = consolidate(inputs), fid = result.dataset.records[0]!.canonical.findingId as string;
  const original = result.dataset.records[0]!.originalRecord;
  const register = { openQuestions: Array.from({ length: 11 }, (_, i) => ({ questionId: `SYNTHETIC-Q${i}`,
    findingIds: [fid], question: 'SYNTHETIC unresolved research', blocksAffectedApprovedRulePublication: true })),
    overlapReviews: [{ findingIds: [fid, 'SYNTHETIC_CLS_1'], relationshipClassification: 'UNRESOLVED' }] };
  const proposals = { corrections: CORRECTION_IDS.map(correctionId => ({ correctionId, findingIds: [fid] })) };
  const sources = { sources: [{ sourceId: 'SYNTHETIC-SOURCE', officialUrl: 'https://unblock.federalregister.gov/',
    durableCapture: { requestedUrl: 'https://www.ecfr.gov/current/title-21/section-820.1', status: 'SYNTHETIC_BLOCKED_ACCESS' },
    relevantSection: 'SYNTHETIC reference-only locator', observedVersion: 'SYNTHETIC version', accessDate: '2026-12-07' }] };
  const map = { status: 'PROVISIONAL', approvedForPublication: false, formalRegisterNotCreated: true,
    findingToRequirementCandidates: result.dataset.records.map(r => ({ findingId: r.canonical.findingId })) };
  const strings = { base: stableJson(result.dataset), register: stableJson(register), proposals: stableJson(proposals),
    sources: stableJson(sources), map: stableJson(map) };
  const overlay = { schemaVersion: OVERLAY_SCHEMA, releaseId: 'SYNTHETIC-v1', workflowStatus: 'DRAFT', isExecutable: false,
    reviewStatus: DRAFT_REVIEW, inputHashes: Object.fromEntries(Object.entries(strings).map(([k, v]) => [k, sha256(v)])),
    openQuestions: register.openQuestions,
    correctionDispositions: CORRECTION_IDS.map(correctionId => ({ correctionId, outcome: 'APPLIED_DRAFT',
      reviewStatus: DRAFT_REVIEW, publicationAllowed: false, reason: 'SYNTHETIC change', remainingUncertainty: 'SYNTHETIC pending review' })),
    amendments: CURRENT_FIELDS.filter(f => Object.hasOwn(original, f)).map(field => ({ findingId: fid, field,
      original: { present: true, value: original[field] }, action: field === 'explanation_en' ? 'REPLACE' : 'HOLD',
      correctedDraftValue: field === 'explanation_en' ? 'SYNTHETIC corrected draft' : null,
      correctionIds: [...CORRECTION_IDS], sourceIds: ['SYNTHETIC-SOURCE'], reason: 'SYNTHETIC combined qualification',
      remainingUncertainty: 'SYNTHETIC unresolved applicability', reviewStatus: DRAFT_REVIEW, publicationAllowed: false })) };
  const input = { ...strings, overlay: stableJson(overlay) };
  return { input, overlay, result, inputs, fid };
}
function changed(mutate: (overlay: Data) => void) {
  const f = fixture(), overlay = parse(f.input.overlay); mutate(overlay);
  return { ...f.input, overlay: stableJson(overlay) };
}

test('overlay: all 42 identities, complete originals, questions, provisional map and draft-only uses survive', () => {
  const f = fixture(), result = applyCorrections(f.input);
  assert.equal(result.dataset.records.length, 42);
  assert.deepEqual(result.dataset.records.map(r => r.findingId).sort(), f.result.dataset.records.map(r => r.canonical.findingId).sort());
  assert.deepEqual(result.dataset.historicalOriginalDataset, JSON.parse(f.input.base));
  assert.deepEqual(result.questions, JSON.parse(f.input.register).openQuestions);
  assert.deepEqual(result.map, JSON.parse(f.input.map));
  assert(result.dataset.records.every(r => !r.isExecutable && r.workflowStatus === 'DRAFT' && !r.allowedUses.rulePublication));
});
test('overlay: corrected field provenance retains exact value, combined correction IDs and source identities', () => {
  const f = fixture(), r = applyCorrections(f.input).dataset.records.find(r => r.findingId === f.fid)!;
  const field = object(r.currentDraft.fields.explanation_en), p = object(field.provenance), a = object(p.amendment);
  assert.equal(field.value, 'SYNTHETIC corrected draft');
  assert.deepEqual(object(a.original).value, f.result.dataset.records[0]!.originalRecord.explanation_en);
  assert.deepEqual(a.correctionIds, CORRECTION_IDS); assert.deepEqual(a.sourceIds, ['SYNTHETIC-SOURCE']);
  assert.equal(field.reliableConclusion, false);
});
test('overlay: held translation/labels/evidence never leak into current values; history remains recoverable', () => {
  const f = fixture(), r = applyCorrections(f.input).dataset.records.find(r => r.findingId === f.fid)!;
  assert.equal(r.currentDraft.fields.explanation_roman_urdu, undefined);
  assert.equal(r.currentDraft.fields.proposed_kb_labels, undefined);
  assert(r.currentDraft.heldAssertions.some(a => a.field === 'explanation_roman_urdu' && a.allowedAsCurrentConclusion === false));
});
test('overlay: changed original values and missing/null confusion fail preconditions', () => {
  assert.throws(() => applyCorrections(changed(o => { object(array(o.amendments)[0]).original = { present: true, value: 'WRONG' }; })), /precondition/);
  assert.throws(() => applyCorrections(changed(o => { object(object(array(o.amendments)[0]).original).present = false; })), /precondition/);
});
test('overlay: duplicate/conflicting and individually identical field patches are rejected', () => {
  assert.throws(() => applyCorrections(changed(o => array(o.amendments).push(array(o.amendments)[0]))), /Conflicting/);
});
test('overlay: shuffled amendment order gives identical JSON, CSV and reports', () => {
  const f = fixture(), first = applyCorrections(f.input);
  f.overlay.amendments.reverse();
  const second = applyCorrections({ ...f.input, overlay: stableJson(f.overlay) });
  assert.deepEqual(first, second);
  assert.deepEqual(applyCorrections(f.input), first);
});
test('overlay: unknown finding, correction association and source are rejected', () => {
  for (const [key, value, pattern] of [['findingId', 'SYNTHETIC_UNKNOWN', /Unknown amendment finding/],
    ['correctionIds', ['RC-99'], /Unknown correction/], ['sourceIds', ['MISSING'], /source reference/]] as const)
    assert.throws(() => applyCorrections(changed(o => { object(array(o.amendments)[0])[key] = value; })), pattern);
});
test('overlay: executable, approved, protected-field and hidden status overrides are rejected', () => {
  for (const change of [(o: Data) => { o.isExecutable = true; }, (o: Data) => { o.workflowStatus = 'PUBLISHED'; },
    (o: Data) => { o.status = 'APPROVED'; }, (o: Data) => { object(array(o.amendments)[0]).field = 'finding_id'; },
    (o: Data) => { object(array(o.amendments)[0]).publicationAllowed = true; }])
    assert.throws(() => applyCorrections(changed(change)));
});
test('overlay: unresolved questions cannot disappear or lose affected-publication blockers', () => {
  assert.throws(() => applyCorrections(changed(o => { array(o.openQuestions).pop(); })), /unchanged/);
  assert.throws(() => applyCorrections(changed(o => { object(array(o.openQuestions)[0]).blocksAffectedApprovedRulePublication = false; })), /unchanged/);
});
test('overlay: missing dependent fields and held fields with current values fail safe', () => {
  assert.throws(() => applyCorrections(changed(o => { array(o.amendments).pop(); })), /Dependent field/);
  assert.throws(() => applyCorrections(changed(o => {
    const held = array(o.amendments).map(object).find(a => a.action === 'HOLD')!; held.correctedDraftValue = 'SHOULD NOT LEAK';
  })), /Held assertions/);
});
test('overlay: all content hashes bind the exact release; original inputs are never mutated', () => {
  const f = fixture(), snapshot = sha256(stableJson(f));
  applyCorrections(f.input); assert.equal(sha256(stableJson(f)), snapshot);
  for (const key of ['base', 'register', 'proposals', 'sources', 'map'] as const)
    assert.throws(() => applyCorrections({ ...f.input, [key]: f.input[key] + '\n' }), /hash precondition/);
});
test('overlay: canonical citation identity preserves failed access and prior date without claiming verification', () => {
  const source = applyCorrections(fixture().input).sourceRegistry[0]!;
  assert.equal(source.citationIdentity, 'https://www.ecfr.gov/current/title-21/section-820.1');
  assert.equal(source.officialUrl, source.citationIdentity);
  assert.equal(source.priorReviewCitationUrl, 'https://unblock.federalregister.gov/');
  assert.equal(object(source.actualAccessMethod).status, 'SYNTHETIC_BLOCKED_ACCESS');
  assert.equal(source.accessedAgainByThisTool, false);
  assert.equal(object(source).accessDate, '2026-12-07');
});
test('overlay: blocked dispositions cannot supply an active amendment', () => {
  assert.throws(() => applyCorrections(changed(o => {
    object(array(o.correctionDispositions)[0]).outcome = 'BLOCKED_INSUFFICIENT_SUPPORT';
  })), /Blocked correction/);
});
test('overlay: insufficient support may hold every dependent field without asserting a replacement', () => {
  const f = fixture(), o = parse(f.input.overlay);
  for (const d of array(o.correctionDispositions).map(object)) d.outcome = 'BLOCKED_INSUFFICIENT_SUPPORT';
  for (const a of array(o.amendments).map(object)) { a.action = 'HOLD'; a.correctedDraftValue = null; }
  const r = applyCorrections({ ...f.input, overlay: stableJson(o) }).dataset.records.find(r => r.findingId === f.fid)!;
  assert.deepEqual(r.currentDraft.fields, {});
  assert(r.currentDraft.heldAssertions.length > 0);
  assert.equal(r.allowedUses.rulePublication, false);
});
test('overlay: an added field records absence separately and refuses a fabricated original null', () => {
  const f = fixture(), o = parse(f.input.overlay);
  const template = object(array(o.amendments)[0]);
  array(o.amendments).push({ ...template, field: 'responsible_actor', original: { present: false, value: null },
    action: 'REPLACE', correctedDraftValue: 'SYNTHETIC pending actor' });
  const r = applyCorrections({ ...f.input, overlay: stableJson(o) }).dataset.records.find(r => r.findingId === f.fid)!;
  assert.equal(object(r.currentDraft.fields.responsible_actor).value, 'SYNTHETIC pending actor');
  object(object(array(o.amendments).at(-1)).original).present = true;
  assert.throws(() => applyCorrections({ ...f.input, overlay: stableJson(o) }), /precondition/);
});
test('overlay: typed CSV exactly reconstructs each corrected record including nulls and multiline provenance', () => {
  const result = applyCorrections(fixture().input), rows = parseCsv(result.csv);
  assert.equal(rows.length, 43);
  assert.deepEqual(rows.slice(1).map(row => JSON.parse(row[4]!)), result.dataset.records);
});
test('overlay CLI: real filesystem pipeline, immutable originals, deterministic outputs, existing output and tampered-input refusal', async () => {
  const root = await mkdtemp(join(tmpdir(), 'exportready-overlay-test-'));
  const f = fixture(), base = join(root, 'base'), review = join(root, 'review'), originals = join(root, 'originals'), recipe = join(root, 'recipe');
  try {
    for (const dir of [base, review, originals, recipe, join(base, 'original-inputs')]) await mkdir(dir);
    const manifestSources = [];
    for (const i of f.inputs) {
      const entries: Data = {};
      for (const ext of ['json', 'csv'] as const) {
        const name = `${i.spec.basename}.${ext}`, bytes = i[ext];
        await writeFile(join(originals, name), bytes); await writeFile(join(base, 'original-inputs', name), bytes);
        entries[ext] = { filename: name, sha256: sha256(bytes) };
      }
      manifestSources.push(entries);
    }
    await writeFile(join(base, 'unified-research.json'), f.input.base);
    await writeFile(join(base, 'validation-report.json'), stableJson({ errors: [], totalFindings: 42, originalFilesUnchanged: true, approvedRegulatoryRules: 0 }));
    await writeFile(join(base, 'source-manifest.json'), stableJson({ normalizedContentSha256: sha256(f.input.base), sources: manifestSources }));
    for (const [key, name] of [['register', 'reconciliation-register.json'], ['proposals', 'correction-proposals.json'],
      ['sources', 'source-review.json'], ['map', 'provisional-requirement-map.json']] as const) await writeFile(join(review, name), f.input[key]);
    await writeFile(join(recipe, 'overlay.json'), f.input.overlay);
    const cli = fileURLToPath(new URL('../scripts/apply-research-corrections.js', import.meta.url));
    const args = [cli, '--base-dir', base, '--review-dir', review, '--original-dir', originals, '--overlay', join(recipe, 'overlay.json')];
    const run = (out: string) => execFileSync(process.execPath, [...args, '--output-dir', out], { encoding: 'utf8', stdio: 'pipe' });
    run(join(root, 'out1')); run(join(root, 'out2'));
    for (const name of ['corrected-research.json', 'corrected-research.csv', 'correction-overlay.json', 'source-reference-register.json'])
      assert.deepEqual(await readFile(join(root, 'out1', name)), await readFile(join(root, 'out2', name)));
    assert.throws(() => run(join(root, 'out1')), /already exists/);
    assert.throws(() => run(join(base, 'nested')), /overlaps/);
    await symlink(base, join(root, 'base-link'), 'junction');
    assert.throws(() => run(join(root, 'base-link', 'nested')), /overlaps/);
    for (const i of f.inputs) for (const ext of ['json', 'csv'] as const)
      assert.equal(sha256(await readFile(join(originals, `${i.spec.basename}.${ext}`))), sha256(i[ext]));
    await writeFile(join(originals, `${f.inputs[0]!.spec.basename}.json`), 'tampered');
    assert.throws(() => run(join(root, 'out3')), /Original hash mismatch/);
  } finally {
    // Exact freshly generated test directory only; no user data or development DB.
    assert(root.startsWith(join(tmpdir(), 'exportready-overlay-test-')));
    await rm(root, { recursive: true, force: true });
  }
});
