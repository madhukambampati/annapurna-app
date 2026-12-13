import { expect, it } from 'vitest';
import en from '../../../content/http-methods-status-codes/en.json';
import { lessonContentSuite } from '../contentSuite';
import { beginner } from './beginner';
import { diagram } from './diagram';
import { BREAK_IT, EXPERIMENT } from './sim';

lessonContentSuite({ id: 'http-methods-status-codes', diagram, beginner, en, models: [EXPERIMENT, BREAK_IT] });

it('allows Bash to expand the bearer token on both curl requests', () => {
  const bash = en.config.examples.find(example => example.language === 'bash')!.code;
  const requests = bash.split('\n').filter(line => line.startsWith('curl '));
  expect(requests).toHaveLength(2);
  for (const command of requests) expect(command).toContain('-H "Authorization: Bearer $TOKEN"');
});
