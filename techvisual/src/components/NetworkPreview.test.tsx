import { fireEvent, render, screen } from '@testing-library/react';
import { expect, it } from 'vitest';
import { NetworkPreview } from './NetworkPreview';

function click(name: string) {
  fireEvent.click(screen.getByRole('button', { name }));
}

it('lets a learner inspect each part and return to the current request', () => {
  render(<NetworkPreview />);
  click('Send a request');
  for (const [name, detail] of [
    ['Database', /stores course records/],
    ['Browser', /on your device/],
    ['Web server', /runs the website/],
  ] as const) {
    click(name);
    expect(screen.getByRole('button', { name, pressed: true })).toBeVisible();
    expect(screen.getByText(detail)).toBeVisible();
    click(name);
    expect(screen.getByText(/carries your request/)).toBeVisible();
  }
});

it('keeps the motion preference across a simulated outage, restart and reset', () => {
  render(<NetworkPreview />);
  const scene = screen.getByRole('figure');
  click('Pause motion');
  click('Send a request');
  click('Return the page');
  click('Stop the server');
  click('Offline');
  expect(screen.getByText(/Restart it to accept requests/)).toBeVisible();
  click('Restart the server');
  expect(screen.getByRole('button', { name: 'Web server' })).toBeVisible();
  click('Send a request');
  click('Reset simulation');
  expect(screen.getByRole('button', { name: 'Send a request' })).toBeVisible();
  expect(scene).toHaveAttribute('data-paused', 'true');
  click('Resume motion');
  expect(scene).toHaveAttribute('data-paused', 'false');
});
