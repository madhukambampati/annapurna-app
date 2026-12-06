import type { ClusterState } from '../lessons/kubernetes-node-failure/sim';

export const CLUSTER_COMMANDS = ['kubectl get nodes', 'kubectl get pods', 'kubectl get events'] as const;

export function readClusterCommand(input: string, cluster: ClusterState) {
  switch (input.trim().replace(/\s+/g, ' ')) {
    case 'kubectl get nodes':
      return ['NAME\tSTATUS', ...cluster.nodes.map((node) => `${node.id}\t${node.ready ? 'Ready' : 'NotReady'}`)];
    case 'kubectl get pods':
      return ['NAME\tSTATUS\tNODE', ...cluster.pods.map((pod) => `${pod.id}\t${pod.phase}\t${pod.node ?? '-'}`)];
    case 'kubectl get events':
      return ['TIME\tSIMULATED EVENT\tOBJECT', ...cluster.events.map((event) => `${event.time}s\t${event.type}\t${event.node ?? event.pod ?? '-'}`)];
    default:
      return null;
  }
}
