import { lazy } from './lib/lazy';
import { Suspense } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { useDocumentHead } from './lib/useDocumentHead';
import { learningHead, learningIntro, learningStatus } from './seo/myLearning';
import RootLayout from './pages/RootLayout';
import HomePage from './pages/HomePage';
const Engineering = lazy(() => import('./studio/EngineeringPage'));
const Workbench = lazy(() => import('./studio/WorkbenchPage'));
const Track = lazy(() => import('./studio/paths/TrackPage'));
const Applied = lazy(() => import('./studio/AppliedPage'));
const NotFoundPage = lazy(() => import('./pages/NotFoundPage'));

// Every section is its own chunk: the home page loads none of them.
const ProgrammingPage = lazy(() => import('./programming/ProgrammingPage'));
const LearnPage = lazy(() => import('./pages/learn/LearnPage'));
const TopicPage = lazy(() => import('./pages/learn/TopicPage'));
const LessonPage = lazy(() => import('./pages/LessonPage'));
const CareerPathsPage = lazy(() => import('./pages/careers/CareerPathsPage'));
const CareerPathPage = lazy(() => import('./pages/careers/CareerPathPage'));
const VisualLearningPage = lazy(() => import('./pages/VisualLearningPage'));
const LabsPage = lazy(() => import('./pages/labs/LabsPage'));
const LabPage = lazy(() => import('./pages/labs/LabPage'));
const TroubleshootingPage = lazy(() => import('./pages/troubleshooting/TroubleshootingPage'));
const ScenarioPage = lazy(() => import('./pages/troubleshooting/ScenarioPage'));
const MyLearningPage = lazy(() => import('./pages/my-learning/MyLearningPage'));
const AboutPage = lazy(() => import('./pages/site/AboutPage'));
const PrivacyPage = lazy(() => import('./pages/site/PrivacyPage'));
const SponsorsPage = lazy(() => import('./pages/site/SponsorsPage'));
const ComparePage = lazy(() => import('./pages/compare/ComparePage'));
const ComparisonPage = lazy(() => import('./pages/compare/ComparisonPage'));
const InterviewsPage = lazy(() => import('./pages/interviews/InterviewsPage'));
const InterviewSetPage = lazy(() => import('./pages/interviews/InterviewSetPage'));
const AssessmentsPage = lazy(() => import('./pages/assessments/AssessmentsPage'));
const AssessmentPage = lazy(() => import('./pages/assessments/AssessmentPage'));
const ProjectsPage = lazy(() => import('./pages/projects/ProjectsPage'));
const ProjectPage = lazy(() => import('./pages/projects/ProjectPage'));
const WorkplacePage = lazy(() => import('./pages/workplace/WorkplacePage'));
const TicketPage = lazy(() => import('./pages/workplace/TicketPage'));
const TutorPage = lazy(() => import('./pages/tutor/TutorPage'));
const SearchPage = lazy(() => import('./pages/SearchPage'));
const EnginePreviewPage = lazy(() => import('./pages/enginePreview/EnginePreviewPage'));

// Keep the private route readable on an in-app visit while the dashboard
// downloads. Do not show a zero balance or an empty account before it loads.
function LearningOpening() {
  useDocumentHead(learningHead);
  return (
    <header className="page-header loading">
      <h1>My Learning</h1>
      <p>{learningIntro}</p>
      <p role="status">{learningStatus}</p>
    </header>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<RootLayout />}>
          <Route index element={<HomePage />} />
          <Route path="engineering" element={<Engineering />} />
          <Route path="specializations" element={<Navigate to="/engineering#specializations" replace />} />
          <Route path="engineering/cases" element={<Navigate to="/engineering#cases" replace />} />
          <Route path="engineering/:id" element={<Workbench />} />
          <Route path="engineering/cases/:id" element={<Applied kind="case" />} />
          <Route path="engineering/projects/:id" element={<Applied kind="project" />} />
          <Route path="specializations/:id" element={<Track />} />
          <Route path="programming" element={<ProgrammingPage />} />
          <Route path="programming/:languageId" element={<ProgrammingPage />} />
          <Route path="learn" element={<LearnPage />} />
          <Route path="learn/:topicId" element={<TopicPage />} />
          <Route path="learn/:topicId/:lessonSlug" element={<LessonPage />} />
          <Route path="career-paths" element={<CareerPathsPage />} />
          <Route path="career-paths/:pathId" element={<CareerPathPage />} />
          <Route path="visual-learning" element={<VisualLearningPage />} />
          <Route path="labs" element={<LabsPage />} />
          <Route path="labs/:labId" element={<LabPage />} />
          <Route path="troubleshooting" element={<TroubleshootingPage />} />
          <Route path="troubleshooting/:scenarioId" element={<ScenarioPage />} />
          <Route path="my-learning" element={<Suspense fallback={<LearningOpening />}><MyLearningPage /></Suspense>} />
          <Route path="about" element={<AboutPage />} />
          <Route path="privacy" element={<PrivacyPage />} />
          <Route path="sponsors" element={<SponsorsPage />} />
          <Route path="compare" element={<ComparePage />} />
          <Route path="compare/:compareId" element={<ComparisonPage />} />
          <Route path="interviews" element={<InterviewsPage />} />
          <Route path="interviews/:pathId" element={<InterviewSetPage />} />
          <Route path="assessments" element={<AssessmentsPage />} />
          <Route path="assessments/:assessmentId" element={<AssessmentPage />} />
          <Route path="projects" element={<ProjectsPage />} />
          <Route path="projects/:projectId" element={<ProjectPage />} />
          <Route path="workplace" element={<WorkplacePage />} />
          <Route path="workplace/:ticketId" element={<TicketPage />} />
          <Route path="search" element={<SearchPage />} />
          <Route path="help" element={<TutorPage />} />
          <Route path="engine-preview" element={<EnginePreviewPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
