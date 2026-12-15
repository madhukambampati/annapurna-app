import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { RoadmapTrack } from './RoadmapTrack';

const steps = [
  { id: 'start', title: 'Start here', done: true, minutes: 25 },
  { id: 'practice', title: 'Practise', done: false, minutes: 75 },
  { id: 'review', title: 'Review', done: true, minutes: 20 },
];

describe('interactive roadmap', () => {
  it('shows the next unfinished station and previews other tasks without changing credit', () => {
    const visit = vi.fn();
    const { container } = render(<RoadmapTrack steps={steps} onVisit={visit}/>);
    const buttons = screen.getAllByRole('button');
    expect(buttons[1]).toHaveAccessibleName('Step 2. Practise. You are here · 1h 15m guided');
    expect(buttons[1]).toHaveAttribute('aria-current', 'step');
    expect(buttons[2]).toHaveAttribute('aria-controls', 'milestone-review');
    expect(container.querySelectorAll('[data-reached="true"]')).toHaveLength(1);
    fireEvent.focus(buttons[2]!);
    expect(screen.getByText('Review · 20 min guided')).toBeVisible();
    fireEvent.blur(buttons[2]!);
    expect(screen.queryByText('Review · 20 min guided')).not.toBeInTheDocument();
    expect(visit).not.toHaveBeenCalled();
    fireEvent.click(buttons[2]!);
    expect(visit).toHaveBeenCalledWith('review');
    expect(buttons[1]).toHaveAttribute('aria-current', 'step');
  });

  it('lights the whole trail on completion and restores the next step if credit is removed', () => {
    const ready = steps.map(step => ({ ...step, done: true }));
    const { container, rerender } = render(<RoadmapTrack steps={ready} onVisit={vi.fn()}/>);
    expect(container.querySelector('[aria-current]')).toBeNull();
    expect(container.querySelectorAll('[data-reached="true"]')).toHaveLength(2);
    rerender(<RoadmapTrack steps={steps} onVisit={vi.fn()}/>);
    expect(container.querySelectorAll('[data-reached="true"]')).toHaveLength(1);
    expect(screen.getByRole('button', { name: /You are here/ })).toHaveAttribute('aria-controls', 'milestone-practice');
  });
});
