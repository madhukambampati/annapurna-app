import type { DiagramConfig } from '../../engine';
import { diagram } from './diagram';

export const beginner: DiagramConfig = {
  introKey: 'b.intro',
  scene: {
    ...diagram.scene,
    nodes: diagram.scene.nodes.map((node) => ({
      ...node, quiet: true, labelKey: `b.node.${node.id}`, noteKey: `b.note.${node.id}`,
    })),
  },
  steps: diagram.steps.map((step) => ({
    id: step.id,
    descriptionKey: `b.step.${step.id}`,
    whyKey: `b.why.${step.id}`,
    activeNodes: step.activeNodes,
    activeConnectors: step.activeConnectors,
  })),
};
