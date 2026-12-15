import { fireEvent, render, screen } from '@testing-library/react';
import { expect, it, vi } from 'vitest';
import { StageStrip } from './StageStrip';

function strip(current: number, reveal = false) {
  return <StageStrip current={current} highest={current} passed={i => i < current} reveal={reveal} />;
}

it('only cues hidden steps and enables keyboard scrolling while the row overflows', () => {
  const { container } = render(strip(0));
  const row = screen.getByRole('list', { name: 'Learning steps' });
  const edge = (side: string) => container.querySelector(`[data-edge="${side}"]`);
  expect(row).not.toHaveAttribute('tabindex');
  expect(edge('right')).toBeNull();
  Object.defineProperties(row, { scrollWidth: { value: 800 }, clientWidth: { value: 300, configurable: true } });
  fireEvent.scroll(row);
  expect(row).toHaveAttribute('tabindex', '0');
  expect(edge('left')).toBeNull();
  expect(edge('right')).toHaveAttribute('aria-hidden', 'true');
  row.scrollLeft = 250;
  fireEvent.scroll(row);
  expect(edge('left')).toBeVisible();
  expect(edge('right')).toBeVisible();
  row.scrollLeft = 499.75;
  fireEvent.scroll(row);
  expect(edge('right')).toBeNull();
  expect(edge('left')).toBeVisible();
  Object.defineProperty(row, 'clientWidth', { value: 800 });
  row.scrollLeft = 0;
  fireEvent.scroll(row);
  expect(row).not.toHaveAttribute('tabindex');
  expect(edge('left')).toBeNull();
  expect(edge('right')).toBeNull();
});

it('keeps a direct link at the introduction and reveals the active step after navigation', () => {
  const { rerender } = render(strip(0));
  const row = screen.getByRole('list', { name: 'Learning steps' });
  row.scrollIntoView = vi.fn();
  rerender(strip(0));
  expect(row.scrollIntoView).not.toHaveBeenCalled();
  rerender(strip(1, true));
  expect(row.scrollIntoView).toHaveBeenCalledWith({ block: 'start', inline: 'nearest' });
  expect(screen.getByText('Predict')).toHaveAttribute('aria-current', 'step');
  expect(row).not.toHaveFocus();
});
