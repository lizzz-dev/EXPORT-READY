import { useCallback, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { conceptKinds, knowledgeApi, type ConceptKind } from '../../api/knowledge';
import { useI18n } from '../../i18n/I18n';
import { DataState, DemoBadge, Empty, Original, OriginalNote, PageHeader, Pager, ReviewBadge, SearchField, SourceReference } from '../../shared/ui';
import { useResource } from '../../shared/useResource';
import { ConnectionList, SourceTable } from './components';

const matches = (query: string, ...values: string[]) => values.join(' ').normalize('NFKC').toLowerCase().includes(query.trim().normalize('NFKC').toLowerCase());

export function LibraryPage() {
  const { t } = useI18n();
  const resource = useResource(useCallback((signal: AbortSignal) => knowledgeApi.sources(0, signal, 5), []));
  return <>
    <PageHeader title="library" description="libraryIntro" />
    <div className="library-grid"><section className="panel"><div className="panel-heading"><h2>{t('overviewSources')}</h2><Link to="/sources">{t('viewAll')} <span aria-hidden="true">↗</span></Link></div>
      <DataState resource={resource}>{sources => <SourceTable sources={sources} />}</DataState>
      <OriginalNote />
    </section>
    <aside className="reading-guide"><h2>{t('sourceChecklist')}</h2><ol>
      <li><strong>{t('checkOriginal')}</strong><p>{t('checkOriginalText')}</p></li>
      <li><strong>{t('checkReview')}</strong><p>{t('checkReviewText')}</p></li>
      <li><strong>{t('checkScope')}</strong><p>{t('checkScopeText')}</p></li>
    </ol></aside></div>
    <section className="explore-section"><h2>{t('exploreTitle')}</h2><div className="explore-links">
      <Link className="explore-link" to="/concepts"><span className="section-index" aria-hidden="true">01</span><div><h3>{t('exploreConcepts')}</h3><p>{t('exploreConceptsText')}</p></div><span aria-hidden="true">↗</span></Link>
      <Link className="explore-link" to="/relationships"><span className="section-index" aria-hidden="true">02</span><div><h3>{t('exploreConnections')}</h3><p>{t('exploreConnectionsText')}</p></div><span aria-hidden="true">↗</span></Link>
    </div></section>
  </>;
}

export function SourcesPage() {
  const { t } = useI18n(); const [offset, setOffset] = useState(0); const [query, setQuery] = useState(''); const [review, setReview] = useState('all');
  const resource = useResource(useCallback((signal: AbortSignal) => knowledgeApi.sources(offset, signal), [offset]));
  return <><PageHeader title="sources" description="sourcesIntro" />
    <div className="toolbar"><SearchField value={query} onChange={setQuery} /><div className="select-field"><label htmlFor="review">{t('reviewFilter')}</label>
      <select id="review" value={review} onChange={e => setReview(e.target.value)}><option value="all">{t('allReviews')}</option><option value="unverified">{t('unreviewed')}</option><option value="rejected">{t('rejected')}</option></select></div></div>
    <section className="panel"><DataState resource={resource}>{sources => {
      const filtered = sources.filter(item => matches(query, item.title, item.publisher, item.source_key) && (review === 'all' || item.review_status === review));
      return <>{sources.length && !filtered.length ? <Empty filtered onClear={() => { setQuery(''); setReview('all'); }} /> : <SourceTable sources={filtered} />}
        <Pager offset={offset} count={sources.length} onChange={setOffset} /></>;
    }}</DataState></section><OriginalNote />
  </>;
}

export function ConceptsPage() {
  const { t } = useI18n(); const [offset, setOffset] = useState(0); const [query, setQuery] = useState(''); const [kind, setKind] = useState<ConceptKind | 'all'>('all');
  const resource = useResource(useCallback((signal: AbortSignal) => knowledgeApi.concepts(offset, signal), [offset]));
  return <><PageHeader title="concepts" description="conceptsIntro" />
    <div className="toolbar"><SearchField value={query} onChange={setQuery} /><div className="select-field"><label htmlFor="kind">{t('typeFilter')}</label>
      <select id="kind" value={kind} onChange={e => setKind(e.target.value as ConceptKind | 'all')}><option value="all">{t('allTypes')}</option>
        {conceptKinds.map(value => <option key={value} value={value}>{t(value)}</option>)}</select></div></div>
    <DataState resource={resource}>{concepts => {
      const filtered = concepts.filter(item => matches(query, item.label, item.definition, item.concept_key) && (kind === 'all' || item.kind === kind));
      return <section className="panel">{!filtered.length ? <Empty filtered={concepts.length > 0} onClear={concepts.length ? () => { setQuery(''); setKind('all'); } : undefined} /> :
        <div className="concept-list">{filtered.map(item => <article className="concept-record" key={item.concept_version_id}>
          <div className="record-heading"><span className="type-label">{t(item.kind)}</span><DemoBadge /><ReviewBadge value={item.review_status} /><Original className="record-code">v{item.version_no}</Original></div>
          <h2><Original>{item.label}</Original></h2><p><Original>{item.definition}</Original></p>
          <details><summary>{t('sourceContext')}</summary><dl className="compact-metadata"><div><dt>{t('conceptIdentity')}</dt><dd><Original className="code">{item.concept_key}</Original></dd></div>
            <div><dt>{t('section')}</dt><dd><Original className="code">{item.source_section_id}</Original></dd></div></dl></details>
        </article>)}</div>}
        <Pager offset={offset} count={concepts.length} onChange={setOffset} /></section>;
    }}</DataState><OriginalNote />
  </>;
}

export function ConnectionsPage() {
  const { t } = useI18n(); const [offset, setOffset] = useState(0); const [query, setQuery] = useState('');
  const resource = useResource(useCallback((signal: AbortSignal) => knowledgeApi.relationships(offset, signal), [offset]));
  return <><PageHeader title="connections" description="connectionsIntro" /><p className="context-note">{t('relationshipNote')}</p>
    <div className="toolbar"><SearchField value={query} onChange={setQuery} /></div>
    <section className="panel"><DataState resource={resource}>{connections => {
      const filtered = connections.filter(item => matches(query, item.subject_label, item.object_label, item.predicate_key, item.rationale));
      return <>{connections.length && !filtered.length ? <Empty filtered onClear={() => setQuery('')} /> : <ConnectionList connections={filtered} />}
        <Pager offset={offset} count={connections.length} onChange={setOffset} /></>;
    }}</DataState></section><OriginalNote />
  </>;
}

export function SourcePage() {
  const { t } = useI18n(); const { id = '' } = useParams(); const [offset, setOffset] = useState(0);
  const resource = useResource(useCallback((signal: AbortSignal) => knowledgeApi.detail(id, offset, signal), [id, offset]));
  return <><Link className="back-link" to="/sources">{t('backSources')}</Link><PageHeader title="sourceDetails" description="sourceIntro" />
    <DataState resource={resource}>{({ source, sections, connections }) => <>
      <section className="panel source-summary"><div className="record-heading"><DemoBadge /><ReviewBadge value={source.review_status} /><Original className="record-code">v{source.version_no}</Original></div>
        <h2><Original>{source.title}</Original></h2><p className="publisher-name"><Original>{source.publisher}</Original></p>
        <dl className="source-metadata"><div><dt>{t('authority')}</dt><dd>{t('policy')}</dd></div><div><dt>{t('retrieved')}</dt><dd><Original>{source.retrieved_at}</Original></dd></div>
          <div><dt>{t('published')}</dt><dd>{source.publication_date ? <Original>{source.publication_date}</Original> : t('notRecorded')}</dd></div>
          <div><dt>{t('effective')}</dt><dd>{source.effective_date ? <Original>{source.effective_date}</Original> : t('notRecorded')}</dd></div></dl>
        <div className="reference-block"><h3>{t('sourceReference')}</h3><SourceReference url={source.original_url} /></div>
        <details><summary>{t('details')}</summary><dl className="compact-metadata"><div><dt>{t('sourceIdentity')}</dt><dd><Original className="code">{source.id}</Original></dd></div>
          <div><dt>{t('capturedVersion')}</dt><dd><Original className="code">{source.source_version_id}</Original></dd></div></dl><p><Original>{source.unknown_dates_reason}</Original></p></details>
      </section><OriginalNote />
      <section className="detail-section"><h2>{t('sections')}</h2>{!sections.length ? <Empty /> : sections.map(item => <article className="panel section-record" key={item.id}>
        <div className="record-heading"><DemoBadge /><Original className="record-code">v{item.version_no}</Original></div>
        <h3><Original>{item.heading_path}</Original></h3><p className="section-locator"><span>{t('locator')}</span> <Original>{item.locator}</Original></p>
        <blockquote dir="ltr" lang="en">{item.section_text}</blockquote><div className="citation-line"><span>{t('citation')}</span><Original>{item.section_key} · v{item.version_no} · {item.locator}</Original></div>
        <details><summary>{t('checksum')}</summary><Original className="code fingerprint">{item.text_sha256}</Original><p className="field-hint">{t('fingerprintHint')}</p></details>
      </article>)}<Pager offset={offset} count={Math.max(sections.length, connections.length)} onChange={setOffset} /></section>
      <section className="detail-section"><h2>{t('relatedConcepts')}</h2><p className="context-note">{t('relationshipNote')}</p><div className="panel"><ConnectionList connections={connections} /></div></section>
    </>}</DataState>
  </>;
}
