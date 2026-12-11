import type { Activity, Glyph, SceneFrame } from './types';

const shapes: Record<Glyph, string> = {
  laptop: 'M5 5h14v11H5zM2 20h20M9 16l-2 4m8-4 2 4M8 8h8m-8 3h5',
  router: 'M4 13h16v7H4zM7 13V4m10 9V4m-9 12h1m3 0h1m3 0h1M2 7l3 2m17-2-3 2',
  rack: 'M5 3h14v18H5zM5 9h14M5 15h14M8 6h1m-1 6h1m-1 6h1m4-12h3m-3 6h3m-3 6h3',
  file: 'M5 3h9l5 5v13H5zm9 0v5h5M8 12h8m-8 3h8m-8 3h5',
  package: 'm3 7 9-4 9 4v10l-9 4-9-4zm0 0 9 4 9-4m-9 4v10m-5-12v8m10-8v8',
  pod: 'm12 2 9 5v10l-9 5-9-5V7zm0 5 5 3v5l-5 3-5-3v-5z',
  gate: 'M4 18V7l8-4 8 4v11M8 18v-5h8v5M2 20h20m-14-9 3 3 5-6',
  table: 'M3 4h18v16H3zM3 9h18m-18 5h18M9 4v16m6-16v16',
  memory: 'M5 5h14v14H5zM8 2v3m4-3v3m4-3v3M8 19v3m4-3v3m4-3v3M2 8h3m-3 4h3m-3 4h3m14-8h3m-3 4h3m-3 4h3',
  gpu: 'M2 5h20v14H2zm4 6a3 3 0 1 0 6 0 3 3 0 1 0-6 0m8-3h5m-5 4h5m-5 3h5M5 19v3m4-3v3m4-3v3',
  tokens: 'M2 5h8v6H2zm12 0h8v6h-8zM8 15h8v6H8z',
};

function Icon({ kind }: { kind: Glyph }) {
  return <svg className="workshop-part__icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d={shapes[kind]} /></svg>;
}

export function Scene({ frame, layout }: { frame: SceneFrame; layout: Activity['layout'] }) {
  return (
    <figure className="workshop-scene" aria-label="Visual simulation">
      {/* Safari drops list semantics when CSS removes list markers. */}
      {/* eslint-disable-next-line jsx-a11y/no-redundant-roles */}
      <ul className={`workshop-scene__parts workshop-scene__parts--${layout}`} role="list">
        {frame.parts.map((part, index) => (
          <li className={`workshop-part workshop-part--${part.kind}`} key={part.id} data-signal={part.signal ?? 'normal'}>
            <div className="workshop-part__head"><Icon kind={part.kind} /><strong>{part.label}</strong></div>
            <p>{part.detail}</p>
            {part.fill !== undefined && <meter min={0} max={100} value={part.fill} aria-label="Model memory percentage of GPU budget" />}
            {Boolean(part.tokens?.length) && (layout === 'tables' ? (
              <table className="workshop-part__rows" aria-label={part.label}>
                <tbody>{part.tokens?.map((item, i) => {
                  const [key, value] = item.split(' · ');
                  return <tr key={`${i}-${item}`}><th scope="row">{key}</th><td>{value}</td></tr>;
                })}</tbody>
              </table>
            ) : (
              // eslint-disable-next-line jsx-a11y/no-redundant-roles -- Preserve list semantics without markers in Safari.
              <ul className="workshop-part__tokens" role="list">
                {part.tokens?.map((item, i) => <li key={`${i}-${item}`}>{item}</li>)}
              </ul>
            ))}
            {frame.packet?.at === index && <span className="workshop-packet" key={frame.packet.label}>{frame.packet.label}</span>}
          </li>
        ))}
      </ul>
      <figcaption data-testid="workshop-result" aria-live="polite" aria-atomic="true">
        <strong>{frame.result}</strong>
        <span>{frame.caption}</span>
      </figcaption>
    </figure>
  );
}
