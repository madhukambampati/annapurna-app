import { expect, it } from 'vitest';
import { canDiagnose, scenarioHandler } from '../../platform/scenario/scenario';
import { LINUX_SCENARIOS } from './linux';

it('explains the scheduler before the beginner sees the cron alert', () => {
  const incident = LINUX_SCENARIOS.find(s => s.id === 'permission-denied-script')!;
  expect(incident.summary).toMatch(/cron.*scheduler.*automatically/i);
});

it('separates directory totals from file details when investigating a full disk', () => {
  const incident = LINUX_SCENARIOS.find(s => s.id === 'disk-full')!;
  const seen: number[] = [];
  const run = scenarioHandler(incident, index => seen.push(index));
  run(['df', '-h']);
  run(['sudo', 'du', '-sh', '/var/*']);
  const totals = run(['sudo', 'du', '-sh', '/var/log/*']).lines;
  expect(totals).toContain('36G\t/var/log/orders');
  for (const row of totals) expect(row).toMatch(/^\d+[MG]\s+\/var\/log\/[^/]+$/);
  expect(canDiagnose(incident, seen)).toBe(false);
  const listing = run(['ls', '-lh', '/var/log/orders']).lines;
  expect(listing).toContainEqual(expect.stringMatching(/^-rw-.*35G.*debug\.log$/));
  expect(canDiagnose(incident, seen)).toBe(true);
});
