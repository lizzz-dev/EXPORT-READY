import type { Finding } from './consolidate.js';

// Retain the old broad cues for discovery ONLY, never as primary-review evidence.
const BROAD_TOPICS = [
  ['premarket-exemption', /510\s*\(\s*k\s*\)|premarket.{0,30}exempt/iu],
  ['quality-system', /\bQMSR\b|\bQSR\b|quality (?:management|system)|820\.10/iu],
  ['design-controls', /design.{0,15}(?:control|development)|820\.10\s*\(c\)/iu],
  ['registration-listing', /\bregistration\b|\blisting\b/iu],
  ['import-alert-76-01', /(?:import alert\s*|IA\s*)76[-\s]01/iu],
] as const;

const FOCUSED_TOPICS = [
  ['premarket-exemption', /(?:510\s*\(\s*k\s*\).{0,80}exempt|exempt.{0,80}510\s*\(\s*k\s*\)|premarket exemption)/iu],
  ['quality-system-applicability', /(?:(?:QMSR|CGMP|GMP|quality system).{0,55}applicab|applicab.{0,55}(?:QMSR|CGMP|GMP|quality system))/iu],
  ['design-controls', /design.{0,20}(?:control|development)/iu],
  ['registration-timing', /(?:registration.{0,60}(?:timing|pre-import|annual|window)|annual.{0,30}registration)/iu],
  ['device-listing', /(?:device|product).{0,15}listing|listing.{0,15}(?:responsibil|product code)/iu],
  ['us-agent-role', /U\.?S\.?\s*agent.{0,30}(?:eligib|responsib|dut|confirm)/iu],
  ['historical-quality-system', /(?:historical|legacy).{0,30}(?:QSR|quality system)/iu],
] as const;
const PRIMARY_FIELDS = ['topic', 'exactSection', 'sourceUrl', 'sourceTitle'] as const;
const CONTEXT_FIELDS = ['conditions', 'exceptions', 'combinedConditionsExceptions', 'productApplicability'] as const;
const GENERIC_SECTIONS = /^(?:overview|general|general information|guidance|introduction|unknown|n\/?a|not specified|(?:21\s*CFR\s*)?parts?\s+\d+(?:\s*[,;&]\s*\d+)*)$/iu;
const STOPWORDS = new Set('the a an and or of to for in on at by from with is are be as per this that these those must may not no only when where applies applicable fda regulation regulatory device devices requirement requirements'.split(' '));
type Evidence = { code: string; value: string; leftFields?: string[]; rightFields?: string[] };
export type OverlapCandidate = {
  leftRecordKey: string; leftFindingId: Finding['canonical']['findingId'];
  rightRecordKey: string; rightFindingId: Finding['canonical']['findingId'];
  confidence: 'HIGH' | 'MEDIUM' | 'LOW'; priorityReason: string; reasons: Evidence[];
  differingResearchFields: string[]; reviewStatus: 'REVIEW_REQUIRED'; legalConflict: 'UNDETERMINED';
};

const intersect = (a: Set<string>, b: Set<string>) => [...a].filter(value => b.has(value)).sort();
const normalized = (value: unknown) => typeof value === 'string' ? value.trim().toLowerCase().replace(/\s+/gu, ' ') : '';
function specificCfr(fields: [string, string][], title21Context: boolean): Set<string> {
  const references = new Set<string>();
  for (const [, text] of fields) {
    for (const match of text.matchAll(/\b21\s*CFR\s*(?:part\s*)?(\d+\.\d+)/giu)) references.add(`21 CFR ${match[1]}`);
    if (title21Context || /\b21\s*CFR/iu.test(text))
      for (const match of text.matchAll(/\b(8\d{2}\.\d+)\b/gu)) references.add(`21 CFR ${match[1]}`);
  }
  return references;
}
function contextPhrases(fields: [string, string][]): Set<string> {
  const phrases = new Set<string>();
  for (const [, text] of fields) {
    const tokens = normalized(text).match(/[\p{L}\p{N}]+/gu)?.filter(word => !STOPWORDS.has(word)) ?? [];
    for (let i = 0; i + 3 < tokens.length; i++) phrases.add(tokens.slice(i, i + 4).join(' '));
  }
  return phrases;
}
function referenceFields(fields: [string, string][], citation: string): string[] {
  const number = citation.slice(7).replaceAll('.', '\\.');
  const exactNumber = new RegExp(`(?<![\\d.])${number}(?![\\d.])`, 'u');
  return fields.filter(([, value]) => exactNumber.test(value)).map(([field]) => field);
}

export function findOverlaps(records: Finding[]) {
  const prepared = records.map(record => {
    const textFields = Object.entries(record.canonical).filter(([, value]) => typeof value === 'string') as [string, string][];
    const text = textFields.map(([, value]) => value).join('\n');
    const citations = new Set([...text.matchAll(/\b21\s*CFR\s*(?:part\s*)?(\d+(?:\.\d+)?)/giu)].map(m => `21 CFR ${m[1]}`));
    const primary = textFields.filter(([field]) => PRIMARY_FIELDS.includes(field as typeof PRIMARY_FIELDS[number]));
    const context = textFields.filter(([field]) => CONTEXT_FIELDS.includes(field as typeof CONTEXT_FIELDS[number]));
    const primaryText = primary.map(([, value]) => value).join('\n');
    const topic = typeof record.canonical.topic === 'string' ? record.canonical.topic : '';
    const products = new Set([...primaryText.matchAll(/\b(?:LRW|GEN|HTD)\b/gu)].map(m => m[0]));
    const alerts = new Set([...primaryText.matchAll(/(?:import alert|\bIA)\s*(\d{2}[-\s]\d{2})/giu)].map(m => m[1]!.replace(/\s/gu, '-')));
    let url: string | null = null;
    let title21 = /\b21\s*CFR/iu.test(primaryText);
    try {
      const parsed = new URL(String(record.canonical.sourceUrl)); parsed.hash = ''; url = parsed.href;
      if (parsed.hostname === 'www.ecfr.gov' || parsed.hostname === 'ecfr.gov') title21 ||= parsed.pathname.includes('/title-21/');
      if (parsed.hostname === 'www.accessdata.fda.gov' && parsed.pathname.endsWith('/classification.cfm')) {
        const code = parsed.searchParams.get('id'); if (code && /^[A-Z]{3}$/u.test(code)) products.add(code);
      }
    } catch { /* Invalid locators are reported separately, never fetched. */ }
    const section = typeof record.canonical.sourceUrl === 'string' ? record.canonical.sourceUrl.match(/\/title-21\/.*?section-(\d+\.\d+)/u)?.[1] : undefined;
    if (section) citations.add(`21 CFR ${section}`);
    const primaryCfr = specificCfr(primary, title21), contextCfr = specificCfr(context, title21);
    return { record, url, citations, primary, primaryCfr, contextCfr, products, alerts,
      section: normalized(record.canonical.exactSection), contextPhrases: contextPhrases(context),
      focused: new Set(FOCUSED_TOPICS.filter(([, pattern]) => pattern.test(topic)).map(([name]) => String(name))),
      primaryQualitySystem: /\bQMSR\b|\bQSR\b|quality system/iu.test(topic),
      themes: new Set(BROAD_TOPICS.filter(([, pattern]) => pattern.test(text)).map(([name]) => String(name))) };
  });
  const candidates: OverlapCandidate[] = [], lowConfidenceCandidates: OverlapCandidate[] = [];
  const rankingCounts = { HIGH: 0, MEDIUM: 0, LOW: 0 };
  for (let i = 0; i < prepared.length; i++) for (let j = i + 1; j < prepared.length; j++) {
    const left = prepared[i]!, right = prepared[j]!;
    const reasons: Evidence[] = [];
    const sameSource = !!left.url && left.url === right.url;
    const sameSection = sameSource && !!left.section && left.section === right.section && !GENERIC_SECTIONS.test(left.section);
    if (sameSource) reasons.push({ code: sameSection ? 'SAME_SOURCE_AND_SECTION' : 'SHARED_SOURCE_DOCUMENT', value: left.url! });
    for (const citation of left.citations) if (right.citations.has(citation)) reasons.push({ code: 'SHARED_CITATION_TEXT', value: citation });
    for (const theme of intersect(left.themes, right.themes)) reasons.push({ code: 'SHARED_RESEARCH_TOPIC_CUE', value: theme });
    const specific = intersect(left.primaryCfr, right.primaryCfr), focused = intersect(left.focused, right.focused);
    const products = intersect(left.products, right.products), alerts = intersect(left.alerts, right.alerts);
    const phrases = intersect(left.contextPhrases, right.contextPhrases);
    const contextualCfr = intersect(new Set([...left.primaryCfr, ...left.contextCfr]), new Set([...right.primaryCfr, ...right.contextCfr]));
    for (const citation of specific) reasons.push({ code: 'SHARED_PRIMARY_CFR_SECTION', value: citation,
      leftFields: referenceFields(left.primary, citation), rightFields: referenceFields(right.primary, citation) });
    for (const topic of focused) reasons.push({ code: 'SHARED_FOCUSED_TOPIC', value: topic });
    for (const code of products) reasons.push({ code: 'SHARED_CANDIDATE_PRODUCT_CODE', value: code });
    for (const alert of alerts) reasons.push({ code: 'SHARED_EXPLICIT_IMPORT_ALERT', value: alert });
    for (const phrase of phrases) reasons.push({ code: 'SHARED_CONDITION_EXCEPTION_CONTEXT', value: phrase });
    if (!reasons.length) continue;
    let confidence: OverlapCandidate['confidence'] = 'LOW', priorityReason = 'Only lexical, broad citation or discovery context; excluded from primary queue.';
    if (sameSection || (specific.length > 0 && focused.length > 0)) {
      confidence = 'HIGH'; priorityReason = sameSection ? 'Same source and non-generic exact section locator.' : 'Shared specific CFR section and focused research topic.';
    } else if (specific.length > 0 || (focused.length > 0 && (products.length > 0 || phrases.length > 0 || sameSource || contextualCfr.length > 0)) ||
      (alerts.length > 0 && left.primaryQualitySystem && right.primaryQualitySystem)) {
      confidence = 'MEDIUM'; priorityReason = specific.length ? 'Shared specific CFR section; interpretations/scope may differ.' :
        'Focused topic with independent scope/source/context support, or explicit alert plus quality-system context.';
    }
    const differingFields = ['productApplicability', 'conditions', 'exceptions', 'combinedConditionsExceptions',
      'reportedLegallyRequiredEvidence', 'suggestedSupportingEvidence'].filter(field =>
      JSON.stringify(left.record.canonical[field as keyof Finding['canonical']]) !== JSON.stringify(right.record.canonical[field as keyof Finding['canonical']]));
    rankingCounts[confidence]++;
    const candidate: OverlapCandidate = { leftRecordKey: left.record.recordKey, leftFindingId: left.record.canonical.findingId,
      rightRecordKey: right.record.recordKey, rightFindingId: right.record.canonical.findingId,
      confidence, priorityReason, reasons, differingResearchFields: differingFields, reviewStatus: 'REVIEW_REQUIRED', legalConflict: 'UNDETERMINED' };
    (confidence === 'LOW' ? lowConfidenceCandidates : candidates).push(candidate);
  }
  candidates.sort((a, b) => (a.confidence === 'HIGH' ? 0 : 1) - (b.confidence === 'HIGH' ? 0 : 1));
  return { methodVersion: 'evidence-tiers.v2', status: 'CANDIDATES_ONLY',
    limitations: 'Shared text/locators suggest review, not legal equivalence or contradiction. False positives and missed overlaps are possible. No findings merged, deleted or resolved.',
    rankingCounts, primaryReviewCount: candidates.length, candidateCount: candidates.length + lowConfidenceCandidates.length,
    candidates, lowConfidenceCandidates };
}
