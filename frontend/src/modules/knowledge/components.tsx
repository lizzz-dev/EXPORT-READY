import { Link } from 'react-router-dom';
import type { Relationship, Source } from '../../api/knowledge';
import { useI18n } from '../../i18n/I18n';
import { DemoBadge, Empty, Original, ReviewBadge } from '../../shared/ui';

export function SourceTable({ sources }: { sources: Source[] }) {
  const { t } = useI18n();
  if (!sources.length) return <Empty />;
  return <div className="table-scroll" role="region" aria-label={t('sources')} tabIndex={0}><table className="data-table">
    <caption className="sr-only">{t('sources')}</caption><thead><tr><th scope="col">{t('title')}</th><th scope="col">{t('publisher')}</th>
      <th scope="col">{t('version')}</th><th scope="col">{t('review')}</th></tr></thead><tbody>
      {sources.map(source => <tr key={source.id}><td className="source-title-cell"><Link to={`/sources/${source.id}`}>
        <Original>{source.title}</Original></Link><div className="record-subline"><DemoBadge /><Original className="record-code">{source.source_key}</Original></div></td>
        <td><Original>{source.publisher}</Original></td><td><Original>v{source.version_no}</Original></td>
        <td><ReviewBadge value={source.review_status} /></td></tr>)}
    </tbody></table></div>;
}

export function ConnectionList({ connections }: { connections: Relationship[] }) {
  const { t } = useI18n();
  if (!connections.length) return <Empty />;
  return <div className="connection-list">{connections.map(connection => <article className="connection" key={connection.relationship_version_id}>
    <div className="record-heading"><DemoBadge /><ReviewBadge value={connection.review_status} /><Original className="record-code">v{connection.version_no}</Original></div>
    <dl className="connection-path"><div><dt>{t('from')}</dt><dd><Original>{connection.subject_label}</Original></dd></div>
      <div><dt>{t('relationship')}</dt><dd>{connection.predicate_key === 'PRODUCT_HAS_CLASSIFICATION' ? t('productClassification') :
        connection.predicate_key === 'PRODUCT_HAS_INTENDED_USE' ? t('productIntendedUse') : <Original>{connection.predicate_key}</Original>}</dd></div>
      <div><dt>{t('to')}</dt><dd><Original>{connection.object_label}</Original></dd></div></dl>
    <div className="connection-citation"><span>{t('citation')}</span><Link to={`/sources/${connection.source_id}`}><Original>{connection.heading_path} · {connection.locator} · v{connection.source_version_no}</Original></Link></div>
    <details><summary>{t('details')}</summary><div className="connection-details"><Original className="code">{connection.predicate_key}</Original>
      <p><Original>{connection.rationale}</Original></p><p><Original>{connection.applicability_notes}</Original></p>
      <Original className="record-code">{connection.source_section_id}</Original></div></details>
  </article>)}</div>;
}
