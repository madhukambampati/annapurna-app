import { sliderValue } from '../../lesson-kit/text';
import { arrayOf, choice, integer, useSimState } from '../../lesson-kit/simDraft';
import { RadioGroup, Slider, Toggle } from '../../lesson-kit/controls';
import type { PanelProps } from '../../lesson-kit/StandardLesson';
import { runAgent, TASKS, TOOLS, type ToolId } from './sim';

const MAX_STEPS = 6;
const TONE = { done: 'ok', missingTool: 'busy', stepLimit: 'overloaded' } as const;

export function Experiment({ text, onInteract }: PanelProps) {
  const [taskId, setTaskId] = useSimState('taskId', 'reminder', choice(...TASKS.map((t) => t.id)));
  const [enabled, setTools] = useSimState<ToolId[]>('enabled', [...TOOLS], arrayOf(choice(...TOOLS), TOOLS.length));
  const tools = new Set(enabled);
  const [maxSteps, setMaxSteps] = useSimState('maxSteps', MAX_STEPS, integer(1, MAX_STEPS));
  const task = TASKS.find((t) => t.id === taskId)!;
  const run = runAgent(task, tools, maxSteps);
  const toggleTool = (tool: ToolId, on: boolean) => {
    setTools((prev) => {
      const next = new Set(prev);
      if (on) next.add(tool);
      else next.delete(tool);
      return [...next];
    });
    onInteract();
  };

  return (
    <div className="experiment">
      <div className="experiment__controls">
        <RadioGroup
          legend={text('exp.task')}
          name="agent-task"
          value={taskId}
          options={TASKS.map((t) => ({ value: t.id, label: text(`exp.task.${t.id}`) }))}
          onChange={(v) => {
            setTaskId(v);
            onInteract();
          }}
        />
        <fieldset className="control control--group">
          <legend>{text('exp.tools')}</legend>
          {TOOLS.map((tool) => (
            <Toggle key={tool} label={text(`exp.tool.${tool}`)} checked={tools.has(tool)} onChange={(on) => toggleTool(tool, on)} testId={`agent-tool-${tool}`} />
          ))}
        </fieldset>
        <Slider
          label={text('exp.maxSteps')}
          value={maxSteps}
          valueText={sliderValue(text, maxSteps, 'exp.maxSteps.unit')}
          min={1}
          max={MAX_STEPS}
          onChange={(v) => {
            setMaxSteps(v);
            onInteract();
          }}
          testId="agent-max-steps"
        />
      </div>
      <div className="experiment__results">
        <h3>{text('exp.traceHeading')}</h3>
        <ol className="agent-trace" data-testid="agent-trace">
          {run.steps.map((s, i) => (
            <li key={i} data-kind={s.kind} data-tool={s.tool} className={`agent-trace__step agent-trace__step--${s.kind}`}>
              <span className="agent-trace__label">{text(`exp.kind.${s.kind}`)}</span>
              <span>{s.tool ? text(`exp.trace.${s.kind}.${s.tool}`) : text(`exp.trace.${s.kind}.${task.id}`)}</span>
            </li>
          ))}
        </ol>
        <p className="break-it__stats" data-testid="agent-stats" data-model-calls={run.modelCalls} data-tool-calls={run.toolCalls}>
          {text('exp.calls', { model: run.modelCalls, tools: run.toolCalls })}
        </p>
        <p className={`status-line status-line--${TONE[run.status]}`} role="status" data-testid="agent-status" data-status={run.status}>
          {text(`exp.status.${run.status}`, { max: maxSteps })}
        </p>
      </div>
    </div>
  );
}
