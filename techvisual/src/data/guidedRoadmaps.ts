import type { ItemKey } from './types';
import { dataScientistGuide } from './dataScientistGuide';
import { withPractice } from './stepPractice';
import { scienceGuides } from './scienceGuides';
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
  /** A separate on-page exercise needs the learner's confirmation. */
  requiresConfirmation?: boolean;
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
      id: 'python', title: 'Learn Python and save your first script', requiresConfirmation: true,
      learn: 'Python lets you write instructions for a computer. A variable gives a value a name. First, predict what changes when two open support requests (tickets) become three. Does the name change, the number or both? Then learn how a loop repeats instructions to count tickets.',
      practice: 'After the two lessons, run the ticket counter. Make it print 5, then 0. Select Save script. For an extra challenge, run the downloadable starter locally and test a missing priority.',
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
      learn: 'Machine learning teaches a model to spot patterns in examples. Training builds these patterns. Inference uses them to predict. Strong training results and poor results on fresh examples suggest overfitting. Prevent data leakage by keeping test examples and their answers out of training.',
      practice: 'In the ML lab, compare a simple model with a more complex one. Compare training and validation scores. Choose a model using validation, then use the test set for a final check.',
      doneWhen: 'You can explain training, inference, and a held-out test set using your own lab results.',
      resources: ['lesson:ml-training-overfitting', 'lab:ml-training'],
      references: [{ label: 'scikit-learn model selection and evaluation', href: 'https://scikit-learn.org/stable/model_selection.html' }],
    },
    {
      id: 'llm-api', title: 'Call a language model from Python',
      learn: 'A language model writes text in small pieces called tokens. An API lets Python request an answer. HTTP defines how requests and replies travel. Send instructions, check replies in a structured text format called JSON and handle missing fields or a reply that takes too long.',
      practice: 'Check a sample model reply in the prompt lab. Use the test pyramid lab to decide what to check separately and what to check together. Then practise sending requests in the API lab. Try classifying a ticket with Python and a local Ollama model, or use a saved JSON reply to practise handling errors.',
      doneWhen: 'Your script validates the response fields and handles an unavailable service or invalid response without crashing.',
      resources: ['lesson:how-llms-work', 'lesson:structured-output', 'lab:prompt-contract', 'lesson:http-methods-status-codes', 'lab:test-pyramid', 'lab:api-testing'],
      references: [httpReference, { label: 'Ollama API introduction', href: 'https://docs.ollama.com/api/introduction' }],
    },
    {
      id: 'retrieval', title: 'Answer questions using your own documents',
      learn: 'Retrieval means finding information that helps answer a question. Split documents into short passages called chunks. Search for relevant chunks and give them to a model before it writes an answer. This is retrieval-augmented generation (RAG). Showing the source helps a reader check the result.',
      practice: 'Use a few public or synthetic help articles. Start with keyword retrieval. Return the source article with each answer and handle questions your articles cannot answer.',
      doneWhen: 'You can show one supported answer with its source and one question that correctly returns “I don’t know.”',
      resources: ['lesson:tokenization-embeddings', 'lesson:rag', 'project:rag-assistant'],
      references: [{ label: 'Retrieval-Augmented Generation research paper', href: 'https://arxiv.org/abs/2005.11401' }],
    },
    {
      id: 'agent', title: 'Give an agent one bounded tool',
      learn: 'An agent is a program that chooses its next action based on a goal and previous results. It can ask a tool to perform a task, inspect the result and repeat. Check inputs and limit steps. A fixed sequence is simpler when every task follows the same rules.',
      practice: 'Build a read-only tool that looks up a sample ticket by ID. Cap calls, validate the ID, and handle a tool error. Keep this exercise on synthetic data.',
      doneWhen: 'Your demo shows a successful lookup, a rejected invalid input, and the agent stopping after an error or reaching its step limit.',
      resources: ['lesson:ai-agent-loop', 'lesson:ai-guardrails', 'project:tool-using-agent'],
      references: [{ label: 'Model Context Protocol specification', href: 'https://modelcontextprotocol.io/specification/' }],
    },
    {
      id: 'portfolio', title: 'Test and publish a portfolio project',
      learn: 'A portfolio project shows what you built and how well it works. Check whether your assistant finds the right passages and gives supported answers. Measure response time and record how it handles failures so someone else can judge when to trust it.',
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
      learn: 'Model serving means running a model to answer requests. Callers use an agreed interface called an API. The server checks input, splits it into tokens and queues the request. Processing the prompt is prefill. Generating more tokens is decoding. Streaming delivers them as they appear.',
      practice: 'Step through both diagram views and write down when a request enters the queue, when its KV cache appears and when you first see output.',
      doneWhen: 'You can explain which stages affect time to first token and what causes the delay between streamed output tokens.',
      resources: ['lesson:http-methods-status-codes', 'lesson:llm-inference-serving'],
      references: [{ label: 'vLLM OpenAI-compatible server', href: 'https://github.com/vllm-project/vllm/blob/main/docs/serving/online_serving/openai_compatible_server.md' }],
    },
    {
      id: 'memory', title: 'Fit a model into a GPU memory budget',
      learn: 'A graphics processing unit (GPU) is a chip that runs many calculations together. Its memory holds learned numbers, working space and saved keys and values for each active request. Those saved calculations form the KV cache. Compare how number precision and simultaneous requests affect space.',
      practice: 'Use the lab to reproduce a BF16 startup failure on 16 GiB. Switch to INT8 and verify a successful steady benchmark on the same simulated device.',
      doneWhen: 'Your calculation distinguishes model weight memory from the context and concurrency that drive KV cache use.',
      resources: ['lesson:attention-transformers', 'lab:inference-serving'],
      references: [{ label: 'vLLM quantization formats', href: 'https://github.com/vllm-project/vllm/blob/main/docs/features/quantization/README.md' }],
    },
    {
      id: 'measure', title: 'Compare scheduling and diagnose overload',
      learn: 'Scheduling decides which requests run next. Continuous batching fills spaces as requests finish. Compare failures and tokens produced per second. To spot slow replies, compare p95, the time by which at least 95% of successful requests receive their first token.',
      practice: 'Benchmark serial and continuous scheduling on the same steady fixture. Run a burst and inspect per-request results before recommending a serving limit.',
      doneWhen: 'You can show which configuration meets your latency and rejection targets for the fixed workload and explain when it fails.',
      resources: ['lab:inference-serving', 'lesson:performance-load-testing'],
      references: [{ label: 'vLLM optimization and tuning', href: 'https://github.com/vllm-project/vllm/blob/main/docs/configuration/optimization.md' }],
    },
    {
      id: 'portfolio', title: 'Publish a benchmark and a rollback plan',
      learn: 'A benchmark is a repeatable performance test. Separate simulated results from real measurements. Record the device, software, requests, number precision, how many requests each result covers and what quality you checked. A rollback plan says when and how to restore the previous settings.',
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
      learn: 'A web request is a browser asking a server for a page. The browser is the client. DNS finds an address for a name. A port identifies the service. HTTP defines the exchange. Trace how your network connection and gateway carry the request between networks.',
      practice: 'Play the website request diagram, introduce a DNS failure, and draw the normal path from browser to server.',
      doneWhen: 'You can explain why a failed name lookup stops the browser before it sends an HTTP request.',
      resources: ['lesson:open-a-website', 'lab:networking'],
      references: [httpReference],
    },
    {
      id: 'addressing', title: 'Read an IP address and plan two subnets',
      learn: 'An IP address directs data to a network connection. A subnet groups addresses sharing a starting part called a prefix. Use a mask to identify that part of a private IPv4 address. The default gateway handles other destinations when no more specific route applies.',
      practice: 'Carve out two /26 subnets from 192.168.10.0/24 and leave room for two more. Record their ranges and gateways, then try the routing tasks in the networking lab.',
      doneWhen: 'You can tell whether two addresses share a subnet and explain when their traffic needs a router.',
      resources: ['lesson:ip-subnets', 'lab:networking'],
      references: [{ label: 'CIDR addressing and aggregation (RFC 4632)', href: 'https://www.rfc-editor.org/rfc/rfc4632' }],
    },
    {
      id: 'transport', title: 'Follow ports, TCP, UDP, and encrypted traffic',
      learn: 'A port number directs traffic to a service. TCP retries missing pieces and delivers data in order. UDP sends separate messages without those guarantees. HTTPS uses TLS to protect web traffic. Compare a failed DNS name lookup with a blocked connection and a page error.',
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
      learn: 'A switch connects devices within a network. A router forwards messages between networks using a list of routes. Virtual networks called VLANs separate groups on shared switches. Address translation (NAT) rewrites addresses. Firewall rules decide which messages may cross. Trace one message to see each decision.',
      practice: 'Draw separate office and guest networks. Decide which paths should be allowed and verify one intended block in the browser lab.',
      doneWhen: 'You can point to the device and rule that allow or block traffic between two networks.',
      resources: ['lesson:routing-vlans', 'lesson:reverse-proxy-nat', 'lab:networking'],
      references: [{ label: 'Router forwarding requirements (RFC 1812)', href: 'https://www.rfc-editor.org/rfc/rfc1812' }],
    },
    {
      id: 'network-portfolio', title: 'Troubleshoot a fault and document the network',
      learn: 'Network troubleshooting means finding where a connection fails. Check the name lookup, whether the destination answers, the route taken and the web reply. A packet capture records travelling messages. Inspect captures only from networks you own or have permission to examine.',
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
      learn: 'Linux is software that manages files and running programs called processes. Logs record events. Find a missing file or check why an app stopped. Trace a request through name lookup (DNS), a network address (IP address) and a numbered service entrance called a port.',
      practice: 'Fix a Linux lab task and trace a connection in the networking lab. Keep the observations that pointed to each problem.',
      doneWhen: 'You can check whether a service is listening, explain which port it uses, and describe how a client reaches it.',
      resources: ['lesson:linux-filesystem-paths', 'lab:linux-server', 'lab:networking'],
      references: [{ label: 'Linux man-pages project', href: 'https://man7.org/linux/man-pages/' }],
    },
    {
      id: 'provider', title: 'Pick one provider and map the core services',
      learn: 'A cloud provider rents computing and storage online. Regions are locations divided into zones. Pick Amazon Web Services (AWS), Azure or Google Cloud. Compare virtual computers, packaged apps in containers and provider-managed serverless computing. Match object, block and file storage to items, disks and folders.',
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
      learn: 'A private network links computers away from public access. Subnets group addresses. Routes choose paths and firewall rules filter traffic. Least privilege gives each user or app only the permissions it needs. Compare how providers assign groups of permissions called roles and where they apply.',
      practice: 'Draw a public-facing web tier and a private data tier. Add a role that reads only the objects it needs, then diagnose a simulated access failure.',
      doneWhen: 'You can explain which rule governs traffic and which permission governs access to an object.',
      resources: ['lesson:vpc-subnets-security-groups', 'lesson:identity-access-management', 'scenario:s3-access-denied'],
      references: [{ label: 'AWS IAM security best practices', href: 'https://docs.aws.amazon.com/IAM/latest/UserGuide/best-practices.html' }],
    },
    {
      id: 'terraform', title: 'Review infrastructure changes with Terraform',
      learn: 'Terraform sets up computers and services from written instructions called configuration. State links those instructions to actual resources. Drift means the two no longer match. Review the plan to preview corrections before applying them, especially if something would be replaced or deleted.',
      practice: 'In the Terraform lab, review a plan for adding and changing resources. Explain one unexpected change and compare the next plan after correcting it.',
      doneWhen: 'You can describe what the plan would change and spot a replacement or deletion before applying anything.',
      resources: ['lesson:terraform-plan-apply', 'lab:terraform', 'lesson:infrastructure-drift'],
      references: [terraformReference],
    },
    {
      id: 'operate', title: 'Design for failure, monitor it, and show your work',
      learn: 'Reliability means keeping a service working through failures. Load balancing shares traffic across computers. Keep backups and decide how quickly to recover and how much data you can lose. Use logs and alerts to spot problems. Track costs because budget warnings can arrive after charges build up.',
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
  ...scienceGuides,
  'data-scientist': dataScientistGuide,
  'ai-engineer': aiGuide,
  'inference-engineering': inferenceGuide,
  'network-engineer': networkingGuide,
  cloud: cloudGuide,
};

const dsaPaths = new Set(['backend', 'frontend', 'fullstack', 'mobile', 'ml-engineer', 'ai-engineer', 'data-engineer', 'qa-automation']);
export function guidedRoadmap(id: string): GuidedRoadmap | undefined {
  const guide = guides[id];
  if (!guide) return;
  const result = withPractice(id, guide);
  // Optional practice never adds a required step to an existing career checklist.
  if (!dsaPaths.has(id)) return result;
  return { ...result, connections: [
    ...(result.connections ?? []),
    { label: 'Optional course · Data Structures', href: '/career-paths/data-structures' },
    { label: 'Optional course · Algorithms', href: '/career-paths/algorithms' },
  ] };
}
export const roadmapListId = (id: string) => `roadmap-${id}`;
