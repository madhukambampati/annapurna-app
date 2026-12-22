/**
 * Interactive labs: simulated environments with a terminal and tasks. Every
 * lab is a browser simulation; no real infrastructure is created.
 */
import { dsaLabs } from './dsaLabs';
import { checkoutLab } from './checkoutLab';
import { quantumLab } from './quantumLab';
import { skillLabs } from './skillLabs';
import { LEVELS, type Level } from './types';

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
  guide?: { skill: string; source: string; reference: string };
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
      'A Kubernetes cluster is a group of computers called nodes that work together to run apps. By spreading copies of an app across nodes, you can keep serving users when one computer stops.',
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
        detail: 'Drain a ready worker with a web pod. Wait for all web copies to run on other workers before you uncordon it to accept new pods again.',
        hints: [
          'Draining moves pods off a worker and prevents new ones from landing there. Each worker fits four web pods, so five copies need two other ready workers.',
          'If you failed worker-2 earlier, select Recover worker-2. Use kubectl get pods -o wide to find a ready worker running a web pod.',
          'If worker-1 has a web pod, run kubectl drain worker-1 --ignore-daemonsets and sleep 30. Check that all copies are ready elsewhere, then run kubectl uncordon worker-1.',
        ],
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
      'An API is a way for one program to ask another for information or an action. Checking how the request travels across the network helps you find where it stops.',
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
      'Kafka stores messages. A consumer is a program that reads them. Lag measures how far its saved position is behind the end of the list. Growing lag can warn you that customers may wait longer for updates.',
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
      'A database index is a guide to where matching records are stored. The right index can speed up a search by letting the database skip most of the rows.',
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
        detail: 'Run EXPLAIN ANALYZE on the "My orders" query for customer 42. Read how many rows the database examines.',
        hints: ['EXPLAIN ANALYZE runs the query and reports the plan with real counts.', 'Run EXPLAIN ANALYZE SELECT * FROM orders WHERE customer_id = 42;'],
      },
      {
        id: 'index',
        title: 'Add the right index',
        detail: 'Create an index on customer_id. Use EXPLAIN or EXPLAIN ANALYZE for customer 42 to confirm the plan uses it.',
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
    title: 'API testing lab: verify contracts and find bugs',
    summary: 'Test a simulated shop API with curl and assertions. Check authentication and find three seeded defects in input validation, missing resources and pagination.',
    topic: 'testing',
    level: 'beginner',
    minutes: 30,
    tags: ['api testing', 'curl', 'status codes', 'assertions', 'negative testing', 'authorization', 'pagination', 'boundary values', 'rest'],
    intro: [
      'An API is a way for programs to make requests and receive replies. Its contract describes the reply each request should get. Testing that promise helps you catch mistakes even when someone enters unexpected information.',
      'A release candidate of the shop API is ready for testing. The developers report that their happy-path smoke checks passed. Three bugs hide in cases nobody tried. One of your checks will verify that the authentication guard works.',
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
        title: 'Verify the order authentication guard',
        detail: 'Send DELETE /orders/{id} without a bearer token and assert HTTP 401. The API must check the token before looking up the order, so any numeric order ID is sufficient.',
        hints: [
          'The request must use DELETE and omit the Authorization header.',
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
    id: 'inference-serving',
    title: 'Inference serving benchmark lab',
    summary: 'Measure a synthetic model server. Compare serial and continuous batching, recover from insufficient GPU memory and inspect a burst overload.',
    topic: 'ai',
    level: 'intermediate',
    minutes: 35,
    tags: ['inference engineering', 'model serving', 'benchmark', 'continuous batching', 'quantization', 'gpu memory', 'ttft'],
    intro: [
      'Inference serving means running a trained model to answer incoming requests. Measuring how long people wait for the first part of an answer helps you tell when the service is getting too busy.',
      'You operate a simulated 8B ticket-assistant model on one GPU. Your team wants faster responses and needs to understand what happens when more requests arrive than the server can admit.',
      'Change settings, run an identical synthetic workload and compare p95 time to first token (TTFT), output tokens per second, memory and rejected requests. The terminal runs a queue and memory model locally. It does not contact an inference server.',
    ],
    prerequisites: ['llm-inference-serving'],
    tasks: [
      {
        id: 'baseline', title: 'Measure the serial baseline',
        detail: 'Run the steady workload with serial scheduling. Save throughput and p95 time to first token as your baseline.',
        hints: ['Type show config to inspect the starting settings.', 'Run benchmark steady with the default configuration.'],
      },
      {
        id: 'compare', title: 'Compare continuous batching',
        detail: 'Run the same steady workload with continuous batching and higher output throughput. Keep weights, VRAM and prompt length the same.',
        hints: ['Change one parameter at a time.', 'Run set scheduler continuous, then benchmark steady.'],
      },
      {
        id: 'recover', title: 'Recover from a model that cannot load',
        detail: 'Run a BF16 configuration on 16 GiB to reproduce the startup failure. Stay on 16 GiB and benchmark a passing steady run using INT8 weights.',
        hints: ['Two bytes per BF16 weight already use about 14.9 GiB before runtime overhead.', 'Run set vram 16, benchmark steady, set weights int8, then benchmark steady.'],
      },
      {
        id: 'overload', title: 'Explain a burst rejection',
        detail: 'Run a burst on a configuration that loads, then inspect rejected requests and distinguish queue saturation from a startup failure.',
        hints: ['Try long prompts or serial admission to make the queue fill faster.', 'Run set prompt 8192, benchmark burst, then show requests.'],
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
      'Retrieval-augmented generation, or RAG, means looking up information before writing an answer. Comparing the answer with the passages the assistant found helps you spot claims it cannot support.',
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
  {
    id: 'linux-server',
    title: 'Linux server lab: the full disk',
    summary: 'A web server is out of disk space and its API is down. Find what filled the disk, free it safely, restart the service, stop a runaway process and fix a script that will not run.',
    topic: 'linux',
    level: 'beginner',
    minutes: 25,
    tags: ['df', 'du', 'journalctl', 'systemctl', 'top', 'kill', 'SIGKILL', 'lsof', 'chmod', 'disk full', 'ENOSPC'],
    intro: [
      'A server is a computer that provides a service to other computers. Linux is the software that manages this server and its storage. When space runs out, even a running app can stop accepting new work.',
      'You are on call and two alerts fire together: the shop API is down and the root disk is above 95%. You get a shell on the server. Everything is simulated, but the commands and their output follow real Linux tools.',
      'The lab practises the habits that matter on a real server: measure before deleting, read the service log before restarting, try a gentle signal before a forceful one, and give files the smallest permission that works.',
    ],
    prerequisites: ['linux-services-logs', 'linux-resource-troubleshooting'],
    tasks: [
      {
        id: 'disk',
        title: 'Find what fills the disk',
        detail: 'Check how full each filesystem is, then size the directories under /var/log until you find the biggest file.',
        hints: ['df -h shows each filesystem. du -sh <dir>/* shows what is inside a directory.', 'Run df -h, then du -sh /var/log/* and du -sh /var/log/shop/*.'],
      },
      {
        id: 'free-space',
        title: 'Free the space safely',
        detail: 'Get the root filesystem below 80% without deleting anything the system needs.',
        hints: [
          'The debug log is not needed, but a process still has it open.',
          'truncate -s 0 /var/log/shop/debug.log empties it in place. If you already used rm, df still shows the space as used: lsof +L1 shows who holds the deleted file, and systemctl restart log-shipper releases it.',
        ],
      },
      {
        id: 'service',
        title: 'Bring the API back',
        detail: 'Restart shop-api after freeing space. This task is done when the service is active. We recommend checking journalctl -u shop-api first to see why it stopped.',
        hints: ['journalctl -u shop-api shows the service log.', 'The log says ENOSPC (no space left on device). Once the disk has space, run sudo systemctl restart shop-api.'],
      },
      {
        id: 'cpu',
        title: 'Stop the runaway process',
        detail: 'One process uses almost a whole CPU. Find it and stop it, trying the gentle signal first.',
        hints: ['top lists processes by CPU use. Note the PID of the busiest one.', 'kill 2417 sends SIGTERM, which this stuck script ignores. kill -9 2417 sends SIGKILL, which cannot be ignored.'],
      },
      {
        id: 'permissions',
        title: 'Make the backup script run',
        detail: 'The nightly backup calls /opt/backup.sh and gets "Permission denied". Fix it with the smallest change and run it.',
        hints: ['ls -l /opt/backup.sh shows the permissions: there is no x (execute) bit.', 'Run chmod +x /opt/backup.sh (not 777), then /opt/backup.sh.'],
      },
    ],
  },
  {
    id: 'docker',
    title: 'Docker lab: containers that will not cooperate',
    summary: 'Publish a port so the browser can reach a container, fix a container that exits on start, keep database data in a volume and shrink an image with a multi-stage build.',
    topic: 'docker',
    level: 'beginner',
    minutes: 25,
    tags: ['docker run', 'ports', '-p', 'docker logs', 'environment variables', 'volumes', 'multi-stage build', 'image size'],
    intro: [
      'A Docker container is a separate space where an app runs with the files and tools it needs. Knowing which files live inside that space helps you keep important data when you replace the container.',
      'You join a team that runs its shop in containers. On your laptop the web container cannot be reached, the API container stops straight away, database data disappears and the web image is over 1 GB. Docker is simulated, but the commands and messages match the real CLI.',
      'These are the four problems people meet in their first week with Docker. Each one has a clear cause you can see with docker ps, docker logs and docker images.',
    ],
    prerequisites: ['docker-image-vs-container', 'docker-volumes-networking'],
    tasks: [
      {
        id: 'explore',
        title: 'Look around',
        detail: 'List all containers, including stopped ones, and the images on the laptop.',
        hints: ['docker ps shows only running containers. Add -a to see stopped ones.', 'Run docker ps -a, then docker images.'],
      },
      {
        id: 'port',
        title: 'Reach the web container',
        detail: 'Run shop-web:1.0 so that curl localhost:8080 returns the shop page. The web server listens on port 80 inside the container.',
        hints: ['A container\'s ports are private until you publish them with -p <host-port>:<container-port>.', 'Run docker run -d --name web -p 8080:80 shop-web:1.0, then curl localhost:8080.'],
      },
      {
        id: 'exit-code',
        title: 'Fix the container that exits',
        detail: 'The api container shows Exited (1). Find out why and run it so it stays up.',
        hints: [
          'docker logs api prints what the program wrote before it stopped.',
          'It needs DATABASE_URL. Remove the old container (docker rm api), then run docker run -d --name api -e DATABASE_URL=postgres://shop:shop@db:5432/shop shop-api:2.1.',
        ],
      },
      {
        id: 'volume',
        title: 'Keep the database data',
        detail: 'Run postgres:16 so its data survives removing and recreating the container. Insert sample orders, remove the container, recreate it and count the orders.',
        hints: [
          'Postgres needs POSTGRES_PASSWORD, and keeps its data in /var/lib/postgresql/data. Mount a named volume there with -v.',
          'docker run -d --name db -e POSTGRES_PASSWORD=pw -v shopdata:/var/lib/postgresql/data postgres:16, then docker exec db psql -c "insert sample orders".',
          'docker rm -f db, run the same docker run again, then docker exec db psql -c "select count(*) from orders".',
        ],
      },
      {
        id: 'size',
        title: 'Shrink the web image',
        detail: 'Build the web app with the multi-stage Dockerfile, then run docker images to compare the image sizes.',
        hints: ['cat Dockerfile.multistage: the first stage builds, the second copies only the built files.', 'Run docker build -t shop-web:1.1 -f Dockerfile.multistage . then docker images.'],
      },
    ],
  },
  {
    id: 'git',
    title: 'Git lab: branches, a merge conflict and a bad commit',
    summary: 'Commit on a branch, merge a feature that conflicts with main and keep both changes, then undo a bad commit that is already pushed without rewriting shared history.',
    topic: 'git',
    level: 'beginner',
    minutes: 25,
    tags: ['git branch', 'git switch', 'git commit', 'merge conflict', 'git revert', 'git reset', 'git push', 'protected branch'],
    intro: [
      'Git records changes to a project. A branch lets you work on a separate version of its files. You can then compare your changes with a teammate’s and combine the parts you both need.',
      'You work in a small shop repository with a teammate. main already has a 20% tax change; a feature branch adds a discount to the same lines; and someone pushed a test setting to main by mistake. Git is simulated, but the commands and messages follow real Git.',
      'The lab practises what you do with Git every day at work, and the one rule that saves teams the most pain: never rewrite history that others have pulled. Undo it with a new commit instead.',
    ],
    prerequisites: ['git-branches-merging', 'git-merge-conflicts'],
    tasks: [
      {
        id: 'explore',
        title: 'Read the repository',
        detail: 'Check the working tree and the history of every branch.',
        hints: ['git status shows your branch and changes. git log --oneline --all --graph shows all branches.', 'Run git status, then git log --oneline --all --graph.'],
      },
      {
        id: 'branch',
        title: 'Commit on your own branch',
        detail: 'Create a branch, add a line to README.md, and commit it there (not on main).',
        hints: ['git switch -c docs/readme creates and switches to a new branch.', 'append README.md "Run tests with: pytest", then git add README.md and git commit -m "Document how to run tests".'],
      },
      {
        id: 'merge',
        title: 'Merge the discount and keep both changes',
        detail: 'On main, merge feature/discount. Resolve the conflict in price.py so the total applies the discount and the tax, then commit.',
        hints: [
          'git switch main, then git merge feature/discount. cat price.py shows the conflict markers.',
          'git checkout --ours or --theirs keeps only one side and loses a change. Use edit price.py to keep both, then git add price.py and git commit -m "Merge discount into main".',
        ],
      },
      {
        id: 'revert',
        title: 'Undo the pushed bad commit',
        detail: 'Commit e4d2a91 set the currency to a test value and is already on origin/main. Undo it and push.',
        hints: [
          'git show e4d2a91 shows what it changed. git reset --hard would rewrite main, and the push is rejected.',
          'Run git revert e4d2a91 (it makes a new commit that undoes the change), then git push.',
        ],
      },
    ],
  },
  {
    id: 'web-security',
    title: 'Web security lab: test an API you own',
    summary: 'Use curl and grep against a test copy of a shop API to confirm four common flaws: an IDOR, SQL injection, a missing admin check and a live key in the source. Apply each fix and re-test it.',
    topic: 'security',
    level: 'intermediate',
    minutes: 30,
    tags: ['IDOR', 'broken access control', 'SQL injection', 'authorization', '401 vs 403', 'secrets', 'key rotation', 'OWASP Top 10', 'curl'],
    intro: [
      'Access control determines who may view information or perform an action. Checking permissions for each request helps keep one customer’s private details safe from other customers.',
      'Your team asked you to test a copy of the shop API before launch. It is at http://shop.local and only exists in this simulation. You log in as the customer alice and check whether the API lets you see or do things you should not.',
      'Every task follows the same loop real security work uses: prove the flaw with a request, apply the fix, then re-run the same request to show it is closed. Only test systems you own or have written permission to test.',
    ],
    prerequisites: ['web-vulnerabilities', 'authn-vs-authz'],
    tasks: [
      {
        id: 'recon',
        title: 'Log in and read your own order',
        detail: 'Log in as alice (password wonderland), then fetch alice\'s order 1001 with the token.',
        hints: [
          'curl -d "user=alice&password=wonderland" http://shop.local/api/login returns a token.',
          'curl -H "Authorization: Bearer tok_alice_7f3a" http://shop.local/api/orders/1001',
        ],
      },
      {
        id: 'idor',
        title: 'Find and fix the IDOR',
        detail: 'Check whether alice can read order 1002, which belongs to bob. Apply the fix and show the request now fails.',
        hints: ['Change only the id in the URL to 1002 and keep alice\'s token.', 'patch apply ownership-check, then repeat the request: it should return not found.'],
      },
      {
        id: 'sqli',
        title: 'Find and fix SQL injection',
        detail: 'Test the product search with a single quote and with a tautology. Apply the fix and re-test.',
        hints: [
          'Quote the whole URL: curl "http://shop.local/api/products?search=lamp\'". A database error means the input reached the SQL.',
          'search=\' OR \'1\'=\'1 returns hidden rows. patch apply parameterised-query, then repeat.',
        ],
      },
      {
        id: 'admin',
        title: 'Lock down the admin endpoint',
        detail: 'Check /api/admin/users without a token and as alice. After the fix it must answer 401 without a token and 403 for a customer.',
        hints: ['curl -i shows the status code.', 'patch apply require-admin-role, then curl -i http://shop.local/api/admin/users again.'],
      },
      {
        id: 'secret',
        title: 'Remove and rotate the leaked key',
        detail: 'Search the source for a live payment key. Move it out of the code and rotate it.',
        hints: ['grep -rn "sk_live" src/', 'patch apply move-secret-to-env, then secrets rotate payments-key: the old key is still in git history.'],
      },
    ],
  },
  {
    id: 'terraform',
    title: 'Terraform lab: drift and risky settings',
    summary: 'Plan and apply changes to a simulated AWS setup: remove a port someone opened by hand, restrict SSH, block public bucket access and spot a change that replaces a server.',
    topic: 'iac',
    level: 'intermediate',
    minutes: 30,
    tags: ['terraform init', 'terraform plan', 'terraform apply', 'drift', 'security groups', 'S3 public access', 'forces replacement', 'saved plan'],
    intro: [
      'Terraform uses files to describe how you want computers and other resources set up. A difference between those settings and the actual setup is called drift. Spotting drift helps you find unexpected changes before they cause trouble.',
      'A small production stack (a security group, an S3 bucket and a web server) is managed by Terraform. Someone opened the database port in the AWS console during a late-night debug session, SSH is open to the world, and the assets bucket allows public access. The cloud is simulated.',
      'The lab practises reading a plan before applying it: what Terraform will change in place, what it will destroy and create again, and what changed outside Terraform.',
    ],
    prerequisites: ['terraform-plan-apply', 'infrastructure-drift', 'vpc-subnets-security-groups'],
    tasks: [
      {
        id: 'init',
        title: 'Initialise and plan',
        detail: 'Prepare the workspace and see what Terraform wants to change.',
        hints: ['terraform plan fails until the workspace is initialised.', 'Run terraform init, then terraform plan.'],
      },
      {
        id: 'drift',
        title: 'Remove the drift',
        detail: 'The plan reports a rule added outside Terraform. Confirm it in the cloud, then apply so the cloud matches main.tf again.',
        hints: ['aws ec2 describe-security-groups shows what really exists.', 'Save and apply the plan: terraform plan -out tf.plan, then terraform apply tf.plan.'],
      },
      {
        id: 'ssh',
        title: 'Restrict SSH to the office',
        detail: 'Allow SSH only from the office range 203.0.113.0/24, then apply.',
        hints: ['cat main.tf shows the settings you can change.', 'set web_sg.ssh_cidr 203.0.113.0/24, terraform plan -out tf.plan, terraform apply tf.plan.'],
      },
      {
        id: 'bucket',
        title: 'Block public access to the bucket',
        detail: 'Turn on the public access block for the assets bucket and apply.',
        hints: ['The setting is bucket.block_public.', 'set bucket.block_public true, then plan and apply.'],
      },
      {
        id: 'replace',
        title: 'Spot a replacement before it happens',
        detail: 'Change the web server to the latest patched image and read the plan. Note what happens to the server, its id and its IP address.',
        hints: ['aws ec2 describe-images lists the images.', 'set web.ami ami-0e1f2a3b4c5d6e7f8, then terraform plan: "must be replaced" means destroy and create. You do not have to apply it.'],
      },
    ],
  },
  {
    id: 'incident-response',
    title: 'Incident response lab: checkout errors after a deploy',
    summary: 'Be on call for a checkout outage: triage with alerts and metrics, tell customers, follow logs and a trace to the cause, roll back and agree the root cause.',
    topic: 'cicd',
    level: 'intermediate',
    minutes: 30,
    tags: ['on-call', 'alerts', 'metrics', 'logs', 'distributed tracing', 'timeouts', 'rollback', 'status page', 'postmortem'],
    intro: [
      'An incident is a problem that disrupts a service. Incident response is how a team limits the damage and restores service. A clear plan helps you get people working again while the team investigates the cause.',
      'At 14:20 your pager fires: one in eight checkouts is failing. You have the alert, dashboards, logs, traces, the deploy history and the power to roll back. Everything is simulated, and time only moves when you run sleep.',
      'The lab follows the order experienced on-call engineers use: understand the impact, communicate early, mitigate first, then find the root cause without blaming anyone.',
    ],
    prerequisites: ['linux-services-logs', 'rolling-updates'],
    tasks: [
      {
        id: 'triage',
        title: 'Triage',
        detail: 'Read the firing alert and the checkout metrics. When did the errors start?',
        hints: ['alerts, then metrics checkout.', 'The error rate jumps between 14:00 and 14:05, and the version column changes at the same time.'],
      },
      {
        id: 'communicate',
        title: 'Tell customers',
        detail: 'Post a status update: what users see, that you are working on it, and when you will update next.',
        hints: ['Post early, before you know the cause.', 'status post "Some checkouts are failing. We are investigating and will update within 15 minutes."'],
      },
      {
        id: 'evidence',
        title: 'Gather evidence',
        detail: 'Find the error in the checkout logs, follow one failing request in a trace, and check what changed.',
        hints: ['logs checkout --level error shows a trace id on each failure.', 'trace 7f3a91, then deploys. Compare the timeout in the trace with metrics tax-service.'],
      },
      {
        id: 'mitigate',
        title: 'Mitigate',
        detail: 'Stop the customer impact. Bring the checkout error rate under 1%.',
        hints: ['Scaling or restarting does not change a timeout that is too short.', 'rollback checkout, then sleep 5 and metrics checkout.'],
      },
      {
        id: 'root-cause',
        title: 'Agree the root cause',
        detail: 'Answer the postmortem question with the cause the evidence supports.',
        hints: ['postmortem shows the question.', 'The tax service did not change. What did checkout v2.4.0 change?'],
      },
    ],
  },
  {
    id: 'ui-automation',
    title: 'UI test automation lab: flaky, brittle and inaccessible',
    summary: 'Fix a Playwright-style suite: replace a fixed wait that causes flaky failures, replace a brittle CSS locator with a role-based one, and fix the accessibility problem that blocks it.',
    topic: 'testing',
    level: 'intermediate',
    minutes: 30,
    tags: ['Playwright', 'flaky tests', 'waitForTimeout', 'web-first assertions', 'locators', 'getByRole', 'strict mode', 'axe', 'accessibility'],
    intro: [
      'An automated user interface test repeats actions a person takes on a screen and checks the result. A flaky test sometimes fails even when the app stays the same. Fixing it helps you trust the next warning.',
      'The checkout suite fails about one run in five and nobody trusts it. You can run the tests, read and edit the specs, look at the page HTML and run an accessibility scan. The browser and test runner are simulated; API response times follow a fixed sequence so you can reproduce every failure.',
      'The lab shows why good locators and good accessibility go together: a test that finds a button by its role and name only works if a screen reader can find it too.',
    ],
    prerequisites: ['playwright-page-objects', 'flaky-tests', 'web-accessibility-testing'],
    tasks: [
      {
        id: 'run',
        title: 'Run the suite',
        detail: 'Run all the tests once and read the failures.',
        hints: ['npx playwright test runs every spec.', 'checkout.spec.ts fails. cart.spec.ts may pass this time: run it more than once to be sure.'],
      },
      {
        id: 'flaky',
        title: 'Fix the flaky cart test',
        detail: 'Show that cart.spec.ts is flaky, then make it pass 10 runs out of 10 without a fixed pause.',
        hints: [
          'npx playwright test cart.spec.ts --repeat-each 10. cat tests/cart.spec.ts shows waitForTimeout(500).',
          'A longer timeout hides the problem and slows every run. edit cart.spec.ts wait auto, then repeat 10 times.',
        ],
      },
      {
        id: 'a11y',
        title: 'Fix the accessibility problems',
        detail: 'Scan the checkout page, fix every violation in the app, and scan again until it is clean.',
        hints: ['a11y scan /checkout lists the rules that fail.', 'app fix button-name and app fix image-alt, then scan again.'],
      },
      {
        id: 'locator',
        title: 'Replace the brittle locator',
        detail: 'Make checkout.spec.ts find the Place order button by its role and accessible name, and pass.',
        hints: [
          'dom /checkout shows the HTML. #btn-23 is a generated id; .btn-primary matches two buttons.',
          'edit checkout.spec.ts locator "getByRole(\'button\', { name: \'Place order\' })". It passes only after the button has an accessible name.',
        ],
      },
    ],
  },
  {
    id: 'ml-training',
    title: 'Machine learning lab: train, check and monitor a churn model',
    summary: 'Clean missing values, catch a leaking feature, choose a model that neither overfits nor underfits, and retrain after the input data drifts.',
    topic: 'ai',
    level: 'intermediate',
    minutes: 30,
    tags: ['training', 'validation', 'test set', 'missing values', 'data leakage', 'overfitting', 'underfitting', 'decision tree', 'drift', 'retraining'],
    intro: [
      'A machine learning model learns patterns from examples to make predictions. A churn model predicts which customers might leave a service. Checking it against new examples helps you judge whether to trust its predictions.',
      'The product team wants to know which customers are likely to cancel. You have 5,000 customer rows, split into training, validation and test sets. Training is simulated: scores come from fixed formulas, so every run gives the same numbers.',
      'The lab walks through the mistakes that most often make a model look good in a notebook and fail in production: missing values, a feature that is only known after the event, a model that memorises its training data, and data that changes after launch.',
    ],
    prerequisites: ['ml-training-overfitting'],
    tasks: [
      {
        id: 'explore',
        title: 'Explore the data',
        detail: 'Describe the columns and count missing values.',
        hints: ['data describe, then data nulls.', 'monthly_spend has 405 missing values. Read what cancellation_date means.'],
      },
      {
        id: 'clean',
        title: 'Handle missing values and train',
        detail: 'Fill the missing monthly_spend values and train a first model.',
        hints: ['Training fails with NaN until the values are filled.', 'data fill monthly_spend median, then train --model tree --max-depth 5.'],
      },
      {
        id: 'leakage',
        title: 'Remove the leaking feature',
        detail: 'The first model is almost perfect. Find the feature that would not exist at prediction time, remove it and train again.',
        hints: ['data corr shows a correlation of 0.99.', 'data drop cancellation_date, then train again.'],
      },
      {
        id: 'overfit',
        title: 'Choose the model depth',
        detail: 'Train a very deep tree and note the gap between training and validation accuracy. Then find a depth with a gap under 5 points and validation accuracy of at least 83%.',
        hints: ['train --model tree --max-depth 20 shows overfitting. Depth 1 or 2 shows underfitting.', 'Try depths between 4 and 7. Pick on validation accuracy, not on the test set.'],
      },
      {
        id: 'drift',
        title: 'Monitor and retrain',
        detail: 'Deploy means putting the model to work. Drift means the new customers differ from the ones it learned from. Check week 8 for a change in plan types and accuracy, retrain on recent data and check again.',
        hints: ['deploy, then monitor --week 8.', 'A new plan type appeared after launch. retrain --include-recent, then monitor --week 8 again.'],
      },
    ],
  },
  ...dsaLabs,
  quantumLab,
  checkoutLab,
  ...skillLabs,
];

/** Keep both versions of the directory in the same order without reordering search results. */
export const LABS_BY_LEVEL = LEVELS.flatMap(level => LABS.filter(lab => lab.level === level));

/** Labs that are designed but not built yet. Shown as planned, never as pages. */
export const PLANNED_LABS: readonly PlannedLab[] = [];

export const findLab = (id: string | undefined) => LABS.find((l) => l.id === id);
export const labPath = (id: string) => `/labs/${id}`;
