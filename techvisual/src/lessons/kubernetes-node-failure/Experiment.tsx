import { sliderValue } from '../../lesson-kit/text';
import { bool, range, useSimState } from '../../lesson-kit/simDraft';
import { useMemo } from 'react';
import { Slider, Toggle } from '../../lesson-kit/controls';
import type { PanelProps } from '../../lesson-kit/StandardLesson';
import { PLACEMENT_LIMITS, placePods } from './sim';

export function Experiment({ text, onInteract }: PanelProps) {
  const [nodes, setNodes] = useSimState('nodes', 3, range(PLACEMENT_LIMITS.nodes));
  const [replicas, setReplicas] = useSimState('replicas', 6, range(PLACEMENT_LIMITS.replicas));
  const [podsPerNode, setCapacity] = useSimState('podsPerNode', 4, range(PLACEMENT_LIMITS.podsPerNode));
  const [spread, setSpread] = useSimState('spread', false, bool);
  const r = useMemo(() => placePods({ nodes, replicas, podsPerNode, spread }), [nodes, replicas, podsPerNode, spread]);
  const on = <T,>(set: (v: T) => void) => (v: T) => {
    set(v);
    onInteract();
  };
  const pct = (x: number) => Math.round(x * 100);
  const tone = r.availableDuring >= 0.66 ? 'ok' : r.availableDuring >= 0.34 ? 'busy' : 'overloaded';

  return (
    <div className="experiment">
      <div className="experiment__controls">
        <Slider label={text('exp.nodes')} value={nodes} {...PLACEMENT_LIMITS.nodes} valueText={sliderValue(text, nodes, 'exp.nodes.unit')} onChange={on(setNodes)} testId="exp-nodes" />
        <Slider label={text('exp.replicas')} value={replicas} {...PLACEMENT_LIMITS.replicas} valueText={sliderValue(text, replicas, 'exp.replicas.unit')} onChange={on(setReplicas)} testId="exp-replicas" />
        <Slider label={text('exp.capacity')} value={podsPerNode} {...PLACEMENT_LIMITS.podsPerNode} valueText={sliderValue(text, podsPerNode, 'exp.capacity.unit')} onChange={on(setCapacity)} testId="exp-capacity" />
        <Toggle label={text('exp.spread')} checked={spread} onChange={on(setSpread)} testId="exp-spread" />
      </div>
      <div className="experiment__results">
        <h3>{text('exp.resultsHeading')}</h3>
        <ul className="node-grid" data-testid="exp-nodes-result">
          {r.perNode.map((count, i) => (
            <li key={i} className={`node-tile${i === r.worstNode && count > 0 ? ' is-worst' : ''}`} data-count={count}>
              <span className="node-tile__name">{text('exp.nodeName', { n: i + 1 })}</span>
              <span className="node-tile__pods" aria-hidden="true">
                {Array.from({ length: count }, (_, k) => <span key={k} className="pod-dot" />)}
              </span>
              <span className="node-tile__count">{text('exp.podCount', { count })}</span>
            </li>
          ))}
        </ul>
        {r.pending > 0 && (
          <p className="status-line status-line--busy" data-testid="exp-pending">{text('exp.pending', { count: r.pending })}</p>
        )}
        <dl className="figures" data-testid="exp-failure" data-lost={r.lostOnFailure} data-during={pct(r.availableDuring)} data-after={pct(r.availableAfter)}>
          <div><dt>{text('exp.lost', { n: r.worstNode + 1 })}</dt><dd>{r.lostOnFailure}</dd></div>
          <div><dt>{text('exp.during')}</dt><dd>{pct(r.availableDuring)}%</dd></div>
          <div><dt>{text('exp.after')}</dt><dd>{pct(r.availableAfter)}%</dd></div>
        </dl>
        <p className={`status-line status-line--${tone}`} role="status">
          {r.availableAfter < 1 ? text('exp.status.noRoom') : text(`exp.status.${tone}`)}
        </p>
      </div>
    </div>
  );
}
