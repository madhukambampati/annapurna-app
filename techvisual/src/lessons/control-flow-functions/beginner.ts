import type { DiagramConfig } from '../../engine';

/** Simple view: a recipe with a repeat, a choice and a separate frosting recipe. Strings under b.* in content/control-flow-functions/en.json. */
export const beginner: DiagramConfig = {
  introKey: 'b.intro',
  scene: {
    width: 760,
    height: 300,
    tallNodes: true,
    nodes: [
      { id: 'cook', kind: 'person', x: 100, y: 200, labelKey: 'b.node.cook', noteKey: 'b.n0', quiet: true },
      { id: 'recipe', kind: 'book', x: 370, y: 200, labelKey: 'b.node.recipe', noteKey: 'b.n1', quiet: true },
      { id: 'tray', kind: 'box', x: 370, y: 60, labelKey: 'b.node.tray', noteKey: 'b.n2', quiet: true },
      { id: 'frosting', kind: 'book', x: 640, y: 200, labelKey: 'b.node.frosting', noteKey: 'b.n3', quiet: true },
    ],
    connectors: [
      { id: 'cook-recipe', from: 'cook', to: 'recipe' },
      { id: 'recipe-tray', from: 'recipe', to: 'tray' },
      { id: 'recipe-frosting', from: 'recipe', to: 'frosting' },
    ],
    compact: { width: 360, height: 480, positions: { cook: { x: 180, y: 60 }, recipe: { x: 180, y: 230 }, tray: { x: 90, y: 410 }, frosting: { x: 270, y: 410 } } },
  },
  steps: [
    { id: 's0', descriptionKey: 'b.step.0', whyKey: 'b.why.0', activeNodes: ['cook', 'recipe'], activeConnectors: ['cook-recipe'] },
    { id: 's1', descriptionKey: 'b.step.1', whyKey: 'b.why.1', activeNodes: ['recipe', 'tray'], activeConnectors: ['recipe-tray'], nodeNotes: { tray: 'b.n4' } },
    { id: 's2', descriptionKey: 'b.step.2', whyKey: 'b.why.2', activeNodes: ['recipe'], nodeNotes: { recipe: 'b.n5' } },
    { id: 's3', descriptionKey: 'b.step.3', whyKey: 'b.why.3', activeNodes: ['recipe', 'frosting'], activeConnectors: ['recipe-frosting'], nodeNotes: { frosting: 'b.n6' } },
    { id: 's4', descriptionKey: 'b.step.4', whyKey: 'b.why.4', activeNodes: ['cook', 'recipe', 'tray'], nodeNotes: { cook: 'b.n7' } },
  ],
};
