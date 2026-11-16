import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { pageSize, safeReference } from '../api/knowledge';
import { useI18n } from '../i18n/I18n';
import type { MessageKey } from '../i18n/messages';
import type { Resource } from './useResource';

export function PageHeader({ title, description, action }: { title: MessageKey; description: MessageKey; action?: ReactNode }) {
  const { t } = useI18n();
  return <header className="page-header"><div><h1 id="page-title" tabIndex={-1}>{t(title)}</h1><p>{t(description)}</p></div>{action}</header>;
}
export function DemoBadge() { return <span className="badge demo-badge">{useI18n().t('demo')}</span>; }
export function ReviewBadge({ value }: { value: string }) {
  const { t } = useI18n();
  return <span className={`badge ${value === 'rejected' ? 'rejected-badge' : 'review-badge'}`}>{t(value === 'rejected' ? 'rejected' : 'unreviewed')}</span>;
}
export function Original({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <bdi dir="ltr" lang="en" className={`original ${className}`}>{children}</bdi>;
}
export function OriginalNote() {
  const { t } = useI18n();
  return <p className="original-note"><span>{t('original')}</span> {t('originalNotice')}</p>;
}
export function DataState<T>({ resource, children }: { resource: Resource<T>; children: (data: T) => ReactNode }) {
  const { t } = useI18n();
  if (resource.state.status === 'loading') return <div className="state-panel" role="status" aria-live="polite"><span className="loading-mark" />{t('loading')}</div>;
  if (resource.state.status === 'error') {
    const code = resource.state.error.code;
    return <div className="state-panel error-state" role="alert"><h2>{t(code === 'not-found' ? 'missingTitle' : code === 'invalid-data' ? 'invalidTitle' : 'errorTitle')}</h2>
      <p>{t(code === 'not-found' ? 'missingText' : code === 'invalid-data' ? 'invalidText' : 'errorText')}</p>
      <button className="button" onClick={resource.retry}>{t('retry')}</button>
      {code === 'not-found' && <Link to="/sources">{t('backSources')}</Link>}</div>;
  }
  return children(resource.state.data);
}
export function Empty({ filtered = false, onClear }: { filtered?: boolean; onClear?: () => void }) {
  const { t } = useI18n();
  return <div className="state-panel empty-state"><h2>{t(filtered ? 'noMatches' : 'emptyTitle')}</h2>
    <p>{t(filtered ? 'changeSearch' : 'emptyText')}</p>{onClear && <button className="button" onClick={onClear}>{t('clear')}</button>}</div>;
}
export function Pager({ offset, count, onChange }: { offset: number; count: number; onChange: (offset: number) => void }) {
  const { t } = useI18n();
  return <nav className="pager" aria-label={t('pagination')}><span>{t('page', { page: offset / pageSize + 1 })}</span><div>
    <button className="button quiet" disabled={offset === 0} onClick={() => onChange(Math.max(0, offset - pageSize))}>{t('previous')}</button>
    <button className="button quiet" disabled={count < pageSize || offset >= 10000} onClick={() => onChange(offset + pageSize)}>{t('next')}</button>
  </div></nav>;
}
export function SearchField({ value, onChange }: { value: string; onChange: (value: string) => void }) {
  const { t } = useI18n();
  return <div className="search-field"><label htmlFor="record-search">{t('search')}</label>
    <input id="record-search" type="search" maxLength={200} value={value} onChange={e => onChange(e.target.value)} aria-describedby="search-hint" />
    <p id="search-hint" className="field-hint">{t('searchHint')}</p></div>;
}
export function SourceReference({ url }: { url: string }) {
  const { t } = useI18n(); const parsed = safeReference(url);
  if (!parsed) return <span>{t('notRecorded')}</span>;
  const demo = parsed.hostname === 'example.invalid' || parsed.hostname.endsWith('.example.invalid');
  return <div className="source-reference">{demo ? <Original className="code">{url}</Original> :
    <a href={parsed.href} target="_blank" rel="noopener noreferrer"><Original>{url}</Original></a>}
    {demo && <small>{t('demoReference')}</small>}</div>;
}
