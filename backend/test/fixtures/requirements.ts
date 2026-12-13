import { sha256, stableJson } from '../../src/research/consolidate.js';
import { RESTRICTIONS } from '../../src/research/requirements-schema.js';
import type { Data } from '../../src/research/corrections.js';
import type { RegisterInputs } from '../../src/research/requirements.js';

export const known = (value: unknown) => ({ state: 'KNOWN', value, reason: 'SYNTHETIC test value, not regulatory knowledge.' });
export const unresolved = () => ({ state: 'UNRESOLVED', value: null, reason: 'SYNTHETIC unresolved applicability.' });
/** 42 synthetic findings and 79 synthetic holds deliberately map many-to-one, not 42 invented rules. */
export function requirementFixture(binding = false) {
  const findings = Array.from({ length: 42 }, (_, i) => ({ findingId: `SYNTHETIC-${String(i + 1).padStart(3, '0')}`,
    stream: ['IA76-01', 'CLS', 'QMS', 'REG'][i % 4], workflowStatus: 'DRAFT', isExecutable: false,
    unresolvedQuestionIds: Array.from({ length: 11 }, (_, j) => `SYNTHETIC-Q${j}`),
    currentDraft: { fields: {}, heldAssertions: (i < 39 ? ['topic', 'jurisdiction'] : i === 39 ? ['topic'] : [])
      .map(field => ({ field, originalValue: `SYNTHETIC held ${i}:${field}`, allowedAsCurrentConclusion: false })) } }));
  const questions = Array.from({ length: 11 }, (_, i) => ({ questionId: `SYNTHETIC-Q${i}`,
    findingIds: findings.map(f => f.findingId), blocksAffectedApprovedRulePublication: true }));
  const pairs = [{ pairId: 'SYNTHETIC-PAIR-A', relationshipClassification: 'UNRESOLVED' },
    { pairId: 'SYNTHETIC-PAIR-B', relationshipClassification: 'UNRESOLVED' }];
  const source = (sourceId: string, project: boolean): Data => ({ sourceId, title: 'SYNTHETIC source, no legal text',
    publisher: 'SYNTHETIC publisher', authorityCategory: project ? 'PROJECT_POLICY' : 'BINDING_REGULATION',
    canonicalUrl: project ? { state: 'NOT_APPLICABLE', value: null, reason: 'SYNTHETIC project fixture.' } : known('https://www.ecfr.gov/SYNTHETIC'),
    accessDate: '2026-12-13', sourceVersion: known('SYNTHETIC-v1'),
    verificationStatus: project ? 'PROJECT_REFERENCE' : 'TEXT_INSPECTED', permittedUse: 'SYNTHETIC test text only.',
    currencyLimitations: ['SYNTHETIC no actual law or source inspection.'], publicIsoClauseNumbers: project ? [] : ['7.3'],
    passages: [{ passageId: 'SYNTHETIC-PASSAGE', section: 'SYNTHETIC section', excerpt: 'SYNTHETIC source sentence.',
      evidenceKind: project ? 'PROJECT_POLICY_EXCERPT' : 'OFFICIAL_EXCERPT' }],
    captureFiles: [{ path: 'captures/synthetic.txt', sha256: sha256('SYNTHETIC capture'), bytes: 17, kind: 'INSPECTED_EXCERPT' }],
    independentReviewStatus: 'PENDING' });
  const primary = binding ? 'SYNTHETIC-BINDING' : 'SYNTHETIC-PROJECT';
  const record: Data = { id: 'SYNTHETIC-RR-ONE', semanticKey: 'SYNTHETIC-ONE', title: 'SYNTHETIC criterion',
    recordType: binding ? 'CONDITIONAL_OBLIGATION' : 'ENGINEERING_RECOMMENDATION', jurisdiction: ['US'],
    regulatoryAuthority: 'SYNTHETIC only', authorityCategory: binding ? 'BINDING_REGULATION' : 'PROJECT_POLICY',
    normativeForce: binding ? 'BINDING_IF_APPLICABLE' : 'PROJECT_POLICY',
    responsibleActor: known(['SYNTHETIC actor']), productApplicability: unresolved(), requiredAction: known('Perform SYNTHETIC action.'),
    applicabilityConditions: unresolved(), enforcementConditions: unresolved(), exceptions: unresolved(),
    legallyRequiredEvidence: unresolved(), suggestedSupportingEvidence: known(['SYNTHETIC suggested template']),
    sourceDerivedStatement: 'SYNTHETIC criterion only.', reviewerInterpretation: ['SYNTHETIC interpretation.'],
    engineeringRecommendations: [], atomicityRationale: 'SYNTHETIC single action.', exceptionPreservationRationale: 'SYNTHETIC exceptions remain unknown.',
    sourceReferences: [{ sourceId: primary, passageId: 'SYNTHETIC-PASSAGE', section: 'SYNTHETIC section' }],
    supportingFindingIds: findings.map(f => f.findingId), relatedCorrectionIds: ['RC-01'], relatedQuestionIds: questions.map(q => q.questionId),
    relationships: [], isoReferences: [], verificationStatus: binding ? 'SOURCE_TEXT_INSPECTED_DRAFT' : 'PROJECT_CONTEXT_ONLY',
    limitations: ['SYNTHETIC test only; not approved.'], ...RESTRICTIONS };
  const holds = findings.flatMap(f => f.currentDraft.heldAssertions.map(h => ({ findingId: f.findingId, field: h.field,
    originalValueSha256: sha256(stableJson(h.originalValue)), disposition: 'UNRESOLVED', reason: `SYNTHETIC individual ${f.findingId}/${h.field}.`,
    sourceIds: [primary], recordIds: ['SYNTHETIC-RR-ONE'], proposedDraftValue: unresolved(),
    preparedBy: 'AI_ASSISTED', independentReviewStatus: 'PENDING' })));
  const raw = {
    corrected: stableJson({ schemaVersion: 'exportready.corrected-research-draft.v1', workflowStatus: 'DRAFT', isExecutable: false, records: findings }),
    report: stableJson({ approvedRules: 0, executableRules: 0, totalFindings: 42, heldFields: 79, openQuestionCount: 11,
      correctionDispositions: [{ correctionId: 'RC-01' }], preservedUnresolvedPairs: pairs,
      appliedAmendments: findings.flatMap(f => f.currentDraft.heldAssertions.map(h => ({ findingId: f.findingId, field: h.field,
        action: 'HOLD', correctionIds: ['RC-01'] }))) }),
    reconciliation: stableJson({ openQuestions: questions, overlapReviews: pairs }),
    families: stableJson({ status: 'PROVISIONAL', approvedForPublication: false,
      families: Array.from({ length: 14 }, (_, i) => ({ candidateFamilyId: `SYNTHETIC-FAMILY-${i}` })) }),
  };
  const recipe: Data = { schemaVersion: 'exportready.requirement-authoring.v1', releaseId: 'SYNTHETIC-RELEASE-v1', preparedDate: '2026-12-13',
    inputHashes: Object.fromEntries(Object.entries(raw).map(([k, v]) => [k, sha256(v)])), records: [record],
    sources: [source('SYNTHETIC-PROJECT', true), source('SYNTHETIC-BINDING', false)], heldReviews: holds,
    coverage: findings.map(f => ({ findingId: f.findingId, disposition: 'MAPPED', recordIds: ['SYNTHETIC-RR-ONE'], rationale: 'SYNTHETIC many-to-one coverage.' })),
    familyReviews: Array.from({ length: 14 }, (_, i) => ({ familyId: `SYNTHETIC-FAMILY-${i}`, recordIds: ['SYNTHETIC-RR-ONE'], review: 'SYNTHETIC organizing aid.' })) };
  const input: RegisterInputs = { ...raw, recipe: stableJson(recipe) };
  return { input, recipe };
}
