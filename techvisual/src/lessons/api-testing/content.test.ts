import en from '../../../content/api-testing/en.json';
import te from '../../../content/api-testing/te.json';
import { lessonContentSuite } from '../contentSuite';
import { diagram } from './diagram';
import { API_VERSIONS, ASSERTIONS, FAULTS, SUITE_TESTS } from './sim';

lessonContentSuite({
  id: 'api-testing',
  diagram,
  en,
  te,
  requiredKeys: [
    ...ASSERTIONS.map((a) => `exp.assert.${a}`),
    ...API_VERSIONS.map((v) => `exp.version.${v}`),
    ...['passes', 'caught', 'missed', 'falseAlarm'].map((r) => `exp.result.${r}`),
    ...['all', 'some', 'falseAlarm'].map((s) => `exp.status.${s}`),
    ...FAULTS.map((f) => `break.fault.${f}`),
    ...SUITE_TESTS.map((t) => `break.test.${t}`),
    ...['unauthorized', 'unavailable', 'wrongStatus', 'wrongTotal', 'tooSlow', 'noOrder'].map((r) => `break.reason.${r}`),
    ...['allowed', 'blocked'].map((e) => `break.event.${e}`),
  ],
});
