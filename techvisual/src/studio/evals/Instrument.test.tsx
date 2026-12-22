import { render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import type { Experiment, Values } from '../types';
import { Instrument } from './Instrument';
import { pipeline } from './pipeline';
import { coverage, silence } from './visibility';

function display(model: Experiment, input: Values, index: number) {
  return <Instrument model={model} input={input} frame={model.run(input).frames[index]!} index={index}/>;
}

describe('Evaluation instruments follow replay position', () => {
  it('reveals the reported 60 successes only after their reports arrive', () => {
    const { container, rerender } = render(display(coverage, coverage.initial, 0));
    const count = (key: string) => container.querySelectorAll(`.ev-dots [data-state="${key}"]`).length;
    expect(count('planned')).toBe(100);
    rerender(display(coverage, coverage.initial, 2));
    expect(count('ran')).toBe(60);
    expect(count('passed')).toBe(0);
    rerender(display(coverage, coverage.initial, 4));
    expect(count('passed')).toBe(60);
    expect(count('disabled')).toBe(40);
    expect(screen.getByText(/1 critical gap/)).toBeInTheDocument();
    rerender(display(coverage, coverage.initial, 1));
    expect(count('passed')).toBe(0);
    expect(screen.queryByText(/critical gap/)).not.toBeInTheDocument();
  });
  it('counts an entire lost batch without treating it as a failure or pass', () => {
    const input = { ...silence.fixed, fault: 3 };
    const { rerender } = render(display(silence, input, 1));
    expect(screen.getByText(/Passed · 50/)).toBeInTheDocument();
    rerender(display(silence, input, 3));
    expect(screen.getByText(/Result lost · 100/)).toBeInTheDocument();
    expect(silence.run(input).metrics['Visible verdicts']).toBe(0);
    expect(silence.run(silence.broken).metrics['Reported failures']).toBe(50);
    rerender(display(silence, silence.fixed, 4));
    expect(screen.getByText(/Passed · 100/)).toBeInTheDocument();
  });
  it('rewinds a second credit independently and avoids revealing the verdict early', () => {
    const input = { ...pipeline.initial, ticket: 8 };
    const { rerender } = render(display(pipeline, input, 1));
    const balance = () => within(screen.getByRole('row', { name: /Order A/ })).getAllByRole('cell')[1]!;
    expect(balance()).toHaveTextContent('$40');
    rerender(display(pipeline, input, 2));
    expect(balance()).toHaveTextContent('$80');
    expect(screen.queryByLabelText('Mismatch')).not.toBeInTheDocument();
    rerender(display(pipeline, input, 4));
    expect(within(balance()).getByLabelText('Mismatch')).toBeInTheDocument();
    rerender(display(pipeline, input, 0));
    expect(balance()).toHaveTextContent('$0');
  });
});
