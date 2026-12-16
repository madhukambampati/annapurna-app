/**
 * Declarative experiment / break-it panels. A lesson describes its controls
 * and a pure `evaluate(inputs)` function; the shared ModelPanel renders the
 * controls, the computed metrics and table, a status line and an event list.
 * Every label is a content key, so all text lives in content/<id>/en.json.
 */

export type InputValue = number | string | boolean;
export type Inputs = Record<string, InputValue>;

export type ControlSpec =
  | { kind: 'slider'; id: string; labelKey: string; min: number; max: number; step?: number; initial: number; unitKey?: string }
  | { kind: 'choice'; id: string; labelKey: string; options: { value: string; labelKey: string }[]; initial: string }
  | { kind: 'toggle'; id: string; labelKey: string; initial: boolean };

/** Unless a model shares a unit across controls, keep it with its label in the lesson strings. */
export function sliderUnitKey(control: Extract<ControlSpec, { kind: 'slider' }>): string {
  return control.unitKey ?? control.labelKey + '.unit';
}

export type Tone = 'ok' | 'warn' | 'bad' | 'info';
export type StatusLevel = 'ok' | 'busy' | 'overloaded';

export interface Metric {
  /** Content key of the label. */
  labelKey: string;
  /** A number, plain text, or a content key prefixed with "@". */
  value: string | number;
  tone?: Tone;
}

export interface DiagramPoint {
  x: number;
  y: number;
  label: string;
  state?: 'visited' | 'invalid' | 'match';
}

export type ModelVisual =
  | { kind: 'map'; height: number; points: DiagramPoint[]; links: { from: number; to: number; active?: boolean }[]; directed?: boolean }
  | { kind: 'distribution'; caption?: string; bars: { label: string; percent: number }[] }
  | { kind: 'slots'; frames: { label: string; values: (number | string)[]; selected?: number[] }[] };

export interface Outcome {
  /** Optional visual counterpart of the data in the accessible metrics and trace. */
  visual?: ModelVisual;
  status: StatusLevel;
  /** Content key of the status sentence; may use {placeholders} from vars. */
  statusKey: string;
  vars?: Record<string, string | number>;
  metrics: Metric[];
  /** Optional table: header keys plus rows of plain values (numbers or content keys prefixed with "@"). */
  table?: { headKeys: string[]; rows: { cells: (string | number)[]; tone?: Tone }[] };
  /** Optional ordered events (content keys with vars), e.g. what happened step by step. */
  events?: { key: string; tone: Tone; vars?: Record<string, string | number> }[];
}

export interface PanelModel {
  /** Prefix for test ids, e.g. "tf-exp". */
  testId: string;
  controls: ControlSpec[];
  evaluate: (inputs: Inputs) => Outcome;
}

export const initialInputs = (m: PanelModel): Inputs => Object.fromEntries(m.controls.map((c) => [c.id, c.initial]));

/** Every combination of control values worth testing: sliders at min, initial and max. */
export function sampleInputs(m: PanelModel): Inputs[] {
  let combos: Inputs[] = [{}];
  for (const c of m.controls) {
    const values: InputValue[] =
      c.kind === 'slider' ? [...new Set([c.min, c.initial, c.max])] : c.kind === 'choice' ? c.options.map((o) => o.value) : [false, true];
    const next: Inputs[] = [];
    for (const base of combos) for (const v of values) next.push({ ...base, [c.id]: v });
    combos = next.length > 400 ? next.filter((_, i) => i % Math.ceil(next.length / 400) === 0) : next;
  }
  return combos;
}

/** Content keys a model needs, and keys its outputs use for the sampled inputs. */
export function modelKeys(m: PanelModel): string[] {
  const keys = new Set<string>();
  for (const c of m.controls) {
    keys.add(c.labelKey);
    if (c.kind === 'slider') keys.add(sliderUnitKey(c));
    if (c.kind === 'choice') c.options.forEach((o) => keys.add(o.labelKey));
  }
  for (const inputs of sampleInputs(m)) {
    const o = m.evaluate(inputs);
    keys.add(o.statusKey);
    o.metrics.forEach((x) => {
      keys.add(x.labelKey);
      if (typeof x.value === 'string' && x.value.startsWith('@')) keys.add(x.value.slice(1));
    });
    o.table?.headKeys.forEach((k) => keys.add(k));
    o.table?.rows.forEach((r) => r.cells.forEach((c) => typeof c === 'string' && c.startsWith('@') && keys.add(c.slice(1))));
    const visual = o.visual;
    const collect = (item: string | number) => {
      if (typeof item === 'string' && item.startsWith('@')) keys.add(item.slice(1));
    };
    if (visual?.kind === 'slots') visual.frames.forEach(frame => {
      collect(frame.label);
      frame.values.forEach(collect);
    });
    if (visual?.kind === 'distribution') {
      if (visual.caption) collect(visual.caption);
      visual.bars.forEach(bar => collect(bar.label));
    }
    o.events?.forEach((e) => keys.add(e.key));
    if (o.events) ['model.events', 'model.noEvents'].forEach((k) => keys.add(k));
  }
  return [...keys];
}

/** Structural problems: duplicate ids, bad slider ranges, outputs that differ across calls (non-determinism). */
export function modelProblems(m: PanelModel): string[] {
  const p: string[] = [];
  const ids = new Set<string>();
  for (const c of m.controls) {
    if (ids.has(c.id)) p.push(`duplicate control id ${c.id}`);
    ids.add(c.id);
    if (c.kind === 'slider' && !(c.min <= c.initial && c.initial <= c.max)) p.push(`slider ${c.id}: initial out of range`);
    if (c.kind === 'choice' && !c.options.some((o) => o.value === c.initial)) p.push(`choice ${c.id}: initial is not an option`);
  }
  const statuses = new Set<string>();
  for (const inputs of sampleInputs(m)) {
    const a = JSON.stringify(m.evaluate(inputs));
    const b = JSON.stringify(m.evaluate(inputs));
    if (a !== b) p.push(`evaluate is not deterministic for ${JSON.stringify(inputs)}`);
    statuses.add(m.evaluate(inputs).statusKey);
  }
  if (statuses.size < 2) p.push('the panel never changes its status: it should show at least two outcomes');
  return p;
}
