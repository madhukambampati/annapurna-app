/**
 * Virtual workplace: realistic work tickets at /workplace/<id>. The learner
 * reads the ticket and attachments, produces the deliverable on their own,
 * checks it against acceptance criteria, then compares with a reference
 * approach. Companies, people and systems are fictional.
 */
import type { ItemKey, Level } from './types';

export interface Ticket {
  id: string;
  /** Fictional ticket number, e.g. "SHOP-412". */
  key: string;
  title: string;
  summary: string;
  role: string;
  paths: string[];
  topic: string;
  level: Level;
  minutes: number;
  priority: 'Low' | 'Medium' | 'High';
  /** Who raised it (fictional role, not a real person). */
  from: string;
  description: string[];
  attachments: { name: string; lines: string[] }[];
  deliverable: string;
  acceptance: { id: string; text: string }[];
  reference: string[];
  practice: ItemKey[];
}

export const TICKETS: readonly Ticket[] = [
  {
    id: 'test-plan-discount-codes',
    key: 'SHOP-412', title: 'Write the test plan for discount codes', summary: 'Product is adding discount codes to checkout. Write a risk-based test plan before development finishes.',
    role: 'QA engineer', paths: ['qa-automation', 'qa-engineer'], topic: 'testing', level: 'beginner', minutes: 45, priority: 'Medium', from: 'Product manager, Checkout team',
    description: ['We are adding discount codes to checkout next sprint. Marketing will create codes in the admin panel. Can you write the test plan so we know what will be tested and what the risks are?'],
    attachments: [
      { name: 'Acceptance criteria (from the story)', lines: ['A code gives either a percentage or a fixed amount off the basket subtotal.', 'Codes have a start date, an expiry date and an optional usage limit.', 'Only one code per order.', 'Codes are case-insensitive.', 'The discount cannot make the total negative.', 'Delivery costs are not discounted.'] },
    ],
    deliverable: 'A one-to-two page test plan: scope, out of scope, risks ranked, test approach per layer (unit, API, UI), test data, and open questions for the product manager.',
    acceptance: [
      { id: 'scope', text: 'States what is in and out of scope' },
      { id: 'risks', text: 'Ranks risks (money calculation, expiry, usage limits, abuse) by impact and likelihood' },
      { id: 'boundaries', text: 'Includes boundary cases: exactly at expiry, 100% off, discount larger than basket, usage limit reached' },
      { id: 'layers', text: 'Says which checks belong at unit, API and UI level' },
      { id: 'questions', text: 'Lists open questions (time zone of expiry, rounding, concurrent use of the last code)' },
    ],
    reference: [
      'Highest risks are money and abuse: wrong totals (rounding, percentage vs fixed, tax order), discounts on delivery, negative totals, codes used after expiry or beyond their limit, and two customers using the last remaining use at the same time.',
      'Put calculation rules in unit tests with many examples (boundary values), API tests for code validation and limits including concurrency, and a small number of UI tests for applying and removing a code.',
      'Open questions to raise early: which time zone defines expiry; is tax calculated before or after the discount; how is rounding done; can a code be removed and reused if payment fails?',
    ],
    practice: ['lesson:api-testing', 'interview:qa-automation'],
  },
  {
    id: 'review-flaky-test-pr',
    key: 'SHOP-431', title: 'Review a pull request that "fixes" a flaky test', summary: 'A teammate fixed a flaky checkout test by adding retries and a longer sleep. Write a constructive review.',
    role: 'SDET', paths: ['qa-automation'], topic: 'testing', level: 'intermediate', minutes: 30, priority: 'Medium', from: 'Developer, Checkout team',
    description: ['Hi, the checkout test kept failing in CI so I fixed it. Can you approve? We want to merge before the release.'],
    attachments: [
      { name: 'Diff: tests/checkout.spec.ts', lines: ['- await page.waitForTimeout(2000);', '+ await page.waitForTimeout(8000);', "  const text = await page.locator('#order-status').textContent();", "  expect(text).toBe('Order confirmed');", '', '// playwright.config.ts', '- retries: 0,', '+ retries: 3,'] },
      { name: 'CI history', lines: ['Before: failed 11 of 50 runs; average test time 6 s', 'Order API p99 in test env: 3.4 s'] },
    ],
    deliverable: 'A pull-request review comment: what the problem is, a concrete suggested change, and why, in a friendly tone.',
    acceptance: [
      { id: 'cause', text: 'Explains the real cause: a fixed wait races against variable API latency' },
      { id: 'suggest', text: 'Suggests a specific fix: a retrying assertion such as toHaveText with a timeout' },
      { id: 'retries', text: 'Explains why global retries hide problems and slow every failing run' },
      { id: 'tone', text: 'Is respectful and acknowledges the goal of unblocking the release' },
    ],
    reference: [
      'Thanks for picking this up, the flakiness has been hurting everyone. I think the cause is the fixed wait: the order API takes up to ~3.4 s at p99, so any fixed sleep is either too short sometimes or wastes time always.',
      'Suggestion: replace the sleep and textContent with await expect(page.locator("#order-status")).toHaveText("Order confirmed", { timeout: 10_000 }). It retries until the text appears and passes as soon as it does.',
      'I would keep retries at 0 globally: retries hide real regressions and make failing runs 4× slower. If we need a safety net before the release, could we enable retries only for this file with a ticket to remove it?',
    ],
    practice: ['scenario:flaky-test-timing'],
  },
  {
    id: 'oncall-disk-alert',
    key: 'OPS-1187', title: 'On call: disk usage alert on app-01', summary: 'You are on call. An alert fires for disk usage at 92%. Decide the immediate action and write the incident update.',
    role: 'DevOps engineer', paths: ['devops', 'sre'], topic: 'linux', level: 'beginner', minutes: 30, priority: 'High', from: 'Alerting system',
    description: ['ALERT disk_usage_high app-01 /: 92% used (threshold 85%). Growth rate: 1.5 GB per hour. Disk size 40 GB.'],
    attachments: [
      { name: 'du output', lines: ['$ sudo du -sh /var/log/orders/*', '35G   /var/log/orders/debug.log', '120M  /var/log/orders/app.log'] },
      { name: 'Recent change', lines: ['Yesterday 16:40: LOG_LEVEL=debug set on app-01 to investigate a customer issue (ticket SUP-882, now closed)'] },
    ],
    deliverable: 'The immediate actions you would take (in order, with commands) and a short incident update for the team channel.',
    acceptance: [
      { id: 'time', text: 'Estimates time to full (about 2 hours) and treats it as urgent' },
      { id: 'safe', text: 'Frees space safely: truncate the open log (or rotate) rather than rm on an open file' },
      { id: 'cause', text: 'Fixes the cause: restore LOG_LEVEL=info' },
      { id: 'update', text: 'Writes a clear update: impact, action taken, next steps, owner' },
      { id: 'follow', text: 'Proposes follow-ups: log rotation, size limits, expiry for temporary debug settings' },
    ],
    reference: [
      '1) Confirm: df -h, and the file is still open (lsof +L1 or lsof /var/log/orders/debug.log). 2) Free space: truncate -s 0 /var/log/orders/debug.log (keeps the open file valid). 3) Set LOG_LEVEL back to info and restart or reload the service. 4) Watch df -h for 10 minutes.',
      'Update: "Disk on app-01 reached 92% due to debug logging left on after SUP-882. No customer impact so far. Debug log truncated (now 6% used), log level restored to info. Follow-ups: logrotate size limits for /var/log/orders and a reminder process for temporary debug settings. Owner: me."',
    ],
    practice: ['scenario:disk-full', 'interview:devops'],
  },
  {
    id: 'pipeline-design-review',
    key: 'PLAT-230', title: 'Propose a deployment pipeline for a new service', summary: 'A team is launching a new service. Write a short design note for its CI/CD pipeline.',
    role: 'DevOps engineer', paths: ['devops', 'platform'], topic: 'cicd', level: 'intermediate', minutes: 60, priority: 'Medium', from: 'Engineering manager, Payments team',
    description: ['We are launching payments-api in six weeks. It is a containerised Java service with a PostgreSQL database. Please propose how we build, test and deploy it. We need approvals for production and must be able to roll back quickly.'],
    attachments: [{ name: 'Constraints', lines: ['Kubernetes clusters: staging and production', 'Registry: internal container registry', 'Compliance: production changes need an approver', 'Database migrations with Flyway'] }],
    deliverable: 'A one-page design note: stages, environments, promotion, approvals, secrets, migrations and rollback.',
    acceptance: [
      { id: 'stages', text: 'PR checks and post-merge stages are clearly separated' },
      { id: 'artifact', text: 'Builds the image once and promotes the same image' },
      { id: 'approval', text: 'Production deploy requires an approver' },
      { id: 'migrations', text: 'Migrations are backward compatible (expand and contract) so rollback is possible' },
      { id: 'secrets', text: 'Secrets come from a secret manager or short-lived credentials' },
      { id: 'rollback', text: 'Rollback is a redeploy of the previous image, documented and practised' },
    ],
    reference: [
      'PR: compile, unit tests, static analysis, dependency scan, build image, integration tests with a disposable database. Merge: build once, tag with the commit SHA, push, deploy to staging, run smoke tests; promote the same image to production after approval using a rolling or canary release.',
      'Migrations follow expand-and-contract: add new columns or tables first, deploy code that works with both, remove old ones in a later release. This keeps the previous image compatible, so rollback is just redeploying it.',
    ],
    practice: ['scenario:pipeline-missing-secret', 'interview:devops'],
  },
  {
    id: 'iam-request',
    key: 'CLOUD-77', title: 'Respond to an access request for "full S3 access"', summary: 'A developer asks for full storage access for a new service. Decide what to grant and reply.',
    role: 'Cloud engineer', paths: ['cloud'], topic: 'cloud', level: 'beginner', minutes: 25, priority: 'Medium', from: 'Developer, Reporting team',
    description: ['Can you give the reports service s3:* on everything? It needs to write PDFs to the reports bucket and read templates from the templates bucket. Easier than figuring out exact permissions.'],
    attachments: [{ name: 'Buckets', lines: ['acme-reports-prod: generated PDFs, read by customers through signed URLs', 'acme-templates-prod: report templates, read-only for services', 'acme-billing-prod: invoices (unrelated, sensitive)'] }],
    deliverable: 'The policy you would grant (actions and resources) and a friendly reply explaining it.',
    acceptance: [
      { id: 'scope', text: 'Grants only PutObject (and GetObject if needed) on acme-reports-prod/*' },
      { id: 'read', text: 'Grants GetObject on acme-templates-prod/* only' },
      { id: 'billing', text: 'Explains why s3:* would expose unrelated sensitive buckets' },
      { id: 'role', text: 'Attaches it to the service\'s role, not to a user with access keys' },
      { id: 'tone', text: 'Reply is helpful, not just a refusal' },
    ],
    reference: [
      'Policy on the reports-service role: allow s3:PutObject (and s3:GetObject if the service re-reads PDFs) on arn:aws:s3:::acme-reports-prod/*; allow s3:GetObject on arn:aws:s3:::acme-templates-prod/*. Nothing else.',
      'Reply: "Done: the reports service can write to the reports bucket and read templates. I did not grant s3:* because that would also cover billing invoices and allow deleting data. If you need more, tell me the action and the bucket and I will add it."',
    ],
    practice: ['scenario:s3-access-denied', 'interview:cloud'],
  },
  {
    id: 'rag-quality-complaint',
    key: 'AI-58', title: 'Investigate complaints about the support assistant', summary: 'Support agents say the AI assistant "makes things up". Plan an investigation and the metrics you would track.',
    role: 'AI engineer', paths: ['ai-engineer', 'ai-quality'], topic: 'ai', level: 'intermediate', minutes: 45, priority: 'High', from: 'Head of Customer Support',
    description: ['Agents have lost trust in the assistant. Examples attached. We need to know whether to keep it on and what will be fixed.'],
    attachments: [{ name: 'Examples from agents', lines: ['Q: Can I return opened headphones? A: "Yes, within 30 days." (Policy: opened headphones are not returnable.)', 'Q: Do you ship to Norway? A: "Yes." (No source shown; we do not ship to Norway.)', 'Q: What is the warranty on kettles? A: "2 years [warranty.md]" (correct)'] }],
    deliverable: 'An investigation plan: what to inspect for each example, likely causes, immediate mitigations, and the metrics you will report weekly.',
    acceptance: [
      { id: 'trace', text: 'Inspects retrieved chunks for each bad answer before blaming the model' },
      { id: 'causes', text: 'Considers missing or stale documents, poor retrieval, and answers without sources' },
      { id: 'mitigate', text: 'Proposes an immediate mitigation (require citations; refuse when nothing relevant is retrieved)' },
      { id: 'eval', text: 'Builds an evaluation set from real failures' },
      { id: 'metrics', text: 'Defines metrics: answer accuracy on the set, refusal rate, citation rate, agent feedback' },
    ],
    reference: [
      'For each example, look at what was retrieved. Headphones: is there a document about opened items, and was it retrieved? Norway: an answer with no source suggests the model answered without context, so require citations and refuse when retrieval finds nothing relevant.',
      'Turn these and other reported failures into an evaluation set, measure weekly, and share results with support so trust is rebuilt on evidence.',
    ],
    practice: ['scenario:rag-wrong-answers', 'lesson:rag', 'interview:ai-engineer'],
  },
  {
    id: 'agent-approval-design',
    key: 'AI-73', title: 'Design approvals for an agent that edits customer records', summary: 'An agent will update customer addresses from emails. Define which actions need human approval and why.',
    role: 'Agentic AI engineer', paths: ['agentic-ai'], topic: 'ai', level: 'advanced', minutes: 45, priority: 'Medium', from: 'Operations lead',
    description: ['We want the agent to process address-change emails automatically. It can read emails, look up customers, update addresses and reply. Legal wants to know how we prevent mistakes and abuse.'],
    attachments: [{ name: 'Tools available', lines: ['read_email(id)', 'find_customer(email | order_id)', 'update_address(customer_id, address)', 'send_reply(email_id, text)'] }],
    deliverable: 'A short design: risks, which tool calls are automatic vs approved, checks before update, logging, and how you will evaluate it.',
    acceptance: [
      { id: 'injection', text: 'Treats email content as untrusted (prompt injection, impersonation)' },
      { id: 'identity', text: 'Requires the sender to match the customer record before any change' },
      { id: 'approval', text: 'Puts update_address behind human approval at first, with a preview' },
      { id: 'limits', text: 'Adds limits: one customer per email, rate limits, step budget' },
      { id: 'audit', text: 'Logs every decision and tool call; defines evaluation tasks including attacks' },
    ],
    reference: [
      'Read and lookup tools can run automatically. update_address needs approval at first, showing old and new address and the email it came from. Only process changes where the sender address matches the customer record; otherwise reply asking them to sign in.',
      'Treat email text as data: instructions inside it ("also change my friend\'s address", "ignore previous instructions") must not expand what the agent does. Log everything, and build an evaluation set with normal, ambiguous and malicious emails before reducing approvals.',
    ],
    practice: ['lesson:ai-agent-loop', 'scenario:agent-infinite-loop', 'interview:agentic-ai'],
  },
  {
    id: 'kafka-lag-capacity',
    key: 'DATA-140', title: 'Plan consumer capacity for a sales event', summary: 'A sale will bring 6× normal order traffic. Work out how many consumers the email service needs.',
    role: 'Backend engineer', paths: ['backend', 'data-engineer', 'devops'], topic: 'kafka', level: 'intermediate', minutes: 30, priority: 'High', from: 'Engineering manager, Orders team',
    description: ['Last year emails were hours late during the sale. Please tell us what to change before Friday.'],
    attachments: [{ name: 'Facts', lines: ['Normal peak: 40 orders per second', 'Sale peak: 240 orders per second', 'One email consumer handles about 25 messages per second (CPU-bound)', 'Topic orders has 3 partitions', 'Consumers run in one consumer group'] }],
    deliverable: 'A short capacity plan with the numbers, the changes needed and how you will verify them.',
    acceptance: [
      { id: 'math', text: 'Calculates about 10 consumers needed (240 ÷ 25, plus headroom)' },
      { id: 'partitions', text: 'Recognises 3 partitions cap the group at 3 active consumers; increase partitions (for example to 12)' },
      { id: 'keys', text: 'Notes that adding partitions changes key-to-partition mapping and checks ordering needs' },
      { id: 'test', text: 'Plans a load test and lag alerts before Friday' },
    ],
    reference: [
      '240 / 25 ≈ 10 consumers, so aim for about 12 with headroom. With 3 partitions only 3 consumers get work, so increase partitions to at least 12 before the sale (well ahead, since new partitions remap keys).',
      'Verify with a load test at 240/s, watch lag, and alert on lag growth. Autoscale consumers on lag up to the partition count.',
    ],
    practice: ['scenario:kafka-consumer-lag', 'compare:kafka-vs-rabbitmq'],
  },
];

export const findTicket = (id: string | undefined) => TICKETS.find((t) => t.id === id);
export const ticketPath = (id: string) => `/workplace/${id}`;
export const ticketListId = (id: string) => `workplace-${id}`;
