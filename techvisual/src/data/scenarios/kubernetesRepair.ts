/**
 * Repair stages for the Kubernetes troubleshooting scenarios. One small
 * deployment model computes pod status and Service endpoints from the
 * simulator state; each scenario starts it broken in its own way. Rollbacks
 * and unsafe workarounds restore traffic but count as mitigation, not repair.
 * Ported in spirit from the Codex rollout drills onto Claude's scenario engine.
 */
import type { CheckResult, RepairAction, RepairSpec, RepairState } from '../../platform/scenario/repair';
import { CATALOGUE_PODS, PAYMENTS_PODS, SEARCH_PODS } from './kubernetes';

interface Workload {
  deployment: string;
  service: string;
  replicas: number;
  /** A rolling update keeps the serving pods until its extra candidate is ready. */
  existing?: { ready: string[]; candidate?: string; labels?: string };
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

function podCommand(w: Workload) {
  return w.existing?.labels
    ? `kubectl get pods -l ${w.existing.labels.split(',')[0]} --show-labels`
    : `kubectl get pods -l app=${w.deployment}`;
}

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

  // Verification shows the whole deployment. A failed rollout can still
  // serve traffic through the old version without qualifying as a repair.
  const stalledPod = imageMissing || !probeOk ? w.existing?.candidate : undefined;
  const serving = rolledBack || stalledPod || !w.existing?.candidate ? w.existing?.ready : undefined;
  const labels = w.existing?.labels;
  const rows = Array.from({ length: w.replicas }, (_, i) => {
    const name = serving?.[i] ?? `${w.deployment}-${POD_SUFFIX[i]}`;
    if (i >= scheduled) return { ready: false, line: `${name}   0/1   Pending            0` };
    if (crash) return { ready: false, line: `${name}   0/1   CrashLoopBackOff   7` };
    if (oom) return { ready: false, line: `${name}   0/1   OOMKilled          3` };
    return { ready: true, line: `${name}   1/1   Running            0${labels ? '   ' + labels : ''}` };
  });
  if (stalledPod) {
    const status = imageMissing ? 'ImagePullBackOff' : 'Running';
    rows.push({ ready: false, line: `${stalledPod}   0/1   ${status.padEnd(19)}0` });
  }
  const ready = rows.filter((r) => r.ready).length;
  const endpoints = routed ? ready : 0;
  const port = s.targetPort ?? 8080;
  const lines = [
    `$ ${podCommand(w)}`,
    'NAME                          READY   STATUS             RESTARTS' + (labels ? '   LABELS' : ''),
    ...rows.map((r) => r.line),
    `$ kubectl get endpoints ${w.service}`,
    'NAME   ENDPOINTS',
    `${w.service}   ${endpoints ? Array.from({ length: Math.min(endpoints, 3) }, (_, i) => `10.244.${i + 1}.${17 + i}:${port}`).join(',') + (endpoints > 3 ? ` + ${endpoints - 3} more` : '') : '<none>'}`,
  ];
  if (stalledPod) {
    return { lines, outcome: 'failing', summary: `The new pod is not ready. The ${ready} older pods still serve traffic through ${endpoints} Service endpoints. The rollout is stalled.` };
  }
  if (endpoints && port !== 8080) {
    return { lines, outcome: 'failing', summary: `The Service sends traffic to port ${port}, but payments listens on 8080. Restore the correct target port.` };
  }
  const allReady = ready === w.replicas && endpoints === w.replicas;
  if (allReady && rolledBack) return { lines, outcome: 'mitigated', summary: 'The previous version is serving traffic. Redeploy the corrected release and run a fresh verification.' };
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
      checkCommand: `${podCommand(w)}; kubectl get endpoints ${w.service}`,
      check: (s) => check(w, s),
      actions: [
        { id: 'secret', label: 'Provide DATABASE_URL from a secret and redeploy orders 2.3.0', command: 'Create the orders-db Secret in shop. Reference DATABASE_URL from it in the orders 2.3.0 Deployment and reapply the manifest.', set: { revision: 'candidate', configOk: true } },
        { id: 'memory', label: 'Raise the memory limit to 1 GiB', command: 'kubectl set resources deployment/orders --limits=memory=1Gi', set: { memLimitMi: 1024 } },
        restart('orders'),
        { id: 'rollback', label: 'Roll back to 2.2.4', command: 'kubectl rollout undo deployment/orders', set: { revision: 'previous' } },
      ],
    };
    return spec;
  })(),
  imagepullbackoff: (() => {
    const w: Workload = { deployment: 'catalogue', service: 'catalogue', replicas: CATALOGUE_PODS.ready.length, existing: CATALOGUE_PODS, registry: ['4.1.0'], freeCpuM: 4000 };
    const spec: RepairSpec = {
      initial: { ...HEALTHY, image: '4.1.O' },
      checkCommand: `${podCommand(w)}; kubectl get endpoints ${w.service}`,
      check: (s) => check(w, s),
      actions: [
        { id: 'tag', label: 'Correct the image tag and redeploy catalogue 4.1.0', command: 'kubectl set image deployment/catalogue catalogue=registry.example.com/shop/catalogue:4.1.0', set: { revision: 'candidate', image: '4.1.0' } },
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
      checkCommand: `${podCommand(w)}; kubectl get endpoints ${w.service}`,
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
      checkCommand: `${podCommand(w)}; kubectl get endpoints ${w.service}`,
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
    const w: Workload = { deployment: 'payments', service: 'payments', replicas: PAYMENTS_PODS.ready.length, existing: PAYMENTS_PODS, registry: [], freeCpuM: 4000 };
    const spec: RepairSpec = {
      initial: { ...HEALTHY, selector: 'app=payments', podLabel: 'app.kubernetes.io/name=payments', targetPort: 8080 },
      checkCommand: `${podCommand(w)}; kubectl get endpoints ${w.service}`,
      check: (s) => check(w, s),
      actions: [
        {
          id: 'selector',
          label: 'Replace the selector with app.kubernetes.io/name=payments and use target port 8080',
          command: `kubectl patch service payments --type=json -p='[{"op":"replace","path":"/spec/selector","value":{"app.kubernetes.io/name":"payments"}},{"op":"replace","path":"/spec/ports/0/targetPort","value":8080}]'`,
          set: { selector: 'app.kubernetes.io/name=payments', targetPort: 8080 },
        },
        restart('payments'),
        { id: 'port', label: 'Change the Service targetPort to 80', command: `kubectl patch service payments --type=json -p='[{"op":"replace","path":"/spec/ports/0/targetPort","value":80}]'`, set: { targetPort: 80 } },
      ],
    };
    return spec;
  })(),
  'readiness-probe-failing': (() => {
    const w: Workload = { deployment: 'search', service: 'search', replicas: SEARCH_PODS.ready.length, existing: SEARCH_PODS, registry: [], freeCpuM: 4000 };
    const spec: RepairSpec = {
      initial: { ...HEALTHY, probePath: '/healthz', healthPath: '/internal/ready' },
      checkCommand: `${podCommand(w)}; kubectl get endpoints ${w.service}`,
      check: (s) => check(w, s),
      actions: [
        { id: 'probe', label: 'Point the readiness probe at /internal/ready and redeploy search 3.0.0', command: 'Set readinessProbe.httpGet.path to /internal/ready in the search 3.0.0 Deployment and reapply the manifest.', set: { revision: 'candidate', probePath: '/internal/ready' } },
        { id: 'noprobe', label: 'Remove the readiness probe', command: 'kubectl patch deployment search --type=json -p=\'[{"op":"remove","path":"/spec/template/spec/containers/0/readinessProbe"}]\'', set: { probePath: 'none' } },
        restart('search'),
        { id: 'rollback', label: 'Roll back to 2.9.x', command: 'kubectl rollout undo deployment/search', set: { revision: 'previous' } },
      ],
    };
    return spec;
  })(),
};
