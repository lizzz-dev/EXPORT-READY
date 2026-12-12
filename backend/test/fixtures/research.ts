import { STREAMS, type InputPair, type Json, type ObjectData } from '../../src/research/consolidate.js';
import { encodeCsv } from '../../src/research/csv.js';

/** Generated test data only: no FDA passages, real legal interpretations or review signatures. */
export function syntheticInputs(): InputPair[] {
  return STREAMS.map(spec => {
    const findings = Array.from({ length: spec.expectedCount }, (_, i): ObjectData => ({
      finding_id: `SYNTHETIC_${spec.stream}_${i + 1}`, topic: 'SYNTHETIC research topic',
      official_source_title: 'SYNTHETIC source', official_source_url: `https://example.invalid/${spec.stream}`,
      exact_section: 'SYNTHETIC section 1', product_applicability: 'SYNTHETIC product only',
      explanation_en: 'SYNTHETIC explanation, with comma and "quotes".\nSecond line.',
      explanation_roman_urdu: 'SYNTHETIC misaal', proposed_kb_labels: ['SYNTHETIC_CANDIDATE'],
      ...(spec.stream === 'IA76-01' ? { source_evidence: 'SYNTHETIC evidence; quotation status unknown',
        conditions_exceptions: 'SYNTHETIC combined condition / exception', fda_evidence_documentation: 'SYNTHETIC unspecified evidence',
        publication_access_date: 'SYNTHETIC combined dates', status: 'SYNTHETIC draft, not approved',
        exportready_usage: ['SYNTHETIC research only'] } : {
        original_source_passage: 'SYNTHETIC claimed passage', source_version_or_date: 'SYNTHETIC v1', accessed_date: '2026-11-24',
        conditions: 'SYNTHETIC condition', exceptions: 'SYNTHETIC exception', legally_required_evidence: 'SYNTHETIC reported requirement',
        suggested_supporting_evidence: 'SYNTHETIC suggestion', verification_status: 'SYNTHETIC draft pending human review',
        review_notes: 'SYNTHETIC unresolved note', exportready_usage: 'SYNTHETIC research only',
      }),
    }));
    return pairFor(spec, { dataset_name: 'SYNTHETIC fixture', findings_count: findings.length,
      official_sources: [{ title: 'SYNTHETIC metadata retained' }], findings });
  });
}

export function pairFor(spec: InputPair['spec'], document: Json): InputPair {
  const records = (Array.isArray(document) ? document : (document as ObjectData).findings) as ObjectData[];
  const headers = [...new Set(records.flatMap(r => Object.keys(r)))];
  return { spec, json: Buffer.from(JSON.stringify(document)), csv: Buffer.from(encodeCsv([headers, ...records.map(row => headers.map(key => {
    const value = row[key];
    return Array.isArray(value) && value.every(v => typeof v === 'string') ? value.join('; ') :
      value === undefined || value === null ? '' : typeof value === 'string' ? value : JSON.stringify(value);
  }))])) };
}
