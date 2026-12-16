import { useEffect, useRef, useState, type ReactNode } from 'react';
import { useDraftState } from '../lib/useLessonDraft';
import { ModelPicture } from './ModelPicture';
import { RadioGroup, Slider, Toggle } from './controls';
import { EventLog } from './EventLog';
import { initialInputs, sliderUnitKey, type Inputs, type Outcome, type PanelModel } from './model';
import type { PanelProps } from './StandardLesson';
import { sliderValue, type TextFn } from './text';

const cell = (text: TextFn, c: string | number) => (typeof c === 'string' && c.startsWith('@') ? text(c.slice(1)) : String(c));

type Run = { inputs: Inputs; previous?: Inputs };

/** Never pass saved outputs or unchecked control values to a lesson model. */
function restoreInputs(model: PanelModel, raw: unknown): Inputs | undefined {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw) || Object.keys(raw).length !== model.controls.length) return;
  const inputs: Inputs = {};
  for (const c of model.controls) {
    const v = (raw as Record<string, unknown>)[c.id];
    if (c.kind === 'slider') {
      if (typeof v !== 'number' || !Number.isFinite(v) || v < c.min || v > c.max) return;
      const steps = (v - c.min) / (c.step ?? 1);
      // Decimal increments (e.g. 0.1) can incur floating-point rounding.
      if (Math.abs(steps - Math.round(steps)) > 1e-8) return;
    } else if (c.kind === 'choice') {
      if (typeof v !== 'string' || !c.options.some(option => option.value === v)) return;
    } else if (typeof v !== 'boolean') return;
    inputs[c.id] = v;
  }
  return inputs;
}

// A wide results table needs a keyboard scroll target, but a table that fits
// should not add an extra tab stop. Observe both user zoom and changing values.
function TableViewport({ label, children }: { label: string; children: ReactNode }) {
  const viewport = useRef<HTMLDivElement>(null);
  const [wide, setWide] = useState(false);
  useEffect(() => {
    const box = viewport.current;
    if (!box) return;
    const measure = () => setWide(box.scrollWidth > box.clientWidth);
    measure();
    if (typeof ResizeObserver !== 'function') {
      window.addEventListener('resize', measure);
      return () => window.removeEventListener('resize', measure);
    }
    const observer = new ResizeObserver(measure);
    observer.observe(box);
    if (box.firstElementChild) observer.observe(box.firstElementChild);
    return () => observer.disconnect();
  }, []);
  return (
    <div className="table-scroll" ref={viewport} tabIndex={wide ? 0 : undefined}
      role={wide ? 'region' : undefined} aria-label={wide ? label : undefined}>
      {children}
    </div>
  );
}

/** Renders any PanelModel: controls, metrics, optional table, status line and events. */
export function ModelPanel({ model, text, onInteract, start, checkResult, visualComparison }: PanelProps & { model: PanelModel; start?: Inputs; visualComparison?: boolean; checkResult?: (outcome: Outcome) => React.ReactNode }) {
  const [{ inputs, previous }, setRun] = useDraftState<Run>('modelRun', () => ({ inputs: start ?? initialInputs(model) }), raw => {
    if (!raw || typeof raw !== 'object' || !('inputs' in raw)) return;
    const current = restoreInputs(model, raw.inputs);
    if (!current) return;
    return { inputs: current, previous: 'previous' in raw ? restoreInputs(model, raw.previous) : undefined };
  });
  const set = (id: string, v: Inputs[string]) => {
    if (inputs[id] === v) return;
    setRun({ previous: inputs, inputs: { ...inputs, [id]: v } });
    onInteract();
  };
  const o = model.evaluate(inputs);
  const before = previous ? model.evaluate(previous) : undefined;
  const beforeMetrics = new Map(before?.metrics.map((metric) => [metric.labelKey, cell(text, metric.value)]));
  const changes = o.metrics.flatMap((metric) => {
    const start = beforeMetrics.get(metric.labelKey);
    const end = cell(text, metric.value);
    return start !== undefined && start !== end ? [{ label: metric.labelKey, start, end }] : [];
  });
  const baseline = visualComparison ? model.evaluate(start ?? initialInputs(model)) : undefined;
  const t = model.testId;

  return (
    <div className="experiment model-panel" data-testid={t}>
      <div className="experiment__controls">
        {model.controls.map((c) => {
          if (c.kind === 'slider') {
            return (
              <Slider
                key={c.id}
                label={text(c.labelKey)}
                value={inputs[c.id] as number}
                min={c.min}
                max={c.max}
                step={c.step ?? 1}
                valueText={sliderValue(text, inputs[c.id] as number, sliderUnitKey(c))}
                onChange={(v) => set(c.id, v)}
                testId={`${t}-${c.id}`}
              />
            );
          }
          if (c.kind === 'choice') {
            return (
              <RadioGroup
                key={c.id}
                legend={text(c.labelKey)}
                name={`${t}-${c.id}`}
                value={inputs[c.id] as string}
                options={c.options.map((op) => ({ value: op.value, label: text(op.labelKey) }))}
                onChange={(v) => set(c.id, v)}
              />
            );
          }
          return <Toggle key={c.id} label={text(c.labelKey)} checked={inputs[c.id] as boolean} onChange={(v) => set(c.id, v)} testId={`${t}-${c.id}`} />;
        })}
      </div>
      <div className="experiment__results">
        {o.visual && <ModelPicture visual={o.visual} text={text} />}
        <dl className="model-metrics" data-testid={`${t}-metrics`}>
          {o.metrics.map((m) => (
            <div key={m.labelKey} className={`model-metric${m.tone ? ` model-metric--${m.tone}` : ''}`}>
              <dt>{text(m.labelKey)}</dt>
              <dd>{cell(text, m.value)}</dd>
            </div>
          ))}
        </dl>
        {o.table && (
          <TableViewport label={o.table.headKeys.map(k => text(k)).join(', ')}>
            <table className="model-table" data-testid={`${t}-table`}>
              <thead>
                <tr>
                  {o.table.headKeys.map((k) => (
                    <th key={k} scope="col">
                      {text(k)}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {o.table.rows.map((r, i) => (
                  <tr key={i} className={r.tone ? `is-${r.tone}` : undefined}>
                    {r.cells.map((c, j) => (j === 0 ? <th key={j} scope="row">{cell(text, c)}</th> : <td key={j}>{cell(text, c)}</td>))}
                  </tr>
                ))}
              </tbody>
            </table>
          </TableViewport>
        )}
        <p className={`status-line status-line--${o.status}`} role="status" data-testid={`${t}-status`} data-status={o.statusKey}>
          {text(o.statusKey, o.vars)}
        </p>
        {baseline && <div className="workshop-comparison"><h4>Starting run and current run</h4>
          <p>{text(baseline.statusKey, baseline.vars)} → {text(o.statusKey, o.vars)}</p>
          {o.metrics.map(metric => {
            const baselineValue = baseline.metrics.find(m => m.labelKey === metric.labelKey)?.value;
            if (typeof baselineValue !== 'number' || typeof metric.value !== 'number' || Math.min(baselineValue, metric.value) < 0) return null;
            const scale = Math.max(baselineValue, metric.value, 1);
            return <div key={metric.labelKey} className="workshop-measure"><strong>{text(metric.labelKey)}</strong>
              <span>Start {baselineValue}</span><meter aria-label={text(metric.labelKey) + ' at start'} min={0} max={scale} value={baselineValue} />
              <span>Now {metric.value}</span><meter aria-label={text(metric.labelKey) + ' now'} min={0} max={scale} value={metric.value} />
            </div>;
          })}
        </div>}
        {checkResult?.(o)}
        {before && (
          <details className="lesson-deep-dive" data-testid={`${t}-comparison`}>
            <summary>Compare before and after</summary>
            {changes.length > 0 ? (
              <dl className="model-comparison">
                {changes.map(({ label, start, end }) => (
                  <div key={label}>
                    <dt>{text(label)}</dt>
                    <dd>Before <strong>{start}</strong></dd>
                    <dd>Now <strong>{end}</strong></dd>
                  </div>
                ))}
              </dl>
            ) : <p>The displayed measurements stayed the same. Look at the status and events for changes.</p>}
          </details>
        )}
        {o.events && (
          <EventLog
            heading={text('model.events')}
            empty={text('model.noEvents')}
            testId={`${t}-events`}
            items={o.events.map((e, i) => ({ key: String(i), type: e.key, tone: e.tone, text: text(e.key, e.vars) }))}
          />
        )}
      </div>
    </div>
  );
}
