import { createCluster, failNode, FAST_EVICTION_SECONDS, GRACE_SECONDS, readyPods, tick } from '../../../lessons/kubernetes-node-failure/sim';
import { check, part } from '../guideParts';
import type { Activity } from '../types';

const guide: Activity = {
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
};

export default guide;
