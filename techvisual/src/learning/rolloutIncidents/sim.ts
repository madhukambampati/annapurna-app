import { ROLLOUT_INCIDENTS, type IncidentAction, type IncidentId } from './catalogue';

export const CPU_REQUEST = 750;
export const STABLE_ENDPOINTS = 2;
export const CORRECT_PROBE_PATH = '/health/ready';
export const PREVIOUS_PROBE_PATH = '/readyz';

export const AVAILABLE_IMAGE = 'registry.example.test/checkout:validated';
export const MISSING_IMAGE = 'registry.example.test/checkout:missing-build';

type PodStatus = 'Pending' | 'ImagePullBackOff' | 'CrashLoopBackOff' | 'Running';

interface Configuration {
  checkoutMode: boolean;
  probePath: typeof CORRECT_PROBE_PATH | typeof PREVIOUS_PROBE_PATH;
  availableCpu: number;
  image: typeof AVAILABLE_IMAGE | typeof MISSING_IMAGE;
  serviceSelector: 'checkout' | 'payments';
}

export interface Rollout {
  revision: 'candidate' | 'previous';
  configuration: Configuration;
  restarts: number;
  verified: boolean;
}

export function createRollout(id: IncidentId): Rollout {
  const { cause } = ROLLOUT_INCIDENTS[id];
  return {
    revision: 'candidate',
    configuration: {
      image: cause === 'image' ? MISSING_IMAGE : AVAILABLE_IMAGE,
      serviceSelector: cause === 'service' ? 'payments' : 'checkout',
      checkoutMode: cause !== 'startup',
      probePath: cause === 'readiness' ? PREVIOUS_PROBE_PATH : CORRECT_PROBE_PATH,
      availableCpu: cause === 'capacity' ? 500 : 1000,
    },
    restarts: cause === 'startup' ? 3 : 0,
    verified: true,
  };
}

export function rolloutStatus(rollout: Rollout) {
  const { availableCpu, checkoutMode, probePath, image, serviceSelector } = rollout.configuration;
  const routed = serviceSelector === 'checkout';
  if (rollout.revision === 'previous') {
    return { podStatus: null, ready: false, restarts: 0, endpoints: routed ? STABLE_ENDPOINTS : 0, condition: 'rolledBack' } as const;
  }
  const scheduled = availableCpu >= CPU_REQUEST;
  const pulled = scheduled && image === AVAILABLE_IMAGE;
  const started = pulled && checkoutMode;
  const ready = started && probePath === CORRECT_PROBE_PATH;
  const podStatus: PodStatus = !scheduled ? 'Pending' : !pulled ? 'ImagePullBackOff'
    : !started ? 'CrashLoopBackOff' : 'Running';
  const condition = !scheduled ? 'unschedulable' : !pulled ? 'waitingImage'
    : !started ? 'crashing' : !ready ? 'notReady' : routed ? 'ready' : 'noRoute';
  return {
    podStatus, ready, condition, restarts: podStatus === 'CrashLoopBackOff' ? rollout.restarts : 0,
    endpoints: routed ? STABLE_ENDPOINTS + Number(ready) : 0,
  } as const;
}

export function applyIntervention(rollout: Rollout, action: IncidentAction): Rollout {
  if (action === 'rollback') return { ...rollout, revision: 'previous', restarts: 0, verified: false };
  const configuration = { ...rollout.configuration };
  switch (action) {
    case 'restoreConfig':
      configuration.checkoutMode = true;
      break;
    case 'fixProbe':
      configuration.probePath = CORRECT_PROBE_PATH;
      break;
    case 'addCapacity':
      configuration.availableCpu = 1000;
      break;
    case 'restoreImage':
      configuration.image = AVAILABLE_IMAGE;
      break;
    case 'fixService':
      configuration.serviceSelector = 'checkout';
      break;
    case 'repeat':
      break;
  }
  return { ...rollout, revision: 'candidate', configuration, verified: false };
}

export const verifyRollout = (rollout: Rollout): Rollout => ({
  ...rollout,
  verified: true,
  restarts: rolloutStatus(rollout).condition === 'crashing' ? Math.min(Math.max(3, rollout.restarts + 1), 99) : 0,
});

export function isRepaired(rollout: Rollout) {
  return rollout.verified && rolloutStatus(rollout).condition === 'ready';
}

export const COMMANDS = [
  { id: 'pods', command: 'kubectl get pods' },
  { id: 'events', command: 'kubectl describe pod checkout-candidate' },
  { id: 'logs', command: 'kubectl logs checkout-candidate --previous' },
  { id: 'service', command: 'kubectl describe service checkout' },
  { id: 'endpoints', command: 'kubectl get endpointslices -l kubernetes.io/service-name=checkout' },
] as const;

export type CommandId = (typeof COMMANDS)[number]['id'];

export function readEvidence(rollout: Rollout, command: CommandId): string[] {
  const observed = rolloutStatus(rollout);
  const { condition } = observed;
  switch (command) {
    case 'pods': {
      const stable = ['NAME                     READY   STATUS             RESTARTS', 'checkout-stable-a        1/1     Running            0', 'checkout-stable-b        1/1     Running            0'];
      return observed.podStatus === null
        ? stable
        : [...stable, `checkout-candidate       ${observed.ready ? '1/1' : '0/1'}     ${observed.podStatus.padEnd(18)} ${observed.restarts}`];
    }
    case 'events':
      return {
        unschedulable: ['PodScheduled=False', 'Warning  FailedScheduling  0/1 eligible nodes fit: Insufficient cpu.'],
        crashing: ['State: Waiting (CrashLoopBackOff)', 'Last State: Terminated (Exit Code 78)', 'Warning  BackOff  Back-off restarting failed container.'],
        notReady: ['State: Running', 'Ready=False', `Warning  Unhealthy  HTTP probe ${rollout.configuration.probePath} returned 404.`],
        ready: ['State: Running', 'Ready=True'],
        noRoute: ['State: Running', 'Ready=True', 'No pod-level warnings in this fixture.'],
        waitingImage: [`Warning  Failed  Error pulling ${rollout.configuration.image}: manifest unknown.`, 'State: Waiting (ImagePullBackOff)'],
        rolledBack: ['checkout-candidate: absent after rollback.'],
      }[condition];
    case 'logs':
      return condition === 'crashing'
        ? ['ERROR: required setting CHECKOUT_MODE is missing.', 'Application exited with configuration error (78).']
        : ['No terminated container instance with previous logs is available in this fixture.'];
    case 'service':
      return [`Selector: app=${rollout.configuration.serviceSelector}`, 'Checkout Pod label: app=checkout'];
    case 'endpoints':
      if (rollout.configuration.serviceSelector !== 'checkout') return ['No matching endpoints selected by Service checkout.'];
      return ['SERVICE    ENDPOINT           READY', 'checkout   checkout-stable-a  true', 'checkout   checkout-stable-b  true',
        ...(observed.podStatus !== null && observed.podStatus !== 'Pending'
          ? [`checkout   checkout-candidate  ${observed.ready}`]
          : [])];
  }
}
