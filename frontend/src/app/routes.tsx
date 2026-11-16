import { BrowserRouter, Link, Navigate, Route, Routes } from 'react-router-dom';
import { useI18n } from '../i18n/I18n';
import { ConceptsPage, ConnectionsPage, LibraryPage, SourcePage, SourcesPage } from '../modules/knowledge/pages';
import { Shell } from './Shell';

function NotFound() {
  const { t } = useI18n();
  return <section className="state-panel"><h1 id="page-title" tabIndex={-1}>{t('notFound')}</h1><Link to="/library">{t('backLibrary')}</Link></section>;
}
export function AppRoutes() {
  return <BrowserRouter><Routes><Route element={<Shell />}>
    <Route index element={<Navigate to="/library" replace />} />
    <Route path="library" element={<LibraryPage />} />
    <Route path="sources" element={<SourcesPage />} />
    <Route path="sources/:id" element={<SourcePage />} />
    <Route path="concepts" element={<ConceptsPage />} />
    <Route path="relationships" element={<ConnectionsPage />} />
    <Route path="*" element={<NotFound />} />
  </Route></Routes></BrowserRouter>;
}
