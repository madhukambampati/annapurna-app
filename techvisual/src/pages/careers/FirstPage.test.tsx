import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import FirstPage from './FirstPage';
import { checkPage } from './checkPage';
import { PathPicker } from './PathPicker';

const markup = '<h1>Kitchen</h1>\n<p>Collect here.</p>';

describe('First page practice', () => {
  it('teaches matching tags before styling, accepts equivalent spacing and explains the wrong selector', () => {
    expect(checkPage('<h1>Notice', '')).toMatchObject({ error: expect.stringContaining('</h1>') });
    expect(checkPage('<h1>Notice</h1>', '')).toMatchObject({ preview: { title: 'Notice' } });
    expect(checkPage(markup, 'h1 { font-weight: bold }')).toMatchObject({ message: expect.stringContaining('selected the heading') });
    expect(checkPage(markup, 'P { FONT-WEIGHT:700; }')).toMatchObject({ preview: { title: 'Kitchen', note: 'Collect here.', bold: 'p' } });
  });

  it('rejects arbitrary markup, remote styles and oversized text', () => {
    expect(checkPage('<h1><img src="https://example.org"></h1>', '')).toHaveProperty('error');
    expect(checkPage(markup, 'p {background: url(https://example.org)}')).toHaveProperty('error');
    expect(checkPage('x'.repeat(301), '')).toHaveProperty('error');
  });

  it('previews learner text, clears stale output on edit, and resets', () => {
    render(<MemoryRouter><FirstPage /></MemoryRouter>);
    fireEvent.click(screen.getByText(/HTML & CSS from the start/));
    const html = screen.getByLabelText('HTML for the notice');
    const css = screen.getByLabelText('CSS for the notice');
    fireEvent.change(html, {target:{value:markup}});
    fireEvent.change(css, {target:{value:'p {font-weight:bold}'}});
    fireEvent.click(screen.getByText('Preview notice'));
    expect(screen.getByRole('status')).toHaveTextContent('Practice complete');
    expect(screen.getByText('Collect here.')).toBeVisible();
    fireEvent.change(css, {target:{value:''}});
    expect(screen.queryByText('Collect here.')).toBeNull();
    fireEvent.click(screen.getByText('Start over'));
    expect(html).toHaveValue('');
  });

  it('every task suggests a real roadmap with a first action', () => {
    render(<MemoryRouter><PathPicker /></MemoryRouter>);
    fireEvent.click(screen.getByText('Which path fits me?'));
    const select = screen.getByRole('combobox');
    for (const option of screen.getAllByRole('option').slice(1)) {
      const value = option.getAttribute('value');
      fireEvent.change(select, {target:{value}});
      expect(screen.getByRole('link', {name:/Open the .* roadmap/})).toHaveAttribute('href', '/career-paths/' + value);
    }
  });
});
