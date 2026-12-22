import { fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { expect, it } from 'vitest';
import { TakeHome } from './TakeHome';
import { takeHomeFiles } from './takeHomeFiles';

function openProject() {
  render(<MemoryRouter><TakeHome /></MemoryRouter>);
  const task = screen.getByTestId('python-take-home');
  expect(task).not.toHaveAttribute('open');
  fireEvent.click(screen.getByText(/Optional portfolio project/));
  expect(task).toHaveAttribute('open');
  return within(task);
}

it('contrasts a replay, a changed order, a fresh ticket, a sellout and a refusal', () => {
  const project = openProject();
  const ticket = project.getByLabelText('Ticket');
  const qty = project.getByLabelText('Units requested');
  const result = project.getByRole('status');
  const summary = (bill: string, stock: number, receipts: number) => {
    expect(result).toHaveTextContent('Bill returned' + bill);
    expect(result).toHaveTextContent('Stock left' + stock);
    expect(result).toHaveTextContent('Receipts saved' + receipts);
  };
  summary('₹472', 3, 1);
  fireEvent.change(qty, { target: { value: '1' } });
  summary('Refused', 3, 1);
  expect(result).toHaveTextContent(/different quantity/);
  fireEvent.change(ticket, { target: { value: 'B' } });
  summary('₹262', 2, 2);
  fireEvent.change(qty, { target: { value: '2' } });
  summary('₹472', 1, 2);
  fireEvent.change(qty, { target: { value: '3' } });
  summary('₹735', 0, 2);
  fireEvent.change(qty, { target: { value: '4' } });
  summary('Refused', 3, 1);
  expect(result).toHaveTextContent(/Only three units/);
});

it('offers matching local files, executable setup commands and a portfolio handoff', () => {
  const task = openProject();
  fireEvent.click(task.getByText(/Download the three files/));
  for (const file of takeHomeFiles) {
    const a = task.getByRole('link', { name: 'Download ' + file.name });
    expect(a).toHaveAttribute('download', file.name);
    const link = a.getAttribute('href') ?? '';
    expect(link).toMatch(/^data:text\/plain;charset=utf-8,/);
    expect(decodeURIComponent(link.slice(link.indexOf(',') + 1))).toEqual(file.text);
    expect(file.text).not.toMatch(/https?:|pip install|subprocess/);
  }
  expect(task.getByText(/py -3 --version/)).toHaveTextContent('test_checkout.Pricing');
  expect(task.getByText(/python3 --version/)).toHaveTextContent('test_checkout.Pricing');
  const [starter, tests, brief] = takeHomeFiles;
  expect(starter.text).toContain('BEGIN IMMEDIATE');
  expect(starter.text.match(/raise NotImplementedError/g)).toHaveLength(2);
  expect(tests.text.match(/def test_/g)).toHaveLength(10);
  expect(tests.text).toContain('test_retry_after_restart_and_sellout');
  expect(tests.text).toContain('test_failed_receipt_leaves_stock_intact');
  expect(brief.text).toContain('One shop, one product');
});
