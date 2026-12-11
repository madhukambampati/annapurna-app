import { useState } from 'react';
import { Icon } from './Icons';

const steps = [
  ['Send a request', 'What happens when you open a website?'],
  ['Return the page', 'The internet carries your request to a server.'],
  ['Stop the server', 'The server sends the page back to your laptop.'],
  ['Restart the server', 'The server is offline. A new request gets no page.'],
] as const;

/** A simplified round trip. The dotted route is the network, the moving light is the message. */
export function NetworkPreview() {
  const [step, setStep] = useState(0);
  const [action, caption] = steps[step]!;
  const down = step === 3;
  return (
    <figure className="network-preview" data-step={step}>
      <svg className="network-scene" viewBox="0 0 520 289" role="img" aria-label="Simulation of a laptop reaching a website through the internet and a web server">
        <defs>
          <linearGradient id="case" x2="1" y2="1"><stop stopColor="#e6f8ff"/><stop offset=".55" stopColor="#92c2ee"/><stop offset="1" stopColor="#528ed1"/></linearGradient>
          <linearGradient id="front" x2="0" y2="1"><stop stopColor="#245aa2"/><stop offset="1" stopColor="#112b59"/></linearGradient>
          <linearGradient id="rack" x2="1" y2="0"><stop stopColor="#214984"/><stop offset="1" stopColor="#4079c2"/></linearGradient>
          <linearGradient id="mist" x2=".3" y2="1"><stop stopColor="#e3ffff"/><stop offset="1" stopColor="#57e5dc"/></linearGradient>
          <linearGradient id="glass" x2="1" y2="1"><stop stopColor="#0b1b39"/><stop offset="1" stopColor="#194977"/></linearGradient>
          <pattern id="isogrid" width="72" height="36" patternUnits="userSpaceOnUse"><path d="M0 0 72 36M0 36 72 0" stroke="#85d6ff" strokeOpacity=".14" fill="none"/><circle cx="36" cy="18" r="1.5" fill="#5fd9f0" opacity=".4"/></pattern>
          <radialGradient id="fade"><stop offset=".5" stopColor="white"/><stop offset="1" stopColor="white" stopOpacity="0"/></radialGradient>
          <mask id="grid-mask"><ellipse cx="260" cy="150" rx="268" ry="150" fill="url(#fade)"/></mask>
          <filter id="halo" x="-80%" width="260%" y="-80%" height="260%"><feGaussianBlur stdDeviation="5"/></filter>
          <path id="wire" d="M131 184 245 126Q260 118 275 126L418 197"/>
        </defs>
        <rect width="520" height="289" mask="url(#grid-mask)" fill="url(#isogrid)"/>
        <g fill="none" stroke="#37ead8">
          <use href="#wire" strokeWidth="7" opacity=".45" filter="url(#halo)"/>
          <use href="#wire" strokeWidth="2.5" strokeDasharray="6 5"/>
          <path d="M24 154 118 107 158 127M339 122 388 98 490 149M202 238 260 267 330 232" opacity=".42"/>
        </g>
        {[0,1,2].map(i => <g key={i} transform={`translate(0 ${-i*10})`}>
          <path d="M205 123 260 96 315 123 260 151Z" fill="#113562" stroke="#38dddf" opacity={0.45 + i*.25}/>
        </g>)}
        <g transform="translate(0 -5)">
          <path d="M220 107a22 22 0 0 1-3-44 36 36 0 0 1 69-7 26 26 0 0 1 7 51Z" fill="#199eaf" stroke="#3bdcce" strokeWidth="2"/>
          <path d="M217 100a22 22 0 0 1-3-44 36 36 0 0 1 69-7 26 26 0 0 1 7 51Z" fill="url(#mist)" stroke="#d2ffff" strokeWidth="2"/>
          <path d="M241 83V59m-8 8 8-8 8 8m17-10v24m-8-8 8 8 8-8" fill="none" stroke="#0b7189" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"/>
        </g>
        <g transform="translate(55 62)" strokeLinejoin="round">
          <path d="M14 18 24 13 118 58 122 143 114 148 14 100Z" fill="#72a3df" stroke="#94c5ff" strokeWidth="2"/>
          <path d="M14 18 114 65 115 148 14 100Z" fill="#061b3c" stroke="#aedaff" strokeWidth="3"/>
          <g transform="matrix(1 .47 0 1 20 28)">
            <rect width="88" height="66" rx="2" fill="url(#glass)"/>
            {[0,1,2].map(i=><circle key={i} cx={6+i*5} cy="5" r="1.5" fill={['#fda4af','#fcd34d','#42edde'][i]}/>)}
            {down ? <path d="m36 26 16 16m0-16L36 42" stroke="#ff8792" strokeWidth="4"/> : step === 2 ?
              <g fill="#4dd7db"><rect x="6" y="13" width="76" height="25" rx="2"/><rect x="6" y="42" width="36" height="17" rx="2"/><rect x="46" y="42" width="36" height="17" rx="2"/></g> :
              <g fill="none" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" stroke="#54e7d7"><path d="m33 26-11 10 11 10m22-20 11 10-11 10"/><path d="M48 20 40 52" stroke="#ffca5e"/></g>}
          </g>
          <path d="M-42 128 59 176 115 148V155L59 183-42 135Z" fill="#5085bf" stroke="#7fb3f3"/>
          <path d="M14 100 115 148 59 176-42 128Z" fill="url(#case)" stroke="#c5e7ff" strokeWidth="1.5"/>
          <g transform="matrix(1 .475 -1 .5 15 105)" fill="#193d6a">
            {[0,1,2,3].map(row => <g key={row}>
              {Array.from({length: 10}, (_, col) => <rect key={col} x={col*9} y={row*7} width="7" height="5" rx="1.2"/>)}
            </g>)}
            <rect x="32" y="31" width="26" height="14" rx="2" opacity=".38"/>
          </g>
        </g>
        <g transform="translate(342 78)" strokeLinejoin="round">
          {[2,1,0].map(i=><g key={i} transform={`translate(0 ${i*31})`}>
            <path d="M0 30 64 0 140 35 76 66Z" fill="url(#case)" stroke="#a5d7ff" strokeWidth="1.6"/>
            <path d="M76 66 140 35V62L76 94Z" fill="url(#rack)" stroke="#76ace2"/>
            <path d="M0 30 76 66V94L0 58Z" fill="url(#front)" stroke="#72b8ed" strokeWidth="1.4"/>
            <g transform="matrix(1 .47 0 1 6 40)">
              <rect width="64" height="12" rx="4" fill="#081e42"/>
              <circle cx="7" cy="6" r="3.3" fill={down ? '#ff838d' : '#45ead1'}/>
              <circle cx="17" cy="6" r="2.3" fill="#fcd179"/>
              <path d="M33 6h25" stroke="#5484ba" strokeWidth="2"/>
            </g>
            <path d="m89 71 40-20" stroke="#5d9de4" strokeWidth="3"/>
          </g>)}
        </g>
        <g fill="#ecfcff" fontSize="14" fontWeight="600" textAnchor="middle">
          <text x="257" y="168">Internet</text><text x="111" y="275">Laptop</text><text x="415" y="262">Web server</text>
        </g>
        <g fill="#ffc851"><circle cx="180" cy="159" r="4"/><circle cx="319" cy="148" r="4"/></g>
        {step > 0 && <g key={step} className="packet">
          <circle r="10" fill="#ffcb60" filter="url(#halo)"/><circle r="5" fill="#fff5c1" stroke="#ffbf35" strokeWidth="2"/>
        </g>}
      </svg>
      <figcaption><span aria-live="polite"><small>Network simulation</small>{caption}</span>
        <button type="button" onClick={() => setStep((step + 1) % steps.length)}><Icon name="play"/>{action}</button>
      </figcaption>
    </figure>
  );
}
