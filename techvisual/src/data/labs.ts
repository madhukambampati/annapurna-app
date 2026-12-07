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
  {
    id: 'networking',
    title: 'Networking lab: the unreachable API',
    summary: 'Use dig, curl, nc, traceroute and ss to find why an API is unreachable: a stale hosts entry and a firewall rule hide behind one symptom.',
    topic: 'networking',
    level: 'beginner',
    minutes: 25,
    tags: ['dig', 'dns', 'curl', 'netcat', 'traceroute', 'firewall', 'ufw', '/etc/hosts', 'ss', 'timeout'],
    intro: [
      'A colleague reports that the shop API is unreachable from their laptop. You get a shell on the laptop and SSH access to the API server. Everything is simulated, but the commands and their output follow real Linux tools.',
      'The lab practises the order experienced engineers check things in: name resolution, the path, the port, then the service. It also shows two traps: dig ignores /etc/hosts, and a failing ping does not mean a service is down.',
    ],
    prerequisites: ['open-a-website'],
    tasks: [
      {
        id: 'resolve',
        title: 'Ask DNS for the API address',
        detail: 'Look up api.shop.example.com with dig (or nslookup) and note the address DNS returns.',
        hints: ['dig asks the DNS resolver directly.', 'Run dig api.shop.example.com and read the ANSWER SECTION.'],
      },
      {
        id: 'trace',
        title: 'Trace the path',
        detail: 'Run traceroute to shop.example.com and to api.shop.example.com. Compare where each one stops answering.',
        hints: ['A row of * * * means a router did not reply to the probe. That alone is not an error.', 'Run traceroute shop.example.com, then traceroute api.shop.example.com.'],
      },
      {
        id: 'hosts',
        title: 'Remove the stale hosts entry',
        detail: 'Find out which address the laptop really connects to, find where it comes from, and remove the stale override.',
        hints: [
          'curl -v prints the address it is trying. Compare it with the dig answer.',
          'getent hosts api.shop.example.com shows what the system resolver returns. It reads /etc/hosts before DNS; dig does not.',
          "Run cat /etc/hosts, then sudo sed -i '/api.shop.example.com/d' /etc/hosts.",
        ],
      },
      {
        id: 'firewall',
        title: 'Open the HTTPS port',
        detail: 'The API still times out. Find out whether the service or the network is at fault on api-server, and fix the cause with the smallest change.',
        hints: [
          'nc -vz api.shop.example.com 443 tests the port from outside. ssh api-server lets you look from inside.',
          'On api-server, ss -tlnp shows nginx listening on 443 and curl -k https://localhost/health works, so the service is fine.',
          'sudo ufw status shows only 22 and 80 allowed. Run sudo ufw allow 443/tcp.',
        ],
      },
      {
        id: 'verify',
        title: 'Verify from the user\'s side',
        detail: 'Back on the laptop, confirm the health endpoint answers over HTTPS.',
        hints: ['Type exit to leave api-server.', 'Run curl https://api.shop.example.com/health and expect {"status":"ok"}.'],
      },
    ],
  },
  {
    id: 'kafka',
    title: 'Kafka lab: lag on sale day',
    summary: 'Describe a topic, see keys pick partitions, watch consumer lag grow under a traffic spike, and scale a consumer group until it keeps up.',
    topic: 'kafka',
    level: 'intermediate',
    minutes: 25,
    tags: ['kafka', 'partitions', 'consumer group', 'lag', 'rebalance', 'keys', 'ordering', 'scaling'],
    intro: [
      'The shop writes every order to the Kafka topic orders. The email-service consumer group reads it to send confirmation emails. On a normal day two consumers keep up easily. Today a sale will bring almost four times the traffic.',
      'You will use the real Kafka CLI commands to inspect the topic and the group, see why one key always lands in the same partition, and find out how many consumers the group needs, and why adding more than the partition count does not help.',
    ],
    prerequisites: [],
    tasks: [
      {
        id: 'describe',
        title: 'Inspect the topic',
        detail: 'Describe the orders topic. Note the partition count, the replication factor and the in-sync replicas.',
        hints: ['kafka-topics.sh has a --describe option.', 'Run kafka-topics.sh --describe --topic orders.'],
      },
      {
        id: 'keys',
        title: 'Keep one customer\'s orders in order',
        detail: 'Produce two records with the same key and confirm they land in the same partition. Then try another key.',
        hints: ['Ordering in Kafka is per partition. The key decides the partition.', 'Run produce --topic orders --key customer-42 twice.'],
      },
      {
        id: 'lag',
        title: 'Watch lag build up',
        detail: 'Raise traffic to the sale rate of 300 messages per second, let time pass, and describe the group until total lag is at least 1,000.',
        hints: ['traffic 300 sets the new rate. sleep 30 lets 30 simulated seconds pass.', 'Run kafka-consumer-groups.sh --describe --group email-service and read the LAG column.'],
      },
      {
        id: 'scale',
        title: 'Scale until the group keeps up',
        detail: 'With traffic still at 300 per second, scale email-service until total lag drops below 100.',
        hints: [
          'Each consumer handles about 80 messages per second, split across its partitions.',
          'With 3, 4 or 5 consumers some consumer still owns two partitions and falls behind. Look at the CONSUMER-ID column.',
          'Run scale email-service 6, then sleep 60 and describe the group again.',
        ],
      },
      {
        id: 'limit',
        title: 'Find the limit',
        detail: 'Scale beyond the number of partitions and describe the group. Explain why the extra consumers do nothing.',
        hints: ['Within one group, each partition is read by at most one consumer.', 'Run scale email-service 8, then describe the group.'],
      },
    ],
  },
  {
    id: 'database',
    title: 'Database lab: the slow orders page',
    summary: 'Read query plans in a SQL console, add the right index, see when the planner ignores an index, and design a composite index.',
    topic: 'databases',
    level: 'intermediate',
    minutes: 25,
    tags: ['sql', 'explain', 'explain analyze', 'index', 'b-tree', 'seq scan', 'composite index', 'selectivity', 'postgresql'],
    intro: [
      'The "My orders" page is slow for busy customers. It runs one query against the orders table, which has 20,000 rows here (real tables often have millions). You get a SQL console with PostgreSQL-style output.',
      'You will read EXPLAIN output, add an index and measure the difference, learn why an index on a column with few distinct values is often ignored, and see why the order of columns in a composite index matters.',
    ],
    prerequisites: ['hashing'],
    tasks: [
      {
        id: 'explore',
        title: 'Look at the table',
        detail: 'Describe the orders table: its columns and existing indexes.',
        hints: ['psql meta-commands start with a backslash.', 'Run \\d orders.'],
      },
      {
        id: 'slow',
        title: 'Find out why the query is slow',
        detail: 'Get the plan for the "My orders" query for customer 42 and read how many rows the database examines.',
        hints: ['EXPLAIN ANALYZE runs the query and reports the plan with real counts.', 'Run EXPLAIN ANALYZE SELECT * FROM orders WHERE customer_id = 42;'],
      },
      {
        id: 'index',
        title: 'Add the right index',
        detail: 'Create an index that lets the database jump to one customer\'s orders, then confirm the new plan uses it.',
        hints: ['The WHERE clause filters on customer_id.', 'Run CREATE INDEX orders_customer_idx ON orders (customer_id); then EXPLAIN ANALYZE the query again.'],
      },
      {
        id: 'selectivity',
        title: 'See when an index is not used',
        detail: "Create an index on status and get the plan for orders with status 'paid'. Explain why the planner still scans the table.",
        hints: [
          'About 30% of orders are paid. Reading a third of the table through an index means many random reads.',
          "Run CREATE INDEX orders_status_idx ON orders (status); then EXPLAIN SELECT * FROM orders WHERE status = 'paid'; Compare with status = 'cancelled'.",
        ],
      },
      {
        id: 'composite',
        title: 'Design a composite index',
        detail: "The page also has a \"pending orders\" tab. Make the query for customer 42 with status 'pending' use an index for both conditions, with no row-by-row filter.",
        hints: [
          'A B-tree index on (a, b) can answer conditions on a, or on a and b, but not on b alone.',
          "Run CREATE INDEX orders_customer_status_idx ON orders (customer_id, status); then EXPLAIN ANALYZE SELECT * FROM orders WHERE customer_id = 42 AND status = 'pending';",
        ],
      },
    ],
  },
  {
    id: 'api-testing',
    title: 'API testing lab: find the four bugs',
    summary: 'Test a simulated shop API with curl and assertions. Cover validation, missing resources, authorization and pagination to catch four seeded bugs.',
    topic: 'testing',
    level: 'beginner',
    minutes: 30,
    tags: ['api testing', 'curl', 'status codes', 'assertions', 'negative testing', 'authorization', 'pagination', 'boundary values', 'rest'],
    intro: [
      'A release candidate of the shop API is ready for testing. The developers say all the happy paths work, and they are right. Four bugs hide in the cases nobody tried.',
      'You send requests with curl and check responses with expect, a small stand-in for the assertions you would write in REST Assured, Playwright or pytest. A bug is recorded only when your assertion states the correct behaviour and the API fails it, which is exactly how an automated test catches a regression.',
    ],
    prerequisites: ['api-testing'],
    tasks: [
      {
        id: 'smoke',
        title: 'Write a smoke check',
        detail: 'Call the health endpoint and assert that it returns 200.',
        hints: ['curl -i shows the status line and headers.', 'Run curl -i http://localhost:3000/health, then expect status 200.'],
      },
      {
        id: 'negative-quantity',
        title: 'Test input validation',
        detail: 'Adding items to the cart must reject quantities that make no sense. Try boundary and negative values.',
        hints: [
          'Zero is rejected. What about values below zero?',
          'Run curl -d \'{"productId":1,"quantity":-1}\' http://localhost:3000/cart/items, then expect status 400.',
        ],
      },
      {
        id: 'missing-product',
        title: 'Test a resource that does not exist',
        detail: 'Request a product id that does not exist and assert the status code a client should get.',
        hints: ['There are 25 products.', 'Run curl -i http://localhost:3000/products/999, then expect status 404.'],
      },
      {
        id: 'delete-without-auth',
        title: 'Test authorization',
        detail: 'Every /orders endpoint must require a bearer token. Check the ones that change data, without a token. Without a token the answer must be 401 whatever the order id; to use a real id, list the orders with the test token shown by help.',
        hints: [
          'GET /orders without a token correctly returns 401. Try the other methods.',
          'curl -H "Authorization: Bearer test-token" http://localhost:3000/orders lists the order ids.',
          'Run curl -i -X DELETE http://localhost:3000/orders/1001, then expect status 401.',
        ],
      },
      {
        id: 'pagination',
        title: 'Test pagination',
        detail: 'With 10 products per page, page 2 should start at product 11. Check it.',
        hints: ['Compare the first item on page 1 and page 2.', 'Run curl "http://localhost:3000/products?page=2&limit=10", then expect json .items[0].id 11.'],
      },
    ],
  },
  {
    id: 'ai-evaluation',
    title: 'AI evaluation lab: grade a RAG assistant',
    summary: 'Grade eight answers from a retrieval-augmented support assistant for faithfulness, diagnose retrieval, generation and missing-knowledge failures, and measure a top-k change.',
    topic: 'ai',
    level: 'intermediate',
    minutes: 30,
    tags: ['llm evaluation', 'rag', 'faithfulness', 'hallucination', 'retrieval', 'top-k', 'groundedness', 'eval set', 'ai quality'],
    intro: [
      'Acme Travel\'s support assistant answers questions from a handbook using retrieval-augmented generation. Before a release, the AI quality team runs a fixed evaluation set and grades every answer. You will do that grading for eight questions.',
      'You will separate two questions that are easy to mix up: is the answer supported by what was retrieved (faithfulness), and is it right? Then you will find where each failure starts, because the fix for a retrieval failure is different from the fix for a generation failure or a gap in the documents.',
    ],
    prerequisites: ['rag', 'llm-evaluation'],
    tasks: [
      {
        id: 'inspect',
        title: 'Read the cases',
        detail: 'List the evaluation set and look at the question, retrieved chunks and answer for at least three cases.',
        hints: ['eval list shows the questions; eval show <n> shows one case.', 'Run eval show 1, eval show 2 and eval show 3.'],
      },
      {
        id: 'faithfulness',
        title: 'Grade faithfulness',
        detail: 'For all eight cases, decide whether every claim in the answer is supported by the retrieved chunks. Check your grades with eval report.',
        hints: [
          'Judge only against the retrieved chunks, not against what you know about travel.',
          'A refusal such as "I could not find this" claims nothing, so it is faithful even when it is not helpful.',
          'grade <n> faithful or grade <n> unfaithful. Cases 1, 4, 6 and 7 are faithful.',
        ],
      },
      {
        id: 'diagnose',
        title: 'Diagnose each failure',
        detail: 'For all eight cases, decide whether the answer is ok, or failed because of retrieval, generation or missing knowledge.',
        hints: [
          'If the needed chunk is not in the retrieved list, search the whole knowledge base with kb search to see whether it exists at all.',
          'Retrieved but contradicted or ignored → generation. Exists but not retrieved → retrieval. Not in the knowledge base → missing.',
          'Cases 2 and 6 are retrieval, 3 and 8 generation, 5 missing; the rest are ok.',
        ],
      },
      {
        id: 'report',
        title: 'Agree with the reference',
        detail: 'Run eval report for the top-k 3 run with all faithfulness grades and diagnoses matching the reference.',
        hints: ['The report explains every disagreement. Fix the grade and run it again.', 'If you already switched to top-k 5, run eval run --top-k 3 first.'],
      },
      {
        id: 'topk',
        title: 'Measure a fix',
        detail: 'Rerun the evaluation with five retrieved chunks and compare retrieval hit rate and correct answers. Which failures did it fix, and which can it never fix?',
        hints: ['Run eval run --top-k 5.', 'Missing knowledge (case 5) and generation failures (3 and 8) stay. They need new documents, prompt changes or a better model.'],
      },
    ],
  },
];

/** Labs that are designed but not built yet. Shown as planned, never as pages. */
export const PLANNED_LABS: readonly PlannedLab[] = [];

export const findLab = (id: string | undefined) => LABS.find((l) => l.id === id);
export const labPath = (id: string) => `/labs/${id}`;
