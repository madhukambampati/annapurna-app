/**
 * Lesson engine data model.
 *
 * A lesson diagram is pure configuration: a scene (nodes + connectors) and a
 * list of timeline steps. Every visible label is a content key resolved
 * against the lesson's content file for the active language, so the same
 * configuration serves every language.
 */

export type NodeState = 'healthy' | 'degraded' | 'down';

/** Visual archetype for a node. Only affects the icon/shape. */
export type NodeKind =
  | 'client'
  | 'server'
  | 'loadBalancer'
  | 'dns'
  | 'database'
  | 'cache'
  | 'image'
  | 'container'
  | 'cluster'
  | 'pod'
  | 'api'
  | 'test'
  | 'file'
  | 'registry'
  | 'class'
  | 'object'
  | 'function'
  | 'slot'
  | 'model'
  | 'tool'
  // Everyday icons for simple (beginner) views
  | 'person'
  | 'book'
  | 'checklist'
  | 'letter'
  | 'box'
  | 'generic';

export interface DiagramNode {
  id: string;
  kind: NodeKind;
  /** Centre position in scene units. */
  x: number;
  y: number;
  /** Content key for the node's label. */
  labelKey: string;
  /** Optional initial state; defaults to healthy. */
  state?: NodeState;
  /** Optional content key for a small note line (needs scene.tallNodes). */
  noteKey?: string;
  /** Content keys that replace the generic state names for this node (e.g. "passing"/"failing"). */
  stateLabelKeys?: Partial<Record<NodeState, string>>;
  /** Start hidden; a step can show it with `nodeVisibility` (e.g. an object being created). */
  hidden?: boolean;
  /** Hide the state line while healthy (for things where "healthy" means nothing, e.g. a person or a rule card). */
  quiet?: boolean;
}

export interface Connector {
  id: string;
  from: string;
  to: string;
  /** Optional content key for a label drawn at the midpoint. */
  labelKey?: string;
  /** Draw an arrowhead at the `to` end (a pointer or reference). */
  directed?: boolean;
  /** Start hidden; a step can show it with `connectorVisibility`. */
  hidden?: boolean;
}

export type PacketDirection = 'forward' | 'reverse';
export type PacketTone = 'request' | 'response' | 'error';

export interface Packet {
  id: string;
  connectorId: string;
  /** forward = from -> to, reverse = to -> from. */
  direction: PacketDirection;
  tone?: PacketTone;
  labelKey?: string;
}

export interface CompactLayout {
  width: number;
  height: number;
  /** New centre position for every node, usually a vertical arrangement. */
  positions: Record<string, { x: number; y: number }>;
}

export interface Scene {
  /** viewBox width/height in scene units. */
  width: number;
  height: number;
  nodes: DiagramNode[];
  connectors: Connector[];
  /**
   * Optional layout for narrow screens (phones). Text in a wide diagram would
   * be too small once scaled down to 375px, so lessons can rearrange nodes.
   */
  compact?: CompactLayout;
  /** Draw taller node boxes with room for a note line. */
  tallNodes?: boolean;
}

export interface TimelineStep {
  id: string;
  /** Content key: a full-sentence text description of this step (shown and announced). */
  descriptionKey: string;
  /** Optional content key: why this step is necessary (shown under the caption). */
  whyKey?: string;
  /** Nodes emphasised during this step. */
  activeNodes?: string[];
  /** Connectors emphasised during this step. */
  activeConnectors?: string[];
  /** Packets travelling during this step. */
  packets?: Packet[];
  /**
   * Node state changes applied at this step. They persist to later steps
   * until changed again (so stepping back correctly restores earlier states).
   */
  nodeStates?: Record<string, NodeState>;
  /** Note changes (content key, or null to clear). Persist like node states. */
  nodeNotes?: Record<string, string | null>;
  /** Show (true) or hide (false) connectors from this step on. Persists like node states. */
  connectorVisibility?: Record<string, boolean>;
  /** Show (true) or hide (false) nodes from this step on. Connectors to a hidden node are hidden too. */
  nodeVisibility?: Record<string, boolean>;
}

export interface DiagramConfig {
  scene: Scene;
  steps: TimelineStep[];
  /** Optional content key: one or two sentences introducing this view of the diagram. */
  introKey?: string;
}

/** Fully-resolved view of the diagram at one step index. */
export interface ResolvedFrame {
  stepIndex: number;
  step: TimelineStep;
  nodeStates: Record<string, NodeState>;
  /** Current note content key per node (absent = no note). */
  nodeNotes: Record<string, string>;
  activeNodes: ReadonlySet<string>;
  activeConnectors: ReadonlySet<string>;
  /** Connectors not drawn at this step (hidden themselves, or touching a hidden node). */
  hiddenConnectors: ReadonlySet<string>;
  /** Nodes not drawn at this step. */
  hiddenNodes: ReadonlySet<string>;
  packets: Packet[];
}
