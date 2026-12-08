/** What a compromised pod can do with its service account permissions, and which pods it can reach on the network. Numbers are illustrative. */
import type { Inputs, Outcome, PanelModel } from '../../lesson-kit/model';

const TONE = { ok: 'ok', busy: 'warn', overloaded: 'bad' } as const;

/** A compromised pod uses its service account token. */
export function rbac(role: string) {
  const secrets = role === 'clusterAdmin' ? 'all namespaces' : role === 'namespaceEdit' ? 'its namespace' : 'none';
  const canDeploy = role !== 'readConfigMaps';
  const key = role === 'clusterAdmin' ? 'clusterTakeover' : role === 'namespaceEdit' ? 'namespaceTakeover' : 'leastPrivilege';
  return { secrets, canDeploy, key };
}

/** Pods the compromised frontend pod can open connections to, out of 40 pods in the cluster. */
export function network(defaultDeny: boolean, allowDb: boolean) {
  const reachable = defaultDeny ? (allowDb ? 0 : 0) + 2 : 40;
  const frontendToDb = !defaultDeny || allowDb;
  const key = !defaultDeny ? 'flat' : allowDb ? 'tooOpen' : 'segmented';
  return { reachable: defaultDeny && allowDb ? 5 : reachable, frontendToDb, key };
}

export const EXPERIMENT: PanelModel = {
  testId: 'rbac-exp',
  controls: [
    { kind: 'choice', id: 'role', labelKey: 'exp.role', options: [{ value: 'clusterAdmin', labelKey: 'exp.role.clusterAdmin' }, { value: 'namespaceEdit', labelKey: 'exp.role.namespaceEdit' }, { value: 'readConfigMaps', labelKey: 'exp.role.readConfigMaps' }], initial: 'clusterAdmin' },
  ],
  evaluate(x: Inputs): Outcome {
    const r = rbac(x.role as string);
    const level = ({'clusterTakeover': 'overloaded', 'namespaceTakeover': 'busy', 'leastPrivilege': 'ok'} as Record<string, Outcome['status']>)[r.key] ?? 'overloaded';
    return {
      status: level,
      statusKey: `exp.status.${r.key}`,
      metrics: [
        { labelKey: 'exp.m.secrets', value: r.secrets, tone: TONE[level] },
        { labelKey: 'exp.m.deploy', value: r.canDeploy ? '@exp.yes' : '@exp.no' },
      ],
    };
  },
};

export const BREAK_IT: PanelModel = {
  testId: 'netpol-break',
  controls: [
    { kind: 'toggle', id: 'deny', labelKey: 'break.deny', initial: false },
    { kind: 'toggle', id: 'allowdb', labelKey: 'break.allowdb', initial: false },
  ],
  evaluate(x: Inputs): Outcome {
    const r = network(x.deny as boolean, x.allowdb as boolean);
    const level = ({'flat': 'overloaded', 'tooOpen': 'busy', 'segmented': 'ok'} as Record<string, Outcome['status']>)[r.key] ?? 'overloaded';
    return {
      status: level,
      statusKey: `break.status.${r.key}`,
      metrics: [
        { labelKey: 'break.m.reach', value: r.reachable, tone: TONE[level] },
        { labelKey: 'break.m.db', value: r.frontendToDb ? '@break.yes' : '@break.no' },
      ],
    };
  },
};
