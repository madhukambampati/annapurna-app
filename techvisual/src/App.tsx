import { lazy } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import LangLayout from './pages/LangLayout';
import HomePage from './pages/HomePage';
import NotFoundPage from './pages/NotFoundPage';
import RootRedirect from './pages/RootRedirect';

const LessonPage = lazy(() => import('./pages/LessonPage'));
const EnginePreviewPage = lazy(() => import('./pages/enginePreview/EnginePreviewPage'));

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<RootRedirect />} />
        <Route path="/:lang" element={<LangLayout />}>
          <Route index element={<HomePage />} />
          <Route path="engine-preview" element={<EnginePreviewPage />} />
          <Route path="not-found" element={<NotFoundPage />} />
          <Route path=":slug" element={<LessonPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Route>
        <Route path="*" element={<RootRedirect />} />
      </Routes>
    </BrowserRouter>
  );
}
