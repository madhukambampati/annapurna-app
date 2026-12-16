import { bool, choice, range, useSimState } from '../../lesson-kit/simDraft';
import { useMemo } from 'react';
import { RadioGroup, Slider, Toggle } from '../../lesson-kit/controls';
import type { PanelProps } from '../../lesson-kit/StandardLesson';
import { LIMITS, runExperiment, statusFor, type Algorithm } from './sim';

export function Experiment({ text, onInteract }: PanelProps) {
  const [servers, setServers] = useSimState('servers', 3, range(LIMITS.servers));
  const [rps, setRps] = useSimState('rps', 100, range(LIMITS.requestsPerSecond));
  const [algorithm, setAlgorithm] = useSimState<Algorithm>('algorithm', 'round-robin', choice('round-robin', 'least-connections'));
  const [slow, setSlow] = useSimState('slow', false, bool);

  const result = useMemo(
    () => runExperiment({ servers, requestsPerSecond: rps, algorithm, slowRequests: slow }),
    [servers, rps, algorithm, slow],
  );

  const change = <T,>(set: (v: T) => void) => (v: T) => {
    set(v);
    onInteract();
  };

  return (
    <div className="experiment">
      <div className="experiment__controls">
        <Slider
          label={text('exp.servers')}
          value={servers}
          min={LIMITS.servers.min}
          max={LIMITS.servers.max}
          valueText={servers === 1 ? text('exp.serversValueOne') : text('exp.serversValue', { count: servers })}
          onChange={change(setServers)}
          testId="exp-servers"
        />
        <Slider
          label={text('exp.traffic')}
          value={rps}
          min={LIMITS.requestsPerSecond.min}
          max={LIMITS.requestsPerSecond.max}
          step={LIMITS.requestsPerSecond.step}
          valueText={text('exp.trafficValue', { count: rps })}
          onChange={change(setRps)}
          testId="exp-traffic"
        />
        <RadioGroup<Algorithm>
          legend={text('exp.algorithm')}
          name="lb-algorithm"
          value={algorithm}
          options={[
            { value: 'round-robin', label: text('exp.roundRobin') },
            { value: 'least-connections', label: text('exp.leastConnections') },
          ]}
          onChange={change(setAlgorithm)}
        />
        <Toggle label={text('exp.slow')} checked={slow} onChange={change(setSlow)} testId="exp-slow" />
      </div>

      <div className="experiment__results">
        <h3>{text('exp.resultsHeading')}</h3>
        <p className="experiment__note">{text('exp.capacityNote')}</p>
        <ul className="load-bars" data-testid="exp-results">
          {result.servers.map((s, i) => {
            const percent = Math.round(s.utilization * 100);
            const status = statusFor(s.utilization);
            return (
              <li key={i} className={`load-bar load-bar--${status}`} data-testid={`exp-server-${i + 1}`} data-percent={percent}>
                <span className="load-bar__name">{text('exp.serverName', { n: i + 1 })}</span>
                <span className="load-bar__track" aria-hidden="true">
                  <span className="load-bar__fill" style={{ width: `${Math.min(percent, 100)}%` }} />
                </span>
                <span className="load-bar__value">{text('exp.serverLoad', { percent, requests: s.requests })}</span>
              </li>
            );
          })}
        </ul>
        <p className={`status-line status-line--${result.status}`} role="status" data-testid="exp-status" data-status={result.status}>
          {text(`exp.status.${result.status}`)}
        </p>
      </div>
    </div>
  );
}
