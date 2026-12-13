import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { renderToStaticMarkup } from 'react-dom/server';
import { findLab } from '../../data/labs';
import GuidedLab from './GuidedLab';
import { experiments } from './experiments';
import { RunVisual } from './RunVisual';
import { progressStore } from '../../platform/progress/store';

afterEach(() => { cleanup(); progressStore.clearAll(); });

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

  it('compares two runs without rewriting the live controls, credit or next training step', () => {
    const lab = findLab('gradient-loop')!;
    const { container } = render(<GuidedLab lab={lab} />);
    const run = screen.getByRole('button', {name: 'Run example'});
    const rate = screen.getByLabelText('Learning rate');
    const picture = () => container.querySelector('.run-view')!;
    fireEvent.change(rate,{target:{value:'1'}});
    fireEvent.click(run);
    expect(picture().textContent).toContain('After 5.000');
    fireEvent.change(rate,{target:{value:'2'}});
    fireEvent.click(run);
    expect(picture().textContent).toContain('After 3.500');
    const prior = progressStore.get();
    fireEvent.click(screen.getByText('Compare with run 1'));
    expect(picture().textContent).toContain('After 5.000');
    expect((rate as HTMLSelectElement).value).toBe('2');
    expect(progressStore.get()).toEqual(prior);
    fireEvent.click(run);
    expect(picture().textContent).toContain('Before 3.500');
    expect(picture().textContent).toContain('After 2.750');
    fireEvent.click(screen.getByTestId('sim-reset'));
    expect(container.querySelector('.run-view')).toBeNull();
    expect(screen.queryByText(/Compare with run/)).toBeNull();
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
