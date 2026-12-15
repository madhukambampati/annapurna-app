import { loadPage, NO_FAULTS } from '../../lessons/open-a-website/sim';
import { createStore, handle, VALID_TOKEN } from '../../lessons/api-testing/mockApi';
import { createLifecycle, crash, run, start, writeFile } from '../../lessons/docker-image-vs-container/sim';
import { createCluster, failNode, FAST_EVICTION_SECONDS, GRACE_SECONDS, readyPods, tick } from '../../lessons/kubernetes-node-failure/sim';
import { applyChange, CUSTOMERS, integrity, join, ORDERS } from '../../lessons/sql-tables-joins/sim';
import { pipeline } from '../../lessons/ci-pipelines/sim';
import { answer, createRagState, indexedChunks, LEAVE_QUESTION, rank, reindex, updatePolicy } from '../../lessons/rag/sim';
import { benchmark, DEFAULT_SERVING } from '../../sims/inference/serving';
import type { Activity, Check, CodeGuide, Part } from './types';

const check = (question: string, options: string[], correct: number, reason: string, hints?: string[]): Check => ({ question, options, correct, reason, ...(hints && { hints }) });
const part = (id: string, kind: Part['kind'], label: string, detail: string, signal?: Part['signal'], tokens?: readonly string[]): Part =>
  ({ id, kind, label, detail, signal, tokens });

export const CODE_GUIDES: Readonly<Record<string, CodeGuide>> = {
  'variables-types-memory': {
    heading: 'Track open support tickets in Python',
    see: 'Python is a language for writing instructions. Memory is where the computer keeps values while a program runs. Start with two open tickets. In tickets = 2, the = sign makes the name tickets refer to the value 2. Run just the first line, then predict what happens next.',
    starter: 'tickets = 2\ntickets = tickets + 1\nprint(tickets)',
    broken: 'tickets = "2"\ntickets = tickets + 1\nprint(tickets)',
    task: 'tickets', target: '5',
    predict: check('There are 2 open tickets. What should the screen show when one more arrives?', ['2', '3', '1'], 1, 'The second line reads the old value, adds one and makes tickets refer to the result.', ['2 is the starting value. The next line adds one before print runs.', '', 'The new request adds one to the two tickets that are already open.']),
    interact: 'Run one line at a time. Watch the value of tickets change in memory. Which line shows the result on screen?',
    understand: 'A variable is a name that points to a value. The right side of = is worked out first. The left side is the name to update. print shows a value on the screen.',
    practise: 'Change the 2 in the first line. Leave the + 1 alone. Can you make the screen show 5? Run your version to check.',
    break: 'Load the broken example and run it. The quotes make 2 a piece of text.',
    fix: 'Remove the quotes around 2 and run the program again. Confirm that 3 appears.',
    validate: check('Which line updates tickets using its current value?', ['print(tickets)', 'tickets = 1', 'tickets = tickets + 1'], 2, 'Python reads the current value before it updates the name.', ["Printing reads the value. Which line makes tickets refer to a new value?", "Assigning 1 replaces the old number without reading it.", ""]),
    terms: [['Value', 'A piece of data such as the number 2.'], ['Variable', 'A name you use to find a value.'], ['Output', 'What the program shows after it runs.']],
  },
  'control-flow-functions': {
    heading: 'Watch a loop count deliveries',
    see: 'A delivery worker puts two parcels on a shelf per trip. The loop repeats a trip for each number in range(3), which gives 0, 1 and 2. Run just the first line to start with an empty shelf, then predict the result.',
    starter: 'total = 0\nfor trip in range(3):\n    total = total + 2\nprint(total)',
    broken: 'total = 0\nfor trip in range(3):\ntotal = total + 2\nprint(total)',
    task: 'deliveries', target: '8',
    predict: check('Three trips bring two parcels each. What number should the program print?', ['Three', 'Four', 'Six'], 2, 'Adding 2 three times gives 6. The work inside the loop repeats.', ['Three counts the trips. The program adds two parcels for every trip.', 'Four parcels are on the shelf after trip two. Count the parcels from the third trip too.', '']),
    interact: 'Step through the code until it prints. Watch trip move through 0, 1 and 2 and total change after each delivery.',
    understand: 'range(3) supplies three numbers: 0, 1 and 2. The indented line runs once per number. print lines up with for, so it runs once after the loop.',
    practise: 'Change the trip count so four trips run. Check that the shelf ends with 8 parcels.',
    break: 'Load and run the broken example. Find the delivery line that has lost its indentation.',
    fix: 'Add four spaces in front of total = total + 2. Run and check for 6 in the output.',
    validate: check('How many times does print run in the repaired example?', ['Three times, once on each trip', 'Once, after all trips', 'Twice, because each trip brings two parcels'], 1, 'The print line is outside the indented loop body.', ["Look at the indentation. Only the indented line repeats.", "", "Two is the number of parcels per trip. It does not control how often print runs."]),
    terms: [['Loop', 'A set of instructions repeated for each item.'], ['Iteration', 'One pass through a loop.'], ['Indentation', 'The spaces that show which lines belong together.']],
  },
};

export const ACTIVITIES: Readonly<Record<string, Activity>> = {
  'open-a-website': {
    heading: 'Follow a page from your laptop',
    layout: 'route',
    see: 'You know a shop by its name. A delivery driver needs its address. Your browser uses a name service to look up the address before it can ask for the page.',
    predict: check('When your browser sees a new website name, what must it find first?', ['The page colours', 'The site’s network address', 'The number of photos'], 1, 'The network needs an address before it can connect. DNS is the lookup service.', ["Colours are in the page content, which has not arrived yet.", "", "Photos arrive after the browser connects to the site."]),
    interact: 'Follow the request from your laptop through the router, name lookup, connection and response.',
    understand: 'The router forwards data. DNS (Domain Name System) answers the name lookup. The browser then opens a connection to the web server.',
    practise: 'Try the saved-address case and watch which lookup the browser skips.',
    break: 'Disconnect the name service. Start a fresh lookup without a saved address.',
    fix: 'Reconnect the name service. Use a new website name to check that the lookup works and the page arrives.',
    validate: check('The address lookup fails and the browser has no saved address. What happens next?', ['The browser waits for an address before connecting', 'The server sends the page immediately', 'A newer browser can invent the address'], 0, 'Until a lookup or a saved entry gives an address, the browser cannot contact this server.', ["", "The server has not received a request. How could it send the page?", "A newer browser still needs a valid address to reach this server."]),
    terms: [['Packet', 'A small piece of data sent across a network.'], ['Router', 'A device that forwards data toward its destination.'], ['DNS', 'The service that looks up network addresses for names.']],
    choices: ['New website name', 'Address already saved'], run: 'Move request one step', faultLabel: 'Disconnect name service', fixLabel: 'Reconnect name service', positions: 5,
    frame: ({ input, position, fault }) => {
      const cached = input === 1;
      const result = loadPage({ ...NO_FAULTS, cachedAddress: cached, primaryResolverDown: fault, backupResolver: false });
      const stalled = result.outcome === 'dnsError' && position >= 2;
      const lookup = cached ? [
        { at: 0, label: 'Website name', caption: 'The browser checks for a saved address for this name.' },
        { at: 0, label: 'Saved address', caption: 'The saved address is still valid. The browser skips the name lookup.' },
        { at: 1, label: 'Connection request', caption: 'The router forwards a connection request to the saved server address.' },
      ] : [
        { at: 0, label: 'Website name', caption: 'The browser has a name and needs an address.' },
        { at: 1, label: 'Address question', caption: 'The router forwards the lookup from the laptop.' },
        { at: 2, label: 'Address answer', caption: 'The name service returns the web server’s address.' },
      ];
      const step = stalled ? { at: 2, label: 'Lookup failed', caption: 'The lookup gets no answer. The web server has received no page request.' } : [
        ...lookup,
        { at: 3, label: 'Page request', caption: 'The browser opens a connection to the web server and asks for the page.' },
        { at: 0, label: 'Page response', caption: 'The server sends the page back to the browser.' },
      ][position]!;
      return {
        parts: [
          part('browser', 'laptop', 'Your browser', position >= 4 && !stalled ? 'Page received' : 'Asking for shop.example'),
          part('router', 'router', 'Home router', 'Forwards requests'),
          part('dns', 'rack', 'Name service', fault ? 'Disconnected' : cached ? 'Lookup skipped' : 'Knows the server address', fault ? 'bad' : undefined),
          part('web', 'rack', 'Web server', position >= 3 && !stalled ? 'Connection open' : 'Waiting for request'),
        ],
        packet: { at: step.at, label: step.label },
        caption: step.caption,
        recovered: position === 4 && !cached && result.outcome === 'loaded',
        result: stalled ? 'Page unavailable · no address' : position >= 4 ? 'Page received' : 'Request in progress',
      };
    },
  },
  'api-testing': {
    heading: 'Send a form and read the reply',
    layout: 'route',
    see: 'A form on a website asks a service to save a new customer. You can check the service reply directly to tell whether it saved the form.',
    predict: check('The form is missing a valid email. What should happen?', ['The name should be deleted from every account', 'The form should be accepted and corrected later', 'The service should reject it and leave the records unchanged'], 2, 'A service can reject an invalid request before writing any record.', ["Validation is about this form. Existing accounts are separate records.", "Who could safely guess which address the customer meant?", ""]),
    interact: 'Send the valid form. Follow the request into the service and inspect the status and customer list.',
    understand: 'An API is an agreed way for programs to ask each other to do work. The reply has a short code and usually a description of what happened.',
    practise: 'Try the bad email. Compare the reply with the original: did a new customer appear?',
    break: 'Send the form without its test access token. The service should stop it before validating the email.',
    fix: 'Restore the test token and send a valid form again. Confirm one new customer was created for this run.',
    validate: check('A reply says 201 Created. What independent check confirms the request worked?', ['Check that the record is present with the right values', 'Send the same form until the request is faster', 'Check whether the response text is blue'], 0, 'A status code tells you what the service reports. Confirming the saved record checks the actual result.', ["", "Sending another request can create another record. Inspect the first one.", "Response styling tells you nothing about the saved fields."]),
    terms: [['Request', 'The details a client sends to ask for an action.'], ['Status code', 'A number summarising the reply.'], ['Access token', 'A value the service checks before allowing a request.']],
    choices: ['Valid email', 'Missing @ in email'], run: 'Send and inspect', faultLabel: 'Remove test token', fixLabel: 'Restore test token', positions: 3,
    frame: ({ input, position, fault }) => {
      const email = input === 1 ? 'mina.example.com' : 'mina@example.com';
      const initial = createStore();
      const { store, response } = handle(initial, {
        method: 'POST', path: '/users', headers: { 'content-type': 'application/json', ...(fault ? {} : { authorization: `Bearer ${VALID_TOKEN}` }) },
        body: JSON.stringify({ name: 'Mina', email }),
      });
      const finished = position >= 2;
      const message = response.status === 201 ? 'A new customer record was saved.' : response.status === 401 ? 'The test token is missing. It stopped before saving.' : 'The email check rejected the form. Nothing was saved.';
      return {
        parts: [
          part('form', 'file', 'Customer form', email, undefined, ['Name: Mina', fault ? 'Token missing' : 'Token included']),
          part('api', 'gate', 'Service', position >= 1 ? 'Checks permission and form values' : 'Ready for a request'),
          part('records', 'table', 'Saved customers', `${finished ? store.users.length : initial.users.length} record(s)`, undefined, (finished ? store : initial).users.map((user) => user.name)),
        ],
        packet: { at: finished ? 0 : position, label: finished ? `${response.status} ${response.statusText}` : 'New customer form' },
        recovered: finished && response.status === 201 && store.users.length === initial.users.length + 1 && store.users.at(-1)?.email === email,
        caption: finished ? message : position ? 'The service receives the form and checks it.' : 'The browser has the form ready to send.',
        result: finished ? `${response.status} ${response.statusText}` : 'Waiting for a reply',
      };
    },
  },
  'sql-tables-joins': {
    heading: 'Match a customer to an order',
    layout: 'tables',
    see: 'A shop stores people and their purchases on two lists. A receipt carries the customer number. The number tells you whose receipt it is, even when names look alike.',
    predict: check('Asha has two receipts with customer number 1. How many matched rows should include Asha?', ['One', 'Two', 'Three'], 1, 'Each matching receipt gets its own result row. Two matches mean two rows.', ["One person can appear once per matching receipt. Count the receipts.", "", "The customer row supplies details for each match. It is not an extra receipt."]),
    interact: 'Run the match. Compare the numbers on the two lists and see which rows appear together.',
    understand: 'A join pairs rows by matching values. A foreign key checks whether stored references are valid. The join works even without that check.',
    practise: 'Turn on Keep customers without orders. Confirm that Chen appears with no receipt number.',
    break: 'Add a receipt for customer 9 when there is no customer 9. Look at the order list and matched results.',
    fix: 'Select Apply the customer number rule. The simulation removes the unmatched receipt before enabling the rule. Retry receipt #104 and check whether the database accepts it.',
    validate: check('What should a left join show for a customer who has never ordered?', ['A made-up receipt', 'No customer row', 'Their customer row with no receipt values'], 2, 'A left join keeps each row from the customer table even when no receipt matches.', ["There is no receipt to supply a value. What should the empty side contain?", "The customer table is on the left. Its row is retained.", ""]),
    terms: [['Table', 'Rows of records with named columns.'], ['Key', 'A value that identifies a record.'], ['Join', 'A way to put related records together.']],
    choices: ['Only customers with orders', 'Keep customers without orders'], run: 'Match rows', faultLabel: 'Add unmatched receipt', fixLabel: 'Apply the customer number rule', retryLabel: 'Retry receipt #104', positions: 2,
    frame: ({ input, position, fault, fixed }) => {
      const ran = position > 0;
      const data = fault || (fixed && ran)
        ? applyChange('orphan', fixed)
        : { customers: CUSTOMERS, orders: ORDERS, rejected: false };
      const rows = join(input ? 'left' : 'inner', false, data.customers, data.orders);
      const checkData = integrity(data.customers, data.orders);
      let result = ran ? `${rows.length} result rows` : 'Ready to match';
      let caption = 'The match compares customer numbers. A receipt is never matched by name.';
      if (data.rejected) {
        result = 'Receipt #104 rejected';
        caption = `Customer 9 is missing. The rule blocked the new receipt. The table still has ${data.orders.length} receipts and ${checkData.orphans} unmatched receipts.`;
      } else if (checkData.orphans) {
        result = `${checkData.orphans} unmatched receipt`;
        caption = 'Receipt #104 points to customer 9. It appears in Receipts and has no match in the customer list.';
      } else if (fixed) {
        result = 'Customer number rule on';
        caption = 'The original receipts are back. Retry receipt #104 to test the rule with customer 9.';
      }
      return {
        parts: [
          part('customers', 'table', 'Customers', 'Customer number · name', undefined, data.customers.map((r) => `${r.id} · ${r.name}`)),
          part('orders', 'table', 'Receipts', 'Receipt number · customer number', fault ? 'bad' : undefined, data.orders.map((r) => `#${r.id} · customer ${r.customerId}`)),
          part('join', 'table', 'Matched results', ran ? `${rows.length} rows` : 'Run the match to see the results', ran ? 'good' : undefined, ran ? rows.map((r) => `${r.name} · ${r.orderId === null ? 'no receipt' : `#${r.orderId}`}`) : []),
        ],
        result, caption, recovered: data.rejected && checkData.orphans === 0,
      };
    },
  },
  'docker-image-vs-container': {
    heading: 'Pack an app and start copies',
    layout: 'package',
    see: 'A cookie recipe stays on the counter while you bake several trays. An image packages the app files like a kit of ingredients. A layer records what files changed in one step. Each container starts from the same kit.',
    predict: check('If you start two containers from one image, how many image recipes do you need?', ['Two', 'One', 'None'], 1, 'One image can be reused by several containers. Each container has its own running state.', ["Count the reusable recipe separately from the two running copies.", "", "Each running copy still needs a starting image."]),
    interact: 'Pack the base, tools and app files into the image, then start a container from it.',
    understand: 'An image is the reusable package. A container is a running copy with its own writable layer. Stopping the copy does not rewrite the image.',
    practise: 'Switch to two copies and start them. Check that both use the same three image layers.',
    break: 'Stop the main process in the first copy. Look at the second copy and the image.',
    fix: 'Restart the stopped copy. Check its local file count and confirm both copies are running.',
    validate: check('A container writes a file and then stops. Which statement is correct here?', ['The image now contains the file', 'The other container automatically gets the file', 'The stopped container still has its file when restarted'], 2, 'A stopped container still has its own writable layer. Removing the container would remove that layer.', ["Writing in the container changes its own writable layer.", "The other container has its own writable layer.", ""]),
    terms: [['Image', 'A saved package of app files and what the app needs.'], ['Container', 'An isolated running copy made from an image.'], ['Layer', 'A record of files added, changed or removed in one step.']],
    choices: ['Start one copy', 'Start two copies'], run: 'Pack or run the next step', faultLabel: 'Stop the first copy', fixLabel: 'Restart the stopped copy', positions: 4,
    frame: ({ input, position, fault, fixed }) => {
      const layers = ['Base image', 'App dependencies', 'App files'].slice(0, Math.min(3, position));
      let state = createLifecycle();
      const first = state.containers[0]!.id;
      state = writeFile(state, first);
      if (input) state = run(state);
      if (fault || fixed) state = crash(state, first);
      if (fixed) state = start(state, first);
      const copies = position >= 3 ? state.containers : [];
      const running = copies.filter((c) => c.status === 'running').length;
      return {
        parts: [
          part('recipe', 'file', 'App recipe', 'Files to pack', undefined, ['Base', 'Dependencies', 'App']),
          part('image', 'package', 'Image', layers.length === 3 ? 'Ready to reuse' : 'Packing layers', undefined, layers),
          ...copies.map((c) => part(c.id, 'package', `Container ${c.id}`, c.status === 'running' ? 'Running' : 'Stopped', c.status === 'running' ? 'good' : 'bad', [`${c.files} new local file(s)`])),
        ],
        caption: fault ? 'The first container stops. The saved image still exists.' : fixed ? 'The same container starts again with its own file.' : position >= 3 ? 'Both the image and its starting files stay the same. Different settings, data or network access can change how the app runs.' : 'Each step adds part of the reusable image.',
        recovered: running === 2 && copies.find(c => c.id === first)?.files === 1,
        result: position >= 3 ? `${running} running ${running === 1 ? 'copy' : 'copies'}` : `${layers.length} of 3 layers packed`,
      };
    },
  },
  'kubernetes-node-failure': {
    heading: 'Keep the app running when a machine fails',
    layout: 'cluster',
    see: 'Imagine three checkout counters in a store. You want a set number of open counters. When a counter becomes unusable, the manager needs space on another counter to replace it.',
    predict: check('One machine fails. Where can the replacement app run?', ['On a healthy machine with a free slot', 'Only on the failed machine', 'On the customer’s phone'], 0, 'The scheduler needs a reachable machine with space.', ["", "A failed machine cannot start a replacement while it is unreachable.", "The phone is a client. Which machines belong to this cluster?"]),
    interact: 'Inspect the machines and see where the small app copies, called pods, are running.',
    understand: 'A node is a machine. A pod is a unit Kubernetes schedules onto a node. A controller compares how many copies should exist with what the cluster has.',
    practise: 'Try the full-cluster case. Check the desired pod count before simulating a failure.',
    break: 'Turn off the first machine. Its pods stop serving immediately, before the control plane detects the missing heartbeat.',
    fix: 'Let the failure timer run and observe replacement placement. Use the free-slot case to confirm it can recover enough copies.',
    validate: check('Why might a replacement pod stay Pending after a failure?', ['The scheduler needs another website name', 'The old machine was in a different colour', 'The remaining machines have no free capacity'], 2, 'The controller can ask for a replacement, but the scheduler still needs a healthy machine with enough resources.', ["A website name helps clients find an app after scheduling.", "A machine label alone tells you nothing about free resources.", ""]),
    terms: [['Node', 'A machine that can run work.'], ['Pod', 'The smallest workload unit Kubernetes schedules.'], ['Heartbeat', 'A regular signal that a machine is reachable.']],
    choices: ['Leave spare slots', 'Fill all six slots'], run: 'Advance cluster time', faultLabel: 'Turn off Node 1', fixLabel: 'Wait and schedule replacements', positions: 6,
    frame: ({ input, position, fault, fixed }) => {
      let cluster = createCluster(FAST_EVICTION_SECONDS);
      if (input) {
        // Seed the remaining slots as already occupied for the comparison.
        cluster = { ...cluster, replicas: 6, nextPod: 7, pods: [...cluster.pods, ...cluster.nodes.map((n, i) => ({ id: `web-${i + 4}`, node: n.id, phase: 'running' as const }))] };
      }
      if (fault || fixed) cluster = failNode(cluster, 'n1');
      if (fixed) for (let i = 0; i < position + 2; i++) cluster = tick(cluster);
      const pending = cluster.pods.filter((p) => p.phase === 'pending');
      const live = cluster.pods.filter((p) => p.phase === 'running' && cluster.nodes.some((n) => n.id === p.node && n.up)).length;
      return {
        parts: [
          ...cluster.nodes.map((n, i) => part(n.id, 'rack', `Machine ${i + 1}`, n.up ? 'Online · 2 slots' : n.ready ? 'Offline · detection pending' : 'NotReady', n.up ? 'good' : 'bad', cluster.pods.filter((p) => p.node === n.id).map((p) => `${p.id} · ${n.up ? p.phase : 'unreachable'}`))),
          ...(pending.length ? [part('pending', 'pod', 'Waiting for capacity', 'No free slots', 'warning', pending.map((p) => p.id))] : []),
        ],
        caption: fault ? 'The failed machine stops serving. Central detection takes longer.' : fixed ? cluster.time < GRACE_SECONDS ? 'Kubernetes waits for the failure detector before replacing pods.' : 'The scheduler can place replacements only on machines with open slots.' : 'Pods sit inside machines. Spare slots allow recovery.',
        recovered: fixed && live === cluster.replicas,
        result: `${live} of ${cluster.replicas} desired pods serving · ${readyPods(cluster)} marked running · ${cluster.time}s simulated`,
      };
    },
  },
  'ci-pipelines': {
    heading: 'Send a change through the release line',
    layout: 'pipeline',
    see: 'Think of a parcel that passes inspection before shipping. A code change goes through checks, then becomes a package that can be released.',
    predict: check('A test catches a broken price calculation. What should happen to the shipment?', ['Release it, then run the test again', 'Stop it before release', 'Delete yesterday’s version'], 1, 'A failed check should block the new package before customers receive it.', ["Releasing first would expose customers to the broken calculation.", "", "The test failed on the new package. The previous release is separate."]),
    interact: 'Follow a code update from commit through tests, build and release.',
    understand: 'Continuous integration checks new changes automatically. A build turns code into an artifact. A release gate permits shipment only when required checks pass.',
    practise: 'Compare running checks one after another with running independent checks together. Compare the estimated time.',
    break: 'Inject a failing price test. Observe which stations the change can no longer reach.',
    fix: 'Apply the correction and rerun. The fix counts after the full release line passes again.',
    validate: check('When should an artifact become eligible to release?', ['When the required checks pass', 'As soon as any test starts', 'When a developer renames the file'], 0, 'A release gate checks the required results before allowing the new version to go out.', ["", "A check can start and still fail. Look for its final result.", "A new name says nothing about how the package behaved under test."]),
    terms: [['Commit', 'A saved change to the code.'], ['Artifact', 'The file or package produced by a build.'], ['Release gate', 'A rule that checks whether a change is safe to advance.']],
    choices: ['Run checks in sequence', 'Run independent checks together'], run: 'Advance the release line', faultLabel: 'Make the price test fail', fixLabel: 'Correct the price and rerun', positions: 5,
    frame: ({ input, position, fault }) => {
      const elapsed = pipeline({ cache: false, parallel: Boolean(input), e2eOnPr: true, failFast: true }).total;
      const stations = ['Commit', 'Automated checks', 'Build package', 'Integration test', 'Release'];
      const blocked = fault && position >= 1;
      const cursor = blocked ? 1 : Math.min(4, position);
      return {
        parts: stations.map((label, i) => part(`station-${i}`, i === 2 ? 'package' : i === 0 ? 'file' : 'gate', label, blocked && i === 1 ? 'Price test failed' : blocked && i > 1 ? 'Blocked' : i <= position ? 'Passed' : 'Waiting', blocked && i === 1 ? 'bad' : i === cursor ? 'active' : undefined)),
        packet: { at: cursor, label: cursor >= 2 ? 'Versioned app package' : 'Code change' },
        caption: blocked ? 'The failed test stops the change. No package is released.' : position >= 4 ? 'Required tests passed and the package can ship.' : 'The change advances after this stage completes.',
        recovered: !blocked && cursor === stations.length - 1,
        result: blocked ? 'Release blocked' : `${position >= 4 ? 'Release allowed' : 'Checks in progress'} · ${elapsed} min estimated test pipeline`,
      };
    },
  },
  rag: {
    heading: 'Find a source before answering',
    layout: 'document',
    see: 'A colleague asks how much leave they get. A handbook can answer it. Searching for the right passage before answering makes the response easier to check.',
    predict: check('The handbook changes but the search copy still holds the old paragraph. Which number might the answer use?', ['The old number', 'Always the new number', 'A number from a calendar'], 0, 'The assistant sees the passage the search copy returned. If that copy is out of date, it may quote the old policy.', ["", "Which copy does retrieval actually read?", "The answer is grounded in a handbook passage. Inspect its version."]),
    interact: 'Open the handbook, find the relevant paragraph, and send it to the simulated assistant.',
    understand: 'Retrieval means finding useful text. The found passage gives the answering system evidence. In this exercise the answer is simulated from a small sample, with no model call.',
    practise: 'Switch from leave to travel. Run the retrieval again and look for a different supporting passage.',
    break: 'Update the handbook without updating the search copy. Compare the two leave figures.',
    fix: 'Refresh the search copy and ask about leave again. Check that the answer cites the updated 24-day policy.',
    validate: check('How do you check the result after re-indexing?', ['Confirm only that words appeared', 'Compare the cited paragraph and the new answer with the latest handbook', 'Turn off search and ask twice'], 1, 'Matching the latest source and answering from it confirms both retrieval and the response.', ["An answer can contain words from an obsolete paragraph. Inspect the citation.", "", "Repeating a question without retrieval does not check the new index."]),
    terms: [['Chunk', 'One passage from a document.'], ['Index', 'The searchable copy of the passages.'], ['Citation', 'A pointer to the source used for an answer.']],
    choices: ['Ask about leave', 'Ask about travel'], run: 'Open the next part', faultLabel: 'Change the handbook to 24 days', fixLabel: 'Refresh the search copy', positions: 4,
    frame: ({ input, position, fault, fixed }) => {
      let state = createRagState(true, true);
      if (fault || fixed) state = updatePolicy(state);
      if (fixed) state = reindex(state);
      const query = input ? 'How do I book travel for a work trip?' : LEAVE_QUESTION.text;
      const hits = rank(query, indexedChunks(state)).slice(0, 2);
      const reply = answer(state);
      const leading = hits[0]?.chunk;
      const replyText = input ? leading?.text ?? 'No supporting passage' : `${reply.days ?? 'No supported number'}${reply.days ? ' days' : ''}`;
      const citation = input ? leading?.source : reply.source;
      return {
        parts: [
          part('book', 'file', 'Original handbook', `Leave: ${state.docVersion === 1 ? 18 : 24} days`, undefined, position >= 1 ? ['Leave paragraph', 'Laptop paragraph', 'Travel paragraph'] : []),
          part('retrieval', 'file', 'Search results', position >= 2 ? 'Most relevant passages' : 'Waiting for the question', fault ? 'warning' : undefined, position >= 2 ? hits.map((hit) => hit.chunk.text) : []),
          part('answer', 'file', 'Simulated answer', position >= 3 ? replyText : 'Waiting for evidence', position >= 3 ? fault ? 'bad' : 'good' : undefined, position >= 3 && citation ? [`Source: ${citation}`] : []),
        ],
        recovered: position === 3 && input === 0 && reply.outcome === 'correct' && reply.days === 24 && reply.source === leading?.source,
        caption: input ? 'The travel passage explains how to book a trip. It cannot confirm a change to the leave policy.' : fault ? 'Search still finds the old 18-day policy even though the handbook says 24.' : fixed ? 'Search now returns the updated passage. The answer cites the new policy.' : 'The selected passage supplies the number and source.',
        result: position >= 3 ? input ? 'Answer drawn from the selected travel passage' : `${reply.days ?? 'No'} days${fault ? ' · stale evidence' : ' · with source'}` : 'Building the answer',
      };
    },
  },
  'llm-inference-serving': {
    heading: 'Watch questions wait, run and stream',
    layout: 'compute',
    see: 'Imagine a translator with one desk. Requests wait for space. The translator reads each prompt before sending back an answer piece by piece.',
    predict: check('If several people ask at once and only one prompt can run, where do the other questions go?', ['Straight to the answer screen', 'Into the waiting line', 'Into the model’s weights'], 1, 'The waiting line holds requests until they can start.', ["A request needs computation before there is an answer to display.", "", "Weights store learned parameters. Which part temporarily holds incoming work?"]),
    interact: 'Follow the requests into the waiting line, model memory and streamed replies. Compare the first-token timing.',
    understand: 'Prefill is the model reading the prompt. Decode is producing the reply. Continuous batching lets the server start new work whenever an active request finishes.',
    practise: 'Switch to multiple active requests. Run the same workload and compare the first-token waiting time and output speed.',
    break: 'Reduce the simulated GPU to 16 GiB. Watch what happens when the weights no longer fit.',
    fix: 'Use smaller INT8 weights and rerun. Check that the model loads and all steady requests finish.',
    validate: check('The weights fit again. What should you check before declaring the service fixed?', ['Whether a chart looks smoother', 'Whether the server has a new name', 'Whether the same workload finishes within the target without dropping requests'], 2, 'Successful startup is only one check. Re-run the same workload and check latency, throughput and rejection counts.', ["Smooth lines can hide dropped requests. Inspect the counts.", "A server name tells you nothing about request latency.", ""]),
    terms: [['GPU', 'A device that can perform many numerical operations at once.'], ['Token', 'A small piece of text a model reads or writes.'], ['TTFT', 'Time from asking to seeing the first piece of the answer.']],
    choices: ['One active request', 'Up to four active requests'], run: 'Advance the serving run', faultLabel: 'Reduce GPU memory to 16 GiB', fixLabel: 'Load smaller model weights', positions: 4,
    frame: ({ input, position, fault, fixed }) => {
      const vram = fault || fixed ? 16 : 24;
      const r = benchmark({ ...DEFAULT_SERVING, vram, scheduler: input ? 'continuous' : 'serial', weights: fixed ? 'int8' : 'bf16' }, 'steady');
      const finished = position >= 3;
      return {
        parts: [
          part('queue', 'tokens', 'Waiting line', position >= 1 ? `Peak waiting: ${r.peakQueue}` : '12 questions arrive', undefined, position >= 1 ? Array.from({ length: r.peakQueue }, (_, n) => `Q${n + 1}`) : []),
          { ...part('gpu', 'gpu', 'Model GPU', `${r.residentGiB.toFixed(1)} GiB of ${vram} GiB budget`, r.loaded ? 'active' : 'bad', [r.loaded ? 'Model ready' : 'Model does not fit', input ? '4 active slots' : '1 active slot']), fill: Math.min(100, r.residentGiB * 100 / vram) },
          part('reply', 'tokens', 'Reply stream', finished ? `${r.completed} of ${r.sent} finished` : position >= 2 && r.loaded ? 'First tokens arriving' : 'Waiting for output', finished && r.loaded ? 'good' : undefined, r.loaded && position >= 2 ? finished ? ['first', 'reply', 'tokens'] : ['first'] : []),
        ],
        packet: { at: r.loaded ? Math.min(position, 2) : 1, label: finished && r.loaded ? 'Streamed tokens' : 'Model request' },
        caption: !r.loaded ? 'The model cannot start. There is no first token to measure.' : finished ? 'The replies finish. The two settings used the same questions.' : ['Questions arrive.', 'Requests wait until memory and a slot are available.', 'The model reads prompts and starts writing replies.'][position]!,
        recovered: finished && r.loaded && r.completed === r.sent && r.rejected === 0,
        result: !r.loaded ? 'Startup failed · insufficient memory' : finished ? `${r.ttftP95} ms p95 first token · ${r.tokensPerSecond.toFixed(1)} tokens/s · ${r.rejected} rejected` : 'Serving in progress',
      };
    },
  },
};
