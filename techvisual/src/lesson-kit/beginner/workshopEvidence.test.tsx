import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { MemoryRouter } from 'react-router-dom';
import { I18nProvider } from '../../i18n/I18nProvider';
import { progressStore } from '../../platform/progress/store';
import { ACTIVITIES, CODE_GUIDES } from './activities';
import { Workshop } from './Workshop';

afterEach(() => {
  cleanup();
  progressStore.clearAll();
});

const button = (label: string) => screen.getByText(label, { selector: 'button' });
const click = (label: string) => fireEvent.click(button(label));

function start(id: string) {
  const code = CODE_GUIDES[id];
  const guide = (code ?? ACTIVITIES[id])!;
  render(<MemoryRouter><I18nProvider lang="en">
    <Workshop lessonId={id} guide={guide} meaning={guide.see} onProgress={() => {}} />
  </I18nProvider></MemoryRouter>);
  click(code ? 'Run next line' : 'I’ve looked at the starting setup');
  click('Continue to Predict');
  click(guide.predict.options[guide.predict.correct]!);
}

describe('workshop evidence must match the current run', () => {
  it('a revised prediction needs a correct response before continuing', () => {
    const id = 'api-testing';
    start(id);
    expect(button('Continue to Interact')).toBeEnabled();
    const options = screen.getByRole('group', { name: ACTIVITIES[id]!.predict.question }).querySelectorAll('button');
    fireEvent.click(options[0]!);
    expect(screen.getByTestId('workshop-answer')).toHaveTextContent('Not quite');
    expect(button('Continue to Interact')).toBeDisabled();
    fireEvent.click(options[2]!);
    expect(button('Continue to Interact')).toBeEnabled();
  });

  it.each([
    ['api-testing', 1, '422', '201'],
    ['docker-image-vs-container', 0, '1 running copy', '2 running copies'],
    ['rag', 1, 'travel passage', '24 days'],
    ['kubernetes-node-failure', 1, '4 of 6', '3 of 3'],
    ['open-a-website', 1, 'Page received', 'Page received'],
  ] as const)('%s verifies the requested repair after changing setup', (id, wrong, failed, repaired) => {
    const activity = ACTIVITIES[id]!;
    const play = () => {
      for (let i = 1; i < activity.positions; i++) click(activity.run);
    };
    start(id);
    click('Continue to Interact');
    play();
    click('Continue to Understand');
    click('Continue to Practise');
    click(activity.choices[1]!);
    play();
    click('Continue to Break');
    click(activity.faultLabel);
    click('Continue to Fix');
    click(activity.fixLabel);
    click(activity.choices[wrong]!);
    play();
    expect(screen.getByTestId('workshop-result')).toHaveTextContent(failed);
    if (id === 'rag') expect(screen.getByTestId('workshop-result')).not.toHaveTextContent('cites the new policy');
    expect(button('Continue to Validate')).toBeDisabled();
    click(activity.choices[1 - wrong]!);
    play();
    expect(screen.getByTestId('workshop-result')).toHaveTextContent(repaired);
    expect(button('Continue to Validate')).toBeEnabled();
    click(activity.choices[wrong]!);
    expect(button('Continue to Validate')).toBeDisabled();
    click('Reset scene');
    expect(button('Continue to Validate')).toBeDisabled();
  });

  it.each([
    ['variables-types-memory', 'tickets = 4\ntickets = tickets + 1\nprint(tickets)', '3'],
    ['control-flow-functions', 'total = 0\nfor trip in range(4):\n    total = total + 2\nprint(total)', '6'],
  ] as const)('%s rejects literal output during practice and repair, accepts a correct trace', (id, practice, fixed) => {
    const guide = CODE_GUIDES[id]!;
    const edit = (value: string) => fireEvent.change(screen.getByLabelText('Edit Python code'), { target: { value } });
    const run = () => click('Run to the end');
    start(id);
    click('Continue to Interact');
    run();
    click('Continue to Understand');
    click('Continue to Practise');
    edit(`print(${guide.target})`);
    run();
    expect(button('Continue to Break')).toBeDisabled();
    edit(practice);
    run();
    click('Continue to Break');
    click('Load broken code');
    run();
    click('Continue to Fix');
    edit(`print(${fixed})`);
    run();
    expect(button('Continue to Validate')).toBeDisabled();
    edit(guide.starter);
    run();
    expect(button('Continue to Validate')).toBeEnabled();
    edit('print(0)');
    expect(button('Continue to Validate')).toBeDisabled();
  });
});
