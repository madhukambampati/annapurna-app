import { describe, expect, it } from 'vitest';
import { advance, createCluster, EVICTION_TICKS, failNode, findDeployment, isHealthy, podsOf, recoverNode, type Cluster } from './cluster';
import { kubectl, type ListedResource } from './kubectl';

const setup = () =>
  createCluster({
    nodes: [
      { name: 'worker-1', cpu: 1000 },
      { name: 'worker-2', cpu: 1000 },
      { name: 'worker-3', cpu: 1000 },
    ],
    deployments: [{ name: 'web', image: 'shop/web:1.4.2', replicas: 3, cpu: 250 }],
    images: { 'shop/web:1.4.2': 'ok', 'shop/web:1.5.0': 'ok', 'shop/web:1.5.1': 'crash' },
  });

const run = (c: Cluster, line: string) => kubectl(c, line.split(' '));

describe('cluster simulation', () => {
  it('starts with every replica running, spread over nodes', () => {
    const c = setup();
    expect(isHealthy(c, 'web')).toBe(true);
    expect(new Set(podsOf(c, 'web').map((p) => p.node)).size).toBe(3);
  });

  it('is deterministic', () => {
    expect(setup()).toEqual(setup());
  });

  it('replaces a deleted pod', () => {
    let c = run(setup(), `kubectl delete pod ${podsOf(setup(), 'web')[0]!.name}`).cluster;
    expect(isHealthy(c, 'web')).toBe(false);
    c = advance(c, 3);
    expect(isHealthy(c, 'web')).toBe(true);
    expect(c.actions).toContain('delete-pod');
  });

  it('scales up and down', () => {
    let c = advance(run(setup(), 'kubectl scale deployment web --replicas=5').cluster, 3);
    expect(podsOf(c, 'web').filter((p) => p.phase === 'Running')).toHaveLength(5);
    c = advance(run(c, 'kubectl scale deployment/web --replicas=2').cluster, 2);
    expect(podsOf(c, 'web')).toHaveLength(2);
  });

  it('keeps pods on a failed node until eviction, then reschedules them elsewhere', () => {
    let c = failNode(setup(), 'worker-2');
    c = advance(c, 1);
    const onNode = podsOf(c, 'web').filter((p) => p.node === 'worker-2');
    expect(onNode.every((p) => p.phase === 'Unknown')).toBe(true);
    c = advance(c, EVICTION_TICKS + 2);
    expect(isHealthy(c, 'web')).toBe(true);
    expect(podsOf(c, 'web').some((p) => p.node === 'worker-2')).toBe(false);
    expect(c.events.some((e) => e.reason === 'TaintManagerEviction')).toBe(true);
    c = advance(recoverNode(c, 'worker-2'), 1);
    expect(run(c, 'kubectl get nodes').lines.join('\n')).not.toContain('NotReady');
  });

  it('leaves pods Pending with a FailedScheduling event when capacity runs out', () => {
    let c = advance(run(setup(), 'kubectl scale deployment web --replicas=14').cluster, 3);
    expect(podsOf(c, 'web').filter((p) => p.phase === 'Pending')).toHaveLength(2);
    expect(c.events.some((e) => e.reason === 'FailedScheduling' && e.message.includes('Insufficient cpu'))).toBe(true);
    c = advance(run(c, 'kubectl scale deployment web --replicas=12').cluster, 2);
    expect(podsOf(c, 'web').some((p) => p.phase === 'Pending')).toBe(false);
  });

  it('rolls out a good image with no downtime', () => {
    let c = run(setup(), 'kubectl set image deployment/web web=shop/web:1.5.0').cluster;
    for (let i = 0; i < 10; i++) {
      c = advance(c, 1);
      expect(podsOf(c, 'web').filter((p) => p.phase === 'Running').length).toBeGreaterThanOrEqual(3);
    }
    expect(isHealthy(c, 'web')).toBe(true);
    expect(podsOf(c, 'web').every((p) => p.image === 'shop/web:1.5.0')).toBe(true);
    expect(run(c, 'kubectl rollout status deployment/web').lines[0]).toContain('successfully rolled out');
  });

  it('stalls a rollout to a missing image, keeps old pods serving, and recovers with undo', () => {
    let c = advance(run(setup(), 'kubectl set image deployment/web web=shop/web:9.9.9').cluster, 4);
    const pods = podsOf(c, 'web');
    expect(pods.filter((p) => p.phase === 'ImagePullBackOff')).toHaveLength(1);
    expect(pods.filter((p) => p.phase === 'Running' && p.image === 'shop/web:1.4.2')).toHaveLength(3);
    expect(run(c, 'kubectl rollout status deployment/web').lines.join(' ')).toContain('ImagePullBackOff');
    c = advance(run(c, 'kubectl rollout undo deployment/web').cluster, 3);
    expect(isHealthy(c, 'web')).toBe(true);
    expect(findDeployment(c, 'web')!.image).toBe('shop/web:1.4.2');
  });

  it('shows crash loops in status, describe and logs', () => {
    const c = advance(run(setup(), 'kubectl set image deployment/web web=shop/web:1.5.1').cluster, 4);
    const crashing = podsOf(c, 'web').find((p) => p.phase === 'CrashLoopBackOff')!;
    expect(crashing.restarts).toBeGreaterThan(0);
    expect(run(c, `kubectl describe pod ${crashing.name}`).lines.join('\n')).toMatch(/CrashLoopBackOff[\s\S]*Exit Code:\s+1/);
    expect(run(c, `kubectl logs ${crashing.name}`).lines.join('\n')).toContain('DATABASE_URL');
  });

  it('drains a node and moves its pods, then uncordons it', () => {
    let c = run(setup(), 'kubectl drain worker-1 --ignore-daemonsets').cluster;
    c = advance(c, 3);
    expect(isHealthy(c, 'web')).toBe(true);
    expect(podsOf(c, 'web').some((p) => p.node === 'worker-1')).toBe(false);
    expect(run(c, 'kubectl get nodes').lines.join('\n')).toContain('Ready,SchedulingDisabled');
    c = run(c, 'kubectl uncordon worker-1').cluster;
    expect(run(c, 'kubectl get nodes').lines.join('\n')).not.toContain('SchedulingDisabled');
  });
});

describe('kubectl output and errors', () => {
  it('explains a missing resource type and rejects malformed options before listing anything', () => {
    const c = setup();
    expect(run(c, 'kubectl get').lines[0]).toContain('kubectl get pods');
    for (const args of [
      [], ['-o', 'wide'], [''], ['pods', ''], ['nodes', '--namespace='], ['pods', '-n', 'invalid name'],
      ['pods', '-n', '--previous'], ['events', '-o', 'wide'], ['nodes', '-n', 'bad/namespace'],
      ['deployments', '--namespace', 'other', '-n', 'default'], ['pods', '-o', 'wide', 'bad-name', 'extra'],
    ]) {
      const result = kubectl(c, ['kubectl', 'get', ...args]);
      expect(result.error, args.join(' ')).toBe(true);
      expect(result.listed).toBeUndefined();
      expect(result.cluster).toBe(c);
      expect(result.lines.join(' ')).not.toMatch(/type ""|undefined|internal simulator/);
    }
  });

  it('looks up exactly one named object and rejects absent or malformed targets', () => {
    const c = setup();
    for (const [kind, name] of [['pod', c.pods[0]!.name], ['node', 'worker-2'], ['deployment', 'web']] as const) {
      for (const sep of [' ', '/']) {
        const found = run(c, `kubectl get ${kind}${sep}${name} -o wide`);
        expect(found.lines).toHaveLength(2);
        expect(found.lines[1]).toContain(name);
        expect(found.listed).toBeUndefined();
        expect(found.cluster).toBe(c);
        const absent = run(c, `kubectl get ${kind}${sep}missing`);
        expect(absent.error).toBe(true);
        expect(absent.lines[0]).toContain('NotFound');
      }
    }
    for (const arg of ['pod/', 'pod/a/b', 'node/worker-1 extra', 'events name', 'pods a b', 'deploy -o json', 'pods -n']) {
      expect(run(c, 'kubectl get ' + arg).error, arg).toBe(true);
    }
  });

  it('keeps nodes cluster scoped while filtering namespaced resources', () => {
    const c = setup();
    for (const line of ['k get no', 'kubectl get node/worker-1', 'kubectl describe node worker-1']) {
      expect(run(c, line + ' --namespace other')).toEqual(run(c, line));
    }
    expect(run(c, 'kubectl get pods -n other').lines).toEqual(['No resources found in other namespace.']);
    expect(run(c, 'kubectl get deploy web -n other').error).toBe(true);
    expect(run(c, 'kubectl get pods -n default').listed).toBe('pods');
  });

  it('prints kubectl-style tables', () => {
    const c = setup();
    const pods = run(c, 'kubectl get pods -o wide').lines;
    expect(pods[0]).toMatch(/^NAME\s+READY\s+STATUS\s+RESTARTS\s+AGE\s+NODE$/);
    expect(pods).toHaveLength(4);
    expect(run(c, 'kubectl get deploy').lines[1]).toMatch(/^web\s+3\/3\s+3\s+3/);
  });

  it('reports unknown resources, pods and commands as errors without changing state', () => {
    const c = setup();
    for (const line of ['kubectl get widgets', 'kubectl describe pod nope', 'kubectl delete pod nope', 'kubectl scale deployment web --replicas=-1', 'kubectl frobnicate', 'kubectl get pods --watch', 'kubectl delete pod web-1 --grace-period=0', 'rm -rf /', 'kubectl set image deployment/web other=x:1']) {
      const r = run(c, line);
      expect(r.error, line).toBe(true);
      expect(r.cluster).toBe(c);
    }
  });

  it('sleep advances simulated time', () => {
    const c = setup();
    expect(run(c, 'sleep 30').cluster.tick).toBe(c.tick + 3);
    expect(run(c, 'sleep 0').error).toBe(true);
  });
});

import { LABS } from '../../data/labs';
import { drainAdvice, startCluster, TASK_CHECKS } from './lab';

describe('Kubernetes lab tasks', () => {
  const lab = LABS.find((l) => l.id === 'kubernetes-cluster')!;
  const cmd = (state: { c: Cluster; listed: Set<ListedResource> }, line: string) => {
    const result = run(state.c, line);
    state.c = result.cluster;
    if (result.listed) state.listed.add(result.listed);
  };

  it('only credits exploration after two successful, non-empty lists', () => {
    const s = { c: startCluster(), listed: new Set<ListedResource>() };
    for (const line of ['kubectl get pods --wrong', 'kubectl get nodes --wrong', 'k get pods --previous',
      'k get pods -n other', 'k get pods missing', 'k get node worker-1']) cmd(s, line);
    expect(s.listed.size).toBe(0);
    expect(run({ ...s.c, pods: [] }, 'k get pods').listed).toBeUndefined();
    cmd(s, 'k get no -n other');
    expect(TASK_CHECKS.explore!(s.c, s.listed)).toBe(false);
    cmd(s, 'k get po -o wide');
    expect(TASK_CHECKS.explore!(s.c, s.listed)).toBe(true);
  });

  it('every task has a check and none pass at the start', () => {
    for (const t of lab.tasks) {
      expect(TASK_CHECKS[t.id], t.id).toBeTypeOf('function');
      expect(TASK_CHECKS[t.id]!(startCluster(), new Set()), t.id).toBe(false);
    }
  });

  it('requires all five pods to fit elsewhere before the worker reopens', () => {
    const s = { c: startCluster(), listed: new Set<ListedResource>() };
    const credited = () => TASK_CHECKS.drain!(s.c, s.listed);
    cmd(s, 'kubectl scale deployment web --replicas=5');
    cmd(s, 'sleep 20');
    s.c = failNode(s.c, 'worker-2');
    cmd(s, 'sleep 60');
    cmd(s, 'kubectl drain worker-1 --ignore-daemonsets');
    cmd(s, 'sleep 30');
    expect(drainAdvice(s.c)).toMatch(/4 of 5.*Recover worker-2/);
    expect(credited()).toBe(false);
    const early = { ...s };
    cmd(early, 'kubectl uncordon worker-1');
    cmd(early, 'sleep 20');
    expect(isHealthy(early.c, 'web')).toBe(true);
    expect(drainAdvice(early.c)).toMatch(/reopened before web was ready/);
    expect(TASK_CHECKS.drain!(early.c, early.listed)).toBe(false);
    cmd(early, 'kubectl cordon worker-1');
    cmd(early, 'kubectl uncordon worker-1');
    expect(TASK_CHECKS.drain!(early.c, early.listed)).toBe(false);

    s.c = recoverNode(s.c, 'worker-2');
    cmd(s, 'sleep 20');
    expect(drainAdvice(s.c)).toMatch(/now uncordon worker-1/);
    expect(credited()).toBe(false);
    cmd(s, 'kubectl uncordon worker-1');
    expect(credited()).toBe(true);
    expect(drainAdvice(s.c)).toBeUndefined();
  });

  it('does not count fewer replicas or an empty drain as a successful move', () => {
    const s = { c: startCluster(), listed: new Set<ListedResource>() };
    cmd(s, 'kubectl drain worker-1 --ignore-daemonsets');
    cmd(s, 'kubectl scale deployment web --replicas=2');
    cmd(s, 'sleep 30');
    expect(drainAdvice(s.c)).toContain('original target of 3');
    cmd(s, 'kubectl uncordon worker-1');
    cmd(s, 'kubectl drain worker-1 --ignore-daemonsets');
    cmd(s, 'kubectl uncordon worker-1');
    expect(TASK_CHECKS.drain!(s.c, s.listed)).toBe(false);
  });

  it('each task can be completed with the commands its hints describe', () => {
    const s = { c: startCluster(), listed: new Set<ListedResource>() };
    const done = (id: string) => TASK_CHECKS[id]!(s.c, s.listed);
    cmd(s, 'kubectl get pods -o wide');
    cmd(s, 'kubectl get nodes');
    expect(done('explore')).toBe(true);
    cmd(s, `kubectl delete pod ${podsOf(s.c, 'web')[0]!.name}`);
    cmd(s, 'sleep 20');
    expect(done('self-heal')).toBe(true);
    cmd(s, 'kubectl scale deployment web --replicas=5');
    cmd(s, 'sleep 20');
    expect(done('scale')).toBe(true);
    s.c = failNode(s.c, 'worker-2');
    cmd(s, 'sleep 60');
    expect(done('node-failure')).toBe(true);
    s.c = recoverNode(s.c, 'worker-2');
    cmd(s, 'kubectl set image deployment/web web=shop/web:1.6.0');
    cmd(s, 'sleep 30');
    expect(done('bad-rollout')).toBe(false);
    cmd(s, 'kubectl rollout undo deployment/web');
    cmd(s, 'sleep 30');
    expect(done('bad-rollout')).toBe(true);
    cmd(s, 'kubectl drain worker-1 --ignore-daemonsets');
    cmd(s, 'sleep 30');
    cmd(s, 'kubectl uncordon worker-1');
    expect(done('drain')).toBe(true);
  });
});

describe('kubectl rejects extra words and misapplied options in Full lab', () => {
  it.each([
    'kubectl scale deploy/web --replicas', 'kubectl scale deploy/web --replicas=', 'k scale deploy/web --replicas=0x5',
    'k scale deploy/web --replicas=1 --replicas=5', 'k scale deploy/web --replicas=4 extra',
    'kubectl scale deploy/web/more --replicas=5', 'k scale deploy web -replicas 5', 'k get pods --o wide',
    'kubectl describe deployment web ignored', 'kubectl drain worker-1 extra', 'k drain worker-1 --replicas=1',
    'kubectl set image deploy/web web=shop/web:1.5.0 garbage', 'kubectl set image deploy/web web=shop/web:1.5.0=oops',
    'k set image deployment/web anything web=shop/web:1.5.0', 'kubectl rollout undo deploy/web extra',
    'k cordon worker-1 --ignore-daemonsets', 'kubectl uncordon worker-1 extra', 'sleep 10 extra', 'sleep 1e2',
    'k get pods --namespace default -n default', 'kubectl drain worker-1 --ignore-daemonsets=false',
  ])('does not change the cluster for %s', line => {
    const cluster = setup();
    const result = run(cluster, line);
    expect(result.error).toBe(true);
    expect(result.cluster).toBe(cluster);
    expect(result.listed).toBeUndefined();
  });
  it('refuses an empty word, surplus pod names, and nonexistent previous logs', () => {
    const cluster = setup();
    const name = cluster.pods[0]!.name;
    for (const words of [['k', 'delete', 'pod', name, 'other'], ['k', 'scale', 'deploy/web', '--replicas', ''], ['k', 'logs', name, '--previous'], ['k', 'logs', name, 'extra']]) {
      expect(kubectl(cluster, words)).toMatchObject({ error: true, cluster });
    }
  });
});
