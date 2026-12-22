import type { ItemKey } from '../../data/types';

// Boundaries in the resolved roadmap, not a second list of tasks. The same
// subject may have different goals in two paths. Later is pacing advice only.
type Section = readonly [title: string, through: ItemKey, later?: boolean];

const recovery: readonly Section[] = [
  ['Private networks', 'lab:private-network'],
  ['Data consistency', 'lesson:replication-consistency'],
  ['Recovery design', 'project:terraform-cloud-network', true],
];

export const sessionPlans: Readonly<Partial<Record<string, readonly Section[]>>> = {
  'qa-automation/api-ui': [
    ['Selenium and Cypress', 'lab:cypress'],
    ['API basics', 'lesson:api-testing'],
    ['Accessible pages', 'lesson:web-accessibility-testing'],
    ['Load testing', 'lesson:performance-load-testing'],
    ['Stable browser tests', 'lesson:flaky-tests'],
    ['Portfolio checks', 'project:checkout-browser-automation', true],
  ],
  'qa-automation/ci': [
    ['Automated builds', 'lesson:ci-pipelines'],
    ['Jenkins and parallel runs', 'lab:parallel-runs'],
    ['Diagnose test servers', 'lab:request-dashboard'],
    ['Evaluate AI answers', 'lesson:llm-evaluation'],
    ['Release evidence', 'project:checkout-release-evidence', true],
  ],
  'devops/shell-git': [
    ['Linux basics', 'lesson:linux-processes-signals'],
    ['Diagnose a server', 'lab:linux-server'],
    ['Git and branches', 'lab:git'],
    ['Write a script', 'lesson:control-flow-functions', true],
  ],
  'devops/delivery': [
    ['Networking basics', 'lesson:http-methods-status-codes'],
    ['Containers', 'lab:docker'],
    ['CI/CD with Jenkins', 'lab:jenkins'],
    ['Access checks', 'lesson:authn-vs-authz'],
    ['Private networks', 'lab:private-network'],
    ['Deploy a pipeline', 'project:cicd-container-pipeline', true],
  ],
  'devops/operate': [
    ['Kubernetes health', 'lesson:probes-requests-limits'],
    ['Rollouts and canaries', 'lesson:canary-releases'],
    ['Incident response', 'lab:blameless-review', true],
  ],
  'cloud/network-iam': [
    ['Networks and identity', 'lesson:identity-access-management'],
    ['Check access', 'lab:role-review'],
    ['Investigate denied access', 'scenario:s3-access-denied', true],
  ],
  'cloud/operate': [
    ['Database consistency', 'lesson:replication-consistency'],
    ['Resilience and cost', 'lesson:cloud-cost-optimisation'],
    ['Run a cluster', 'lesson:rolling-updates'],
    ['Recovery practice', 'lab:blameless-review', true],
  ],
  'ai-engineer/llm-api': [
    ['Model responses', 'lab:prompt-contract'],
    ['Web requests', 'lesson:http-methods-status-codes'],
    ['Test planning', 'lab:test-pyramid'],
    ['API testing', 'lab:api-testing'],
    ['Check stored orders', 'lab:rest-orders', true],
  ],
  'ai-engineer/portfolio': [
    ['Git and branches', 'lab:git'],
    ['Quality and cost', 'lesson:llm-production-cost-latency'],
    ['Package and release', 'lesson:mlops-model-drift'],
    ['Linux services', 'lesson:linux-services-logs'],
    ['Monitor and present', 'project:rag-assistant', true],
  ],
  'inference-engineering/serve': [
    ['Web requests', 'lesson:http-methods-status-codes'],
    ['Serve a model', 'lesson:llm-inference-serving'],
    ['Runtime basics', 'lesson:docker-image-vs-container', true],
  ],
  'inference-engineering/measure': [
    ['Define the checks', 'lesson:test-design-techniques'],
    ['Measure API load', 'lesson:performance-load-testing'],
    ['Read server signals', 'lab:request-dashboard', true],
  ],
  'agentic-ai/model': [
    ['Web requests', 'lesson:http-methods-status-codes'],
    ['Structured replies', 'lesson:structured-output'],
    ['Test an API', 'lab:api-testing'],
    ['Check prompt output', 'lab:prompt-contract', true],
  ],
  'ai-quality/regression': [
    ['Agent safety', 'lesson:llm-evaluation'],
    ['Test web requests', 'lesson:api-testing'],
    ['Automate regression', 'project:rag-assistant', true],
  ],
  'platform/workload': [
    ['Linux and images', 'lesson:docker-image-vs-container'],
    ['Networking basics', 'lesson:http-methods-status-codes'],
    ['Containers', 'lab:docker'],
    ['Kubernetes health', 'lab:kubernetes-cluster', true],
  ],
  'platform/templates': [
    ['Version and build', 'lesson:ci-pipelines'],
    ['Publish with GitOps', 'lesson:gitops-argocd'],
    ['Terraform state', 'lesson:infrastructure-drift'],
    ['Cloud networks', 'lab:terraform'],
    ['Access checks', 'lab:role-review', true],
  ],
  'sre/signals': [
    ['Find the serving host', 'lesson:linux-filesystem-paths'],
    ['Inspect a service', 'lesson:linux-services-logs'],
    ['Test requests', 'lesson:api-testing'],
    ['Load and latency', 'lab:request-dashboard', true],
  ],
  'sre/objective': [
    ['Run a workload', 'lesson:kubernetes-node-failure'],
    ['Detect failed releases', 'lab:incident-response'],
    ['Scripts and queries', 'lesson:sql-indexes-query-plans'],
    ['Data across zones', 'lesson:sql-replication-sharding'],
    ['Recovery and monitoring', 'project:observability-stack', true],
  ],
  'ml-engineer/drift': [
    ['Model delivery', 'lesson:ci-pipelines'],
    ['Training and drift', 'lab:ml-training'],
    ['Monitor the runtime', 'lab:request-dashboard', true],
  ],
  'frontend/portfolio': [
    ['Define the tests', 'lesson:test-design-techniques'],
    ['Browser automation', 'lab:ui-automation'],
    ['Check and publish', 'lesson:git-commits-history', true],
  ],
  'backend/http': [
    ['Coding basics', 'lesson:control-flow-functions'],
    ['Web requests', 'lesson:http-methods-status-codes'],
    ['Plan and test an API', 'lab:api-testing'],
    ['Order permissions', 'lab:rest-orders', true],
  ],
  'backend/reliability': [
    ['Reliable requests', 'lab:service-boundaries'],
    ['Queues and events', 'lesson:kafka-topics-partitions'],
    ['Package a service', 'project:cicd-container-pipeline', true],
  ],
  'fullstack/package': [
    ['Browser checks', 'lab:ui-automation'],
    ['Prepare a server', 'lesson:linux-filesystem-paths'],
    ['Ship a container', 'project:cicd-container-pipeline', true],
  ],
  'data-engineer/pipeline': [
    ['Pipeline quality', 'lab:pipeline-replay'],
    ['Distribute requests', 'lesson:load-balancing'],
    ['Asynchronous code', 'lesson:async-programming'],
    ['Queues and topics', 'lesson:kafka-topics-partitions'],
    ['Streams and Spark', 'lab:spark', true],
  ],
  'data-engineer/operations': [
    ['Kafka lag', 'lab:kafka'],
    ['Plan infrastructure', 'lesson:terraform-plan-apply'],
    ['Linux services', 'lesson:linux-services-logs'],
    ['Monitor a pipeline', 'project:event-pipeline', true],
  ],
  'security/access': [
    ['Web requests', 'lesson:http-methods-status-codes'],
    ['Permissions', 'lab:role-review'],
    ['Protect data in transit', 'lesson:certificates-tls', true],
  ],
  'security/controls': [
    ['Secure web forms', 'lab:web-security'],
    ['Build environment', 'lesson:docker-image-vs-container'],
    ['CI and image registries', 'lesson:artifacts-registries'],
    ['Cloud access', 'lesson:identity-access-management'],
    ['Supply chain safety', 'lesson:supply-chain-security'],
    ['Private networks', 'lab:private-network'],
    ['AI safeguards', 'lesson:ai-guardrails', true],
  ],
  'security/response': [
    ['Detect threats', 'lesson:threat-detection-siem'],
    ['Recover a workload', 'lesson:rolling-updates'],
    ['Incident review', 'lab:blameless-review', true],
  ],
  'network-engineer/network-portfolio': [
    ['Diagnose a route', 'lab:networking'],
    ['Inspect the host', 'lesson:linux-processes-signals'],
    ['Restore a service', 'lab:request-dashboard', true],
  ],
  'business-analyst/flows': [
    ['Check business records', 'lesson:data-modelling-normalisation'],
    ['Trace a request', 'lesson:load-balancing'],
    ['Read business rules', 'lesson:control-flow-functions'],
    ['Delayed updates and reports', 'lab:sales-analysis', true],
  ],
  'fde/integration': [
    ['API styles', 'lesson:rest-graphql-grpc'],
    ['Design checks', 'lesson:api-testing'],
    ['Resilient integrations', 'lesson:webhooks-integrations'],
    ['Exercise the API', 'lab:rest-orders'],
    ['Tool calls', 'lesson:ai-agent-loop', true],
  ],
  'fde/handoff': [
    ['Asynchronous code', 'lesson:async-programming'],
    ['Design with queues', 'lesson:architecture-decisions'],
    ['Linux services', 'lesson:linux-services-logs'],
    ['Container failures', 'lesson:kubernetes-node-failure'],
    ['Release incidents', 'lab:incident-response'],
    ['Review outage risk', 'lab:blameless-review', true],
  ],
  'solutions-architect/constraints': [
    ['Availability needs', 'lesson:regions-availability-zones'],
    ['Data and recovery', 'lesson:ha-disaster-recovery'],
    ['Verify access', 'lab:role-review', true],
  ],
  'solutions-architect/alternatives': [
    ['Network options', 'lesson:vpc-subnets-security-groups'],
    ['Test infrastructure', 'lab:private-network'],
    ['API checks', 'lesson:api-testing'],
    ['Failure boundaries', 'lab:managed-recovery', true],
  ],
  'solutions-architect/present': [
    ['Asynchronous code', 'lesson:async-programming'],
    ['Queue decisions', 'lesson:architecture-decisions'],
    ['Storage and cost', 'lesson:cloud-cost-optimisation'],
    ['Inspect services', 'lesson:linux-services-logs'],
    ['Container failures', 'lesson:kubernetes-node-failure'],
    ['Release incidents', 'lab:incident-response', true],
  ],
  'aws/resilience': recovery,
  'azure/recovery': recovery,
};
