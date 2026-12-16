import { LESSONS } from '../lessons/registry';
import { PASS_RATIO } from '../platform/progress/gamification';
import { bestAssessments, type Progress } from '../platform/progress/model';
import { ASSESSMENTS } from './assessments';
import type { CareerPath } from './careers';
import { isItemDone } from './completion';
import { roadmapComplete, studySequence } from './journey';
import { findSkill } from './skills';
import { itemKey, parseItemKey, type ItemKey } from './types';

// Only IDs here. Loading a roadmap should not download the incident or quiz banks.
const incidents = (...ids: string[]) => ids.map(id => itemKey('scenario', id));
const network = incidents('dns-nxdomain', 'connection-refused-wrong-port', 'tls-certificate-expired', 'firewall-blocked-port', 'bad-gateway-502');
const kubernetes = incidents('crashloopbackoff', 'imagepullbackoff', 'pending-insufficient-cpu', 'oomkilled', 'service-no-endpoints', 'readiness-probe-failing');
const api = incidents('api-401-expired-token', 'cors-error');
const database = incidents('slow-query-missing-index', 'connection-pool-exhausted', 'database-deadlock');
const ai = incidents('rag-wrong-answers', 'agent-infinite-loop', 'llm-truncated-output');

function stageLessons(path: CareerPath): ItemKey[] {
  const skills = [...path.beginner, ...path.intermediate];
  if (path.id === 'qa-engineer') skills.unshift(...path.foundations);
  if (path.id === 'solutions-architect') skills.push(...path.advanced);
  const resources = skills.flatMap(id => findSkill(id)?.resources ?? []);
  return [...new Set(resources.filter(key => key.startsWith('lesson:')))];
}

// Each row matches one completion line in careers.ts. The final row is always
// the assessment linked by pathId, which need not have the same ID as the path.
function activities(path: CareerPath): ItemKey[][] {
  const courseLessons = () => studySequence(path.id).map(l => itemKey('lesson', l.id));
  switch (path.id) {
    case 'qa-engineer':
      return [stageLessons(path), [...api, 'scenario:test-env-data-collision'],
        ['workplace:test-plan-discount-codes'], ['project:checkout-browser-automation']];
    case 'qa-automation':
      return [['path:qa-engineer'], stageLessons(path), incidents('flaky-test-timing', 'test-env-data-collision'),
        ['workplace:test-plan-discount-codes', 'workplace:review-flaky-test-pr'], ['project:api-test-framework', 'project:ui-e2e-suite']];
    case 'devops':
      return [stageLessons(path), ['lab:kubernetes-cluster'], [...kubernetes, 'scenario:pipeline-missing-secret'],
        ['project:cicd-container-pipeline', 'project:kubernetes-app-deploy']];
    case 'cloud':
      return [stageLessons(path), [...network, 'scenario:s3-access-denied', 'scenario:terraform-state-lock'], ['project:terraform-cloud-network']];
    case 'ai-engineer':
      return [LESSONS.filter(l => l.topic === 'ai').map(l => itemKey('lesson', l.id)), ai, ['project:rag-assistant', 'lab:ai-evaluation']];
    case 'inference-engineering':
      return [['lesson:llm-inference-serving'], ['lab:inference-serving'], ['project:inference-serving-benchmark']];
    case 'agentic-ai':
      return [['lesson:how-llms-work', 'lesson:rag', 'lesson:ai-agent-loop'], ['scenario:agent-infinite-loop', 'lab:ai-evaluation'], ['project:tool-using-agent']];
    case 'ai-quality':
      return [stageLessons(path), ['lab:ai-evaluation'], ai, ['workplace:rag-quality-complaint']];
    case 'platform':
      return [stageLessons(path), ['lab:kubernetes-cluster'], [...kubernetes, 'scenario:terraform-state-lock', 'scenario:pipeline-missing-secret'],
        ['project:kubernetes-app-deploy', 'project:terraform-cloud-network'], ['lab:docker', 'lab:terraform']];
    case 'sre':
      return [stageLessons(path), [...incidents('disk-full', 'permission-denied-script', 'high-cpu-runaway-process'), ...network, ...kubernetes],
        ['lab:kubernetes-cluster', 'lab:networking'], ['workplace:oncall-disk-alert'], ['project:observability-stack'], ['lab:incident-response', 'lab:linux-server']];
    case 'ml-engineer':
      return [stageLessons(path), ['lab:ai-evaluation'], ['project:event-pipeline', 'project:rag-assistant'], ['lab:ml-training']];
    case 'frontend':
      return [stageLessons(path), api, ['project:ui-e2e-suite'], ['lab:git', 'lab:ui-automation']];
    case 'backend':
      return [stageLessons(path), ['lab:database', 'lab:kafka'], [...database, ...api], ['project:sql-performance-report', 'project:event-pipeline']];
    case 'fullstack':
      return [stageLessons(path), [...api, ...database], ['project:cicd-container-pipeline', 'project:ui-e2e-suite'], ['lab:git', 'lab:docker']];
    case 'data-engineer':
      return [stageLessons(path), ['lab:kafka', 'lab:database'], ['project:event-pipeline', 'project:sql-performance-report'], ['workplace:kafka-lag-capacity'], ['lab:terraform']];
    case 'data-scientist':
      return [
        ['lesson:variables-types-memory', 'lesson:control-flow-functions', 'lesson:sql-tables-joins', 'lesson:sampling-and-averages',
          'lesson:cleaning-order-data', 'lesson:ml-training-overfitting', 'lesson:churn-thresholds', 'lesson:ab-testing'],
        ['lab:sales-analysis', 'lab:checkout-experiment'], ['project:checkout-decision'],
      ];
    case 'data-analyst':
      return [stageLessons(path), ['lab:database'], ['project:sql-performance-report'], ['lab:ml-training']];
    case 'security':
      return [stageLessons(path), [...network, 'scenario:s3-access-denied'], ['workplace:iam-request'], ['lab:web-security', 'lab:incident-response']];
    case 'network-engineer':
      return [stageLessons(path), ['lab:networking'], network, ['lab:linux-server']];
    case 'database-engineer':
      return [stageLessons(path), ['lab:database'], database, ['project:sql-performance-report'], ['lab:linux-server', 'lab:terraform']];
    case 'mobile':
      return [stageLessons(path), api, ['project:api-test-framework'], ['lab:git', 'lab:ui-automation']];
    case 'business-analyst':
      return [stageLessons(path), ['workplace:test-plan-discount-codes'], ['lab:database']];
    case 'fde':
      return [stageLessons(path), ['project:rag-assistant', 'project:tool-using-agent'], [...api, 'scenario:tls-certificate-expired'], ['lab:docker', 'lab:incident-response']];
    case 'solutions-architect':
      return [stageLessons(path), ['workplace:pipeline-design-review'], ['project:terraform-cloud-network'], ['lab:terraform']];
    case 'etl-testing':
      return [['lab:etl-reconciliation', 'lab:pipeline-replay']];
    case 'aws':
      return [['lab:aws-s3-access']];
    case 'azure':
      return [['lab:azure-blob-access']];
    case 'data-structures':
      return [[...courseLessons(), 'lab:structure-workbench'], ['project:ticket-priority']];
    case 'algorithms':
      return [[...courseLessons(), 'lab:algorithm-race'], ['project:search-audit']];
    case 'quantum-computing':
      return [[...courseLessons(), 'lab:quantum-circuits'], ['project:quantum-evidence']];
    default:
      return [];
  }
}

function meetsRequirement(path: CareerPath, p: Progress, key: ItemKey): boolean {
  const item = parseItemKey(key);
  if (!item) return false;
  if (item.kind === 'path') return roadmapComplete(item.id, p);
  if (item.kind === 'assessment') {
    const best = bestAssessments(p).get(item.id);
    const minimum = path.id === 'inference-engineering' ? 0.75 : PASS_RATIO;
    return !!best && best.score / best.total >= minimum;
  }
  if (!isItemDone(p, key)) return false;
  // The three computer science courses and serving lesson require completion
  // only. The other lesson criteria additionally specify a per-quiz minimum.
  if (item.kind === 'lesson' && !path.course && path.id !== 'inference-engineering') {
    const quiz = p.quizzes['lesson-' + item.id];
    return !!quiz && quiz.best / quiz.total >= 0.8;
  }
  return true;
}

/** Derive credit from the same history used by the activity pages, including restored backups. */
export function pathCriteria(path: CareerPath, p: Progress) {
  const groups = activities(path);
  const assessment = ASSESSMENTS.find(a => a.pathId === path.id);
  if (assessment) groups.push([itemKey('assessment', assessment.id)]);
  return path.completion.map((text, index) => {
    const items = (groups[index] ?? []).map(key => ({ key, done: meetsRequirement(path, p, key) }));
    return { text, items, met: items.length > 0 && items.every(i => i.done) };
  });
}
