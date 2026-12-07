import type { NodeKind } from '../types';

/** Simple line icons drawn in a 24x24 box. Decorative: labels carry meaning. */
export function NodeIcon({ kind }: { kind: NodeKind }) {
  const common = { fill: 'none', stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round', strokeLinejoin: 'round' } as const;
  switch (kind) {
    case 'person':
      return (
        <g {...common}>
          <circle cx="12" cy="7.5" r="3.5" />
          <path d="M4.5 20.5c.8-4 3.8-6.5 7.5-6.5s6.7 2.5 7.5 6.5" />
        </g>
      );
    case 'book':
      return (
        <g {...common}>
          <path d="M12 6.5C10 5 7 4.5 3.5 5v13c3.5-.5 6.5 0 8.5 1.5 2-1.5 5-2 8.5-1.5V5C17 4.5 14 5 12 6.5zM12 6.5v13" />
        </g>
      );
    case 'checklist':
      return (
        <g {...common}>
          <rect x="5" y="4" width="14" height="17" rx="1.5" />
          <path d="M9 4V2.8h6V4M8.5 10l1.5 1.5 3-3M8.5 16l1.5 1.5 3-3M15 10.5h.5M15 16.5h.5" />
        </g>
      );
    case 'letter':
      return (
        <g {...common}>
          <rect x="3" y="5.5" width="18" height="13" rx="1.5" />
          <path d="M3.5 6.5l8.5 6.5 8.5-6.5" />
        </g>
      );
    case 'box':
      return (
        <g {...common}>
          <path d="M3.5 7.5L12 3.5l8.5 4v9L12 20.5l-8.5-4zM3.5 7.5L12 11.5l8.5-4M12 11.5v9" />
        </g>
      );
    case 'client':
      return (
        <g {...common}>
          <rect x="3" y="4" width="18" height="12" rx="1.5" />
          <path d="M8 20h8M12 16v4" />
        </g>
      );
    case 'server':
      return (
        <g {...common}>
          <rect x="4" y="3" width="16" height="7" rx="1.5" />
          <rect x="4" y="14" width="16" height="7" rx="1.5" />
          <path d="M8 6.5h.01M8 17.5h.01" />
        </g>
      );
    case 'database':
      return (
        <g {...common}>
          <ellipse cx="12" cy="5.5" rx="7" ry="2.5" />
          <path d="M5 5.5v13c0 1.4 3.1 2.5 7 2.5s7-1.1 7-2.5v-13M5 12c0 1.4 3.1 2.5 7 2.5s7-1.1 7-2.5" />
        </g>
      );
    case 'loadBalancer':
      return (
        <g {...common}>
          <circle cx="12" cy="5" r="2.5" />
          <path d="M12 7.5V12M12 12l-6 6M12 12l6 6M12 12v7" />
        </g>
      );
    case 'dns':
      return (
        <g {...common}>
          <circle cx="12" cy="12" r="8.5" />
          <path d="M3.5 12h17M12 3.5c2.5 2.6 2.5 14.4 0 17M12 3.5c-2.5 2.6-2.5 14.4 0 17" />
        </g>
      );
    case 'cache':
      return (
        <g {...common}>
          <path d="M13 2 5 13h6l-1 9 8-11h-6z" />
        </g>
      );
    case 'image':
      return (
        <g {...common}>
          <path d="M6 3h9l4 4v14H6z" />
          <path d="M15 3v4h4M9 12h7M9 16h7" />
        </g>
      );
    case 'container':
      return (
        <g {...common}>
          <path d="M12 3 20 7.5v9L12 21l-8-4.5v-9z" />
          <path d="M4 7.5 12 12l8-4.5M12 12v9" />
        </g>
      );
    case 'cluster':
      return (
        <g {...common}>
          <rect x="3" y="3" width="8" height="8" rx="1.5" />
          <rect x="13" y="3" width="8" height="8" rx="1.5" />
          <rect x="3" y="13" width="8" height="8" rx="1.5" />
          <rect x="13" y="13" width="8" height="8" rx="1.5" />
        </g>
      );
    case 'pod':
      return (
        <g {...common}>
          <circle cx="12" cy="12" r="8" />
          <circle cx="12" cy="12" r="3" />
        </g>
      );
    case 'api':
      return (
        <g {...common}>
          <path d="M8 6 3 12l5 6M16 6l5 6-5 6M14 4l-4 16" />
        </g>
      );
    case 'test':
      return (
        <g {...common}>
          <path d="M9 3h6M10 3v6l-5 10a1.5 1.5 0 0 0 1.3 2h11.4a1.5 1.5 0 0 0 1.3-2l-5-10V3" />
          <path d="M7.5 15h9" />
        </g>
      );
    case 'file':
      return (
        <g {...common}>
          <path d="M6 3h8l4 4v14H6z" />
          <path d="M14 3v4h4M9 11h6M9 14h6M9 17h4" />
        </g>
      );
    case 'registry':
      return (
        <g {...common}>
          <path d="M4 8l8-4 8 4-8 4z" />
          <path d="M4 12l8 4 8-4M4 16l8 4 8-4" />
        </g>
      );
    case 'class':
      return (
        <g {...common}>
          <rect x="3" y="4" width="18" height="16" rx="1.5" />
          <path d="M3 9h18M3 14h18" />
        </g>
      );
    case 'object':
      return (
        <g {...common}>
          <circle cx="12" cy="12" r="8" />
          <path d="M8.5 10h7M8.5 14h5" />
        </g>
      );
    case 'function':
      return (
        <g {...common}>
          <path d="M14 4h-1.5A2.5 2.5 0 0 0 10 6.5V18a2 2 0 0 1-2 2H7M7 11h7" />
          <path d="M15 13l4 5M19 13l-4 5" />
        </g>
      );
    case 'slot':
      return (
        <g {...common}>
          <rect x="4" y="6" width="16" height="12" rx="2" />
          <path d="M9 6v12" />
        </g>
      );
    case 'model':
      // A chip with a spark: a trained model.
      return (
        <g {...common}>
          <rect x="5" y="5" width="14" height="14" rx="2.5" />
          <path d="M9 2v3M15 2v3M9 19v3M15 19v3M2 9h3M2 15h3M19 9h3M19 15h3" />
          <path d="M12 8.5l1 2.5 2.5 1-2.5 1-1 2.5-1-2.5-2.5-1 2.5-1z" />
        </g>
      );
    case 'tool':
      return (
        <g {...common}>
          <path d="M14.5 6.5a4 4 0 0 0-5.3 5.3L3.5 17.5a1.4 1.4 0 0 0 0 2l1 1a1.4 1.4 0 0 0 2 0l5.7-5.7a4 4 0 0 0 5.3-5.3l-2.5 2.5-2.3-.5-.5-2.3z" />
        </g>
      );
    default:
      return (
        <g {...common}>
          <rect x="4" y="4" width="16" height="16" rx="3" />
        </g>
      );
  }
}
