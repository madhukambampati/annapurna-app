import { initialInputs, sampleInputs, sliderUnitKey, type ControlSpec, type Inputs, type PanelModel } from '../model';
import { sliderValue, type TextFn } from '../text';

/** Choose a reachable contrast in the actual lesson model, changing as few controls as possible. */
export function challengePair(model: PanelModel) {
  const start = initialInputs(model);
  const states = [start, ...sampleInputs(model)].map(inputs => ({ inputs, result: model.evaluate(inputs) }));
  const rank = { ok: 0, busy: 1, overloaded: 2 };
  const ordered = states.sort((a, b) => rank[a.result.status] - rank[b.result.status]);
  const first = ordered[0]!;
  const distance = (inputs: Inputs) => model.controls.filter(c => inputs[c.id] !== first.inputs[c.id]).length;
  const other = ordered.filter(s => s.result.statusKey !== first.result.statusKey)
    .sort((a, b) => rank[b.result.status] - rank[a.result.status] || distance(a.inputs) - distance(b.inputs))[0];
  if (!other) throw new Error('No contrasting outcome in ' + model.testId);
  return { first, other };
}

export function settingLabel(c: ControlSpec, inputs: Inputs, text: TextFn) {
  const v = inputs[c.id]!;
  if (c.kind === 'choice') return text(c.options.find(o => o.value === v)!.labelKey);
  if (c.kind === 'toggle') return v ? 'on' : 'off';
  return sliderValue(text, Number(v), sliderUnitKey(c));
}

/** Ask for an observable consequence of a concrete input change before showing the result. */
export function predictOutcome(model: PanelModel, text: TextFn) {
  const { first, other } = challengePair(model);
  const describe = (inputs: Inputs) => model.controls.map(c => text(c.labelKey) + ' = ' + settingLabel(c, inputs, text)).join(', ');
  const changes = model.controls.filter(c => first.inputs[c.id] !== other.inputs[c.id])
    .map(c => text(c.labelKey) + ' to ' + settingLabel(c, other.inputs, text)).join(', ');
  const before = text(first.result.statusKey, first.result.vars);
  const after = text(other.result.statusKey, other.result.vars);
  const correct = model.testId.length % 2;
  return {
    question: 'Start with ' + describe(first.inputs) + '. Change ' + changes + '. Which outcome would you expect?',
    options: correct ? [before, after] : [after, before],
    correct,
    reason: 'With these settings the simulation reports: ' + after,
    hints: correct ? ['That describes the original settings. Check which input changed.', ''] : ['', 'That describes the original settings. Check which input changed.'],
  };
}
