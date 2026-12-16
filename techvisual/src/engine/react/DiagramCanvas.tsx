import { useId, useMemo, type CSSProperties } from 'react';
import { connectorSegment, NODE_HALF_HEIGHT, NODE_HALF_WIDTH, PACKET_START, pointAlong, TALL_NODE_HALF_HEIGHT } from '../geometry';
import type { DiagramNode, NodeState, ResolvedFrame, Scene } from '../types';
import { ems, nodeTextLayout, packetLayout } from './diagramText';
import { NodeIcon } from './NodeIcon';

export interface DiagramCanvasProps {
  scene: Scene;
  frame: ResolvedFrame;
  text: (key: string) => string;
  stateLabel: (state: NodeState) => string;
  title: string;
  reducedMotion: boolean;
  /** Small illustrations can use a larger footprint if the scene has no status or note rows. */
  illustration?: boolean;
}

/** Labelled SVG with a full text alternative in the step caption and facts. */
export function DiagramCanvas({ scene, frame, text, stateLabel, title, reducedMotion, illustration }: DiagramCanvasProps) {
  const uid = useId();
  const hh = scene.tallNodes ? TALL_NODE_HALF_HEIGHT : NODE_HALF_HEIGHT;
  const segments = useMemo(() => {
    const nodes = new Map(scene.nodes.map(n => [n.id, n] as const));
    return new Map(scene.connectors.map(c => {
      const seg = connectorSegment(c, nodes, hh);
      // A horizontal connection meets the illustrated plinth rather than an
      // invisible box edge. Vertical links still clear the title underneath.
      if (seg && illustration && seg.start.y === seg.end.y) {
        const extension = Math.sign(seg.end.x - seg.start.x) * (NODE_HALF_WIDTH - 46);
        seg.start.x -= extension;
        seg.end.x += extension;
      }
      return [c.id, seg] as const;
    }));
  }, [scene, hh, illustration]);
  const { transfers, height, edgeLabels } = packetLayout(scene, hh, frame, segments, text);
  // Legacy scenes may place a card slightly outside the authored viewport.
  const left = Math.min(0, ...scene.nodes.map(n => n.x - NODE_HALF_WIDTH - 2));
  const right = Math.max(scene.width, ...scene.nodes.map(n => n.x + NODE_HALF_WIDTH + 2));
  const nodeStateText = (n: DiagramNode, state: NodeState) => {
    if (n.quiet && state === 'healthy') return '';
    const key = n.stateLabelKeys?.[state];
    return key ? text(key) : stateLabel(state);
  };

  return (
    <svg
      className="diagram"
      viewBox={`${left} 0 ${right-left} ${height}`}
      role="img"
      aria-label={title}
      data-step={frame.step.id}
      preserveAspectRatio="xMidYMid meet"
    >
      <defs>
        <marker id={`${uid}-arrow`} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto">
          <path d="M0 0 10 5 0 10 3 5Z" />
        </marker>
        <linearGradient id={`${uid}-glass`} x1="0" y1="0" x2="0.3" y2="1">
          <stop stopColor="#fff" stopOpacity=".095"/>
          <stop offset="1" stopColor="#050a1d" stopOpacity=".22"/>
        </linearGradient>
      </defs>
      <g className="diagram__connectors">
        {scene.connectors.map(c => {
          const seg = segments.get(c.id);
          if (!seg || frame.hiddenConnectors.has(c.id)) return null;
          const active = frame.activeConnectors.has(c.id);
          const label = edgeLabels.get(c.id);
          // A reverse reply can travel against the graph's usual direction.
          // Its travelling chevron replaces the fixed pointer during this step.
          const sending = frame.packets.some(p => p.connectorId === c.id);
          return (
            <g key={c.id} className={`connector${active ? ' is-active' : ''}${c.directed ? ' is-directed' : ''}`} data-connector={c.id}>
              <line x1={seg.start.x} y1={seg.start.y} x2={seg.end.x} y2={seg.end.y}
                markerEnd={c.directed && !sending ? `url(#${uid}-arrow)` : undefined} />
              {c.labelKey && label && <text x={label.x} y={label.y + 4} textAnchor="middle" className="connector__label"
                {...fit(text(c.labelKey), 12, scene.width - 16)}>{text(c.labelKey)}</text>}
            </g>
          );
        })}
      </g>

      <g className="diagram__nodes">
        {scene.nodes.filter(n => !frame.hiddenNodes.has(n.id)).map(n => (
          <DiagramNodeView
            key={n.id}
            glass={`url(#${uid}-glass)`}
            node={n}
            label={text(n.labelKey)}
            state={frame.nodeStates[n.id] ?? 'healthy'}
            stateText={nodeStateText(n, frame.nodeStates[n.id] ?? 'healthy')}
            note={frame.nodeNotes[n.id] ? text(frame.nodeNotes[n.id]!) : undefined}
            halfHeight={hh}
            large={!!illustration}
            active={frame.activeNodes.has(n.id)}
          />
        ))}
      </g>

      <g className="diagram__packets">
        {transfers.map(({ p, seg, name, position }) => {
          const length = Math.hypot(seg.end.x - seg.start.x, seg.end.y - seg.start.y);
          // Compact layouts have short links. Keep the arrow head off the nodes.
          const inset = Math.min(.45, Math.max(PACKET_START, 10 / length));
          const from = pointAlong(seg, inset, p.direction);
          const to = pointAlong(seg, 1 - inset, p.direction);
          const angle = Math.atan2(to.y - from.y, to.x - from.x) * 180 / Math.PI;
          const tone = p.tone ?? 'request';
          return (
            <g key={`${frame.step.id}-${p.id}`} className={`transfer transfer--${tone}`} data-direction={p.direction}>
              <line x1={from.x} y1={from.y} x2={to.x} y2={to.y} pathLength="1" className="transfer__trail"/>
              {position && name && <text x={position.x} y={position.y + 4} className="packet__label" textAnchor="middle"
                {...fit(name, 12, scene.width - 16)}>{name}</text>}
              <g
                className={`packet packet--${tone}${reducedMotion ? ' is-static' : ''}`}
                data-packet={p.id}
                style={{
                  '--from-x': `${from.x}px`, '--from-y': `${from.y}px`,
                  '--to-x': `${to.x}px`, '--to-y': `${to.y}px`,
                } as CSSProperties}
              >
                <circle className="packet__halo" r="11"/>
                <circle className="packet__body" r="7.5"/>
                <path className="packet__direction" transform={`rotate(${angle})`} d="M-3 -3.5 3 0 -3 3.5"/>
              </g>
            </g>
          );
        })}
      </g>
    </svg>
  );
}

function fit(value: string, fontSize: number, width: number) {
  return ems(value) * fontSize > width ? { textLength: width, lengthAdjust: 'spacingAndGlyphs' } : {};
}

function DiagramNodeView({
  node, label, state, stateText, active, note, halfHeight, glass, large,
}: {
  node: DiagramNode; label: string; state: NodeState; stateText: string; active: boolean;
  note?: string; halfHeight: number; glass: string; large: boolean;
}) {
  const w = NODE_HALF_WIDTH * 2;
  const h = halfHeight * 2;
  const {
    lines, notes, width, stateWidth, centered, iconCenter, size, labelY, stateY, noteY, titleHeight, detailHeight,
  } = nodeTextLayout(label, stateText, note, h, large);
  return (
    <g
      className={`node node--${state} node--kind-${node.kind}${active ? ' is-active' : ''}`}
      transform={`translate(${node.x - NODE_HALF_WIDTH} ${node.y - halfHeight})`}
      data-node={node.id}
      data-state={state}
    >
      {large ? (
        <g className="node__platform">
          {active && <ellipse className="node__halo" cx="72" cy="40" rx="50" ry="12"/>}
          <ellipse cx="72" cy="42" rx="46" ry="10" fill="var(--d-shade)" opacity=".65"/>
          <ellipse cx="72" cy="40" rx="46" ry="10" fill="var(--d-fill)" stroke="var(--d-border)" strokeWidth="1.5"/>
          <ellipse cx="72" cy="40" rx="34" ry="6.5" fill={glass} stroke="var(--d-face)" opacity=".62"/>
        </g>
      ) : (
        <>
          {active && <rect x="-3" y="-3" className="node__halo" width={w+6} height={h+6} rx="16"/>}
          <rect className="node__box" width={w} height={h} rx="13"/>
          <rect width={w} height={h} rx="13" fill={glass}/>
        </>
      )}
      <svg x={large ? (w-size)/2 : 40-size} y={large ? 0 : iconCenter-size/2} width={size} height={size}
        viewBox="0 0 24 24" className="node__icon" aria-hidden="true">
        <NodeIcon kind={node.kind}/>
      </svg>
      <text className="node__label" textAnchor={centered ? 'middle' : 'start'}>
        {lines.map((part, i) => <tspan key={i} x={centered ? w/2 : 46} y={labelY + i*titleHeight} {...fit(part, 13.5, width)}>{part}</tspan>)}
      </text>
      {stateText && (
        <g transform={`translate(46 ${stateY})`}>
          {state === 'healthy' ? <circle cx="3" cy="-4" r="3" className="node__state"/>
            : state === 'down' ? <path className="node__cross" d="M0 -7 6 -1 M0 -1 6 -7"/>
            : <path className="node__state" d="M-1 0 3 -8 7 0Z"/>}
          <text x="11" className="node__state" {...fit(stateText, 11.5, stateWidth)}>{stateText}</text>
        </g>
      )}
      {note && (
        <text className="node__note" data-note textAnchor="middle" key={note}>
          {notes.map((part, i) => <tspan key={i} x={w/2} y={noteY + i*detailHeight} {...fit(part, 11.5, w - 16)}>{part}</tspan>)}
        </text>
      )}
    </g>
  );
}
