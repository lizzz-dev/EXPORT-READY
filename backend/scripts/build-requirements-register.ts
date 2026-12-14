import { open, realpath, mkdir, writeFile } from 'node:fs/promises';
import { resolve, dirname, basename, relative, sep, isAbsolute } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import { buildRequirements, safeRelativePath, type RegisterInputs } from '../src/research/requirements.js';
import { REQUIREMENT_SCHEMA } from '../src/research/requirements-schema.js';
import { array, object } from '../src/research/corrections.js';
import { MAX_INPUT_BYTES, sha256, stableJson } from '../src/research/consolidate.js';

const within = (child: string, parent: string) => { const part = relative(parent, child);
  return part === '' || (!part.startsWith(`..${sep}`) && part !== '..' && !isAbsolute(part)); };
async function read(path: string) {
  const handle = await open(path, 'r');
  try {
    const stat = await handle.stat();
    if (!stat.isFile() || stat.size > MAX_INPUT_BYTES) throw new Error('Expected bounded regular input, at most 10 MiB.');
    const b = Buffer.alloc(stat.size + 1); let offset = 0;
    while (offset < b.length) { const r = await handle.read(b, offset, b.length - offset, null); if (!r.bytesRead) break; offset += r.bytesRead; }
    if (offset !== stat.size) throw new Error('Input changed during bounded read.');
    return b.subarray(0, offset);
  } finally { await handle.close(); }
}
const decode = (b: Buffer) => new TextDecoder('utf-8', { fatal: true }).decode(b);
async function run() {
  const { values } = parseArgs({ strict: true, allowPositionals: false, options: {
    'corrected-dir': { type: 'string' }, 'review-dir': { type: 'string' }, 'bundle-dir': { type: 'string' },
    'output-dir': { type: 'string' }, help: { type: 'boolean' },
  } });
  if (values.help) { console.log('Offline DRAFT register; no network or database.\n' +
    'node dist/scripts/build-requirements-register.js --corrected-dir <release> --review-dir <reconciliation> ' +
    '--bundle-dir <external recipe/captures/methodology> --output-dir <NEW external folder>'); return; }
  for (const k of ['corrected-dir', 'review-dir', 'bundle-dir', 'output-dir'] as const)
    if (!values[k]) throw new Error('Missing required option; use --help.');
  const corrected = await realpath(resolve(values['corrected-dir']!)), review = await realpath(resolve(values['review-dir']!));
  const bundle = await realpath(resolve(values['bundle-dir']!));
  const requested = resolve(values['output-dir']!), out = resolve(await realpath(dirname(requested)), basename(requested));
  const repo = await realpath(fileURLToPath(new URL('../../../', import.meta.url)));
  for (const boundary of [repo, corrected, review, bundle])
    if (within(out, boundary) || within(boundary, out)) throw new Error('Output overlaps repository/input boundary.');
  if (within(bundle, repo)) throw new Error('Real research bundle must be external.');
  const inputs = new Map<string, { path: string; bytes: Buffer }>(); let total = 0;
  const get = async (name: string, path: string) => {
    const bytes = await read(path); total += bytes.length;
    if (total > 128 * 1024 * 1024 || inputs.size >= 250) throw new Error('Input bundle exceeds total file/byte bounds.');
    inputs.set(name, { path, bytes }); return decode(bytes);
  };
  const input: RegisterInputs = {
    corrected: await get('corrected-research.json', resolve(corrected, 'corrected-research.json')),
    report: await get('correction-application-report.json', resolve(corrected, 'correction-application-report.json')),
    reconciliation: await get('reconciliation-register.json', resolve(review, 'reconciliation-register.json')),
    families: await get('provisional-requirement-map.json', resolve(review, 'provisional-requirement-map.json')),
    recipe: await get('authoring-recipe.json', resolve(bundle, 'authoring-recipe.json')),
  };
  const methodology = await get('REQUIREMENT_EXTRACTION_METHODOLOGY.md', resolve(bundle, 'REQUIREMENT_EXTRACTION_METHODOLOGY.md'));
  if (!methodology.includes('Extraction methodology') || methodology.length < 500) throw new Error('Missing substantive extraction methodology.');
  const result = buildRequirements(input);
  // Read and pin captured evidence; no filename may escape the resolved external bundle.
  const captures = new Map<string, { path: string; bytes: Buffer }>();
  for (const s of result.sources) for (const entry of array(s.captureFiles).map(object)) {
    const name = safeRelativePath(entry.path);
    if (!name.startsWith('captures/')) throw new Error('Source evidence must stay under captures/.');
    const path = await realpath(resolve(bundle, name));
    if (!within(path, bundle) || within(path, repo)) throw new Error('Capture escapes external bundle.');
    if (captures.has(name)) {
      const existing = captures.get(name)!;
      if (sha256(existing.bytes) !== entry.sha256 || existing.bytes.length !== entry.bytes) throw new Error('Conflicting capture references.');
      continue;
    }
    const bytes = await read(path); total += bytes.length;
    if (total > 128 * 1024 * 1024 || inputs.size + captures.size >= 250) throw new Error('Capture bundle exceeds total bounds.');
    if (sha256(bytes) !== entry.sha256 || bytes.length !== entry.bytes) throw new Error('Capture hash/size mismatch.');
    captures.set(name, { path, bytes });
  }
  const unchanged = async () => {
    for (const entry of [...inputs.values(), ...captures.values()])
      if (sha256(await read(entry.path)) !== sha256(entry.bytes)) throw new Error('Input changed; new output is not accepted.');
  };
  await unchanged();
  await mkdir(out); // No overwrite, including existing files, directories and junctions.
  const save = async (name: string, bytes: string | Buffer) => {
    const destination = resolve(out, name); await mkdir(dirname(destination), { recursive: true });
    await writeFile(destination, bytes, { flag: 'wx' });
    if (sha256(await read(destination)) !== sha256(bytes)) throw new Error('Output readback hash mismatch.');
  };
  for (const [name, entry] of inputs) await save(`inputs/${name}`, entry.bytes);
  for (const [name, entry] of captures) await save(name, entry.bytes);
  const artifacts: Record<string, string> = {
    'regulatory-requirements.json': stableJson(result.dataset), 'regulatory-requirements.csv': result.csv,
    'requirement-schema.json': stableJson(REQUIREMENT_SCHEMA), 'REQUIREMENT_EXTRACTION_METHODOLOGY.md': methodology,
    'authoring-recipe.json': input.recipe,
    'held-field-review.json': stableJson({ status: 'DRAFT', independentReviewStatus: 'PENDING', reviews: result.heldReviews }),
    'held-field-review.csv': result.heldCsv, 'source-reference-register.json': stableJson({ sources: result.sources,
      sourceInspectionIsNotLegalApproval: true }), 'finding-requirement-coverage.json': stableJson(result.coverage),
    'unresolved-regulatory-questions.json': stableJson(result.unresolved),
    'validation-report.json': stableJson({ ...result.validation, capturedFileHashesVerified: true,
      inputHashesUnchanged: true, jsonCsvConsistent: true }),
    'SPRINT_1D_QUALITY_GATE.md': '# Sprint 1D technical quality gate\n\n' +
      '**PASS WITH LIMITATIONS: structural draft register only.**\n\n' +
      `Records: ${result.validation.recordCount}; findings accounted: ${result.validation.findingCoverageCount}; ` +
      `held-field dispositions: ${result.validation.heldFieldDispositionCount}; families reviewed: ${result.validation.provisionalFamiliesReviewed}.\n\n` +
      `Prior unresolved questions: ${result.validation.unresolvedQuestionCount}; unresolved pairs: ${result.validation.unresolvedPairCount}. ` +
      'No prior issue is declared resolved. Approved/executable rules: zero.\n\n' +
      'Authority/link/count/hash and typed JSON/CSV gates passed. Source support is recorded per item; inaccessible or dated ' +
      'sources do not become verified law. Regulatory completeness, amendment/SKU applicability, rights and independent ' +
      'regulatory/translation approval remain pending. Record counts include criteria, guidance, context and engineering items; ' +
      'they are not verified obligation counts or a completion percentage.\n\n' +
      'See validation-report.json, source-reference-register.json, held-field-review.json and finding-requirement-coverage.json. ' +
      'Repository automated tests and full input-preservation comparison require separately recorded execution evidence. ' +
      'When supplied, captures/SPRINT_1D_EXECUTION_EVIDENCE.json and its pinned logs record those actual executions. ' +
      'This exporter does not execute tests or turn a receipt into independent regulatory approval.\n\n' +
      'The output is self-contained: reproduce with --corrected-dir <this-release>/inputs --review-dir <this-release>/inputs ' +
      '--bundle-dir <this-release> --output-dir <NEW-external-sibling>. No original machine-specific path is required.\n\n' +
      'Suitable for owner/qualified-reviewer examination and later bounded ontology planning only. Not approved for ' +
      'KB publication, executable assessment, fine-tuning or automatic restoration of held fields. No OWL/SPARQL/training/database operation occurred.\n',
  };
  for (const [name, content] of Object.entries(artifacts)) await save(name, content);
  await unchanged();
  const pinned = [...inputs.entries()].map(([name, e]) => ({ name: `inputs/${name}`, sha256: sha256(e.bytes), bytes: e.bytes.length }));
  const evidence = [...captures.entries()].sort(([a], [b]) => a < b ? -1 : a > b ? 1 : 0)
    .map(([name, e]) => ({ name, sha256: sha256(e.bytes), bytes: e.bytes.length }));
  await save('preservation-manifest.json', stableJson({ schemaVersion: 'exportready.requirement-manifest.v1',
    releaseId: result.dataset.releaseId, inputs: pinned, evidence,
    outputs: Object.fromEntries(Object.entries(artifacts).map(([name, content]) => [name, { sha256: sha256(content), bytes: Buffer.byteLength(content) }])),
    originalsUnchanged: true, publicationAllowed: false, selfHashIncluded: false,
    limits: 'No self-hash; keep the complete output and independently back it up. Source/semantic review remains pending.' }));
  console.log(stableJson(result.validation));
}
run().catch((error: unknown) => {
  const code = error instanceof Error && 'code' in error ? String(error.code) : null;
  console.error(code === 'EEXIST' ? 'Output exists; no overwrite attempted.' : code ?
    'Register filesystem/argument operation failed; sensitive paths/content withheld.' :
    error instanceof Error ? error.message : 'Register generation failed.');
  process.exitCode = 1;
});
