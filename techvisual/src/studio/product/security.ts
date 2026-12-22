import { bars, choice, model, pct, stage, tone } from './shared'

export const scan = model({
  id: 'security-scan', sim: 36, title: 'Can we release the generated app?', minutes: 21, level: 'Production',
  concepts: ['AI-generated code validation', 'Security scan coverage', 'Software composition analysis', 'Static application security testing', 'SBOM', 'CVE and CVSS', 'Secure deployment', 'DevSecOps'],
  definition: 'A security review checks what a build could expose or let someone change. Coverage tells you which parts you examined.',
  purpose: 'A developer used an AI tool to build a report reader. Decide what the team can safely say after a scanner reports zero findings.',
  analogy: 'Checking a shop’s front door tells you little about keys left at the loading dock. List each entrance and the test it needs.',
  mechanics: [
    'Write the release rule first. This team requires a code scan, a component review, a deployment settings check and a test that a reader cannot change a report. An untested area is unknown.',
    'Static application security testing (SAST) checks code without running it. Our rule looks for embedded credentials. Missing a real permission flaw illustrates a false negative. A warning about a component absent from the shipped app is a false positive for that app.',
    'A software bill of materials (SBOM) lists the components in a build. Software composition analysis (SCA) compares components with advisories. Match the package, version, affected feature and where it runs. Here the deployed reader uses its parser on every report.',
    'A CVE identifies a published vulnerability. CVSS describes severity under stated conditions. Evaluate exposure, available fixes, actual use and business harm before deciding urgency. This exercise uses a fictional warning with no CVE number.',
    'Continuous integration (CI) runs checks on each proposed change. Keep credentials out of untrusted builds, restrict the deploy job, rebuild after a fix and repeat the checks on the same candidate. Require approval, monitor denied writes after rollout and prepare a rollback.'
  ],
  example: 'The fictional Paperleaf advisory covers versions 1.0–1.4. The application ships one parser. A test helper also mentions 1.3, which can mislead a name-only scan even after the product moves to 1.5.',
  mistake: 'A clean scan can coexist with a missing test. State what ran, what was excluded and which exact release was checked.',
  tradeoff: 'Reviewing the shipped artifact takes time. A narrow first pass is useful feedback during coding. Preserve the full check before release, and review build-only tools separately.',
  task: 'Start with the source scan. Predict the number of hidden faults. Enable each additional check and find the evidence for each blocker. Upgrade just the parser and explain the remaining warning.',
  repair: 'Run all four checks. Use the patched parser, private deployment and owner policy. Confirm the fixture warning is scoped, the denied write leaves the record intact and no items remain untested.',
  controls: [
    choice('scope', 'Checks to run', 'Source only', '+ Package inventory', '+ Deployment settings', '+ Permission test (all four)'),
    choice('parser', 'Shipped Paperleaf', '1.3 · affected', '1.5 · patched'),
    choice('config', 'Report storage', 'Public by default', 'Private by default'),
    choice('policy', 'Generated write check', 'Signed in', 'Signed in and owns report')
  ],
  initial: { scope: 1, parser: 0, config: 1, policy: 0 },
  broken: { scope: 0, parser: 0, config: 0, policy: 0 },
  fixed: { scope: 3, parser: 1, config: 1, policy: 1 },
  run(v) {
    const scope = v.scope!
    const version = v.parser ? '1.5' : '1.3'
    const inventory = scope >= 1
    const checkedConfig = scope >= 2
    const tested = scope === 3
    const issues = [
      { check: 'Source', issue: 'Embedded key', present: false },
      { check: 'Packages', issue: 'Affected parser', present: v.parser === 0 },
      { check: 'Settings', issue: 'Public storage', present: v.config === 0 },
      { check: 'Permissions', issue: 'Reader edit', present: v.policy === 0 }
    ]
    const blockers = issues.slice(0, scope + 1).filter(item => item.present)
    const missed = issues.slice(scope + 1).filter(item => item.present)
    const ok = tested && !blockers.length
    const result = ok ? 'All four required checks passed. Submit this build and the scoped advisory evidence for release review.'
      : `Hold. ${blockers.length} confirmed, ${3 - scope} untested. ${missed.length ? 'The exercise reveals hidden defects in unchecked areas.' : 'Review the table before rebuilding.'}`
    const metrics = { 'Checks run': `${scope + 1}/4`, 'Confirmed': blockers.length, 'Hidden faults': missed.length, 'Unchecked': 3 - scope }
    return {
      ok, result, metrics,
      frames: [
        stage('Source scanner', 'Check the generated source for embedded keys.', 'An environment variable is a named setting. Here it is read by a private server process. Anything copied into browser code can be read by visitors.', { 'Key findings': 0, 'Scope': 'Source files only' }, { tone: 'warn', code: 'server reads REPORT_STORE from a protected setting' }),
        stage('Component review', inventory ? 'Compare the build inventory with the advisory.' : 'Package check skipped.', inventory ? 'The helper exists only in the test folder. Investigate it separately. The deployed parser is affected only in the listed range.' : 'Source checks do not inventory packages.', { 'Parser': inventory ? version : 'Unknown', 'Raw matches': inventory ? (v.parser ? 1 : 2) : 'Unknown', 'Test-only matches': inventory ? 1 : 'Unknown' }, { tone: inventory ? tone(!!v.parser) : 'warn' }),
        stage('Deployment', checkedConfig ? 'Read the storage policy from this build.' : 'Settings check skipped.', 'Public access can expose private reports even if the application checks sign-in. Deny by default.', { 'Storage': checkedConfig ? (v.config ? 'Private' : 'Public') : 'Unknown' }, { tone: checkedConfig ? tone(!!v.config) : 'warn' }),
        stage('Behaviour test', tested ? 'A signed-in reader tries to edit another person’s report.' : 'The permission test never ran.', 'Authentication verifies identity. Authorization checks the right to edit this particular object. Compare the saved version as well as the response.', { 'Before': 7, 'Reply': !tested ? 'Untested' : v.policy ? '403 denied' : '200 accepted', 'After': !tested ? 'Unknown' : v.policy ? 7 : 8 }, { tone: tested ? tone(!!v.policy) : 'warn' }),
        stage('Release review', result, 'The exercise knows the seeded faults. A real team must treat unchecked areas as unknown. Four checks cover only this policy.', metrics, { tone: tone(ok), bars: bars(4, { 'Required': 4, 'Executed': 1 + scope, 'Confirmed faults': blockers.length, 'Hidden faults': missed.length }) })
      ],
      table: { headers: ['Area', 'Risk', 'Reported', 'Simulation truth'], rows: issues.map(({ check, issue, present }, i) => [check, issue, i > scope ? 'Unchecked' : present ? 'Block' : 'Clear', present ? 'Present' : 'Absent']) }
    }
  },
  questions: [
    { prompt: 'A source scan passes. The storage policy and reader permissions were never checked. What can you announce?', options: ['Ready to launch', 'No embedded key found in the scanned source', 'Two defects confirmed'], answer: 1, feedback: ['Two required areas are still unknown.', 'This statement names the evidence and its scope.', 'Missing tests indicate uncertainty. They cannot establish the defect count.'] },
    { prompt: 'A warning still lists version 1.3 after an upgrade. Which evidence settles whether the released reader uses it?', options: ['The build inventory and runtime path', 'The severity number alone', 'The top entry in the source manifest'], answer: 0, feedback: ['Match the exact shipped versions and confirm the affected feature can run.', 'Severity cannot identify what was deployed.', 'A nested dependency or test copy can differ from the direct declaration.'] },
    { prompt: 'After fixing the access rule, which validation provides the most useful evidence?', options: ['Ask the AI whether the edit is safe', 'Check only the new setting name', 'Repeat allowed and denied writes, inspect storage and rerun all gates'], answer: 2, feedback: ['An explanation may overlook the same mistake.', 'A setting can be ignored by the running code.', 'Positive and negative tests catch both overblocking and unauthorised changes.'] }
  ],
  interview: { prompt: 'How would you communicate a green scan and an untested permission rule?', answer: 'Name the build, list the executed checks and call the permission result unknown. Block release under this rule. Give the service owner a test for both users and require unchanged storage after denial. Report the rerun separately.', followUp: 'What evidence would justify dismissing a warning only for the shipped image?' },
  sources: [
    ['NIST · Secure Software Development Framework', 'https://csrc.nist.gov/pubs/sp/800/218/final'],
    ['NTIA · Minimum elements of a software bill of materials', 'https://www.ntia.gov/report/2021/minimum-elements-software-bill-materials-sbom'],
    ['FIRST · CVSS v4.0', 'https://www.first.org/cvss/v4.0/specification-document'],
    ['OWASP · Source code analysis tools', 'https://owasp.org/www-community/Source_Code_Analysis_Tools']
  ]
})

export const access = model({
  id: 'access-policy', sim: 0, title: 'Who may approve an AI action?', level: 'Advanced', minutes: 17,
  concepts: ['Secure API design', 'Authentication', 'Authorization', 'OAuth', 'JWT', 'RBAC', 'Least privilege', 'Human approval', 'AI application security', 'OWASP'],
  definition: 'An access policy is the rule a service uses to decide who can do what to each record.',
  purpose: 'An AI assistant prepares a change to a customer’s spending limit. Make the service enforce the rule even when the assistant asks for an action it should never perform.',
  analogy: 'A staff badge opens the building. A named supervisor must still countersign a change to the safe limit.',
  mechanics: [
    'Authentication checks identity. OAuth lets an application obtain limited access to a service. A JSON Web Token (JWT) is one possible token format. A service using signed tokens verifies the signature, trusted issuer, intended recipient, validity period and allowed operation. Reading the text alone proves nothing.',
    'Role-based access control (RBAC) gives permissions to roles such as reviewer or editor. Least privilege means granting only required rights. Check the target account too. OWASP lists broken access control as an important web risk.',
    'Validate the requested value on the server. Require an independent human decision bound to this action, amount and record. Reject changed or expired approvals and recheck the current record before writing. The language model cannot approve its own request.',
    'HTTPS protects traffic in transit. A server can send security headers such as Content Security Policy to restrict scripts. Cross-Origin Resource Sharing (CORS) tells browsers when another origin may read a response. A service must still enforce its policy on each request.'
  ],
  example: 'Only a verified editor in the account’s team with a matching sign-off may set a limit of 1 to 500 units. All seven fixtures start at 80 units.',
  mistake: 'A hidden button leaves the service responsible for validating requests. A single valid token can still belong to a reader or another team.',
  tradeoff: 'Manual review slows changes. Reserve it for high-impact operations. Invalid identity, permission and data must always block writes.',
  task: 'Run the same request against seven independent accounts. Compare the intended changes with the saved records. Which unauthorised actions would a role-only policy allow?',
  repair: 'Validate the number and require account membership and matching approval. Verify one allowed change and six unchanged records.',
  controls: [
    choice('access', 'Server rule', 'Identity only', 'Identity and role', 'Identity, role and account'),
    choice('input', 'Amount', 'Trust the model', 'Require 1–500 whole units'),
    choice('review', 'Human review', 'Skip review', 'Any sign-off', 'Match record and amount'),
    { key: 'amount', label: 'Valid proposed limit', min: 100, max: 500, step: 50, unit: 'units' }
  ],
  initial: { access: 1, input: 1, review: 1, amount: 150 },
  broken: { access: 0, input: 0, review: 0, amount: 150 },
  fixed: { access: 2, input: 1, review: 2, amount: 150 },
  run(v) {
    const fixtures = ['Allowed', 'Expired identity', 'Reader', 'Other team', 'Outside limit', 'Changed after review', 'No reviewer']
    const rows = fixtures.map((label, i) => {
      const amount = i === 4 ? 501 : v.amount!
      const denied = i === 1 ? 'Identity' : i === 2 && v.access! >= 1 ? 'Role'
        : i === 3 && v.access === 2 ? 'Account' : v.input && amount > 500 ? 'Amount'
        : i === 5 && v.review === 2 ? 'Review' : i === 6 && v.review ? 'Missing approval' : ''
      const changed = !denied
      return { label, amount, denied, changed, correct: changed === (i === 0) }
    })
    const writes = rows.filter(r => r.changed).length
    const ok = writes === 1
    const metrics = { 'Allowed changes': 1, 'Saved changes': writes, 'Wrong writes': writes - 1, 'Cases correct': pct(8 - writes, 7) }
    const result = ok ? 'One authorised change. Six denials left the original records untouched.' : `Hold. ${writes - 1} changes bypass the required policy. Check each saved value.`
    return {
      ok, result, metrics,
      frames: [
        stage('Test setup', 'Restore seven fictional accounts.', 'Each case changes just one condition so the reason for a failure is visible.', { 'Original limit': 80, 'Requested': v.amount!, 'Invalid test': 501 }),
        ...rows.map(({ label, denied, changed, amount, correct }, i) => stage(label, denied ? `Blocked by ${denied.toLowerCase()} check.` : `Stored ${amount} units.`, [
          'A valid control guards against a policy that simply denies everything.',
          'Expired credentials fail before business rules run.',
          'A reader has permission to view only.',
          'This editor belongs to a different account. Check record ownership.',
          'Even an approved request must obey the 500-unit ceiling.',
          'The reviewer signed for 90 units. This proposal changed, so seek fresh approval.',
          'Nobody reviewed this request. A human sign-off must exist before it can be compared.'
        ][i]!, { 'Expected': i === 0 ? 'Allow' : 'Deny', 'Proposed': amount, 'Before': 80, 'After': changed ? amount : 80 }, { tone: tone(correct) })),
        stage('Policy review', result, 'In production, verify identity independently, record a minimal audit event and protect against changes between approval and execution.', metrics, { tone: tone(ok), bars: bars(7, { 'Expected writes': 1, 'Actual writes': writes }) })
      ],
      table: { headers: ['Case', 'Rule expects', 'Saved limit', 'Result'], rows: rows.map((r, i) => [r.label, i ? 'Deny' : 'Allow', r.changed ? r.amount : 80, r.correct ? 'Pass' : 'Fail']) }
    }
  },
  questions: [
    { prompt: 'An editor has a valid token for a different customer team. What must the service verify?', options: ['Button visibility', 'Access to the target account', 'Model confidence'], answer: 1, feedback: ['A page control does not enforce server policy.', 'Permission must cover this record.', 'A confident proposal can still cross account boundaries.'] },
    { prompt: 'Approval covered 90 units. The assistant submits 150. What now?', options: ['Accept because both values are positive', 'Accept over HTTPS', 'Obtain approval for the new amount'], answer: 2, feedback: ['A range check cannot grant approval.', 'Encrypted transport cannot authorise a changed proposal.', 'Bind approval to the exact change and reject mismatches.'] }
  ],
  interview: { prompt: 'Where would you enforce policy if a model chooses the tool?', answer: 'The receiving service verifies identity, scope, account access, inputs and independent approval. Keep tools narrowly scoped. Compare the requested action with the saved record and audit the decision without credentials.', followUp: 'How would you test a change to the record while approval is pending?' },
  sources: [
    ['OWASP · Authorization cheat sheet', 'https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html'],
    ['OWASP · REST security', 'https://cheatsheetseries.owasp.org/cheatsheets/REST_Security_Cheat_Sheet.html'],
    ['IETF · OAuth 2.0 framework', 'https://www.rfc-editor.org/rfc/rfc6749'],
    ['OWASP · Excessive agency', 'https://genai.owasp.org/llmrisk/llm062025-excessive-agency/']
  ]
})
