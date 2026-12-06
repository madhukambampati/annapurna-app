# TechVisual — Troubleshooting scenarios

> Generated from the site data by `npm run docs:catalogue`. Do not edit by hand: change the files in `src/data/scenarios/`.

32 incident scenarios. Each has an alert, evidence commands with fixed simulated output, a root-cause question, a fix question, three progressive hints, an explanation and prevention points. Every definition is checked by `scenarioProblems` in unit tests. Companies, hosts and numbers are fictional.

| Scenario | Topic | Level | Evidence commands |
|---|---|---|---|
| [Pods stuck in CrashLoopBackOff after a release](/troubleshooting/crashloopbackoff) | Kubernetes | intermediate | 6 |
| [Deployment stuck with ImagePullBackOff](/troubleshooting/imagepullbackoff) | Kubernetes | beginner | 5 |
| [Pods stay Pending after scaling up](/troubleshooting/pending-insufficient-cpu) | Kubernetes | intermediate | 5 |
| [Report service restarts every afternoon (OOMKilled)](/troubleshooting/oomkilled) | Kubernetes | intermediate | 5 |
| [Service returns connection refused after a relabel](/troubleshooting/service-no-endpoints) | Kubernetes | intermediate | 5 |
| [Pods Running but never Ready after a health endpoint change](/troubleshooting/readiness-probe-failing) | Kubernetes | intermediate | 5 |
| [Container exits immediately after docker run](/troubleshooting/container-exits-immediately) | Docker & containers | beginner | 5 |
| [App works inside the container but not from the browser](/troubleshooting/port-not-published) | Docker & containers | beginner | 5 |
| [Writes fail with "No space left on device"](/troubleshooting/disk-full) | Linux | beginner | 5 |
| [Nightly backup job fails with "Permission denied"](/troubleshooting/permission-denied-script) | Linux | beginner | 5 |
| [Server slow: one process uses all CPU](/troubleshooting/high-cpu-runaway-process) | Linux | intermediate | 5 |
| [New subdomain does not resolve](/troubleshooting/dns-nxdomain) | Networking | beginner | 5 |
| [Connection refused after moving an API to a new port](/troubleshooting/connection-refused-wrong-port) | Networking | beginner | 5 |
| [Mobile app cannot connect: certificate expired](/troubleshooting/tls-certificate-expired) | Networking | intermediate | 5 |
| [New service times out from other servers](/troubleshooting/firewall-blocked-port) | Networking | intermediate | 5 |
| [Load balancer returns 502 Bad Gateway for half the requests](/troubleshooting/bad-gateway-502) | Networking | intermediate | 5 |
| [Upload service gets AccessDenied from object storage](/troubleshooting/s3-access-denied) | Cloud computing | intermediate | 5 |
| [Terraform apply blocked by a state lock](/troubleshooting/terraform-state-lock) | Infrastructure as Code | intermediate | 5 |
| [Deploy job fails only on the main branch](/troubleshooting/pipeline-missing-secret) | CI/CD & DevOps | beginner | 5 |
| [A UI test fails one run in five](/troubleshooting/flaky-test-timing) | Software testing & QA | intermediate | 5 |
| [Commits "disappeared" after switching branches](/troubleshooting/git-detached-head) | Git & source control | beginner | 5 |
| [Order history page takes 9 seconds](/troubleshooting/slow-query-missing-index) | Databases | intermediate | 5 |
| [API times out: "too many clients" in the database](/troubleshooting/connection-pool-exhausted) | Databases | intermediate | 5 |
| [Random "deadlock detected" errors when transferring stock](/troubleshooting/database-deadlock) | Databases | advanced | 4 |
| [Order emails arrive hours late](/troubleshooting/kafka-consumer-lag) | Apache Kafka & streaming | intermediate | 5 |
| [Consumer group keeps rebalancing and makes no progress](/troubleshooting/kafka-rebalance-loop) | Apache Kafka & streaming | advanced | 4 |
| [API test suite fails with 401 halfway through](/troubleshooting/api-401-expired-token) | APIs & microservices | beginner | 4 |
| [New frontend cannot call the API: CORS error](/troubleshooting/cors-error) | APIs & microservices | intermediate | 4 |
| [Tests pass alone but fail when run in parallel](/troubleshooting/test-env-data-collision) | Software testing & QA | intermediate | 4 |
| [Support assistant quotes the old refund policy](/troubleshooting/rag-wrong-answers) | AI & Agentic AI | intermediate | 4 |
| [Agent keeps calling the same tool until the budget runs out](/troubleshooting/agent-infinite-loop) | AI & Agentic AI | advanced | 4 |
| [Generated JSON reports are randomly invalid](/troubleshooting/llm-truncated-output) | AI & Agentic AI | beginner | 4 |

## Root causes (spoilers)

- **Pods stuck in CrashLoopBackOff after a release:** Version 2.3.0 requires a DATABASE_URL setting that is not provided, so the process exits at startup.
- **Deployment stuck with ImagePullBackOff:** The Deployment references the tag 4.1.O (letter O) instead of 4.1.0, and that tag does not exist in the registry.
- **Pods stay Pending after scaling up:** Each pod requests 2 CPUs, far more than it uses (about 0.2), so no node has enough unrequested CPU to fit another pod.
- **Report service restarts every afternoon (OOMKilled):** Large reports now load every row into memory, exceed the 512 MiB limit, and the kernel kills the container (OOMKilled, exit 137).
- **Service returns connection refused after a relabel:** The Service still selects app=payments, but the pods now carry app.kubernetes.io/name=payments, so the Service has no endpoints.
- **Pods Running but never Ready after a health endpoint change:** The readiness probe still calls /healthz, which now returns 404 because the endpoint moved to /internal/ready.
- **Container exits immediately after docker run:** The Dockerfile copies the code into /app/src, but CMD runs worker.py from /app, so Python cannot find the file and exits.
- **App works inside the container but not from the browser:** The port is not published to the host (no -p), and the app also listens only on 127.0.0.1 inside the container, so nothing outside the container can reach it.
- **Writes fail with "No space left on device":** Debug logging left on for three weeks wrote a 35 GB debug.log that log rotation does not cover, filling the root disk.
- **Nightly backup job fails with "Permission denied":** The script is owned by priya, has no execute bit, and gives no permissions at all to other users such as backup.
- **Server slow: one process uses all CPU:** A one-off backfill job left in cron runs every morning and uses all four CPUs, starving the web server.
- **New subdomain does not resolve:** The record was created as "staus" (typo), so status.example.com does not exist in the zone.
- **Connection refused after moving an API to a new port:** The new code reads PORT, but the config still sets INVENTORY_PORT, so the API fell back to its default port 3000 while clients call 8080.
- **Mobile app cannot connect: certificate expired:** The api.example.com certificate expired at midnight because automatic renewal (certbot timer) was disabled during a migration and never re-enabled.
- **New service times out from other servers:** The instance's security group only allows SSH (22) inbound, so packets to port 9100 are silently dropped.
- **Load balancer returns 502 Bad Gateway for half the requests:** Version 5.2 on web-01 and web-02 crashes while handling page requests (a library version mismatch), so the load balancer gets closed connections and returns 502. The health check still passes because /health does not use that code.
- **Upload service gets AccessDenied from object storage:** The production role only allows s3:GetObject and s3:ListBucket; the new feature needs s3:PutObject, which was never added. The developer laptop used broader personal credentials.
- **Terraform apply blocked by a state lock:** Run #410 was cancelled and its runner killed during apply, so Terraform never released the lock; the stale lock blocks every later run.
- **Deploy job fails only on the main branch:** The deploy job was moved to the "production" environment, which has no REGISTRY_TOKEN secret, so the login step gets an empty password.
- **A UI test fails one run in five:** The test waits a fixed 2 seconds and reads the status once, but the order API sometimes takes longer, so the page still shows "Processing payment…".
- **Commits "disappeared" after switching branches:** The commits were made in "detached HEAD" state after checking out the tag v5.1, so no branch pointed to them; switching to main left them unreferenced (but still in the reflog).
- **Order history page takes 9 seconds:** There is no index on customer_id, so every request scans all 48 million rows to find one customer's orders.
- **API times out: "too many clients" in the database:** Each of the 12 pods opens a pool of up to 20 connections (240 total), more than the database's 200 maximum, so new connections are refused.
- **Random "deadlock detected" errors when transferring stock:** Two transfers in opposite directions lock the same two rows in opposite order (1 then 2, and 2 then 1), so each waits for the other.
- **Order emails arrive hours late:** A single consumer instance processes all three partitions and is CPU-bound at its limit, so it cannot keep up with six times the normal message rate.
- **Consumer group keeps rebalancing and makes no progress:** Each poll fetches up to 500 records, and processing them takes about 400 s (slow external API), longer than max.poll.interval.ms of 300 s. Kafka assumes the consumer is dead, rebalances, and the uncommitted batch is processed again.
- **API test suite fails with 401 halfway through:** The suite gets one access token at the start; it expires after 3600 seconds (1 hour), and tests running after that send an expired token.
- **New frontend cannot call the API: CORS error:** The API's CORS configuration only allows the old origin https://shop.example.com, so the browser blocks responses for pages on https://app.example.com.
- **Tests pass alone but fail when run in parallel:** All parallel tests log in as the same shared user, so they change the same server-side cart at the same time and see each other's items.
- **Support assistant quotes the old refund policy:** The vector index was last built on 2026-10-01, before the policy changed, so retrieval returns the old document and the model faithfully repeats it.
- **Agent keeps calling the same tool until the budget runs out:** The tool hides the real error: it returns only "error", so the agent never learns the room is taken (409 with free alternatives) and keeps retrying the same call; there is no limit on repeated identical calls.
- **Generated JSON reports are randomly invalid:** The output limit (max_tokens 1024) is too small for large batches: the model is stopped mid-answer (stop_reason max_tokens), leaving incomplete JSON.
