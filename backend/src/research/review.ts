export type Diagnostic = { code: string; stream: string; recordKey?: string; field?: string; message: string };
export type ReviewClass = 'A' | 'B' | 'C' | 'D';
export type WarningReview = {
  classification: ReviewClass; severity: 'INFO' | 'REVIEW_REQUIRED' | 'BLOCKING';
  rootCause: string; affectsOntologyMapping: boolean;
};

/** Workflow triage only: no source verification, legal review or rule approval. */
export function classifyWarning(warning: Diagnostic): WarningReview {
  const expected = (rootCause: string, review = false, affectsOntologyMapping = true): WarningReview => ({
    classification: 'A', severity: review ? 'REVIEW_REQUIRED' : 'INFO', rootCause, affectsOntologyMapping,
  });
  const human = (rootCause: string): WarningReview => ({ classification: 'C', severity: 'REVIEW_REQUIRED', rootCause, affectsOntologyMapping: true });
  if (warning.code === 'UNCLASSIFIED_PASSAGE') return human('passage-verification');
  if (warning.code === 'UNCLASSIFIED_EVIDENCE') return human('evidence-role');
  if (warning.code === 'COMBINED_CONDITIONS_EXCEPTIONS') return expected('combined-applicability', true);
  if (warning.code === 'COMBINED_SOURCE_DATES') return expected('combined-source-dates', true);
  if (warning.code === 'MISSING_CANONICAL_FIELD') {
    switch (warning.field) {
      case 'originalSourcePassage': return human('passage-verification');
      case 'reportedLegallyRequiredEvidence': return human('evidence-role');
      case 'sourceVersionOrDate': return human('combined-source-dates');
      case 'accessedDate': return expected('combined-source-dates');
      case 'conditions': case 'exceptions': return expected('combined-applicability');
      case 'suggestedSupportingEvidence': return expected('evidence-role');
      case 'originalReviewNotes': return expected('optional-review-notes', false, false);
    }
  }
  if (warning.code === 'UNMAPPED_ORIGINAL_FIELD') return expected('unmapped-original-field');
  return human('unresolved-source-field');
}

export function summarizeWarnings(warnings: Diagnostic[]) {
  const byClassification: Record<ReviewClass, number> = { A: 0, B: 0, C: 0, D: 0 };
  const bySeverity = { INFO: 0, REVIEW_REQUIRED: 0, BLOCKING: 0 };
  const groups = new Map<string, { code: string; stream: string; field: string | null; review: WarningReview; count: number }>();
  for (const warning of warnings) {
    const review = classifyWarning(warning);
    byClassification[review.classification]++;
    bySeverity[review.severity]++;
    const key = JSON.stringify([warning.code, warning.stream, warning.field ?? null]);
    const existing = groups.get(key);
    if (existing) existing.count++;
    else groups.set(key, { code: warning.code, stream: warning.stream, field: warning.field ?? null, review, count: 1 });
  }
  return { policyVersion: 'warning-triage.v1', byClassification, bySeverity, groups: [...groups.values()] };
}
