import { useMemo } from 'react';
import {
  connectorSegment, labelOffset, NODE_HALF_HEIGHT, NODE_HALF_WIDTH, PACKET_END, PACKET_START, pointAlong, TALL_NODE_HALF_HEIGHT, type DiagramView,
} from '../geometry';
import type { DiagramNode, NodeState, ResolvedFrame, Scene } from '../types';
import { NodeIcon } from './NodeIcon';

export interface DiagramCanvasProps {
  scene: Scene;
  frame: ResolvedFrame;
  /** Resolve a content key to text in the active language. */
  text: (key: string) => string;
  /** Localised generic state name, e.g. "down". */
  stateLabel: (state: NodeState) => string;
  /** Accessible name for the whole figure. */
  title: string;
  reducedMotion: boolean;
  view: DiagramView;
}

/**
 * Renders one frame of a diagram as SVG. The SVG is a labelled image; the
 * step description next to it is the text alternative for what changes.
 */
export function DiagramCanvas({ scene, frame, text, stateLabel, title, reducedMotion, view }: DiagramCanvasProps) {
  const nodeMap = useMemo(() => new Map(scene.nodes.map((n) => [n.id, n] as const)), [scene.nodes]);
  const width = scene.width / view.zoom;
  const height = scene.height / view.zoom;
  const hh = scene.tallNodes ? TALL_NODE_HALF_HEIGHT : NODE_HALF_HEIGHT;
  const nodeStateText = (n: DiagramNode, state: NodeState) => {
    const key = n.stateLabelKeys?.[state];
    return key ? text(key) : stateLabel(state);
  };

  return (
    <svg
      className="diagram"
      viewBox={`${(scene.width - width) * view.x} ${(scene.height - height) * view.y} ${width} ${height}`}
      role="img"
      aria-label={title}
      data-step={frame.step.id}
      preserveAspectRatio="xMidYMid meet"
    >
      <defs>
        <marker id="tv-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
          <path d="M0 0 10 5 0 10z" fill="currentColor" />
        </marker>
      </defs>

      <g className="diagram__connectors">
        {scene.connectors.map((c) => {
          const seg = connectorSegment(c, nodeMap, hh);
          if (!seg || frame.hiddenConnectors.has(c.id)) return null;
          const active = frame.activeConnectors.has(c.id);
          const mid = pointAlong(seg, 0.5);
          return (
            <g key={c.id} className={`connector${active ? ' is-active' : ''}${c.directed ? ' is-directed' : ''}`} data-connector={c.id}>
              <line x1={seg.start.x} y1={seg.start.y} x2={seg.end.x} y2={seg.end.y} markerEnd={c.directed ? 'url(#tv-arrow)' : undefined} />
              {c.labelKey && (
                <text x={mid.x} y={mid.y - 8} textAnchor="middle" className="connector__label">
                  {text(c.labelKey)}
                </text>
              )}
            </g>
          );
        })}
      </g>

      <g className="diagram__nodes">
        {scene.nodes.filter((n) => !frame.hiddenNodes.has(n.id)).map((n) => (
          <DiagramNodeView
            key={n.id}
            node={n}
            label={text(n.labelKey)}
            state={frame.nodeStates[n.id] ?? 'healthy'}
            stateText={nodeStateText(n, frame.nodeStates[n.id] ?? 'healthy')}
            note={frame.nodeNotes[n.id] ? text(frame.nodeNotes[n.id]!) : undefined}
            halfHeight={hh}
            active={frame.activeNodes.has(n.id)}
          />
        ))}
      </g>

      <g className="diagram__packets">
        {frame.packets.map((p) => {
          const c = scene.connectors.find((x) => x.id === p.connectorId);
          const seg = c && connectorSegment(c, nodeMap, hh);
          if (!seg) return null;
          const from = pointAlong(seg, PACKET_START, p.direction);
          const to = pointAlong(seg, PACKET_END, p.direction);
          const off = labelOffset(seg);
          const tone = p.tone ?? 'request';
          // Keyed by step so the CSS animation restarts each time a step is shown.
          return (
            <g
              key={`${frame.step.id}-${p.id}`}
              className={`packet packet--${tone}${reducedMotion ? ' is-static' : ''}`}
              data-packet={p.id}
              style={
                {
                  '--from-x': `${from.x}px`,
                  '--from-y': `${from.y}px`,
                  '--to-x': `${to.x}px`,
                  '--to-y': `${to.y}px`,
                } as React.CSSProperties
              }
            >
              <circle r="9" />
              {p.labelKey && (
                <text x={off.dx} y={off.dy + 4} textAnchor={off.anchor} className="packet__label">
                  {text(p.labelKey)}
                </text>
              )}
            </g>
          );
        })}
      </g>
    </svg>
  );
}

function DiagramNodeView({
  node, label, state, stateText, active, note, halfHeight,
}: {
  node: DiagramNode; label: string; state: NodeState; stateText: string; active: boolean; note?: string; halfHeight: number;
}) {
  const w = NODE_HALF_WIDTH * 2;
  const h = halfHeight * 2;
  const tall = halfHeight > NODE_HALF_HEIGHT;
  const labelY = tall ? h / 2 - 11 : h / 2 - 3;
  return (
    <g
      className={`node node--${state}${active ? ' is-active' : ''}`}
      transform={`translate(${node.x - NODE_HALF_WIDTH} ${node.y - halfHeight})`}
      data-node={node.id}
      data-state={state}
    >
      <rect className="node__box" width={w} height={h} rx="10" />
      <svg x="8" y={tall ? 10 : (h - 24) / 2} width="24" height="24" viewBox="0 0 24 24" className="node__icon" aria-hidden="true">
        <NodeIcon kind={node.kind} />
      </svg>
      <text x="38" y={labelY} className="node__label">
        {label}
      </text>
      <text x="38" y={labelY + 16} className="node__state">
        {stateText}
      </text>
      {note && (
        <text x="10" y={h - 9} className="node__note" data-note>
          {note}
        </text>
      )}
      {state === 'down' && <path className="node__cross" d={`M${w - 18} 6l12 12M${w - 6} 6l-12 12`} />}
    </g>
  );
}
