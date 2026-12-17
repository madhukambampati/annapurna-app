import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { I18nProvider } from '../../i18n/I18nProvider';
import { previewDiagram } from '../../pages/enginePreview/diagram';
import en from '../../../content/engine-preview/en.json';
import { AnimatedDiagram } from './AnimatedDiagram';
import { DEFAULT_STEP_MS, readingTimeMs } from './useTimeline';

function setup(onFinished?: () => void) {
  return render(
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

  it('selects a readable layout by column width and enables keyboard pan on narrow phones', () => {
    setup();
    const viewport = screen.getByTestId('diagram-viewport');
    const svg = screen.getByRole('img', { name: `Diagram: ${en.title}` });
    const resize = (width: number) => {
      Object.defineProperty(viewport, 'clientWidth', { value: width, configurable: true });
      fireEvent(window, new Event('resize'));
    };
    resize(600);
    expect(svg).toHaveAttribute('viewBox', '0 0 300 400');
    expect(viewport).not.toHaveAttribute('tabindex');
    resize(260);
    expect(viewport).toHaveAttribute('tabindex', '0');
    expect(viewport).toHaveAccessibleDescription(/arrow keys/);
    expect(parseFloat(svg.style.minHeight) * 11.5 / 400).toBeGreaterThanOrEqual(12);
    expect(parseFloat(svg.parentElement!.style.minWidth) * 11.5 / 300).toBeGreaterThanOrEqual(12);
    resize(800);
    expect(svg).toHaveAttribute('viewBox', '0 0 720 220');
    expect(viewport).not.toHaveAttribute('tabindex');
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

  it('seeks through state changes and never awards completion for skipping to the end', () => {
    const finished = vi.fn();
    setup(finished);
    const seek = screen.getByRole('slider', { name: 'Choose an animation step' });
    const go = (step: number) => fireEvent.change(seek, { target: { value: String(step) } });
    go(total);
    expect(finished).not.toHaveBeenCalled();
    expect(description()).toBe(en.strings['step.success']);
    expect(document.querySelector('[data-direction="reverse"] .packet--response')).toBeInTheDocument();
    go(5);
    expect(document.querySelector('[data-node="db"]')).toHaveAttribute('data-state', 'down');
    expect(document.querySelector('[data-direction="reverse"] .packet--error')).toBeInTheDocument();
    go(2);
    expect(document.querySelector('[data-node="db"]')).toHaveAttribute('data-state', 'healthy');
    expect(document.querySelector('[data-direction="forward"] .packet--request')).toBeInTheDocument();
    for (let i = 3; i <= total; i++) go(i);
    expect(finished).toHaveBeenCalledTimes(1);
  });

  it('pauses the transfer and resumes only the remaining caption time at the new speed', () => {
    vi.useFakeTimers();
    setup();
    const canvas = screen.getByTestId('diagram-viewport');
    const toggle = screen.getByTestId('ctrl-play');
    fireEvent.click(screen.getByTestId('ctrl-next'));
    fireEvent.click(toggle);
    const time = readingTimeMs(en.strings['step.request']);
    act(() => vi.advanceTimersByTime(1000));
    fireEvent.click(toggle);
    expect(canvas).toHaveAttribute('data-frozen', 'true');
    act(() => vi.advanceTimersByTime(time));
    expect(description()).toBe(en.strings['step.request']);
    fireEvent.change(screen.getByTestId('ctrl-speed'), { target: { value: '2' } });
    fireEvent.click(toggle);
    expect(canvas).toHaveAttribute('data-frozen', 'false');
    act(() => vi.advanceTimersByTime(Math.round((time - 1000) / 2) + 1));
    expect(description()).toBe(en.strings['step.query']);
  });

  it('pauses immediately during rapid activations and never queues a delayed replay', () => {
    vi.useFakeTimers();
    const { unmount } = setup();
    const toggle = screen.getByTestId('ctrl-play');
    const canvas = screen.getByTestId('diagram-viewport');
    const initialTimers = vi.getTimerCount();
    fireEvent.click(toggle);
    expect(vi.getTimerCount()).toBe(initialTimers + 1);
    fireEvent.click(toggle);
    expect(toggle).toHaveAccessibleName('Play');
    expect(canvas).toHaveAttribute('data-frozen', 'true');
    for (let i = 0; i < 7; i++) fireEvent.click(toggle);
    expect(vi.getTimerCount()).toBe(initialTimers);
    act(() => vi.advanceTimersByTime(STEP_WAIT));
    expect(toggle).toHaveAttribute('data-playing', 'false');
    expect(description()).toBe(en.strings['step.idle']);

    fireEvent.click(toggle);
    expect(toggle).toHaveAccessibleName('Pause');
    expect(canvas).toHaveAttribute('data-frozen', 'false');
    expect(vi.getTimerCount()).toBe(initialTimers + 1);
    act(() => vi.advanceTimersByTime(readingTimeMs(en.strings['step.idle'])));
    expect(description()).toBe(en.strings['step.request']);
    expect(vi.getTimerCount()).toBe(initialTimers + 1);
    unmount();
    expect(vi.getTimerCount()).toBe(0);
  });

  it('handles a burst in a single render and permits playback immediately after a manual step', () => {
    vi.useFakeTimers();
    setup();
    const toggle = screen.getByTestId('ctrl-play');
    act(() => {
      toggle.click();
      toggle.click();
      toggle.click();
    });
    expect(toggle).toHaveAttribute('data-playing', 'false');
    expect(screen.getByTestId('diagram-viewport')).toHaveAttribute('data-frozen', 'true');
    fireEvent.click(screen.getByTestId('ctrl-next'));
    fireEvent.click(toggle);
    expect(toggle).toHaveAttribute('data-playing', 'true');
    expect(fireEvent.keyDown(toggle, { key: 'Enter', repeat: true })).toBe(false);
    expect(fireEvent.keyDown(toggle, { key: 'Enter' })).toBe(true);
    fireEvent.click(toggle);
    expect(toggle).toHaveAttribute('data-playing', 'false');
  });

  it('restarts the reading timer even when already on the first step', () => {
    vi.useFakeTimers();
    setup();
    const toggle = screen.getByTestId('ctrl-play');
    const time = readingTimeMs(en.strings['step.idle']);
    fireEvent.click(toggle);
    act(() => vi.advanceTimersByTime(1000));
    fireEvent.click(screen.getByRole('button', { name: 'Restart' }));
    fireEvent.click(toggle);
    act(() => vi.advanceTimersByTime(time - 1));
    expect(description()).toBe(en.strings['step.idle']);
    act(() => vi.advanceTimersByTime(1));
    expect(description()).toBe(en.strings['step.request']);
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
    expect(screen.getByText(/Read aloud is unavailable/)).toBeVisible();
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
