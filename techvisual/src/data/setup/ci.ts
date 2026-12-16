/** A hosted check is optional and separate from the local and browser exercises. */
export const ciSteps: Partial<Record<string, readonly [setup: string, verify: string]>> = {
  'git-pull-requests': [
    'Save this lesson’s Note check example as .github/workflows/note.yml on main. Put draft in note.txt at the top of the repository.',
    'Open a pull request changing draft to redy. Under Checks, watch verify-note fail. Correct the word to ready on the same branch and verify the next run passes.',
  ],
  'ci-pipelines': [
    'Use a Node.js project with the scripts in this lesson’s first workflow. Commit package-lock.json and save that workflow as .github/workflows/ci.yml.',
    'Open a pull request with a lint error. The checks job should fail and the test jobs should be skipped. Fix the error and confirm all three test suites run.',
  ],
  'api-test-framework': [
    'In .github/workflows/ci.yml, check out the project and set up Node.js on each push. Run npm ci with the committed lockfile. Start the sample API in the background on the same machine and wait for Ready.',
    'Run npx playwright test first.spec.ts --reporter=html. Break one assertion. Save playwright-report as a workflow artifact even on failure and check it shows the unexpected value.',
  ],
  'ui-e2e-suite': [
    'In .github/workflows/ci.yml, check out the project and set up Node.js on each pull request. With package-lock.json committed, run npm ci and npx playwright install --with-deps chromium.',
    'Run npx playwright test --trace retain-on-failure. Break one assertion. Save test-results as a workflow artifact on failure and look for the trace of that test.',
  ],
  'cicd-container-pipeline': [
    'In .github/workflows/ci.yml, check out the project on a machine with Docker. Run lint and unit tests on each pull request. Only if both pass, build the image and run the local checks above.',
    'Break a test and confirm the image build is skipped. Fix the test and check for clean in the container output. Leave publishing and deployment off.',
  ],
  'checkout-api-contract': [
    'In .github/workflows/ci.yml, check out the project and set up Node.js 22 on each push. Run node --test checkout-contract.test.mjs.',
    'Confirm the seeded subtotal error fails the run. Set regression to false and check that both tests pass.',
  ],
  'checkout-browser-automation': [
    'Save checkout-ci.yml from Starter files as .github/workflows/checkout-ci.yml. Include package.json, package-lock.json and both edited specs. Keep the public TechVisual address in the specs. A hosted machine cannot reach your laptop’s localhost.',
    'Change the final command to npx playwright test checkout-browser.spec.js checkout-readiness.spec.js --trace retain-on-failure. Save test-results as a workflow artifact on failure. Open a pull request and check the checkout-tests result.',
  ],
};
