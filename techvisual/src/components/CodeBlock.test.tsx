import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { CodeBlock } from './CodeBlock';

afterEach(() => { vi.unstubAllGlobals(); });

it('announces a successful copy in an existing status region and resets when the example changes', async () => {
  const writeText = vi.fn().mockResolvedValue(undefined);
  vi.stubGlobal('navigator', { clipboard: { writeText } });
  const { rerender } = render(<CodeBlock language="Command" code="python3 demo.py" />);
  const status = screen.getByRole('status');
  expect(status).toHaveAttribute('aria-live', 'polite');
  expect(status).toBeEmptyDOMElement();
  fireEvent.click(screen.getByRole('button', { name: 'Copy' }));
  expect(writeText).toHaveBeenCalledWith('python3 demo.py');
  await waitFor(() => expect(status).toHaveTextContent('Copied to clipboard.'));
  expect(screen.getByRole('button')).toHaveTextContent('Copied');
  rerender(<CodeBlock language="Command" code="py demo.py" />);
  expect(screen.getByRole('status')).toBeEmptyDOMElement();
  fireEvent.click(screen.getByRole('button', { name: 'Copy' }));
  await waitFor(() => expect(screen.getByRole('status')).toHaveTextContent('Copied to clipboard.'));
  expect(writeText).toHaveBeenLastCalledWith('py demo.py');
});

it('explains a denied clipboard write and allows a successful retry', async () => {
  const writeText = vi.fn().mockRejectedValueOnce(new Error('denied')).mockResolvedValue(undefined);
  vi.stubGlobal('navigator', { clipboard: { writeText } });
  render(<CodeBlock language="Command" code="node --version" />);
  const status = screen.getByRole('status');
  fireEvent.click(screen.getByRole('button', { name: 'Copy' }));
  await waitFor(() => expect(status).toHaveTextContent('Copy failed'));
  fireEvent.click(screen.getByRole('button', { name: 'Retry copy' }));
  await waitFor(() => expect(status).toHaveTextContent('Copied to clipboard.'));
  expect(writeText).toHaveBeenCalledTimes(2);
});

it('keeps code readable without exposing a nonfunctional button when copying is unavailable', () => {
  vi.stubGlobal('navigator', { clipboard: {} });
  render(<CodeBlock language="Command" code="git status" />);
  expect(screen.getByText('git status')).toBeVisible();
  expect(screen.queryByRole('button')).toBeNull();
});
