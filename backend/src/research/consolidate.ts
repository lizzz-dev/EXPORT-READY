import { createHash } from 'node:crypto';
import { parseCsv, encodeCsv } from './csv.js';
import { findOverlaps } from './overlaps.js';
import { classifyWarning, summarizeWarnings, type Diagnostic } from './review.js';

export const TOOL_VERSION = '1.1.0';
export const SCHEMA_VERSION = 'exportready.research-draft.v1';
export const MAX_INPUT_BYTES = 10 * 1024 * 1024;
export type Json = null | boolean | number | string | Json[] | { [key: string]: Json };
export type ObjectData = { [key: string]: Json };
export type StreamSpec = { stream: string; basename: string; expectedCount: number };
export const STREAMS: readonly StreamSpec[] = [
  { stream: 'IA76-01', basename: 'ExportReady_IA76-01_Structured_Findings', expectedCount: 10 },
  { stream: 'CLS', basename: 'ExportReady_Nayab_OutputC_Classification_Findings', expectedCount: 9 },
  { stream: 'QMS', basename: 'ExportReady_Aleena_OutputC_QMSR_Findings', expectedCount: 8 },
  { stream: 'REG', basename: 'ExportReady_OutputC_Structured_Findings', expectedCount: 15 },
];

/** Copy mappings only. Combined/unclassified fields deliberately have separate destinations. */
export const FIELD_MAP = {
  findingId: 'finding_id', topic: 'topic', sourceTitle: 'official_source_title', sourceUrl: 'official_source_url',
  exactSection: 'exact_section', sourceVersionOrDate: 'source_version_or_date', accessedDate: 'accessed_date',
  combinedPublicationAccessDate: 'publication_access_date', originalSourcePassage: 'original_source_passage',
  unclassifiedSourceEvidence: 'source_evidence', productApplicability: 'product_applicability',
  conditions: 'conditions', exceptions: 'exceptions', combinedConditionsExceptions: 'conditions_exceptions',
  reportedLegallyRequiredEvidence: 'legally_required_evidence', suggestedSupportingEvidence: 'suggested_supporting_evidence',
  unclassifiedFdaEvidenceDocumentation: 'fda_evidence_documentation', englishExplanation: 'explanation_en',
  romanUrduExplanation: 'explanation_roman_urdu', originalVerificationStatus: 'verification_status',
  originalStatus: 'status', originalReviewNotes: 'review_notes', confidence: 'confidence',
  proposedKbLabels: 'proposed_kb_labels', projectUsage: 'exportready_usage',
  projectRecommendation: 'exportready_recommendation', jurisdiction: 'jurisdiction', responsibleActor: 'responsible_actor',
} as const;

export type FieldOrigin = { file: string; sha256: string; pointer: string; transformation: 'verbatim-copy' } | null;
export type Finding = {
  recordKey: string; stream: string; workflowStatus: 'DRAFT'; isExecutable: false;
  canonical: { -readonly [K in keyof typeof FIELD_MAP]: Json };
  fieldProvenance: { -readonly [K in keyof typeof FIELD_MAP]: FieldOrigin };
  originalRecord: ObjectData; originalCsvRows: { row: number; values: ObjectData }[];
  unmappedOriginalFields: string[];
};
export type InputPair = { spec: StreamSpec; json: Buffer; csv: Buffer };
export type SourceDocument = {
  stream: string; jsonFile: string; csvFile: string; recordContainer: '/' | '/findings';
  originalMetadata: ObjectData | null; originalCsvHeaders: string[]; originalCsvRows: string[][];
};

export function sha256(value: string | Buffer): string { return createHash('sha256').update(value).digest('hex'); }
export function stableJson(value: unknown): string {
  const sort = (item: unknown): unknown => {
    if (Array.isArray(item)) return item.map(sort);
    if (item && typeof item === 'object') return Object.fromEntries(Object.entries(item).sort(([a], [b]) =>
      a < b ? -1 : a > b ? 1 : 0).map(([key, v]) => [key, sort(v)]));
    return item;
  };
  return JSON.stringify(sort(value), null, 2) + '\n';
}
const isObject = (value: unknown): value is ObjectData => !!value && typeof value === 'object' && !Array.isArray(value);
const present = (value: unknown) => value !== null && value !== undefined && value !== '';
const pointerKey = (value: string) => value.replaceAll('~', '~0').replaceAll('/', '~1');
function decode(buffer: Buffer): string {
  if (buffer.length > MAX_INPUT_BYTES) throw new Error('Input exceeds the 10 MiB per-file limit.');
  return new TextDecoder('utf-8', { fatal: true }).decode(buffer);
}

/** Refuse JSON constructs that native parsing/serialization would silently lose. */
export function parseResearchJson(text: string, filename: string): Json {
  const decimalIdentity = (literal: string): string => {
    const match = /^(-?)(\d+)(?:\.(\d+))?(?:[eE]([+-]?\d+))?$/u.exec(literal)!;
    let digits = (match[2]! + (match[3] ?? '')).replace(/^0+/u, '');
    if (!digits) return '0';
    const trailing = digits.length - digits.replace(/0+$/u, '').length;
    digits = digits.slice(0, digits.length - trailing);
    return `${match[1]}${digits}e${BigInt(match[4] ?? '0') - BigInt((match[3] ?? '').length) + BigInt(trailing)}`;
  };
  let result: Json;
  try {
    result = JSON.parse(text, (_key, value: unknown, context?: { source?: string }) => {
      if (typeof value === 'number') {
        if (!Number.isFinite(value) || (Number.isInteger(value) && !Number.isSafeInteger(value)) || Object.is(value, -0) ||
          !context?.source || decimalIdentity(context.source) !== decimalIdentity(String(value))) throw new Error('UNSUPPORTED_NUMBER');
      }
      return value;
    });
  } catch { throw new Error(`${filename}: invalid JSON or unsupported numeric precision; no source content was changed.`); }
  const stack: (Set<string> | null)[] = [];
  for (const token of text.matchAll(/"(?:[^"\\]|\\[\s\S])*"|[{}\[\]]/gu)) {
    const value = token[0];
    if (value === '{' || value === '[') {
      stack.push(value === '{' ? new Set() : null);
      if (stack.length > 128) throw new Error(`${filename}: JSON nesting exceeds 128 levels.`);
    } else if (value === '}' || value === ']') stack.pop();
    else {
      let next = token.index + value.length;
      while (/\s/u.test(text[next] ?? '') && next < text.length) next++;
      if (text[next] !== ':') continue;
      const keys = stack.at(-1);
      const key = JSON.parse(value) as string;
      if (keys?.has(key)) throw new Error(`${filename}: duplicate JSON object key; ambiguous originals must be corrected upstream.`);
      keys?.add(key);
    }
  }
  return result;
}

/** Count changed/missing original field values, rather than mislabelling failed documents as fields. */
export function changedOriginalFields(expected: Json, actual: unknown): number {
  if ((Array.isArray(expected) && !Array.isArray(actual)) || (isObject(expected) && !isObject(actual)))
    return Math.max(1, changedOriginalFields(expected, Array.isArray(expected) ? [] : {}));
  if (Array.isArray(expected)) return expected.reduce<number>((sum, value, index) =>
    sum + changedOriginalFields(value, Array.isArray(actual) ? actual[index] : undefined), 0);
  if (isObject(expected)) return Object.entries(expected).reduce((sum, [key, value]) =>
    sum + changedOriginalFields(value, isObject(actual) && Object.hasOwn(actual, key) ? actual[key] : undefined), 0);
  return Object.is(expected, actual) ? 0 : 1;
}

export function consolidate(inputs: InputPair[]) {
  const warnings: Diagnostic[] = [], errors: Diagnostic[] = [];
  const records: Finding[] = [], sourceDocuments: SourceDocument[] = [];
  const sources: object[] = [], jsonCsvDifferences: object[] = [], missingEssentialReferences: object[] = [];
  const countsByStream: Record<string, number> = {};
  let lostOriginalFields = 0;
  if (!inputs.length || new Set(inputs.map(i => i.spec.stream)).size !== inputs.length)
    throw new Error('Input streams must be nonempty and unique.');
  for (const { spec, json, csv } of inputs) {
    if (!/^[A-Za-z0-9_-]+$/.test(spec.stream) || !/^[A-Za-z0-9_.-]+$/.test(spec.basename) ||
      spec.basename === '.' || spec.basename === '..' || !Number.isSafeInteger(spec.expectedCount) || spec.expectedCount < 0)
      throw new Error('Invalid stream specification.');
    const jsonFile = `${spec.basename}.json`, csvFile = `${spec.basename}.csv`;
    const jsonHash = sha256(json), csvHash = sha256(csv);
    const document = parseResearchJson(decode(json).replace(/^\uFEFF/, ''), jsonFile);
    const rows = Array.isArray(document) ? document : isObject(document) ? document.findings : undefined;
    if (!Array.isArray(rows) || !rows.every(isObject)) throw new Error(`${jsonFile}: expected an object findings array or root record array.`);
    if (rows.length > 1000 || records.length + rows.length > 1000) throw new Error('Maximum 1000 findings per run.');
    const container = Array.isArray(document) ? '/' : '/findings';
    const metadata = isObject(document) ? Object.fromEntries(Object.entries(document).filter(([key]) => key !== 'findings')) : null;
    const parsedCsv = parseCsv(decode(csv));
    const headers = parsedCsv[0];
    if (!headers?.length || new Set(headers).size !== headers.length || headers.some(h => !h))
      throw new Error(`${csvFile}: nonempty unique CSV headers are required.`);
    const csvRows = parsedCsv.slice(1);
    if (csvRows.some(r => r.length !== headers.length)) throw new Error(`${csvFile}: inconsistent CSV row width.`);
    const csvObjects = csvRows.map(row => Object.fromEntries(headers.map((h, i) => [h, row[i]!]))) as ObjectData[];
    const csvById = new Map<string, { row: number; values: ObjectData }[]>();
    csvObjects.forEach((values, index) => {
      const id = typeof values.finding_id === 'string' ? values.finding_id : '';
      csvById.set(id, [...(csvById.get(id) ?? []), { row: index + 2, values }]);
    });
    sourceDocuments.push({ stream: spec.stream, jsonFile, csvFile, recordContainer: container,
      originalMetadata: metadata, originalCsvHeaders: headers, originalCsvRows: csvRows });
    countsByStream[spec.stream] = rows.length;
    if (rows.length !== spec.expectedCount || csvRows.length !== spec.expectedCount) errors.push({ code: 'COUNT_MISMATCH',
      stream: spec.stream, message: `Expected ${spec.expectedCount}; JSON ${rows.length}; CSV ${csvRows.length}.` });
    if (metadata && present(metadata.findings_count) && metadata.findings_count !== rows.length)
      errors.push({ code: 'DECLARED_COUNT_MISMATCH', stream: spec.stream, message: 'Envelope findings_count does not match the records.' });
    const fields = [...new Set(rows.flatMap(row => Object.keys(row)))].sort();
    const jsonIds = new Set<string>();
    rows.forEach((originalRecord, index) => {
      const recordKey = `${spec.stream}:${index + 1}`;
      const id = typeof originalRecord.finding_id === 'string' && originalRecord.finding_id.trim() ? originalRecord.finding_id : null;
      if (id) jsonIds.add(id);
      const canonical = {} as Finding['canonical'], fieldProvenance = {} as Finding['fieldProvenance'];
      for (const [target, original] of Object.entries(FIELD_MAP) as [keyof typeof FIELD_MAP, string][]) {
        canonical[target] = Object.hasOwn(originalRecord, original) ? originalRecord[original]! : null;
        fieldProvenance[target] = Object.hasOwn(originalRecord, original) ? { file: jsonFile, sha256: jsonHash,
          pointer: `${container === '/' ? '' : container}/${index}/${pointerKey(original)}`, transformation: 'verbatim-copy' } : null;
        if (present(canonical[target]) && typeof canonical[target] !== 'string' &&
          !(target === 'proposedKbLabels' || target === 'projectUsage') && target !== 'confidence')
          warnings.push({ code: 'UNEXPECTED_FIELD_TYPE', stream: spec.stream, recordKey, field: target,
            message: 'Original non-string value retained; no semantic conversion performed.' });
      }
      const unmappedOriginalFields = Object.keys(originalRecord).filter(key => !Object.values<string>(FIELD_MAP).includes(key)).sort();
      for (const field of unmappedOriginalFields) warnings.push({ code: 'UNMAPPED_ORIGINAL_FIELD', stream: spec.stream, recordKey, field,
        message: 'Retained in originalRecord; no canonical meaning assigned.' });
      const ambiguous = [
        ['source_evidence', 'UNCLASSIFIED_PASSAGE', 'Not assumed to be a verified quotation and not used to populate originalSourcePassage.'],
        ['conditions_exceptions', 'COMBINED_CONDITIONS_EXCEPTIONS', 'Combined text retained; no inferred split into conditions and exceptions.'],
        ['fda_evidence_documentation', 'UNCLASSIFIED_EVIDENCE', 'Not assumed legally required or suggested evidence.'],
        ['publication_access_date', 'COMBINED_SOURCE_DATES', 'Combined date text retained; no inferred source version or record access date.'],
      ];
      for (const [field, code, message] of ambiguous) if (present(originalRecord[field!]))
        warnings.push({ code: code!, stream: spec.stream, recordKey, field: field!, message: message! });
      for (const field of ['findingId', 'sourceTitle', 'sourceUrl', 'exactSection'] as const) {
        const value = canonical[field];
        if (typeof value !== 'string' || !value.trim()) {
          missingEssentialReferences.push({ recordKey, stream: spec.stream, field });
          errors.push({ code: 'MISSING_ESSENTIAL_REFERENCE', stream: spec.stream, recordKey, field, message: 'Missing usable ID, source title, URL or section; original retained.' });
        }
      }
      if (typeof canonical.sourceUrl === 'string' && canonical.sourceUrl) {
        try {
          const url = new URL(canonical.sourceUrl);
          if (!['https:', 'http:'].includes(url.protocol) || url.username || url.password) throw new Error();
        } catch { errors.push({ code: 'INVALID_SOURCE_URL', stream: spec.stream, recordKey, field: 'sourceUrl', message: 'Source URL retained but invalid for a public citation. No URL was fetched.' }); }
      }
      for (const field of ['sourceVersionOrDate', 'accessedDate', 'originalSourcePassage', 'productApplicability',
        'conditions', 'exceptions', 'reportedLegallyRequiredEvidence', 'suggestedSupportingEvidence', 'originalReviewNotes'] as const)
        if (!present(canonical[field])) warnings.push({ code: 'MISSING_CANONICAL_FIELD', stream: spec.stream, recordKey, field,
          message: 'Absent or blank in original record; unresolved, not inferred from another field or envelope.' });
      if (!present(canonical.originalStatus) && !present(canonical.originalVerificationStatus))
        warnings.push({ code: 'MISSING_RESEARCH_STATUS', stream: spec.stream, recordKey, message: 'Original record has no research status; output remains DRAFT.' });
      const matches = id ? csvById.get(id) ?? [] : [];
      if (matches.length !== 1) jsonCsvDifferences.push({ stream: spec.stream, recordKey, findingId: id, kind: 'CSV_ID_CARDINALITY', csvMatches: matches.length });
      for (const match of matches) {
        for (const field of new Set([...Object.keys(originalRecord), ...headers])) {
          const jsonValue = originalRecord[field], csvValue = match.values[field];
          const expected = typeof jsonValue === 'string' ? jsonValue : jsonValue === null ? '' :
            Array.isArray(jsonValue) && jsonValue.every(v => typeof v === 'string') ? jsonValue.join('; ') :
              jsonValue === undefined ? undefined : JSON.stringify(jsonValue);
          const jsonEncoded = jsonValue === undefined ? undefined : JSON.stringify(jsonValue);
          // Only documented list cells accept either semicolon joining or exact JSON encoding.
          const matchesValue = csvValue === expected ||
            ((Array.isArray(jsonValue) || isObject(jsonValue)) && typeof csvValue === 'string' && (() => {
              try { return stableJson(JSON.parse(csvValue)) === stableJson(jsonValue); } catch { return csvValue === jsonEncoded; }
            })());
          const absentCell = !Object.hasOwn(originalRecord, field) && csvValue === '' && fields.includes(field);
          if (!absentCell && (!matchesValue || !Object.hasOwn(originalRecord, field) || !headers.includes(field)))
            jsonCsvDifferences.push({ stream: spec.stream, recordKey, findingId: id, csvRow: match.row, field, kind: 'FIELD_MISMATCH',
              jsonValue: jsonValue ?? null, csvValue: csvValue ?? null });
        }
      }
      records.push({ recordKey, stream: spec.stream, workflowStatus: 'DRAFT', isExecutable: false, canonical,
        fieldProvenance, originalRecord, originalCsvRows: matches, unmappedOriginalFields });
    });
    const restored = restoreSourceDocument(sourceDocuments.at(-1)!, records);
    if (stableJson(restored) !== stableJson(document)) {
      lostOriginalFields += changedOriginalFields(document, restored);
      errors.push({ code: 'ORIGINAL_ROUND_TRIP_FAILED', stream: spec.stream, message: 'Original JSON reconstruction differs; output must not be used.' });
    }
    for (const [id, matches] of csvById) if (!jsonIds.has(id)) jsonCsvDifferences.push({ stream: spec.stream,
      findingId: id, kind: 'CSV_ONLY_ID', csvRows: matches.map(m => m.row) });
    sources.push({ stream: spec.stream, expectedCount: spec.expectedCount,
      json: { filename: jsonFile, preservedCopy: `original-inputs/${jsonFile}`, sha256: jsonHash, bytes: json.length,
        recordCount: rows.length, schema: { recordContainer: container, fields, envelopeFields: Object.keys(metadata ?? {}).sort() } },
      csv: { filename: csvFile, preservedCopy: `original-inputs/${csvFile}`, sha256: csvHash, bytes: csv.length,
        recordCount: csvRows.length, schema: { headers } },
      warnings: warnings.filter(w => w.stream === spec.stream) });
  }
  const byId = new Map<string, Finding[]>();
  for (const record of records) if (typeof record.canonical.findingId === 'string')
    byId.set(record.canonical.findingId, [...(byId.get(record.canonical.findingId) ?? []), record]);
  const duplicateFindingIds = [...byId].filter(([, rs]) => rs.length > 1).map(([findingId, rs]) => ({ findingId,
    recordKeys: rs.map(r => r.recordKey), conflictingContent: new Set(rs.map(r => stableJson(r.originalRecord))).size > 1 }));
  if (duplicateFindingIds.length) errors.push({ code: 'DUPLICATE_FINDING_IDS', stream: 'ALL', message: 'Duplicate IDs retained as separate records; manual review required.' });
  if (jsonCsvDifferences.length) errors.push({ code: 'JSON_CSV_MISMATCH', stream: 'ALL', message: 'JSON/CSV differences retained; no interpretation selected.' });
  const dataset = { schemaVersion: SCHEMA_VERSION, toolVersion: TOOL_VERSION,
    status: 'DRAFT_RESEARCH_NOT_APPROVED', isExecutable: false, sourceDocuments, records };
  const overlaps = findOverlaps(records);
  const reviewedWarnings = warnings.map(warning => ({ ...warning, review: classifyWarning(warning) }));
  const validation = { schemaVersion: SCHEMA_VERSION, status: errors.length ? 'FAIL' : 'PASS_WITH_REVIEW_WARNINGS',
    totalFindings: records.length, uniqueFindingIds: byId.size, countsByStream, duplicateFindingIds,
    missingEssentialReferences, jsonCsvDifferences, warnings: reviewedWarnings, warningReviewSummary: summarizeWarnings(warnings), errors,
    lostOriginalFields, originalPreservation: 'Parsed JSON reconstruction checked against every original document; all CSV rows retained; byte-exact copies required by CLI.',
    regulatoryVerificationPerformed: false, approvedRegulatoryRules: 0,
    supplementaryWorkbook: 'NOT_INGESTED: optional review remains separate; blank decisions are not approvals.' };
  const csvHeaders = ['recordKey', 'stream', 'workflowStatus', 'isExecutable', ...Object.keys(FIELD_MAP),
    'canonical_json', 'fieldProvenance_json', 'originalRecord_json', 'originalCsvRows_json', 'unmappedOriginalFields_json'];
  const exportCsv = encodeCsv([csvHeaders, ...records.map(record => [record.recordKey, record.stream, record.workflowStatus, 'false',
    ...Object.values(record.canonical).map(value => typeof value === 'string' ? value : JSON.stringify(value)),
    JSON.stringify(record.canonical), JSON.stringify(record.fieldProvenance), JSON.stringify(record.originalRecord), JSON.stringify(record.originalCsvRows),
    JSON.stringify(record.unmappedOriginalFields)])], true);
  return { dataset, exportCsv, validation, overlaps, sources };
}

/** Restore parsed source documents; byte-exact originals are retained separately by the CLI. */
export function restoreSourceDocument(source: SourceDocument, records: Finding[]): Json {
  const originals = records.filter(r => r.stream === source.stream).map(r => r.originalRecord);
  return source.recordContainer === '/' ? originals : { ...source.originalMetadata, findings: originals };
}
