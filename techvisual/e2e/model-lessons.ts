/** Lessons built on the declarative ModelLesson kit; model-lessons.spec.ts tests each one. */
import type { DiagramConfig } from '../src/engine/types';
import type { PanelModel } from '../src/lesson-kit/model';
import * as terraformPlanApply from '../src/lessons/terraform-plan-apply/sim';
import { diagram as terraformPlanApplyDiagram } from '../src/lessons/terraform-plan-apply/diagram';
import terraformPlanApplyEn from '../content/terraform-plan-apply/en.json' with { type: 'json' };

export interface ModelLessonCase {
  id: string;
  content: typeof terraformPlanApplyEn;
  diagram: DiagramConfig;
  panels: PanelModel[];
}

export const MODEL_LESSONS: ModelLessonCase[] = [
  { id: 'terraform-plan-apply', content: terraformPlanApplyEn, diagram: terraformPlanApplyDiagram, panels: [terraformPlanApply.EXPERIMENT, terraformPlanApply.BREAK_IT] },
];
