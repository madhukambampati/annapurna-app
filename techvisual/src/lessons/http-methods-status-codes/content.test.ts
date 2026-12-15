import { expect, it } from 'vitest';
import { makeText } from '../../lesson-kit/text';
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

it('introduces HTTP, method and status before the examples in the prediction', () => {
  expect(en.introduction.meaning).toMatch(/Hypertext Transfer Protocol.*method.*action.*status code.*number/i);
  expect(en.introduction.example).toMatch(/GET.*404/);
  expect(en.vocabulary.Method).toMatch(/GET.*read/);
  expect(en.vocabulary['Status code']).toMatch(/404.*not found/);
});

it('distinguishes a refusal, temporary failures and blocked access to a response', () => {
  const text = makeText(en.strings);
  const result = (situation: string) => EXPERIMENT.evaluate({ method: 'GET', situation });
  expect(text(result('noAuth').statusKey)).toMatch(/valid token/);
  expect(text(result('forbidden').statusKey)).toMatch(/anonymous/);
  expect(result('rateLimited').metrics).toContainEqual({ labelKey: 'exp.m.retry', value: '@exp.retryYes' });
  expect(text('why.missing')).toMatch(/408.*429.*unchanged/);
  const cors = BREAK_IT.evaluate({ corsMissing: true, cachePublic: false, wrongContentType: false });
  expect(text(cors.statusKey)).toMatch(/JavaScript.*reading the response.*reached the server/);
  expect(en.explanation.paragraphs.join(' ')).toMatch(/failed preflight prevents the actual request/i);
});
