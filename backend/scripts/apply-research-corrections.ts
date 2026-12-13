import { mkdir, open, realpath, writeFile } from 'node:fs/promises';
import { basename, dirname, isAbsolute, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import { applyCorrections, array, object, parse, string, type CorrectionInputs } from '../src/research/corrections.js';
import { MAX_INPUT_BYTES, sha256, stableJson } from '../src/research/consolidate.js';

const within = (child: string, parent: string) => {
  const part = relative(parent, child);
  return part === '' || (!part.startsWith(`..${sep}`) && part !== '..' && !isAbsolute(part));
};
async function read(path: string): Promise<Buffer> {
  const handle = await open(path, 'r');
  try {
    const stat = await handle.stat();
    if (!stat.isFile() || stat.size > MAX_INPUT_BYTES) throw new Error('Expected regular input no larger than 10 MiB.');
    const buffer = Buffer.alloc(stat.size + 1);
    let offset = 0;
    while (offset < buffer.length) {
      const { bytesRead } = await handle.read(buffer, offset, buffer.length - offset, null);
      if (!bytesRead) break;
      offset += bytesRead;
    }
    if (offset !== stat.size) throw new Error('Input changed during bounded read.');
    return buffer.subarray(0, offset);
  } finally { await handle.close(); }
}
const decode = (bytes: Buffer) => new TextDecoder('utf-8', { fatal: true }).decode(bytes);

async function run() {
  const { values } = parseArgs({ strict: true, allowPositionals: false, options: {
    'base-dir': { type: 'string' }, 'review-dir': { type: 'string' }, 'original-dir': { type: 'string' },
    overlay: { type: 'string' }, 'output-dir': { type: 'string' }, help: { type: 'boolean' },
  } });
  if (values.help) {
    console.log('Offline DRAFT-only amendments; no network, database or approval operations.\n' +
      'node dist/scripts/apply-research-corrections.js --base-dir <validated consolidation> --review-dir <review> ' +
      '--original-dir <originals> --overlay <overlay.json> --output-dir <NEW external directory>'); return;
  }
  for (const key of ['base-dir', 'review-dir', 'original-dir', 'overlay', 'output-dir'] as const)
    if (!values[key]) throw new Error('Missing required option; use --help.');
  const baseDir = await realpath(resolve(values['base-dir']!)), reviewDir = await realpath(resolve(values['review-dir']!));
  const originalDir = await realpath(resolve(values['original-dir']!));
  const overlayPath = await realpath(resolve(values.overlay!));
  const requested = resolve(values['output-dir']!);
  const outputDir = resolve(await realpath(dirname(requested)), basename(requested));
  const repo = await realpath(fileURLToPath(new URL('../../../', import.meta.url)));
  for (const boundary of [repo, baseDir, reviewDir, originalDir, dirname(overlayPath)])
    if (within(outputDir, boundary) || within(boundary, outputDir)) throw new Error('Output overlaps repository or input boundary.');
  const inputs: Record<string, { path: string; bytes: Buffer }> = {};
  const get = async (name: string, path: string) => {
    const bytes = await read(path); inputs[name] = { path, bytes }; return decode(bytes);
  };
  const input: CorrectionInputs = {
    base: await get('unified-research.json', resolve(baseDir, 'unified-research.json')),
    overlay: await get('correction-overlay.json', overlayPath),
    register: await get('reconciliation-register.json', resolve(reviewDir, 'reconciliation-register.json')),
    proposals: await get('correction-proposals.json', resolve(reviewDir, 'correction-proposals.json')),
    sources: await get('source-review.json', resolve(reviewDir, 'source-review.json')),
    map: await get('provisional-requirement-map.json', resolve(reviewDir, 'provisional-requirement-map.json')),
  };
  const priorValidation = parse(await get('base-validation-report.json', resolve(baseDir, 'validation-report.json')));
  if (array(priorValidation.errors).length || priorValidation.originalFilesUnchanged !== true ||
    priorValidation.approvedRegulatoryRules !== 0) throw new Error('Base consolidation did not pass integrity/draft gates.');
  const baseManifest = parse(await get('base-source-manifest.json', resolve(baseDir, 'source-manifest.json')));
  if (baseManifest.normalizedContentSha256 !== sha256(input.base)) throw new Error('Base manifest hash mismatch.');
  for (const source of array(baseManifest.sources).map(object)) {
    for (const format of ['json', 'csv']) {
      const entry = object(source[format]), name = string(entry.filename);
      if (basename(name) !== name || name.includes('\\') || name.includes('/')) throw new Error('Unsafe original filename.');
      const bytes = await read(resolve(originalDir, name));
      const preserved = await read(resolve(baseDir, 'original-inputs', name));
      if (sha256(bytes) !== entry.sha256 || sha256(preserved) !== entry.sha256) throw new Error('Original hash mismatch.');
      inputs[`originals/${name}`] = { path: resolve(originalDir, name), bytes };
      inputs[`base-copies/${name}`] = { path: resolve(baseDir, 'original-inputs', name), bytes: preserved };
    }
  }
  const result = applyCorrections(input);
  if (result.dataset.records.length !== priorValidation.totalFindings) throw new Error('Finding count differs from validated base.');
  const unchanged = async () => {
    for (const item of Object.values(inputs)) if (sha256(await read(item.path)) !== sha256(item.bytes))
      throw new Error('Input changed during application; output is not accepted.');
  };
  await unchanged();
  await mkdir(outputDir); // Exclusive: existing paths, files and junctions are refused.
  await mkdir(resolve(outputDir, 'inputs'));
  for (const [name, item] of Object.entries(inputs)) {
    const destination = resolve(outputDir, 'inputs', name);
    await mkdir(dirname(destination), { recursive: true });
    await writeFile(destination, item.bytes, { flag: 'wx' });
    if (sha256(await read(destination)) !== sha256(item.bytes)) throw new Error('Preserved input copy mismatch.');
  }
  const artifacts: Record<string, string> = {
    'corrected-research.json': stableJson(result.dataset), 'corrected-research.csv': result.csv,
    'correction-overlay.json': input.overlay,
    'correction-application-report.json': stableJson(result.report),
    'unresolved-regulatory-questions.json': stableJson({ status: 'UNRESOLVED', openQuestions: result.questions,
      preservedUnresolvedPairs: result.report.preservedUnresolvedPairs }),
    'provisional-requirement-map.json': input.map,
    'source-reference-register.json': stableJson({ sourceReverificationPerformed: false, sources: result.sourceRegistry }),
    'README.md': '# Corrected DRAFT research — Sprint 1C\n\n' +
      'Conservative draft amendments only; no regulatory approval, executable rules, approved retrieval, ontology or database publication.\n\n' +
      'Use records[].currentDraft for review. Held assertions have no current value; their historical wording remains in historicalOriginalDataset. ' +
      'All current fields remain unreviewed or amended DRAFT, never reliable legal conclusions. Unverified translations are review material only.\n\n' +
      'correction-overlay.json records combined field amendments, exact original-value preconditions and source IDs. Resolve those IDs in ' +
      'source-reference-register.json for canonical citation identity, exact section, version, prior access date and actual access failure/capture method. ' +
      'Citation normalization proves neither access nor historical verification. No source was fetched in this application.\n\n' +
      'All 11 prior open questions and the two unresolved pairs remain; corrected wording does not resolve applicability. ' +
      'The unchanged provisional map is not an atomic requirement register. Approximately 25 is not a quota.\n\n' +
      'CSV record_json is the lossless typed record; readable columns have spreadsheet-formula protection. ' +
      'Historical inputs/copies and SHA-256 hashes are in inputs/ and source-manifest.json. Never feed historical/disputed text into current approved retrieval.\n\n' +
      'Reproduce after npm.cmd run build in backend (choose a NEW external output directory):\n\n' +
      '```powershell\nnode dist/scripts/apply-research-corrections.js ' +
      `--base-dir "${baseDir}" --review-dir "${reviewDir}" --original-dir "${originalDir}" ` +
      `--overlay "${resolve(outputDir, 'correction-overlay.json')}" --output-dir "<new-external-directory>"\n` +
      '```\n\nSee backend/RESEARCH_CORRECTIONS.md for tests, boundaries and failure handling.\n',
  };
  await unchanged();
  artifacts['validation-report.json'] = stableJson({ status: result.report.status, stableFindings: result.dataset.records.length,
    jsonCsvConsistent: true, exactOriginalPreconditions: true, conflictingAmendments: 0,
    originalInputHashesUnchanged: true, preservedInputCopiesVerified: true, openQuestionsPreserved: result.questions.length,
    provisionalMapUnchanged: true, approvedRules: 0, executableRules: 0, sourceReverificationPerformed: false });
  for (const [name, content] of Object.entries(artifacts)) await writeFile(resolve(outputDir, name), content, { flag: 'wx' });
  await unchanged();
  await writeFile(resolve(outputDir, 'source-manifest.json'), stableJson({ schemaVersion: 'exportready.correction-manifest.v1',
    toolVersion: '1.0.0', overlayReleaseId: result.dataset.overlayReleaseId,
    inputs: Object.fromEntries(Object.entries(inputs).map(([name, item]) => [name, { originalPath: item.path,
      preservedCopy: `inputs/${name}`, sha256: sha256(item.bytes) }])),
    outputHashes: Object.fromEntries(Object.entries(artifacts).map(([name, content]) => [name, sha256(content)])),
    originalInputsUnchanged: true, sourceReverificationPerformed: false, regulatoryApproval: false }), { flag: 'wx' });
  console.log(JSON.stringify({ status: result.report.status, totalFindings: result.report.totalFindings,
    amendments: result.report.amendments, heldFields: result.report.heldFields,
    correctionDispositions: result.report.correctionDispositions, openQuestions: result.report.openQuestionCount,
    preservedUnresolvedPairs: result.report.preservedUnresolvedPairs.length, outputDirectory: outputDir }, null, 2));
}
run().catch((error: unknown) => {
  const code = error instanceof Error && 'code' in error ? String(error.code) : null;
  console.error(code === 'EEXIST' ? 'Output already exists; no overwrite attempted.' : code ?
    'Correction input/output access failed; preserve any partial new output for diagnosis.' :
    error instanceof Error ? error.message : 'Correction application failed.');
  process.exitCode = 1;
});
