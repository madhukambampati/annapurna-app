/**
 * Repair stages for the Kubernetes troubleshooting scenarios. One small
 * deployment model computes pod status and Service endpoints from the
 * simulator state; each scenario starts it broken in its own way. Rollbacks
 * and unsafe workarounds restore traffic but count as mitigation, not repair.
 * Ported in spirit from the Codex rollout drills onto Claude's scenario engine.
 */
import type { CheckResult, RepairAction, RepairSpec, RepairState } from '../../platform/scenario/repair';

interface Workload {
  deployment: string;
  service: string;
  replicas: number;
  /** Tags that exist in the registry. */
  registry: string[];
  /** Allocatable CPU (millicores) left for this workload across all nodes. */
  freeCpuM: number;
}

const POD_SUFFIX = ['7c9f4-2xkqp', '7c9f4-8mzt5', '7c9f4-l4wd9', '7c9f4-q7rnc', '7c9f4-vb2hs', '7c9f4-c8kfj', '7c9f4-j5ptn', '7c9f4-h3sxm', '7c9f4-r6dwz', '7c9f4-t9gyb'];

/** Base state every scenario shares; each scenario overrides what is broken. */
const HEALTHY: RepairState = {
  revision: 'candidate',
  image: 'ok',
  configOk: true,
  cpuRequestM: 300,
  memLimitMi: 768,
  peakMemMi: 300,
  probePath: '/health',
  healthPath: '/health',
  selector: 'app=svc',
  podLabel: 'app=svc',
};

function check(w: Workload, s: RepairState): CheckResult {
  const rolledBack = s.revision === 'previous';
  const imageMissing = !rolledBack && s.image !== 'ok' && !w.registry.includes(String(s.image));
  const cpu = Number(s.cpuRequestM);
  const scheduled = cpu === 0 ? w.replicas : Math.min(w.replicas, Math.floor(w.freeCpuM / cpu));
  const memLimit = Number(s.memLimitMi);
  const oom = !rolledBack && memLimit > 0 && Number(s.peakMemMi) > memLimit;
  const crash = !rolledBack && !s.configOk;
  const probeOk = rolledBack || s.probePath === 'none' || s.probePath === s.healthPath;
  const routed = s.selector === s.podLabel;

  const rows = Array.from({ length: w.replicas }, (_, i) => {
    const name = `${w.deployment}-${POD_SUFFIX[i]}`;
    if (i >= scheduled) return { name, ready: false, line: `${name}   0/1   Pending            0` };
    if (imageMissing) return { name, ready: false, line: `${name}   0/1   ImagePullBackOff   0` };
    if (crash) return { name, ready: false, line: `${name}   0/1   CrashLoopBackOff   7` };
    if (oom) return { name, ready: false, line: `${name}   0/1   OOMKilled          3` };
    if (!probeOk) return { name, ready: false, line: `${name}   0/1   Running            0` };
    return { name, ready: true, line: `${name}   1/1   Running            0` };
  });
  const ready = rows.filter((r) => r.ready).length;
  const endpoints = routed ? ready : 0;
  const lines = [
    `$ kubectl get pods -l app=${w.deployment}`,
    'NAME                          READY   STATUS             RESTARTS',
    ...rows.map((r) => r.line),
    `$ kubectl get endpoints ${w.service}`,
    `NAME   ENDPOINTS`,
    `${w.service}   ${endpoints ? Array.from({ length: Math.min(endpoints, 3) }, (_, i) => `10.244.${i + 1}.${17 + i}:8080`).join(',') + (endpoints > 3 ? ` + ${endpoints - 3} more` : '') : '<none>'}`,
  ];
  const allReady = ready === w.replicas && endpoints === w.replicas;
  if (allReady && rolledBack) return { lines, outcome: 'mitigated', summary: 'Traffic is restored on the previous version. That buys time, but the release itself is still broken: apply the real fix and check again.' };
  if (allReady && (cpu === 0 || memLimit === 0 || s.probePath === 'none')) {
    return { lines, outcome: 'mitigated', summary: 'Pods serve traffic, but only because a safety setting was removed. That hides the problem and creates a new risk: apply the real fix and check again.' };
  }
  if (allReady) return { lines, outcome: 'healthy', summary: `All ${w.replicas} pods are ready and the Service has ${endpoints} endpoints. The repair is verified.` };
  return { lines, outcome: 'failing', summary: `${ready} of ${w.replicas} pods ready and ${endpoints} endpoints. The workload is still unhealthy.` };
}

const restart = (deployment: string): RepairAction => ({ id: 'restart', label: 'Restart the pods', command: `kubectl rollout restart deployment/${deployment}`, set: {} });

export const KUBERNETES_REPAIRS: Record<string, RepairSpec> = {
  crashloopbackoff: (() => {
    const w: Workload = { deployment: 'orders', service: 'orders', replicas: 3, registry: [], freeCpuM: 4000 };
    const spec: RepairSpec = {
      initial: { ...HEALTHY, configOk: false },
      checkCommand: 'kubectl get pods -l app=orders; kubectl get endpoints orders',
      check: (s) => check(w, s),
      actions: [
        { id: 'secret', label: 'Provide DATABASE_URL from a secret', command: 'kubectl create secret generic orders-db --from-literal=DATABASE_URL=…; kubectl set env deployment/orders --from=secret/orders-db', set: { configOk: true } },
        { id: 'memory', label: 'Raise the memory limit to 1 GiB', command: 'kubectl set resources deployment/orders --limits=memory=1Gi', set: { memLimitMi: 1024 } },
        restart('orders'),
        { id: 'rollback', label: 'Roll back to 2.2.4', command: 'kubectl rollout undo deployment/orders', set: { revision: 'previous' } },
      ],
    };
    return spec;
  })(),
  imagepullbackoff: (() => {
    const w: Workload = { deployment: 'catalogue', service: 'catalogue', replicas: 3, registry: ['4.1.0'], freeCpuM: 4000 };
    const spec: RepairSpec = {
      initial: { ...HEALTHY, image: '4.1.O' },
      checkCommand: 'kubectl get pods -l app=catalogue; kubectl get endpoints catalogue',
      check: (s) => check(w, s),
      actions: [
        { id: 'tag', label: 'Correct the image tag to 4.1.0', command: 'kubectl set image deployment/catalogue catalogue=registry.example.test/catalogue:4.1.0', set: { image: '4.1.0' } },
        { id: 'pullsecret', label: 'Recreate the registry pull secret', command: 'kubectl create secret docker-registry regcred …', set: {} },
        restart('catalogue'),
        { id: 'rollback', label: 'Roll back to the previous image', command: 'kubectl rollout undo deployment/catalogue', set: { revision: 'previous' } },
      ],
    };
    return spec;
  })(),
  'pending-insufficient-cpu': (() => {
    const w: Workload = { deployment: 'web', service: 'web', replicas: 10, registry: [], freeCpuM: 8000 };
    const spec: RepairSpec = {
      initial: { ...HEALTHY, cpuRequestM: 2000 },
      checkCommand: 'kubectl get pods -l app=web; kubectl get endpoints web',
      check: (s) => check(w, s),
      actions: [
        { id: 'rightsize', label: 'Lower the CPU request to 300m', command: 'kubectl set resources deployment/web --requests=cpu=300m', set: { cpuRequestM: 300 } },
        { id: 'norequests', label: 'Remove all CPU requests', command: 'kubectl set resources deployment/web --requests=cpu=0', set: { cpuRequestM: 0 } },
        restart('web'),
      ],
    };
    return spec;
  })(),
  oomkilled: (() => {
    const w: Workload = { deployment: 'reports', service: 'reports', replicas: 2, registry: [], freeCpuM: 4000 };
    const spec: RepairSpec = {
      initial: { ...HEALTHY, memLimitMi: 512, peakMemMi: 1900 },
      checkCommand: 'kubectl get pods -l app=reports; kubectl get endpoints reports',
      check: (s) => check(w, s),
      actions: [
        { id: 'stream', label: 'Deploy batch streaming and set the limit to 768 MiB', command: 'deploy reports 1.8.1 (streams rows in batches of 5,000); kubectl set resources deployment/reports --limits=memory=768Mi', set: { peakMemMi: 310, memLimitMi: 768 } },
        { id: 'raise', label: 'Raise the memory limit to 1 GiB', command: 'kubectl set resources deployment/reports --limits=memory=1Gi', set: { memLimitMi: 1024 } },
        { id: 'nolimit', label: 'Remove the memory limit', command: 'kubectl set resources deployment/reports --limits=memory=0', set: { memLimitMi: 0 } },
        restart('reports'),
      ],
    };
    return spec;
  })(),
  'service-no-endpoints': (() => {
    const w: Workload = { deployment: 'payments', service: 'payments', replicas: 3, registry: [], freeCpuM: 4000 };
    const spec: RepairSpec = {
      initial: { ...HEALTHY, selector: 'app=payments', podLabel: 'app.kubernetes.io/name=payments' },
      checkCommand: 'kubectl get pods -l app=payments; kubectl get endpoints payments',
      check: (s) => check(w, s),
      actions: [
        { id: 'selector', label: 'Update the Service selector to app.kubernetes.io/name=payments', command: 'kubectl patch service payments -p \'{"spec":{"selector":{"app.kubernetes.io/name":"payments"}}}\'', set: { selector: 'app.kubernetes.io/name=payments' } },
        restart('payments'),
        { id: 'port', label: 'Change the Service targetPort to 80', command: 'kubectl patch service payments -p \'{"spec":{"ports":[{"port":8080,"targetPort":80}]}}\'', set: {} },
      ],
    };
    return spec;
  })(),
  'readiness-probe-failing': (() => {
    const w: Workload = { deployment: 'search', service: 'search', replicas: 3, registry: [], freeCpuM: 4000 };
    const spec: RepairSpec = {
      initial: { ...HEALTHY, probePath: '/healthz', healthPath: '/internal/ready' },
      checkCommand: 'kubectl get pods -l app=search; kubectl get endpoints search',
      check: (s) => check(w, s),
      actions: [
        { id: 'probe', label: 'Point the readiness probe at /internal/ready', command: 'kubectl patch deployment search … readinessProbe.httpGet.path=/internal/ready', set: { probePath: '/internal/ready' } },
        { id: 'noprobe', label: 'Remove the readiness probe', command: 'kubectl patch deployment search --type=json -p=\'[{"op":"remove","path":"/spec/template/spec/containers/0/readinessProbe"}]\'', set: { probePath: 'none' } },
        restart('search'),
        { id: 'rollback', label: 'Roll back to 2.9.x', command: 'kubectl rollout undo deployment/search', set: { revision: 'previous' } },
      ],
    };
    return spec;
  })(),
};
