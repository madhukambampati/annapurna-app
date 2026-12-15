import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, describe, expect, it } from 'vitest';
import { findScenario, SCENARIOS } from '../../data/scenarios';
import { I18nProvider } from '../../i18n/I18nProvider';
import { storage, STORAGE_KEYS } from '../../lib/storage';
import { totalXp } from '../../platform/progress/gamification';
import { emptyProgress, solveScenario } from '../../platform/progress/model';
import { createProgressStore, progressStore } from '../../platform/progress/store';
import { availableCommands, keyEvidence } from '../../platform/scenario/scenario';
import ScenarioPage from './ScenarioPage';

afterEach(() => {
  cleanup();
  progressStore.clearAll();
});

const openIncident = (id: string) => render(
  <MemoryRouter initialEntries={['/troubleshooting/' + id]}>
    <I18nProvider lang="en">
      <Routes><Route path="/troubleshooting/:scenarioId" element={<ScenarioPage />} /></Routes>
    </I18nProvider>
  </MemoryRouter>,
);

const click = (id: string) => fireEvent.click(screen.getByTestId(id));
const command = (value: string) => {
  fireEvent.change(screen.getByTestId('terminal-input'), { target: { value } });
  click('terminal-run');
};

describe('reviewing solved incidents', () => {
  it.each(SCENARIOS)('opens $id with the saved first result, original clues and solution', (scenario) => {
    const { id } = scenario;
    const saved = solveScenario(emptyProgress(), id, 2, 1, new Date('2026-01-01'));
    progressStore.replace(saved);
    openIncident(id);

    expect(screen.getByTestId('scenario-review')).toBeVisible();
    expect(screen.getByRole('link', { name: 'Review debrief' })).toHaveAttribute('href', '#debrief-heading');
    expect(screen.getByRole('button', { name: 'Try again' })).toBeEnabled();
    expect(screen.getByTestId('solve-stats')).toHaveTextContent('First solve · 1 wrong answer · 2 hints used');
    const debrief = screen.getByTestId('debrief');
    expect(debrief).toHaveTextContent(scenario.explanation[0]!);
    expect(debrief).toHaveTextContent(scenario.fix.find((choice) => choice.correct)!.text);
    expect(debrief).toHaveTextContent(scenario.prevention[0]!);
    const outputs = Array.from(debrief.querySelectorAll('pre'), (el) => el.textContent);
    expect(outputs).toEqual(scenario.evidence.filter((e) => e.key).map((e) => e.out.join('\n')));
    for (const testId of ['root-cause-locked', 'terminal', 'evidence-count', 'step-root-cause', 'step-fix', 'step-repair']) {
      expect(screen.queryByTestId(testId)).not.toBeInTheDocument();
    }
    expect(progressStore.get().scenarios).toEqual(saved.scenarios);
    expect(totalXp(progressStore.get())).toBe(totalXp(saved));
  });

  it.each(['dns-nxdomain', 'crashloopbackoff'])('keeps %s gated on retry and never credits a second solve', (id) => {
    const scenario = findScenario(id)!;
    const root = 'root-cause-choice-' + scenario.rootCause.findIndex((choice) => choice.correct);
    const fix = 'fix-choice-' + scenario.fix.findIndex((choice) => choice.correct);
    const solve = () => {
      const commands = availableCommands(scenario);
      for (const index of keyEvidence(scenario)) {
        expect(screen.getByTestId(root)).toBeDisabled();
        command(commands[index]!);
      }
      click(root);
      click(fix);
      if (scenario.repair) {
        click('repair-action-secret');
        expect(screen.queryByTestId('debrief')).not.toBeInTheDocument();
        click('repair-verify');
      }
      expect(screen.getByTestId('debrief')).toBeVisible();
    };

    const first = openIncident(id);
    expect(screen.queryByTestId('scenario-review')).not.toBeInTheDocument();
    expect(screen.queryByTestId('debrief')).not.toBeInTheDocument();
    command('local-only-terminal-marker');
    click('show-hint');
    solve();
    const saved = createProgressStore(storage).get();
    expect(saved.scenarios[id]?.hintsUsed).toBe(1);
    expect(storage.get(STORAGE_KEYS.progress)).not.toContain('local-only-terminal-marker');
    first.unmount();

    progressStore.replace(saved);
    openIncident(id);
    expect(screen.getByTestId('solve-stats')).toHaveTextContent('First solve · No wrong answers · 1 hint used');
    click('restart');
    expect(screen.getByRole('heading', { name: 'The alert' })).toHaveFocus();
    expect(screen.queryByTestId('scenario-review')).not.toBeInTheDocument();
    expect(screen.queryByTestId('debrief')).not.toBeInTheDocument();
    expect(screen.queryByTestId('hints')).not.toBeInTheDocument();
    expect(screen.getByTestId('evidence-count')).toHaveTextContent('Evidence collected: 0');
    expect(screen.getByTestId('terminal-output')).not.toHaveTextContent('local-only-terminal-marker');
    solve();
    expect(screen.getByTestId('solve-stats')).toHaveTextContent('0 hints used');
    expect(createProgressStore(storage).get().scenarios).toEqual(saved.scenarios);
    expect(totalXp(progressStore.get())).toBe(totalXp(saved));

    fireEvent.change(screen.getByTestId('terminal-input'), { target: { value: 'draft' } });
    click('restart');
    expect(screen.getByTestId('terminal-input')).toHaveValue('');
    expect(screen.getByTestId(root)).toBeDisabled();
  });
});
