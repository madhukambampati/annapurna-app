import type { Experiment, Frame, Run, Values } from '../types'
import './instrument.css'

type Props = { model: Experiment; input: Values; frame: Frame; index: number }

function Choices({ run, input, index, frame }: Omit<Props, 'model'> & {run: Run}) {
  const opening = run.frames[0]!
  const visited = run.frames.slice(1, -1)
  const labels = opening.state
  const route = frame.state['Intended route']
  const focused = index === 1 && !input.copy ? 'Upload' : route
  return <figure className="product-instrument">
    <figcaption>Project checker · simulated first screen</figcaption>
    <div className="pi-choice-board">
      <div className="pi-choices" data-wrap={input.layout}>
        {['Upload','Sample'].map((key, i) =>
          <div key={key} data-focus={focused === key} data-status={focused === key ? frame.tone : undefined}>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d={i ? 'M4 2h11l5 5v15H4z M14 2v6h6 M8 12h8 M8 16h5' : 'M5 10l7-7 7 7 M12 3v13 M3 15v6h18v-6'}/>
            </svg>
            <span>{i ? labels['Second action'] : labels['First action']}</span>
            <span>{input.privacy ? (i ? 'Uses no personal file' : 'Sends a copy for review') : 'Details after selection'}</span>
          </div>
        )}
      </div>
      <div className="pi-device">{input.layout ? 'Wrapping · keyboard enabled' : 'Fixed row · pointer only'}</div>
    </div>
    <ol aria-label="Visitor outcomes" className="pi-visitors">
      {visited.map((event, i) => {
        const reached = i < index
        return <li key={event.actor} data-status={reached ? event.tone : undefined} aria-current={i + 1 === index ? 'step' : undefined}>
          <span className="pi-number">{i+1}</span>
          <span>{reached ? event.state.Outcome : 'Waiting'}</span>
        </li>
      })}
    </ol>
  </figure>
}

// The shape encodes actual counts. The two outcomes after activation do not form a sequence.
function Funnel({ run, index }: {run: Run; index: number}) {
  const rows = run.table!.rows
  const assigned = Number(rows[0]![1])
  const observed = index === 0 ? 1 : 3
  return <figure className="product-instrument">
    <figcaption>Assigned visitors · verified counts</figcaption>
    <div className="pi-funnel">
      {[1, 2].map(group => {
        const entries = rows.slice(0, 3).map(row => Number(row[group]))
        return <div key={group}>
          <div className="pi-arm">Version {group === 1 ? 'A' : 'B'}</div>
          {entries.map((count, i) => {
            const show = i < observed
            const width = 100 * count / assigned
            const end = i+1 < observed ? 100 * entries[i+1]! / assigned : width
            return <div className="pi-tier" key={i}>
              {show && <svg aria-hidden="true" viewBox="0 0 100 40" preserveAspectRatio="none">
                <polygon points={`${50-width/2},0 ${50+width/2},0 ${50+end/2},40 ${50-end/2},40`} />
              </svg>}
              <span>{rows[i]![0]}</span>
              <span>{show ? count : 'Pending'}</span>
            </div>
          })}
          {index >= 3 && <div className="pi-outcomes">
            {rows.slice(3).map(row => <div key={row[0]}>{row[0]} <b>{row[group]}</b></div>)}
          </div>}
        </div>
      })}
    </div>
    {index === 2 && <div className="pi-audit" data-status={run.frames[2]!.tone}>B report · {run.frames[2]!.state['Reported rate']} reported, {run.metrics['B verified activation']} verified</div>}
    {index >= 3 && <div className="pi-device">Each outcome below activation counts a separate action. A person can do both.</div>}
  </figure>
}

const symbols = [
  'M8 6l-6 6 6 6 M16 6l6 6-6 6 M14 3l-4 18',
  'M2 7l10-5 10 5v10l-10 5-10-5z M2 7l10 5 10-5 M12 12v10 M7 4.5l10 5',
  'M3 6c0-5 18-5 18 0s-18 5-18 0v12c0 5 18 5 18 0V6 M3 12c0 5 18 5 18 0',
  'M4 10h16v12H4z M7 10V7a5 5 0 0 1 10 0v3 M12 15v3'
]
function Coverage({ run, index }: {run: Run; index: number}) {
  const rows = run.table!.rows
  const visited = rows.slice(0, index+1)
  const ran = visited.filter(row => row[2] !== 'Unchecked').length
  const blocked = visited.filter(row => row[2] === 'Block').length
  return <figure className="product-instrument">
    <figcaption>Review coverage · {ran} of {rows.length} checked · {blocked} blocked</figcaption>
    <div className="pi-scan">
      {rows.map(([area, risk, report, seeded], i) => <div key={area} aria-current={index === i ? 'step' : undefined} data-status={i <= index ? run.frames[i]!.tone : undefined}>
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d={symbols[i]}/></svg>
        <span>{area}</span>
        <b>{i <= index ? report : 'Waiting'}</b>
        <span>{index >= rows.length ? `${risk} · ${seeded}` : risk}</span>
      </div>)}
    </div>
    <div className="pi-device">{index >= rows.length ? 'Each finding now includes the known state of this fictional build.' : 'Unchecked areas have no evidence. Reveal the known state at release review.'}</div>
  </figure>
}

export function Instrument({ model, input, frame, index }: Props) {
  if (model.id === 'onboarding') return <Choices run={model.run(input)} input={input} frame={frame} index={index}/>
  if (model.id === 'conversion-funnel') return <Funnel run={model.run(input)} index={index}/>
  if (model.id === 'security-scan') return <Coverage run={model.run(input)} index={index}/>
  return null
}
