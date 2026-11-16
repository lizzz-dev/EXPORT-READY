import { useEffect, useRef } from 'react';
import { NavLink, Outlet, useLocation } from 'react-router-dom';
import { isLocale, useI18n } from '../i18n/I18n';
import type { MessageKey } from '../i18n/messages';

// Future authorized modules can extend navigation/routes without changing pages.
const navigation: { path: string; label: MessageKey; end?: boolean }[] = [
  { path: '/library', label: 'library', end: true },
  { path: '/sources', label: 'sources' },
  { path: '/concepts', label: 'concepts' },
  { path: '/relationships', label: 'connections' },
];

export function Shell() {
  const { t, locale, setLocale } = useI18n();
  const { pathname } = useLocation(); const previous = useRef(pathname);
  useEffect(() => {
    const current = navigation.find(item => pathname.startsWith(item.path));
    document.title = `${t(current?.label ?? 'library')} · ExportReady`;
    if (previous.current !== pathname) document.getElementById('page-title')?.focus();
    previous.current = pathname;
  }, [pathname, t]);
  return <div className="app-shell">
    <a href="#main-content" className="skip-link">{t('skip')}</a>
    <aside className="sidebar">
      <NavLink className="brand" to="/library" aria-label="ExportReady"><span className="brand-mark" aria-hidden="true">ER</span><bdi dir="ltr">ExportReady</bdi></NavLink>
      <div className="nav-group-label">{t('browse')}</div>
      <nav className="primary-nav" aria-label={t('browse')}>
        {navigation.map(item => <NavLink key={item.path} to={item.path} end={item.end}>{t(item.label)}</NavLink>)}
      </nav>
      <p className="sidebar-note">{t('advisory')}</p>
    </aside>
    <div className="workspace">
      <header className="topbar"><span className="workspace-label"><span className="local-dot" aria-hidden="true" />{t('localWorkspace')}</span>
        <div className="language-control"><label htmlFor="language">{t('language')}</label><select id="language" value={locale}
          onChange={event => { if (isLocale(event.target.value)) setLocale(event.target.value); }}>
          <option value="en" lang="en">English</option><option value="ur-Latn-PK" lang="ur-Latn-PK">Roman Urdu</option>
          <option value="ur-PK" lang="ur-PK">اردو</option>
        </select></div>
      </header>
      <main id="main-content" tabIndex={-1}>
        <div className="demo-notice" role="note"><strong>{t('demoTitle')}</strong><span>{t('demoNotice')}</span></div>
        <Outlet />
      </main>
      <footer className="workspace-footer">{t('privacyNotice')}</footer>
    </div>
  </div>;
}
