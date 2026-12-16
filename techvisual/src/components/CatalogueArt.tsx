import { ScienceArt } from './ScienceArt';
import type { NodeKind } from '../engine/types';
import { NodeIcon } from '../engine/react/NodeIcon';
import './catalogue-art.css';

// Reuse the visual vocabulary of the player, without pulling the player,
// simulation engine or lesson content into the catalogue.
type Symbol = NodeKind | 'terminal' | 'cloud' | 'branch' | 'chart' | 'shield' | 'stream' | 'phone' | 'agent' | 'pulse';
type Scene = [Symbol, Symbol, Symbol];
const topics: Record<string, Scene> = {
  programming: ['file', 'api', 'terminal'],
  networking: ['client', 'dns', 'server'],
  linux: ['file', 'terminal', 'server'],
  git: ['file', 'branch', 'file'],
  testing: ['client', 'test', 'checklist'],
  apis: ['client', 'api', 'server'],
  'system-design': ['server', 'loadBalancer', 'database'],
  docker: ['image', 'container', 'server'],
  kubernetes: ['pod', 'cluster', 'pod'],
  cloud: ['server', 'cloud', 'database'],
  iac: ['file', 'registry', 'cloud'],
  cicd: ['branch', 'stream', 'test'],
  databases: ['slot', 'database', 'slot'],
  kafka: ['server', 'stream', 'server'],
  'data-engineering': ['database', 'chart', 'file'],
  ai: ['file', 'model', 'agent'],
  security: ['person', 'shield', 'server'],
};

// More specific pictures for labs and lessons with distinct tools.
const scenes: Record<string, Scene> = {
  'ai-agent-loop': ['model', 'agent', 'tool'],
  'ai-evaluation': ['model', 'test', 'chart'],
  'ai-guardrails': ['model', 'shield', 'checklist'],
  'ansible-config-management': ['file', 'tool', 'server'],
  'api-auth': ['client', 'shield', 'api'],
  'api-roles': ['person', 'shield', 'api'],
  'api-testing': ['api', 'test', 'server'],
  'architecture-decisions': ['person', 'file', 'cluster'],
  'artifacts-registries': ['file', 'registry', 'image'],
  'async-programming': ['function', 'stream', 'function'],
  'attention-transformers': ['stream', 'model', 'stream'],
  'authn-vs-authz': ['person', 'shield', 'api'],
  'aws-s3-access': ['server', 'shield', 'database'],
  'azure-blob-access': ['person', 'shield', 'cloud'],
  'batch-vs-stream': ['registry', 'stream', 'chart'],
  'blameless-review': ['pulse', 'file', 'checklist'],
  'caching-cdns': ['client', 'cache', 'server'],
  'canary-releases': ['branch', 'loadBalancer', 'cluster'],
  'certificates-tls': ['client', 'shield', 'dns'],
  'ci-pipelines': ['branch', 'test', 'registry'],
  'classes-and-objects': ['file', 'class', 'object'],
  'cloud-cost-optimisation': ['cloud', 'chart', 'server'],
  'cloud-storage-types': ['file', 'cloud', 'database'],
  'components-and-state': ['api', 'client', 'object'],
  'concurrency-threads': ['function', 'stream', 'slot'],
  'container-security': ['container', 'shield', 'image'],
  'control-flow-functions': ['api', 'function', 'terminal'],
  cypress: ['test', 'client', 'checklist'],
  'data-lakes-warehouses': ['file', 'database', 'chart'],
  'data-modelling-normalisation': ['class', 'database', 'class'],
  'data-quality-lineage': ['file', 'checklist', 'chart'],
  'defect-lifecycle': ['test', 'file', 'tool'],
  'detail-route': ['api', 'phone', 'client'],
  'docker-image-vs-container': ['image', 'container', 'server'],
  'docker-volumes-networking': ['database', 'container', 'dns'],
  'dockerfile-layers': ['file', 'image', 'container'],
  'etl-reconciliation': ['file', 'checklist', 'database'],
  'etl-vs-elt': ['database', 'function', 'database'],
  'exceptions-error-handling': ['function', 'shield', 'terminal'],
  'flaky-tests': ['client', 'test', 'pulse'],
  'git-branches-merging': ['file', 'branch', 'file'],
  'git-commits-history': ['file', 'branch', 'registry'],
  'git-merge-conflicts': ['branch', 'file', 'branch'],
  'git-pull-requests': ['person', 'branch', 'checklist'],
  'git-rebase-cherry-pick-revert': ['branch', 'tool', 'branch'],
  'gitops-argocd': ['branch', 'stream', 'cluster'],
  'gradient-loop': ['chart', 'model', 'function'],
  'ha-disaster-recovery': ['server', 'cloud', 'server'],
  'hashing-vs-encryption': ['file', 'shield', 'slot'],
  hashing: ['slot', 'function', 'slot'],
  'horizontal-pod-autoscaler': ['chart', 'cluster', 'pod'],
  'how-browsers-render': ['file', 'client', 'api'],
  'how-llms-work': ['file', 'model', 'letter'],
  'http-methods-status-codes': ['client', 'api', 'server'],
  'identity-access-management': ['person', 'shield', 'cloud'],
  'incident-response': ['terminal', 'pulse', 'checklist'],
  'inference-serving': ['client', 'model', 'stream'],
  'infrastructure-drift': ['file', 'pulse', 'cloud'],
  'ip-subnets': ['client', 'dns', 'client'],
  jenkins: ['branch', 'server', 'test'],
  'kafka-consumer-groups': ['stream', 'loadBalancer', 'server'],
  'kafka-consumer-lag': ['stream', 'pulse', 'chart'],
  'kafka-delivery-guarantees': ['letter', 'stream', 'checklist'],
  'kafka-topics-partitions': ['letter', 'stream', 'registry'],
  'kubernetes-node-failure': ['server', 'cluster', 'pod'],
  'linked-list': ['object', 'object', 'object'],
  'linux-filesystem-paths': ['terminal', 'file', 'registry'],
  'linux-processes-signals': ['terminal', 'stream', 'server'],
  'linux-resource-troubleshooting': ['terminal', 'pulse', 'server'],
  'linux-services-logs': ['server', 'file', 'terminal'],
  'linux-users-permissions': ['person', 'shield', 'file'],
  'llm-evaluation': ['model', 'checklist', 'test'],
  'llm-inference-serving': ['model', 'server', 'stream'],
  'llm-production-cost-latency': ['model', 'pulse', 'chart'],
  'load-balancing': ['client', 'loadBalancer', 'server'],
  'managed-recovery': ['database', 'cloud', 'database'],
  'map-refunds': ['person', 'checklist', 'file'],
  'message-queues': ['server', 'stream', 'letter'],
  'ml-training-overfitting': ['chart', 'model', 'test'],
  'ml-training': ['database', 'model', 'chart'],
  'mlops-model-drift': ['model', 'chart', 'pulse'],
  'mobile-app-lifecycle': ['file', 'phone', 'api'],
  'mobile-release': ['api', 'phone', 'test'],
  'model-context-protocol': ['agent', 'api', 'tool'],
  'multi-stage-builds': ['image', 'tool', 'image'],
  'network-troubleshooting': ['terminal', 'dns', 'server'],
  'neural-networks-gradient-descent': ['chart', 'model', 'pulse'],
  'open-a-website': ['client', 'dns', 'server'],
  'parallel-runs': ['test', 'loadBalancer', 'test'],
  'performance-load-testing': ['test', 'pulse', 'server'],
  'pipeline-replay': ['file', 'stream', 'database'],
  'pipeline-security': ['branch', 'shield', 'registry'],
  'playwright-page-objects': ['class', 'client', 'test'],
  'pods-deployments': ['file', 'cluster', 'pod'],
  'power-bi': ['database', 'chart', 'client'],
  'private-network': ['dns', 'shield', 'cloud'],
  'probes-requests-limits': ['pod', 'pulse', 'server'],
  'prompt-contract': ['file', 'model', 'shield'],
  rag: ['file', 'database', 'model'],
  'rate-limiting': ['client', 'pulse', 'api'],
  'rbac-network-policies': ['person', 'shield', 'pod'],
  'regions-availability-zones': ['cloud', 'cluster', 'cloud'],
  'replication-consistency': ['database', 'shield', 'database'],
  'request-dashboard': ['server', 'pulse', 'chart'],
  'requirements-acceptance-criteria': ['file', 'checklist', 'test'],
  'responsive-checkout': ['phone', 'client', 'api'],
  'rest-graphql-grpc': ['client', 'api', 'api'],
  'rest-orders': ['client', 'api', 'database'],
  'retries-circuit-breakers': ['api', 'pulse', 'server'],
  'reverse-proxy-nat': ['dns', 'server', 'api'],
  'role-review': ['person', 'shield', 'checklist'],
  'rolling-updates': ['image', 'cluster', 'pod'],
  'routing-vlans': ['dns', 'loadBalancer', 'dns'],
  'secrets-management': ['file', 'shield', 'server'],
  selenium: ['tool', 'client', 'test'],
  'service-boundaries': ['api', 'server', 'api'],
  'services-ingress': ['dns', 'loadBalancer', 'pod'],
  spark: ['database', 'cluster', 'chart'],
  'sql-indexes-query-plans': ['file', 'database', 'chart'],
  'sql-locks-deadlocks': ['database', 'shield', 'database'],
  'sql-replication-sharding': ['database', 'stream', 'database'],
  'sql-tables-joins': ['class', 'database', 'class'],
  'sql-transactions-acid': ['api', 'database', 'shield'],
  'stack-and-queue': ['file', 'registry', 'file'],
  'structured-output': ['model', 'file', 'checklist'],
  'supply-chain-security': ['file', 'shield', 'image'],
  'tcp-udp': ['client', 'stream', 'client'],
  'terraform-modules-variables': ['slot', 'file', 'cloud'],
  'terraform-plan-apply': ['file', 'checklist', 'cloud'],
  'terraform-state-locking': ['file', 'shield', 'cloud'],
  'test-design-techniques': ['file', 'test', 'checklist'],
  'test-pyramid': ['test', 'registry', 'checklist'],
  'testing-llm-rag': ['model', 'test', 'database'],
  'threat-detection-siem': ['file', 'pulse', 'shield'],
  'tls-https': ['client', 'shield', 'server'],
  'tokenization-embeddings': ['file', 'stream', 'model'],
  'ui-automation': ['tool', 'client', 'checklist'],
  'variables-types-memory': ['file', 'slot', 'object'],
  'vpc-subnets-security-groups': ['cloud', 'shield', 'server'],
  'vpn-monitor': ['shield', 'pulse', 'dns'],
  'web-accessibility-testing': ['person', 'client', 'test'],
  'web-vulnerabilities': ['client', 'shield', 'api'],
  'webhooks-integrations': ['api', 'letter', 'api'],
};

const face = 'var(--d-face)';
const light = 'var(--d-light)';
const shade = 'var(--d-shade)';
function Glyph({ kind }: { kind: Symbol }) {
  switch (kind) {
    case 'terminal':
      return <>
        <rect x="1" y="3" width="22" height="18" rx="3" fill={face}/>
        <rect x="2" y="6" width="20" height="14" rx="2" fill="#0c1637"/>
        <path d="m5 9 4 4-4 4m6-1h7" fill="none" stroke={light} strokeWidth="1.6"/>
      </>;
    case 'branch':
      return <>
        <path d="M6 4v15M6 17C6 9 18 15 18 6" stroke={face} fill="none" strokeWidth="2"/>
        {[[6,4],[6,19],[18,6]].map(([cx,cy]) => <circle key={cy} cx={cx} cy={cy} r="3" fill={shade} stroke={light} strokeWidth="1.5"/>)}
      </>;
    case 'cloud':
      return <>
        <path d="M6 20a6 6 0 0 1-1-12 7 7 0 0 1 13.6 1A5.5 5.5 0 0 1 18 20Z" fill={face}/>
        <path d="M4 18a5 5 0 0 1 3-8 6 6 0 0 1 9-4Q6 5 4 18" fill={light}/>
        <path d="M7 20q12-2 15-8 3 8-5 8" fill={shade}/>
      </>;
    case 'chart':
      return <>
        <rect x="2" y="13" width="5" height="9" rx="1" fill={shade}/>
        <rect x="9.5" y="8" width="5" height="14" rx="1" fill={face}/>
        <rect x="17" y="2" width="5" height="20" rx="1" fill={light}/>
      </>;
    case 'shield':
      return <>
        <path d="M12 1 22 5Q22 18 12 23 2 18 2 5Z" fill={shade} stroke={face}/>
        <path d="M12 1 2 5Q2 18 12 23Z" fill={face}/>
        <path d="m7 11 4 4 6-7" stroke="#fff" strokeWidth="1.8" fill="none"/>
      </>;
    case 'stream':
      return <>
        <path d="M1 12h22M1 6h22M1 18h22" stroke={shade} strokeWidth="1.5"/>
        <path d="M4 12h7m4-6h7M9 18h7" stroke={light} strokeWidth="3" strokeLinecap="round"/>
      </>;
    case 'phone':
      return <>
        <rect x="5" y="1" width="14" height="22" rx="3" fill={shade} stroke={light}/>
        <path d="M7 4h10v14H7Z" fill={face}/>
        <circle cx="12" cy="20.5" r=".9" fill={light}/>
      </>;
    case 'agent':
      return <>
        <path d="M12 7V3m-2 0h4M1 14h22" stroke={face} strokeWidth="2.5"/>
        <rect x="3" y="7" width="18" height="14" rx="5" fill={shade} stroke={light}/>
        <path d="M9 12v4m6-4v4" stroke={light} strokeWidth="2" strokeLinecap="round"/>
      </>;
    case 'pulse':
      return <path d="M1 12h6l2-8 4 16 3-11 2 3h5" fill="none" stroke={light} strokeWidth="2" strokeLinejoin="round"/>;
    default:
      return <NodeIcon kind={kind}/>;
  }
}

export function CatalogueArt({ topic, item }: { topic: string; item?: string }) {
  if (['data-structures', 'algorithms', 'quantum-computing', 'data-science'].includes(topic)) return <ScienceArt id={topic} />;
  const [left, main, right] = (item && scenes[item]) || topics[topic] || topics.programming!;
  return <svg viewBox="0 0 220 76" className="catalogue-art" data-topic={topic} aria-hidden="true" focusable="false">
    <g stroke={face} fill="none">
      <path d="M37 38h146" strokeDasharray="2 4" opacity=".7"/>
      <path d="M37 38h146" className="catalogue-art__signal" pathLength="100"/>
      <path d="M35 26h17l10-10h19m58 44h19l10-10h17" opacity=".3"/>
      <circle cx="81" cy="16" r="1.6"/>
      <circle cx="139" cy="60" r="1.6"/>
      <circle cx="110" cy="38" r="29" strokeDasharray="15 6 2 6" opacity=".5"/>
      <circle cx="110" cy="38" r="25" fill="#11162d"/>
    </g>
    <g className="catalogue-art__side">
      <g transform="translate(13 26)"><Glyph kind={left}/></g>
      <g transform="translate(183 26)"><Glyph kind={right}/></g>
    </g>
    <g className="catalogue-art__subject">
      <g transform="translate(92 20) scale(1.5)"><Glyph kind={main}/></g>
    </g>
  </svg>;
}
