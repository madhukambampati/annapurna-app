import { expect, test } from '@playwright/test';
import { expectNoA11yViolations, expectNoHorizontalOverflow } from './helpers';

const courses = [
  ['data-structures', 'array-operations'],
  ['algorithms', 'search-complexity'],
  ['quantum-computing', 'bits-and-qubits'],
] as const;

test('course, topic and roadmap links have phone-sized tap targets', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  for (const [path, selector] of [
    ['/career-paths', '.path-tile .card__link'],
    ['/learn', '.card__title .card__link'],
    ['/career-paths/data-structures', '.milestone-material .study-link'],
  ] as const) {
    await page.goto(path);
    const links = page.locator(selector + ':visible');
    await expect(links.first()).toBeVisible();
    const tooSmall = await links.evaluateAll(items => items.filter(item => {
      const { width, height } = item.getBoundingClientRect();
      return Math.min(width, height) < 40;
    }).map(item => item.textContent));
    expect(tooSmall).toEqual([]);
    await expectNoHorizontalOverflow(page);
  }
});

test('the Computer Science catalogue links to each subject in both directories', async ({ page }) => {
  await page.goto('/');
  const section = page.getByRole('region', { name: 'Computer Science' });
  await expect(section.getByRole('listitem')).toHaveCount(3);
  await expectNoHorizontalOverflow(page);
  await expectNoA11yViolations(page);
  await section.getByRole('link', { name: 'Browse lessons' }).click();
  await expect(page.locator('#domain-computer-science')).toBeInViewport();
  await expect(page.getByText(/133 unique lessons.*share 3 lessons/)).toBeVisible();
  for (const [id] of courses) {
    await expect(page.getByTestId('topic-' + id).getByRole('link')).toHaveAttribute('href', '/learn/' + id);
  }
});

for (const [id, first] of courses) {
  test(id + ' has a first lesson, a five-step checklist and local resume', async ({ page }) => {
    await page.goto('/');
    await page.getByTestId('path-' + id).getByRole('link').click();
    await expect(page).toHaveURL('/career-paths/' + id);
    await expect(page.getByTestId('path-coverage')).toContainText(/\d+ of \d+ skills with material here/);
    const guide = page.getByTestId('guided-roadmap');
    await expect(guide.locator('[data-step]')).toHaveCount(5);
    await expectNoHorizontalOverflow(page);
    await expectNoA11yViolations(page);
    await page.getByTestId('start-journey').click();
    await expect(page).toHaveURL('/learn/' + id + '/' + first);
    await expect(page.locator('[data-reviewed]')).toContainText(/Last reviewed: .+ · Internal review · external review pending/);
    await expect(page.getByRole('link', { name: 'Start guided workshop' })).toBeVisible();
    await page.goto('/career-paths/' + id);
    await guide.getByRole('checkbox', { name: 'Mark Step 1 complete' }).check();
    await expect(guide.getByText('1 of 5 steps complete')).toBeVisible();
    await page.reload();
    await expect(guide.getByRole('checkbox', { name: 'Mark Step 2 complete' })).toBeVisible();
    await expect(guide.getByText('1 of 5 steps complete')).toBeVisible();
  });
}

test('a shared Programming lesson leads back to the Data Structures sequence', async ({ page }) => {
  await page.goto('/learn/data-structures/array-operations');
  for (const path of ['programming/stacks-and-queues', 'programming/linked-lists', 'programming/hashing', 'data-structures/binary-search-trees']) {
    const next = page.getByTestId('next-lesson').getByRole('link').first();
    await expect(next).toHaveAttribute('href', '/learn/' + path);
    await next.click();
    await expect(page).toHaveURL('/learn/' + path);
  }
});

test('measurement bars compare predicted and observed percentages on the same scale', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/learn/quantum-computing/bits-and-qubits');
  const picture = page.getByTestId('bits-and-qubits-exp').locator('.model-picture');
  await expect(picture).toContainText('62.5%');
  const rails = await picture.locator('.picture-rail').evaluateAll(items =>
    items.map(item => [item.getBoundingClientRect().x, item.clientWidth, item.firstElementChild!.clientWidth]));
  expect(rails).toHaveLength(3);
  expect(rails[2]!.slice(0, 2)).toEqual(rails[1]!.slice(0, 2));
  expect(rails[2]![2]).toBeGreaterThan(rails[1]![2]!);
  await page.getByTestId('bits-and-qubits-exp-chance').press('End');
  await expect(picture.locator('.picture-probability').filter({ hasText: 'Observed 1' }).locator('strong')).toHaveText('100%');
  await expectNoHorizontalOverflow(page);
});

for (const project of ['ticket-priority', 'search-audit', 'quantum-evidence']) {
  test(project + ' has a local starter and remembers the first project task', async ({ page }) => {
    await page.goto('/projects/' + project);
    const starter = page.locator('a[href="/starters/' + project + '.py"]');
    await expect(starter).toBeVisible();
    const source = await page.request.get((await starter.getAttribute('href'))!);
    expect(source.ok()).toBe(true);
    expect(await source.text()).toContain('def ');
    const first = page.getByTestId('project-steps').getByRole('checkbox').first();
    await first.check();
    await page.reload();
    await expect(first).toBeChecked();
    await expectNoHorizontalOverflow(page);
  });
}
