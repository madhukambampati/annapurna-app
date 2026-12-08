import { describe, expect, it } from 'vitest';
import { initialInputs, type PanelModel } from '../../lesson-kit/model';
import { BREAK_IT, EXPERIMENT, network, rbac } from './sim';

describe('rbac-network-policies model', () => {
  it('cluster-admin means cluster takeover', () => {
    expect(rbac('clusterAdmin')).toMatchObject({"secrets": "all namespaces", "key": "clusterTakeover"});
  });
  it('a single ConfigMap permission is least privilege', () => {
    expect(rbac('readConfigMaps')).toMatchObject({"canDeploy": false, "key": "leastPrivilege"});
  });
  it('without policies the network is flat', () => {
    expect(network(false, false)).toMatchObject({"reachable": 40, "key": "flat"});
  });
  it('default deny limits reach', () => {
    expect(network(true, false)).toMatchObject({"reachable": 2, "frontendToDb": false, "key": "segmented"});
  });
});

function changes(m: PanelModel) {
  const start = initialInputs(m);
  const before = m.evaluate(start).statusKey;
  return m.controls.some((c) => {
    const vals = c.kind === 'toggle' ? [!c.initial] : c.kind === 'choice' ? c.options.map((o) => o.value) : [c.max, c.min];
    return vals.some((v) => m.evaluate({ ...start, [c.id]: v }).statusKey !== before);
  });
}

describe('panels', () => {
  it('one control change alters each panel status', () => {
    expect(changes(EXPERIMENT)).toBe(true);
    expect(changes(BREAK_IT)).toBe(true);
  });
});
