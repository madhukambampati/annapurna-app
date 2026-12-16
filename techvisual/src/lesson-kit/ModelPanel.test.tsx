import { fireEvent, render, screen } from '@testing-library/react';
import type { ComponentType } from 'react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import en from '../../content/git-pull-requests/en.json';
import { I18nProvider } from '../i18n/I18nProvider';
import { EXPERIMENT } from '../lessons/git-pull-requests/sim';
import { ModelPanel } from './ModelPanel';
import type { PanelProps } from './StandardLesson';
import { challengePair, predictOutcome, settingLabel } from './beginner/modelChallenge';
import type { PanelModel } from './model';
import { makeText, sliderValue } from './text';

const content = import.meta.glob<{ default: { strings: Record<string, string> } }>('../../content/*/en.json');

function checkSlider(input: HTMLInputElement) {
  // The language model accepts integer tenths internally, but displays a 0.0 to 2.0 scale.
  const display = (value: string) => input.dataset.testid === 'llm-temperature' ? (Number(value) / 10).toFixed(1) : value;
  const wrapper = input.parentElement!;
  const name = input.dataset.testid;
  expect(input, name).toHaveAccessibleName();
  expect(Array.from(wrapper.querySelectorAll('.range-endpoints > span'), element => element.textContent), name)
    .toEqual([display(input.min), display(input.max)]);
  for (const value of [input.value, input.min, input.max]) {
    fireEvent.change(input, { target: { value } });
    const spoken = input.getAttribute('aria-valuetext');
    expect(spoken, name).toContain(display(value));
    expect(spoken, name).toMatch(/[a-z%°]/i);
    expect(spoken, name).not.toMatch(/\.unit|[{}]/);
    expect(wrapper.querySelector('output')?.textContent, name).toBe(spoken);
  }
}

describe('model slider settings', () => {
  it('includes the number exactly once for bare units, templates, suffixes and unitless values', () => {
    const text = makeText({ seconds: '{value} s', lines: 'lines', rate: '/s', share: '% of data', degrees: '{value}°' });
    expect(sliderValue(text, 0, 'seconds')).toBe('0 s');
    expect(sliderValue(text, 200, 'lines')).toBe('200 lines');
    expect(sliderValue(text, 10, 'rate')).toBe('10/s');
    expect(sliderValue(text, 50, 'share')).toBe('50% of data');
    expect(sliderValue(text, 90, 'degrees')).toBe('90°');
    expect(sliderValue(text, 0.25)).toBe('0.25');
  });

  it('changes both visible and spoken values for the pull request exercise', () => {
    const text = makeText(en.strings);
    render(<I18nProvider lang="en"><ModelPanel model={EXPERIMENT} text={text} onInteract={() => {}} /></I18nProvider>);
    const slider = screen.getByTestId('pr-exp-lines');
    for (const value of [50, 2000]) {
      fireEvent.change(slider, { target: { value } });
      expect(slider).toHaveAttribute('aria-valuetext', value + ' lines');
      expect(slider.parentElement!.querySelector('output')).toHaveTextContent(value + ' lines');
    }
    const { question } = predictOutcome(EXPERIMENT, text);
    expect(question).toContain('= 200 lines');
    expect(question).toContain('to 2000 lines');
  });

  it('renders live units and endpoint labels in the custom lesson panels', async () => {
    const panels = import.meta.glob<Record<string, ComponentType<PanelProps>>>('../lessons/*/{Experiment,BreakIt}.tsx');
    const ids = [
      'ai-agent-loop', 'api-testing', 'docker-image-vs-container', 'hashing', 'how-llms-work', 'kubernetes-node-failure',
      'linked-list', 'load-balancing', 'open-a-website', 'rag', 'stack-and-queue',
    ];
    let sliders = 0;
    for (const id of ids) {
      const name = id === 'stack-and-queue' ? 'BreakIt' : 'Experiment';
      const Panel = (await panels[`../lessons/${id}/${name}.tsx`]!())[name]!;
      const text = makeText((await content[`../../content/${id}/en.json`]!()).default.strings);
      const view = render(<MemoryRouter><Panel text={text} onInteract={() => {}} /></MemoryRouter>);
      for (const input of view.container.querySelectorAll<HTMLInputElement>('input[type=range]')) {
        sliders++;
        checkSlider(input);
      }
      view.unmount();
    }
    expect(sliders).toBeGreaterThanOrEqual(18);
  }, 30_000);

  it('distinguishes slider endpoints, target settings and changed predictions across the catalogue', async () => {
    const lessons = import.meta.glob<{ EXPERIMENT?: PanelModel; BREAK_IT?: PanelModel }>('../lessons/*/sim.ts');
    let sliders = 0;
    for (const [path, load] of Object.entries(lessons)) {
      const sim = await load();
      const id = path.split('/')[2]!;
      for (const model of [sim.EXPERIMENT, sim.BREAK_IT]) {
        if (!model?.controls.some(c => c.kind === 'slider')) continue;
        const text = makeText((await content[`../../content/${id}/en.json`]!()).default.strings);
        const view = render(<I18nProvider lang="en"><ModelPanel model={model} text={text} onInteract={() => {}} /></I18nProvider>);
        const { first, other } = challengePair(model);
        const { question } = predictOutcome(model, text);
        for (const c of model.controls) {
          if (c.kind !== 'slider') continue;
          sliders++;
          checkSlider(view.getByTestId(model.testId + '-' + c.id) as HTMLInputElement);
          for (const endpoint of [c.initial, c.max]) {
            const steps = (endpoint - c.min) / (c.step ?? 1);
            expect(steps, path + ' ' + c.id).toBeCloseTo(Math.round(steps), 8);
          }
          const start = settingLabel(c, first.inputs, text);
          expect(settingLabel(c, { [c.id]: c.min }, text), path).not.toBe(settingLabel(c, { [c.id]: c.max }, text));
          expect(start, path).toContain(String(first.inputs[c.id]));
          expect(question, path).toContain(text(c.labelKey) + ' = ' + start);
          if (first.inputs[c.id] === other.inputs[c.id]) continue;
          const target = settingLabel(c, other.inputs, text);
          expect(target, path).not.toBe(start);
          expect(target, path).toContain(String(other.inputs[c.id]));
          expect(question, path).toContain(text(c.labelKey) + ' to ' + target);
        }
        view.unmount();
      }
    }
    expect(sliders).toBeGreaterThanOrEqual(144);
  }, 30_000);
});
