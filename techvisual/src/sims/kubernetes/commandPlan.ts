import { parseArgs } from '../../platform/terminal/terminal';
import type { CommandPlan, Goal, Observation } from '../commands/plan';
import { findDeployment, isHealthy, podsOf, type Cluster } from './cluster';
import { kubectl } from './kubectl';
import { startCluster } from './lab';

const target = (c: Cluster) => findDeployment(c, 'web')!.replicas;

// The full lab accepts extra positional arguments on some commands. Do not
// let a malformed practice attempt change the target or advance the clock.
function run(world: Cluster, argv: string[]) {
  if (argv[0] === 'sleep' && argv.length !== 2) {
    return { world, error: true, lines: ['Give one time in seconds. Run the next command separately.'] };
  }
  if (argv[0] === 'kubectl' || argv[0] === 'k') {
    const { positional, flags } = parseArgs(argv.slice(1), ['o', 'n', 'namespace', 'replicas']);
    if (positional[0] === 'scale') {
      const expected = positional[1]?.includes('/') ? 2 : 3;
      if (positional.length !== expected || (positional[1]?.split('/').length ?? 0) > 2) {
        return { world, error: true, lines: ['Scale one Deployment by name. Supply the copy count as a flag.'] };
      }
      if (typeof flags.replicas !== 'string' || !/^\d+$/.test(flags.replicas)) {
        return { world, error: true, lines: ['Give --replicas a whole number from 0 to 20.'] };
      }
    }
  }
  const { cluster, lines, error } = kubectl(world, argv);
  return { world: cluster, lines, error };
}

// Judge evidence in the result, so the learner can use a short resource
// name, name the Deployment explicitly or inspect all resources at once.
function deploymentReport(lines: readonly string[]) {
  return lines.some(line => /^web\s+\d+\/\d+\s+/.test(line) || /^Replicas:\s+\d+ desired /.test(line));
}

function verify({ after, lines }: Observation<Cluster>, copies: number) {
  if (target(after) !== copies) return `The target changed to ${target(after)}. Restore the target of ${copies} before checking again.`;
  if (!isHealthy(after, 'web')) return 'The cluster is still changing. Check for failed pods and let the clock advance before you verify.';
  const allPods = podsOf(after, 'web').every(p => lines.some(line => line.startsWith(p.name + ' ')));
  if (allPods || deploymentReport(lines) || lines.includes('deployment "web" successfully rolled out')) return true;
  return 'Check the entire group of web pods or its Deployment. One healthy machine or pod cannot prove that every copy is ready.';
}

function steps(copies: number): Goal<Cluster>[] {
  return [
    {
      goal: 'Check the requested and ready counts for the web Deployment.',
      example: 'kubectl get deployment web',
      why: 'kubectl is the tool for talking to Kubernetes. Ask it for the web Deployment to see the current target before changing it.',
      effect: 'The ready count tells you how many copies can serve the shop in this model. The target tells you how many Kubernetes should maintain.',
      check: ({ lines }) => deploymentReport(lines) || 'Look for the web Deployment. Its report shows how many copies are ready and how many were requested.',
    },
    {
      goal: `Set the web Deployment’s target to ${copies} copies.`,
      example: `kubectl scale deployment web --replicas=${copies}`,
      why: 'Scaling changes the target. The replicas flag sets the total number you want, even when some copies already exist.',
      effect: `Kubernetes accepted the new target of ${copies}. The worker machines still need time to adjust.`,
      check: ({ after, lines }) => {
        if (!lines.includes('deployment.apps/web scaled')) return 'Ask Kubernetes to change the target for web. Inspecting or deleting individual pods leaves that target in place.';
        return target(after) === copies || `You requested ${target(after)} copies. Set the total to ${copies}, including any existing copies.`;
      },
    },
    {
      goal: 'Advance simulated time until the cluster has settled.',
      example: 'sleep 20',
      why: 'Here, sleep moves the clock in 10-second steps. On a real system sleep just pauses your shell while Kubernetes works independently.',
      effect: `The cluster now has ${copies} ready copies. In this model, a running pod counts as ready. Real apps may need extra readiness checks.`,
      check: ({ before, after }) => {
        if (target(after) !== copies) return `The target is now ${target(after)}. Set it back to ${copies} before advancing time.`;
        if (after.tick === before.tick) return 'This command left the practice clock paused. Move simulated time forward to let Kubernetes act.';
        if (isHealthy(after, 'web')) return true;
        if (after.pods.some(p => p.phase.endsWith('BackOff'))) return 'A pod cannot start. Check the app image or undo the change before waiting again.';
        if (after.pods.some(p => p.phase === 'Pending')) return 'Some pods need a place to run. Check that enough worker machines can accept them.';
        return 'The clock moved, but the change is still in progress. Advance time again to let the pods finish starting or stopping.';
      },
    },
    {
      goal: `Verify that all ${copies} web copies are ready.`,
      example: 'kubectl get pods -o wide',
      why: 'List the pods. The wide view adds the worker machine for each pod. Check every row in the READY column.',
      effect: `The report confirms that the requested and ready counts match at ${copies}.`,
      check: observation => verify(observation, copies),
    },
  ];
}

export const plan: CommandPlan<Cluster> = {
  sim: { initial: startCluster, run, prompt: () => '$' },
  concept: 'Kubernetes keeps copies of an app running across machines. Here each copy runs in a pod. A Deployment records how many copies you want, called replicas.',
  guided: {
    title: 'Prepare for a sale',
    brief: 'The shop expects more visitors. Raise the web app from three copies to five and check that each copy starts.',
    steps: steps(5),
    takeaway: 'Changing the target is a request. Check how many pods are ready before counting on the extra capacity.',
  },
  challenge: {
    title: 'Scale down after the sale',
    brief: 'In a fresh cluster, traffic has fallen. Reduce web from three copies to two, let the simulation catch up and confirm the result.',
    steps: steps(2),
    takeaway: 'Changing the target keeps the shop at two copies. Deleting one pod alone would cause Kubernetes to replace it.',
  },
};
