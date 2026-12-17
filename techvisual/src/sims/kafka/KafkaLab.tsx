import type { Lab } from '../../data/labs';
import { kafkaSession } from './session';
import { TerminalLab } from '../shared/TerminalLab';
import { assignment, CONSUMER_RATE, consumerId, KAFKA_SIM, lagOf, PARTITIONS, totalLag, type KafkaWorld } from './kafka';

function Panel(w: KafkaWorld) {
  const lags = lagOf(w);
  const assign = assignment(w.consumers);
  const max = Math.max(500, ...lags);
  const capacity = assign.filter((p) => p.length > 0).length * CONSUMER_RATE;
  return (
    <>
      <p className="deploy-line" data-testid="kafka-summary">
        Simulated time {w.time}s · orders arrive at <strong>{w.traffic}/s</strong> · {w.consumers} consumer{w.consumers > 1 ? 's' : ''} can process up to {capacity}/s ·
        total lag <strong data-testid="kafka-lag">{totalLag(w)}</strong>
        {w.pause > 0 && <span className="badge badge--warn"> Rebalancing</span>}
      </p>
      <ul className="kafka-partitions" aria-label="Partitions of topic orders">
        {Array.from({ length: PARTITIONS }, (_, p) => {
          const owner = assign.findIndex((ps) => ps.includes(p));
          const pct = Math.round((lags[p]! / max) * 100);
          return (
            <li key={p} className="kafka-partition" data-partition={p} data-lag={lags[p]}>
              <span className="kafka-partition__name">Partition {p}</span>
              <span className="kafka-partition__owner">{owner >= 0 ? consumerId(owner) : 'unassigned'}</span>
              <span className="kafka-partition__bar" aria-hidden="true">
                <span style={{ width: `${pct}%` }} />
              </span>
              <span className="kafka-partition__lag">lag {lags[p]}</span>
            </li>
          );
        })}
      </ul>
      {assign.some((ps) => ps.length === 0) && (
        <p className="notice" role="note" data-testid="kafka-idle">
          Idle consumers: {assign.map((ps, i) => (ps.length === 0 ? consumerId(i) : null)).filter(Boolean).join(', ')}. A partition is read by at most one consumer in a group.
        </p>
      )}
    </>
  );
}

export default function KafkaLab({ lab }: { lab: Lab }) {
  return <TerminalLab snapshot={kafkaSession} lab={lab} sim={KAFKA_SIM} panel={Panel} panelTitle="Topic orders and group email-service" />;
}
