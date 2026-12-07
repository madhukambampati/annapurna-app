import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { I18nProvider } from '../../i18n/I18nProvider';
import { previewDiagram } from '../../pages/enginePreview/diagram';
import en from '../../../content/engine-preview/en.json';
import { AnimatedDiagram } from './AnimatedDiagram';
import { DEFAULT_STEP_MS, readingTimeMs } from './useTimeline';

function setup(onFinished?: () => void) {
  render(
    <I18nProvider lang="en">
      <AnimatedDiagram config={previewDiagram} strings={en.strings} title={en.title} onFinished={onFinished} />
    </I18nProvider>,
  );
}

const description = () => screen.getByTestId('step-description').textContent;
const total = previewDiagram.steps.length;
/** Long enough for any preview step's caption at reading pace. */
const STEP_WAIT = 15_000;

afterEach(() => vi.useRealTimers());

describe('AnimatedDiagram', () => {
  it('shows the first step and a labelled control group', () => {
    setup();
    expect(description()).toBe(en.strings['step.idle']);
    expect(screen.getByRole('group', { name: 'Animation controls' })).toBeInTheDocument();
    expect(screen.getByText(`Step 1 of ${total}`)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Previous step' })).toBeDisabled();
    expect(screen.getByRole('img', { name: `Diagram: ${en.title}` })).toBeInTheDocument();
  });

  it('steps forward, back and restarts', () => {
    setup();
    fireEvent.click(screen.getByRole('button', { name: 'Next step' }));
    expect(description()).toBe(en.strings['step.request']);
    fireEvent.click(screen.getByRole('button', { name: 'Next step' }));
    fireEvent.click(screen.getByRole('button', { name: 'Previous step' }));
    expect(description()).toBe(en.strings['step.request']);
    fireEvent.click(screen.getByRole('button', { name: 'Restart' }));
    expect(description()).toBe(en.strings['step.idle']);
  });

  it('shows node failure and recovery states', () => {
    setup();
    const next = screen.getByRole('button', { name: 'Next step' });
    for (let i = 0; i < 3; i++) fireEvent.click(next);
    const db = document.querySelector('[data-node="db"]')!;
    expect(db.getAttribute('data-state')).toBe('down');
    expect(db.textContent).toContain('down');
    for (let i = 0; i < 2; i++) fireEvent.click(next);
    expect(db.getAttribute('data-state')).toBe('healthy');
  });

  it('plays to the end automatically, then pauses and reports completion', () => {
    vi.useFakeTimers();
    const onFinished = vi.fn();
    setup(onFinished);
    fireEvent.click(screen.getByRole('button', { name: 'Play' }));
    expect(screen.getByRole('button', { name: 'Pause' })).toBeInTheDocument();
    for (let i = 0; i < total; i++) {
      act(() => {
        vi.advanceTimersByTime(STEP_WAIT);
      });
      act(() => {});
    }
    expect(description()).toBe(en.strings['step.success']);
    expect(screen.getByRole('button', { name: 'Play' })).toBeInTheDocument();
    expect(onFinished).toHaveBeenCalled();
  });

  it('pause stops automatic advance', () => {
    vi.useFakeTimers();
    setup();
    fireEvent.click(screen.getByRole('button', { name: 'Play' }));
    act(() => {
      vi.advanceTimersByTime(readingTimeMs(en.strings['step.idle']));
    });
    act(() => {});
    fireEvent.click(screen.getByRole('button', { name: 'Pause' }));
    act(() => {
      vi.advanceTimersByTime(STEP_WAIT * 3);
    });
    expect(description()).toBe(en.strings['step.request']);
  });

  it('does not leave a step before its caption can be read', () => {
    vi.useFakeTimers();
    setup();
    fireEvent.click(screen.getByRole('button', { name: 'Play' }));
    act(() => {
      vi.advanceTimersByTime(readingTimeMs(en.strings['step.idle']) - 100);
    });
    expect(description()).toBe(en.strings['step.idle']);
  });

  it('shows the caption above the diagram and no Read aloud toggle without a voice', () => {
    setup();
    const now = screen.getByTestId('step-description');
    const svg = screen.getByRole('img', { name: `Diagram: ${en.title}` });
    expect(now.compareDocumentPosition(svg) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(screen.queryByTestId('ctrl-read-aloud')).toBeNull();
  });
});

describe('readingTimeMs', () => {
  it('gives longer captions more time, never less than the minimum, scaled by speed', () => {
    expect(readingTimeMs('Short.')).toBe(DEFAULT_STEP_MS);
    const long = 'word '.repeat(40);
    expect(readingTimeMs(long)).toBe(Math.round((40 / 160) * 60_000 + 1500));
    expect(readingTimeMs(long, 2)).toBe(Math.round(readingTimeMs(long) / 2));
  });
});
