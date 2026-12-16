import { choice, range, useSimState } from '../../lesson-kit/simDraft';
import { useMemo } from 'react';
import { RadioGroup, Slider } from '../../lesson-kit/controls';
import type { PanelProps } from '../../lesson-kit/StandardLesson';
import { pageTiming, TIMING_LIMITS, type DnsCache, type TlsVersion } from './sim';


/** "1 round trip", "3 round trips" (QA TV-017). */
const roundTrips = (n: number) => `${n} round trip${n === 1 ? '' : 's'}`;
export function Experiment({ text, onInteract }: PanelProps) {
  const [rttMs, setRtt] = useSimState('rttMs', 50, range(TIMING_LIMITS.rttMs));
  const [serverMs, setServer] = useSimState('serverMs', 100, range(TIMING_LIMITS.serverMs));
  const [dns, setDns] = useSimState<DnsCache>('dns', 'none', choice('browser', 'resolver', 'none'));
  const [tls, setTls] = useSimState<TlsVersion>('tls', 'tls13', choice('none', 'tls12', 'tls13'));
  const result = useMemo(() => pageTiming({ rttMs, serverMs, dns, tls }), [rttMs, serverMs, dns, tls]);
  const change = <T,>(set: (v: T) => void) => (v: T) => {
    set(v);
    onInteract();
  };

  return (
    <div className="experiment">
      <div className="experiment__controls">
        <Slider
          label={text('exp.rtt')}
          value={rttMs}
          {...TIMING_LIMITS.rttMs}
          valueText={text('exp.ms', { ms: rttMs })}
          onChange={change(setRtt)}
          testId="exp-rtt"
        />
        <Slider
          label={text('exp.server')}
          value={serverMs}
          {...TIMING_LIMITS.serverMs}
          valueText={text('exp.ms', { ms: serverMs })}
          onChange={change(setServer)}
          testId="exp-server"
        />
        <RadioGroup<DnsCache>
          legend={text('exp.dns')}
          name="web-dns"
          value={dns}
          options={[
            { value: 'none', label: text('exp.dns.none') },
            { value: 'resolver', label: text('exp.dns.resolver') },
            { value: 'browser', label: text('exp.dns.browser') },
          ]}
          onChange={change(setDns)}
        />
        <RadioGroup<TlsVersion>
          legend={text('exp.tls')}
          name="web-tls"
          value={tls}
          options={[
            { value: 'tls13', label: text('exp.tls.tls13') },
            { value: 'tls12', label: text('exp.tls.tls12') },
            { value: 'none', label: text('exp.tls.none') },
          ]}
          onChange={change(setTls)}
        />
      </div>
      <div className="experiment__results">
        <h3>{text('exp.resultsHeading')}</h3>
        <div className="stacked-bar" aria-hidden="true">
          {result.phases.filter((p) => p.ms > 0).map((p) => (
            <span key={p.id} className={`stacked-bar__part stacked-bar__part--${p.id}`} style={{ flexGrow: p.ms }} />
          ))}
        </div>
        <ul className="phase-list" data-testid="exp-results">
          {result.phases.map((p) => (
            <li key={p.id} className={`phase phase--${p.id}`} data-phase={p.id} data-ms={p.ms}>
              <span className="phase__swatch" aria-hidden="true" />
              <span className="phase__name">{text(`exp.phase.${p.id}`)}</span>
              <span className="phase__value">{text('exp.phaseValue', { ms: p.ms, trips: roundTrips(p.roundTrips) })}</span>
            </li>
          ))}
        </ul>
        <p className="status-line status-line--ok" role="status" data-testid="exp-total" data-ms={result.totalMs}>
          {text('exp.total', { ms: result.totalMs, trips: roundTrips(result.roundTrips) })}
        </p>
      </div>
    </div>
  );
}
