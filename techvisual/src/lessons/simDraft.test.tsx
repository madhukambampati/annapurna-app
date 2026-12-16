import type { ComponentType } from 'react';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { PanelProps } from '../lesson-kit/StandardLesson';
import { LessonDraftScope } from '../lib/DraftGroup';
import { discardDraft, lessonDraft, writeDraftField, type DraftArea } from '../lib/lessonDrafts';
import { BreakIt as Agent } from './ai-agent-loop/BreakIt';
import { Experiment as AgentExperiment } from './ai-agent-loop/Experiment';
import { BreakIt as Api } from './api-testing/BreakIt';
import { Experiment as ApiExperiment } from './api-testing/Experiment';
import { RequestBuilder } from './api-testing/RequestBuilder';
import { GuidedRollout } from './canary-releases/GuidedRollout';
import { BreakIt as Account } from './classes-and-objects/BreakIt';
import { Experiment as Objects } from './classes-and-objects/Experiment';
import { BreakIt as Docker } from './docker-image-vs-container/BreakIt';
import { Experiment as DockerExperiment } from './docker-image-vs-container/Experiment';
import { SoloPullRequest } from './git-pull-requests/SoloPullRequest';
import { BreakIt as Hashing } from './hashing/BreakIt';
import { Experiment as HashingExperiment } from './hashing/Experiment';
import { BreakIt as Llm } from './how-llms-work/BreakIt';
import { Experiment as LlmExperiment } from './how-llms-work/Experiment';
import { BreakIt as Cluster } from './kubernetes-node-failure/BreakIt';
import { Experiment as ClusterExperiment } from './kubernetes-node-failure/Experiment';
import { BreakIt as List } from './linked-list/BreakIt';
import { Experiment as ListExperiment } from './linked-list/Experiment';
import { BreakIt as Servers } from './load-balancing/BreakIt';
import { Experiment as ServersExperiment } from './load-balancing/Experiment';
import { BreakIt as Website } from './open-a-website/BreakIt';
import { Experiment as WebsiteExperiment } from './open-a-website/Experiment';
import { BreakIt as Rag } from './rag/BreakIt';
import { Experiment as RagExperiment } from './rag/Experiment';
import { BreakIt as Factorial } from './stack-and-queue/BreakIt';
import { Experiment as Queue } from './stack-and-queue/Experiment';

const id = 'test-sim';
const open = (Panel: ComponentType<PanelProps>, area: DraftArea = 'breakIt') => {
  cleanup();
  const onInteract = vi.fn();
  const view = render(<MemoryRouter>
    <LessonDraftScope lessonId={id} area={area}>
      <Panel text={(key, args) => key + (args ? JSON.stringify(args) : '')} onInteract={onInteract} />
    </LessonDraftScope>
  </MemoryRouter>);
  expect(onInteract).not.toHaveBeenCalled();
  return view.container;
};

afterEach(() => {
  cleanup();
  discardDraft(id);
});

const click = (testId: string) => fireEvent.click(screen.getByTestId(testId));

describe('simulation drafts', () => {
  const examples: [string, ComponentType<PanelProps>, string[], DraftArea?][] = [
    ['agent', Agent, ['agent-weather', 'agent-run']],
    ['API faults', Api, ['fault-totalBug', 'break-run']],
    ['account', Account, ['oop-action-deposit', 'oop-action-withdrawNegative']],
    ['objects', Objects, ['oop-ref', 'oop-deposit'], 'experiment'],
    ['Docker', Docker, ['write-web-1', 'crash-web-1']],
    ['hashing', Hashing, ['hash-insert', 'hash-mutate']],
    ['language model', Llm, ['llm-send', 'llm-ask']],
    ['cluster', Cluster, ['replicas-up', 'break-next', 'crash-container']],
    ['list', List, ['ll-insert-wrong', 'll-traverse']],
    ['load balancer', Servers, ['break-crash-s1', 'break-next']],
    ['website', Website, ['fault-serverDown', 'break-load']],
    ['RAG', Rag, ['rag-update', 'rag-ask']],
    ['call stack', Factorial, ['cs-base', 'cs-call']],
    ['queue', Queue, ['sq-add', 'sq-add', 'sq-remove'], 'experiment'],
  ];

  it.each(examples)('restores %s and its history without awarding credit on mount', (_, Panel, actions, area) => {
    const view = open(Panel, area);
    const initial = view.textContent;
    actions.forEach(click);
    const changed = view.textContent;
    expect(changed).not.toBe(initial);
    expect(open(Panel, area).textContent).toEqual(changed);
  });

  const sliders: [string, ComponentType<PanelProps>, number][] = [
    ['agent-max-steps', AgentExperiment, 3],
    ['exp-limit', ApiExperiment, 2000],
    ['exp-containers', DockerExperiment, 6],
    ['hash-keys', HashingExperiment, 5],
    ['llm-temperature', LlmExperiment, 0],
    ['exp-replicas', ClusterExperiment, 10],
    ['ll-n', ListExperiment, 340],
    ['exp-traffic', ServersExperiment, 120],
    ['exp-rtt', WebsiteExperiment, 300],
    ['rag-k', RagExperiment, 2],
  ];

  it.each(sliders)('restores the %s experiment control', (testId, Panel, value) => {
    open(Panel, 'experiment');
    fireEvent.change(screen.getByTestId(testId), { target: { value } });
    open(Panel, 'experiment');
    expect(screen.getByTestId(testId)).toHaveValue(String(value));
  });

  it('restores a canary observation with promotion still blocked', () => {
    open(GuidedRollout, 'practice');
    fireEvent.click(screen.getByText('Route 5% to candidate'));
    fireEvent.click(screen.getByText('Collect observation window'));
    open(GuidedRollout, 'practice');
    expect(screen.getByTestId('rollout-status')).toHaveTextContent('promotion blocked');
    expect(screen.getByText('Advance to next stage')).toBeDisabled();
  });

  it('saves resets and rejects bad queue lengths and unknown table sizes', () => {
    open(Queue, 'experiment');
    click('sq-add');
    click('sq-reset');
    open(Queue, 'experiment');
    expect(screen.getByTestId('sq-stack')).toHaveAttribute('data-items', '');
    writeDraftField(id, 'experiment', 's', { stack: [1], queue: [], next: 2, stackOut: [], queueOut: [], events: [] });
    open(Queue, 'experiment');
    expect(screen.getByTestId('sq-stack')).toHaveAttribute('data-items', '');
    writeDraftField(id, 'breakIt', 's', { size: 1e10, resize: true, immutable: false, entries: [], events: [] });
    open(Hashing);
    click('hash-insert');
    expect(lessonDraft(id)?.fields['breakIt/s']).toMatchObject({ size: 8 });
  });

  it('retains mock users and response, excluding authorization headers', () => {
    open(RequestBuilder, 'experiment');
    fireEvent.change(screen.getByTestId('rb-method'), { target: { value: 'POST' } });
    fireEvent.change(screen.getByTestId('rb-path'), { target: { value: '/users' } });
    click('rb-send');
    expect(JSON.stringify(lessonDraft(id))).not.toContain('test-token');
    open(RequestBuilder, 'experiment');
    expect(screen.getByTestId('rb-response')).toHaveAttribute('data-status', '201');
    click('rb-send');
    expect(screen.getByTestId('rb-response')).toHaveAttribute('data-status', '409');
    click('rb-reset');
    open(RequestBuilder, 'experiment');
    expect(screen.queryByTestId('rb-response')).toBeNull();
  });

  it('resumes a pull request awaiting approval and can reset it', () => {
    open(SoloPullRequest, 'practice');
    fireEvent.change(screen.getByRole('textbox'), { target: { value: 'ready' } });
    fireEvent.click(screen.getByText('solo.push'));
    open(SoloPullRequest, 'practice');
    expect(screen.getByText('solo.request')).toBeEnabled();
    fireEvent.click(screen.getByText('solo.reset'));
    open(SoloPullRequest, 'practice');
    expect(screen.getByRole('textbox')).toHaveValue('redy');
  });
});
