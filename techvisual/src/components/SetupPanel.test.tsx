import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, it } from 'vitest';
import ciPipelines from '../../content/ci-pipelines/en.json';
import variables from '../../content/variables-types-memory/en.json';
import type { LessonContent } from '../content/schema';
import { I18nProvider } from '../i18n/I18nProvider';
import { SetupPanel, type SetupTarget } from './SetupPanel';

afterEach(cleanup);

function show(target: SetupTarget) {
  render(
    <MemoryRouter initialEntries={['/practice']}>
      <I18nProvider lang="en">
        <SetupPanel {...target} />
      </I18nProvider>
    </MemoryRouter>,
  );
  const summary = screen.getByText('Try it here or set up locally');
  expect(screen.queryByText('On your computer · optional')).not.toBeInTheDocument();
  fireEvent.click(summary);
  expect(screen.getByText('You can finish without installing anything.')).toBeVisible();
  return screen.getByRole('link', { name: 'Practise in this browser' });
}

describe('optional local practice', () => {
  it('opens the lesson experiment first and adapts local instructions to the selected system', async () => {
    const browser = show({ kind: 'lesson', id: 'variables-types-memory', content: variables as LessonContent });
    expect(browser).toHaveAttribute('href', '/practice#experiment');
    expect(await screen.findByText('python3 demo.py')).toBeVisible();
    fireEvent.change(screen.getByLabelText('Show commands for'), { target: { value: 'windows' } });
    expect(screen.getByText('py demo.py')).toBeVisible();
    expect(screen.queryByText('CI setup · optional')).not.toBeInTheDocument();
  });

  it('links to the project activity without requiring any terminal commands', async () => {
    const browser = show({ kind: 'project', id: 'ticket-priority' });
    expect(browser).toHaveAttribute('href', '/labs/structure-workbench');
    expect(await screen.findByText('python3 ticket-priority.py')).toBeVisible();
    expect(screen.getByRole('link', { name: 'Review project steps' })).toHaveAttribute('href', '/practice#steps-heading');
  });

  it('keeps hosted CI optional and offers a simulation before the workflow instructions', async () => {
    const browser = show({ kind: 'lesson', id: 'ci-pipelines', content: ciPipelines as LessonContent });
    expect(browser).toHaveAttribute('href', '/practice#experiment');
    const summary = await screen.findByText('CI setup · optional');
    expect(screen.getByText(/save that workflow/)).not.toBeVisible();
    fireEvent.click(summary);
    expect(screen.getByRole('link', { name: /Practise CI/ })).toHaveAttribute('href', '/labs/jenkins');
    expect(screen.getByText(/save that workflow/)).toBeVisible();
    expect(screen.getByText(/Skip this step if it would cost money/)).toBeVisible();
    expect(screen.getByRole('link', { name: 'GitHub Actions quickstart' })).toHaveAttribute('rel', 'noopener noreferrer');
  });

  it('explains where the checkout starter belongs and how to check both specs', async () => {
    show({ kind: 'project', id: 'checkout-browser-automation' });
    fireEvent.click(await screen.findByText('CI setup · optional'));
    expect(screen.getByRole('checkbox', { name: /Save checkout-ci.yml/ })).not.toBeChecked();
    expect(screen.getByText(/Save checkout-ci.yml/)).toHaveTextContent('.github/workflows/checkout-ci.yml');
    expect(screen.getByText(/Change the final command/)).toHaveTextContent('checkout-browser.spec.js checkout-readiness.spec.js --trace retain-on-failure');
  });

  it('offers the correct Docker installation guide without adding cluster tools', async () => {
    show({ kind: 'project', id: 'cicd-container-pipeline' });
    const system = await screen.findByLabelText('Show commands for');
    expect(system).toHaveValue('');
    fireEvent.change(system, { target: { value: 'Windows' } });
    expect(screen.getByRole('link', { name: /Docker Desktop for Windows/ })).toHaveAttribute('href', 'https://docs.docker.com/desktop/setup/install/windows-install/');
    expect(screen.getByText('docker context ls')).toBeVisible();
    expect(screen.getByText('docker version')).toBeVisible();
    expect(screen.queryByText(/kubectl/)).not.toBeInTheDocument();
  });

  it('switches kind and kubectl instructions without mixing operating systems', async () => {
    show({ kind: 'project', id: 'kubernetes-app-deploy' });
    const system = await screen.findByLabelText('Show commands for');
    fireEvent.change(system, { target: { value: 'macOS' } });
    expect(screen.getByText('brew install kind')).toBeVisible();
    expect(screen.getByText('brew install kubectl')).toBeVisible();
    fireEvent.change(system, { target: { value: 'Linux' } });
    expect(screen.queryByText(/brew install/)).not.toBeInTheDocument();
    expect(screen.getByText('uname -m')).toBeVisible();
    expect(screen.getByRole('link', { name: /Install and verify kubectl on Linux/ })).toHaveAttribute('href', 'https://kubernetes.io/docs/tasks/tools/install-kubectl-linux/');
    expect(screen.getByText('kind version kubectl version --client')).toBeVisible();
  });
});
