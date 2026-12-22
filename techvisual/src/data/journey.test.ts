import { labTasks } from '../platform/progress/catalogue';
import { describe, expect, it } from 'vitest';
import { CAREER_PATHS } from './careers';
import { TOPICS } from './topics';
import { findDoc } from './catalog';
import { introductions, topicQuestions } from './firstSteps';
import { journey, studySequence } from './journey';
import { currentPath, resumeTarget } from './nextStudy';
import { findLesson, LESSONS, lessonPath } from '../lessons/registry';
import { findLab } from './labs';
import { roadmapListId } from './guidedRoadmaps';
import { clearLab, completeLabTask, parseProgress, startRoadmap, emptyProgress, exportProgress, finishedStudy, importProgress, markSection, passWorkshop, SECTION_IDS, setCareerPath } from '../platform/progress/model';

const now = new Date('2026-12-11T12:00:00Z');

describe('guided study from either entry point', () => {
  it.each(CAREER_PATHS)('offers a decision, prerequisite chain and consistent time on $id', path => {
    const intro = introductions[path.id]!;
    expect(intro.choices[intro.answer]).toBeTruthy();
    expect(intro.why).toBeTruthy();
    const plan = journey(path.id, emptyProgress());
    expect(plan.current).toBe(plan.steps[0]);
    expect(plan.percent).toBe(0);
    expect(plan.minutes).toBe(plan.steps.reduce((sum, step) => sum + step.minutes, 0));
    const seen = new Set<string>();
    for (const step of plan.steps) {
      expect(step.minutes).toBeGreaterThan(0);
      expect(new Set(step.resources).size).toBe(step.resources.length);
      for (const key of step.resources) {
        expect(findDoc(key)?.url).toBeTruthy();
        const [kind, id] = key.split(':');
        const item = kind === 'lesson' ? findLesson(id!) : kind === 'lab' ? findLab(id) : undefined;
        for (const prior of item?.prerequisites ?? []) expect(seen.has('lesson:' + prior)).toBe(true);
        seen.add(key);
      }
    }
  });

  it.each([
    ['devops', 'delivery', ['lesson:open-a-website', 'lesson:ip-subnets', 'lesson:docker-volumes-networking', 'lab:docker']],
    ['platform', 'workload', ['lesson:open-a-website', 'lesson:ip-subnets', 'lesson:docker-volumes-networking', 'lab:docker']],
    ['devops', 'operate', ['lesson:probes-requests-limits', 'lesson:rolling-updates', 'lab:kubernetes-cluster']],
    ['platform', 'workload', ['lesson:probes-requests-limits', 'lab:kubernetes-cluster']],
    ['qa-automation', 'api-ui', ['lesson:playwright-page-objects', 'lesson:flaky-tests', 'project:checkout-browser-automation']],
    ['agentic-ai', 'tool', ['lesson:api-auth', 'lab:api-roles', 'lab:rest-orders']],
    ['backend', 'http', ['lesson:api-auth', 'lab:api-roles', 'lab:rest-orders']],
    ['fullstack', 'persist', ['lesson:api-auth', 'lab:api-roles', 'lab:rest-orders']],
    ['backend', 'sql', ['lesson:sql-tables-joins', 'lesson:sql-indexes-query-plans', 'lab:database']],
    ['data-engineer', 'sql', ['lesson:sql-tables-joins', 'lesson:sql-indexes-query-plans', 'lab:database']],
    ['database-engineer', 'schema', ['lesson:sql-tables-joins', 'lesson:sql-indexes-query-plans', 'lab:database']],
    ['data-engineer', 'operations', ['lesson:kafka-consumer-groups', 'lesson:kafka-consumer-lag', 'lab:kafka']],
    ['inference-engineering', 'memory', ['lesson:attention-transformers', 'lab:inference-serving']],
    ['sre', 'incident', ['lesson:rolling-updates', 'lab:incident-response', 'lab:blameless-review']],
  ] as const)('orders concepts before practice in %s / %s', (path, milestone, expected) => {
    const step = journey(path, emptyProgress()).steps.find(s => s.id === milestone)!;
    expect(step.resources.filter(key => expected.some(item => item === key))).toEqual(expected);
  });

  it('keeps RAG focused on retrieval and the test pyramid with test design', () => {
    const ai = journey('ai-engineer', emptyProgress()).steps;
    expect(ai.find(s => s.id === 'retrieval')!.resources).toEqual([
      'lesson:tokenization-embeddings', 'lesson:rag', 'project:rag-assistant',
    ]);
    expect(ai.find(s => s.id === 'llm-api')!.resources.slice(0, 3)).toEqual([
      'lesson:how-llms-work', 'lesson:structured-output', 'lab:prompt-contract',
    ]);
  });

  it('retains an explicit review and recognises saved credit in every placement', () => {
    const p = startRoadmap(emptyProgress(), 'network-engineer');
    const tasks = labTasks('networking')!;
    const completed = tasks.reduce((state, task) => completeLabTask(state, 'networking', task, tasks, now), p);
    const restored = importProgress(exportProgress(completed, now), now);
    if (!restored.ok) throw Error('Restore failed');
    const steps = journey('network-engineer', restored.progress).steps;
    expect(steps.filter(s => s.resources.includes('lab:networking'))).toHaveLength(5);
    expect(steps.every(s => s.fraction > 0 && !s.done)).toBe(true);
  });

  it('keeps the first ML exercise focused on training and reserves deployment for later', () => {
    const ai = journey('ai-engineer', emptyProgress()).steps;
    expect(ai[1]!.resources).toEqual(['lesson:ml-training-overfitting', 'lab:ml-training']);
    expect(ai.at(-1)!.resources).toContain('lesson:mlops-model-drift');
    expect(journey('security', emptyProgress()).steps[0]!.resources).not.toContain('lesson:ci-pipelines');
  });

  it.each([
    ['ai-engineer', 'llm-api', 'structured-output', 'prompt-contract'],
    ['ai-engineer', 'llm-api', 'test-design-techniques', 'test-pyramid'],
    ['data-engineer', 'operations', 'kafka-consumer-lag', 'kafka'],
    ['security', 'access', 'authn-vs-authz', 'role-review'],
    ['security', 'controls', 'web-vulnerabilities', 'web-security'],
    ['frontend', 'states', 'components-and-state', 'detail-route'],
    ['devops', 'delivery', 'docker-volumes-networking', 'docker'],
  ] as const)('keeps %s practice next to its lesson in %s, including after restore', (path, milestone, concept, lab) => {
    const p = startRoadmap(emptyProgress(), path);
    const step = journey(path, p).steps.find(s => s.id === milestone)!;
    const i = step.resources.indexOf(`lesson:${concept}`);
    expect(i).toBeGreaterThanOrEqual(0);
    expect(step.resources[i + 1]).toBe(`lab:${lab}`);
    p.lessons[concept] = { sections: [...SECTION_IDS] };
    const restored = importProgress(exportProgress(p, now), now);
    if (!restored.ok) throw Error('Restore failed');
    expect(currentPath(restored.progress, `lesson:${concept}`)?.next?.key).toBe(`lab:${lab}`);
  });

  it.each(['frontend', 'fullstack', 'mobile'])('teaches variables and functions before components on %s', id => {
    const order = journey(id, emptyProgress()).steps.flatMap(s => s.resources);
    const variables = order.indexOf('lesson:variables-types-memory');
    const functions = order.indexOf('lesson:control-flow-functions');
    expect(variables).toBeGreaterThanOrEqual(0);
    expect(variables).toBeLessThan(functions);
    expect(functions).toBeLessThan(order.indexOf('lesson:components-and-state'));
  });

  it('covers every published lesson and resumes a topic in prerequisite order', () => {
    const covered = new Set<string>();
    for (const topic of TOPICS) {
      const sequence = studySequence(topic.id);
      expect(topicQuestions[topic.id]).toBeTruthy();
      expect(resumeTarget({ ...emptyProgress(), studyTopic: topic.id })?.url).toBe(lessonPath(sequence[0]!));
      const seen = new Set<string>();
      for (const lesson of sequence) {
        expect(seen.has(lesson.id)).toBe(false);
        for (const id of lesson.prerequisites) expect(seen.has(id)).toBe(true);
        seen.add(lesson.id);
        if (lesson.topic === topic.id) covered.add(lesson.id);
      }
    }
    expect(covered).toEqual(new Set(LESSONS.map(l => l.id)));
  });

  it('keeps partial credit, quiz and workshop separate across backups, then selects the next lesson', () => {
    const id = 'variables-types-memory';
    const p = setCareerPath({ ...emptyProgress(), studyTopic: 'docker' }, 'ai-engineer');
    expect(p.studyTopic).toBeUndefined();
    expect(currentPath(p)?.next?.key).toBe('lesson:' + id);
    const passed = passWorkshop(p, id, now);
    expect(finishedStudy(passed, id)).toBe(false);
    const restored = importProgress(exportProgress(markSection(passed, id, 'quiz', now), now));
    if (!restored.ok) throw Error('Restore failed');
    const ctx = currentPath(restored.progress)!;
    expect(ctx.plan.done).toBe(0);
    expect(ctx.plan.percent).toBeGreaterThan(0);
    expect(ctx.next?.key).toBe('lesson:control-flow-functions');
    expect(resumeTarget(restored.progress)).toMatchObject({ url: ctx.next?.url, percent: ctx.plan.percent });
    const legacy = SECTION_IDS.reduce((p, s) => markSection(p, id, s, now), p);
    expect(currentPath(legacy)?.next?.key).toBe(ctx.next?.key);
  });

  it('carries the completed manual testing roadmap into automation', () => {
    const p = setCareerPath(emptyProgress(), 'qa-automation');
    expect(currentPath(p)?.next?.key).toBe('path:qa-engineer');
    p.checklists[roadmapListId('qa-engineer')] = journey('qa-engineer', p).steps.map(s => s.id);
    expect(currentPath(p)?.index).toBe(1);
  });
});

describe('earned milestones and follow preferences', () => {
  it('retains an explicit follow while exploring another roadmap and importing a backup', () => {
    const followed = setCareerPath(emptyProgress(), 'devops');
    const studying = startRoadmap(followed, 'etl-testing');
    const restored = importProgress(exportProgress(studying, now));
    if (!restored.ok) throw Error('Restore failed');
    expect(restored.progress.careerPath).toBe('devops');
    expect(currentPath(restored.progress)?.path.id).toBe('etl-testing');
    const unfollowed = setCareerPath(restored.progress, undefined);
    expect(unfollowed.studyPath).toBe('etl-testing');
    expect(startRoadmap(unfollowed, 'devops').careerPath).toBeUndefined();
    expect(setCareerPath(studying, 'cloud').studyPath).toBeUndefined();
    expect(parseProgress({ ...studying, studyPath: 'unpublished' }).studyPath).toBeUndefined();
  });

  it('counts out-of-order work immediately and never stores earned milestones as manual confirmations', () => {
    const p = startRoadmap(emptyProgress(), 'etl-testing');
    const id = 'etl-reconciliation';
    const tasks = labTasks(id)!;
    const afterFirst = completeLabTask(p, id, tasks[0]!, tasks, now);
    const partial = journey('etl-testing', afterFirst);
    expect(partial.percent).toBeGreaterThan(0);
    expect(partial.done).toBe(0);
    expect(currentPath(afterFirst, 'lab:' + id)?.plan.percent).toBe(partial.percent);
    const passed = tasks.reduce((state, task) => completeLabTask(state, id, task, tasks, now), afterFirst);
    for (const key of ['etl-vs-elt', 'data-quality-lineage']) passed.lessons[key] = { sections: [...SECTION_IDS] };
    const complete = journey('etl-testing', passed);
    expect(complete.steps[1]).toMatchObject({ done: true, automatic: true });
    expect(complete.current).toBe(complete.steps[0]);
    expect(complete.percent).toBe(33);
    expect(passed.checklists).toEqual({});
    expect(journey('etl-testing', clearLab(passed, id)).done).toBe(0);
  });

  it('flags the on-page Python practice for confirmation once both lessons are finished', () => {
    const p = emptyProgress();
    for (const key of ['variables-types-memory', 'control-flow-functions']) p.lessons[key] = { sections: [...SECTION_IDS] };
    expect(journey('ai-engineer', p).current).toMatchObject({ id: 'python', confirm: true, done: false });
  });
});
