import { expect, test, type Locator, type Page } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { LESSONS, lessonPath } from '../src/lessons/registry';
import { hasWorkshop } from '../src/lesson-kit/beginner/pilots';
import { LESSON_PREVIEWS } from '../src/lesson-kit/beginner/lessonPredictions';
import { challengePair, predictOutcome } from '../src/lesson-kit/beginner/modelChallenge';
import { makeText } from '../src/lesson-kit/text';
import { initialInputs, type Inputs, type PanelModel } from '../src/lesson-kit/model';
import type { LessonContent } from '../src/content/schema';
import { reviewModel } from '../src/lessons/web-vulnerabilities/review';
import { MODEL_LESSONS } from './model-lessons';

async function configure(work: Locator, model: PanelModel, inputs: Inputs) {
  for (const c of model.controls) {
    const id = model.testId + '-' + c.id;
    const value = inputs[c.id]!;
    if (c.kind === 'choice') await work.getByTestId(id + '-' + value).check();
    else if (c.kind === 'toggle') await work.getByTestId(id).setChecked(Boolean(value));
    else {
      const slider = work.getByTestId(id);
      if (Number(await slider.inputValue()) === value) continue;
      if (value === c.max || value === c.min) await slider.press(value === c.max ? 'End' : 'Home');
      else await slider.evaluate((el, n) => {
        Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!.call(el, String(n));
        el.dispatchEvent(new Event('input', { bubbles: true }));
        el.dispatchEvent(new Event('change', { bubbles: true }));
      }, value);
    }
  }
}

async function customActions(work: Locator, id: string, stage: 'interact' | 'break' | 'fix') {
  const actions: Record<string, [string[], string[], string[]]> = {
    hashing: [['hash-size:End'], ['hash-insert', 'hash-mutate'], ['hash-immutable', 'hash-insert', 'hash-mutate']],
    'ai-agent-loop': [['agent-max-steps:End', 'agent-max-steps:Home'], ['agent-weather', 'agent-run'], ['agent-weather', 'agent-run']],
    'linked-list': [['ll-tail'], ['ll-insert-wrong'], ['ll-reset', 'll-insert-right']],
    'classes-and-objects': [['oop-new'], ['oop-action-setDirectly'], ['oop-account-reset', 'oop-encapsulation', 'oop-action-setDirectly']],
    'stack-and-queue': [['sq-add'], ['cs-base', 'cs-call'], ['cs-base', 'cs-call']],
    'how-llms-work': [['llm-again'], [], ['llm-summarise', 'llm-ask']],
    'load-balancing': [['exp-slow'], ['break-crash-s1', 'break-next'], ['break-restart-s1', 'break-next', 'break-next']],
  };
  if (id === 'how-llms-work' && stage === 'break') {
    const button = work.getByTestId('llm-send');
    while (await button.isEnabled()) await button.click();
    await work.getByTestId('llm-ask').click();
  }
  for (const action of actions[id]![{ interact: 0, break: 1, fix: 2 }[stage]]!) {
    const [testId, key] = action.split(':');
    const control = work.getByTestId(testId!);
    if (key) await control.press(key); else await control.click();
  }
}

for (const lesson of LESSONS.filter(entry => !hasWorkshop(entry.id))) {
  test('guided catalogue completion · ' + lesson.id, async ({ page }) => {
    const content: LessonContent = JSON.parse(readFileSync('content/' + lesson.id + '/en.json', 'utf8'));
    const model = MODEL_LESSONS.find(entry => entry.id === lesson.id);
    const panels = lesson.id === 'web-vulnerabilities' ? [reviewModel, reviewModel] : model?.panels;
    const warmUp = LESSON_PREVIEWS[lesson.id]?.question;
    const singles = content.quiz.filter(q => q.correct.length === 1);
    await page.goto(lessonPath(lesson));
    await page.getByRole('link', { name: 'Start guided workshop' }).click();
    const work = page.getByRole('region', { name: 'Guided workshop', exact: true });
    const next = (stage: string) => work.getByRole('button', { name: 'Continue to ' + stage });
    const choices = work.locator('.workshop-check button');
    await expect(next('Predict')).toBeDisabled();
    const frame = work.getByTestId('ctrl-next');
    while (await frame.isEnabled()) await frame.click();
    await next('Predict').click();
    const correct = warmUp?.correct ?? (panels ? predictOutcome(panels[0]!, makeText(content.strings)).correct : singles[0]!.correct[0]!);
    await choices.nth(correct === 0 ? 1 : 0).click();
    await expect(next('Interact')).toBeDisabled();
    await choices.nth(correct).click();
    await next('Interact').click();
    if (panels) {
      const m = panels[0]!;
      const pair = challengePair(m);
      await configure(work, m, m.evaluate(initialInputs(m)).statusKey === pair.other.result.statusKey ? pair.first.inputs : pair.other.inputs);
    } else await customActions(work, lesson.id, 'interact');
    await next('Understand').click();
    await next('Practise').click();
    const verify = work.getByRole('button', { name: 'Verify this outcome' });
    if (panels) {
      await expect(verify).toBeDisabled();
      await configure(work, panels[0]!, challengePair(panels[0]!).other.inputs);
      await verify.click();
    } else await choices.nth(lesson.id.length % content.troubleshooting.length).click();
    await next('Break').click();
    await expect(verify).toBeDisabled();
    if (panels) await configure(work, panels[1]!, challengePair(panels[1]!).other.inputs);
    else await customActions(work, lesson.id, 'break');
    await verify.click();
    await next('Fix').click();
    await expect(verify).toBeDisabled();
    if (panels) await configure(work, panels[1]!, challengePair(panels[1]!).first.inputs);
    else await customActions(work, lesson.id, 'fix');
    await verify.click();
    await next('Validate').click();
    await choices.nth((lesson.id.length + 1) % content.troubleshooting.length).click();
    await work.getByRole('link', { name: 'Take the lesson quiz' }).click();
    await expect(page.locator('#quiz')).toBeVisible();
  });
}

test('Terraform can resume a saved plan after a refresh', async ({ page }) => {
  async function command(page: Page, line: string) {
    const input = page.getByTestId('terminal-input');
    await input.fill(line);
    await input.press('Enter');
  }
  await page.goto('/labs/terraform');
  for (const line of ['terraform init', 'set bucket.block_public true', 'terraform plan -out tf.plan']) await command(page, line);
  await page.reload();
  await command(page, 'terraform apply tf.plan');
  await expect(page.getByTestId('terminal-output')).toContainText('Apply complete!');
  await expect(page.getByTestId('tf-cloud')).toContainText('blocked');
});

test('assignment controls are independent of the full lesson experiment', async ({ page }) => {
  await page.goto(lessonPath(LESSONS.find(l => l.id === 'terraform-plan-apply')!));
  const original = page.locator('#experiment');
  const bench = page.locator('#assignment');
  await expect(original.getByTestId('tf-exp-type-t3.small')).toBeChecked();
  await bench.getByText('Try a browser rehearsal first', { exact: true }).click();
  await bench.getByTestId('tf-exp-type-t3.medium').check();
  await expect(original.getByTestId('tf-exp-type-t3.small')).toBeChecked();
  await expect(bench.getByTestId('tf-exp-type-t3.medium')).toBeChecked();
  await bench.getByRole('textbox').fill('I compared both instance sizes.');
  await bench.getByText('Try a browser rehearsal first', { exact: true }).click();
  await bench.getByText('Try a browser rehearsal first', { exact: true }).click();
  await expect(bench.getByRole('textbox')).toHaveValue('I compared both instance sizes.');
});
