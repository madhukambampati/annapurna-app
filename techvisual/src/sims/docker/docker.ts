/**
 * Docker lab: a laptop with Docker and three images. The learner publishes a
 * port, fixes a container that exits on start, keeps database data in a
 * named volume and shrinks an image with a multi-stage build. Deterministic.
 */
import { fail, flagsOnlyError, has, note, ok, unknownCommand } from '../shared/kit';
import { withCommandHelp } from '../shared/commandHelp';
import type { LabSim, LabStep } from '../shared/labSim';

export interface Image {
  repo: string;
  tag: string;
  id: string;
  sizeMb: number;
}

export interface Container {
  name: string;
  id: string;
  image: string;
  status: 'running' | 'exited';
  exitCode: number;
  port: { host: number; container: number } | null;
  env: Record<string, string>;
  volume: string | null;
  /** Orders written to the container's own writable layer (lost on rm). */
  layerOrders: number;
}

export interface DockerWorld {
  images: Image[];
  containers: Container[];
  volumes: Record<string, number>;
  seq: number;
  events: string[];
}

const DB_PATH = '/var/lib/postgresql/data';
export const DB_URL_HINT = 'postgres://shop:shop@db:5432/shop';

export const initialDocker = (): DockerWorld => ({
  images: [
    { repo: 'shop-web', tag: '1.0', id: '3f1a9c2b7d10', sizeMb: 1180 },
    { repo: 'shop-api', tag: '2.1', id: '8be04d51a2c3', sizeMb: 212 },
    { repo: 'postgres', tag: '16', id: 'c41f0e9d8a77', sizeMb: 432 },
  ],
  containers: [
    { name: 'api', id: '5d2e81c0aa41', image: 'shop-api:2.1', status: 'exited', exitCode: 1, port: null, env: {}, volume: null, layerOrders: 0 },
  ],
  volumes: {},
  seq: 0,
  events: [],
});

const hex = (n: number) => ((n * 2654435761) >>> 0).toString(16).padStart(8, '0') + 'c0de';
const imageRef = (i: Image) => `${i.repo}:${i.tag}`;
const findImage = (w: DockerWorld, ref: string) => w.images.find((i) => imageRef(i) === ref || (i.repo === ref && i.tag === 'latest'));
const fmtSize = (mb: number) => (mb >= 1000 ? `${(mb / 1000).toFixed(2)}GB` : `${mb}MB`);

export const ordersIn = (w: DockerWorld, c: Container) => (c.volume ? w.volumes[c.volume] ?? 0 : c.layerOrders);

function ps(w: DockerWorld, all: boolean): string[] {
  const rows = w.containers.filter((c) => all || c.status === 'running');
  return [
    'CONTAINER ID   IMAGE           STATUS                       PORTS                  NAMES',
    ...rows.map((c) => {
      const status = c.status === 'running' ? 'Up 2 minutes' : `Exited (${c.exitCode}) 1 minute ago`;
      const ports = c.port && c.status === 'running' ? `0.0.0.0:${c.port.host}->${c.port.container}/tcp` : c.image.startsWith('shop-web') || c.image.startsWith('nginx') ? '80/tcp' : '';
      return `${c.id.slice(0, 12)}   ${c.image.padEnd(15)} ${status.padEnd(28)} ${ports.padEnd(22)} ${c.name}`;
    }),
  ];
}

const validName = (value: string) => !Object.hasOwn(Object.prototype, value) && /^[A-Za-z0-9][A-Za-z0-9._-]*$/.test(value);

interface RunOpts {
  detach: boolean;
  name?: string;
  port?: { host: number; container: number };
  env: Record<string, string>;
  volume?: { name: string; path: string };
  image?: string;
  error?: string;
}

function parseRun(argv: string[]): RunOpts {
  const o: RunOpts = { detach: false, env: {} };
  for (let i = 2; i < argv.length; i++) {
    const a = argv[i]!;
    const next = () => argv[++i];
    if (a === '-d' || a === '--detach') o.detach = true;
    else if (a === '--rm') o.error = 'Omit --rm to keep the container after it stops. This simulation lets you restart it.';
    else if (a === '--name' || a.startsWith('--name=')) {
      const name = a === '--name' ? next() : a.slice(7);
      if (o.name || !name || !validName(name)) o.error = 'docker run: give one valid container name after --name.';
      else o.name = name;
    } else if (a === '-p' || a === '--publish') {
      const m = /^(\d+):(\d+)$/.exec(next() ?? '');
      if (o.port || !m || m.slice(1).some(n => Number(n) < 1 || Number(n) > 65535)) o.error = 'docker: invalid publish format. Use -p <host-port>:<container-port>, e.g. -p 8080:80';
      else o.port = { host: Number(m[1]), container: Number(m[2]) };
    } else if (a === '-e' || a === '--env') {
      const kv = next() ?? '';
      const eq = kv.indexOf('=');
      if (eq < 1 || !/^[A-Za-z_][A-Za-z0-9_]*$/.test(kv.slice(0, eq)) || Object.hasOwn(Object.prototype, kv.slice(0, eq))) o.error = 'docker: -e needs NAME=value';
      else o.env[kv.slice(0, eq)] = kv.slice(eq + 1);
    } else if (a === '-v' || a === '--volume') {
      const v = next() ?? '';
      const [name, path] = v.split(':');
      if (o.volume || !name || !validName(name) || !path?.startsWith('/') || v.split(':').length !== 2) o.error = 'docker: -v needs <volume-name>:<path-in-container>';
      else o.volume = { name, path };
    } else if (a.startsWith('-')) o.error = `docker run: flag ${a} is not supported in this lab (supported: -d, --name, -p, -e, -v)`;
    else {
      if (i !== argv.length - 1) o.error = 'docker run: put all options before the image. This lab supports no trailing command.';
      o.image = a;
      break;
    }
  }
  return o;
}

function run(w: DockerWorld, argv: string[]): LabStep<DockerWorld> {
  const o = parseRun(argv);
  if (o.error) return fail(w, [o.error]);
  if (!o.image) return fail(w, ['usage: docker run -d --name <name> [-p 8080:80] [-e NAME=value] [-v volume:/path] <image:tag>']);
  if (!o.detach) return fail(w, ['Without -d, Docker runs in the foreground and keeps your terminal attached. This lab simulates background runs only. Add -d or --detach before the image name and try again.']);
  if (w.containers.length >= 128) return fail(w, ['Lab limit reached. Remove a container before running another.']);
  const img = findImage(w, o.image);
  if (!img) return fail(w, [`Unable to find image '${o.image}' locally`, `docker: Error response from daemon: pull access denied for ${o.image.split(':')[0]} (this lab has no registry; see docker images).`]);
  const name = o.name ?? `${img.repo.replace('shop-', '')}-${w.seq + 1}`;
  if (w.containers.some((c) => c.name === name)) {
    return fail(note(w, 'name-conflict'), [`docker: Error response from daemon: Conflict. The container name "/${name}" is already in use by container "${w.containers.find((c) => c.name === name)!.id}". You have to remove (or rename) that container to be able to reuse that name.`]);
  }
  if (o.port && w.containers.some((c) => c.status === 'running' && c.port?.host === o.port!.host)) {
    return fail(w, [`docker: Error response from daemon: driver failed programming external connectivity: Bind for 0.0.0.0:${o.port.host} failed: port is already allocated.`]);
  }
  const ref = imageRef(img);
  let status: Container['status'] = 'running';
  let exitCode = 0;
  if (img.repo === 'shop-api' && !o.env.DATABASE_URL) {
    status = 'exited';
    exitCode = 1;
  }
  const volumes = { ...w.volumes };
  let volume: string | null = null;
  if (o.volume) {
    if (!Object.hasOwn(volumes, o.volume.name)) {
      if (Object.keys(volumes).length >= 128) return fail(w, ['Lab limit reached. Reuse an existing volume.']);
      volumes[o.volume.name] = 0;
    }
    if (o.volume.path === DB_PATH) volume = o.volume.name;
  }
  const c: Container = { name, id: hex(w.seq + 7), image: ref, status, exitCode, port: o.port ?? null, env: o.env, volume, layerOrders: 0 };
  let world: DockerWorld = { ...w, containers: [...w.containers, c], volumes, seq: w.seq + 1 };
  if (img.repo === 'shop-web' && o.port?.container === 80) world = note(world, 'web-published');
  if (img.repo === 'shop-api' && status === 'running') world = note(world, 'api-running');
  if (img.repo === 'postgres' && volume && o.volume?.path === DB_PATH) world = note(world, 'db-volume');
  if (img.repo === 'postgres' && o.volume && o.volume.path !== DB_PATH) world = note(world, 'db-wrong-path');
  if (img.repo === 'postgres' && !o.env.POSTGRES_PASSWORD) {
    world = { ...world, containers: world.containers.map((x) => (x.name === name ? { ...x, status: 'exited', exitCode: 1 } : x)) };
  }
  return ok(world, [c.id + '0'.repeat(52)].map((s) => s.slice(0, 64)));
}

function logs(w: DockerWorld, name: string | undefined): LabStep<DockerWorld> {
  const c = w.containers.find((x) => x.name === name || x.id.startsWith(name ?? '-'));
  if (!c) return fail(w, [`Error response from daemon: No such container: ${name ?? ''}`]);
  if (c.image.startsWith('shop-api')) {
    if (c.status === 'exited') return ok(note(w, 'api-logs'), ['> shop-api@2.1.0 start', '> node server.js', '', 'Error: DATABASE_URL is not set. Example: DATABASE_URL=' + DB_URL_HINT, '    at loadConfig (/app/config.js:14:11)']);
    return ok(w, ['> shop-api@2.1.0 start', 'connected to database', 'listening on :3000']);
  }
  if (c.image.startsWith('postgres')) {
    if (c.status === 'exited') return ok(w, ['Error: Database is uninitialized and superuser password is not specified.', '       You must specify POSTGRES_PASSWORD to a non-empty value for the superuser.']);
    return ok(w, ['PostgreSQL init process complete; ready for start up.', 'database system is ready to accept connections']);
  }
  return ok(w, ['/docker-entrypoint.sh: Configuration complete; ready for start up', '172.17.0.1 - - "GET / HTTP/1.1" 200 612']);
}

function rm(w: DockerWorld, argv: string[]): LabStep<DockerWorld> {
  const unknown = argv.slice(2).find(a => a.startsWith('-') && a !== '-f' && a !== '--force');
  if (unknown) return fail(w, [`docker rm: unknown flag ${unknown}. Use docker rm [-f] <container>.`]);
  const force = argv.includes('-f') || argv.includes('--force');
  const names = argv.slice(2).filter((a) => !a.startsWith('-'));
  if (!names.length) return fail(w, ['usage: docker rm [-f] <container>']);
  // Validate the entire request before changing the simulated workspace.
  // An exact container name takes priority over a short ID prefix.
  const targets = new Set<Container>();
  for (const n of names) {
    const named = w.containers.find(x => x.name === n);
    const byId = w.containers.filter(x => x.id.startsWith(n));
    if (!named && byId.length > 1) return fail(w, [`docker rm: more than one container ID starts with ${n}. Use a longer ID or a name.`]);
    const c = named ?? byId[0];
    if (!c) return fail(w, [`Error response from daemon: No such container: ${n}`]);
    if (targets.has(c)) return fail(w, [`docker rm: specify ${c.name} only once.`]);
    if (c.status === 'running' && !force) return fail(w, [`Error response from daemon: You cannot remove a running container ${c.id}. Stop the container before attempting removal or force remove`]);
    targets.add(c);
  }
  let world = { ...w, containers: w.containers.filter(c => !targets.has(c)) };
  for (const c of targets) {
    if (c.image.startsWith('postgres') && ordersIn(w, c) > 0) world = note(world, c.volume ? 'db-removed-with-volume' : 'db-lost-data');
  }
  return ok(world, [...targets].map(c => c.name));
}

function exec(w: DockerWorld, argv: string[]): LabStep<DockerWorld> {
  const name = argv[2];
  const c = w.containers.find((x) => x.name === name);
  if (!c) return fail(w, [`Error response from daemon: No such container: ${name ?? ''}`]);
  if (c.status !== 'running') return fail(w, [`Error response from daemon: container ${c.id} is not running`]);
  const rest = (argv[5] ?? '').trim().replace(/;$/, '');
  if (!c.image.startsWith('postgres') || argv[3] !== 'psql' || argv[4] !== '-c' || argv.length !== 6) return fail(w, ['In this lab, docker exec runs psql in the database container, e.g.:', `  docker exec ${c.image.startsWith('postgres') ? c.name : 'db'} psql -c "insert sample orders"`, `  docker exec ${c.image.startsWith('postgres') ? c.name : 'db'} psql -c "select count(*) from orders"`]);
  const set = (n: number): DockerWorld => (c.volume ? { ...w, volumes: { ...w.volumes, [c.volume]: n } } : { ...w, containers: w.containers.map((x) => (x === c ? { ...x, layerOrders: n } : x)) });
  if (/^insert\s+sample\s+orders$/i.test(rest)) return ok(note(set(ordersIn(w, c) + 3), 'inserted'), ['INSERT 0 3']);
  if (/^select\s+count\(\*\)\s+from\s+orders$/i.test(rest)) {
    const n = ordersIn(w, c);
    let world = w;
    if (n > 0 && c.volume && has(w, 'db-removed-with-volume')) world = note(world, 'data-survived');
    return ok(world, [' count ', '-------', `     ${n}`, '(1 row)']);
  }
  return fail(w, ['This lab understands psql -c "insert sample orders" and psql -c "select count(*) from orders".']);
}

const DOCKERFILES: Record<string, string[]> = {
  Dockerfile: ['FROM node:22', 'WORKDIR /app', 'COPY . .', 'RUN npm ci && npm run build', 'RUN npm install -g serve', 'EXPOSE 80', 'CMD ["serve", "-s", "dist", "-l", "80"]'],
  'Dockerfile.multistage': ['# Stage 1: build with the full toolchain', 'FROM node:22 AS build', 'WORKDIR /app', 'COPY package*.json ./', 'RUN npm ci', 'COPY . .', 'RUN npm run build', '', '# Stage 2: only the built files on a small web server', 'FROM nginx:1.27-alpine', 'COPY --from=build /app/dist /usr/share/nginx/html', 'EXPOSE 80'],
};

function build(w: DockerWorld, argv: string[]): LabStep<DockerWorld> {
  let tag: string | undefined;
  let file = 'Dockerfile';
  let ctx: string | undefined;
  for (let i = 2; i < argv.length; i++) {
    const a = argv[i]!;
    if (a === '-t' || a === '--tag') {
      if (tag) return fail(w, ['docker build: use one image tag in this lab.']);
      tag = argv[++i];
    } else if (a === '-f' || a === '--file') file = argv[++i] ?? '';
    else if (a.startsWith('-')) return fail(w, [`docker build: unknown flag ${a}. Use -t and -f.`]);
    else if (ctx) return fail(w, ['docker build: supply only one build context.']);
    else ctx = a;
  }
  if (!tag || !/^[a-z0-9][a-z0-9._/-]*(?::[\w][\w.-]*)?$/.test(tag) || ctx !== '.') return fail(w, ['usage: docker build -t <name:tag> [-f <Dockerfile>] .   (the final "." is the build context)']);
  if (!Object.hasOwn(DOCKERFILES, file)) return fail(w, [`unable to prepare context: unable to evaluate symlinks in Dockerfile path: lstat ${file}: no such file or directory`]);
  const [repo, t = 'latest'] = tag.split(':');
  const multi = file === 'Dockerfile.multistage';
  const sizeMb = multi ? 48 : 1180;
  const img: Image = { repo: repo!, tag: t, id: hex(w.seq + 31).slice(0, 12), sizeMb };
  const images = [...w.images.filter((i) => imageRef(i) !== imageRef(img)), img];
  if (images.length > 128) return fail(w, ['Lab limit reached. Reuse an existing image tag.']);
  const steps = DOCKERFILES[file]!.filter((l) => l && !l.startsWith('#'));
  let world: DockerWorld = { ...w, images, seq: w.seq + 1 };
  if (multi) world = note(world, 'built-multistage');
  return ok(world, [...steps.map((s, i) => ` => [${i + 1}/${steps.length}] ${s}`), ` => exporting to image ${tag} (${fmtSize(sizeMb)})`,
    ...(multi ? ['Compare both sizes with docker images. Keep a separate tag for the original image.'] : [])]);
}

const HELP = [
  'Supported commands (simulated):',
  '  docker ps [-a]                  running (or all) containers',
  '  docker images                   local images',
  '  docker run -d --name <n> [-p host:container] [-e NAME=value] [-v volume:/path] <image:tag>',
  '  docker logs <container>         a container\'s output',
  '  docker stop|start <container>,  docker rm [-f] <container>',
  '  docker exec <db> psql -c "insert sample orders" | "select count(*) from orders"',
  '  docker volume ls | create <name> | inspect <name>',
  '  docker build -t <name:tag> [-f <file>] .',
  '  cat Dockerfile | Dockerfile.multistage',
  '  curl localhost:<port>           call a published port',
];

function command(w: DockerWorld, argv: string[]): LabStep<DockerWorld> {
  const [cmd, sub] = argv;
  if (cmd === undefined) return ok(w, []);
  if (argv.includes('')) return fail(w, ['A command argument is empty. Type help to check the syntax.']);
  if (cmd === 'help') return flagsOnlyError(w, 'help', argv.slice(1)) ?? ok(w, HELP);
  if (cmd === 'cat') {
    const f = argv[1] ?? '';
    return argv.length === 2 && Object.hasOwn(DOCKERFILES, f) ? ok(note(w, `cat:${f}`), DOCKERFILES[f]!) : fail(w, [`cat: ${f}: this lab has Dockerfile and Dockerfile.multistage`]);
  }
  if (cmd === 'curl') {
    const targets = argv.slice(1).filter(a => !/^(-[sfSL]+|--silent|--fail|--show-error|--location)$/.test(a));
    const m = targets.length === 1 && /^(?:http:\/\/)?(?:localhost|127\.0\.0\.1):(\d+)\/?$/.exec(targets[0]!);
    if (!m) return fail(w, ['usage: curl localhost:<port>']);
    const port = Number(m[1]);
    const c = w.containers.find((x) => x.status === 'running' && x.port?.host === port);
    if (!c) return fail(note(w, 'curl-refused'), [`curl: (7) Failed to connect to localhost port ${port}: Connection refused`, ...(w.containers.some((x) => x.status === 'running' && x.image.startsWith('shop-web') && !x.port) ? ['(The web container is running, but no port is published to your machine. Look at the PORTS column of docker ps.)'] : [])]);
    if (c.image.startsWith('shop-web') && c.port?.container === 80) return ok(port === 8080 ? note(w, 'curl-web') : w, ['<!doctype html><html><head><title>Shop</title></head><body>Welcome to the shop</body></html>']);
    return fail(w, [`curl: (52) Empty reply from server (nothing listens on port ${c.port?.container} inside ${c.name})`]);
  }
  if (cmd !== 'docker') return fail(w, unknownCommand(cmd));
  switch (sub) {
    case 'ps': {
      const error = flagsOnlyError(w, 'docker ps', argv.slice(2), ['a', 'all']);
      if (error) return error;
      const all = argv.includes('-a') || argv.includes('--all');
      return ok(note(w, all ? 'ps-a' : 'ps'), ps(w, all));
    }
    case 'images':
    case 'image': {
      if (sub === 'image' && argv[2] !== 'ls') return fail(w, ['usage: docker image ls [-a]']);
      const error = sub === 'image'
        ? flagsOnlyError(w, 'docker image ls', argv.slice(3), ['a', 'all'])
        : flagsOnlyError(w, 'docker images', argv.slice(2), ['a', 'all']);
      if (error) return error;
      const listed = note(w, 'images');
      // Listing before the build cannot demonstrate the size comparison.
      const compared = has(w, 'built-multistage') && w.images.some(i => i.sizeMb === 48) && w.images.some(i => i.sizeMb === 1180);
      return ok(compared ? note(listed, 'compared-sizes') : listed, ['REPOSITORY   TAG      IMAGE ID       SIZE', ...w.images.map((i) => `${i.repo.padEnd(12)} ${i.tag.padEnd(8)} ${i.id}   ${fmtSize(i.sizeMb)}`)]);
    }
    case 'run':
      return run(w, argv);
    case 'logs':
      if (argv.length !== 3 || argv[2]!.startsWith('-')) return fail(w, ['usage: docker logs <container>']);
      return logs(w, argv[2]);
    case 'rm':
      return rm(w, argv);
    case 'stop':
    case 'start':
    case 'restart': {
      if (argv.length !== 3) return fail(w, [`usage: docker ${sub} <container>`]);
      const c = w.containers.find((x) => x.name === argv[2]);
      if (!c) return fail(w, [`Error response from daemon: No such container: ${argv[2] ?? ''}`]);
      if (sub === 'stop') return ok({ ...w, containers: w.containers.map((x) => (x === c ? { ...x, status: 'exited', exitCode: 0 } : x)) }, [c.name]);
      const broken = (c.image.startsWith('shop-api') && !c.env.DATABASE_URL);
      if (broken) return ok(note(w, 'restart-same-config'), [c.name, '(It exits again straight away: restarting keeps the same configuration. Check docker logs.)']);
      return ok({ ...w, containers: w.containers.map((x) => (x === c ? { ...x, status: 'running', exitCode: 0 } : x)) }, [c.name]);
    }
    case 'exec':
      return exec(w, argv);
    case 'volume': {
      const action = argv[2];
      if (action === 'ls' && argv.length === 3) return ok(w, ['DRIVER    VOLUME NAME', ...Object.keys(w.volumes).map((v) => `local     ${v}`)]);
      if (argv.length !== 4 || !argv[3] || !validName(argv[3])) return fail(w, ['usage: docker volume ls | create <name> | inspect <name>']);
      if (action === 'create' && !Object.hasOwn(w.volumes, argv[3]) && Object.keys(w.volumes).length >= 128) {
        return fail(w, ['Lab limit reached. Reuse an existing volume.']);
      }
      if (action === 'create') return ok({ ...w, volumes: { [argv[3]]: 0, ...w.volumes } }, [argv[3]]);
      if (action === 'inspect' && Object.hasOwn(w.volumes, argv[3])) return ok(w, ['[', `  { "Name": "${argv[3]}", "Driver": "local", "Mountpoint": "/var/lib/docker/volumes/${argv[3]}/_data" }`, ']']);
      return fail(w, ['usage: docker volume ls | create <name> | inspect <name>']);
    }
    case 'build':
      return build(w, argv);
    case 'inspect':
      return fail(w, ['docker inspect prints a lot of JSON; in this lab use docker ps -a, docker logs and docker volume inspect.']);
    default:
      return fail(w, [`docker: '${sub ?? ''}' is not supported in this simulation. Type help for the commands.`]);
  }
}

export const runDocker = withCommandHelp('docker', command);

export const DOCKER_SIM: LabSim<DockerWorld> = {
  initial: initialDocker,
  run: runDocker,
  prompt: () => 'dev@laptop:~/shop$',
  suggestions: () => ['docker ps -a', 'docker images', 'docker logs api', 'docker run -d --name web -p 8080:80 shop-web:1.0'],
  terminalLabel: 'Simulated Docker terminal',
  banner: ['Simulated Docker Engine on your laptop. Images: shop-web, shop-api, postgres. Type help for the commands.'],
  simplifications: [
    'This terminal models detached runs only. Real Docker attaches to the container by default. Use -d here so you can enter more commands.',
    'Containers start instantly and nothing runs for real: output is written by the simulation.',
    'There is no registry: only the three images on the laptop (and images you build) can run.',
    'Image sizes are fixed examples. Real sizes depend on the base image and what the build copies in.',
    'Containers cannot reach each other by name here; the api container only checks that DATABASE_URL is set.',
  ],
  checks: {
    explore: (w) => has(w, 'ps-a') && has(w, 'images'),
    port: (w) => has(w, 'curl-web'),
    'exit-code': (w) => has(w, 'api-logs') && has(w, 'api-running'),
    volume: (w) => has(w, 'data-survived'),
    size: (w) => has(w, 'compared-sizes'),
  },
};
