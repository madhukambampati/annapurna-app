import type { ItemKey } from './types';
import { withPractice } from './stepPractice';
import { otherGuides } from './otherGuides';

export interface GuideLink {
  label: string;
  href: string;
}

export interface Milestone {
  id: string;
  title: string;
  learn: string;
  practice: string;
  doneWhen: string;
  resources: readonly ItemKey[];
  references?: readonly GuideLink[];
  download?: GuideLink;
  /** The step is also complete when the learner finishes this roadmap. */
  completedByPath?: string;
}

export interface GuidedRoadmap {
  start: string;
  steps: readonly Milestone[];
  preparation?: readonly ItemKey[];
  connections?: readonly GuideLink[];
}

const pythonReference = { label: 'Python tutorial', href: 'https://docs.python.org/3/tutorial/' };
const httpReference = { label: 'MDN HTTP guide', href: 'https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Overview' };
const terraformReference = { label: 'Terraform language documentation', href: 'https://developer.hashicorp.com/terraform/language' };

const aiGuide: GuidedRoadmap = {
  start: 'Start with Python and build up to an AI application you can explain, test, and demonstrate. Use the browser labs before installing local tools.',
  preparation: ['lesson:open-a-website'],
  connections: [{ label: 'Specialise in Inference Engineering', href: '/career-paths/inference-engineering' }],
  steps: [
    {
      id: 'python', title: 'Learn Python and save your first script',
      learn: 'Start in your browser. Store a number under a name, print its value and use a loop to count tickets. Then see how the downloadable example groups records by priority.',
      practice: 'Run the ticket counter below. Make it print 5, then 0. Save your script using Save script. For a bigger challenge, run the full ticket starter locally and test a missing priority.',
      doneWhen: 'You can save your script, predict the count before running it and explain why an empty queue prints 0.',
      resources: ['lesson:variables-types-memory', 'lesson:control-flow-functions'],
      references: [
        { label: 'Python for non-programmers', href: 'https://wiki.python.org/moin/BeginnersGuide/NonProgrammers' },
        pythonReference,
      ],
      download: { label: 'Download the Python ticket starter', href: '/starters/ai-ticket-summary.py' },
    },
    {
      id: 'ml', title: 'Understand machine learning and model evaluation',
      learn: 'Learn what a model learns during training, what inference does with new data, and why you keep evaluation examples separate. Understand overfitting and data leakage.',
      practice: 'In the ML lab, compare a simple model with a more complex one. Record their training and test results and explain which one you would choose.',
      doneWhen: 'You can explain training, inference, and a held-out test set using your own lab results.',
      resources: ['lesson:ml-training-overfitting', 'lab:ml-training'],
      references: [{ label: 'scikit-learn model selection and evaluation', href: 'https://scikit-learn.org/stable/model_selection.html' }],
    },
    {
      id: 'llm-api', title: 'Call a language model from Python',
      learn: 'Learn what HTTP and JSON are, how a model uses tokens and instructions, and how to handle timeouts, invalid responses, and structured output.',
      practice: 'Try requests and errors in the browser API lab. If your device can run a local model, call the local Ollama API with Python and ask it to classify one ticket. Develop against a saved JSON response if you need a lightweight option.',
      doneWhen: 'Your script validates the response fields and handles an unavailable service or invalid response without crashing.',
      resources: ['lesson:http-methods-status-codes', 'lab:api-testing', 'lesson:how-llms-work', 'lesson:structured-output'],
      references: [httpReference, { label: 'Ollama API introduction', href: 'https://docs.ollama.com/api/introduction' }],
    },
    {
      id: 'retrieval', title: 'Answer questions using your own documents',
      learn: 'Learn how text gets split into chunks, how search finds useful passages, and how retrieval-augmented generation (RAG) passes them to a model.',
      practice: 'Use a few public or synthetic help articles. Start with keyword retrieval. Return the source article with each answer and handle questions your articles cannot answer.',
      doneWhen: 'You can show one supported answer with its source and one question that correctly returns “I don’t know.”',
      resources: ['lesson:rag', 'lesson:tokenization-embeddings', 'project:rag-assistant'],
      references: [{ label: 'Retrieval-Augmented Generation research paper', href: 'https://arxiv.org/abs/2005.11401' }],
    },
    {
      id: 'agent', title: 'Give an agent one bounded tool',
      learn: 'Understand the tool-call loop, input validation, step limits, and when a regular workflow is simpler.',
      practice: 'Build a read-only tool that looks up a sample ticket by ID. Cap calls, validate the ID, and handle a tool error. Keep this exercise on synthetic data.',
      doneWhen: 'Your demo shows a successful lookup, a rejected invalid input, and the agent stopping after an error or reaching its step limit.',
      resources: ['lesson:ai-agent-loop', 'lesson:ai-guardrails', 'project:tool-using-agent'],
      references: [{ label: 'Model Context Protocol specification', href: 'https://modelcontextprotocol.io/specification/' }],
    },
    {
      id: 'portfolio', title: 'Test and publish a portfolio project',
      learn: 'Evaluate retrieval, answer quality, latency, and failure handling. Learn to explain what you measured and what your app can reliably do.',
      practice: 'Turn your ticket assistant into a portfolio project. Include a run guide, diagram, short demo, and a table of ten tests covering supported, missing, and ambiguous questions. A local recording and source repo are enough.',
      doneWhen: 'Another learner can reproduce your demo and understand one trade-off from your README and evaluation results.',
      resources: ['lab:git', 'lab:ai-evaluation', 'lesson:llm-production-cost-latency', 'project:rag-assistant'],
      references: [{ label: 'GitHub guide to READMEs', href: 'https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/about-readmes' }],
    },
  ],
};

const inferenceGuide: GuidedRoadmap = {
  start: 'Learn to operate one model-serving endpoint. If Python, HTTP or tokens are new to you, take the linked foundations first. Each required exercise works in your browser.',
  preparation: ['path:ai-engineer', 'lesson:how-llms-work', 'lesson:linux-services-logs'],
  connections: [
    { label: 'AI Engineer foundations', href: '/career-paths/ai-engineer' },
    { label: 'Machine Learning Engineer roadmap', href: '/career-paths/ml-engineer' },
  ],
  steps: [
    {
      id: 'serve', title: 'Trace your first model-server request',
      learn: 'Separate calling an API from running the service. Follow a request through validation, tokenization, queueing, prefill, decode and streaming.',
      practice: 'Step through both diagram views and write down when a request enters the queue, when its KV cache appears and when you first see output.',
      doneWhen: 'You can explain which stages affect time to first token and what causes the delay between streamed output tokens.',
      resources: ['lesson:http-methods-status-codes', 'lesson:llm-inference-serving'],
      references: [{ label: 'vLLM OpenAI-compatible server', href: 'https://github.com/vllm-project/vllm/blob/main/docs/serving/online_serving/openai_compatible_server.md' }],
    },
    {
      id: 'memory', title: 'Fit a model into a GPU memory budget',
      learn: 'Learn how model parameters, numerical precision, runtime overhead and the keys and values of active sequences use device memory.',
      practice: 'Use the lab to reproduce a BF16 startup failure on 16 GiB. Switch to INT8 and verify a successful steady benchmark on the same simulated device.',
      doneWhen: 'Your calculation distinguishes model weight memory from the context and concurrency that drive KV cache use.',
      resources: ['lesson:attention-transformers', 'lab:inference-serving'],
      references: [{ label: 'vLLM quantization formats', href: 'https://github.com/vllm-project/vllm/blob/main/docs/features/quantization/README.md' }],
    },
    {
      id: 'measure', title: 'Compare scheduling and diagnose overload',
      learn: 'Learn how continuous batching reuses freed slots and how to compare p95 first-token latency, output throughput, and failures.',
      practice: 'Benchmark serial and continuous scheduling on the same steady fixture. Run a burst and inspect per-request results before recommending a serving limit.',
      doneWhen: 'You can show which configuration meets your latency and rejection targets for the fixed workload and explain when it fails.',
      resources: ['lab:inference-serving', 'lesson:performance-load-testing'],
      references: [{ label: 'vLLM optimization and tuning', href: 'https://github.com/vllm-project/vllm/blob/main/docs/configuration/optimization.md' }],
    },
    {
      id: 'portfolio', title: 'Publish a benchmark and a rollback plan',
      learn: 'Separate synthetic evidence from measured behaviour. Document the hardware and runtime, workload, model precision, result denominator, and quality limits.',
      practice: 'Finish the benchmark project. The simulated run is enough. If a model is already installed locally, run the Python starter at two concurrency levels and report those measurements separately.',
      doneWhen: 'A reviewer can repeat your benchmark from the README and explain what evidence would make you revert a configuration.',
      resources: ['project:inference-serving-benchmark', 'interview:inference-engineering', 'assessment:inference-engineering'],
      references: [{ label: 'Ollama streaming generation API', href: 'https://docs.ollama.com/api/generate' }],
    },
  ],
};

const networkingGuide: GuidedRoadmap = {
  start: 'Follow one request from your computer to a server, then learn to find the layer where a connection breaks. All required practice works in the browser.',
  steps: [
    {
      id: 'request', title: 'Trace what happens when a website opens',
      learn: 'Meet the client, server, network interface, gateway, DNS, and HTTP. Understand that names, addresses, and ports answer different questions.',
      practice: 'Play the website request diagram, introduce a DNS failure, and draw the normal path from browser to server.',
      doneWhen: 'You can explain why a failed name lookup stops the browser before it sends an HTTP request.',
      resources: ['lesson:open-a-website', 'lab:networking'],
      references: [httpReference],
    },
    {
      id: 'addressing', title: 'Read an IP address and plan two subnets',
      learn: 'Learn IPv4 addresses, network prefixes, private address ranges, subnet masks, and default gateways.',
      practice: 'Carve out two /26 subnets from 192.168.10.0/24 and leave room for two more. Record their ranges and gateways, then try the routing tasks in the networking lab.',
      doneWhen: 'You can tell whether two addresses share a subnet and explain when their traffic needs a router.',
      resources: ['lesson:ip-subnets', 'lab:networking'],
      references: [{ label: 'CIDR addressing and aggregation (RFC 4632)', href: 'https://www.rfc-editor.org/rfc/rfc4632' }],
    },
    {
      id: 'transport', title: 'Follow ports, TCP, UDP, and encrypted traffic',
      learn: 'Compare connection-oriented TCP with UDP datagrams. See where DNS and TLS fit, and what a successful connection can prove.',
      practice: 'Compare a successful HTTPS request with a failed name lookup and a blocked port. Write which parts of the path each observation verifies.',
      doneWhen: 'You can separate name resolution, reachability, and application errors when given their symptoms.',
      resources: ['lesson:tcp-udp', 'lesson:certificates-tls', 'lab:networking'],
      references: [
        { label: 'TCP specification (RFC 9293)', href: 'https://www.rfc-editor.org/rfc/rfc9293' },
        { label: 'User Datagram Protocol (RFC 768)', href: 'https://www.rfc-editor.org/rfc/rfc768' },
      ],
    },
    {
      id: 'routing', title: 'Connect networks with switches, routers, and rules',
      learn: 'Learn how switching, VLANs, routing tables, NAT, and firewall rules change a packet’s path.',
      practice: 'Draw separate office and guest networks. Decide which paths should be allowed and verify one intended block in the browser lab.',
      doneWhen: 'You can point to the device and rule that allow or block traffic between two networks.',
      resources: ['lesson:routing-vlans', 'lesson:reverse-proxy-nat', 'lab:networking'],
      references: [{ label: 'Router forwarding requirements (RFC 1812)', href: 'https://www.rfc-editor.org/rfc/rfc1812' }],
    },
    {
      id: 'network-portfolio', title: 'Troubleshoot a fault and document the network',
      learn: 'Use DNS lookup, reachability checks, route tracing, and request evidence to narrow down failures. Read packet captures only from environments you own or are authorized to inspect.',
      practice: 'Solve a network fault in TechVisual. Publish a small topology, subnet table, expected traffic rules, and an incident report with symptoms, evidence, and the verification step.',
      doneWhen: 'Someone can follow your report to reproduce the diagnosis using the browser lab.',
      resources: ['lesson:network-troubleshooting', 'lab:networking', 'lab:linux-server'],
      references: [{ label: 'Wireshark user guide', href: 'https://www.wireshark.org/docs/wsug_html_chunked/' }],
    },
  ],
  connections: [{ label: 'Continue into Cloud Engineering', href: '/career-paths/cloud' }],
};

const cloudGuide: GuidedRoadmap = {
  start: 'Learn the concepts once, then map them to one provider. You can complete this path using browser simulations and a portfolio design without creating a cloud account.',
  steps: [
    {
      id: 'systems', title: 'Learn Linux and basic networking',
      learn: 'Know how to find files, see running processes, read logs, and trace a request through DNS, IP addresses, and ports.',
      practice: 'Fix a Linux lab task and trace a connection in the networking lab. Keep the observations that pointed to each problem.',
      doneWhen: 'You can check whether a service is listening, explain which port it uses, and describe how a client reaches it.',
      resources: ['lesson:linux-filesystem-paths', 'lab:linux-server', 'lab:networking'],
      references: [{ label: 'Linux man-pages project', href: 'https://man7.org/linux/man-pages/' }],
    },
    {
      id: 'provider', title: 'Pick one provider and map the core services',
      learn: 'Understand regions, zones, virtual machines, containers, serverless, and object, block, and file storage. Choose AWS, Azure, or Google Cloud for examples.',
      practice: 'Draw a tiny website and choose where the app, static files, and backups belong. Name the equivalent services in your chosen provider and check its documentation.',
      doneWhen: 'You can explain why the website and database might need different storage and what a zone outage would affect.',
      resources: ['lesson:regions-availability-zones', 'lesson:cloud-storage-types', 'lesson:docker-image-vs-container'],
      references: [
        { label: 'AWS global infrastructure', href: 'https://aws.amazon.com/about-aws/global-infrastructure/' },
        { label: 'Microsoft Azure regions and availability zones', href: 'https://learn.microsoft.com/en-us/azure/reliability/availability-zones-overview' },
        { label: 'Google Cloud regions and zones', href: 'https://docs.cloud.google.com/compute/docs/regions-zones' },
      ],
    },
    {
      id: 'network-iam', title: 'Design a private network and least-privilege access',
      learn: 'Understand virtual networks, subnets, routes, firewall rules, identities, roles, and permissions. Provider scopes and defaults vary.',
      practice: 'Draw a public-facing web tier and a private data tier. Add a role that reads only the objects it needs, then diagnose a simulated access failure.',
      doneWhen: 'You can explain which rule governs traffic and which permission governs access to an object.',
      resources: ['lesson:vpc-subnets-security-groups', 'lesson:identity-access-management', 'scenario:s3-access-denied'],
      references: [{ label: 'AWS IAM security best practices', href: 'https://docs.aws.amazon.com/IAM/latest/UserGuide/best-practices.html' }],
    },
    {
      id: 'terraform', title: 'Review infrastructure changes with Terraform',
      learn: 'Understand configuration, state, drift, and the difference between previewing and applying changes.',
      practice: 'In the Terraform lab, review a plan for adding and changing resources. Explain one unexpected change and compare the next plan after correcting it.',
      doneWhen: 'You can describe what the plan would change and spot a replacement or deletion before applying anything.',
      resources: ['lesson:terraform-plan-apply', 'lab:terraform', 'lesson:infrastructure-drift'],
      references: [terraformReference],
    },
    {
      id: 'operate', title: 'Design for failure, monitor it, and show your work',
      learn: 'Understand load balancing, backups, recovery objectives, logs, alerts, and cost drivers. A budget alert is a notification and may arrive after charges accrue.',
      practice: 'Publish a design for a small service. Include an architecture diagram, estimated cost with assumptions, a Terraform plan from the simulator, and a runbook for a zone outage.',
      doneWhen: 'A reviewer can see how your design recovers, which costs could grow, and how you would verify a fix.',
      resources: ['lesson:ha-disaster-recovery', 'lesson:cloud-cost-optimisation', 'lab:incident-response'],
      references: [{ label: 'AWS Well-Architected reliability pillar', href: 'https://docs.aws.amazon.com/wellarchitected/latest/reliability-pillar/welcome.html' }],
    },
  ],
  connections: [{ label: 'Review the Network Engineer roadmap', href: '/career-paths/network-engineer' }],
};

const guides: Record<string, GuidedRoadmap> = {
  ...otherGuides,
  'ai-engineer': aiGuide,
  'inference-engineering': inferenceGuide,
  'network-engineer': networkingGuide,
  cloud: cloudGuide,
};

export const guidedRoadmap = (id: string): GuidedRoadmap | undefined => guides[id] && withPractice(id, guides[id]);
export const roadmapListId = (id: string) => `roadmap-${id}`;
