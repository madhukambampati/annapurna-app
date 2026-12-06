/**
 * Interactive labs: simulated environments with a terminal and tasks. Every
 * lab is a browser simulation; no real infrastructure is created.
 */
import type { Level } from './types';

export interface LabTask {
  id: string;
  title: string;
  detail: string;
  /** Progressive hints, shown one at a time. */
  hints: string[];
}

export interface Lab {
  id: string;
  title: string;
  summary: string;
  topic: string;
  level: Level;
  minutes: number;
  tags: string[];
  /** Short paragraphs explaining what the learner practises and why it matters at work. */
  intro: string[];
  tasks: LabTask[];
  /** Lessons to read first (lesson ids). */
  prerequisites: string[];
}

export interface PlannedLab {
  title: string;
  topic: string;
  summary: string;
}

export const LABS: readonly Lab[] = [
  {
    id: 'kubernetes-cluster',
    title: 'Kubernetes cluster lab',
    summary: 'Run kubectl against a simulated three-node cluster: self-healing, scaling, node failure, a broken rollout and node maintenance.',
    topic: 'kubernetes',
    level: 'intermediate',
    minutes: 30,
    tags: ['kubectl', 'pods', 'deployments', 'rollout', 'drain', 'node failure', 'ImagePullBackOff'],
    intro: [
      'This lab gives you a small simulated cluster with three worker nodes and one Deployment called web. You work with the same kubectl commands you would use on a real cluster, and the diagram shows what the control plane does in response.',
      'The tasks follow situations DevOps and platform engineers handle every week: confirming self-healing, scaling for traffic, surviving a node failure, recovering from a bad release and draining a node before maintenance.',
    ],
    prerequisites: ['docker-image-vs-container', 'kubernetes-node-failure'],
    tasks: [
      {
        id: 'explore',
        title: 'Look around the cluster',
        detail: 'List the pods and the nodes. Note which node each pod runs on (try -o wide).',
        hints: ['kubectl get lists resources of one type.', 'Run kubectl get pods -o wide, then kubectl get nodes.'],
      },
      {
        id: 'self-heal',
        title: 'Watch self-healing',
        detail: 'Delete one web pod and wait until the Deployment has three running pods again.',
        hints: ['Copy a pod name from kubectl get pods.', 'Run kubectl delete pod <name>, then sleep 20 and list the pods again. The replacement has a new name.'],
      },
      {
        id: 'scale',
        title: 'Scale for a traffic peak',
        detail: 'Scale the web Deployment to 5 replicas and wait until all 5 are running.',
        hints: ['The command is kubectl scale with the --replicas flag.', 'Run kubectl scale deployment web --replicas=5, then sleep 20.'],
      },
      {
        id: 'node-failure',
        title: 'Survive a node failure',
        detail: 'Use the "Fail" button on a worker node, then wait until every web replica is running on the healthy nodes.',
        hints: [
          'Pods on a NotReady node are not replaced straight away. In this lab, eviction starts after 30 simulated seconds.',
          'Press Fail on worker-2, run sleep 60, then kubectl get pods -o wide. If a pod stays Pending, check kubectl get events for capacity problems.',
        ],
      },
      {
        id: 'bad-rollout',
        title: 'Recover from a bad release',
        detail: 'Update web to shop/web:1.6.0 (that tag was never pushed to the registry). Find out why the rollout is stuck, then roll back.',
        hints: [
          'kubectl set image deployment/web web=shop/web:1.6.0 starts the rollout. kubectl rollout status shows its progress.',
          'Describe the new pod: the events say the image cannot be pulled. The old pods keep serving because the rollout waits for new pods to be ready.',
          'Run kubectl rollout undo deployment/web, then sleep 30.',
        ],
      },
      {
        id: 'drain',
        title: 'Prepare a node for maintenance',
        detail: 'Drain a healthy node so its pods move elsewhere, wait until web is healthy, then uncordon the node.',
        hints: ['kubectl drain marks the node unschedulable and evicts its pods.', 'Run kubectl drain worker-1 --ignore-daemonsets, sleep 30, then kubectl uncordon worker-1.'],
      },
    ],
  },
];

/** Labs that are designed but not built yet. Shown as planned, never as pages. */
export const PLANNED_LABS: readonly PlannedLab[] = [
  { title: 'Networking lab', topic: 'networking', summary: 'Trace DNS, TCP and HTTP with simulated dig, curl and traceroute, and find a blocked port.' },
  { title: 'Kafka lab', topic: 'kafka', summary: 'Produce and consume across partitions, add consumers to a group and watch rebalancing and lag.' },
  { title: 'Database lab', topic: 'databases', summary: 'Run SQL in the browser, read query plans, add an index and see a slow query get fast.' },
  { title: 'API testing lab', topic: 'testing', summary: 'Send requests to a simulated shop API and write assertions that catch seeded bugs.' },
  { title: 'AI evaluation lab', topic: 'ai', summary: 'Score assistant answers against a rubric and find where retrieval, not the model, failed.' },
];

export const findLab = (id: string | undefined) => LABS.find((l) => l.id === id);
export const labPath = (id: string) => `/labs/${id}`;
