import { expect, test } from '@playwright/test';
import { expectNoA11yViolations, expectNoHorizontalOverflow, lessonUrl } from './helpers';

test('first page from a task choice to a corrected CSS selector', async ({ page }) => {
  await page.goto('/career-paths');
  await page.getByText('Which path fits me?').click();
  await page.getByLabel('What would you like to try first?').selectOption('frontend');
  await page.getByRole('link', {name:/Open the Frontend Developer roadmap/i}).click();
  const start = page.locator('#html-css');
  await start.locator('summary').first().click();
  const preview = start.getByRole('button', {name: 'Preview notice'});
  const markup = start.getByLabel('HTML for the notice');
  const css = start.getByLabel('CSS for the notice');
  await markup.fill('<h1>Shop</h1>\n<p>Ready for pickup.</p>');
  await css.fill('h1 { font-weight: bold; }');
  await preview.click();
  await expect(start.getByRole('status')).toContainText('selected the heading');
  await css.fill('p {font-weight: bold}');
  await preview.click();
  await expect(start.getByRole('status')).toContainText('Practice complete');
  await expect(start.getByText('Ready for pickup.', { exact: true })).toHaveCSS('font-weight','700');
  await expectNoHorizontalOverflow(page);
  await expectNoA11yViolations(page);
  await start.getByRole('link', { name:/Next · See how/ }).click();
  await page.getByRole('link',{name:'Write your first HTML and CSS'}).click();
  await expect(page.locator('#html-css textarea').first()).toBeVisible();
});

test('lesson links offer a JOIN and a commit in place, without a prerequisite lab', async ({page})=>{
  await page.goto(lessonUrl('sql-tables-joins'));
  await page.getByRole('link',{name:/Type commands · Match customers/}).click();
  const practice=page.locator('#command-practice');
  await expect(practice).toBeInViewport();
  const join=practice.getByLabel('SQL JOIN clause');
  const run=practice.getByRole('button',{name:'Run query'});
  await join.fill('JOIN orders ON customers.id = orders.customer_id');
  await run.click();
  await expect(practice.locator('tbody tr')).toHaveCount(3);
  await join.fill('LEFT JOIN orders ON customers.id = orders.customer_id');
  await run.click();
  await expect(practice.locator('tbody tr')).toHaveCount(4);
  await expect(practice.getByRole('status')).toContainText('Practice complete');
  await expectNoHorizontalOverflow(page);

  await page.goto(lessonUrl('git-commits-history'));
  await page.getByRole('link',{name:/Type commands · Stage and commit/}).click();
  const command = practice.getByLabel('Git command');
  for(const line of ['git add README.md', 'git commit -m "Explain tests"']) {
    await command.fill(line);
    await command.press('Enter');
  }
  await expect(practice.getByRole('status')).toContainText('Practice complete');
  await expectNoHorizontalOverflow(page);
});

test('investigations give separate feedback and interviews allow a beginner filter', async ({page})=>{
  await page.goto('/engineering/cases/agent-reliability');
  await page.getByText(/Case glossary/).click();
  await page.getByRole('button',{name:'Show a hint'}).click();
  await expect(page.getByText('Hint 1',{exact:true})).toBeVisible();
  for(const label of ['Service log','Metrics','Record inspection']) await page.getByText(label,{exact:true}).click();
  await page.getByRole('radio',{name:'A slow balance screen'}).check();
  await page.getByRole('radio',{name:/Correct the message/}).check();
  await page.getByRole('button',{name:'Submit incident decision'}).click();
  await expect(page.getByText('Cause · Incorrect')).toBeVisible();
  await expect(page.getByText('Response · Correct')).toBeVisible();
  await expectNoHorizontalOverflow(page);

  await page.goto('/interviews');
  await page.getByLabel('Difficulty').selectOption('beginner');
  await page.locator('[data-testid="interview-sets"] a').first().click();
  await expect(page.getByLabel('Difficulty')).toHaveValue('beginner');
  await expect(page.locator('.question .badge--level').first()).toHaveText('Beginner');
  await page.goto('/interviews/sre');
  await page.getByTestId('kind-filter').selectOption('behavioural');
  await page.getByRole('button',{name:'Show model answer and rubric'}).first().click();
  await expect(page.getByText('Example from practice')).toBeVisible();
  await expectNoHorizontalOverflow(page);
});

test('keyboard skip target and header empty state', async ({page,isMobile})=>{
  test.skip(isMobile, 'Header search field is desktop only.');
  await page.goto('/');
  await page.locator('.brand').first().waitFor();
  await page.keyboard.press('Tab');
  const skip=page.locator('.skip-link');
  await expect(skip).toBeFocused();
  const brand=(await page.locator('.brand').first().boundingBox())!;
  expect((await skip.boundingBox())!.y).toBeGreaterThan(brand.y+brand.height);
  const input=page.getByTestId('header-search');
  await input.fill('zzxqvvv01234');
  await expect(page.locator('.header-empty')).toContainText('Press Enter');
  await input.press('Enter');
  await expect(page).toHaveURL(/\/search$/);
  await expect(page.locator('#catalogue-query')).toHaveValue('zzxqvvv01234');
});

test('directory shortcuts, breadcrumb separators and install metadata', async ({page,request})=>{
  await page.goto('/specializations');
  await expect(page.locator('#specializations')).toBeVisible();
  await page.goto('/engineering/cases');
  await expect(page.locator('#cases')).toBeVisible();
  await expect(page.locator('link[rel="manifest"]')).toHaveAttribute('href','/manifest.webmanifest');
  const manifest=await (await request.get('/manifest.webmanifest')).json();
  expect(manifest.display).toBe('standalone');
  for(const size of [192,512]){
    const icon=manifest.icons.find((i:{sizes:string})=>i.sizes===size+'x'+size);
    const png=await (await request.get(icon.src)).body();
    expect([png.readUInt32BE(16),png.readUInt32BE(20)]).toEqual([size,size]);
  }
  await page.setViewportSize({width:320,height:760});
  for(const route of ['/labs/git','/troubleshooting/crashloopbackoff']){
    await page.goto(route);
    const last=page.locator('.breadcrumbs li:visible').last();
    await expect(last).toBeVisible();
    expect(await last.evaluate(e=>getComputedStyle(e,'::after').content)).toBe('none');
    await expectNoHorizontalOverflow(page);
  }
});
