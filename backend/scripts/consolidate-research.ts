import { mkdir, open, readFile, realpath, writeFile } from 'node:fs/promises';
import { dirname, basename, isAbsolute, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import { consolidate, sha256, stableJson, STREAMS, TOOL_VERSION, SCHEMA_VERSION, MAX_INPUT_BYTES } from '../src/research/consolidate.js';

const within = (child: string, parent: string) => {
  const part = relative(parent, child);
  return part === '' || (!part.startsWith(`..${sep}`) && part !== '..' && !isAbsolute(part));
};

async function readInput(path: string): Promise<Buffer> {
  const file = await open(path, 'r');
  try {
    if (!(await file.stat()).isFile()) throw new Error(`Required input is not a regular file: ${basename(path)}`);
    const chunks: Buffer[] = [];
    let total = 0;
    while (total <= MAX_INPUT_BYTES) {
      const chunk = Buffer.alloc(Math.min(65536, MAX_INPUT_BYTES + 1 - total));
      const { bytesRead } = await file.read(chunk, 0, chunk.length, null);
      if (!bytesRead) break;
      chunks.push(chunk.subarray(0, bytesRead)); total += bytesRead;
    }
    if (total > MAX_INPUT_BYTES) throw new Error(`Input exceeds 10 MiB: ${basename(path)}`);
    return Buffer.concat(chunks, total);
  } finally { await file.close(); }
}

async function run() {
  const { values } = parseArgs({ options: {
    'input-dir': { type: 'string' }, 'output-dir': { type: 'string' }, 'generated-at': { type: 'string' },
    help: { type: 'boolean' },
  }, strict: true, allowPositionals: false });
  if (values.help) {
    console.log('Offline DRAFT research only. No database, network or approval operations.\n' +
      'npm run research:consolidate -- --input-dir <folder> --output-dir <new external folder> [--generated-at <ISO timestamp>]');
    return;
  }
  if (!values['input-dir'] || !values['output-dir']) throw new Error('Both --input-dir and --output-dir are required.');
  const generatedAt = values['generated-at'] ?? new Date().toISOString();
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{3})?Z$/u.test(generatedAt) ||
    Number.isNaN(Date.parse(generatedAt)) || new Date(generatedAt).toISOString().replace('.000Z', 'Z') !== generatedAt.replace('.000Z', 'Z'))
    throw new Error('--generated-at must be a valid UTC ISO timestamp.');
  const inputDir = await realpath(resolve(values['input-dir']));
  const requestedOutput = resolve(values['output-dir']);
  // Require an existing parent, resolve symlinks, and create a NEW directory exclusively.
  const outputDir = resolve(await realpath(dirname(requestedOutput)), basename(requestedOutput));
  const repositoryRoot = await realpath(fileURLToPath(new URL('../../../', import.meta.url)));
  if (within(outputDir, repositoryRoot) || within(repositoryRoot, outputDir) ||
    within(outputDir, inputDir) || within(inputDir, outputDir))
    throw new Error('Output must be outside the repository and separate from the input directory.');
  const inputs = [];
  for (const spec of STREAMS) {
    const load = async (extension: string) => {
      try { return await readInput(resolve(inputDir, `${spec.basename}.${extension}`)); }
      catch (error) {
        if (error instanceof Error && !('code' in error)) throw error;
        throw new Error(`Cannot read required input: ${spec.basename}.${extension}`);
      }
    };
    inputs.push({ spec, json: await load('json'), csv: await load('csv') });
  }
  const result = consolidate(inputs);
  const inputFiles = inputs.flatMap(input => ['json', 'csv'].map(format => ({
    filename: `${input.spec.basename}.${format}`, bytes: format === 'json' ? input.json : input.csv,
  })));
  for (const file of inputFiles) if (sha256(await readInput(resolve(inputDir, file.filename))) !== sha256(file.bytes))
    throw new Error(`Input changed during validation: ${file.filename}`);
  await mkdir(outputDir); // EEXIST is intentional: never overwrite a previous run or user work.
  await mkdir(resolve(outputDir, 'original-inputs'));
  for (const file of inputFiles) await writeFile(resolve(outputDir, 'original-inputs', file.filename), file.bytes, { flag: 'wx' });
  let originalsUnchanged = true;
  for (const file of inputFiles) {
    const originalHash = sha256(await readInput(resolve(inputDir, file.filename)));
    const copyHash = sha256(await readFile(resolve(outputDir, 'original-inputs', file.filename)));
    if (originalHash !== sha256(file.bytes) || copyHash !== sha256(file.bytes)) {
      originalsUnchanged = false;
      result.validation.errors.push({ code: 'SOURCE_OR_COPY_CHANGED', stream: 'ALL', message: `Hash changed: ${file.filename}` });
    }
  }
  if (!originalsUnchanged) result.validation.status = 'FAIL';
  const validation = { ...result.validation, originalFilesUnchanged: originalsUnchanged, byteExactCopiesVerified: originalsUnchanged };
  const artifacts = {
    'unified-research.json': stableJson(result.dataset),
    'unified-research.csv': result.exportCsv,
    'validation-report.json': stableJson(validation),
    'overlap-candidates.json': stableJson(result.overlaps),
    'README.md': '# Offline research consolidation output\n\n' +
      'These are DRAFT research records, not approved rules, accepted training labels or an OWL ontology. No database was used.\n\n' +
      'Review validation-report.json before using the dataset. FAIL means input consistency failed; artifacts are retained for diagnosis only. ' +
      'Warnings include A expected ambiguity / C human review classifications, severity and ontology impact. ' +
      'Review overlap-candidates.json candidates (HIGH/MEDIUM) first; LOW matches remain in lowConfidenceCandidates. ' +
      'No merge, deletion or legal conflict resolution was performed.\n\n' +
      'original-inputs/ contains byte-exact originals, identified by source-manifest.json hashes. ' +
      'Unified JSON retains parsed original records, CSV rows and document metadata. Canonical field provenance uses JSON pointers.\n\n' +
      'CSV canonical_json is the exact typed canonical record; list/object cells are JSON-encoded and missing canonical fields use JSON null. ' +
      'Potential spreadsheet formulas get a leading apostrophe in readable CSV columns only. ' +
      'The JSON originals are unchanged. Workbook review metadata was not ingested; blank decisions confer no approval.\n\n' +
      'From backend, after npm.cmd run build, rerun into a NEW external directory:\n\n' +
      '```powershell\nnpm.cmd run research:consolidate -- --input-dir "<source-folder>" --output-dir "<new-external-folder>" ' +
      `--generated-at "${generatedAt}"\n` + '```\n\n' +
      'See backend/RESEARCH_CONSOLIDATOR.md for mappings, diagnostic semantics, tests and limitations.\n',
  };
  const manifest = { schemaVersion: SCHEMA_VERSION, toolVersion: TOOL_VERSION, generatedAt,
    inputFileCount: inputFiles.length, sources: result.sources, countsByStream: validation.countsByStream,
    normalizedContentSha256: sha256(artifacts['unified-research.json']),
    originalFilesUnchanged: originalsUnchanged, workbookIngested: false,
    outputHashes: Object.fromEntries(Object.entries(artifacts).map(([file, content]) => [file, sha256(content)])) };
  for (const [file, content] of Object.entries({ ...artifacts, 'source-manifest.json': stableJson(manifest) }))
    await writeFile(resolve(outputDir, file), content, { flag: 'wx' });
  console.log(JSON.stringify({ status: validation.status, totalFindings: validation.totalFindings,
    countsByStream: validation.countsByStream, duplicateIds: validation.duplicateFindingIds.length,
    jsonCsvMismatches: validation.jsonCsvDifferences.length, lostOriginalFields: validation.lostOriginalFields,
    warnings: validation.warnings.length, overlapCandidates: result.overlaps.candidateCount,
    primaryOverlapCandidates: result.overlaps.primaryReviewCount, overlapRanking: result.overlaps.rankingCounts,
    originalFilesUnchanged: originalsUnchanged, outputDirectory: outputDir }, null, 2));
  if (validation.errors.length) process.exitCode = 2;
}

run().catch((error: unknown) => {
  const code = error instanceof Error && 'code' in error ? String(error.code) : null;
  const reason = code === 'EEXIST' ? 'Output directory already exists; choose a NEW external directory. No overwrite attempted.' :
    code === 'ENOENT' ? 'Input directory or output parent does not exist; the output parent must already exist.' :
      code === 'EACCES' || code === 'EPERM' ? 'Filesystem access denied; no existing file was overwritten.' :
        code?.startsWith('ERR_PARSE_ARGS') ? 'Invalid command-line options; use --help.' :
          code ? 'Input/output access failed; check permissions and paths. No existing file was overwritten.' :
            error instanceof Error ? error.message : 'Invalid input.';
  console.error(`Consolidation failed: ${reason}`);
  process.exitCode = 1;
});
