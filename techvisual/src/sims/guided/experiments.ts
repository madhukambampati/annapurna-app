// Each experiment receives the selected controls and the previous run.
// A task earns credit only for an observed result, never for opening the lab.
export interface Trial {
  evidence: string[];
  checks: number[];
  memory?: number;
}
export interface Experiment {
  controls: [string, ...string[]][];
  run: (a: number, b: number, c: number, previous: number) => Trial;
}
function outcome(evidence: string[], checks: boolean[], memory = 0): Trial {
  return { evidence, checks: checks.flatMap((ok, i) => ok ? [i + 1] : []), memory };
}

export const experiments: Record<string, Experiment> = {
  'test-pyramid': {
    controls: [
      ['Clarify the $50 boundary', 'At release', 'During requirements review'],
      ['Pricing checks', '10 full browser purchases', '10 unit tests of the function'],
      ['Purchase checks', 'None', 'One browser purchase', '3 database integration tests and one browser purchase'],
    ],
    run(review, unit, mix) {
      const time = (unit ? 1 : 200) + [0,20,26][mix]!;
      return outcome([
        review ? 'Confirmed before coding · $50 excluded, $50.01 included.' : 'Late discovery · the team built two interpretations of $50.',
        unit ? '10 isolated checks · 0.1 s each. A wrong threshold points to the pricing function.' : '10 complete checkouts · 20 s each. A failure could originate anywhere.',
        mix === 2 ? '3 integration checks · 2 s each. A wrong stored total exposes a mapping error.' : 'No isolated check of the saved total.',
        mix ? '1 extra browser check · 20 s. Exercises the complete purchase.' : 'No extra browser check.',
        'Example suite · ' + time + ' seconds. The pyramid favours many cheap checks and a few expensive journeys.',
      ], [!!review && !!unit, !!review && !!unit && mix === 2 && time <= 30]);
    },
  },
  'role-review': {
    controls: [['SSO session', 'Valid', 'Expired'], ['Report role', 'None', 'Editor', 'Reader'], ['Internal network policy', 'Trust location alone', 'Recheck session and role']],
    run(expired, role, check) {
      const active = !expired || !check;
      const read = active && role !== 0, write = active && role === 1;
      return outcome([
        check ? (expired ? 'Session expired · sign in again.' : 'Identity verified.') : 'Missing session check · internal location cannot prove identity.',
        'GET report · ' + (read ? 'allowed' : 'denied'), 'Edit report · ' + (write ? 'allowed' : 'denied'),
      ], [!!check && read && !write, !!expired && role === 2 && !read && !write]);
    },
  },
  'private-network': {
    controls: [['Office VPN', 'Down', 'Up'], ['App subnet route', 'Absent', '10.2.0.0/24 via VPN'], ['Inbound from office', 'Deny all', 'All TCP', 'TCP 443 only']],
    run(tunnel, route, rule) {
      const connected = !!tunnel && !!route && rule !== 0;
      return outcome([
        'Office · 10.1.0.12 → 10.2.0.8', !route ? 'No matching private route.' : !tunnel ? 'Route points at a disconnected tunnel.' : 'Encrypted path to app subnet available.',
        'HTTPS · ' + (connected ? 'reachable' : 'blocked'),
        'Other TCP ports · ' + (connected && rule === 1 ? 'also permitted' : 'blocked'),
      ], [connected, connected && rule === 2]);
    },
  },
  'blameless-review': {
    controls: [['On-call action', 'Wait for root cause', 'Roll back at 09:04'], ['Validation', 'Check build status', 'Measure checkout errors at 09:06'], ['Follow-up', 'Remind the operator to be careful', 'Release team adds a required health check and tests failure on Friday', 'Roll back again tomorrow']],
    run(undo, measure, prevention) {
      const recovered = !!undo && !!measure;
      return outcome([
        'Incident review · 09:00 release skipped the health check. 09:02 four in ten purchases failed.',
        undo ? '09:04 restored previous version.' : '09:04 investigation continues. No mitigation.',
        measure ? '09:06 checkout errors · ' + (undo ? '0 of 100 attempts in the sample.' : '40 of 100 attempts.') : 'Green build. Customer recovery unknown.',
        prevention === 1 ? 'Release team owns the missing gate. Friday drill must block an unhealthy build.' : 'No verifiable change to the release process.',
      ], [recovered, recovered && prevention === 1]);
    },
  },
  'map-refunds': {
    controls: [['Interview question', 'Would faster be better?', 'Who approves $50 and $51?'], ['Auto-approve', 'Below $50', 'Through $50', 'All refunds']],
    run(example, boundary) {
      const route = (amount: number) => amount < 50 || boundary === 2 || (boundary === 1 && amount === 50) ? 'automatic refund' : 'manager approval';
      return outcome([example ? 'Manager · Through $50 is automatic. Above $50 send it to me.' : 'Manager · Yes. The rule remains unclear.',
        ...[50,51].map(amount => 'Request $' + amount + ' → compare limit → ' + route(amount)),
      ], [!!example, !!example && boundary === 1]);
    },
  },
  'api-roles': {
    controls: [['Token', 'Expired', 'Valid'], ['Scope', 'invoice:read', 'invoice:write'], ['Role', 'Viewer', 'Editor']],
    run(valid, write, editor) {
      const status = !valid ? '401 · authenticate first' : !write || !editor ? '403 · no write permission' : '200 · invoice updated';
      return outcome(['PATCH /invoices/7 · ' + status, 'Same request with expired credentials · 401, unchanged.'],
        [!!valid && !!write && !editor, !!valid && !!write && !!editor]);
    },
  },
  'service-boundaries': {
    controls: [['Order commit', 'Wait for shipping database', 'Save order and outbox event'], ['Shipping', 'Offline', 'Online · two deliveries of event 42'], ['Consumer', 'Create on every delivery', 'Record unique event and parcel together']],
    run(outbox, up, unique) {
      const parcels = up ? outbox && !unique ? 2 : 1 : 0;
      return outcome([outbox ? 'Order saved. Event 42 recorded in the same transaction.' : up ? 'Direct write couples two databases. No outbox event.' : 'Order blocked by shipping downtime.',
        'Queued events · ' + (outbox && !up ? 1 : 0), 'Parcels · ' + parcels, parcels > 1 ? 'Duplicate dispatch.' : 'No duplicate dispatch.'],
      [!!outbox && !up, !!outbox && !!up && parcels === 1]);
    },
  },
  'managed-recovery': {
    controls: [['Database', 'Self-managed pair', 'Managed single zone', 'Managed with standby'], ['Recovery copy', 'Live data only', 'Retain daily backups for seven days']],
    run(db, backup) {
      const [cost, hours, minutes] = [[50,6,4],[40,1,60],[80,1,3]][db]!;
      const within = cost! + 5 * backup <= 90 && hours! <= 2 && minutes! <= 5;
      return outcome(['Cost units · ' + (cost! + 5 * backup), 'Staff hours · ' + hours, 'Zone outage · ' + minutes + ' minutes to serve traffic',
        backup ? 'Restore the last pre-deletion backup separately, then reconcile later changes.' : 'Live copies contain the same deletion. No earlier copy.'], [within, within && !!backup]);
    },
  },
  'parallel-runs': {
    controls: [['Workers', 'One', 'Two'], ['Cart', 'Shared with cleanup after each test', 'Unique per test'], ['Report path', 'results.json', 'worker/test/results.json']],
    run(parallel, privateCart, separate) {
      const collision = !!parallel && !privateCart;
      return outcome(['Worker 1 adds one · expected 1, saw ' + (collision ? '3 · fail' : '1 · pass'),
        'Worker ' + (parallel ? 2 : 1) + ' adds two · expected 2, saw ' + (collision ? '3 · fail' : '2 · pass'),
        'Reports retained · ' + (separate ? '2' : '1 · overwritten'), 'Elapsed · ' + (parallel ? 4 : 8) + ' seconds'],
      [collision, !!parallel && !collision && !!separate]);
    },
  },
  'detail-route': {
    controls: [['Order ID source', 'Component state', 'URL parameter'], ['Network', 'Ready', 'Timeout'], ['Action', 'Direct load', 'Retry fetch']],
    run(url, timeout, retry, previous) {
      const fail = !!url && !!timeout;
      const recovered = !!url && !timeout && !!retry && previous === 1;
      return outcome(['/orders/7 · application served', url ? 'Parameter id=7 · GET /api/orders/7' : 'Fresh component · no stored ID',
        !url ? 'Selection missing' : fail ? 'Loading → timeout. Offer a retry.' : 'Loading → order 7 · paid',
        retry && !previous ? 'Simulate a timeout before retrying.' : 'URL unchanged.'],
      [!!url && !timeout && !retry, recovered], fail ? 1 : 0);
    },
  },
  'mobile-release': {
    controls: [['Write draft to', 'Process memory', 'App-private file'], ['Build', 'Unsigned', 'Signed'], ['Version code', '8', '9']],
    run(file, signed, newer) {
      return outcome(['Save “Buy milk” → terminate process → reopen', file ? 'Draft restored · Buy milk' : 'Empty field. Process memory was discarded.',
        !signed ? 'Signing check failed.' : !newer ? 'Version code already used.' : 'Local release checks passed. No store submission.'],
      [!!file, !!file && !!signed && !!newer]);
    },
  },
  'vpn-monitor': {
    controls: [['Tunnel', 'Up', 'Down'], ['10.8.0.0/24 route', 'Present', 'Withdrawn'], ['Link', 'Congested', 'Clear']],
    run(down, missing, clear) {
      const reachable = !down && !missing;
      return outcome(['Local router · 5/5 replies · 2 ms', 'VPN · ' + (down ? 'down' : 'up'),
        !reachable ? 'Remote service · 0/5 replies · 100% loss · delay unknown' : clear ? 'Remote service · 5/5 replies · 45 ms' : 'Remote service · 4/5 replies · 20% loss · 230 ms'],
      [!down && !!missing, reachable && !!clear]);
    },
  },
  'gradient-loop': {
    controls: [['Learning rate', '0', '1.25', '0.25']],
    run(rate, _b, _c, weight) {
      const gradient = 2 * (weight - 2);
      const next = weight - [0,1.25,0.25][rate]! * gradient;
      const before = (weight - 2) ** 2, after = (next - 2) ** 2;
      if (Math.abs(next) > 100) return outcome(['Weight exceeded the exercise limit. Restarting at zero.'], [false,false]);
      return outcome(['Prediction = weight × 1 = ' + weight.toFixed(3) + ' · target 2',
        'Loss = (prediction − target)² = ' + before.toFixed(4), 'Gradient = 2 × (prediction − target) = ' + gradient.toFixed(3),
        'Next weight = weight − rate × gradient = ' + next.toFixed(3), 'New loss · ' + after.toFixed(4)],
      [after > before, after < before && after < 0.1], next);
    },
  },
  'pipeline-replay': {
    controls: [['Daily source IDs', 'A and blank', 'A and B'], ['Validate', 'After loading', 'Before loading'], ['Backfill strategy', 'Append', 'Replace day atomically']],
    run(good, first, replace) {
      const blocked = !good && !!first;
      const rows = blocked ? 0 : replace ? 2 : 4;
      return outcome(['Extract · 2 orders', blocked ? 'Validation stopped both attempts. Report unchanged.' : !good ? 'Reported a missing ID too late. Invalid rows already written.' : 'Keys valid. Load the same day twice.',
        'Rows after retry · ' + rows, rows === 4 ? 'Double counted the day.' : 'No duplicate batch.'],
      [blocked, !!good && !!first && rows === 2]);
    },
  },
  'prompt-contract': {
    controls: [['Prompt', 'Quote the order', 'Use quantity from text', 'Example · two → {"tool":"quote","quantity":2}'], ['Tool policy', 'Allow any', 'Only quote'], ['Type and range', 'Skip', 'Integer 1–9']],
    run(prompt, strict, enforce) {
      const proposal = [{ tool: 'purchase', quantity: 2 }, { tool: 'quote', quantity: '2' }, { tool: 'quote', quantity: 2 }][prompt]!;
      const valid = typeof proposal.quantity === 'number' && Number.isInteger(proposal.quantity) && proposal.quantity >= 1 && proposal.quantity <= 9;
      const allowed = (!strict || proposal.tool === 'quote') && (!enforce || valid);
      return outcome(['Sample response · ' + JSON.stringify(proposal),
        allowed ? 'Gate would allow this proposal.' : 'Rejected · ' + (valid ? 'unexpected tool' : 'wrong quantity type'),
        'Calls made · 0. Validate the user’s permission separately.'], [!allowed && !valid, allowed && !!enforce && !!strict]);
    },
  },
  'etl-reconciliation': {
    controls: [['Target keys', 'A, A', 'A, B'], ['Amount transform', 'Keep cents', 'Divide by 100'], ['Write mode', 'Append', 'Merge by ID']],
    run(keys, convert, merge) {
      const source = [{id:'A',cents:250},{id:'B',cents:400}];
      const mapped = source.map((r,i) => ({ id: keys ? r.id : 'A', dollars: source[keys ? i : 0]!.cents / (convert ? 100 : 1) }));
      const batch = [...mapped, ...mapped];
      const replay = merge ? [...new Map(batch.map(row => [row.id,row])).values()] : batch;
      const missing = source.filter(r => !mapped.some(t => t.id === r.id));
      const duplicate = new Set(mapped.map(t => t.id)).size < mapped.length;
      const match = source.every(r => mapped.some(t => t.id === r.id && t.dollars * 100 === r.cents));
      return outcome(['Source · A 250¢, B 400¢ · expected $6.50', 'Transformed · ' + mapped.map(t => t.id + ' $' + t.dollars.toFixed(2)).join(', '),
        'Missing · ' + (missing.map(r => r.id).join(', ') || 'none') + ' · Duplicate · ' + (duplicate ? 'A' : 'none'),
        'Key and amount comparison · ' + (match ? 'match' : 'mismatch'),
        'After two loads · ' + replay.length + ' rows · $' + replay.reduce((sum,r) => sum + r.dollars,0).toFixed(2)],
      [duplicate && !!missing.length, match, match && replay.length === 2]);
    },
  },
  'aws-s3-access': {
    controls: [['EC2 instance profile', 'No role', 'Report role'], ['Role policy', 'ListBucket on shop', 'GetObject on shop/*', 'GetObject on shop/reports/*'], ['Probe', 'Read reports', 'Write reports']],
    run(identity, policy, write) {
      const read = !!identity && policy > 0, privateRead = !!identity && policy === 1;
      return outcome([identity ? 'Temporary role credentials available.' : 'No role credentials.',
        'Allow s3:' + ['ListBucket · arn:aws:s3:::shop','GetObject · arn:aws:s3:::shop/*','GetObject · arn:aws:s3:::shop/reports/*'][policy],
        'GetObject private/pay.csv · ' + (privateRead ? 'allowed' : 'denied'),
        (write ? 'PutObject' : 'GetObject') + ' reports/today.csv · ' + (read && !write ? 'allowed' : 'denied')],
      [!!identity && !policy && !write, read && !privateRead && !write, read && !privateRead && !!write]);
    },
  },
  'azure-blob-access': {
    controls: [['App Service identity', 'Disabled', 'System-assigned'], ['Azure role', 'Reader', 'Storage Blob Data Reader', 'Storage Blob Data Contributor'], ['Assignment and probe', 'Storage account · read', 'Reports container · read', 'Reports container · write']],
    run(identity, role, scope) {
      const data = !!identity && !!role;
      const narrow = data && role === 1 && !!scope;
      return outcome([identity ? 'Managed identity token acquired.' : 'No managed identity token.',
        'Payroll container read · ' + (data && !scope ? 'allowed' : 'denied'),
        'Reports container read · ' + (data ? 'allowed' : 'denied'),
        scope === 2 ? 'Upload · ' + (data && role === 2 ? 'allowed' : 'denied') : 'Upload not attempted.'],
      [!!identity && !role && scope !== 2, narrow && scope === 1, narrow && scope === 2]);
    },
  },
};
