import { TASKS, runAgent, type ToolId } from '../lessons/ai-agent-loop/sim';
import { NO_FAULTS, runSuite } from '../lessons/api-testing/sim';
import { QUESTIONS, retrieve } from '../lessons/rag/sim';
import type { TrackId } from './tracks';

interface ScenarioResult {
  outcome: 'allow' | 'hold' | 'available' | 'limited' | 'partial' | 'grounded' | 'abstain' | 'done' | 'missingTool' | 'stepLimit';
  values: Record<string, number>;
  complete: boolean;
}

export function runTrack(id: TrackId, change: boolean, protect: boolean): ScenarioResult {
  switch (id) {
    case 'devops': {
      const suite = runSuite({ ...NO_FAULTS, totalBug: change });
      const allowed = protect ? suite.deployAllowed : true;
      return {
        outcome: allowed ? 'allow' : 'hold',
        values: { passed: suite.passed, total: suite.total },
        complete: change && !allowed,
      };
    }
    case 'cloud': {
      const surviving = change ? (protect ? 120 : 60) : (protect ? 240 : 120);
      const served = Math.min(100, surviving);
      return {
        outcome: served === 100 ? 'available' : 'limited',
        values: { served, dropped: 100 - served },
        complete: change && protect,
      };
    }
    case 'ai': {
      const retrieval = retrieve(QUESTIONS[2]!, change ? 1 : 5);
      const outcome = protect && retrieval.status === 'partial' ? 'abstain' : retrieval.status;
      return {
        outcome,
        values: { retrieved: retrieval.retrieved.length, irrelevant: retrieval.irrelevant },
        complete: outcome === 'abstain',
      };
    }
    case 'agentic': {
      const tools = new Set<ToolId>(change ? ['weather'] : ['weather', 'calendar']);
      const trace = runAgent(TASKS[1]!, tools, protect ? 3 : 1);
      return {
        outcome: trace.status,
        values: { calls: trace.toolCalls, steps: trace.modelCalls },
        complete: trace.status === 'missingTool',
      };
    }
  }
}
