import { useEffect, useRef, useState } from 'react';
import { useMediaQuery } from '../lib/useMediaQuery';
import { Icon } from './Icons';
import stack from '../assets/web-stack.webp';
import smallStack from '../assets/web-stack-small.webp';

const layers = [
  { name: 'Browser', icon: 'monitor', detail: 'The browser on your device asks for a page and displays the result.' },
  { name: 'Web server', icon: 'server', detail: 'The server runs the website’s code. Here, it looks up the courses you can take.' },
  { name: 'Database', icon: 'data', detail: 'The database stores course records and returns the ones the server requests.' },
] as const;

const steps = [
  ['Send a request', 'What happens when you open a website?'],
  ['Return the page', 'The internet carries your request to the server. It looks up courses in the database.'],
  ['Stop the server', 'The server sends the page back. Your browser displays the courses.'],
  ['Restart the server', 'The server is offline. A new request cannot reach the courses.'],
] as const;

// All drawing coordinates use the same 3:2 projection as the illustration.
const connectors = [
  'M 443,61 H 420 Q 412,61 407,66 L 389,84',
  'M 137,163 H 154 Q 164,163 170,169 L 191,188',
  'M 462,282 H 439 Q 430,282 424,276 L 409,261',
];
const stops = [[389,84], [191,188], [409,261]] as const;
const wires = [
  'M30 166 88 191V207L161 239', 'M60 264 129 264 191 238', 'M73 311 112 311 188 277',
  'M591 162 513 195 513 208 446 237', 'M582 305 505 270H467', 'M532 343 475 343 400 308',
];
// Front edge of each circuit plane, matched to the surrounding optical traces.
const planes = [
  'M132 115Q130 123 142 127L292 190Q300 194 308 190L458 127Q469 122 468 115',
  'M133 187Q131 194 143 200L292 262Q300 266 308 262L458 200Q469 196 468 187',
  'M127 249Q126 258 139 264L292 329Q300 333 308 329L463 263Q475 258 473 249',
];

const journeys = [
  '', 'M389 84 L432 103 432 139 300 195 191 149V188L191 220 300 267 409 220V261',
  'M409 261V220 L300 267 191 220V188L191 149 300 195 432 139V103L389 84', 'M389 84 L432 103 432 139 300 195 191 149V188',
];

/** A three-tier course website simulation, separate from the static site being viewed. */
export function NetworkPreview() {
  const [step, setStep] = useState(0);
  const [inspected, inspect] = useState<number>();
  const figure = useRef<HTMLElement>(null);
  const reduced = useMediaQuery('(prefers-reduced-motion: reduce)');
  const [paused, pause] = useState(false);
  const [visible, setVisible] = useState(true);
  useEffect(() => {
    if (!figure.current || !window.IntersectionObserver) return;
    const observer = new IntersectionObserver(([entry]) => setVisible(!!entry?.isIntersecting));
    observer.observe(figure.current);
    return () => observer.disconnect();
  }, []);
  const [action, caption] = steps[step]!;
  const down = step === 3;
  const selected = inspected ?? [undefined, 2, 0, 1][step];
  return (
    <figure ref={figure} className="network-preview" data-paused={paused || !visible} data-step={step} aria-label="Interactive web request simulation">
      <div className="network-stage">
        <img src={stack} srcSet={smallStack + ' 720w, ' + stack + ' 1200w'} sizes="(max-width: 760px) 100vw, 700px"
          width="1200" height="800" alt="" loading="lazy" decoding="async" fetchPriority="low" />
        <svg className="network-scene" viewBox="0 0 600 400" role="img" aria-label="A browser requests a course page from a web server. The server reads the course list from a database.">
          <defs>
            <radialGradient id="signal"><stop stopColor="white"/><stop offset=".24" stopColor="currentColor"/><stop offset="1" stopColor="currentColor" stopOpacity="0"/></radialGradient>
          </defs>
          <g fill="none" strokeLinecap="round" strokeLinejoin="round">
            {!down && <g className="current-lines">
              {wires.map((d,i) => <path className="fibre" key={i} d={d} pathLength="100" />)}
              {[158,201,300,398,441].map(x => {
                const y = 129 + (142 - Math.abs(x - 300)) * .46;
                return <path key={x} className="port-light" d={`M${x} ${y}v132`} pathLength="100"/>;
              })}
            </g>}
            {planes.map((d, i) => <path key={d} d={d} pathLength="100"
              className={'rim tier-' + i} data-selected={selected === i} />)}
            {connectors.map((d,i) => (
              <g key={i} className={'stack-link tier-' + i} data-selected={i === selected}>
                <path d={d} stroke="currentColor"/>
                <circle cx={stops[i]![0]} cy={stops[i]![1]} r="12" fill="url(#signal)" opacity=".7"/>
                <circle cx={stops[i]![0]} cy={stops[i]![1]} r="3.2" stroke="#fff" fill="currentColor" />
              </g>
            ))}
            {step !== 0 && <g key={step} className="trip">
              <path d={journeys[step]} className="trail" stroke="currentColor" strokeWidth="3" pathLength="100" />
              <path d={journeys[step]} className="message" stroke="#fff" strokeWidth="6" pathLength="100" />
            </g>}
          </g>
          {down && <g transform="translate(300 214)" stroke="#ffc3cb" strokeWidth="2.5" strokeLinecap="round">
            <circle fill="#941e42" r="15"/><path d="M-5 -5 5 5M-5 5 5-5"/>
          </g>}
        </svg>
        {layers.map((layer,i) => (
          <button key={layer.icon} type="button" className={'stack-label tier-' + i} aria-pressed={inspected === i}
            title={layer.detail} data-selected={i === selected} onClick={() => inspect(i === inspected ? undefined : i)}>
            <Icon name={layer.icon} />{i === 1 && down ? 'Offline' : layer.name}
          </button>
        ))}
      </div>
      <figcaption>
        <div className="sim-tools">
          <button type="button" className="sim-step" onClick={() => { inspect(undefined); setStep((step + 1) % steps.length); }}>
            <Icon name={down ? 'refresh' : 'play'}/>{action}
          </button>
          {!reduced &&
            <button type="button" aria-label={paused ? 'Resume motion' : 'Pause motion'} title={paused ? 'Resume motion' : 'Pause motion'}
              className="sim-reset motion-toggle" onClick={() => pause(!paused)}>
              <Icon name={paused ? 'play' : 'pause'} />
            </button>}
          {(step !== 0 || inspected !== undefined) &&
            <button type="button" aria-label="Reset simulation" className="sim-reset" onClick={() => { setStep(0); inspect(undefined); }}><Icon name="refresh"/></button>}
        </div>
        <span aria-live="polite" className={step === 0 && inspected === undefined ? 'visually-hidden' : 'sim-caption'}>
          {inspected === undefined ? caption : down && inspected === 1 ? 'The web server is offline. Restart it to accept requests again.' : layers[inspected]!.detail}
        </span>
      </figcaption>
    </figure>
  );
}
