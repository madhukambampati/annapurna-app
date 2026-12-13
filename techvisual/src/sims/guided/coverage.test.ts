import { describe, expect, it } from 'vitest';
import { CAREER_PATHS, pathSkills } from '../../data/careers';
import { coverageText, skillCoverage } from '../../data/completion';
import { journey } from '../../data/journey';
import { findLesson } from '../../lessons/registry';
import { skillLabs } from '../../data/skillLabs';
import { findSkill } from '../../data/skills';
import { emptyProgress } from '../../platform/progress/model';
import { concepts } from './concepts';
import { experiments } from './experiments';
import { cleanSales, groupSales, handleOrder, sample, salesQuery, type Order } from './models';

describe('career coverage', () => {
  it.each(CAREER_PATHS)('guides learners to material for every listed skill on $id', path => {
    const steps = journey(path.id, emptyProgress()).steps;
    const resources = new Set(steps.flatMap(step => step.resources));
    const ids = pathSkills(path);
    const missing = ids.filter(id => !findSkill(id)!.resources.some(r => /^(lesson|lab):/.test(r) && resources.has(r)));
    expect(missing).toEqual([]);
    for (const lab of skillLabs) if (ids.includes(lab.guide!.skill)) {
      expect(resources.has(`lab:${lab.id}`), lab.id).toBe(true);
      expect(findSkill(lab.guide!.skill)!.resources).toContain('lab:' + lab.id);
    }
    expect(coverageText(skillCoverage(ids))).toContain('skills with material here');
  });
  it.each(skillLabs)('$id has a source, an entry lesson and discoverable practice', lab => {
    const knowledge = concepts[lab.id]!;
    expect(knowledge.options[knowledge.correct]).toBeTruthy();
    expect(knowledge.reason.length).toBeGreaterThan(30);
    expect(new URL(lab.guide!.source).protocol).toBe('https:');
    expect(findLesson(lab.prerequisites[0]!)).toBeDefined();
    expect(findSkill(lab.guide!.skill)!.resources).toContain('lesson:' + lab.prerequisites[0]);
    expect(CAREER_PATHS.some(p => pathSkills(p).includes(lab.guide!.skill))).toBe(true);
    expect(lab.tasks.length).toBeGreaterThanOrEqual(2);
    expect(new Set(lab.tasks.map(task => task.id)).size).toBe(lab.tasks.length);
    if (!['rest-orders', 'responsive-checkout', 'sales-analysis', 'request-dashboard'].includes(lab.id)) expect(experiments[lab.id]).toBeDefined();
  });
  it.each(Object.keys(experiments))('can fail and earn each check in %s', id => {
    const model = experiments[id]!;
    const found = new Set<number>();
    const failed = new Set<number>();
    const count = skillLabs.find(l => l.id === id)!.tasks.length;
    const limit = (i: number) => (model.controls[i]?.length ?? 2) - 1;
    for (let a = 0; a < limit(0); a++) for (let b = 0; b < limit(1); b++) for (let c = 0; c < limit(2); c++) {
      for (const prev of [0,1]) {
        let state = prev;
        for (let step = 0; step < 5; step++) {
          const result = model.run(a,b,c,state);
          expect(result.evidence.join(' ')).not.toMatch(/NaN|undefined/);
          result.checks.forEach(n => found.add(n));
          for (let n = 1; n <= count; n++) if (!result.checks.includes(n)) failed.add(n);
          state = result.memory ?? 0;
        }
      }
    }
    expect(found.size).toBe(count);
    expect(found).toEqual(failed);
  });
});

it('rejects unauthorised, invalid and offline writes without losing the last receipt', () => {
  const valid: Order = { method: 'POST', actor: 'clerk', quantity: '2', protect: true, validate: true, online: true };
  const { receipt, status } = handleOrder(valid, null);
  expect(status).toBe(201);
  for (const [patch, code] of [[{ actor: 'guest' },401],[{ actor: 'reader' },403],[{ quantity: '-1' },400],[{ online: false },503]] as const) {
    expect(handleOrder({ ...valid, ...patch },receipt)).toMatchObject({ status: code, receipt });
  }
  expect(handleOrder({ ...valid, method:'GET' }, receipt)).toMatchObject({ status:200, receipt:{ id:1, quantity:'2' } });
});
it('groups actual rows and rejects unsupported SQL', () => {
  const raw = cleanSales(false,false), clean = cleanSales(true,true);
  expect(groupSales(raw,salesQuery)?.groups[0]?.value).toBe(90);
  expect(groupSales(clean,salesQuery)?.groups).toEqual([{name:'East',value:60},{name:'West',value:40}]);
  expect(groupSales(raw,salesQuery.replace('SUM(amount)','COUNT(*)'))?.groups[1]?.value).toBe(2);
  expect(groupSales(clean, salesQuery + '; DELETE FROM orders')).toBeNull();
});
it('separates slow successes from errors and validates a fresh sample', () => {
  expect(sample('slow')).toMatchObject({ latency:680, errors:0 });
  expect(sample('errors')).toMatchObject({ latency:80, errors:20 });
  expect(sample('healthy')).toMatchObject({ rate:1, latency:80, errors:0 });
});

describe('tool lab evidence', () => {
  it('keeps click count and observations separate', () => {
    expect(experiments.selenium!.run(1,0,1,0).visual).toEqual({ kind:'button', checkedAt:100, ready:1200, clicked:false });
    expect(experiments.selenium!.run(1,1,1,0).visual).toMatchObject({ checkedAt:1200, clicked:true });
    const receipt = experiments.cypress!.run(1,1,1,0);
    expect(receipt.evidence.filter(s => s.includes('pending'))).toHaveLength(5);
    expect(receipt.evidence).toContain('1000 ms · order 17');
    expect(receipt.checks).toEqual([2]);
  });

  it('records failed tests without archiving their package', () => {
    expect(experiments.jenkins!.run(1,0,1,0).visual).toEqual({ kind:'pipeline', online:true, passed:false, report:true });
  });

  it('keeps the data constant when balancing and filtering', () => {
    for (const [balanced, ms] of [[0,9],[1,3]] as const) {
      const trial = experiments.spark!.run(1,balanced,2,0);
      expect(trial.evidence.join(' ')).toContain('12 rows · scan stage ' + ms + ' ms');
    }
    for (const [region, dollars] of [[0,90],[1,60],[2,30]] as const) {
      expect(experiments['power-bi']!.run(region,1,1,0).evidence).toContain('Revenue · $' + dollars);
    }
  });
});
