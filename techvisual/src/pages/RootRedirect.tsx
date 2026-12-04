import { Navigate } from 'react-router-dom';
import { getStoredLang, pickInitialLang } from '../i18n/preference';

export default function RootRedirect() {
  const langs = typeof navigator === 'undefined' ? [] : navigator.languages ?? [navigator.language];
  return <Navigate to={`/${pickInitialLang(getStoredLang(), langs)}`} replace />;
}
