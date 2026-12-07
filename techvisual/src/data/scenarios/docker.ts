import type { Scenario } from '../../platform/scenario/scenario';

const P = 'dev@laptop:~/shop$';

export const DOCKER_SCENARIOS: Scenario[] = [
  {
    id: 'container-exits-immediately',
    title: 'Container exits immediately after docker run',
    summary: 'A teammate\'s new image for the invoice worker starts and stops within a second. docker ps shows nothing running. Find out why.',
    topic: 'docker', level: 'beginner', minutes: 8,
    tags: ['docker run', 'CMD', 'exit code', 'Dockerfile'],
    alert: ['Message from a teammate: "I built invoice-worker:dev and ran it, but it is not running. No error appears."'],
    prompt: P,
    evidence: [
      { cmd: ['docker ps -a', 'docker ps --all'], out: ['CONTAINER ID   IMAGE                 COMMAND                  STATUS                     NAMES', '3f2a9c1b7d4e   invoice-worker:dev    "python worker.py"       Exited (2) 4 seconds ago   eager_hopper'] },
      { cmd: ['docker logs eager_hopper', 'docker logs 3f2a9c1b7d4e'], key: true, out: ["python: can't open file '/app/worker.py': [Errno 2] No such file or directory"] },
      { cmd: ['cat Dockerfile'], key: true, out: ['FROM python:3.12-slim', 'WORKDIR /app', 'COPY requirements.txt .', 'RUN pip install --no-cache-dir -r requirements.txt', 'COPY src/ ./src/', 'CMD ["python", "worker.py"]'] },
      { cmd: ['ls src', 'ls src/'], out: ['__init__.py  worker.py  invoices.py'] },
      { cmd: ['docker run --rm invoice-worker:dev ls /app'], out: ['requirements.txt', 'src'] },
    ],
    rootCause: [
      { text: 'The Dockerfile copies the code into /app/src, but CMD runs worker.py from /app, so Python cannot find the file and exits.', correct: true, feedback: 'Correct. The log says /app/worker.py does not exist, and listing /app shows the file lives in /app/src.' },
      { text: 'The container needs the -it flags to stay running: without an interactive terminal attached, Docker stops the process at once.', feedback: '-it keeps an interactive shell attached; a worker process runs without it. This one exits because its start command fails.' },
      { text: 'Docker is out of disk space, so it cannot create the container\'s writable layer and stops it.', feedback: 'The container was created and Python ran; the error is about a missing file in the image.' },
      { text: 'A dependency failed to install during the build, so the worker crashes as soon as it starts.', feedback: 'The build finished, and the error is not an import error: Python cannot even open the script.' },
    ],
    fix: [
      { text: 'Change CMD to ["python", "src/worker.py"] (or copy the files to /app), rebuild and run again.', correct: true, feedback: 'Right. Make the start command match where the code is copied, then rebuild the image.' },
      { text: 'Add a restart policy such as --restart unless-stopped so Docker keeps the worker running.', feedback: 'It would restart forever with the same error.' },
      { text: 'Run the container with --privileged so the process can open files anywhere in the image.', feedback: 'Privileges have nothing to do with a missing file, and --privileged is a security risk.' },
      { text: 'Reinstall Docker and rebuild the image, since Docker stopped the container without an error, then check that it stays up.', feedback: 'Docker works correctly; the image contents and the command do not match.' },
    ],
    hints: ['A container lives only as long as its main process. Did it exit with an error?', 'docker logs shows the output of a stopped container too.', 'Compare where the Dockerfile copies the code with the path in CMD.'],
    explanation: ['COPY src/ ./src/ puts the code under /app/src, but CMD runs python worker.py in the working directory /app. Python exits with code 2 because the file does not exist there, and the container stops with it.'],
    prevention: ['Run the image locally in CI (for example with a "--help" or smoke command) before publishing it.', 'Keep CMD and COPY paths consistent, and prefer explicit paths in CMD.', 'Read docker logs and the exit code first when a container stops.'],
    lessons: ['docker-image-vs-container'],
  },
  {
    id: 'port-not-published',
    title: 'App works inside the container but not from the browser',
    summary: 'A local API container runs and logs "listening", but http://localhost:8080 in the browser fails. Find out what is missing between the browser and the app.',
    topic: 'docker', level: 'beginner', minutes: 8,
    tags: ['ports', '-p', 'bind address', 'localhost'],
    alert: ['"docker run shop-api:dev" shows "listening on 127.0.0.1:8080", but the browser says "This site can\'t be reached".'],
    prompt: P,
    evidence: [
      { cmd: ['docker ps'], key: true, out: ['CONTAINER ID   IMAGE          COMMAND           STATUS         PORTS      NAMES', '9b1e4c7a2f3d   shop-api:dev   "node server.js"  Up 3 minutes   8080/tcp   busy_lamport'] },
      { cmd: ['docker logs busy_lamport'], key: true, out: ['shop-api listening on 127.0.0.1:8080'] },
      { cmd: ['curl -s -m 3 http://localhost:8080/health'], out: ['curl: (7) Failed to connect to localhost port 8080 after 0 ms: Connection refused'] },
      { cmd: ['docker exec busy_lamport curl -s http://localhost:8080/health'], out: ['{"status":"ok"}'] },
      { cmd: ['grep -n listen server.js'], out: ["12: app.listen(8080, '127.0.0.1');"] },
    ],
    rootCause: [
      { text: 'No host port is published (no -p), and the app listens only on 127.0.0.1 inside the container, so nothing outside can reach it.', correct: true, feedback: 'Correct. docker ps shows 8080/tcp without a host mapping, and the app binds to the container\'s own loopback address.' },
      { text: 'The application crashed just after printing its startup message, so nothing inside the container is listening on 8080 any more.', feedback: 'The container is Up and answers requests from inside itself.' },
      { text: 'The browser cached an old error page for localhost:8080 and keeps showing it instead of trying again.', feedback: 'curl from the host also gets "connection refused", so the browser is not the issue.' },
      { text: 'The image is missing Node.js, so the server process cannot actually start and serve requests.', feedback: 'node server.js is running and logging, so Node is present.' },
    ],
    fix: [
      { text: 'Make the app listen on 0.0.0.0 and run the container with -p 8080:8080.', correct: true, feedback: 'Right. Publishing maps a host port to the container, and binding to 0.0.0.0 accepts traffic arriving on the container\'s network interface.' },
      { text: 'Add EXPOSE 8080 to the Dockerfile and change nothing else.', feedback: 'EXPOSE only documents the port; it does not publish it, and the app would still listen on loopback only.' },
      { text: 'Run the container with --network none so it is isolated, then retry.', feedback: 'That removes networking entirely.' },
      { text: 'Change the browser URL to https://localhost:8080 and accept the warning.', feedback: 'The app speaks plain HTTP and is not reachable at all from the host yet.' },
    ],
    hints: ['Look at the PORTS column of docker ps: is a host port mapped?', 'Inside the container the app works. What address does it listen on?', '127.0.0.1 inside a container is the container\'s own loopback, not your laptop.'],
    explanation: ['Two things block the connection. The container was started without -p, so no host port forwards to it. And the app binds to 127.0.0.1, the container\'s private loopback interface, so even forwarded traffic arriving on the container\'s network interface would be refused.'],
    prevention: ['Bind servers to 0.0.0.0 (all interfaces) inside containers, configurable by an environment variable.', 'Keep a docker compose file with the port mappings so everyone runs the app the same way.', 'Remember: EXPOSE documents, -p publishes.'],
    lessons: ['docker-image-vs-container', 'open-a-website'],
  },
];
