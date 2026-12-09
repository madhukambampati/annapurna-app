/** Text and the Markdown evidence report for the checkout release workbench. */
import { QUOTE_BUDGET_MS, type Assertion, type evaluatePlan, type Profile, type Result } from './releaseReliability';

export const PROFILE_NAME: Record<Profile, string> = { desktop: 'Fast desktop', narrow: 'Narrow viewport', slowCi: 'Busy CI runner' };
export const RESULT_NAME: Record<Result, string> = { pass: 'Passed', pending: 'Read too early', timeout: 'Readiness budget exceeded', incorrect: 'Incorrect subtotal' };

export type Decision = 'fixed' | 'seeded' | 'neither';
export const DECISION_TEXT: Record<Decision, string> = {
  fixed: 'Recommend the corrected candidate and block the seeded candidate.',
  seeded: 'Recommend the seeded candidate.',
  neither: 'Hold both candidates and investigate the evidence gaps.',
};
export const STRATEGY_TEXT: Record<Assertion, string> = { checkpoint: 'Read once at the fixed checkpoint', ready: 'Wait for readiness and check the subtotal' };

/** Builds the Markdown evidence report (exported for tests). */
export function releaseReport(report: ReturnType<typeof evaluatePlan>, decision: Decision, assertion: Assertion): string {
  const rows = [
    ...report.knownGood.map((r) => ({ ...r, candidate: 'Corrected candidate' })),
    ...report.candidate.map((r) => ({ ...r, candidate: 'Seeded regression' })),
  ];
  return [
    '# Checkout release evidence',
    '',
    'TechVisual simulation. This report describes controlled timing profiles and synthetic pricing fixtures.',
    '',
    `- Decision: ${DECISION_TEXT[decision]}`,
    `- Assertion strategy: ${STRATEGY_TEXT[assertion]}`,
    `- Coverage: ${report.covered ? 'all timing profiles and both quantities' : 'incomplete'}`,
    `- Corrected candidate: ${report.healthy ? 'all checks pass' : 'at least one check fails'}`,
    `- Seeded defect: ${report.detectsRegression ? 'detected' : 'not detected'}`,
    `- Criterion: a quote must be ready within ${QUOTE_BUDGET_MS} ms and show the exact subtotal.`,
    '',
    '| Candidate | Run | Ready after | Expected | Observed | Result |',
    '| --- | --- | --- | --- | --- | --- |',
    ...rows.map((r) => `| ${r.candidate} | ${PROFILE_NAME[r.profile]} · attempt ${r.attempt} · quantity ${r.quantity} | ${r.readyMs} ms | ${r.expected} | ${r.observed ?? 'Pending'} | ${RESULT_NAME[r.outcome]} |`),
    '',
    'Portfolio note: explain why the one-item control does not detect the pricing defect, include an example time-limit failure, and list the evidence you would add before a wider release.',
    '',
  ].join('\n');
}

