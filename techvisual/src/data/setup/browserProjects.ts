/** Kept separate from the optional local walkthroughs so browser practice is always available. */
export const browserProjects: Record<string, { url: string; task: string }> = {
  'checkout-decision': {
    url: '/labs/checkout-experiment',
    task: 'Start with 200 visitors per version, then compare three runs at 10,000. Drop exits from B, test the payment fault separately and finish with both faults off. Record your decision for each run.',
  },
  'ticket-priority': {
    url: '/labs/structure-workbench',
    task: 'Select Min-heap. Add an earlier deadline and remove the smallest value. Draw the order you would serve two tickets with equally early deadlines.',
  },
  'search-audit': {
    url: '/labs/algorithm-race',
    task: 'Use the unsorted example. Run both searches, note which one misses 42, sort and try again. Count the checks before and after the repair.',
  },
  'quantum-evidence': {
    url: '/labs/quantum-circuits',
    task: 'Prepare a pair of qubits with H and CNOT. Measure 1,000 shots at 0% and 10% readout error. Compare the totals for 01 and 10.',
  },
  'inference-serving-benchmark': {
    url: '/labs/inference-serving',
    task: 'Run the steady workload twice. Change only the scheduling method. Compare the time to the first token and requests completed.',
  },
  'api-test-framework': {
    url: '/labs/api-testing',
    task: 'Run a valid request, a missing record and an invalid input. Write an expected status for each before checking the mock response.',
  },
  'ui-e2e-suite': {
    url: '/labs/ui-automation',
    task: 'Run the suite and explain the flaky cart check. Repair the wait and the brittle locator. Compare which failures remain.',
  },
  'cicd-container-pipeline': {
    url: '/labs/jenkins',
    task: 'Reproduce a failed build and rescue its test report. Identify the stage that must pass before the container image can be released.',
  },
  'kubernetes-app-deploy': {
    url: '/labs/kubernetes-cluster',
    task: 'Record the replica count, remove one pod, wait for its replacement and recover from a bad release. Describe what stayed available.',
  },
  'terraform-cloud-network': {
    url: '/labs/terraform',
    task: 'Inspect the plan and resolve the drift. Narrow the network rule and identify the proposed replacement. Explain which change needs approval.',
  },
  'observability-stack': {
    url: '/labs/request-dashboard',
    task: 'Compare healthy and slow requests, identify the slow span and verify the recovery. Record the dashboard signal you would alert on.',
  },
  'rag-assistant': {
    url: '/learn/ai/rag#experiment',
    task: 'Pick the question that needs two passages. Compare retrieving one passage with retrieving two. Identify the evidence behind each answer.',
  },
  'tool-using-agent': {
    url: '/learn/ai/agent-loop#experiment',
    task: 'Try a task with its tools available. Remove a required tool and limit the step budget. Compare the ending of each trace.',
  },
  'event-pipeline': {
    url: '/labs/kafka',
    task: 'Send orders for the same customer. Build up lag, then add consumers and observe where more consumers stop helping.',
  },
  'sql-performance-report': {
    url: '/labs/database',
    task: 'Compare the search plan before and after adding an index. Try a query that does not use it and explain why.',
  },
  'checkout-api-contract': {
    url: '#workbench-heading',
    task: 'Enter the correct subtotal for one item and for two identical items. Run the two candidates and identify which case catches the defect.',
  },
  'checkout-browser-automation': {
    url: '#workbench-heading',
    task: 'Add an item to the cart on each candidate. Compare totals and replay the slow quote to test a more reliable wait.',
  },
  'checkout-release-evidence': {
    url: '#workbench-heading',
    task: 'Run the timing matrix with both quantities. Compare candidates, make a release decision and justify it with the observed timings.',
  },
};
