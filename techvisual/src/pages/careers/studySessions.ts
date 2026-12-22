import type { ItemKey } from '../../data/types';
import { findStudyLink } from '../../data/studyLinks';
import { sessionPlans } from './sessionPlans';

// Adjacent activities only. Never sort the prerequisite chain by subject.
// A lab and its namesake lesson can share a topic without sharing credit.
const topics = new Map<string, string>();
function topic(label: string, ids: string) {
  for (const id of ids.split(' ')) topics.set(id, label);
}
topic('Write instructions', 'variables-types-memory control-flow-functions async-programming');
topic('Organise data', 'array-operations stack-and-queue linked-list hashing binary-search-trees graph-representations priority-heaps structure-workbench');
topic('Follow a web request', 'open-a-website http-methods-status-codes rest-graphql-grpc rest-orders');
topic('Build a page', 'how-browsers-render web-accessibility-testing responsive-checkout');
topic('Update a screen', 'components-and-state detail-route mobile-app-lifecycle mobile-release');
topic('Check who can do what', 'api-auth authn-vs-authz api-roles role-review identity-access-management aws-s3-access azure-blob-access');
topic('Protect data in transit', 'tcp-udp tls-https certificates-tls hashing-vs-encryption');
topic('Plan your checks', 'requirements-acceptance-criteria test-design-techniques map-refunds test-pyramid defect-lifecycle');
topic('Test an API', 'api-testing');
topic('Automate browser checks', 'playwright-page-objects flaky-tests ui-automation cypress selenium parallel-runs');
topic('Use Linux', 'linux-filesystem-paths linux-users-permissions linux-processes-signals');
topic('Diagnose a server', 'linux-services-logs linux-resource-troubleshooting linux-server');
topic('Track changes with Git', 'git-commits-history git-branches-merging git-merge-conflicts git');
topic('Package an app', 'docker-image-vs-container docker-volumes-networking docker dockerfile-layers artifacts-registries');
topic('Automate builds', 'ci-pipelines jenkins');
topic('Protect a release', 'pipeline-security secrets-management supply-chain-security');
topic('Keep a service running', 'pods-deployments kubernetes-node-failure kubernetes-cluster probes-requests-limits services-ingress rbac-network-policies');
topic('Roll out changes', 'gitops-argocd rolling-updates canary-releases');
topic('Plan infrastructure', 'terraform-plan-apply terraform-state-locking terraform infrastructure-drift');
topic('Connect networks', 'ip-subnets networking routing-vlans reverse-proxy-nat vpc-subnets-security-groups private-network vpn-monitor network-troubleshooting');
topic('Plan for outages', 'load-balancing regions-availability-zones ha-disaster-recovery managed-recovery');
topic('Handle a request safely', 'webhooks-integrations service-boundaries retries-circuit-breakers');
topic('Check service health', 'performance-load-testing request-dashboard');
topic('Investigate an incident', 'threat-detection-siem incident-response blameless-review');
topic('Test web defences', 'web-vulnerabilities web-security');
topic('Query tables', 'sql-tables-joins data-modelling-normalisation sql-indexes-query-plans database sales-analysis');
topic('Protect stored data', 'sql-transactions-acid sql-locks-deadlocks sql-replication-sharding replication-consistency');
topic('Follow an event', 'message-queues kafka-topics-partitions kafka-consumer-groups kafka-consumer-lag kafka');
topic('Check a data pipeline', 'etl-vs-elt batch-vs-stream data-quality-lineage etl-reconciliation pipeline-replay spark');
topic('Explore a report', 'power-bi');
topic('Train a model', 'ml-training-overfitting ml-training neural-networks-gradient-descent gradient-loop');
topic('Understand model output', 'how-llms-work structured-output prompt-contract');
topic('Serve a model', 'llm-inference-serving llm-production-cost-latency inference-serving attention-transformers');
topic('Find relevant text', 'tokenization-embeddings rag');
topic('Control agent actions', 'ai-agent-loop model-context-protocol ai-guardrails');
topic('Check AI answers', 'testing-llm-rag llm-evaluation ai-evaluation');

interface Session {
  title: string;
  items: ItemKey[];
  later?: boolean;
}

// A milestone is never reordered here. Continue, saved credit and the links on
// other pages all use the same flat list from journey().
export function studySessions(resources: readonly ItemKey[], pathId: string, stepId: string): Session[] {
  const sessions: Session[] = [];
  if (resources.length > 8) {
    const plan = sessionPlans[pathId + '/' + stepId];
    let start = 0;
    for (const [title, through, later] of plan ?? []) {
      const end = resources.indexOf(through, start) + 1;
      if (end - start < 2 || end - start > 5) break;
      sessions.push({ title, items: resources.slice(start, end), later });
      start = end;
    }
    if (start === resources.length) return sessions;
    // If a future edit invalidates a boundary, keep every activity visible
    // via the adjacent-topic grouping. The catalogue tests flag the mismatch.
    sessions.length = 0;
  }
  for (const key of resources) {
    const [kind, id] = key.split(':');
    const title = (kind === 'lesson' || kind === 'lab' ? topics.get(id!) : undefined)
      ?? findStudyLink(key)!.title;
    const last = sessions.at(-1);
    if (last && last.title === title && last.items.length < 3) last.items.push(key);
    else sessions.push({ title, items: [key] });
  }
  return sessions;
}
