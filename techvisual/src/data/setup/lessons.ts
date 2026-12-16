import type { LessonContent } from '../../content/schema';
import { exampleSetup } from '../exampleSetup';
import { script, type Recipe } from './recipe';
import { toolGuides } from './tools';
import { localModels } from './models';

// These reviewed, self-contained Python examples live in the lesson's own chunk.
// Never try to execute them, substitute learner text or fetch model data here.
const standalone = new Set([
  'array-operations', 'binary-search-trees', 'graph-representations', 'priority-heaps',
  'search-complexity', 'sorting-algorithms', 'sliding-windows', 'recursion-backtracking', 'graph-traversal', 'dynamic-programming',
  'sampling-and-averages', 'ab-testing', 'churn-thresholds', 'cleaning-order-data',
  'bits-and-qubits', 'quantum-gates', 'quantum-interference', 'quantum-entanglement', 'quantum-noise', 'quantum-algorithms',
]);

export function existingGuide(id: string): Recipe {
  const guide = exampleSetup[id]!;
  return { ...guide, steps: guide.steps.slice(1) };
}

export function lessonGuide(id: string, content: Pick<LessonContent, 'config'>): Recipe {
  if (exampleSetup[id]) return existingGuide(id);
  if (standalone.has(id)) {
    const first = content.config.examples[0]!;
    return script(first.title, first.code, first.explanation, id === 'cleaning-order-data' ? 'tables' : first.code.includes('from qiskit') ? 'circuit' : undefined);
  }
  return toolGuides[id] ?? localModels[id]!;
}
