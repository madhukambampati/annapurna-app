import type { ReactNode } from 'react';
import type { LessonContent } from '../content/schema';
import type { DiagramConfig } from '../engine';
import type { PanelModel } from './model';
import { ModelPanel } from './ModelPanel';
import { StandardLesson, type PanelProps } from './StandardLesson';

/** A lesson whose Experiment and Break-it panels are declarative models (see model.ts). */
export function ModelLesson({ lessonId, content, diagram, beginner, experiment, breakIt, practice, guidedModels }: { lessonId: string; content: LessonContent; diagram: DiagramConfig; beginner?: DiagramConfig; experiment: PanelModel; breakIt: PanelModel; practice?: ReactNode; guidedModels?: { experiment: PanelModel; breakIt: PanelModel } }) {
  const Experiment = (p: PanelProps) => <ModelPanel model={experiment} {...p} />;
  const BreakIt = (p: PanelProps) => <ModelPanel model={breakIt} {...p} />;
  return <StandardLesson models={guidedModels ?? { experiment, breakIt }} lessonId={lessonId} content={content} diagram={diagram} beginner={beginner} Experiment={Experiment} BreakIt={BreakIt} practice={practice} />;
}
