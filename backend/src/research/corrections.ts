import { parseResearchJson, sha256, stableJson, SCHEMA_VERSION } from './consolidate.js';
import { encodeCsv, parseCsv } from './csv.js';

export const OVERLAY_SCHEMA = 'exportready.research-correction-overlay.v1';
export const CORRECTED_SCHEMA = 'exportready.corrected-research-draft.v1';
export const DRAFT_REVIEW = 'DRAFT_AMENDMENT_PENDING_INDEPENDENT_REVIEW';
export const CORRECTION_IDS = Array.from({ length: 10 }, (_, i) => `RC-${String(i + 1).padStart(2, '0')}`);
// Source dates, passages, status/confidence and IDs cannot be rewritten as interpretations.
export const CURRENT_FIELDS = ['topic', 'product_applicability', 'conditions', 'exceptions', 'conditions_exceptions',
  'explanation_en', 'explanation_roman_urdu', 'legally_required_evidence', 'suggested_supporting_evidence',
  'fda_evidence_documentation', 'exportready_recommendation', 'exportready_usage', 'proposed_kb_labels',
  'jurisdiction', 'responsible_actor'] as const;
export type Data = Record<string, unknown>;
export const object = (value: unknown): Data => {
  if (!value || typeof value !== 'object' || Array.isArray(value)) throw new Error('Expected an object.');
  return value as Data;
};
export const array = (value: unknown): unknown[] => {
  if (!Array.isArray(value)) throw new Error('Expected an array.');
  return value;
};
export const string = (value: unknown): string => {
  if (typeof value !== 'string' || !value.trim()) throw new Error('Expected a nonempty string.');
  return value;
};
const equal = (a: unknown, b: unknown) => stableJson(a) === stableJson(b);
const sorted = (items: unknown[]) => [...items].sort((a, b) => stableJson(a).localeCompare(stableJson(b), 'en'));
export const parse = (text: string): Data => object(parseResearchJson(text, 'research correction input'));
const unique = (values: string[]) => {
  if (new Set(values).size !== values.length) throw new Error('Duplicate identity.');
};
const keys = (item: Data, allowed: string[]) => {
  if (Object.keys(item).some(key => !allowed.includes(key))) throw new Error('Unknown field or status override.');
};

/** Citation identity only. No fetching, access verification or historical-date inference. */
export function citationIdentity(source: Data): string {
  const old = string(source.officialUrl);
  const requested = object(source.durableCapture).requestedUrl;
  if (new URL(old).hostname !== 'unblock.federalregister.gov') return old;
  if (typeof requested !== 'string' || new URL(requested).hostname !== 'www.ecfr.gov' ||
    !/\/section-\d+\.\d+$/u.test(new URL(requested).pathname))
    throw new Error('Missing canonical eCFR section identity.');
  return requested;
}

export type CorrectionInputs = { base: string; overlay: string; register: string; proposals: string; sources: string; map: string };

/** Offline, pure, atomic application: validate every amendment before returning any result. */
export function applyCorrections(input: CorrectionInputs) {
  const base = parse(input.base), overlay = parse(input.overlay), register = parse(input.register);
  const proposals = parse(input.proposals), sources = parse(input.sources), map = parse(input.map);
  keys(overlay, ['schemaVersion', 'releaseId', 'workflowStatus', 'isExecutable', 'reviewStatus', 'inputHashes',
    'correctionDispositions', 'openQuestions', 'amendments', 'preparedDate', 'authorization']);
  if (overlay.schemaVersion !== OVERLAY_SCHEMA || overlay.workflowStatus !== 'DRAFT' || overlay.isExecutable !== false ||
    overlay.reviewStatus !== DRAFT_REVIEW || base.schemaVersion !== SCHEMA_VERSION ||
    base.status !== 'DRAFT_RESEARCH_NOT_APPROVED' || base.isExecutable !== false)
    throw new Error('Unsupported schema or status promotion.');
  string(overlay.releaseId);
  const hashes = object(overlay.inputHashes);
  for (const key of ['base', 'register', 'proposals', 'sources', 'map'] as const)
    if (hashes[key] !== sha256(input[key])) throw new Error(`Input hash precondition failed: ${key}.`);
  const findings = array(base.records).map(object);
  if (!findings.length || findings.length > 1000) throw new Error('Invalid finding count.');
  const byId = new Map<string, Data>();
  for (const f of findings) {
    const id = string(object(f.canonical).findingId);
    if (byId.has(id) || object(f.originalRecord).finding_id !== id || f.workflowStatus !== 'DRAFT' || f.isExecutable !== false)
      throw new Error('Unstable finding identity or non-draft input.');
    byId.set(id, f);
  }
  const corrections = array(proposals.corrections).map(object);
  const ids = corrections.map(c => string(c.correctionId)); unique(ids);
  if (ids.some(id => !CORRECTION_IDS.includes(id))) throw new Error('Unknown correction.');
  const dispositions = array(overlay.correctionDispositions).map(object);
  unique(dispositions.map(c => string(c.correctionId)));
  if (!equal([...ids].sort(), dispositions.map(c => string(c.correctionId)).sort())) throw new Error('Missing/unknown correction disposition.');
  for (const d of dispositions) {
    if (!['APPLIED_DRAFT', 'PARTIAL_DRAFT_UNRESOLVED', 'BLOCKED_INSUFFICIENT_SUPPORT'].includes(string(d.outcome)) ||
      d.reviewStatus !== DRAFT_REVIEW || d.publicationAllowed !== false) throw new Error('Invalid correction disposition.');
    string(d.remainingUncertainty); string(d.reason);
  }
  const originalQuestions = array(register.openQuestions).map(object);
  if (!equal(overlay.openQuestions, originalQuestions)) throw new Error('Open questions must remain unchanged.');
  const questionIds = originalQuestions.map(q => string(q.questionId)); unique(questionIds);
  for (const q of originalQuestions) {
    if (q.blocksAffectedApprovedRulePublication !== true) throw new Error('Missing publication restriction.');
    for (const id of array(q.findingIds)) if (!byId.has(string(id))) throw new Error('Unknown question finding.');
  }
  if (map.status !== 'PROVISIONAL' || map.approvedForPublication !== false || map.formalRegisterNotCreated !== true)
    throw new Error('Requirement map must remain provisional.');
  const mapIds = array(map.findingToRequirementCandidates).map(f => string(object(f).findingId)); unique(mapIds);
  if (!equal([...byId.keys()].sort(), mapIds.sort())) throw new Error('Incomplete provisional mapping.');
  const sourceRows = array(sources.sources).map(object), sourceIds = sourceRows.map(s => string(s.sourceId)); unique(sourceIds);
  const sourceRegistry = sourceRows.map(s => ({ ...s, officialUrl: citationIdentity(s), citationIdentity: citationIdentity(s),
    priorReviewCitationUrl: s.officialUrl, actualAccessMethod: s.durableCapture,
    citationNormalizationIsAccessVerification: false, accessedAgainByThisTool: false }));
  const amendments = sorted(array(overlay.amendments)).map(object), seen = new Set<string>();
  const usedCorrections = new Set<string>();
  for (const a of amendments) {
    keys(a, ['findingId', 'field', 'original', 'correctedDraftValue', 'action', 'correctionIds', 'sourceIds',
      'reason', 'remainingUncertainty', 'reviewStatus', 'publicationAllowed']);
    const id = string(a.findingId), field = string(a.field), key = `${id}:${field}`;
    if (seen.has(key)) throw new Error('Conflicting amendments for one finding/field. Combine them explicitly.');
    seen.add(key);
    if (!byId.has(id)) throw new Error('Unknown amendment finding.');
    if (!(CURRENT_FIELDS as readonly string[]).includes(field)) throw new Error('Protected/unknown amendment field.');
    if (!['REPLACE', 'HOLD'].includes(string(a.action)) || a.reviewStatus !== DRAFT_REVIEW || a.publicationAllowed !== false)
      throw new Error('Unsupported amendment action or approval.');
    string(a.reason); string(a.remainingUncertainty);
    if (a.action === 'HOLD' && a.correctedDraftValue !== null) throw new Error('Held assertions cannot have current values.');
    if (a.action === 'REPLACE' && (a.correctedDraftValue === null || a.correctedDraftValue === undefined))
      throw new Error('Replacement requires an explicit draft value.');
    if (a.action === 'REPLACE' && typeof a.correctedDraftValue !== 'string' &&
      !(Array.isArray(a.correctedDraftValue) && a.correctedDraftValue.every(v => typeof v === 'string')))
      throw new Error('Draft amendments support only text or text lists.');
    const cids = array(a.correctionIds).map(string); unique(cids);
    if (!cids.length) throw new Error('Missing correction identity.');
    for (const cid of cids) {
      const c = corrections.find(c => c.correctionId === cid);
      if (!c || !array(c.findingIds).includes(id)) throw new Error('Unknown correction/finding association.');
      if (dispositions.find(d => d.correctionId === cid)!.outcome === 'BLOCKED_INSUFFICIENT_SUPPORT' && a.action !== 'HOLD')
        throw new Error('Blocked correction cannot supply an active amendment.');
      usedCorrections.add(cid);
    }
    const refs = array(a.sourceIds).map(string);
    if (!refs.length || refs.some(ref => !sourceIds.includes(ref))) throw new Error('Unknown/missing source reference.');
    const original = object(byId.get(id)!.originalRecord), expected = object(a.original);
    if (expected.present !== Object.hasOwn(original, field) || !equal(expected.value, original[field] ?? null))
      throw new Error(`Original-value precondition failed: ${id}:${field}.`);
  }
  for (const d of dispositions)
    if (d.outcome !== 'BLOCKED_INSUFFICIENT_SUPPORT' && !usedCorrections.has(string(d.correctionId)))
      throw new Error('Correction disposition has no amendment.');
  // Every original affected field must be replaced or held, including dependent translations/labels.
  const affected = new Set(corrections.flatMap(c => array(c.findingIds).map(string)));
  for (const id of affected) {
    if (!byId.has(id)) throw new Error('Unknown proposal finding.');
    const original = object(byId.get(id)!.originalRecord);
    for (const field of CURRENT_FIELDS) if (Object.hasOwn(original, field) && !seen.has(`${id}:${field}`))
      throw new Error(`Dependent field not corrected or held: ${id}:${field}.`);
  }
  const records = [...byId.entries()].sort(([a], [b]) => a.localeCompare(b, 'en')).map(([id, f]) => {
    const original = object(f.originalRecord), fields: Data = {}, heldAssertions: Data[] = [];
    const these = amendments.filter(a => a.findingId === id);
    for (const field of CURRENT_FIELDS) {
      const a = these.find(a => a.field === field);
      if (a?.action === 'HOLD') { heldAssertions.push({ field, reason: a.reason, correctionIds: a.correctionIds,
        originalValue: original[field] ?? null, state: 'HELD_UNRESOLVED', allowedAsCurrentConclusion: false }); continue; }
      if (a || Object.hasOwn(original, field)) fields[field] = {
        value: a ? a.correctedDraftValue : original[field], state: a ? 'AMENDED_DRAFT' : 'UNREVIEWED_DRAFT',
        reliableConclusion: false, publicationAllowed: false,
        provenance: a ? { amendment: a, overlayReleaseId: overlay.releaseId } : {
          baseSha256: hashes.base, originalField: field, recordKey: f.recordKey, transformation: 'verbatim-unreviewed-copy' },
      };
    }
    const refs = [...new Set(these.flatMap(a => array(a.sourceIds).map(string)))].sort();
    return { findingId: id, stream: f.stream, recordKey: f.recordKey, workflowStatus: 'DRAFT', isExecutable: false,
      reviewStatus: DRAFT_REVIEW, allowedUses: { researchReview: true, approvedRetrieval: false, rulePublication: false, readinessEngine: false },
      currentDraft: { fields, heldAssertions }, successorEvidenceSourceIds: refs,
      originalCitation: { url: object(f.canonical).sourceUrl, section: object(f.canonical).exactSection,
        sourceVersion: object(f.canonical).sourceVersionOrDate, accessDate: object(f.canonical).accessedDate,
        combinedPublicationAccessDate: object(f.canonical).combinedPublicationAccessDate,
        historicalVersionVerifiedByThisTool: false },
      unresolvedQuestionIds: originalQuestions.filter(q => array(q.findingIds).includes(id)).map(q => q.questionId),
      translationReviewStatus: 'UNVERIFIED_TRANSLATIONS; INDEPENDENT_LANGUAGE_REVIEW_PENDING' };
  });
  const dataset = { schemaVersion: CORRECTED_SCHEMA, overlayReleaseId: overlay.releaseId, workflowStatus: 'DRAFT', isExecutable: false,
    originalWordingIsNotCurrentConclusion: true, historicalOriginalDataset: base, records };
  const csv = encodeCsv([['findingId', 'stream', 'workflowStatus', 'isExecutable', 'record_json'],
    ...records.map(r => [r.findingId, string(r.stream), r.workflowStatus, 'false', JSON.stringify(r)])], true);
  const rows = parseCsv(csv);
  if (rows.length !== records.length + 1 || rows.slice(1).some((row, i) => !equal(JSON.parse(row[4]!), records[i])))
    throw new Error('JSON/CSV consistency failed.');
  const report = { status: 'PASS_WITH_DOCUMENTED_REGULATORY_LIMITATIONS', correctionDispositions: dispositions,
    appliedAmendments: amendments.map(a => ({ ...a, sourceReferences: sourceRegistry.filter(s => array(a.sourceIds).includes(string(object(s).sourceId))) })),
    totalFindings: records.length, amendments: amendments.length, heldFields: records.reduce((n, r) => n + r.currentDraft.heldAssertions.length, 0),
    approvedRules: 0, executableRules: 0, openQuestionCount: originalQuestions.length,
    preservedUnresolvedPairs: array(register.overlapReviews).filter(p => object(p).relationshipClassification === 'UNRESOLVED'),
    correctedWordingDoesNotResolveApplicability: true, activeAffectedDependentFieldsWithoutDisposition: 0,
    comprehensiveRegulatoryReviewPerformed: false, sourceReverificationPerformed: false };
  return { dataset, csv, report, sourceRegistry, questions: originalQuestions, map };
}
