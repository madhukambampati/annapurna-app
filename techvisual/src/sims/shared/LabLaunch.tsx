/** Read-only or setup starter actions for the existing local simulators. */
const LAB_STARTERS: Readonly<Partial<Record<string, { label: string; command: string; lookFor: string }>>> = {
  'structure-workbench': { label: 'Try an insertion', command: 'insert', lookFor: 'Follow the values that shift one slot to the right to make room for 25.' },
  'algorithm-race': { label: 'Start a search race', command: 'race', lookFor: 'See which search reaches 42 with fewer checks.' },
  'checkout-experiment': { label: 'Compare 200 visitors per version', command: 'pilot', lookFor: 'Does the first group of shoppers give you enough evidence to choose a checkout?' },
  'quantum-circuits': { label: 'Start with one H gate', command: 'H q0', lookFor: 'H gives 0 and 1 equal chances. Measure 1,000 runs and compare the counts.' },
  'kubernetes-cluster': { label: 'Locate the running pods', command: 'kubectl get pods -o wide', lookFor: 'Match each pod in the output with the machine shown above.' },
  networking: { label: 'Look up the shop’s address', command: 'dig api.shop.example.com', lookFor: 'Find the address in the answer. Compare it with the address in the network panel.' },
  kafka: { label: 'Inspect a message topic', command: 'kafka-topics.sh --describe --topic orders', lookFor: 'Count the partitions that hold incoming order messages.' },
  database: { label: 'See the order table fields', command: '\\d orders', lookFor: 'Find the customer ID column. You can use it to select one customer’s orders.' },
  'api-testing': { label: 'Check whether the shop service is up', command: 'curl -i http://localhost:3000/health', lookFor: 'Read the status line. 200 means the health check returned successfully.' },
  'inference-serving': { label: 'Send the first model-server workload', command: 'benchmark steady', lookFor: 'Compare completed requests, first-token latency and output speed in the benchmark panel.' },
  'ai-evaluation': { label: 'See the questions the assistant answered', command: 'eval list', lookFor: 'Pick one case to inspect. Check the source passage before judging the answer.' },
  'linux-server': { label: 'Check which disk is full', command: 'df -h', lookFor: 'The Use% column shows how much of each filesystem is occupied.' },
  docker: { label: 'List running and stopped containers', command: 'docker ps -a', lookFor: 'Compare the container names and states with the panel.' },
  git: { label: 'Check your current branch and files', command: 'git status', lookFor: 'Read the branch name. A status also tells you whether work is waiting to be saved.' },
  'web-security': { label: 'List controls available in this practice app', command: 'patch list', lookFor: 'Read the available defensive fixes. Applying a patch is a separate action.' },
  terraform: { label: 'Prepare the simulated workspace', command: 'terraform init', lookFor: 'Look for successful initialization before trying a plan.' },
  'incident-response': { label: 'Read the checkout alert', command: 'alerts', lookFor: 'Identify what triggered the alert and which service it affects.' },
  'ui-automation': { label: 'Run the checkout tests', command: 'npx playwright test', lookFor: 'A failing test names the check that broke. Compare it with the test status panel.' },
  'ml-training': { label: 'Inspect the training data', command: 'data describe', lookFor: 'Notice which columns are available before a prediction and which could reveal the answer.' },
};

type Starter = { labId: string } & (
  { onInsert: (line: string) => void; onRun?: never } | { onRun: (line: string) => void; onInsert?: never }
);

export function LabLaunch({ labId, onRun, onInsert }: Starter) {
  const starter = LAB_STARTERS[labId];
  if (!starter) return null;
  return (
    <div className="lab-onramp">
      <p><strong>Try one action</strong> {starter.lookFor}</p>
      {onInsert ? (
        <>
          <button className="btn btn--primary" type="button" data-testid="lab-starter-action" onClick={() => onInsert(starter.command)}>
            Insert <code>{starter.command}</code>
          </button>
          <p className="muted small">Review the command, then press Enter or Run to try it. Inserting alone does not earn credit.</p>
        </>
      ) : <button className="btn btn--primary" type="button" data-testid="lab-starter-action" onClick={() => onRun(starter.command)}>{starter.label}</button>}
    </div>
  );
}
