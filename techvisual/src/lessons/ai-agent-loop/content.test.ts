import en from '../../../content/ai-agent-loop/en.json';
import { lessonContentSuite } from '../contentSuite';
import { beginner } from './beginner';
import { diagram } from './diagram';
import { TASKS, TOOLS } from './sim';

lessonContentSuite({
  id: 'ai-agent-loop',
  diagram, beginner,
  en,
  requiredKeys: [
    ...TASKS.map((t) => `exp.task.${t.id}`),
    ...TOOLS.map((t) => `exp.tool.${t}`),
    ...['call', 'missing', 'answer', 'limit'].map((k) => `exp.kind.${k}`),
    ...TOOLS.flatMap((t) => [`exp.trace.call.${t}`, `exp.trace.missing.${t}`]),
    ...TASKS.flatMap((t) => [`exp.trace.answer.${t.id}`, `exp.trace.limit.${t.id}`]),
    ...['done', 'missingTool', 'stepLimit'].map((s) => `exp.status.${s}`),
    ...['ready', 'done', 'stopped', 'runaway', 'injected', 'blocked'].map((s) => `break.status.${s}`),
    ...['done', 'stopped', 'runaway', 'injected', 'blocked', 'down', 'up'].map((e) => `break.event.${e}`),
  ],
});
