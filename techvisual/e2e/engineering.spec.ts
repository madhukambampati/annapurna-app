import { test, expect } from '@playwright/test';
import { expectNoA11yViolations, expectNoHorizontalOverflow } from './helpers';
import { modules } from '../src/studio/catalog';
import { applied } from '../src/studio/titles';
import examples from '../src/studio/agents/decisions.json' with {type:'json'};
import { projects } from '../src/studio/projects';
import { incidents } from '../src/studio/cases';

for (const {id,title} of modules) {
  test('replay, break and repair '+id, async ({page,baseURL})=>{
    const errors:string[]=[];
    page.on('pageerror',error=>errors.push(error.message));
    page.on('request',request=>{
      if(request.method()!=='GET'||!request.url().startsWith(baseURL+'/'))errors.push(request.url());
    });
    await page.goto('/engineering/'+id);
    await expect(page.locator('main h1').first()).toHaveText(title);
    const panel=page.locator('#lab');
    const button=(name:string)=>panel.getByRole('button',{name,exact:true});
    await expect(panel).toBeVisible();
    await page.getByRole('button',{name:'Walk me through it'}).click();
    await expect(panel.locator('.eng-inputs')).toHaveCount(0);
    await button('Run to end').click();
    await expect(panel).toContainText('What did we learn?');
    await expect(panel).not.toContainText('✓ Lab validated');
    await button('Try it myself').click();
    await expect(panel.locator('.eng-inputs')).toBeVisible();
    const first=await panel.locator('.eng-event h3').first().textContent();
    await button('Next step').click();
    await expect(panel.locator('button[aria-current=step]')).toHaveAttribute('data-event','2');
    await button('Previous').click();
    await expect(panel.locator('.eng-event h3').first()).toHaveText(first!);
    await button('Trigger failure').click();
    await button('Run to end').click();
    await expect(panel.locator('.eng-outcome')).toHaveAttribute('data-tone','error');
    await button('Validate fix').click();
    await expect(panel).not.toContainText('✓ Lab validated');
    await panel.locator('summary').filter({hasText:'Troubleshoot and compare'}).click();
    await button('Load worked repair').click();
    await button('Run to end').click();
    await expect(panel.locator('.eng-outcome')).toHaveAttribute('data-tone','ok');
    await button('Validate fix').click();
    await expect(panel).toContainText('✓ Lab validated');
    await expectNoHorizontalOverflow(page);
    await button('Restart').click();
    await expect(panel.locator('.eng-event h3').first()).toHaveText(first!);
    expect(errors).toEqual([]);
  });
}

test('studio discovery, accessible playback and persisted assessment',async({page})=>{
  test.setTimeout(60000);
  await page.goto('/engineering');
  await expect(page.locator('.eng-hero')).toContainText('42.19%');
  await page.getByRole('combobox',{name:'Runs',exact:true}).selectOption('1');
  await expect(page.locator('.eng-hero')).toContainText('75.00%');
  await expectNoA11yViolations(page);
  await page.getByLabel('Find an experiment').fill('Pass@k');
  await page.locator('a[href="/engineering/pass-at-k"]').first().click();
  const lab=page.locator('#lab');
  await lab.getByRole('button',{name:'Start',exact:true}).click();
  await lab.getByRole('button',{name:'Pause',exact:true}).click();
  await lab.getByRole('combobox',{name:'Speed'}).selectOption('4');
  await lab.getByRole('button',{name:'Resume',exact:true}).click();
  await expect(lab.locator('button[aria-current=step]')).not.toHaveAttribute('data-event','1',{timeout:10000});
  await lab.getByRole('button',{name:'Restart',exact:true}).click();
  await expectNoA11yViolations(page);
  for(const group of await page.locator('#check fieldset').all()){
    for(const choice of await group.getByRole('radio').all()){
      await choice.check();
      if((await group.textContent())?.includes('Correct. '))break;
    }
  }
  await expect(page.locator('#check')).toContainText('Check passed');
  await page.reload();
  await expect(page.locator('#check')).toContainText('Check passed');
  await page.locator('#explain textarea').fill('Private answer');
  await page.locator('#explain button').click();
  await expect(page.locator('#explain')).toContainText('Follow-up');
  await page.goto('/search');
  await page.locator('main input').first().fill('Zero failures, forty missing results');
  await expect(page.locator('main a[href="/engineering/execution-coverage"]')).toBeVisible();
});

for(const a of applied){
  test('applied engineering '+a.kind+' '+a.id,async({page})=>{
    await page.goto(a.path);
    await expect(page.locator('.eng h1')).toHaveText(a.title);
    if(a.kind==='case'){
      const c=incidents[a.id]!;
      const submit=page.getByRole('button',{name:'Submit incident decision'});
      await expect(submit).toBeDisabled();
      for(const summary of await page.locator('.eng details summary').all())await summary.click();
      await page.locator('input[name=decision0]').nth(c.cause).check();
      await page.locator('input[name=decision1]').nth(c.safe).check();
      await submit.click();
      await expect(page.locator('.eng')).toContainText(c.verify);
      await page.reload();
      await expect(page.locator('.eng')).toContainText(c.prevention);
      await page.getByRole('button',{name:'Try again'}).click();
      await expect(submit).toBeDisabled();
    }else{
      for(const [i,[,expected]] of projects[a.id]!.tests.entries())await page.getByLabel('Expected output '+(i+1)).fill(expected);
      await page.getByRole('button',{name:'Check predictions'}).click();
      await expect(page.locator('.eng')).toContainText('All three predictions match');
      await expect(page.getByRole('button',{name:'Record project review'})).toBeDisabled();
    }
    await expectNoHorizontalOverflow(page);
    if(a.id==='ai-quality')await expectNoA11yViolations(page);
  });
}

test('try a decision, compare consequences and revisit a changed condition',async({page})=>{
  const concept='Artificial Intelligence';
  const module=modules.find(m=>Object.hasOwn(m.study,concept))!;
  await page.goto('/engineering/'+module.id);
  await page.locator('summary').filter({hasText:'Learn the terms'}).click();
  const drill=page.locator('.eng-drill').filter({hasText:examples[concept].situation});
  await drill.locator(':scope > summary').click();
  const example=examples[concept];
  const options=drill.getByRole('radio');
  const transfer=drill.locator('summary').filter({hasText:'What if the conditions change?'});
  for(const n of [(example.best+1)%3,example.best]){
    await options.nth(n).focus();
    await page.keyboard.press('Space');
    await expect(drill.getByRole('status')).toContainText(example.options[n]![1]!);
    await expect(transfer).toHaveCount(n===example.best?1:0);
  }
  await transfer.click();
  await expect(drill).toContainText(example.transfer);
  await expectNoHorizontalOverflow(page);
  await expectNoA11yViolations(page);
});
