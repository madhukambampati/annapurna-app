import { afterEach, describe, expect, it, onTestFinished } from 'vitest';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { renderToStaticMarkup } from 'react-dom/server';
import { findLab } from '../../data/labs';
import GuidedLab from './GuidedLab';
import { experiments } from './experiments';
import { RunVisual } from './RunVisual';
import { progressStore } from '../../platform/progress/store';

afterEach(() => { cleanup(); progressStore.clearAll(); });

function animation() {
  let finish!: () => void;
  let cancel!: () => void;
  const finished = new Promise<void>((resolve, reject) => { finish = resolve; cancel = reject; });
  return { finish, cancel, finished };
}

function observeAnimations(...steps: ReturnType<typeof animation>[]) {
  const descriptor = Object.getOwnPropertyDescriptor(HTMLElement.prototype, 'getAnimations');
  Object.defineProperty(HTMLElement.prototype, 'getAnimations', { configurable: true, value: () => steps });
  return () => {
    if (descriptor) Object.defineProperty(HTMLElement.prototype, 'getAnimations', descriptor);
    else Reflect.deleteProperty(HTMLElement.prototype, 'getAnimations');
  };
}

describe('guided lab diagrams', () => {
  it.each(Object.entries(experiments))('renders the trace for each control combination in %s', (_, experiment) => {
    const size = (i: number) => (experiment.controls[i]?.length ?? 2) - 1;
    for (let a = 0; a < size(0); a++) for (let b = 0; b < size(1); b++) for (let c = 0; c < size(2); c++) {
      const run = experiment.run(a,b,c,0);
      const html = renderToStaticMarkup(<RunVisual view={run.visual}/>);
      expect(html).toContain('<figure');
      expect(html).not.toMatch(/NaN|undefined|Infinity|style=/);
    }
  });

  it('compares two runs without rewriting the live controls, credit or next training step', async () => {
    const lab = findLab('gradient-loop')!;
    const { container } = render(<GuidedLab lab={lab} />);
    const run = screen.getByRole('button', {name: 'Run example'});
    const rate = screen.getByLabelText('Learning rate');
    const picture = () => container.querySelector('.run-view')!;
    fireEvent.change(rate,{target:{value:'1'}});
    await act(async () => { fireEvent.click(run); });
    expect(picture().textContent).toContain('After 5.000');
    fireEvent.change(rate,{target:{value:'2'}});
    await act(async () => { fireEvent.click(run); });
    expect(picture().textContent).toContain('After 3.500');
    const prior = progressStore.get();
    fireEvent.click(screen.getByText('Compare with run 1'));
    expect(picture().textContent).toContain('After 5.000');
    expect((rate as HTMLSelectElement).value).toBe('2');
    expect(progressStore.get()).toEqual(prior);
    await act(async () => { fireEvent.click(run); });
    expect(picture().textContent).toContain('Before 3.500');
    expect(picture().textContent).toContain('After 2.750');
    fireEvent.click(screen.getByTestId('sim-reset'));
    expect(container.querySelector('.run-view')).toBeNull();
    expect(screen.queryByText(/Compare with run/)).toBeNull();
  });

  it('waits for the last visual step before awarding credit', async () => {
    const first = animation(), last = animation();
    onTestFinished(observeAnimations(first, last));
    const lab = findLab('gradient-loop')!;
    render(<GuidedLab lab={lab} />);
    fireEvent.change(screen.getByLabelText('Learning rate'), { target: { value: '1' } });
    fireEvent.click(screen.getByRole('button', { name: 'Run example' }));
    expect(screen.getByText('Running example…')).toBeVisible();
    expect(progressStore.get().labs[lab.id]).toBeUndefined();
    await act(async () => first.finish());
    expect(progressStore.get().labs[lab.id]).toBeUndefined();
    await act(async () => last.finish());
    expect(screen.getByText(/Verified this run/)).toBeVisible();
    expect(progressStore.get().labs[lab.id]?.tasks).toEqual([lab.tasks[0]!.id]);
  });

  it.each(['reset', 'cancel'])('discards unfinished checks and training state on %s', async (stop) => {
    const step = animation();
    onTestFinished(observeAnimations(step));
    const lab = findLab('gradient-loop')!;
    render(<GuidedLab lab={lab} />);
    fireEvent.change(screen.getByLabelText('Learning rate'), { target: { value: '1' } });
    fireEvent.click(screen.getByRole('button', { name: 'Run example' }));
    if (stop === 'reset') fireEvent.click(screen.getByTestId('sim-reset'));
    await act(async () => stop === 'reset' ? step.finish() : step.cancel());
    expect(progressStore.get().labs[lab.id]).toBeUndefined();
    expect(screen.queryByText(/Verified this run/)).toBeNull();
    expect(screen.getByRole('button', { name: 'Run example' })).toBeEnabled();
  });

  it('credits a rejected order only after the request reaches validation', async () => {
    const packet = animation();
    onTestFinished(observeAnimations(packet));
    const lab = findLab('rest-orders')!;
    render(<GuidedLab lab={lab} />);
    fireEvent.change(screen.getByLabelText('Identity'), { target: { value: 'clerk' } });
    fireEvent.click(screen.getByLabelText('Require sign-in and check role'));
    fireEvent.click(screen.getByLabelText('Validate quantity'));
    fireEvent.click(screen.getByRole('button', { name: 'Send request' }));
    expect(progressStore.get().labs[lab.id]).toBeUndefined();
    await act(async () => packet.finish());
    expect(progressStore.get().labs[lab.id]?.tasks).toEqual([lab.tasks[1]!.id]);
  });

  it('keeps data cleanup but discards a pending sales query on reset', async () => {
    const bars = animation();
    onTestFinished(observeAnimations(bars));
    const lab = findLab('sales-analysis')!;
    render(<GuidedLab lab={lab} />);
    fireEvent.click(screen.getByLabelText('Deduplicate by order ID'));
    fireEvent.click(screen.getByLabelText('Exclude unknown amounts'));
    fireEvent.click(screen.getByRole('button', { name: 'Load revenue example' }));
    fireEvent.click(screen.getByRole('button', { name: 'Run query' }));
    fireEvent.click(screen.getByTestId('sim-reset'));
    await act(async () => bars.finish());
    expect(progressStore.get().labs[lab.id]?.tasks).toEqual([lab.tasks[0]!.id]);
  });

  it('shows a blocked VPN route before probes can reach the destination', () => {
    const model = experiments['vpn-monitor']!;
    const outputs = [[0,1,0], [1,0,0], [0,0,0], [0,0,1]] as const;
    const visuals = outputs.map(([a,b,c]) => model.run(a,b,c,0).visual);
    expect(visuals).toMatchObject([
      {route:false, app:false, replies:0}, {tunnel:false, app:false, replies:0},
      {app:true, replies:4}, {app:true, replies:5},
    ]);
  });
});
