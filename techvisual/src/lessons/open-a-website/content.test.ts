import en from '../../../content/open-a-website/en.json';
import te from '../../../content/open-a-website/te.json';
import { lessonContentSuite } from '../contentSuite';
import { beginner } from './beginner';
import { diagram } from './diagram';

const stages = ['dns', 'tcp', 'tls', 'http'];
const outcomes = ['loaded', 'loadedSlowly', 'dnsError', 'connectionError', 'certificateError'];

lessonContentSuite({
  id: 'open-a-website',
  diagram, beginner,
  en,
  te,
  requiredKeys: [
    ...stages.map((s) => `exp.phase.${s}`),
    ...stages.map((s) => `break.stage.${s}`),
    ...['ok', 'recovered', 'failed', 'skipped'].map((s) => `break.status.${s}`),
    ...['fromCache', 'backupResolver', 'noResolver', 'noRecord', 'serverDown', 'badCertificate'].map((r) => `break.reason.${r}`),
    ...outcomes.flatMap((o) => [`break.outcome.${o}.title`, `break.outcome.${o}.body`]),
    ...['primaryResolverDown', 'backupResolver', 'dnsRecordMissing', 'cachedAddress', 'serverDown', 'certificateExpired'].map((f) => `break.fault.${f}`),
  ],
});
