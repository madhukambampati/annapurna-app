import { expect, test, type Page } from '@playwright/test';
import { initialInputs, type ControlSpec, type InputValue, type PanelModel } from '../src/lesson-kit/model';
import { lessonUrl } from './urls';
import { standardLessonTests } from './lesson-helpers';
import { MODEL_LESSONS } from './model-lessons';

/** A single control change from the initial inputs that changes the panel's status. */
function statusChange(m: PanelModel): { control: ControlSpec; value: InputValue; statusKey: string } | undefined {
  const start = initialInputs(m);
  const before = m.evaluate(start).statusKey;
  for (const c of m.controls) {
    const values: InputValue[] = c.kind === 'toggle' ? [!c.initial] : c.kind === 'choice' ? c.options.map((o) => o.value).filter((v) => v !== c.initial) : [c.max, c.min];
    for (const v of values) {
      const after = m.evaluate({ ...start, [c.id]: v }).statusKey;
      if (after !== before) return { control: c, value: v, statusKey: after };
    }
  }
  return undefined;
}

async function apply(page: Page, m: PanelModel, c: ControlSpec, v: InputValue) {
  const id = `${m.testId}-${c.id}`;
  if (c.kind === 'toggle') await page.getByTestId(id).click();
  else if (c.kind === 'choice') await page.getByTestId(`${id}-${v}`).check();
  else {
    await page.getByTestId(id).focus();
    await page.keyboard.press(v === c.max ? 'End' : 'Home');
  }
}

for (const lesson of MODEL_LESSONS) {
  standardLessonTests({
    id: lesson.id,
    lang: 'en',
    content: lesson.content,
    diagram: lesson.diagram,
    beginner: lesson.beginner,
    interact: async (page) => {
      for (const m of lesson.panels) {
        const ch = statusChange(m);
        if (ch) await apply(page, m, ch.control, ch.value);
      }
    },
  });

  test.describe(`${lesson.id} panels`, () => {
    for (const m of lesson.panels) {
      test(`${m.testId}: changing a control updates the status`, async ({ page }) => {
        await page.goto(lessonUrl(lesson.id));
        const status = page.getByTestId(`${m.testId}-status`);
        await expect(status).toHaveAttribute('data-status', m.evaluate(initialInputs(m)).statusKey);
        const ch = statusChange(m);
        expect(ch, 'some single control change must alter the status').toBeDefined();
        await apply(page, m, ch!.control, ch!.value);
        await expect(status).toHaveAttribute('data-status', ch!.statusKey);
      });
    }
  });
}
