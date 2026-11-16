export class ApiError extends Error {
  constructor(public readonly code: 'unavailable' | 'invalid-data' | 'not-found') { super(code); }
}
export type Source = {
  id: string; source_key: string; is_synthetic: true; source_version_id: string; version_no: number;
  title: string; publisher: string; original_url: string; review_status: 'unverified' | 'rejected';
  authority_category: 'internal_project_evaluation_policy'; retrieved_at: string;
  publication_date: string | null; effective_date: string | null; unknown_dates_reason: string;
  snapshot_sha256: string;
};
export const conceptKinds = ['device_category', 'intended_use', 'classification', 'actor_role',
  'manufacturing_process', 'qms_concept', 'evidence_kind', 'iso_clause_reference', 'import_alert',
  'pathway', 'applicability_condition', 'guidance_step', 'knowledge_term'] as const;
export type ConceptKind = typeof conceptKinds[number];
export type Concept = {
  id: string; concept_key: string; kind: ConceptKind; is_synthetic: true;
  concept_version_id: string; version_no: number; label: string; definition: string;
  review_status: 'unreviewed'; source_section_id: string;
};
export type Section = {
  id: string; source_version_id: string; version_no: number; section_key: string;
  heading_path: string; locator: string; page_no: number | null; section_text: string;
  text_sha256: string; original_url: string; review_status: string; snapshot_sha256: string;
};
export type Relationship = {
  id: string; relationship_key: string; is_synthetic: true; relationship_version_id: string;
  version_no: number; predicate_key: string; predicate_version_id: string;
  subject_version_id: string; subject_label: string; subject_kind: string;
  object_version_id: string; object_label: string; object_kind: string;
  rationale: string; applicability_notes: string; review_status: 'unreviewed';
  source_section_id: string; section_key: string; heading_path: string; locator: string;
  text_sha256: string; source_version_id: string; source_version_no: number;
  original_url: string; source_id: string; source_review_status: string;
};

type RecordData = Record<string, unknown>;
export const validId = (value: unknown): value is string => typeof value === 'string' &&
  /^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(value);
const record = (v: unknown): v is RecordData => typeof v === 'object' && v !== null && !Array.isArray(v);
const strings = (v: RecordData, keys: string[]) => keys.every(key => typeof v[key] === 'string' && (v[key] as string).length <= 100000);
const ids = (v: RecordData, keys: string[]) => keys.every(key => validId(v[key]));
const version = (v: unknown) => Number.isSafeInteger(v) && Number(v) > 0;
const digest = (v: unknown) => typeof v === 'string' && /^[a-f0-9]{64}$/.test(v);
const date = (v: unknown) => v === null || (typeof v === 'string' && v.length <= 40 && !Number.isNaN(Date.parse(v)));

export function safeReference(value: string): URL | null {
  try {
    const url = new URL(value);
    return url.protocol === 'https:' && !url.username && !url.password ? url : null;
  } catch { return null; }
}
const source = (v: unknown): v is Source => record(v) && v.is_synthetic === true &&
  ids(v, ['id', 'source_version_id']) && version(v.version_no) &&
  strings(v, ['source_key', 'title', 'publisher', 'original_url', 'unknown_dates_reason', 'retrieved_at']) &&
  (v.review_status === 'unverified' || v.review_status === 'rejected') &&
  v.authority_category === 'internal_project_evaluation_policy' && safeReference(String(v.original_url)) !== null &&
  date(v.retrieved_at) && date(v.publication_date) && date(v.effective_date) && digest(v.snapshot_sha256);
const concept = (v: unknown): v is Concept => record(v) && v.is_synthetic === true &&
  ids(v, ['id', 'concept_version_id', 'source_section_id']) && version(v.version_no) && v.review_status === 'unreviewed' &&
  strings(v, ['concept_key', 'label', 'definition']) && conceptKinds.includes(v.kind as ConceptKind);
const section = (v: unknown): v is Section => record(v) && ids(v, ['id', 'source_version_id']) &&
  version(v.version_no) && strings(v, ['section_key', 'heading_path', 'locator', 'section_text', 'original_url', 'review_status']) &&
  safeReference(String(v.original_url)) !== null && digest(v.text_sha256) && digest(v.snapshot_sha256) &&
  (v.page_no === null || version(v.page_no));
const relationship = (v: unknown): v is Relationship => record(v) && v.is_synthetic === true &&
  ids(v, ['id', 'relationship_version_id', 'predicate_version_id', 'subject_version_id', 'object_version_id',
    'source_section_id', 'source_version_id', 'source_id']) && version(v.version_no) && version(v.source_version_no) &&
  v.review_status === 'unreviewed' && digest(v.text_sha256) && strings(v, ['relationship_key', 'predicate_key',
    'subject_label', 'object_label', 'subject_kind', 'object_kind', 'rationale', 'applicability_notes',
    'section_key', 'heading_path', 'locator', 'original_url', 'source_review_status']) && safeReference(String(v.original_url)) !== null;

async function get(path: string, signal: AbortSignal): Promise<unknown> {
  const controller = new AbortController();
  const abort = () => controller.abort();
  signal.addEventListener('abort', abort, { once: true });
  if (signal.aborted) controller.abort();
  const timeout = setTimeout(abort, 10000);
  try {
    const response = await fetch(path, { method: 'GET', credentials: 'omit', redirect: 'error',
      headers: { Accept: 'application/json' }, signal: controller.signal });
    if (response.status === 404) throw new ApiError('not-found');
    if (!response.ok) throw new ApiError('unavailable');
    const body: unknown = await response.json();
    if (!record(body) || body.mode !== 'SYNTHETIC_ONLY') throw new ApiError('invalid-data');
    return body.data;
  } catch (error) {
    if (error instanceof ApiError) throw error;
    throw new ApiError('unavailable');
  } finally { clearTimeout(timeout); signal.removeEventListener('abort', abort); }
}
async function list<T>(path: string, check: (v: unknown) => v is T, signal: AbortSignal): Promise<T[]> {
  const value = await get(path, signal);
  if (!Array.isArray(value) || value.length > 50 || !value.every(check)) throw new ApiError('invalid-data');
  return value;
}
export const pageSize = 20;
const pagination = (offset: number, limit = pageSize) => `?limit=${limit}&offset=${offset}`;
const sourcePath = (id: string) => {
  if (!validId(id)) throw new ApiError('not-found');
  return `/api/v1/sources/${encodeURIComponent(id.toLowerCase())}`;
};
export const knowledgeApi = {
  sources: (offset: number, signal: AbortSignal, limit = pageSize) => list(`/api/v1/sources${pagination(offset, limit)}`, source, signal),
  concepts: (offset: number, signal: AbortSignal) => list(`/api/v1/concepts${pagination(offset)}`, concept, signal),
  relationships: (offset: number, signal: AbortSignal) => list(`/api/v1/relationships${pagination(offset)}`, relationship, signal),
  async detail(id: string, offset: number, signal: AbortSignal) {
    const path = sourcePath(id);
    const [item, sections, connections] = await Promise.all([
      get(path, signal), list(`${path}/sections${pagination(offset)}`, section, signal),
      list(`${path}/ontology${pagination(offset)}`, relationship, signal),
    ]);
    if (!source(item) || item.id !== id.toLowerCase() || connections.some(c => c.source_id !== id.toLowerCase())) throw new ApiError('invalid-data');
    return { source: item, sections, connections };
  },
};
