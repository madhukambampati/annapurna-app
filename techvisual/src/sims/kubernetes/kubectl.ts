/**
 * Simulated kubectl: turns a command line into output and a new cluster
 * state. Output follows real kubectl formats closely, but only the commands
 * and flags listed in KUBECTL_HELP are supported.
 */
import { correction } from '../../platform/terminal/guidance';
import { parseArgs, unknownFlagLines, table, type CommandOutput } from '../../platform/terminal/terminal';
import {
  advance, age, deletePod, hashOf, drainNode, findDeployment, findNode, findPod, podsOf, readyCount, rollbackDeployment, scaleDeployment, setImage,
  setSchedulable, TICK_SECONDS, usedCpu, type Cluster, type Pod,
} from './cluster';

export const KUBECTL_HELP = [
  'Supported commands (simulated):',
  '  kubectl get pods|nodes|deployments [NAME] [-o wide]',
  '  kubectl get events',
  '  kubectl describe pod|node|deployment NAME',
  '  kubectl logs POD [--previous]',
  '  kubectl delete pod POD',
  '  kubectl scale deployment NAME --replicas=N',
  '  kubectl set image deployment/NAME NAME=IMAGE',
  '  kubectl rollout status|history|undo deployment/NAME',
  '  kubectl cordon|uncordon NODE',
  '  kubectl drain NODE [--ignore-daemonsets] [--delete-emptydir-data]',
  '  sleep SECONDS      let simulated time pass (10 s steps)',
  '  clear              clear the screen',
];

export type ListedResource = 'pods' | 'nodes';
export interface KubectlResult extends CommandOutput {
  cluster: Cluster;
  help?: boolean;
  /** Only a successful, non-empty list earns evidence for Look around the cluster. */
  listed?: ListedResource;
}

const ok = (cluster: Cluster, lines: string[]): KubectlResult => ({ cluster, lines });
export const verbs = ['get', 'describe', 'logs', 'delete', 'scale', 'set', 'rollout', 'cordon', 'uncordon', 'drain'];
const allowedFlags = new Map<string, string[]>([
  ['get', ['o']], ['logs', ['previous']], ['scale', ['replicas']], ['drain', ['ignore-daemonsets', 'delete-emptydir-data']],
]);
const KUBECTL_FLAGS = ['ignore-daemonsets', 'delete-emptydir-data', 'previous'] as const;

const fail = (cluster: Cluster, lines: string[]): KubectlResult => ({ cluster, lines, error: true });

function spellingError(c: Cluster, message: string, word: string, options: string[], prefix = '') {
  const suggestion = correction(word, options, prefix);
  return fail(c, [suggestion ? message + ' ' + suggestion : message]);
}

const RESOURCE: Record<string, string> = {
  po: 'pods', pod: 'pods', pods: 'pods',
  no: 'nodes', node: 'nodes', nodes: 'nodes',
  deploy: 'deployments', deployment: 'deployments', deployments: 'deployments',
  ev: 'events', event: 'events', events: 'events',
};

/** "deployment/web", or "deployment web": returns [kind, name]. */
function target(positional: string[], i: number): [string | undefined, string | undefined] {
  const a = positional[i];
  if (a?.includes('/')) {
    const [k, n] = a.split('/', 2);
    return [RESOURCE[k!], n];
  }
  return [a ? RESOURCE[a] : undefined, positional[i + 1]];
}

const readyOf = (p: Pod) => (p.phase === 'Running' ? '1/1' : '0/1');

function getPods(c: Cluster, wide: boolean): string[] {
  if (!c.pods.length) return ['No resources found in default namespace.'];
  const head = ['NAME', 'READY', 'STATUS', 'RESTARTS', 'AGE', ...(wide ? ['NODE'] : [])];
  const rows = [...c.pods].sort((a, b) => a.name.localeCompare(b.name)).map((p) => [p.name, readyOf(p), p.phase, String(p.restarts), age(c, p.createdTick), ...(wide ? [p.node ?? '<none>'] : [])]);
  return table([head, ...rows]);
}

function nodeStatus(c: Cluster, name: string): string {
  const n = findNode(c, name)!;
  return `${n.ready ? 'Ready' : 'NotReady'}${n.schedulable ? '' : ',SchedulingDisabled'}`;
}

function getNodes(c: Cluster, wide: boolean): string[] {
  const head = ['NAME', 'STATUS', 'ROLES', 'AGE', 'VERSION', ...(wide ? ['CPU-REQUESTED'] : [])];
  return table([head, ...c.nodes.map((n) => [n.name, nodeStatus(c, n.name), '<none>', '42d', 'v1.31.2', ...(wide ? [`${usedCpu(c, n.name)}m/${n.cpu}m`] : [])])]);
}

function getDeployments(c: Cluster, wide: boolean): string[] {
  const head = ['NAME', 'READY', 'UP-TO-DATE', 'AVAILABLE', 'AGE', ...(wide ? ['IMAGES'] : [])];
  return table([
    head,
    ...c.deployments.map((d) => {
      const pods = podsOf(c, d.name).filter((p) => p.phase !== 'Terminating');
      const ready = pods.filter((p) => p.phase === 'Running').length;
      const upToDate = pods.filter((p) => p.image === d.image).length;
      return [d.name, `${ready}/${d.replicas}`, String(upToDate), String(ready), '42d', ...(wide ? [d.image] : [])];
    }),
  ]);
}

function getEvents(c: Cluster, filter?: string): string[] {
  const evs = c.events.filter((e) => !filter || e.object === filter).slice(-15);
  if (!evs.length) return filter ? ['Events:  <none>'] : ['No events found in default namespace.'];
  return table([
    ['LAST SEEN', 'TYPE', 'REASON', 'OBJECT', 'MESSAGE'],
    ...evs.map((e) => [`${(c.tick - e.tick) * TICK_SECONDS}s`, e.type, e.reason, e.object, e.message]),
  ]);
}

function describePod(c: Cluster, p: Pod): string[] {
  const behaviour = c.images[p.image] ?? 'missing';
  const state =
    p.phase === 'Running' ? ['    State:          Running']
    : p.phase === 'CrashLoopBackOff' ? ['    State:          Waiting', '      Reason:       CrashLoopBackOff', '    Last State:     Terminated', '      Reason:       Error', '      Exit Code:    1']
    : p.phase === 'ImagePullBackOff' ? ['    State:          Waiting', '      Reason:       ImagePullBackOff']
    : p.phase === 'Unknown' ? ['    State:          Unknown (node is not reporting)']
    : ['    State:          Waiting', `      Reason:       ${p.phase === 'Pending' ? 'Unschedulable' : p.phase}`];
  const d = findDeployment(c, p.owner);
  return [
    `Name:             ${p.name}`,
    'Namespace:        default',
    `Node:             ${p.node ?? '<none>'}`,
    `Status:           ${p.phase === 'Running' || p.phase === 'CrashLoopBackOff' || p.phase === 'ImagePullBackOff' ? (p.phase === 'Running' ? 'Running' : 'Pending') : p.phase}`,
    `Controlled By:    ReplicaSet/${p.owner}-${hashOf(p.image)}`,
    'Containers:',
    `  ${p.owner}:`,
    `    Image:          ${p.image}`,
    ...state,
    `    Ready:          ${p.phase === 'Running' ? 'True' : 'False'}`,
    `    Restart Count:  ${p.restarts}`,
    `    Requests:       cpu: ${d?.cpu ?? 0}m`,
    ...(behaviour === 'crash' ? ['    Environment:    <none>'] : []),
    ...eventsSection(c, `pod/${p.name}`),
  ];
}

function eventsSection(c: Cluster, object: string): string[] {
  const lines = getEvents(c, object);
  return lines[0]?.startsWith('Events') ? lines : ['Events:', ...lines.map((l) => `  ${l}`)];
}

function describeNode(c: Cluster, name: string): string[] {
  const n = findNode(c, name)!;
  const pods = c.pods.filter((p) => p.node === name && p.phase !== 'Terminating');
  return [
    `Name:               ${n.name}`,
    `Unschedulable:      ${!n.schedulable}`,
    `Taints:             ${n.ready ? (n.schedulable ? '<none>' : 'node.kubernetes.io/unschedulable:NoSchedule') : 'node.kubernetes.io/unreachable:NoExecute'}`,
    'Conditions:',
    `  Ready            ${n.ready ? 'True     KubeletReady       kubelet is posting ready status' : `Unknown  NodeStatusUnknown  Kubelet stopped posting node status (${n.notReadyTicks * TICK_SECONDS}s ago)`}`,
    'Capacity:',
    `  cpu:  ${n.cpu}m`,
    'Allocated resources:',
    `  cpu requests:  ${usedCpu(c, name)}m (${Math.round((usedCpu(c, name) / n.cpu) * 100)}%)`,
    `Non-terminated Pods:  (${pods.length} in total)`,
    ...pods.map((p) => `  default  ${p.name}`),
  ];
}

function describeDeployment(c: Cluster, name: string): string[] {
  const d = findDeployment(c, name)!;
  const pods = podsOf(c, name).filter((p) => p.phase !== 'Terminating');
  return [
    `Name:                   ${d.name}`,
    `Replicas:               ${d.replicas} desired | ${pods.filter((p) => p.image === d.image).length} updated | ${pods.length} total | ${pods.filter((p) => p.phase === 'Running').length} available`,
    'StrategyType:           RollingUpdate',
    'RollingUpdateStrategy:  0 max unavailable, 1 max surge',
    `Image:                  ${d.image}`,
    ...eventsSection(c, `deployment/${name}`),
  ];
}

const LOGS: Record<string, (p: Pod) => string[]> = {
  ok: (p) => [`${p.owner} listening on :8080`, 'GET /health 200 1ms', 'GET /api/products 200 12ms'],
  crash: (p) => [`${p.owner} starting`, 'Loading configuration', 'Error: environment variable DATABASE_URL is not set', 'process exited with code 1'],
};

export function kubectl(c: Cluster, argv: string[]): KubectlResult {
  const [cmd, ...rest] = argv;
  const help = (): KubectlResult => ({ ...ok(c, KUBECTL_HELP), help: true });
  if (!cmd || argv.some(arg => !arg.trim())) return fail(c, ['Empty argument. Enter a value between the quotes or remove them.']);
  if (cmd === 'help') return rest.length ? fail(c, ['Type help by itself to list commands.']) : help();
  if (cmd === 'sleep') {
    const secs = Number(rest[0]);
    if (rest.length !== 1 || !/^\d+$/.test(rest[0]!) || !Number.isInteger(secs) || secs < 1 || secs > 600) return fail(c, ['usage: sleep SECONDS (1 to 600)']);
    const ticks = Math.max(1, Math.round(secs / TICK_SECONDS));
    return ok(advance(c, ticks), [`(${ticks * TICK_SECONDS} simulated seconds pass)`]);
  }
  if (cmd !== 'kubectl' && cmd !== 'k') return spellingError(c, `${cmd}: command not found in this simulated terminal. Type "help".`, cmd, ['kubectl', 'help', 'sleep', 'clear']);
  if ((rest.at(-1) === '--help' || rest.at(-1) === '-h') && (rest.length === 1 || (rest.length === 2 && verbs.includes(rest[0]!)))) return help();
  if (rest.length === 2 && rest[0] === 'help' && verbs.includes(rest[1]!)) return help();

  const { positional, flags, unknown } = parseArgs(rest, ['o', 'n', 'namespace', 'replicas'], KUBECTL_FLAGS);
  if (unknown.length) return fail(c, unknownFlagLines('kubectl', unknown, ['o', 'n', 'namespace', 'replicas', ...KUBECTL_FLAGS]));
  const [verb = 'help'] = positional;
  if (verb === 'help' && rest.length > 1) return fail(c, ['Use kubectl help by itself or kubectl VERB --help.']);
  if (!verbs.includes(verb) && verb !== 'help') {
    return spellingError(c, `error: unknown command "${verb}" for "kubectl". Type "help" for the simulated commands.`, verb, verbs, 'kubectl ');
  }
  const supported = ['n', 'namespace', ...(allowedFlags.get(verb) ?? [])];
  const invalid = Object.keys(flags).filter(flag => !supported.includes(flag));
  if (invalid.length) return fail(c, unknownFlagLines('kubectl ' + verb, invalid.map(flag => flag.length === 1 ? '-' + flag : '--' + flag), supported));
  const seen = new Set<string>();
  for (const arg of rest.filter(arg => arg.startsWith('-'))) {
    const flag = arg.split('=')[0]!;
    if (!supported.some(name => flag === (name.length === 1 ? '-' : '--') + name)) {
      return fail(c, [`Unexpected option "${flag}". Type kubectl --help to check the syntax.`]);
    }
    const key = flag === '-n' ? '--namespace' : flag;
    if (seen.has(key)) return fail(c, [`Specify ${flag} only once.`]);
    seen.add(key);
  }
  const ns = flags.n ?? flags.namespace;
  if (ns !== undefined && (typeof ns !== 'string' || !/^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/.test(ns))) {
    return fail(c, ['error: expected a namespace name, e.g. -n default. Use lowercase letters, digits or internal hyphens.']);
  }
  // Nodes are cluster-scoped even when the user selects a namespace.
  const otherNamespace = ns !== undefined && ns !== 'default';
  const nodeCommand = verb === 'cordon' || verb === 'uncordon' || verb === 'drain' ||
    (verb === 'describe' && target(positional, 1)[0] === 'nodes');
  if (otherNamespace && verb !== 'get' && !nodeCommand) return fail(c, [`No resources found in ${ns} namespace.`]);
  const wide = flags.o === 'wide';

  // Accept TYPE/NAME or TYPE NAME and reject stray operands before any mutation.
  const index = verb === 'set' || verb === 'rollout' ? 2 : 1;
  if (['describe', 'delete', 'scale', 'set', 'rollout'].includes(verb)) {
    const ref = positional[index] ?? '';
    const combined = ref.includes('/');
    const required = index + (combined ? 1 : 2) + Number(verb === 'set');
    if ((combined && !/^[^/]+\/[^/]+$/.test(ref)) || positional.length !== required) {
      return fail(c, [`Give one resource type and name for kubectl ${verb}. Check kubectl ${verb} --help for the syntax.`]);
    }
  }
  if (['logs', 'cordon', 'uncordon', 'drain'].includes(verb) && positional.length !== 2) {
    return fail(c, [`Specify exactly one ${verb === 'logs' ? 'pod' : 'node'} name for kubectl ${verb}.`]);
  }

  switch (verb) {
    case 'help':
      return help();
    case 'get': {
      const [kind, name] = target(positional, 1);
      const resource = positional[1] ?? '';
      if (!resource) return fail(c, ['Specify a resource type to list, e.g. kubectl get pods. Other choices are nodes, deployments, events and all.']);
      if (kind === 'events' && wide) return fail(c, ['This simulator shows events in one format. Use kubectl get events without -o wide.']);
      if (flags.o !== undefined && !wide) {
        return fail(c, ['error: get supports only -o wide and -n NAME or --namespace NAME here']);
      }
      if (positional.length > 3 || (resource.includes('/') && (positional.length > 2 || !/^[^/]+\/[^/]+$/.test(resource))) ||
          name === '' || (name && (kind === 'events' || resource === 'all'))) {
        return fail(c, ['error: get accepts one resource type and, for pods, nodes and deployments, one optional name']);
      }
      if (!['pods', 'nodes', 'deployments', 'events'].includes(kind ?? '') && resource !== 'all') {
        return spellingError(c, `error: the server doesn't have a resource type "${resource}"`, resource, ['pods', 'nodes', 'deployments', 'events', 'all'], 'kubectl get ');
      }
      if (otherNamespace && kind !== 'nodes' && !name) return ok(c, [`No resources found in ${ns} namespace.`]);
      if (name) {
        const node = kind === 'nodes' && findNode(c, name);
        const pod = !otherNamespace && kind === 'pods' && findPod(c, name);
        const deployment = !otherNamespace && kind === 'deployments' && findDeployment(c, name);
        if (node) return ok(c, getNodes({ ...c, nodes: [node] }, wide));
        if (pod) return ok(c, getPods({ ...c, pods: [pod] }, wide));
        if (deployment) return ok(c, getDeployments({ ...c, deployments: [deployment] }, wide));
        return fail(c, [`Error from server (NotFound): ${kind === 'deployments' ? 'deployments.apps' : kind} "${name}" not found`]);
      }
      if (resource === 'all') return ok(c, [...getPods(c, wide), '', ...getDeployments(c, wide)]);
      if (kind === 'pods' || kind === 'nodes') {
        const lines = kind === 'pods' ? getPods(c, wide) : getNodes(c, wide);
        return { cluster: c, lines, listed: c[kind].length ? kind : undefined };
      }
      if (kind === 'deployments') return ok(c, getDeployments(c, wide));
      return ok(c, getEvents(c));
    }
    case 'describe': {
      const [kind, name] = target(positional, 1);
      if (!kind || !name) return fail(c, ['error: you must specify the type and name, e.g. kubectl describe pod NAME']);
      if (kind === 'pods') {
        const p = findPod(c, name);
        return p ? ok(c, describePod(c, p)) : fail(c, [`Error from server (NotFound): pods "${name}" not found`]);
      }
      if (kind === 'nodes') return findNode(c, name) ? ok(c, describeNode(c, name)) : fail(c, [`Error from server (NotFound): nodes "${name}" not found`]);
      if (kind === 'deployments') return findDeployment(c, name) ? ok(c, describeDeployment(c, name)) : fail(c, [`Error from server (NotFound): deployments.apps "${name}" not found`]);
      return fail(c, ['error: describe supports pod, node and deployment here']);
    }
    case 'logs': {
      const name = positional[1];
      const p = name ? findPod(c, name) : undefined;
      if (!p) return fail(c, [`Error from server (NotFound): pods "${name ?? ''}" not found`]);
      const behaviour = c.images[p.image] ?? 'missing';
      if (p.phase === 'Pending' || p.phase === 'ContainerCreating' || behaviour === 'missing') {
        return fail(c, [`Error from server (BadRequest): container "${p.owner}" in pod "${p.name}" is waiting to start: ${behaviour === 'missing' ? 'trying and failing to pull image' : 'ContainerCreating'}`]);
      }
      if (flags.previous && (behaviour !== 'crash' || !p.restarts)) {
        return fail(c, [`No previous container logs for ${p.name}. Run kubectl logs ${p.name} for the current container.`]);
      }
      return ok(c, LOGS[behaviour]!(p));
    }
    case 'delete': {
      const [kind, name] = target(positional, 1);
      if (kind !== 'pods' || !name) return fail(c, ['error: only "kubectl delete pod NAME" is simulated here']);
      if (!findPod(c, name)) return fail(c, [`Error from server (NotFound): pods "${name}" not found`]);
      return ok(deletePod(c, name), [`pod "${name}" deleted`]);
    }
    case 'scale': {
      const [kind, name] = target(positional, 1);
      const n = Number(flags.replicas);
      if (kind !== 'deployments' || !name) return fail(c, ['error: usage: kubectl scale deployment NAME --replicas=N']);
      if (!findDeployment(c, name)) return fail(c, [`Error from server (NotFound): deployments.apps "${name}" not found`]);
      if (typeof flags.replicas !== 'string' || !/^\d+$/.test(flags.replicas) || n > 20) return fail(c, ['error: --replicas must be a whole number from 0 to 20 in this lab']);
      return ok(scaleDeployment(c, name, n), [`deployment.apps/${name} scaled`]);
    }
    case 'set': {
      if (positional[1] !== 'image') return fail(c, ['error: only "kubectl set image" is simulated here']);
      const [kind, name] = target(positional, 2);
      const spec = positional.at(-1);
      if (kind !== 'deployments' || !name || !spec || spec.split('=').length !== 2) return fail(c, ['error: usage: kubectl set image deployment/NAME NAME=IMAGE']);
      const d = findDeployment(c, name);
      if (!d) return fail(c, [`Error from server (NotFound): deployments.apps "${name}" not found`]);
      const [container, image] = spec.split('=', 2);
      if (container !== d.name) return fail(c, [`error: unable to find container named "${container}"`]);
      if (!image || !/^[a-z0-9./:_-]{3,120}$/.test(image)) return fail(c, ['error: invalid image reference']);
      return ok(setImage(c, name, image), [`deployment.apps/${name} image updated`]);
    }
    case 'rollout': {
      const sub = positional[1];
      const [kind, name] = target(positional, 2);
      if (kind !== 'deployments' || !name) return fail(c, ['error: usage: kubectl rollout status|history|undo deployment/NAME']);
      const d = findDeployment(c, name);
      if (!d) return fail(c, [`Error from server (NotFound): deployments.apps "${name}" not found`]);
      if (sub === 'history') return ok(c, ['REVISION  IMAGE', ...d.revisions.map((img, i) => `${String(i + 1).padEnd(10)}${img}`)]);
      if (sub === 'undo') {
        const next = rollbackDeployment(c, name);
        return next ? ok(next, [`deployment.apps/${name} rolled back`]) : fail(c, ['error: no rollout history found']);
      }
      if (sub === 'status') {
        const pods = podsOf(c, name).filter((p) => p.phase !== 'Terminating');
        const updated = pods.filter((p) => p.image === d.image).length;
        const ready = readyCount(c, d);
        if (ready === d.replicas && pods.length === d.replicas) return ok(c, [`deployment "${name}" successfully rolled out`]);
        const stuck = pods.find((p) => p.image === d.image && (p.phase === 'ImagePullBackOff' || p.phase === 'CrashLoopBackOff'));
        return ok(c, [
          `Waiting for deployment "${name}" rollout to finish: ${ready} of ${d.replicas} updated replicas are available...`,
          ...(stuck ? [`(simulator note: pod ${stuck.name} is in ${stuck.phase}; this rollout will not finish on its own. ${updated} updated pod(s) exist.)`] : []),
        ]);
      }
      return spellingError(c, 'error: supported: rollout status, rollout history, rollout undo', sub ?? '', ['status', 'history', 'undo'], 'kubectl rollout ');
    }
    case 'cordon':
    case 'uncordon':
    case 'drain': {
      const name = positional[1];
      if (!name || !findNode(c, name)) return fail(c, [`Error from server (NotFound): nodes "${name ?? ''}" not found`]);
      if (verb === 'cordon') return ok(setSchedulable(c, name, false), [`node/${name} cordoned`]);
      if (verb === 'uncordon') return ok(setSchedulable(c, name, true), [`node/${name} uncordoned`]);
      const evicted = c.pods.filter((p) => p.node === name && p.phase !== 'Terminating');
      return ok(drainNode(c, name), [`node/${name} cordoned`, ...evicted.map((p) => `evicting pod default/${p.name}`), ...evicted.map((p) => `pod/${p.name} evicted`), `node/${name} drained`]);
    }
    default:
      return fail(c, ['Type kubectl --help for the simulated commands.']);
  }
}
