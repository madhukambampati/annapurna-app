import { afterEach, expect, it } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { checkoutLab } from '../../data/checkoutLab';
import { progressStore } from '../../platform/progress/store';
import CheckoutLab from './CheckoutLab';

afterEach(() => {
  cleanup();
  progressStore.clearAll();
});

it('separates the report under review from earned decisions across a simulation reset', () => {
  render(<CheckoutLab lab={checkoutLab}/>);
  const progress = () => progressStore.get().labs[checkoutLab.id];
  const button = (name: string) => fireEvent.click(screen.getByRole('button', { name }));
  fireEvent.click(screen.getByTestId('lab-starter-action'));
  expect(screen.getByTestId('checkout-report')).toHaveTextContent('-1.50 percentage points');
  button('Release B');
  expect(progress()).toBeUndefined();
  button('Wait for the planned sample');
  expect(progress()?.tasks).toEqual(['pilot']);
  button('10,000');
  expect(screen.getByTestId('checkout-feedback')).toBeEmptyDOMElement();
  fireEvent.click(screen.getByLabelText('Drop some exits from B'));
  button('Repair tracking');
  expect(progress()?.tasks).toEqual(['pilot', 'tracking']);
  expect(progress()?.completedAt).toBeUndefined();

  fireEvent.click(screen.getByTestId('sim-reset'));
  expect(screen.queryByTestId('checkout-report')).not.toBeInTheDocument();
  expect(progress()?.tasks).toEqual(['pilot', 'tracking']);
  fireEvent.click(screen.getByTestId('lab-start-over'));
  fireEvent.click(screen.getByTestId('lab-start-over-confirm'));
  expect(progress()).toBeUndefined();
});
