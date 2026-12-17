/**
 * Networking lab: a laptop, a load balancer and an API server, simulated.
 * The story: users say the shop API is unreachable. Two separate faults hide
 * behind one symptom: a stale /etc/hosts entry on the laptop and a firewall on
 * the API server that only allows port 80.
 */
import { parseArgs, unknownFlagLines } from '../../platform/terminal/terminal';
import type { LabSim, LabStep } from '../shared/labSim';

export type Host = 'laptop' | 'api-server';

export interface NetWorld {
  host: Host;
  /** The laptop's /etc/hosts still points api.shop.example.com at the old server. */
  hostsStale: boolean;
  /** The API server's firewall allows 443/tcp. */
  port443Open: boolean;
  /** Things the learner has done, for task checks. */
  events: string[];
}

const RESOLVER = '192.168.1.1';
const OLD_IP = '198.51.100.7';

interface DnsRecord {
  type: 'A' | 'CNAME' | 'MX';
  value: string;
  ttl: number;
}

/** Public DNS, as the resolver answers it. */
export const DNS: Record<string, DnsRecord[]> = {
  'shop.example.com': [
    { type: 'A', value: '203.0.113.10', ttl: 300 },
    { type: 'MX', value: '10 mail.shop.example.com.', ttl: 3600 },
  ],
  'www.shop.example.com': [{ type: 'CNAME', value: 'shop.example.com.', ttl: 3600 }],
  'api.shop.example.com': [{ type: 'A', value: '203.0.113.20', ttl: 300 }],
  'mail.shop.example.com': [{ type: 'A', value: '203.0.113.30', ttl: 3600 }],
};


export const initialWorld = (): NetWorld => ({ host: 'laptop', hostsStale: true, port443Open: false, events: [] });

const ok = (world: NetWorld, lines: string[]): LabStep<NetWorld> => ({ world, lines });
const fail = (world: NetWorld, lines: string[]): LabStep<NetWorld> => ({ world, lines, error: true });
const note = (w: NetWorld, e: string): NetWorld => (w.events.includes(e) ? w : { ...w, events: [...w.events, e] });

const strip = (name: string) => name.toLowerCase().replace(/\.$/, '');

/** Follow CNAMEs to an A record through public DNS. */
function dnsA(name: string): string | null {
  let n = strip(name);
  for (let i = 0; i < 5; i++) {
    const recs = DNS[n];
    if (!recs) return null;
    const a = recs.find((r) => r.type === 'A');
    if (a) return a.value;
    const c = recs.find((r) => r.type === 'CNAME');
    if (!c) return null;
    n = strip(c.value);
  }
  return null;
}

function hostsFile(w: NetWorld): string[] {
  if (w.host === 'api-server') return ['127.0.0.1   localhost', '127.0.1.1   api-server', '::1         localhost ip6-localhost'];
  return [
    '127.0.0.1   localhost',
    '::1         localhost',
    ...(w.hostsStale ? ['# added for the March migration test', `${OLD_IP}   api.shop.example.com`] : []),
  ];
}

/** What the operating system resolver returns: /etc/hosts first, then DNS. */
export function systemResolve(w: NetWorld, name: string): { ip: string | null; source: 'hosts' | 'dns' | 'local' } {
  const n = strip(name);
  if (n === 'localhost' || n === '127.0.0.1') return { ip: '127.0.0.1', source: 'local' };
  if (/^\d+\.\d+\.\d+\.\d+$/.test(n)) return { ip: n, source: 'local' };
  if (w.host === 'laptop' && w.hostsStale && n === 'api.shop.example.com') return { ip: OLD_IP, source: 'hosts' };
  return { ip: dnsA(n), source: 'dns' };
}

/** Can a TCP connection from the current host reach ip:port? */
function tcpOpen(w: NetWorld, ip: string, port: number): boolean {
  if (ip === '127.0.0.1') return w.host === 'api-server' ? [22, 80, 443, 8080].includes(port) : false;
  if (ip === '203.0.113.10') return port === 80 || port === 443;
  if (ip === '203.0.113.20') return port === 22 || port === 80 || (port === 443 && w.port443Open);
  return false; // the old server was switched off: packets are dropped, not refused
}

const SERVICE: Record<number, string> = { 22: 'ssh', 80: 'http', 443: 'https', 8080: 'http-alt' };

function dig(w: NetWorld, argv: string[]): LabStep<NetWorld> {
  const short = argv.includes('+short');
  const rest = argv.slice(1).filter((a) => !a.startsWith('+') && !a.startsWith('@'));
  const name = rest[0];
  if (!name) return fail(w, ['usage: dig <name> [A|CNAME|MX] [+short]']);
  const type = (rest[1] ?? 'A').toUpperCase();
  if (!['A', 'CNAME', 'MX'].includes(type)) return fail(w, [`this simulation supports A, CNAME and MX queries (got ${type})`]);
  const n = strip(name);
  const answers: string[] = [];
  const records = DNS[n];
  if (records) {
    const direct = records.filter((r) => r.type === type);
    const cname = records.find((r) => r.type === 'CNAME');
    if (direct.length) direct.forEach((r) => answers.push(`${n}.\t${r.ttl}\tIN\t${r.type}\t${r.value}`));
    else if (cname && type === 'A') {
      answers.push(`${n}.\t${cname.ttl}\tIN\tCNAME\t${cname.value}`);
      const target = strip(cname.value);
      DNS[target]?.filter((r) => r.type === 'A').forEach((r) => answers.push(`${target}.\t${r.ttl}\tIN\tA\t${r.value}`));
    }
  }
  const world = note(w, `dig:${n}`);
  if (short) return ok(world, answers.map((a) => a.split('\t').pop()!));
  const status = records ? 'NOERROR' : 'NXDOMAIN';
  return ok(world, [
    `; <<>> DiG 9.18.24 <<>> ${n}${type === 'A' ? '' : ` ${type}`}`,
    ';; global options: +cmd',
    `;; ->>HEADER<<- opcode: QUERY, status: ${status}, id: 4242`,
    `;; flags: qr rd ra; QUERY: 1, ANSWER: ${answers.length}, AUTHORITY: 0, ADDITIONAL: 1`,
    '',
    ';; QUESTION SECTION:',
    `;${n}.\t\tIN\t${type}`,
    ...(answers.length ? ['', ';; ANSWER SECTION:', ...answers] : []),
    '',
    ';; Query time: 18 msec',
    `;; SERVER: ${w.host === 'laptop' ? RESOLVER : '127.0.0.53'}#53 (UDP)`,
  ]);
}

function nslookup(w: NetWorld, argv: string[]): LabStep<NetWorld> {
  const name = argv[1];
  if (!name) return fail(w, ['usage: nslookup <name>']);
  const n = strip(name);
  const ip = dnsA(n);
  const server = w.host === 'laptop' ? RESOLVER : '127.0.0.53';
  const head = [`Server:\t\t${server}`, `Address:\t${server}#53`, ''];
  const world = note(w, `dig:${n}`);
  if (!ip) return fail(world, [...head, `** server can't find ${n}: NXDOMAIN`]);
  const cname = DNS[n]?.find((r) => r.type === 'CNAME');
  return ok(world, [...head, 'Non-authoritative answer:', ...(cname ? [`${n}\tcanonical name = ${cname.value}`] : []), `Name:\t${cname ? strip(cname.value) : n}`, `Address: ${ip}`]);
}

function getent(w: NetWorld, argv: string[]): LabStep<NetWorld> {
  if (argv.length !== 3 || argv[1] !== 'hosts' || !argv[2]) return fail(w, ['usage: getent hosts <name>']);
  const r = systemResolve(w, argv[2]);
  const world = note(w, `getent:${strip(argv[2])}`);
  return r.ip ? ok(world, [`${r.ip.padEnd(15)} ${strip(argv[2])}`]) : { world, lines: [], error: true };
}

function ping(w: NetWorld, argv: string[]): LabStep<NetWorld> {
  const { positional, unknown } = parseArgs(argv.slice(1), ['c'], []);
  if (unknown.length) return fail(w, unknownFlagLines('ping', unknown, ['c']));
  const name = positional[0];
  if (positional.length !== 1 || !name) return fail(w, ['usage: ping [-c count] <host>']);
  const r = systemResolve(w, name);
  if (!r.ip) return fail(w, [`ping: ${name}: Name or service not known`]);
  const world = note(w, `ping:${strip(name)}`);
  // The load balancer answers ICMP; the API server's firewall drops it; the old IP is gone.
  const answers = r.ip === '203.0.113.10' || r.ip === '127.0.0.1';
  const head = `PING ${strip(name)} (${r.ip}) 56(84) bytes of data.`;
  if (answers) {
    const ms = r.ip === '127.0.0.1' ? ['0.041', '0.038', '0.044'] : ['23.1', '22.8', '24.0'];
    return ok(world, [head, ...ms.map((t, i) => `64 bytes from ${r.ip}: icmp_seq=${i + 1} ttl=${r.ip === '127.0.0.1' ? 64 : 54} time=${t} ms`), '', `--- ${strip(name)} ping statistics ---`, '3 packets transmitted, 3 received, 0% packet loss']);
  }
  return fail(world, [head, '', `--- ${strip(name)} ping statistics ---`, '3 packets transmitted, 0 received, 100% packet loss, time 2043ms']);
}

function traceroute(w: NetWorld, argv: string[]): LabStep<NetWorld> {
  const name = argv[1];
  if (!name) return fail(w, ['usage: traceroute <host>']);
  if (w.host !== 'laptop') return fail(w, ['traceroute is only simulated from the laptop in this lab']);
  const r = systemResolve(w, name);
  if (!r.ip) return fail(w, [`${name}: Name or service not known`]);
  const world = note(w, `traceroute:${strip(name)}`);
  const hops = [
    ' 1  router.home (192.168.1.1)  1.214 ms  1.102 ms  1.090 ms',
    ' 2  100.64.0.1 (100.64.0.1)  8.417 ms  8.392 ms  8.301 ms',
    ' 3  * * *',
    ' 4  edge1.transit.example (198.51.100.1)  18.930 ms  19.002 ms  18.871 ms',
  ];
  const last =
    r.ip === '203.0.113.10'
      ? [` 5  shop.example.com (203.0.113.10)  22.610 ms  22.594 ms  22.702 ms`]
      : r.ip === '203.0.113.20'
        ? [' 5  * * *', ' 6  * * *', ' 7  * * *']
        : [' 5  * * *', ' 6  * * *', ' 7  * * *'];
  return ok(world, [`traceroute to ${strip(name)} (${r.ip}), 30 hops max, 60 byte packets`, ...hops, ...last]);
}

interface Url {
  scheme: 'http' | 'https';
  host: string;
  port: number;
  path: string;
}

function parseUrl(raw: string): Url | null {
  const m = /^(?:(https?):\/\/)?([A-Za-z0-9.-]+)(?::(\d+))?(\/[^\s]*)?$/.exec(raw);
  if (!m) return null;
  const scheme = (m[1] ?? 'http') as 'http' | 'https';
  return { scheme, host: strip(m[2]!), port: m[3] ? Number(m[3]) : scheme === 'https' ? 443 : 80, path: m[4] ?? '/' };
}

const CURL_FLAGS = ['v', 'verbose', 'I', 'head', 'k', 'insecure', 's', 'silent', 'L', 'location'];

function curl(w: NetWorld, argv: string[]): LabStep<NetWorld> {
  const { positional, flags, unknown } = parseArgs(argv.slice(1), ['m', 'max-time', 'X'], CURL_FLAGS);
  if (unknown.length) return fail(w, unknownFlagLines('curl', unknown, ['m', 'max-time', 'X', ...CURL_FLAGS]));
  const verbose = flags.v === true || flags.verbose === true;
  const head = flags.I === true || flags.head === true;
  const raw = positional[0];
  if (positional.length !== 1 || !raw) return fail(w, ['usage: curl [-v] [-I] <url>']);
  const u = parseUrl(raw);
  if (!u) return fail(w, [`curl: (3) URL rejected: Malformed input to a URL function`]);
  const r = systemResolve(w, u.host);
  if (!r.ip) return fail(w, [`curl: (6) Could not resolve host: ${u.host}`]);
  const trying = verbose ? [`*   Trying ${r.ip}:${u.port}...`] : [];
  let world = note(w, `curl:${u.host}`);
  if (!tcpOpen(w, r.ip, u.port)) {
    if (r.ip === '127.0.0.1') return fail(world, [...trying, `curl: (7) Failed to connect to ${u.host} port ${u.port} after 0 ms: Couldn't connect to server`]);
    return fail(world, [...trying, `curl: (28) Failed to connect to ${u.host} port ${u.port} after 10002 ms: Timeout was reached`]);
  }
  const connected = verbose ? [`* Connected to ${u.host} (${r.ip}) port ${u.port}`] : [];
  const tls = verbose && u.scheme === 'https' ? ['* SSL connection using TLSv1.3 / TLS_AES_128_GCM_SHA256', `* Server certificate: CN=${u.host === 'localhost' ? 'api.shop.example.com' : u.host}`] : [];
  const req = verbose ? [`> ${head ? 'HEAD' : 'GET'} ${u.path} HTTP/1.1`, `> Host: ${u.host}`, '>'] : [];
  // Plain HTTP on the public names redirects to HTTPS.
  if (u.scheme === 'http' && r.ip !== '127.0.0.1') {
    const headers = ['HTTP/1.1 301 Moved Permanently', `Location: https://${u.host}${u.path}`, 'Content-Length: 0'];
    return ok(world, [...trying, ...connected, ...req, ...(verbose || head ? headers.map((h) => (verbose ? `< ${h}` : h)) : [])]);
  }
  if (u.scheme === 'https' && u.host === 'localhost' && !flags.k && !flags.insecure) {
    return fail(world, [...trying, ...connected, `curl: (60) SSL: no alternative certificate subject name matches target host name 'localhost'`, 'Use -k to skip the name check for this local test only.']);
  }
  const isApi = r.ip === '203.0.113.20' || (r.ip === '127.0.0.1' && w.host === 'api-server');
  const health = u.path === '/health';
  const status = isApi && !health ? 404 : 200;
  const body = isApi ? (health ? '{"status":"ok","version":"2.3.1"}' : '{"error":"not found"}') : '<!doctype html><title>Shop</title>';
  const headers = [`HTTP/2 ${status}`, `content-type: ${isApi ? 'application/json' : 'text/html'}`, 'server: nginx'];
  if (status === 200 && isApi && w.host === 'laptop' && u.host === 'api.shop.example.com') world = note(world, 'api-ok-from-laptop');
  if (status === 200 && isApi && w.host === 'api-server') world = note(world, 'api-ok-local');
  if (head) return ok(world, [...trying, ...connected, ...tls, ...req, ...headers.map((h) => (verbose ? `< ${h}` : h))]);
  return ok(world, [...trying, ...connected, ...tls, ...req, ...(verbose ? headers.map((h) => `< ${h}`) : []), body]);
}

function nc(w: NetWorld, argv: string[]): LabStep<NetWorld> {
  const { positional, unknown } = parseArgs(argv.slice(1), ['w'], ['v', 'z']);
  if (unknown.length) return fail(w, unknownFlagLines('nc', unknown, ['v', 'z', 'w']));
  const [name, portRaw] = positional;
  if (positional.length !== 2 || !name || !portRaw) return fail(w, ['usage: nc -vz <host> <port>']);
  const port = Number(portRaw);
  if (!Number.isInteger(port) || port < 1 || port > 65535) return fail(w, [`nc: port number invalid: ${portRaw}`]);
  const r = systemResolve(w, name);
  if (!r.ip) return fail(w, [`nc: getaddrinfo for host "${name}" port ${port}: Name or service not known`]);
  const world = note(w, `nc:${strip(name)}:${port}`);
  if (tcpOpen(w, r.ip, port)) return ok(world, [`Connection to ${strip(name)} (${r.ip}) ${port} port [tcp/${SERVICE[port] ?? '*'}] succeeded!`]);
  if (r.ip === '127.0.0.1') return fail(world, [`nc: connect to ${strip(name)} (${r.ip}) port ${port} (tcp) failed: Connection refused`]);
  return fail(world, [`nc: connect to ${strip(name)} (${r.ip}) port ${port} (tcp) timed out: Operation now in progress`]);
}

function ssh(w: NetWorld, argv: string[]): LabStep<NetWorld> {
  const target = (argv[1] ?? '').replace(/^[\w-]+@/, '');
  if (w.host === 'api-server') return fail(w, ['You are already on api-server. Type exit to return to the laptop.']);
  if (!['api-server', '203.0.113.20', 'api.shop.example.com'].includes(target)) return fail(w, ['usage: ssh api-server   (the only server you have access to in this lab)']);
  if (target === 'api.shop.example.com' && w.hostsStale) return fail(w, [`ssh: connect to host api.shop.example.com port 22: Connection timed out`]);
  return ok(note({ ...w, host: 'api-server' }, 'ssh'), ['Welcome to Ubuntu 24.04 LTS (simulated)', 'Last login: Fri Dec  4 09:12:44 2026 from 192.0.2.44']);
}

function ss(w: NetWorld, argv: string[]): LabStep<NetWorld> {
  if (w.host !== 'api-server') return ok(note(w, 'ss:laptop'), ['State   Recv-Q  Send-Q  Local Address:Port  Peer Address:Port  Process', 'LISTEN  0       4096    127.0.0.53%lo:53     0.0.0.0:*']);
  const all = argv.slice(1).join('');
  const withProc = all.includes('p');
  const p = (s: string) => (withProc ? `  ${s}` : '');
  return ok(note(w, 'ss'), [
    `State   Recv-Q  Send-Q  Local Address:Port   Peer Address:Port${withProc ? '  Process' : ''}`,
    `LISTEN  0       128           0.0.0.0:22          0.0.0.0:*${p('users:(("sshd",pid=702,fd=3))')}`,
    `LISTEN  0       511           0.0.0.0:80          0.0.0.0:*${p('users:(("nginx",pid=812,fd=6))')}`,
    `LISTEN  0       511           0.0.0.0:443         0.0.0.0:*${p('users:(("nginx",pid=812,fd=7))')}`,
    `LISTEN  0       4096        127.0.0.1:8080        0.0.0.0:*${p('users:(("node",pid=930,fd=21))')}`,
  ]);
}

function ufw(w: NetWorld, argv: string[], sudo: boolean): LabStep<NetWorld> {
  if (w.host !== 'api-server') return fail(w, ['ufw: command not found (the firewall runs on api-server: ssh api-server first)']);
  if (!sudo) return fail(w, ['ERROR: You need to be root to run this script']);
  const sub = argv[1];
  if (sub === 'status') {
    const rows = [['22/tcp', 'ALLOW', 'Anywhere'], ['80/tcp', 'ALLOW', 'Anywhere'], ...(w.port443Open ? [['443/tcp', 'ALLOW', 'Anywhere']] : [])];
    return ok(note(w, 'ufw-status'), ['Status: active', '', 'To                         Action      From', '--                         ------      ----', ...rows.map(([a, b, c]) => `${a!.padEnd(27)}${b!.padEnd(12)}${c}`)]);
  }
  if (sub === 'allow') {
    const rule = argv[2] ?? '';
    if (rule === '443' || rule === '443/tcp' || rule === 'https') {
      if (w.port443Open) return ok(w, ['Skipping adding existing rule']);
      return ok(note({ ...w, port443Open: true }, 'ufw-allow-443'), ['Rule added', 'Rule added (v6)']);
    }
    if (/^(22|80)(\/tcp)?$/.test(rule)) return ok(w, ['Skipping adding existing rule']);
    return fail(w, ['In this lab only the HTTPS port needs a new rule. Allowing other ports would widen access for no reason.']);
  }
  if (sub === 'disable') return fail(w, ['Disabling the whole firewall would expose every port. Add the one rule you need instead.']);
  return fail(w, ['usage: sudo ufw status | sudo ufw allow <port>/tcp']);
}

function sed(w: NetWorld, argv: string[], sudo: boolean): LabStep<NetWorld> {
  // Supported: sed -i '/pattern/d' /etc/hosts
  const file = argv[argv.length - 1];
  const expr = argv.find((a) => /^\/.+\/d$/.test(a));
  if (!argv.includes('-i') || !expr || file !== '/etc/hosts') return fail(w, ["this simulation supports one sed form: sudo sed -i '/pattern/d' /etc/hosts"]);
  if (w.host !== 'laptop') return fail(w, ['The stale entry is on the laptop, not on this server.']);
  if (!sudo) return fail(w, ['sed: couldn\'t open temporary file /etc/sedX1a2b: Permission denied']);
  const pattern = expr.slice(1, -2);
  const matches = (line: string) => line.includes(pattern.replace(/\\\./g, '.'));
  const stale = `${OLD_IP}   api.shop.example.com`;
  if (matches('127.0.0.1   localhost') || matches('::1         localhost')) return fail(w, ['That pattern would also delete the localhost lines. Use a pattern that matches only the stale entry.']);
  if (!w.hostsStale || !matches(stale)) return ok(w, []);
  return ok(note({ ...w, hostsStale: false }, 'hosts-fixed'), []);
}

const HELP_LAPTOP = [
  'Commands on the laptop:',
  '  dig <name> [A|CNAME|MX] [+short]   ask DNS directly',
  '  nslookup <name>                    ask DNS (simpler output)',
  '  getent hosts <name>                what this machine resolves (/etc/hosts first, then DNS)',
  '  cat /etc/hosts                     local overrides',
  '  ping [-c 3] <host>                 ICMP echo',
  '  traceroute <host>                  routers on the path',
  '  curl [-v] [-I] <url>               HTTP(S) request',
  '  nc -vz <host> <port>               test a TCP port',
  "  sudo sed -i '/pattern/d' /etc/hosts  delete matching lines",
  '  ssh api-server                     log in to the API server',
];
const HELP_SERVER = [
  'Commands on api-server:',
  '  ss -tlnp                       listening TCP ports and processes',
  '  systemctl status nginx         is the web server running?',
  '  curl -k https://localhost/health   test the service locally',
  '  sudo ufw status                firewall rules',
  '  sudo ufw allow <port>/tcp      add a firewall rule',
  '  cat /etc/hosts, dig, ping, nc -vz also work here',
  '  exit                           back to the laptop',
];

export function runNet(w: NetWorld, argvIn: string[]): LabStep<NetWorld> {
  const sudo = argvIn[0] === 'sudo';
  const argv = sudo ? argvIn.slice(1) : argvIn;
  const cmd = argv[0];
  switch (cmd) {
    case 'help':
      return ok(w, w.host === 'laptop' ? HELP_LAPTOP : HELP_SERVER);
    case 'hostname':
      return ok(w, [w.host]);
    case 'whoami':
      return ok(w, [sudo ? 'root' : w.host === 'laptop' ? 'you' : 'deploy']);
    case 'dig':
      return dig(w, argv);
    case 'nslookup':
    case 'host':
      return nslookup(w, argv);
    case 'getent':
      return getent(w, argv);
    case 'cat':
      if (argv[1] === '/etc/hosts') return ok(note(w, `cat-hosts:${w.host}`), hostsFile(w));
      if (argv[1] === '/etc/resolv.conf') return ok(w, [`nameserver ${w.host === 'laptop' ? RESOLVER : '127.0.0.53'}`]);
      return fail(w, [`cat: ${argv[1] ?? ''}: not available in this simulation (try /etc/hosts or /etc/resolv.conf)`]);
    case 'ping':
      return ping(w, argv);
    case 'traceroute':
    case 'tracepath':
      return traceroute(w, argv);
    case 'curl':
      return curl(w, argv);
    case 'nc':
    case 'netcat':
      return nc(w, argv);
    case 'ssh':
      return ssh(w, argv);
    case 'exit':
    case 'logout':
      return w.host === 'api-server' ? ok({ ...w, host: 'laptop' }, ['logout', 'Connection to api-server closed.']) : fail(w, ['You are on the laptop already.']);
    case 'ss':
    case 'netstat':
      return ss(w, argv);
    case 'ufw':
      return ufw(w, argv, sudo);
    case 'systemctl':
      if (w.host !== 'api-server') return fail(w, ['nginx is not installed on the laptop. ssh api-server first.']);
      if (argv[1] === 'status' && argv[2]?.startsWith('nginx')) {
        return ok(note(w, 'nginx-status'), ['● nginx.service - A high performance web server and a reverse proxy server', '     Loaded: loaded (/lib/systemd/system/nginx.service; enabled)', '     Active: active (running) since Thu 2026-12-03 22:10:31 UTC; 11h ago', '   Main PID: 812 (nginx)']);
      }
      if (argv[1] === 'restart' && argv[2]?.startsWith('nginx')) {
        return sudo ? ok(note(w, 'nginx-restart'), []) : fail(w, ['Failed to restart nginx.service: Access denied']);
      }
      return fail(w, ['usage: systemctl status nginx | sudo systemctl restart nginx']);
    case 'sed':
      return sed(w, argv, sudo);
    case 'nano':
    case 'vi':
    case 'vim':
      return fail(w, ["Interactive editors are not available in this simulation. To delete a line use: sudo sed -i '/pattern/d' /etc/hosts"]);
    case undefined:
      // A bare "sudo" must say something, not print nothing (QA TV-023).
      return sudo ? fail(w, ['usage: sudo <command>   (for example: sudo ufw status)']) : ok(w, []);
    default:
      return fail(w, [`${cmd}: command not found in this simulation. Type help for the supported commands.`]);
  }
}

const has = (w: NetWorld, e: string) => w.events.includes(e);

export const NETWORK_SIM: LabSim<NetWorld> = {
  initial: initialWorld,
  run: runNet,
  prompt: (w) => (w.host === 'laptop' ? 'you@laptop:~$' : 'deploy@api-server:~$'),
  suggestions: (w) => (w.host === 'laptop' ? ['help', 'dig api.shop.example.com', 'curl -v https://api.shop.example.com/health', 'cat /etc/hosts'] : ['ss -tlnp', 'sudo ufw status', 'curl -k https://localhost/health', 'exit']),
  terminalLabel: 'Simulated network terminal',
  banner: ['Ticket NET-311: "The shop API is unreachable from my laptop." Find out why. Type help for the supported commands.'],
  simplifications: [
    'Three hosts and fixed latencies stand in for the internet. Real paths change and real timings vary.',
    'DNS answers come from a fixed table; there is no caching, TTL expiry or DNSSEC.',
    'Timeouts return immediately with the error a real tool prints after waiting.',
    'Only the commands and flags listed by help are implemented.',
  ],
  checks: {
    resolve: (w) => has(w, 'dig:api.shop.example.com'),
    trace: (w) => w.events.some((e) => e.startsWith('traceroute:')),
    hosts: (w) => !w.hostsStale,
    firewall: (w) => w.port443Open,
    verify: (w) => !w.hostsStale && w.port443Open && has(w, 'api-ok-from-laptop'),
  },
};
