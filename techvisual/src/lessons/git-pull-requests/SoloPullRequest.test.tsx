import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import lesson from '../../../content/git-pull-requests/en.json';
import { toolGuides } from '../../data/setup/tools';
import { makeText } from '../../lesson-kit/text';
import { SoloPullRequest } from './SoloPullRequest';

function openProposal() {
  render(<MemoryRouter><SoloPullRequest text={makeText(lesson.strings)} /></MemoryRouter>);
  const file = screen.getByRole('textbox', { name: 'Edit the word in note.txt' });
  return {
    file,
    edit: (value: string) => fireEvent.change(file, { target: { value } }),
    push: screen.getByRole('button', { name: 'Push update' }),
    review: screen.getByRole('button', { name: 'Request review' }),
    merge: screen.getByRole('button', { name: 'Squash and merge' }),
    status: screen.getByRole('status'),
  };
}

describe('solo pull request', () => {
  it('separates editing, a passing check, independent approval and the squash commit', () => {
    const { file, edit, push, review, merge, status } = openProposal();
    expect(status).toHaveTextContent('Merge blocked');
    expect(push).toBeDisabled();
    expect(review).toBeDisabled();
    expect(merge).toBeDisabled();
    edit('ready');
    expect(screen.getByText('Failed')).toBeVisible();
    expect(review).toBeDisabled();
    fireEvent.click(push);
    expect(screen.getByText('Passed')).toBeVisible();
    expect(screen.getByText('draft')).toBeVisible();
    expect(merge).toBeDisabled();
    fireEvent.click(review);
    expect(status).toHaveTextContent('simulated teammate approved');
    fireEvent.click(merge);
    expect(status).toHaveTextContent('2 commits on review produced one new commit on main');
    expect(screen.queryByText('draft')).toBeNull();
    expect(file).toBeDisabled();
    expect(merge).toBeDisabled();
    expect(screen.getByRole('link')).toHaveAttribute('href', '/#assignment');
    fireEvent.click(screen.getByRole('button', { name: 'Reset simulation' }));
    expect(file).toHaveValue('redy');
    expect(status).toHaveTextContent('Merge blocked');
    expect(screen.queryByRole('link')).toBeNull();
  });

  it('rejects empty edits and requires a fresh review after another push', () => {
    const { edit, push, review, merge, status } = openProposal();
    edit('  ');
    expect(push).toBeDisabled();
    edit('ready');
    fireEvent.click(push);
    fireEvent.click(review);
    expect(merge).toBeEnabled();
    edit('Ready');
    expect(merge).toBeDisabled();
    fireEvent.click(push);
    expect(screen.getByText('Failed')).toBeVisible();
    expect(review).toBeDisabled();
    edit('ready');
    fireEvent.click(push);
    expect(merge).toBeDisabled();
    fireEvent.click(review);
    fireEvent.click(merge);
    expect(status).toHaveTextContent('4 commits on review produced one new commit on main');
  });

  it('preserves the two checklist slots and keeps hosted CI optional', () => {
    expect(lesson.assignment.doneWhen).toHaveLength(2);
    expect(lesson.assignment.steps.join(' ')).toContain(lesson.strings['solo.title']);
    expect(JSON.stringify(lesson.assignment)).not.toMatch(/second account|approve your own|github/i);
    const local = toolGuides['git-pull-requests']!.steps.join('\n');
    expect(local.match(/test "\$\(cat note.txt\)" = ready/g)).toHaveLength(2);
    expect(local).toContain('git merge --squash review');
    expect(local).not.toMatch(/git push|git remote|gh pr/);
    const workflow = lesson.config.examples.find(example => example.language === 'yaml')!;
    expect(workflow.code).toContain('on: [pull_request]');
    expect(workflow.code).toContain('test "$(cat note.txt)" = ready');
    expect(workflow.explanation).toContain('does not allow authors to approve');
  });
});
