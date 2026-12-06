from merge import merge, q

merge('load-balancing', {
 'objectives': [
  'Explain why a load balancer is placed in front of several identical servers.',
  'Compare round robin and least connections and predict which handles slow requests better.',
  'Describe how health checks remove a failed server and add it back.',
  'Read a basic NGINX upstream configuration and spot a missing health check or timeout.',
 ],
 'problem': {'paragraphs': [
  'An online shop runs on one server. During a sale, traffic triples, response times climb from 200 ms to several seconds, and finally the server stops responding. Every customer is affected, and the only fix is to wait or buy a bigger machine.',
  'A load balancer lets the shop run the same application on several smaller servers and add more when traffic grows. It also means one crashed server no longer takes the whole shop offline.',
 ]},
 'config': {'intro': 'Two common ways to configure load balancing: a reverse proxy such as NGINX in front of your own servers, and a Kubernetes Service in front of pods.', 'examples': [
  {'title': 'NGINX upstream with least connections and passive health checks', 'language': 'nginx', 'code': 'upstream shop_backend {\n    least_conn;\n    server 10.0.1.11:8080 max_fails=3 fail_timeout=30s;\n    server 10.0.1.12:8080 max_fails=3 fail_timeout=30s;\n    server 10.0.1.13:8080 max_fails=3 fail_timeout=30s;\n}\n\nserver {\n    listen 80;\n    location / {\n        proxy_pass http://shop_backend;\n        proxy_connect_timeout 2s;\n        proxy_read_timeout 10s;\n    }\n}', 'explanation': 'least_conn sends each request to the server with the fewest active connections. Open-source NGINX uses passive health checks: after max_fails failed attempts within fail_timeout, a server is skipped for fail_timeout. Active health checks (polling a /health URL) are a feature of NGINX Plus and of most cloud load balancers.'},
  {'title': 'Kubernetes Service spreading traffic across pods', 'language': 'yaml', 'code': 'apiVersion: v1\nkind: Service\nmetadata:\n  name: shop\nspec:\n  selector:\n    app: shop\n  ports:\n    - port: 80\n      targetPort: 8080', 'explanation': 'The Service gives pods with the label app=shop one stable virtual IP. kube-proxy spreads connections across the ready pods; a pod that fails its readiness probe is removed from the Service endpoints, which plays the role of a health check.'},
 ]},
 'mistakes': [
  {'mistake': 'Running two load-balanced servers where each keeps user sessions in its own memory.', 'fix': 'Store sessions in a shared store (Redis, a database) or use signed tokens, so any server can handle any request. Sticky sessions hide the problem but break when a server fails.'},
  {'mistake': 'Pointing the health check at the home page, which needs the database and takes seconds.', 'fix': 'Use a lightweight /health endpoint for liveness and a separate readiness check that verifies essential dependencies, with short timeouts.'},
  {'mistake': 'Assuming round robin balances load evenly when requests vary a lot in duration.', 'fix': 'Use least connections (or least response time) when request durations vary, and measure per-server load, not only request counts.'},
  {'mistake': 'Making the load balancer itself a single point of failure.', 'fix': 'Use a managed load balancer that runs across availability zones, or run two instances with failover.'},
 ],
 'troubleshooting': [
  {'symptom': 'Some users get errors, others do not; refreshing sometimes helps.', 'cause': 'One unhealthy server is still in rotation (health check too lenient or disabled).', 'check': 'Compare error rates per backend in the load balancer metrics or logs; call each server directly.', 'fix': 'Fix or remove the server; tighten health check thresholds and timeouts.'},
  {'symptom': 'HTTP 502 or 504 from the load balancer.', 'cause': '502: the backend closed the connection or returned an invalid response. 504: the backend did not answer before the proxy timeout.', 'check': 'Read the load balancer error log for the backend address and timing; check backend logs for crashes or slow queries.', 'fix': 'Fix the backend crash or slowness; align proxy timeouts with realistic response times.'},
  {'symptom': 'One server is at 100% CPU while others are idle.', 'cause': 'Sticky sessions, long-lived connections (WebSockets, HTTP keep-alive) or round robin with uneven request costs.', 'check': 'Look at active connections per backend and session affinity settings.', 'fix': 'Switch to least connections, reduce affinity, or rebalance long-lived connections periodically.'},
 ],
 'workplace': {'paragraphs': [
  'DevOps and cloud engineers configure load balancers (NGINX, HAProxy, AWS ALB, Azure Application Gateway, Google Cloud Load Balancing) and their health checks, and read their metrics during incidents: request count, latency per backend, 5xx errors and healthy host count.',
  'QA and performance engineers test behind a load balancer: load tests must send traffic through it, and failover tests deliberately stop one server to confirm users see no errors.',
 ]},
 'quiz': [
  q('lb-why', 'What is the main reason to put a load balancer in front of several identical servers?', ['To make each request faster on a single server', 'To spread traffic and keep the service available if one server fails', 'To encrypt the database', 'To reduce the size of the application code'], 1, 'A load balancer spreads requests across servers so you can scale horizontally, and it stops sending traffic to failed servers so one failure does not take the service down.'),
  q('lb-slow', 'Some requests take 10 seconds and others 50 ms. Which algorithm usually keeps servers more evenly busy?', ['Round robin', 'Least connections', 'Random with a fixed seed', 'Always the first server'], 1, 'Round robin ignores how long requests take, so a server can pile up slow requests. Least connections sends new work to the server with the fewest requests in progress.'),
  q('lb-health', 'What does a load balancer do when a server fails several health checks in a row?', ['Restarts the server', 'Stops sending it new traffic until it passes checks again', 'Deletes the server', 'Sends it more traffic to test it'], 1, 'Health checks only decide routing: failing servers are taken out of rotation and added back after passing again. Restarting is the job of another system, such as an orchestrator.'),
  q('lb-502', 'Users see HTTP 504 from the load balancer. What does that usually mean?', ['The user typed a wrong URL', 'The backend did not respond before the proxy timeout', 'The TLS certificate expired', 'The request was blocked by a firewall rule on the client'], 1, '504 Gateway Timeout means the proxy waited for the backend and gave up. Look for slow backends or timeouts that are too short.'),
  q('lb-session', 'Why can storing login sessions in each server\'s memory cause problems behind a load balancer?', ['Memory is too slow', 'The next request may go to a server that does not know the session', 'Load balancers delete cookies', 'Sessions cannot be encrypted in memory'], 1, 'Requests from one user can reach different servers. If only one server holds the session, the user appears logged out elsewhere. Use a shared session store or stateless tokens.'),
 ],
 'assignment': {'task': 'Design load balancing for a small web application that must survive one server failure.', 'steps': [
  'Draw users, a load balancer, three application servers and one database.',
  'Choose an algorithm and explain why it fits your traffic.',
  'Define a health check: URL, interval, timeout and failure threshold.',
  'Write down what users experience during the first 30 seconds after one server crashes.',
 ], 'doneWhen': ['Your design has no single application server whose failure stops the service.', 'You can explain how long it takes to stop sending traffic to a failed server, using your health check numbers.']},
 'summary': [
  'A load balancer gives users one address and spreads their requests across identical servers.',
  'Round robin is simple; least connections copes better with uneven request durations.',
  'Health checks remove failed servers from rotation and add them back when they recover.',
  'Applications behind a load balancer should keep no user state in one server\'s memory.',
 ],
 'simplifications': [
  {'simplified': 'Requests are spread one second at a time with fixed durations.', 'reality': 'Traffic is bursty, connections are reused (keep-alive), and request costs vary continuously.'},
  {'simplified': 'Health checks run on a fixed simple schedule.', 'reality': 'Real load balancers combine active checks, passive failure detection, connection draining and slow-start for recovered servers.'},
 ],
 'references': [
  {'title': 'NGINX documentation: HTTP load balancing', 'url': 'https://docs.nginx.com/nginx/admin-guide/load-balancer/http-load-balancer/'},
  {'title': 'AWS Elastic Load Balancing: health checks for target groups', 'url': 'https://docs.aws.amazon.com/elasticloadbalancing/latest/application/target-group-health-checks.html'},
  {'title': 'Kubernetes documentation: Service', 'url': 'https://kubernetes.io/docs/concepts/services-networking/service/'},
 ],
})

merge('open-a-website', {
 'objectives': [
  'List the steps between typing a URL and seeing the page: DNS, TCP, TLS, HTTP and rendering.',
  'Explain how DNS resolution works and why answers are cached with a TTL.',
  'Use dig and curl to see each step and measure where time goes.',
  'Diagnose whether a failure is DNS, connection, TLS or the application.',
 ],
 'problem': {'paragraphs': [
  'A customer reports "the website is down". For some colleagues it works; for others it shows "This site can\'t be reached". Without knowing the steps a browser takes, every guess is equally likely: is it the server, the network, DNS, or the certificate?',
  'Engineers who understand the request path can narrow the failure to one step in minutes, because each step fails with a different error.',
 ]},
 'config': {'intro': 'These commands show each step of loading a page. They are safe to run on your own computer against public sites.', 'examples': [
  {'title': 'Resolve a name and follow the DNS delegation', 'language': 'bash', 'code': '# Ask your resolver for the A record\ndig www.example.com A +short\n\n# Follow the chain from the root servers to the authoritative servers\ndig www.example.com +trace', 'explanation': 'The first command returns the IP address your resolver gives you. +trace starts at the root servers and shows each referral: root, then .com, then the domain\'s authoritative name servers.'},
  {'title': 'Time each phase of an HTTPS request', 'language': 'bash', 'code': "curl -s -o /dev/null -w 'dns=%{time_namelookup}s connect=%{time_connect}s tls=%{time_appconnect}s first_byte=%{time_starttransfer}s total=%{time_total}s\\n' https://www.example.com/", 'explanation': 'curl prints cumulative times: DNS lookup, TCP connected, TLS finished, first byte received and total. The gaps between them show how long each phase took.'},
  {'title': 'See the HTTP request and response headers', 'language': 'bash', 'code': 'curl -v https://www.example.com/ -o /dev/null', 'explanation': 'Verbose mode shows the TLS handshake summary, the certificate subject, the request line (GET / HTTP/2) and the response status and headers.'},
 ]},
 'mistakes': [
  {'mistake': 'Changing a DNS record and expecting everyone to see it immediately.', 'fix': 'Resolvers cache answers for the TTL. Lower the TTL well before a planned change, then raise it again afterwards.'},
  {'mistake': 'Treating "site can\'t be reached" and "500 Internal Server Error" as the same problem.', 'fix': 'A browser connection error means DNS, network or TLS failed; an HTTP status means the server answered. They need different teams and tools.'},
  {'mistake': 'Testing only from inside the office network.', 'fix': 'Internal DNS, proxies and firewalls differ from the public internet. Test from outside too (mobile data, a public resolver).'},
 ],
 'troubleshooting': [
  {'symptom': 'Browser: DNS_PROBE_FINISHED_NXDOMAIN or "server IP address could not be found".', 'cause': 'The name does not exist or the record is missing, or the resolver is failing.', 'check': 'dig name; compare with dig @1.1.1.1 name and dig name +trace.', 'fix': 'Create or correct the DNS record at the authoritative provider; wait for caches to expire.'},
  {'symptom': 'Browser: connection timed out or refused.', 'cause': 'Server down, wrong IP, firewall or security group blocking the port.', 'check': 'curl -v to the IP and port; check the server is listening and security rules allow 443.', 'fix': 'Start the service, open the port to the right sources, or fix the DNS record pointing to the wrong IP.'},
  {'symptom': 'Browser: NET::ERR_CERT_DATE_INVALID or certificate name mismatch.', 'cause': 'Expired certificate or a certificate that does not list this host name.', 'check': 'curl -v or openssl s_client -connect host:443 -servername host to read the certificate dates and names.', 'fix': 'Renew the certificate (automate renewal), or issue one that covers the host name.'},
 ],
 'workplace': {'paragraphs': [
  'Support, QA and DevOps engineers use this path every day to triage "the site is down" reports: a quick dig and curl tell them which team to involve.',
  'Performance work starts here too: DNS, connection and TLS setup can be a large part of first-load time on mobile networks, which is why teams use CDNs, connection reuse and HTTP/2 or HTTP/3.',
 ]},
 'quiz': [
  q('web-dns', 'What does DNS do when you open a website?', ['Encrypts the page', 'Turns the host name into an IP address', 'Stores the website files', 'Renders the HTML'], 1, 'DNS maps names such as www.example.com to IP addresses. Encryption is TLS, files come from the web server, and rendering is the browser\'s job.'),
  q('web-ttl', 'You changed a DNS record an hour ago, but some users still reach the old server. Why?', ['DNS changes need a server restart', 'Resolvers cached the old answer and keep it until its TTL expires', 'Browsers never use DNS', 'The new record must be approved by the root servers'], 1, 'Every DNS answer has a TTL. Resolvers and devices may keep the old answer until it expires, so lower TTLs before planned changes.'),
  q('web-order', 'For an HTTPS page, which order is correct?', ['TLS handshake, DNS lookup, TCP connect, HTTP request', 'DNS lookup, TCP connect, TLS handshake, HTTP request', 'HTTP request, DNS lookup, TLS handshake, TCP connect', 'TCP connect, HTTP request, DNS lookup, TLS handshake'], 1, 'The browser needs the IP (DNS), then a connection (TCP), then encryption (TLS), and only then sends the HTTP request inside the encrypted connection.'),
  q('web-cert', 'A browser shows a certificate error for an otherwise working site. What failed?', ['The DNS lookup', 'The TLS handshake: the certificate is expired, untrusted or for another name', 'The database', 'The TCP handshake'], 1, 'Certificate errors happen during TLS, after DNS and TCP succeeded. The server answered, but the browser could not verify its identity.'),
  q('web-tools', 'Which tools help you find which step is failing? (Select all that apply.)', ['dig', 'curl -v', 'A spreadsheet', 'openssl s_client'], [0, 1, 3], 'dig checks DNS, curl -v shows connection, TLS and HTTP, and openssl s_client inspects the certificate. A spreadsheet does not talk to the network.'),
 ],
 'assignment': {'task': 'Measure and explain how a real website loads, using only your own computer.', 'steps': [
  'Run dig +trace for a site you use daily and list the name servers that answered at each level.',
  'Run the curl timing command three times and note DNS, connect, TLS and first-byte times.',
  'Run it again immediately and explain why the DNS time changed (or did not).',
  'Write two sentences on which phase you would optimise first and why.',
 ], 'doneWhen': ['You can point to each phase in your timing output.', 'You can explain the role of caching in the second run.']},
 'summary': [
  'The browser resolves the name with DNS, connects with TCP, secures the connection with TLS, then sends HTTP requests.',
  'DNS answers are cached for their TTL at several levels.',
  'Each phase fails with a different error, which tells you where to look.',
  'dig, curl -v and openssl s_client let you inspect each phase yourself.',
 ],
 'simplifications': [
  {'simplified': 'One TCP connection and a TLS 1.3 or 1.2 handshake with fixed costs.', 'reality': 'Browsers reuse connections, may use HTTP/3 over QUIC (UDP), resume TLS sessions and open several connections in parallel.'},
  {'simplified': 'DNS has a single resolver and one record.', 'reality': 'Real lookups may involve CNAME chains, IPv6 (AAAA) records, DNSSEC and resolvers with different caches.'},
 ],
 'references': [
  {'title': 'MDN: How the web works', 'url': 'https://developer.mozilla.org/en-US/docs/Learn_web_development/Getting_started/Web_standards/How_the_web_works'},
  {'title': 'Cloudflare Learning Center: What is DNS?', 'url': 'https://www.cloudflare.com/learning/dns/what-is-dns/'},
  {'title': 'RFC 8446: The Transport Layer Security (TLS) Protocol Version 1.3', 'url': 'https://www.rfc-editor.org/rfc/rfc8446'},
  {'title': 'curl documentation: --write-out', 'url': 'https://curl.se/docs/manpage.html#-w'},
 ],
})

merge('docker-image-vs-container', {
 'objectives': [
  'Explain the difference between an image and a container.',
  'Describe image layers and how Docker reuses cached layers during a build.',
  'Know which container data survives a restart and which is lost on removal, and when to use a volume.',
  'Write a small Dockerfile ordered for good layer caching.',
 ],
 'problem': {'paragraphs': [
  'A developer\'s application works on their laptop but fails on the test server: a different Python version, a missing system library, an environment variable nobody wrote down. "It works on my machine" costs teams days.',
  'Containers package the application with its runtime and libraries into an image, so the same image runs the same way on a laptop, a CI runner and production.',
 ]},
 'config': {'intro': 'A Dockerfile describes how to build an image. Order matters: Docker reuses cached layers until the first instruction whose inputs changed.', 'examples': [
  {'title': 'A Dockerfile ordered for caching', 'language': 'dockerfile', 'code': 'FROM python:3.12-slim\nWORKDIR /app\n\n# Dependencies change rarely: copy and install them first\nCOPY requirements.txt .\nRUN pip install --no-cache-dir -r requirements.txt\n\n# Application code changes often: copy it last\nCOPY . .\n\nUSER 1000\nEXPOSE 8000\nCMD ["python", "-m", "app"]', 'explanation': 'Changing application code only invalidates the final COPY layer, so dependencies are not reinstalled on every build. Running as a non-root user (USER) reduces the impact of a compromise.'},
  {'title': 'Images, containers and volumes on the command line', 'language': 'bash', 'code': 'docker build -t shop:1.0 .\ndocker run -d --name shop1 -p 8000:8000 shop:1.0\ndocker run -d --name shop2 -p 8001:8000 shop:1.0   # second container, same image\n\n# Keep data outside the container\'s writable layer\ndocker volume create shop-data\ndocker run -d --name shop3 -v shop-data:/app/data shop:1.0\n\ndocker ps            # running containers\ndocker image ls      # images on this machine\ndocker rm -f shop1   # removes the container and its writable layer', 'explanation': 'One image can start many containers. Removing a container deletes its writable layer; data in the named volume shop-data survives and can be attached to a new container.'},
 ]},
 'mistakes': [
  {'mistake': 'Writing important data (uploads, a SQLite database) inside the container file system.', 'fix': 'Use a volume or an external database. The writable layer is deleted when the container is removed, for example during a redeploy.'},
  {'mistake': 'Copying the whole project before installing dependencies.', 'fix': 'Copy dependency manifests first and install, then copy the rest, so code changes do not bust the dependency layer cache.'},
  {'mistake': 'Using the latest tag in production.', 'fix': 'Use explicit version tags or image digests so every environment runs exactly the image you tested.'},
  {'mistake': 'Putting secrets in the Dockerfile or image.', 'fix': 'Pass secrets at runtime (environment variables from a secret store, mounted files, build secrets). Anyone who can pull the image can read its layers.'},
 ],
 'troubleshooting': [
  {'symptom': 'Container exits immediately after docker run.', 'cause': 'The main process finished or crashed (wrong CMD, missing file, configuration error).', 'check': 'docker ps -a for the exit code; docker logs <container>.', 'fix': 'Fix the start command or configuration; the container lives only as long as its main process.'},
  {'symptom': 'Every build reinstalls all dependencies and takes minutes.', 'cause': 'Instruction order invalidates the cache early (COPY . . before installing dependencies).', 'check': 'Read the build output for "CACHED" steps and find the first step that re-runs.', 'fix': 'Reorder the Dockerfile and add a .dockerignore so irrelevant files do not change the build context.'},
  {'symptom': 'Data disappeared after redeploying.', 'cause': 'It was stored in the container\'s writable layer, which was removed with the old container.', 'check': 'docker inspect <container> and look at Mounts.', 'fix': 'Mount a volume for the data directory and restore from backup if possible.'},
 ],
 'workplace': {'paragraphs': [
  'Developers write Dockerfiles; DevOps engineers build images in CI, scan them for vulnerabilities, push them to a registry and deploy them to Kubernetes or a container service.',
  'Testers use containers to start realistic dependencies (databases, message brokers, mock services) for integration tests, often with Docker Compose or Testcontainers.',
 ]},
 'quiz': [
  q('dk-diff', 'Which statement is correct?', ['An image is a running process; a container is a file on disk', 'An image is a read-only template; a container is a running instance of it', 'Images and containers are the same thing', 'A container contains many images'], 1, 'An image is the packaged, read-only template. Running it creates a container: the image layers plus a writable layer and an isolated process.'),
  q('dk-many', 'Can several containers run from the same image at the same time?', ['No, one image allows one container', 'Yes; they share the image layers and each gets its own writable layer', 'Yes, but each makes a full copy of the image', 'Only on Kubernetes'], 1, 'Containers share read-only image layers on disk, which is why starting many containers from one image is cheap.'),
  q('dk-data', 'A container writes a file, then is removed with docker rm. What happens to the file?', ['It is saved into the image', 'It is deleted with the container\'s writable layer, unless it was in a volume', 'It moves to the registry', 'It is kept forever'], 1, 'The writable layer belongs to that container. Data that must survive belongs in a volume or external storage.'),
  q('dk-cache', 'Why copy requirements.txt and install dependencies before COPY . . ?', ['It makes the image smaller', 'Code changes then do not invalidate the cached dependency layer', 'Docker requires that order', 'It hides the source code'], 1, 'Docker reuses layers until an instruction\'s inputs change. Installing dependencies before copying code keeps that slow layer cached across code changes.'),
  q('dk-secrets', 'Where should database passwords go?', ['In the Dockerfile ENV instruction', 'In a runtime secret (secret store, mounted file or injected environment variable)', 'In the image name', 'In a comment in the Dockerfile'], 1, 'Image layers can be read by anyone who can pull the image. Provide secrets at runtime from a secret manager.'),
 ],
 'assignment': {'task': 'Containerise a small application of your choice (or a "hello world" web server) on your own machine.', 'steps': [
  'Write a Dockerfile with a pinned base image, dependency installation before the code copy and a non-root user.',
  'Build it twice, changing only application code in between, and note which steps were cached.',
  'Run two containers from the same image on different host ports.',
  'Add a named volume for a data directory, remove the container, start a new one and confirm the data is still there.',
 ], 'doneWhen': ['The second build reuses the dependency layer.', 'Data in the volume survives removing the container.']},
 'summary': [
  'An image is a read-only stack of layers built from a Dockerfile; a container is a running instance with its own writable layer.',
  'Many containers can share one image.',
  'The writable layer is deleted with the container; use volumes for data that must survive.',
  'Order Dockerfile instructions from least to most frequently changing to benefit from layer caching.',
 ],
 'simplifications': [
  {'simplified': 'Layers are shown as simple blocks with fixed sizes.', 'reality': 'Layers are content-addressed file-system diffs managed by a storage driver such as overlay2; BuildKit adds parallel builds, cache mounts and secrets.'},
  {'simplified': 'Restart policies restart a crashed container instantly.', 'reality': 'Docker applies an increasing delay between restarts, and orchestrators such as Kubernetes have their own back-off (CrashLoopBackOff).'},
 ],
 'references': [
  {'title': 'Docker docs: What is an image?', 'url': 'https://docs.docker.com/get-started/docker-concepts/the-basics/what-is-an-image/'},
  {'title': 'Docker docs: Understanding the image layers', 'url': 'https://docs.docker.com/get-started/docker-concepts/building-images/understanding-image-layers/'},
  {'title': 'Docker docs: Volumes', 'url': 'https://docs.docker.com/engine/storage/volumes/'},
  {'title': 'Docker docs: Building best practices', 'url': 'https://docs.docker.com/build/building/best-practices/'},
 ],
})

merge('kubernetes-node-failure', {
 'objectives': [
  'Describe how a Deployment, ReplicaSet and scheduler keep the desired number of pods running.',
  'Explain the timeline after a node stops responding: NotReady, toleration period, eviction and rescheduling.',
  'Use topology spread constraints or anti-affinity to limit the impact of one node failure.',
  'Investigate a node failure with kubectl.',
 ],
 'problem': {'paragraphs': [
  'A cloud provider retires a virtual machine with little warning, or a node runs out of memory and freezes. If your application ran three replicas, all on that node, the service is down until someone notices.',
  'Kubernetes is designed to heal this automatically: it notices the node is gone and recreates pods elsewhere. But the healing takes minutes by default and only works if replicas are spread out and there is spare capacity.',
 ]},
 'config': {'intro': 'Configuration that decides how well a Deployment survives a node failure.', 'examples': [
  {'title': 'A Deployment spread across nodes', 'language': 'yaml', 'code': 'apiVersion: apps/v1\nkind: Deployment\nmetadata:\n  name: web\nspec:\n  replicas: 3\n  selector:\n    matchLabels:\n      app: web\n  template:\n    metadata:\n      labels:\n        app: web\n    spec:\n      topologySpreadConstraints:\n        - maxSkew: 1\n          topologyKey: kubernetes.io/hostname\n          whenUnsatisfiable: DoNotSchedule\n          labelSelector:\n            matchLabels:\n              app: web\n      containers:\n        - name: web\n          image: registry.example.com/web:1.4.2\n          resources:\n            requests:\n              cpu: 250m\n              memory: 256Mi', 'explanation': 'maxSkew: 1 across kubernetes.io/hostname keeps the number of web pods per node within one of each other, so one node failure removes at most about a third of three replicas. Resource requests let the scheduler know whether replacements fit on the remaining nodes.'},
  {'title': 'Investigating a failed node', 'language': 'bash', 'code': 'kubectl get nodes\nkubectl describe node worker-2          # Conditions, taints, events\nkubectl get pods -o wide --field-selector spec.nodeName=worker-2\nkubectl get events --sort-by=.lastTimestamp | tail -20\n\n# Planned maintenance: move pods away first\nkubectl drain worker-2 --ignore-daemonsets --delete-emptydir-data\nkubectl uncordon worker-2', 'explanation': 'describe shows why a node is NotReady and the taints Kubernetes added (node.kubernetes.io/unreachable or not-ready). For planned work, drain evicts pods gracefully instead of waiting for a failure.'},
 ]},
 'mistakes': [
  {'mistake': 'Running replicas without any spread rule and assuming they land on different nodes.', 'fix': 'The scheduler prefers spreading but does not guarantee it. Add topology spread constraints or pod anti-affinity for important workloads.'},
  {'mistake': 'Running the cluster at 95% capacity.', 'fix': 'Keep headroom (or a cluster autoscaler) so evicted pods have somewhere to go; otherwise they stay Pending.'},
  {'mistake': 'Expecting instant recovery.', 'fix': 'Detection takes tens of seconds and default eviction waits 300 seconds. Readiness and Service endpoints react sooner; tune tolerationSeconds only when you understand the trade-off.'},
  {'mistake': 'Using a single replica for a service that must stay available.', 'fix': 'Run at least two replicas, spread them, and add a PodDisruptionBudget for planned maintenance.'},
 ],
 'troubleshooting': [
  {'symptom': 'kubectl get nodes shows a node NotReady.', 'cause': 'The kubelet stopped reporting: the machine is down, overloaded, out of disk, or its network is cut off.', 'check': 'kubectl describe node <name> (Conditions, events); cloud console or SSH to the machine; kubelet logs.', 'fix': 'Repair or replace the node; drain it if it flaps.'},
  {'symptom': 'Replacement pods stay Pending after a node failure.', 'cause': 'Not enough CPU/memory on the remaining nodes, or spread/affinity rules cannot be satisfied.', 'check': 'kubectl describe pod <pod> and read the FailedScheduling event.', 'fix': 'Add nodes (or enable autoscaling), lower requests if they are oversized, or relax whenUnsatisfiable to ScheduleAnyway.'},
  {'symptom': 'Pods show Terminating forever on a dead node.', 'cause': 'The control plane cannot confirm the kubelet stopped the containers.', 'check': 'kubectl get pods -o wide to see the node; check whether the node is permanently gone.', 'fix': 'Delete the Node object when the machine is confirmed gone; for StatefulSets follow the documented force-deletion guidance carefully.'},
 ],
 'workplace': {'paragraphs': [
  'Platform and DevOps engineers design for node failure: spread constraints, PodDisruptionBudgets, cluster autoscaling and multi-zone node pools. During incidents they read node conditions and scheduling events.',
  'SREs run game days that deliberately cordon, drain or stop nodes to prove the service stays up, and QA engineers include node failure in resilience test plans.',
 ]},
 'quiz': [
  q('k8s-who', 'Which component creates replacement pods when pods are lost?', ['The kubelet on the failed node', 'The ReplicaSet controller, driven by the Deployment\'s desired replica count', 'The container registry', 'The Service'], 1, 'The ReplicaSet controller compares desired and actual pods and creates new ones. The scheduler then picks nodes for them.'),
  q('k8s-time', 'By default, roughly how long do pods stay bound to an unreachable node before being evicted?', ['About 1 second', 'About 300 seconds (5 minutes) after the node is marked unreachable', 'One hour', 'They are never evicted'], 1, 'Pods get a default toleration of 300 seconds for node.kubernetes.io/unreachable and not-ready taints, so eviction starts about five minutes later.'),
  q('k8s-traffic', 'Before the pods are evicted, does the Service keep sending them traffic?', ['Yes, until eviction', 'No: pods on a NotReady node are marked not ready and removed from Service endpoints', 'Only half of the traffic', 'Services do not use readiness'], 1, 'When a node becomes NotReady, its pods\' Ready condition becomes false and they are removed from endpoints, so traffic goes to the remaining pods.'),
  q('k8s-spread', 'What does a topology spread constraint with topologyKey kubernetes.io/hostname and maxSkew 1 do?', ['Places all pods on one node', 'Keeps pod counts per node within one of each other', 'Limits CPU per pod', 'Restarts pods every hour'], 1, 'It spreads matching pods evenly across nodes, so a single node failure removes as few replicas as possible.'),
  q('k8s-pending', 'After a node failure, replacements stay Pending. What is the most likely cause?', ['The image was deleted', 'The remaining nodes do not have enough free resources to fit the pods', 'The Service is misconfigured', 'kubectl is out of date'], 1, 'Pending means the scheduler could not place the pod. After losing a node, capacity is the usual reason; FailedScheduling events confirm it.'),
 ],
 'assignment': {'task': 'Use the Kubernetes cluster lab on TechVisual (or a local kind/minikube cluster) to observe self-healing.', 'steps': [
  'Create a Deployment with 4 replicas and note which node each pod is on.',
  'Fail (or drain) one node and record what happens to its pods, step by step.',
  'Repeat with fewer nodes so replacements cannot fit, and read the scheduling events.',
  'Write a short note on how many nodes and how much headroom you would plan for this service.',
 ], 'doneWhen': ['You can describe the order: NotReady, removed from endpoints, evicted, recreated, scheduled.', 'You saw and explained a Pending pod caused by missing capacity.']},
 'summary': [
  'Deployments declare desired replicas; the ReplicaSet controller and scheduler keep reality matching.',
  'A node that stops reporting becomes NotReady; its pods stop receiving traffic, and after about five minutes they are evicted and recreated elsewhere.',
  'Spread replicas across nodes and keep spare capacity, or self-healing cannot help.',
  'kubectl describe and events explain node conditions and scheduling failures.',
 ],
 'simplifications': [
  {'simplified': 'Fixed timers in steps of seconds and one scheduler rule.', 'reality': 'Clusters tune node-monitor grace periods, eviction rate limits, taints and many scheduling plugins; behaviour also depends on the cloud provider.'},
  {'simplified': 'All workloads are Deployments.', 'reality': 'StatefulSets, DaemonSets and pods with local storage behave differently after a node failure.'},
 ],
 'references': [
  {'title': 'Kubernetes docs: Nodes (node status and heartbeats)', 'url': 'https://kubernetes.io/docs/concepts/architecture/nodes/'},
  {'title': 'Kubernetes docs: Taints and tolerations (taint-based evictions)', 'url': 'https://kubernetes.io/docs/concepts/scheduling-eviction/taint-and-toleration/'},
  {'title': 'Kubernetes docs: Pod topology spread constraints', 'url': 'https://kubernetes.io/docs/concepts/scheduling-eviction/topology-spread-constraints/'},
  {'title': 'Kubernetes docs: Safely drain a node', 'url': 'https://kubernetes.io/docs/tasks/administer-cluster/safely-drain-node/'},
 ],
})
