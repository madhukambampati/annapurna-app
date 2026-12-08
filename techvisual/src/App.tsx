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
const BrowserCheckoutPage = lazy(() => import('./learning/BrowserCheckoutPage'));
const QaAssessmentPage = lazy(() => import('./learning/QaAssessmentPage'));
const FlakyCheckoutPage = lazy(() => import('./learning/releaseReliability/FlakyCheckoutPage'));
const PortfolioPage = lazy(() => import('./learning/releaseReliability/PortfolioPage'));
const TrackPage = lazy(() => import('./learning/TrackPage'));
const CanaryPage = lazy(() => import('./learning/canary/CanaryPage'));
const IncidentCatalogue = lazy(() => import('./learning/rolloutIncidents/IncidentCatalogue'));
const RolloutIncidentPage = lazy(() => import('./learning/rolloutIncidents/RolloutIncidentPage'));
const ClusterTerminalPage = lazy(() => import('./learning/ClusterTerminalPage'));
const ComparisonPage = lazy(() => import('./learning/ComparisonPage'));
const ComparisonCatalogue = lazy(() => import('./learning/ComparisonPage').then(({ ComparisonCatalogue }) => ({ default: ComparisonCatalogue })));
const DashboardPage = lazy(() => import('./learning/DashboardPage'));

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<RootRedirect />} />
        <Route element={<LangLayout english />}>
          <Route path={LEARNING_PAGES.careers.path} element={<CareerCatalogue />} />
          <Route path={LEARNING_PAGES.qa.path} element={<CareerPage />} />
          <Route path="/career-paths/:track" element={<TrackPage />} />
          <Route path={LEARNING_PAGES.incident.path} element={<ReleasePage />} />
          <Route path={LEARNING_PAGES.project.path} element={<ProjectPage />} />
          <Route path={LEARNING_PAGES.browser.path} element={<BrowserCheckoutPage />} />
          <Route path={LEARNING_PAGES.qaAssessment.path} element={<QaAssessmentPage />} />
          <Route path={LEARNING_PAGES.flakyCheckout.path} element={<FlakyCheckoutPage />} />
          <Route path={LEARNING_PAGES.qaPortfolio.path} element={<PortfolioPage />} />
          <Route path={LEARNING_PAGES.canary.path} element={<CanaryPage />} />
          <Route path={LEARNING_PAGES.terminal.path} element={<ClusterTerminalPage />} />
          <Route path={LEARNING_PAGES.troubleshooting.path} element={<IncidentCatalogue />} />
          <Route path="/troubleshooting/:scenario" element={<RolloutIncidentPage />} />
          <Route path={LEARNING_PAGES.comparisons.path} element={<ComparisonCatalogue />} />
          <Route path="/compare/:comparison" element={<ComparisonPage />} />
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
