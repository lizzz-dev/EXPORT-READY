export type Schema = Record<string, unknown>;
export const RECORD_TYPES = ['BINDING_OBLIGATION', 'CONDITIONAL_OBLIGATION', 'ENFORCEMENT_CONDITION',
  'CLASSIFICATION_CRITERION', 'EXEMPTION', 'EVIDENCE_REQUIREMENT', 'ADVISORY_GUIDANCE',
  'BUYER_REQUIREMENT', 'ENGINEERING_RECOMMENDATION', 'CONTEXTUAL_INFORMATION'] as const;
export const DISPOSITIONS = ['SUPPORTED_DRAFT_RESTORATION', 'QUALIFIED_REWRITE_REQUIRED',
  'UNRESOLVED', 'REDUNDANT', 'OUT_OF_SCOPE', 'CONTEXT_ONLY'] as const;
export const RESTRICTIONS = { workflowStatus: 'DRAFT', isExecutable: false,
  reviewStatus: 'PENDING_INDEPENDENT_REVIEW', regulatoryApprovalStatus: 'NOT_APPROVED',
  publicationAllowed: false, approvedRetrievalAllowed: false, assessmentAllowed: false,
  preparedBy: 'AI_ASSISTED', humanReviewer: null } as const;
const text = { type: 'string', minLength: 1, maxLength: 12000 };
const id = { type: 'string', pattern: '^[A-Z][A-Z0-9_-]{1,99}$' };
const list = (items: Schema, minItems = 0): Schema => ({ type: 'array', items, minItems, maxItems: 1000 });
export const shape = (properties: Record<string, Schema>): Schema => ({ type: 'object', properties,
  required: Object.keys(properties), additionalProperties: false });
export const tagged = (value: Schema): Schema => ({ oneOf: [
  shape({ state: { const: 'KNOWN' }, value, reason: text }),
  shape({ state: { enum: ['UNKNOWN', 'UNRESOLVED', 'NOT_APPLICABLE'] }, value: { const: null }, reason: text }),
] });
const statuses = Object.fromEntries(Object.entries(RESTRICTIONS).map(([k, v]) => [k, { const: v }]));
const reference = shape({ sourceId: id, passageId: id, section: text });
export const RECORD_SCHEMA = shape({ id, semanticKey: id, title: text,
  recordType: { enum: RECORD_TYPES }, jurisdiction: { ...list({ enum: ['US', 'PK'] }, 1), uniqueItems: true },
  regulatoryAuthority: text, authorityCategory: { enum: ['BINDING_REGULATION', 'OFFICIAL_GUIDANCE',
    'IMPORT_ALERT_GUIDANCE', 'OFFICIAL_CLASSIFICATION_DATABASE', 'OFFICIAL_PROCESS_INFORMATION',
    'PROJECT_POLICY', 'BUYER_CONTRACT'] },
  normativeForce: { enum: ['BINDING_IF_APPLICABLE', 'SOURCE_DERIVED_CRITERION', 'NONBINDING', 'PROJECT_POLICY', 'UNRESOLVED'] },
  responsibleActor: tagged(list(text, 1)), productApplicability: tagged(list(text, 1)),
  requiredAction: tagged(text), applicabilityConditions: tagged(list(text, 1)),
  enforcementConditions: tagged(list(text, 1)), exceptions: tagged(list(text, 1)),
  legallyRequiredEvidence: tagged(list(text, 1)), suggestedSupportingEvidence: tagged(list(text, 1)),
  sourceDerivedStatement: text, reviewerInterpretation: list(text), engineeringRecommendations: list(text),
  atomicityRationale: text, exceptionPreservationRationale: text,
  sourceReferences: list(reference, 1), supportingFindingIds: { ...list(text, 1), uniqueItems: true },
  relatedCorrectionIds: { ...list(text), uniqueItems: true }, relatedQuestionIds: { ...list(text), uniqueItems: true },
  relationships: list(shape({ type: { enum: ['DEPENDS_ON', 'EXCEPTION_TO', 'EVIDENCE_FOR', 'RELATED_TO'] }, targetId: id })),
  isoReferences: list(shape({ edition: { const: 'ISO 13485:2016' }, clause: { type: 'string', pattern: '^\\d+(\\.\\d+)*$' },
    sourceId: id, section: text, referenceOnly: { const: true }, standardTextIncluded: { const: false } })),
  verificationStatus: { enum: ['SOURCE_TEXT_INSPECTED_DRAFT', 'PARTIAL_SOURCE_SUPPORT', 'UNRESOLVED_SOURCE_SUPPORT', 'PROJECT_CONTEXT_ONLY'] },
  limitations: list(text, 1), ...statuses });
export const REQUIREMENT_SCHEMA: Schema = { $schema: 'https://json-schema.org/draft/2020-12/schema',
  $id: 'urn:exportready:requirements-register:v1', title: 'DRAFT non-executable regulatory research register',
  ...shape({ schemaVersion: { const: 'exportready.requirements-register.v1' }, releaseId: text,
    preparedDate: { type: 'string', pattern: '^\\d{4}-\\d{2}-\\d{2}$' },
    records: list(RECORD_SCHEMA, 1), ...statuses }),
  $comment: 'See explicitly SYNTHETIC repository fixtures for valid examples. No fixture represents an approved rule.' };
export const SOURCE_SCHEMA = shape({ sourceId: id, title: text, publisher: text,
  authorityCategory: { enum: ['BINDING_REGULATION', 'OFFICIAL_GUIDANCE', 'IMPORT_ALERT_GUIDANCE',
    'OFFICIAL_CLASSIFICATION_DATABASE', 'OFFICIAL_PROCESS_INFORMATION', 'PROJECT_POLICY', 'BUYER_CONTRACT'] },
  canonicalUrl: tagged({ type: 'string', minLength: 1, maxLength: 3000 }),
  accessDate: { type: 'string', pattern: '^\\d{4}-\\d{2}-\\d{2}$' }, sourceVersion: tagged(text),
  verificationStatus: { enum: ['TEXT_INSPECTED', 'TEXT_INSPECTED_CURRENCY_LIMITED', 'LOCATOR_ONLY', 'INACCESSIBLE', 'PROJECT_REFERENCE'] },
  permittedUse: text, currencyLimitations: list(text, 1), publicIsoClauseNumbers: { ...list(text), uniqueItems: true },
  passages: list(shape({ passageId: id, section: text, excerpt: text,
    evidenceKind: { enum: ['OFFICIAL_EXCERPT', 'UNVERIFIED_LOCATOR_NOTE', 'PROJECT_POLICY_EXCERPT'] } }), 1),
  captureFiles: list(shape({ path: text, sha256: { type: 'string', pattern: '^[a-f0-9]{64}$' },
    bytes: { type: 'integer', minimum: 0, maximum: 10485760 },
    kind: { enum: ['RAW_HTML', 'PDF', 'INSPECTED_EXCERPT', 'ACCESS_FAILURE_METADATA', 'PROJECT_REFERENCE'] } }), 1),
  independentReviewStatus: { const: 'PENDING' } });
export const HELD_SCHEMA = shape({ findingId: text, field: text,
  originalValueSha256: { type: 'string', pattern: '^[a-f0-9]{64}$' }, disposition: { enum: DISPOSITIONS },
  reason: text, sourceIds: { ...list(id, 1), uniqueItems: true }, recordIds: { ...list(id, 1), uniqueItems: true },
  proposedDraftValue: tagged({ oneOf: [text, list(text, 1)] }), preparedBy: { const: 'AI_ASSISTED' },
  independentReviewStatus: { const: 'PENDING' } });
export const COVERAGE_SCHEMA = shape({ findingId: text,
  disposition: { enum: ['MAPPED', 'CONTEXT_ONLY', 'UNRESOLVED', 'OUT_OF_SCOPE'] },
  recordIds: { ...list(id), uniqueItems: true }, rationale: text });
export const RECIPE_SCHEMA = shape({ schemaVersion: { const: 'exportready.requirement-authoring.v1' },
  releaseId: text, preparedDate: { type: 'string', pattern: '^\\d{4}-\\d{2}-\\d{2}$' },
  inputHashes: shape(Object.fromEntries(['corrected', 'report', 'reconciliation', 'families'].map(k =>
    [k, { type: 'string', pattern: '^[a-f0-9]{64}$' }]))),
  records: list(RECORD_SCHEMA, 1), sources: list(SOURCE_SCHEMA, 1), heldReviews: list(HELD_SCHEMA),
  coverage: list(COVERAGE_SCHEMA, 1), familyReviews: list(shape({ familyId: text,
    recordIds: { ...list(id), uniqueItems: true }, review: text }), 1) });
REQUIREMENT_SCHEMA.$defs = { sourceRecord: SOURCE_SCHEMA, heldFieldReview: HELD_SCHEMA,
  findingCoverage: COVERAGE_SCHEMA, authoringRecipe: RECIPE_SCHEMA };

/** Implements exactly the keywords used by the bundled schemas; not an arbitrary-schema service. */
export function validateSchema(value: unknown, schema: Schema, location = '$'): void {
  const fail = (reason: string): never => { throw new Error(`${location}: ${reason}`); };
  if (schema.oneOf) {
    let passed = 0;
    for (const candidate of schema.oneOf as Schema[]) {
      try { validateSchema(value, candidate, location); passed++; } catch { /* Count matching alternatives. */ }
    }
    if (passed !== 1) fail('expected exactly one supported schema alternative');
    return;
  }
  if (Object.hasOwn(schema, 'const') && value !== schema.const) fail('fixed value/status violated');
  if (schema.enum && !(schema.enum as unknown[]).includes(value)) fail('unsupported enum value');
  if (schema.type === 'string') {
    if (typeof value !== 'string') fail('expected string');
    const s = value as string;
    if (s.length < Number(schema.minLength ?? 0) || s.length > Number(schema.maxLength ?? 100000)) fail('string length');
    if (schema.pattern && !new RegExp(String(schema.pattern), 'u').test(s)) fail('string pattern');
  }
  if (schema.type === 'integer' && (!Number.isSafeInteger(value) || Number(value) < Number(schema.minimum ?? 0) ||
    Number(value) > Number(schema.maximum ?? Number.MAX_SAFE_INTEGER))) fail('integer bounds');
  if (schema.type === 'array') {
    if (!Array.isArray(value)) fail('expected array');
    const items = value as unknown[];
    if (items.length < Number(schema.minItems ?? 0) || items.length > Number(schema.maxItems ?? 1000)) fail('array bounds');
    if (schema.uniqueItems && new Set(items.map(v => JSON.stringify(v))).size !== items.length) fail('duplicate array member');
    items.forEach((v, i) => validateSchema(v, schema.items as Schema, `${location}[${i}]`));
  }
  if (schema.type === 'object') {
    if (!value || typeof value !== 'object' || Array.isArray(value)) fail('expected object');
    const data = value as Record<string, unknown>, props = schema.properties as Record<string, Schema>;
    for (const key of schema.required as string[]) if (!Object.hasOwn(data, key)) fail(`missing ${key}`);
    for (const [key, v] of Object.entries(data)) {
      if (!Object.hasOwn(props, key)) fail('unknown field');
      validateSchema(v, props[key]!, `${location}.${key}`);
    }
  }
}
