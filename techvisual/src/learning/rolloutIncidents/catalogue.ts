export const ROLLOUT_INCIDENTS = {
  crashloopbackoff: { page: 'crashLoop', cause: 'startup', evidence: 'logs', action: 'restoreConfig' },
  'failed-readiness-probe': { page: 'readinessFailure', cause: 'readiness', evidence: 'events', action: 'fixProbe' },
  'pending-kubernetes-pod': { page: 'pendingPod', cause: 'capacity', evidence: 'events', action: 'addCapacity' },
  imagepullbackoff: { page: 'imagePull', cause: 'image', evidence: 'events', action: 'restoreImage' },
  'kubernetes-service-unreachable': { page: 'serviceRoute', cause: 'service', evidence: 'service', action: 'fixService' },
} as const;

export type IncidentId = keyof typeof ROLLOUT_INCIDENTS;

export const INCIDENT_IDS = Object.keys(ROLLOUT_INCIDENTS) as IncidentId[];
export const INCIDENT_CAUSES = ['startup', 'readiness', 'capacity', 'image', 'service'] as const;
export type IncidentCause = (typeof INCIDENT_CAUSES)[number];
export const INCIDENT_ACTIONS = ['restoreConfig', 'fixProbe', 'addCapacity', 'restoreImage', 'fixService', 'repeat', 'rollback'] as const;
export type IncidentAction = (typeof INCIDENT_ACTIONS)[number];

export function isIncidentId(value: unknown): value is IncidentId {
  return typeof value === 'string' && Object.prototype.hasOwnProperty.call(ROLLOUT_INCIDENTS, value);
}
