import type { Experiment, Frame, Values } from '../types'
import './instrument.css'

type Props = { model: Experiment; input: Values; frame: Frame; index: number }

function EvidenceTrail({frames,index}: {frames:Frame[];index:number}) {
  // Read only the stages already visited. A missing excerpt on one stage
  // must remain visible even if the writer later invents its citation.
  const stages = [
    ['Source','Approved documents'],['Index','Indexed rules'],['Ranked','Ranking'],
    ['Selected','Retrieved'],['Context','Context'],['Reply','Reply'],
  ] as const
  const fields = [0,1,2,2,3,4]
  return <figure className="agent-instrument">
    <figcaption>Follow R2 · the current 30-day return rule</figcaption>
    <ol className="agent-evidence">
      {stages.map(([stage,key],n)=>{
        const position = fields[n]!
        const value = frames[position]?.state[key]
        const seen = value !== undefined
        const found = seen && String(value).includes('R2')
        const conflict = found && String(value).includes('R3')
        const quoted = stage==='Reply' && found && !String(value).includes('30 days')
        const note = !seen ? 'Waiting' : conflict ? 'Conflict' : quoted ? 'Misquoted' : found ?
          stage==='Reply' ? 'Cited' : 'Present' : stage==='Reply'?'No R2 citation':'Missing'
        const good = found && !conflict && !quoted
        return <li key={key} data-mark={seen ? good?'verified':'attention':'later'} aria-current={position===index?'step':undefined}>
          <svg viewBox="0 0 42 42" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
            <path d="M6 4h16l8 8v23H6zM22 4v8h8M11 17h13M11 22h10M11 27h6"/>
            <circle cx="29" cy="29" r="10" fill="#0b1930"/>
            {seen ? good ? <path d="M24 29l3 3 6-7"/> : <path d="M29 23v8m0 2v2"/> : <path d="M25 29h8"/>}
          </svg>
          <span>{stage}</span><b>{note}</b>
        </li>
      })}
    </ol>
  </figure>
}

function Records({frames}:{frames:Frame[]}) {
  const observed = Object.assign({}, ...frames.map(f=>f.state)) as Frame['state']
  const evidence = observed['Confirmed delivery evidence']
  const recovered = frames.some(f=>f.actor==='Recovery')
  const receipts = recovered ? observed['Delivered notices'] : evidence
  return <figure className="agent-instrument">
    <figcaption>Booking audit · one notice for B71 only</figcaption>
    <div className="agent-tickets">
      {['B71','B72'].map(id=>{
        const pending=observed[id]==='Pending'
        const changedCorrectly = id==='B71' ? !pending : pending
        const known = receipts!==undefined && receipts!=='Unknown'
        const count = String(receipts).split(', ').filter(recipient=>recipient===id).length
        const matches = changedCorrectly && count===(id==='B71'?1:0)
        const delivery = receipts===undefined?'Awaiting evidence':!known?'Delivery unknown':count===1?'1 notice':count+' notices'
        return <div key={id} data-mark={known ? matches?'verified':'attention':'later'}>
          <span className="agent-ticket-title">
            <svg viewBox="0 0 32 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
              <path d="M2 3h28v6a3 3 0 0 0 0 6v6H2v-6a3 3 0 0 0 0-6zM7 9h10M7 14h7"/>
              <path d="M22 3v18" strokeDasharray="3 2"/>
            </svg>
            <b>{id}</b>{observed[id]}
          </span>
          <span className="agent-mail">
            {Array.from({length:Math.max(count,1)},(_,n)=><svg key={n} viewBox="0 0 28 22" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
              <path d="M2 2h24v18H2zM2 2l12 10L26 2" strokeDasharray={count ? undefined:'3 2'}/>
            </svg>)}
            {delivery}
          </span>
          {known&&<b>{matches?'Matches request':'Check mismatch'}</b>}
        </div>
      })}
    </div>
  </figure>
}

export function Instrument({model,input,frame,index}:Props) {
  if(model.id!=='rag-diagnosis' && model.id!=='state-verification') return null
  const frames = [...model.run(input).frames.slice(0,index),frame]
  return model.id==='rag-diagnosis'?<EvidenceTrail frames={frames} index={index}/>:<Records frames={frames}/>
}
