import { securitySession } from './session';
import type { Lab } from '../../data/labs';
import { StatusRows, type StatusRow } from '../shared/StatusRows';
import { TerminalLab } from '../shared/TerminalLab';
import { SEC_SIM, type PatchName, type SecWorld } from './appsec';

function row(w: SecWorld, label: string, found: boolean, patch: PatchName, verified: boolean, extra = true): StatusRow {
  const fixed = w.patched.includes(patch);
  if (!found && !fixed) return { label, value: '', good: null, known: false };
  if (fixed && verified && extra) return { label, value: 'fixed and re-tested', good: true };
  if (fixed) return { label, value: extra ? 'fix applied, not re-tested yet' : 'fix applied; old key not rotated yet', good: null };
  return { label, value: 'confirmed, still open', good: false };
}

function Panel(w: SecWorld) {
  const has = (e: string) => w.events.includes(e);
  return (
    <>
      <p className="muted small">Findings for the test copy at http://shop.local. A finding counts as fixed only after a re-test.</p>
      <StatusRows
        testId="sec-findings"
        caption="Security findings"
        rows={[
          row(w, 'Orders: another customer\'s order is readable (IDOR)', has('idor-found'), 'ownership-check', has('idor-retest')),
          row(w, 'Product search: SQL injection', has('sqli-found') || has('sqli-probe'), 'parameterised-query', has('sqli-retest')),
          row(w, 'Admin user list: no access control', has('admin-found'), 'require-admin-role', has('admin-retest')),
          row(w, 'Live payment key in source code', has('secret-found'), 'move-secret-to-env', true, w.rotated),
        ]}
      />
    </>
  );
}

export default function SecurityLab({ lab }: { lab: Lab }) {
  return <TerminalLab snapshot={securitySession} lab={lab} sim={SEC_SIM} panel={Panel} panelTitle="Security findings" />;
}
