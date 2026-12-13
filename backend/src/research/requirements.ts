import { parse, object, array, string, type Data } from './corrections.js';
import { sha256, stableJson } from './consolidate.js';
import { encodeCsv, parseCsv } from './csv.js';
import { RECIPE_SCHEMA, REQUIREMENT_SCHEMA, RESTRICTIONS, RECORD_TYPES, DISPOSITIONS, validateSchema } from './requirements-schema.js';

export type RegisterInputs = { corrected: string; report: string; reconciliation: string; families: string; recipe: string };
const same = (a: unknown, b: unknown) => stableJson(a) === stableJson(b);
const strings = (a: unknown) => array(a).map(string);
const sorted = (items: Data[], key: string) => [...items].sort((a, b) => String(a[key]) < String(b[key]) ? -1 : String(a[key]) > String(b[key]) ? 1 : 0);
const check = (ok: unknown, message: string): void => { if (!ok) throw new Error(message); };
const unique = (ids: string[], label: string) => check(new Set(ids).size === ids.length, `Duplicate ${label}.`);
const inspected = (s: Data) => s.verificationStatus === 'TEXT_INSPECTED';
const date = (v: unknown) => {
  const s = string(v); check(/^\d{4}-\d{2}-\d{2}$/u.test(s) && !Number.isNaN(Date.parse(s)) &&
    new Date(s).toISOString().slice(0, 10) === s, 'Invalid calendar date.'); return s;
};
export function safeRelativePath(value: unknown): string {
  const s = string(value);
  check(s.length <= 240 && !s.includes('\\') && s.split('/').every(p =>
    /^[A-Za-z0-9_-][A-Za-z0-9_.-]*$/u.test(p) && !/^(?:con|prn|aux|nul|com[0-9]|lpt[0-9])(?:\.|$)/iu.test(p)),
  'Unsafe relative evidence path.'); return s;
}
export function typedCsv(records: Data[], columns: string[]): string {
  const csv = encodeCsv([[...columns, 'record_json'], ...records.map(r => [...columns.map(k =>
    typeof r[k] === 'string' ? r[k] as string : JSON.stringify(r[k] ?? null)), JSON.stringify(r)])], true);
  const parsed = parseCsv(csv);
  check(parsed.length === records.length + 1 && parsed.slice(1).every((r, i) => same(JSON.parse(r[columns.length]!), records[i])),
    'Typed CSV round trip failed.'); return csv;
}

/** Pure structural/source-link validation. Legal accuracy and human approval cannot be inferred. */
export function buildRequirements(input: RegisterInputs) {
  const corrected = parse(input.corrected), report = parse(input.report), reconciliation = parse(input.reconciliation);
  const families = parse(input.families), recipe = parse(input.recipe);
  validateSchema(recipe, RECIPE_SCHEMA);
  date(recipe.preparedDate);
  check(corrected.schemaVersion === 'exportready.corrected-research-draft.v1' && corrected.workflowStatus === 'DRAFT' &&
    corrected.isExecutable === false, 'Expected corrected DRAFT input.');
  check(report.approvedRules === 0 && report.executableRules === 0 && families.status === 'PROVISIONAL' &&
    families.approvedForPublication === false, 'Input approval/publication boundary violated.');
  for (const key of ['corrected', 'report', 'reconciliation', 'families'] as const)
    check(object(recipe.inputHashes)[key] === sha256(input[key]), `Input hash precondition failed: ${key}.`);
  const findings = array(corrected.records).map(object), findingIds = findings.map(r => string(r.findingId));
  unique(findingIds, 'finding identity');
  check(findings.length > 0 && findings.length <= 1000 && findings.every(r => r.workflowStatus === 'DRAFT' && r.isExecutable === false),
    'Invalid finding set or promotion.');
  check(report.totalFindings === findings.length, 'Correction report count mismatch.');
  const findingMap = new Map(findings.map(r => [string(r.findingId), r]));
  const records = sorted(array(recipe.records).map(object), 'id'), sources = sorted(array(recipe.sources).map(object), 'sourceId');
  const recordIds = records.map(r => string(r.id)), sourceIds = sources.map(s => string(s.sourceId));
  unique(recordIds, 'record identity'); unique(records.map(r => string(r.semanticKey)), 'semantic key'); unique(sourceIds, 'source identity');
  const sourceMap = new Map(sources.map(s => [string(s.sourceId), s]));
  for (const s of sources) {
    check(date(s.accessDate) <= String(recipe.preparedDate), 'Source access date is after release date.');
    const url = object(s.canonicalUrl);
    if (s.authorityCategory === 'PROJECT_POLICY') check(url.state === 'NOT_APPLICABLE', 'Project policy cannot impersonate an official URL.');
    else {
      check(url.state === 'KNOWN', 'Official source needs a canonical locator, even when inaccessible.');
      const u = new URL(string(url.value));
      check(u.protocol === 'https:' && !u.username && !u.password && !u.port &&
        /(?:^|\.)(?:fda\.gov|ecfr\.gov|govinfo\.gov|dra\.gov\.pk|tipp\.gov\.pk|commerce\.gov\.pk|psw\.gov\.pk|fbr\.gov\.pk)$/u.test(u.hostname),
      'Unsafe/unapproved official source locator. No URL was fetched.');
      check(!inspected(s) || object(s.sourceVersion).state !== 'UNKNOWN', 'Inspected source version/currency must be recorded or explicitly unresolved.');
    }
    const passages = array(s.passages).map(object); unique(passages.map(p => string(p.passageId)), 'source passage identity');
    for (const f of array(s.captureFiles).map(object)) safeRelativePath(f.path);
    if (!inspected(s)) check(strings(s.publicIsoClauseNumbers).length === 0, 'Unverified ISO clause pointers cannot be accepted.');
  }
  const corrections = array(report.correctionDispositions).map(object).map(c => string(c.correctionId)); unique(corrections, 'correction');
  const questions = array(reconciliation.openQuestions).map(object), questionIds = questions.map(q => string(q.questionId));
  unique(questionIds, 'question');
  check(questions.length === report.openQuestionCount && questions.every(q => q.blocksAffectedApprovedRulePublication === true),
    'Unresolved question/publication restriction missing.');
  const pairs = array(reconciliation.overlapReviews).map(object).filter(p => p.relationshipClassification === 'UNRESOLVED');
  check(same(pairs, report.preservedUnresolvedPairs), 'Unresolved pair history differs.');
  const applied = array(report.appliedAmendments).map(object);
  for (const r of records) {
    const supported = strings(r.supportingFindingIds);
    check(supported.every(id => findingMap.has(id)), 'Unknown supporting finding.');
    const qs = [...new Set(supported.flatMap(id => strings(findingMap.get(id)!.unresolvedQuestionIds)))].sort();
    check(same([...strings(r.relatedQuestionIds)].sort(), qs) && qs.every(q => questionIds.includes(q)), 'Question links removed or invalid.');
    const cs = [...new Set(applied.filter(a => supported.includes(string(a.findingId))).flatMap(a => strings(a.correctionIds)))].sort();
    check(same([...strings(r.relatedCorrectionIds)].sort(), cs) && cs.every(c => corrections.includes(c)), 'Correction provenance removed or invalid.');
    const refs = array(r.sourceReferences).map(object);
    for (const ref of refs) {
      const source = sourceMap.get(string(ref.sourceId)); check(source, 'Dangling source reference.');
      const passage = array(source!.passages).map(object).find(p => p.passageId === ref.passageId);
      check(passage && passage.section === ref.section, 'Missing passage or exact section mismatch.');
    }
    const primary = sourceMap.get(string(refs[0]!.sourceId))!;
    check(r.authorityCategory === primary.authorityCategory, 'Primary authority classification mismatch.');
    if (r.normativeForce === 'BINDING_IF_APPLICABLE') {
      check(['BINDING_OBLIGATION', 'CONDITIONAL_OBLIGATION', 'EVIDENCE_REQUIREMENT'].includes(string(r.recordType)) &&
        primary.authorityCategory === 'BINDING_REGULATION' && inspected(primary) && r.verificationStatus === 'SOURCE_TEXT_INSPECTED_DRAFT' &&
        object(r.requiredAction).state === 'KNOWN', 'Unsupported mandatory claim or lower-authority promotion.');
    }
    if (['BINDING_OBLIGATION', 'CONDITIONAL_OBLIGATION', 'EVIDENCE_REQUIREMENT'].includes(string(r.recordType)))
      check(['BINDING_IF_APPLICABLE', 'UNRESOLVED'].includes(string(r.normativeForce)), 'Obligation must have binding support or remain explicitly unresolved.');
    if (object(r.legallyRequiredEvidence).state === 'KNOWN')
      check(r.normativeForce === 'BINDING_IF_APPLICABLE', 'Suggested evidence promoted into mandatory evidence.');
    if (r.recordType === 'ENFORCEMENT_CONDITION')
      check(primary.authorityCategory === 'IMPORT_ALERT_GUIDANCE' && r.normativeForce === 'NONBINDING', 'Import-alert authority promotion.');
    if (r.recordType === 'ENGINEERING_RECOMMENDATION')
      check(primary.authorityCategory === 'PROJECT_POLICY' && r.normativeForce === 'PROJECT_POLICY', 'Engineering policy misclassified.');
    if (r.recordType === 'BUYER_REQUIREMENT')
      check(primary.authorityCategory === 'BUYER_CONTRACT' && r.normativeForce === 'NONBINDING', 'Buyer condition misclassified as regulatory law.');
    if (r.normativeForce === 'SOURCE_DERIVED_CRITERION')
      check(inspected(primary) && ['BINDING_REGULATION', 'OFFICIAL_CLASSIFICATION_DATABASE'].includes(string(primary.authorityCategory)),
        'Unverified classification or exception criterion.');
    if (r.verificationStatus === 'SOURCE_TEXT_INSPECTED_DRAFT') check(inspected(primary), 'Uninspected source represented as inspected.');
    for (const rel of array(r.relationships).map(object))
      check(recordIds.includes(string(rel.targetId)) && rel.targetId !== r.id, 'Dangling/self relationship.');
    for (const iso of array(r.isoReferences).map(object)) {
      const source = sourceMap.get(string(iso.sourceId));
      check(source && inspected(source) && source.authorityCategory === 'BINDING_REGULATION' &&
        strings(source.publicIsoClauseNumbers).includes(string(iso.clause)) &&
        refs.some(ref => ref.sourceId === iso.sourceId && ref.section === iso.section), 'Unsupported ISO clause pointer.');
    }
  }
  const dependencyMap = new Map(records.map(r => [string(r.id), array(r.relationships).map(object)
    .filter(x => x.type === 'DEPENDS_ON').map(x => string(x.targetId))]));
  const visited = new Set<string>(), visiting = new Set<string>();
  const visit = (id: string) => { check(!visiting.has(id), 'Cyclic dependency.'); if (visited.has(id)) return;
    visiting.add(id); for (const next of dependencyMap.get(id)!) visit(next); visiting.delete(id); visited.add(id); };
  for (const id of recordIds) visit(id);
  const coverage = sorted(array(recipe.coverage).map(object), 'findingId'); unique(coverage.map(c => string(c.findingId)), 'coverage finding');
  check(same(coverage.map(c => c.findingId).sort(), [...findingIds].sort()), 'Missing/unknown finding coverage.');
  for (const c of coverage) {
    const mapped = records.filter(r => strings(r.supportingFindingIds).includes(string(c.findingId))).map(r => string(r.id)).sort();
    check(same([...strings(c.recordIds)].sort(), mapped), 'Coverage is not bidirectional or has dangling record IDs.');
    check(c.disposition !== 'MAPPED' || mapped.length > 0, 'Mapped finding has no candidate.');
  }
  const expectedHeld = findings.flatMap(f => array(object(f.currentDraft).heldAssertions).map(object)
    .map(h => ({ findingId: string(f.findingId), field: string(h.field), originalValue: h.originalValue })));
  const heldReviews = [...array(recipe.heldReviews).map(object)].sort((a, b) =>
    `${a.findingId}:${a.field}`.localeCompare(`${b.findingId}:${b.field}`, 'en'));
  const holdKey = (r: Data) => `${r.findingId}:${r.field}`;
  unique(heldReviews.map(holdKey), 'held-field review');
  check(expectedHeld.length === report.heldFields && same(expectedHeld.map(holdKey).sort(), heldReviews.map(holdKey).sort()),
    'Every held field must have exactly one disposition.');
  check(same(expectedHeld.map(holdKey).sort(), applied.filter(a => a.action === 'HOLD').map(holdKey).sort()), 'Held report/dataset mismatch.');
  for (const h of heldReviews) {
    const original = expectedHeld.find(v => holdKey(v) === holdKey(h))!;
    check(h.originalValueSha256 === sha256(stableJson(original.originalValue)), 'Held original-value hash mismatch.');
    check(strings(h.sourceIds).every(id => sourceMap.has(id)) && strings(h.recordIds).every(id => recordIds.includes(id)), 'Dangling held-field review link.');
    check(strings(h.recordIds).some(id => strings(records.find(r => r.id === id)!.supportingFindingIds).includes(string(h.findingId))),
      'Held-field disposition lacks its own finding-to-record link.');
    if (h.disposition === 'SUPPORTED_DRAFT_RESTORATION') {
      check(object(h.proposedDraftValue).state === 'KNOWN' && h.field !== 'explanation_roman_urdu', 'Unsupported restoration or unreviewed translation.');
      check(strings(h.sourceIds).every(id => inspected(sourceMap.get(id)!) || sourceMap.get(id)!.authorityCategory === 'PROJECT_POLICY'),
        'Restoration needs inspected source or explicit project context.');
    }
  }
  const familyReviews = sorted(array(recipe.familyReviews).map(object), 'familyId');
  unique(familyReviews.map(f => string(f.familyId)), 'family review');
  const expectedFamilies = array(families.families).map(object).map(f => string(f.candidateFamilyId));
  check(same([...expectedFamilies].sort(), familyReviews.map(f => f.familyId).sort()), 'Provisional family review missing.');
  for (const f of familyReviews) check(strings(f.recordIds).every(id => recordIds.includes(id)), 'Dangling family record.');
  const dataset = { schemaVersion: 'exportready.requirements-register.v1', releaseId: recipe.releaseId,
    preparedDate: recipe.preparedDate, records, ...RESTRICTIONS };
  validateSchema(dataset, REQUIREMENT_SCHEMA);
  const counts = (values: string[]) => Object.fromEntries([...new Set(values)].sort().map(v => [v, values.filter(x => x === v).length]));
  const validation = { status: 'PASS_WITH_LIMITATIONS', recordCount: records.length,
    countsByRecordType: Object.fromEntries(RECORD_TYPES.map(t => [t, records.filter(r => r.recordType === t).length])),
    countsByJurisdictionMembership: counts(records.flatMap(r => strings(r.jurisdiction))),
    countsByResearchStreamMembership: counts(records.flatMap(r => [...new Set(strings(r.supportingFindingIds).map(id => string(findingMap.get(id)!.stream)))])),
    findingCountsByStream: counts(findings.map(f => string(f.stream))),
    findingCoverageCount: coverage.length, heldFieldDispositionCount: heldReviews.length,
    heldDispositions: Object.fromEntries(DISPOSITIONS.map(d => [d, heldReviews.filter(h => h.disposition === d).length])), provisionalFamiliesReviewed: familyReviews.length,
    unresolvedQuestionCount: questions.length, unresolvedPairCount: pairs.length,
    sourceVerificationCounts: counts(sources.map(s => string(s.verificationStatus))),
    inputHashPreconditions: true, danglingReferences: 0, duplicateIds: 0, unsupportedMandatoryStructuralClaims: 0,
    draftOnly: true, approvedRules: 0, executableRules: 0, sourceInspectionIsNotLegalApproval: true,
    independentRegulatoryReview: 'PENDING', independentTranslationReview: 'PENDING',
    legalCompletenessAndSemanticAccuracy: 'NOT_AUTOMATICALLY_VERIFIABLE',
    countsAreNotVerifiedObligationCounts: true, membershipCountsMayOverlap: true };
  return { dataset, csv: typedCsv(records, ['id', 'recordType', 'title']), heldReviews,
    heldCsv: typedCsv(heldReviews, ['findingId', 'field', 'disposition']), sources,
    coverage: { findingCoverage: coverage, provisionalFamilyReviews: familyReviews, originalFamilyMap: families,
      sourceBackedCoverageComplete: false, completenessReview: 'PENDING' },
    unresolved: { status: 'UNRESOLVED', openQuestions: questions, preservedUnresolvedPairs: pairs,
      noPriorIssueResolvedByThisRelease: true }, validation };
}
