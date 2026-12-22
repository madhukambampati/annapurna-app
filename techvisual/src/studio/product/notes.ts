// Each entry pairs an explanation with a worked prediction. Examples are fictional.
export const notes: Record<string, [string, string]> = {
  'Test design': [
    'A test case names a starting point, an action and an observable result. Designing a useful set means choosing cases that could distinguish correct behaviour from likely mistakes.',
    'Predict a member’s bill at 50 credits. Change the rule from “at least” to “more than”. Expect 40 under the agreed rule and 50 under the change. Keep this case because the difference is observable.'
  ],
  'Boundary value analysis': [
    'A boundary separates inputs that should produce different results. Mistaking the last accepted value for the first rejected one often breaks exactly one case.',
    'If a form accepts one through nine tickets, try 0, 1, 9 and 10. Expect reject, accept, accept, reject. Testing just 5 would leave both endpoints uncertain.'
  ],
  'Equivalence partitioning': [
    'Group inputs that the rule should handle alike. One example can represent many similar inputs for an initial check. A hidden special case can still escape.',
    'Group whole ages for an 18–65 rule. Try 12, 40 and 80. Expect only 40 accepted. Then test 65 because a mistaken strict comparison would pass all three representatives.'
  ],
  'Decision tables': [
    'A decision table gives one expected action for each relevant combination of conditions. It exposes missing rules when two conditions are true together.',
    'Members save 10%, coupons save 15%, and the larger discount wins. Write the neither, member, coupon and both cases. The rates are 0, 10, 15 and 15%. Adding them would violate the rule.'
  ],
  'State transition testing': [
    'The same action can mean something different after a previous event. Track the state before an action, the allowed next state and any side effect.',
    'Replay Pay on pending, paid and cancelled orders. Expect one new receipt only for pending. The other two must keep their previous state because another charge is forbidden.'
  ],
  'Exploratory testing': [
    'Exploratory testing uses each observation to choose the next question. A short mission such as “Can a retry charge twice?” keeps the exploration focused.',
    'Begin with one submission, then repeat the click before reopening the order. Compare request count and saved rows. If they disagree, isolate timing or reused data and record the smallest reproducible sequence.'
  ],
  'Regression testing': [
    'After a change, regression tests check whether previously working behaviour broke. Retesting a specific fix confirms that particular fault was addressed.',
    'Repair a double discount and rerun the original basket plus guest and threshold cases. Expect 40 for a member at 50 and 50 for a guest. A fix that removed all discounts would fail the member check.'
  ],
  'Contract testing': [
    'A contract specifies what a caller can send and what a service promises in return. Checking the agreement catches incompatible changes before combining whole systems.',
    'Remove the promised order identifier from a fictional successful reply. A status-only check still passes. A contract check must fail because the caller cannot locate the receipt.'
  ],
  'Integration testing': [
    'An integration test connects components that normally exchange data. It reveals mistakes each component can miss when tested alone.',
    'Switch from a stub to API and storage. Let the service say “paid” without writing. Expect zero rows despite a successful reply. The missing connection becomes observable only at the storage boundary.'
  ],
  'End-to-end testing': [
    'A complete journey follows a user action through connected components to an outcome the user can verify. It catches gaps between otherwise working parts.',
    'Submit twice, restart and reopen order R7. Require a visible paid order and one stored receipt. A page that simply remembered the first reply would lose it after restart.'
  ],
  'API testing': [
    'An application programming interface (API) is an agreement for programs to exchange requests and results. Tests check accepted inputs, rejected inputs and effects.',
    'Try a valid order and a zero quantity. Expect a receipt only for the valid request. A rejection that still inserts a row violates the rule even with the expected response code.'
  ],
  'Database validation': [
    'Database validation compares stored records against a business rule after a change. Count, identity and values all matter.',
    'Begin with two customers and edit one limit. Read both records again. Exactly one value should change on the intended account. A row count alone could miss an edit to the wrong customer.'
  ],
  'Test doubles': [
    'A test double is a substitute for another component. It makes an expensive, slow or unreliable dependency controllable during a test.',
    'Replace the service with a supplied paid receipt. Expect the screen to handle the reply, while the evidence for storage remains unknown. Restore the service before claiming the order was saved.'
  ],
  'Mocking': [
    'A mock can verify an expected interaction, such as calling a sender once with the right receipt identifier. This is useful when the call itself matters.',
    'Expect one request for R7 and click twice. The call expectation fails even when the service saves a single receipt. This separates extra network work from duplicate effects.'
  ],
  'Stubbing': [
    'A stub supplies a chosen answer so a caller can be tested under a predictable condition, including rare errors.',
    'Imagine a stub that always returns “service unavailable”. The screen should keep the cart and show a retry option. The result tests error handling and provides no evidence about real service uptime.'
  ],
  'Assertions': [
    'An assertion is a check that fails when an observation differs from the expected outcome. A good one points directly to the violated rule.',
    'A service returns success for R8 when the request was R7. Compare the returned identifier with R7. The test must fail even though the reply looks successful.'
  ],
  'Test coverage': [
    'Coverage describes which parts of a defined set were exercised. A statement can run without a test verifying its effect.',
    'Run the strict threshold candidate using only a member spending 30. The price code runs and passes. Add 50 and observe the new failure because the set now covers equality.'
  ],
  'Mutation testing': [
    'A mutation is a small deliberate change to a program. A test suite detects it when an assertion fails on the changed program but passes on the original.',
    'Use three deliberate changes and detect two. The score is 2 divided by 3, about 67%. Inspect the survivor. If only one item is ever tested, first-item-only pricing may look correct.'
  ],
  'Property-based testing': [
    'A property describes a rule for many generated inputs. Saving the smallest failing example helps the team reproduce a surprising result.',
    'Generate the 100 single-price baskets and require savings of zero or ten. Double discounts violate the property at amounts 50 through 100, giving 51 failures. Always charging full price would satisfy this property.'
  ],
  'Metamorphic testing': [
    'A metamorphic relation predicts how outputs should relate when inputs change in a controlled way. It is useful when the exact answer is hard to calculate.',
    'Swap the two prices in a basket. The total should stay the same because order is irrelevant. The first-item-only candidate returns 30 and 20, exposing an error without first computing the correct bill.'
  ],
  'Flaky test diagnosis': [
    'An intermittent failure appears on some runs. Separate an unreliable check from a product that sometimes produces the wrong result by examining independent evidence.',
    'Compare the receipt time with the assertion time and count saved rows. A receipt appearing after a premature check suggests timing. Two saved charges for one request require a product investigation even after a green rerun.'
  ],
  'Test data management': [
    'Fixtures are the records and settings a test begins with. Creating isolated fixtures prevents earlier runs from creating a misleading success or failure.',
    'Run the missing-write service against a previously paid order. One row remains. Repeat from pending and observe zero rows. The original row concealed the defect.'
  ],
  'Risk-based testing': [
    'Risk combines how likely a failure is with how much harm it would cause. High-impact failures can justify attention even with few observations.',
    'Compare one duplicate charge in five trials with five harmless spacing errors. Prioritise charge investigation because customers lose money. The small sample gives an observed rate. More runs are needed to estimate future frequency.'
  ],
  'CI/CD quality gates': [
    'A quality gate is a rule that stops a change moving toward release when required evidence is missing or unacceptable. Teams define the rule before reviewing the build.',
    'Require four checks, then run only three clean ones. The decision stays on hold. A missing permission test leaves an entire class of changes unverified.'
  ],
  'Production validation': [
    'After a controlled release, verify actual service outcomes and compare them with agreed limits. Keep a safe way to halt or reverse the rollout.',
    'Plan a small pilot after a permission fix. Compare allowed success and denied writes against the prior build. Stop if a denied operation changes data. Healthy response times cannot cancel that harm.'
  ],
  'AI-generated code validation': [
    'Generated code can repeat an incorrect assumption across implementation and tests. Derive expected results from an independent source such as an agreed business rule.',
    'Review the strict comparison with a member at exactly 50. The generated candidate charges 50. The written rule requires 40. Keep this counterexample and rerun it after the fix.'
  ],
  'OWASP fundamentals': [
    'The Open Worldwide Application Security Project (OWASP) publishes guidance on application risks. Its Top 10 is an awareness list. A team turns each relevant category into a specific requirement and test.',
    'Take broken access control. Write “An editor may update only their team’s record.” The other-team fixture must remain at 80. This observable test is stronger evidence than a tick beside a category.'
  ],
  'Secure coding': [
    'Secure coding makes safe behaviour the default even when input is mistaken or unexpected. Keep data separate from executable instructions and reject forbidden changes before writing.',
    'Inspect the approved request for 501 units. The stored value should stay 80 because the application limit is 500. Approval does not make an out-of-range amount valid.'
  ],
  'Secret management': [
    'A secret is a value that grants access. Limit who can read it, avoid putting it into public builds or logs, and plan how to replace and revoke it.',
    'A private key was copied from a build variable into browser JavaScript. Treat it as disclosed. Revoke or rotate it, inspect usage and move the operation behind a protected service. Renaming the variable cannot recover secrecy.'
  ],
  'Dependency management': [
    'A dependency is a component supplied by another package. Record the exact versions used, including packages brought in by other packages, so updates can be reviewed and reproduced.',
    'Compare the direct package list with a release inventory showing an older nested parser. Keep the finding open until all affected runtime copies are addressed. Updating only the top entry can leave one in use.'
  ],
  'Software supply chain security fundamentals': [
    'The software supply chain covers source, dependencies, build tools and delivery. Provenance records where an artifact came from and how it was produced.',
    'Compare an approved build digest with the one about to ship. A mismatch should stop deployment even if the name matches. The prior tests apply only to the verified build.'
  ],
  'SBOM': [
    'A software bill of materials (SBOM) is a structured component inventory for a specific product version. It supports quick impact checks when a new warning appears.',
    'Look up the parser by package and version in the deployed inventory and compare it with the build. An omitted nested copy makes the inventory incomplete. Record the gap before clearing an advisory.'
  ],
  'Security advisory interpretation': [
    'An advisory describes an affected component, version range, operating conditions and possible remedies. The same warning can mean different things for test tools and deployed software.',
    'The fictional advisory covers 1.0 through 1.4. A shipped 1.5 plus a 1.3 test helper explains one raw match. Scope that finding to the helper and review its build risk separately.'
  ],
  'CVE and CVSS fundamentals': [
    'A Common Vulnerabilities and Exposures (CVE) identifier names a public vulnerability. The Common Vulnerability Scoring System (CVSS) describes severity under stated conditions. Risk also depends on actual exposure and impact.',
    'Compare an urgent warning on an absent component with a lower-scored flaw in an exposed customer workflow. Verify the inventory and prioritise the reachable risk. Severity alone cannot show which software runs.'
  ],
  'Static application security testing': [
    'Static application security testing examines code without executing it. A rule can flag a risky pattern while missing a business rule that requires knowledge of who owns a record.',
    'Scan the source alone, then run the reader edit on the signed-in-only candidate. The key scan stays clean while the report changes. The missing permission rule needs a different test.'
  ],
  'Software composition analysis': [
    'Software composition analysis matches component information with known advisories. A match is a prompt to check version, use and exposure in the artifact under review.',
    'Run package checks on the affected parser. Compare the two raw matches with the single runtime issue. An additional test-helper match should be tracked separately from runtime risk.'
  ],
  'Security headers': [
    'Security headers are instructions delivered with an HTTP response. A Content Security Policy can restrict which scripts the browser may execute. Other headers can constrain framing or enforce future secure connections.',
    'Imagine a strict script policy and an API that permits every signed-in user to edit. The reader still succeeds because the server omitted its permission check. Test the two protections separately.'
  ],
  'CORS': [
    'Cross-Origin Resource Sharing (CORS) governs when a browser lets code from one origin read a response from another. Some requests reach the server even when the browser hides the reply.',
    'A page reports a CORS error after submitting an edit. Before repeating it, inspect the server record. A completed change is possible because inability to read the reply does not prove the request failed.'
  ],
  'HTTPS': [
    'HTTPS uses a protected connection to limit reading or alteration of traffic in transit and authenticate the server. It cannot decide whether a customer may change a particular record.',
    'Send the changed-amount fixture through the fictional protected channel. The service still needs to reject it. Transport protection preserves the submitted value, including an unauthorised one.'
  ],
  'Authentication': [
    'Authentication establishes who or what is calling. A service checks credentials against a trusted authority and rejects invalid or expired identity evidence.',
    'Inspect the expired session case. Expect the first check to stop it with the record unchanged. A matching amount and a favourable role cannot restore expired identity evidence.'
  ],
  'Authorization': [
    'Authorization checks whether this caller may perform this operation on this object. Someone may be allowed to read a report yet lack permission to edit it.',
    'Run the same signed-in reader request under identity-only and owner-aware rules. The version must remain 7 after denial. A successful login alone cannot justify an edit.'
  ],
  'OAuth and JWT fundamentals': [
    'OAuth is a framework for delegating limited access. A JSON Web Token (JWT) is one way to represent claims. A service accepting signed JWTs must validate the expected issuer, signature, intended audience and lifetime before checking permissions.',
    'A signed token was issued for a billing service but arrives at a report service. Reject it because the intended audience differs. Reading the claims alone cannot verify authority.'
  ],
  'Role-based access control': [
    'Role-based access control (RBAC) groups allowed actions by responsibility. Granting the editor role can allow edits while a reader role grants viewing only.',
    'Compare a reader and an editor from a different team. A role-only rule blocks the reader but still allows the wrong editor. Add a record-level team check to catch both cases.'
  ],
  'Least privilege': [
    'Least privilege means giving each person or service only the actions, scope and time required. Narrow grants reduce the possible damage from a mistake.',
    'A reporting assistant needs to read one team’s reports. Remove write access and limit it to that team. Its reads should work while both an edit and a different-team read are denied.'
  ],
  'Input validation': [
    'Input validation checks a request against permitted types, formats, ranges and business rules. Enforce it on the receiving service even when the interface also checks inputs.',
    'Try 500 and 501 units for an otherwise valid change. The maximum should be accepted and the next value denied. Verify the second stored record stays at 80.'
  ],
  'Secure API design': [
    'A secure API authenticates callers, checks rights to each target, validates requests and reports failures without exposing private implementation details. A denied request should leave no business side effect.',
    'Compare a successful editor action and an out-of-team edit. Verify the right record changed once and the denied record never changed. Checking status alone could miss a write before rejection.'
  ],
  'Data privacy': [
    'Data privacy concerns what information is used, why it is needed, who can see it and how long it remains. Metadata such as filenames can disclose private details.',
    'Turn on file-name diagnostics. File contents stay local but three names would leave the device. A promise that no project details leave would be false even with zero transferred file contents.'
  ],
  'Browser-local processing': [
    'A browser can read selected data and process it on the device. A worker moves computation away from the interface thread. Network access and storage still need separate controls.',
    'Choose a worker with local caching and run the 8 MiB example. Six MiB of supported text would remain stored. Compare memory-only mode and verify the retained count drops to zero.'
  ],
  'Security scanning limitations': [
    'A false positive is a warning that does not apply to the stated target. A false negative is a real defect that the check misses. Areas outside scope remain unknown.',
    'Use the patched parser and the signed-in-only policy. Inspect the test-only match and the missing permission check. A component warning can overstate one risk while a clean scan misses another.'
  ],
  'Secure CI/CD': [
    'Continuous integration and delivery automate checks and release steps. Separate untrusted test jobs from deployment privileges, protect secrets and promote the exact tested artifact.',
    'A proposed change passes source checks but its permission test never runs. Hold promotion, run the missing test against the same build and require evidence before granting deployment approval.'
  ],
  'AI application security': [
    'An AI assistant can misunderstand a request or follow misleading input. Treat each proposed action as untrusted until the receiving tool verifies permission, inputs and policy.',
    'An assistant confidently asks to edit another team’s record. Require the server to reject it and compare the before and after limits. The model’s confidence supplies no access right.'
  ],
  'Human approval for high-impact agent actions': [
    'An approval gate pauses a risky action until an independent authorised person reviews its details. Bind the decision to a record, amount, action and validity period.',
    'Approve 90 units and then propose 150. A generic sign-off would allow the change. Require a fresh decision because the human reviewed a different amount.'
  ],
  'Product discovery': [
    'Product discovery investigates who needs help, what they currently do and where they struggle. Start with observed behaviour before investing in a feature.',
    'A visitor leaves at file selection. Ask them to describe their last project review. If they only wanted to explore, test a sample route before building a faster uploader.'
  ],
  'Problem validation': [
    'Problem validation checks whether a suspected obstacle affects the intended audience enough to justify a change. A proposed solution can solve the wrong problem.',
    'Compare “I have no project yet” with “I cannot share this file.” Both visitors left, but only the second raises a privacy concern. Test those explanations independently.'
  ],
  'User research': [
    'User research gathers evidence from people about their goals and actions. A moderated task lets a researcher observe where someone hesitates without giving away the route.',
    'Ask “Show how you would inspect a report without using a file.” Record the first choice and expected consequence. Avoid naming the sample button because a hint would hide a discovery problem.'
  ],
  'User journeys': [
    'A user journey connects someone’s goal, choices, setbacks and useful outcome. Two people on the same page may need different routes.',
    'Map the visitor without a file from entry through sample to a finding. Opening a file picker is a wrong turn. Include a way back so a mistake need not end the journey.'
  ],
  'MVP development': [
    'A minimum viable product is the smallest useful version that can test an important assumption. It still needs safe data handling, clear feedback and an observable outcome.',
    'Test whether people understand a report before building integrations. Offer a sample and one explained finding. Ask participants to choose the next action. Correct explanations are stronger evidence than sign-ups.'
  ],
  'Product onboarding': [
    'Onboarding helps a first-time visitor reach a useful outcome while learning only the controls needed now. Extra settings can appear when they become relevant.',
    'Open the simulated first screen and choose a route without a file. A clearly labelled sample should lead directly to a finding. Requiring an upload would prevent that visitor from starting.'
  ],
  'UX writing': [
    'User experience writing names actions, explains consequences and gives people a way to recover. A good error explains what happened and what to do next.',
    'Compare “Error 17” with “Choose a ZIP file. Other settings are saved.” Expect fewer dead ends in the scripted retry because the second message identifies a valid next action.'
  ],
  'CTA optimization': [
    'A call to action (CTA) is wording that invites a specific next step. Optimise for the intended outcome and informed choice rather than raw clicks.',
    'Replace “Get started” and “Continue” with explicit upload and sample labels. Watch the visitor without a project. Reaching a sample without opening a picker indicates clearer intent.'
  ],
  'Product-led growth': [
    'In product-led growth, people experience value through the product itself and may choose to return or recommend it. A guided sample can make that value visible before a commitment.',
    'A sample attracts many clicks but nobody can describe the finding. Treat the growth hypothesis as unproven. Check first useful outcomes and voluntary return before claiming lasting value.'
  ],
  'Conversion funnels': [
    'A funnel counts distinct people reaching successive steps in a defined journey. Each conversion rate needs a named starting group and time window.',
    'For every 100 assigned to B, 70 start and 34 finish. Overall activation is 34%. Among starters it is about 48.6%. Different denominators answer different questions.'
  ],
  'Activation': [
    'Activation is the first observable sign that someone received the intended value. Define it before comparing designs and give every visitor the same observation window.',
    'Imagine a visitor opens a report three times and completes one review on day one. Count one activation. Counting page opens would reward repeated attempts without additional value.'
  ],
  'Retention': [
    'Retention measures how many people from a defined starting group return to do something meaningful after a specified time. A cohort is that group sharing a starting event.',
    'If 34 visitors activated and 16 reviewed again on day seven, retention among activated people is about 47.1%. The return rate per 100 assigned is 16%. Record which group you mean.'
  ],
  'User engagement': [
    'Engagement measures meaningful use beyond arrival. Applying a suggestion can reveal more about usefulness than extra time on a confusing screen.',
    'In B, 34 people activate and 23 apply a change per hundred assigned. About 67.6% of activated visitors apply a change. A return on day seven is a separate outcome and may overlap.'
  ],
  'Feedback analysis': [
    'Feedback analysis groups observations by the task and obstacle involved. A comment can suggest what to investigate. It rarely establishes how often everyone encounters the problem.',
    'Compare “Tab skipped both actions” with “The second choice is off the edge.” Both prevent sample use. Test keyboard focus and narrow layouts separately because the causes differ.'
  ],
  'Product analytics': [
    'Product analytics uses defined events and outcomes to answer product questions. Reconcile records to an independent count before deciding whether a change helped.',
    'B reports 42 reviews from 100 assigned, including eight repeats. Count distinct successful people and obtain 34%. The extra eight events were activity by existing people.'
  ],
  'A/B experimentation': [
    'A randomized A/B experiment assigns eligible people by chance to compare two versions. Decide the outcome, observation period, sample size and harm limits before inspecting results.',
    'At 5,000 per group, compare 30% with 34%. The approximate gain interval is 2.17 to 5.83 percentage points. If B returns drop below 15 per hundred, the agreed guardrail still blocks expansion.'
  ],
  'Accessibility': [
    'An accessible interface lets people perceive and operate a task with different abilities, devices and assistive technologies. Keyboard access requires reachable actions and visible focus.',
    'Replay the keyboard visitor with explicit labels but pointer-only controls. They still stop. Restore native controls with visible focus and verify both actions are reachable in logical order.'
  ],
  'Responsive design': [
    'Responsive design adapts layout to available space and text size while preserving the task. A narrow screen should still expose every action in reading order.',
    'Compare the fixed row with wrapping controls on the scripted narrow phone. The second action should remain available. In a real test, verify at 320 CSS pixels and with enlarged text.'
  ],
  'Privacy-first product development': [
    'Privacy-first design minimises what the product needs from the outset. Explain transfers before commitment, provide a meaningful choice and limit retention.',
    'Review a feature that sends file names during errors. Switch to an error category with no file details. Verify zero file names would be sent while preserving useful failure information.'
  ],
  'Performance optimization': [
    'Optimisation starts by locating a bottleneck such as a large temporary buffer or a blocked interface. Measure the cost of the remedy as well as the benefit.',
    'Compare six MiB read at once with one MiB chunks. Peak input falls from six to one MiB, while reads rise from one to six. The change alone does not establish total memory use or speed.'
  ],
  'Trust signals': [
    'Trust signals are specific, verifiable clues about what a product will do. Data handling, scope and exclusions should be clear before a sensitive action.',
    'Show “Uses no personal file” next to the sample and “Sends a copy” next to upload. Ask what leaves the device. The visitor should be able to explain both consequences before selecting anything.'
  ],
  'Communicating product limitations': [
    'A product limitation is a boundary on what a result can support. Clear reporting names excluded material, unresolved uncertainty and a useful next step.',
    'An oversized project was rejected before reading. Report the size limit and offer a smaller project or sample. No score is available because the tool inspected zero files.'
  ],
  'Designing understandable scores and reports': [
    'A score needs a clear numerator, denominator and meaning. Show coverage alongside the result so missing work cannot look like a perfect outcome.',
    'Two source files pass in a four-entry project. The observed pass rate is 100% of two, coverage is 50%, and two entries remain unexamined. A launch recommendation would exceed that evidence.'
  ]
}
