/**
 * "Open a website" simulations. Simplified, deterministic models for learning —
 * real browsers and networks add many optimisations and variations.
 */

/* ------------------------------------------------------------------ */
/* Experiment: where the time goes before the page arrives             */
/* ------------------------------------------------------------------ */

export type DnsCache = 'browser' | 'resolver' | 'none';
export type TlsVersion = 'none' | 'tls13' | 'tls12';

export interface TimingInput {
  /** Round-trip time between the browser and the server/resolver, in ms. */
  rttMs: number;
  dns: DnsCache;
  tls: TlsVersion;
  /** Time the server spends building the response, in ms. */
  serverMs: number;
}

export const TIMING_LIMITS = {
  rttMs: { min: 10, max: 300, step: 10 },
  serverMs: { min: 0, max: 500, step: 10 },
} as const;

export type PhaseId = 'dns' | 'tcp' | 'tls' | 'http';

export interface Phase {
  id: PhaseId;
  ms: number;
  roundTrips: number;
}

export interface TimingResult {
  phases: Phase[];
  totalMs: number;
  roundTrips: number;
}

/**
 * Round trips per phase in this model:
 * - DNS: 0 if the browser already knows the IP, 1 to a resolver that has it
 *   cached, 2 when the resolver must first ask other DNS servers (a
 *   simplification: real lookups may need several queries).
 * - TCP handshake: 1. TLS 1.3: 1 extra. TLS 1.2: 2 extra.
 * - HTTP request and response: 1, plus server time.
 */
export const DNS_ROUND_TRIPS: Record<DnsCache, number> = { browser: 0, resolver: 1, none: 2 };
export const TLS_ROUND_TRIPS: Record<TlsVersion, number> = { none: 0, tls13: 1, tls12: 2 };

export function pageTiming(input: TimingInput): TimingResult {
  const rtt = Math.max(0, input.rttMs);
  const server = Math.max(0, input.serverMs);
  const phases: Phase[] = [
    { id: 'dns', roundTrips: DNS_ROUND_TRIPS[input.dns], ms: DNS_ROUND_TRIPS[input.dns] * rtt },
    { id: 'tcp', roundTrips: 1, ms: rtt },
    { id: 'tls', roundTrips: TLS_ROUND_TRIPS[input.tls], ms: TLS_ROUND_TRIPS[input.tls] * rtt },
    { id: 'http', roundTrips: 1, ms: rtt + server },
  ];
  return {
    phases,
    totalMs: phases.reduce((a, p) => a + p.ms, 0),
    roundTrips: phases.reduce((a, p) => a + p.roundTrips, 0),
  };
}

/* ------------------------------------------------------------------ */
/* Break the system: what fails, and what the user sees                */
/* ------------------------------------------------------------------ */

export interface Faults {
  primaryResolverDown: boolean;
  /** A second DNS resolver is configured on the device. */
  backupResolver: boolean;
  /** The DNS record for the name was deleted or mistyped. */
  dnsRecordMissing: boolean;
  /** The browser still has the IP address cached from an earlier visit. */
  cachedAddress: boolean;
  serverDown: boolean;
  certificateExpired: boolean;
}

export const NO_FAULTS: Faults = {
  primaryResolverDown: false,
  backupResolver: true,
  dnsRecordMissing: false,
  cachedAddress: false,
  serverDown: false,
  certificateExpired: false,
};

export type StageId = 'dns' | 'tcp' | 'tls' | 'http';
export type StageStatus = 'ok' | 'recovered' | 'failed' | 'skipped';

/** Why a stage recovered or failed; used to pick the explanation text. */
export type StageReason =
  | 'fromCache'
  | 'backupResolver'
  | 'noResolver'
  | 'noRecord'
  | 'serverDown'
  | 'badCertificate';

export interface Stage {
  id: StageId;
  status: StageStatus;
  reason?: StageReason;
}

export type Outcome = 'loaded' | 'loadedSlowly' | 'dnsError' | 'connectionError' | 'certificateError';

export interface LoadResult {
  stages: Stage[];
  outcome: Outcome;
}

export function loadPage(f: Faults): LoadResult {
  const stages: Stage[] = [];
  const skipRest = (from: StageId[]) => from.forEach((id) => stages.push({ id, status: 'skipped' }));

  // 1. DNS
  let recovered = false;
  if (f.cachedAddress) {
    stages.push({ id: 'dns', status: 'recovered', reason: 'fromCache' });
  } else if (f.primaryResolverDown && !f.backupResolver) {
    stages.push({ id: 'dns', status: 'failed', reason: 'noResolver' });
    skipRest(['tcp', 'tls', 'http']);
    return { stages, outcome: 'dnsError' };
  } else if (f.dnsRecordMissing) {
    stages.push({ id: 'dns', status: 'failed', reason: 'noRecord' });
    skipRest(['tcp', 'tls', 'http']);
    return { stages, outcome: 'dnsError' };
  } else if (f.primaryResolverDown) {
    stages.push({ id: 'dns', status: 'recovered', reason: 'backupResolver' });
    recovered = true;
  } else {
    stages.push({ id: 'dns', status: 'ok' });
  }

  // 2. TCP connection
  if (f.serverDown) {
    stages.push({ id: 'tcp', status: 'failed', reason: 'serverDown' });
    skipRest(['tls', 'http']);
    return { stages, outcome: 'connectionError' };
  }
  stages.push({ id: 'tcp', status: 'ok' });

  // 3. TLS
  if (f.certificateExpired) {
    stages.push({ id: 'tls', status: 'failed', reason: 'badCertificate' });
    skipRest(['http']);
    return { stages, outcome: 'certificateError' };
  }
  stages.push({ id: 'tls', status: 'ok' });

  // 4. HTTP
  stages.push({ id: 'http', status: 'ok' });
  return { stages, outcome: recovered ? 'loadedSlowly' : 'loaded' };
}
