/** Lessons built on the declarative ModelLesson kit; model-lessons.spec.ts tests each one. */
import type { DiagramConfig } from '../src/engine/types';
import type { PanelModel } from '../src/lesson-kit/model';
import * as terraformPlanApply from '../src/lessons/terraform-plan-apply/sim';
import { diagram as terraformPlanApplyDiagram } from '../src/lessons/terraform-plan-apply/diagram';
import terraformPlanApplyEn from '../content/terraform-plan-apply/en.json' with { type: 'json' };
import * as probesRequestsLimits from '../src/lessons/probes-requests-limits/sim';
import { diagram as probesRequestsLimitsDiagram } from '../src/lessons/probes-requests-limits/diagram';
import probesRequestsLimitsEn from '../content/probes-requests-limits/en.json' with { type: 'json' };
import * as rollingUpdates from '../src/lessons/rolling-updates/sim';
import { diagram as rollingUpdatesDiagram } from '../src/lessons/rolling-updates/diagram';
import rollingUpdatesEn from '../content/rolling-updates/en.json' with { type: 'json' };
import * as canaryReleases from '../src/lessons/canary-releases/sim';
import { diagram as canaryReleasesDiagram } from '../src/lessons/canary-releases/diagram';
import canaryReleasesEn from '../content/canary-releases/en.json' with { type: 'json' };

export interface ModelLessonCase {
  id: string;
  content: { title: string; metaDescription: string; _meta: { lastReviewed: string }; interview: { question: string; answer: string }[]; strings: Record<string, string> };
  diagram: DiagramConfig;
  panels: PanelModel[];
}

export const MODEL_LESSONS: ModelLessonCase[] = [
  { id: 'terraform-plan-apply', content: terraformPlanApplyEn, diagram: terraformPlanApplyDiagram, panels: [terraformPlanApply.EXPERIMENT, terraformPlanApply.BREAK_IT] },
  { id: 'probes-requests-limits', content: probesRequestsLimitsEn, diagram: probesRequestsLimitsDiagram, panels: [probesRequestsLimits.EXPERIMENT, probesRequestsLimits.BREAK_IT] },
  { id: 'rolling-updates', content: rollingUpdatesEn, diagram: rollingUpdatesDiagram, panels: [rollingUpdates.EXPERIMENT, rollingUpdates.BREAK_IT] },
  { id: 'canary-releases', content: canaryReleasesEn, diagram: canaryReleasesDiagram, panels: [canaryReleases.EXPERIMENT, canaryReleases.BREAK_IT] },
];
