import { lazy } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import LangLayout from './pages/LangLayout';
import HomePage from './pages/HomePage';
import NotFoundPage from './pages/NotFoundPage';
import RootRedirect from './pages/RootRedirect';
import { LEARNING_PAGES } from './learning/catalogue';

const LessonPage = lazy(() => import('./pages/LessonPage'));
const EnginePreviewPage = lazy(() => import('./pages/enginePreview/EnginePreviewPage'));

const CareerPage = lazy(() => import('./learning/CareerPage'));
const CareerCatalogue = lazy(() => import('./learning/CareerPage').then(({ CareerCatalogue }) => ({ default: CareerCatalogue })));
const ReleasePage = lazy(() => import('./learning/ReleasePage'));
const ProjectPage = lazy(() => import('./learning/ProjectPage'));
const DashboardPage = lazy(() => import('./learning/DashboardPage'));

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<RootRedirect />} />
        <Route element={<LangLayout english />}>
          <Route path={LEARNING_PAGES.careers.path} element={<CareerCatalogue />} />
          <Route path={LEARNING_PAGES.qa.path} element={<CareerPage />} />
          <Route path={LEARNING_PAGES.incident.path} element={<ReleasePage />} />
          <Route path={LEARNING_PAGES.project.path} element={<ProjectPage />} />
          <Route path={LEARNING_PAGES.dashboard.path} element={<DashboardPage />} />
        </Route>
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
