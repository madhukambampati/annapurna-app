import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, describe, expect, it } from 'vitest';
import { I18nProvider } from '../i18n/I18nProvider';
import { progressStore } from '../platform/progress/store';
import Applied from './AppliedPage';
import { incidents } from './cases';
import { applied } from './titles';

afterEach(() => {
  cleanup();
  progressStore.clearAll();
});

function open(id: string) {
  return render(<MemoryRouter initialEntries={['/engineering/cases/' + id]}>
    <I18nProvider lang="en"><Routes>
      <Route path="/engineering/cases/:id" element={<Applied kind="case" />} />
    </Routes></I18nProvider>
  </MemoryRouter>);
}

describe('workplace case guidance', () => {
  it('includes a difficulty, distinct terms and progressive hints for each case', () => {
    for (const c of applied.filter(a => a.kind === 'case')) {
      const incident = incidents[c.id]!;
      expect(c.level, c.id).toMatch(/^(beginner|intermediate|advanced)$/);
      expect(incident.terms.length, c.id).toBeGreaterThanOrEqual(3);
      expect(new Set(incident.terms.map(([name]) => name)).size).toBe(incident.terms.length);
      expect(new Set(incident.hints).size).toBe(2);
    }
  });

  it('allows help before a decision without bypassing evidence collection', () => {
    open('llm-evaluation');
    expect(screen.getByText('Intermediate')).toBeVisible();
    fireEvent.click(screen.getByText(/Case glossary/));
    for (const term of ['Denominator', 'Manifest', 'Deferral']) expect(screen.getByText(term)).toBeVisible();
    const [first, second] = incidents['llm-evaluation']!.hints;
    fireEvent.click(screen.getByText('Show a hint'));
    expect(screen.getByText(first, { exact: false })).toBeVisible();
    expect(screen.queryByText(second, { exact: false })).toBeNull();
    fireEvent.click(screen.getByText('Show next hint'));
    expect(screen.getByText(second, { exact: false })).toBeVisible();
    expect(screen.getByText('0 of 3 sources inspected')).toBeVisible();
    expect(screen.getByText('Submit incident decision')).toBeDisabled();
  });

  it('distinguishes cause and response, then awards the case only when both are right', async () => {
    open('agent-reliability');
    for (const name of ['Service log','Metrics','Record inspection']) fireEvent.click(screen.getByText(name));
    await screen.findByText('3 of 3 sources inspected');
    const submit = screen.getByText('Submit incident decision');
    const c = incidents['agent-reliability']!;
    function select(cause: number, action: number) {
      fireEvent.click(screen.getByLabelText(c.suspects[cause]![0]));
      fireEvent.click(screen.getByLabelText(c.responses[action]![0]));
      fireEvent.click(submit);
    }
    select(0, c.safe);
    expect(screen.getByText('Cause · Incorrect')).toBeVisible();
    expect(screen.getByText('Response · Correct')).toBeVisible();
    expect(screen.queryByText('Post-incident review')).toBeNull();
    select(c.cause, 0);
    expect(screen.getByText('Cause · Correct')).toBeVisible();
    expect(screen.getByText('Response · Incorrect')).toBeVisible();
    expect(screen.queryByText('Post-incident review')).toBeNull();
    select(c.cause, c.safe);
    expect(screen.getByText('Post-incident review')).toBeVisible();
    expect(screen.queryByText('Response · Incorrect')).toBeNull();
  });
});
