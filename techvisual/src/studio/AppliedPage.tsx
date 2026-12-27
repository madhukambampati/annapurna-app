import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { LevelBadge, PageHeader } from '../components/ui';
import { useDocumentHead } from '../lib/useDocumentHead';
import NotFoundPage from '../pages/NotFoundPage';
import { incidents, type Incident } from './cases';
import { projects, starter, type Project } from './projects';
import { modules } from './catalog';
import { activityHead, applied, type Activity, type Kind } from './titles';
import { useStudioProgress } from './progress';
import { tracks } from './paths';
import './engineering.css';

export default function Applied({kind}:{kind:Kind}){
  const {id}=useParams();
  const item=applied.find(a=>a.id===id&&a.kind===kind);
  return item ? <ActivityPage key={item.path} item={item}/> : <NotFoundPage/>;
}

function ActivityPage({item:a}:{item:Activity}){
  const head=activityHead(a);
  useDocumentHead(head);
  const role=tracks.find(t=>t.id===a.id);
  const workplace=a.kind==='case';
  const p=projects[a.id]!;
  const incident=incidents[a.id]!;
  const system=workplace?incident.system:p.system;
  return <article className="eng">
    <PageHeader title={a.title} crumbs={head.breadcrumbs} eyebrow={(workplace?'Simulated workplace':'Portfolio project')+' · '+a.minutes+' min'}
      intro={<>{a.level && <LevelBadge level={a.level}/>}<p>{a.summary}</p></>}/>
    {workplace && <details className="eng-panel">
      <summary>Case glossary · {incident.terms.length} terms</summary>
      <dl>{incident.terms.map(([term,meaning])=>
        <div key={term}><dt><strong>{term}</strong></dt><dd>{meaning}</dd></div>
      )}</dl>
    </details>}
    <section>
      <h2>System map</h2>
      <ol className="eng-map">{system.map(s=><li key={s}>{s}</li>)}</ol>
      <p>Follow one request from left to right or top to bottom. All records are fictional and local.</p>
    </section>
    {workplace?<Investigate id={a.id} data={incident}/>:<Build data={p} item={a}/>}
    <div className="eng-row">
      {role && <Link to={'/specializations/'+role.id}>Back to {role.title}</Link>}
      <Link to={'/engineering#'+(workplace?'cases':'projects')}>All {workplace?'investigations':'projects'}</Link>
    </div>
  </article>;
}

function Investigate({id,data:d}:{id:string;data:Incident}){
  const {done,complete}=useStudioProgress();
  const key='case:'+id;
  const [seen,inspect]=useState<string[]>([]);
  const [cause,pick]=useState(-1);
  const [action,choose]=useState(-1);
  const [judged,judge]=useState(false);
  const [hints,setHints]=useState(0);
  const [review,show]=useState(done.includes(key));
  const evidence=[['Service log',d.log],['Metrics',d.metrics],['Record inspection',d.record]];
  const causeCorrect=cause===d.cause;
  const responseCorrect=action===d.safe;
  const correct=causeCorrect && responseCorrect;
  return <>
    <section className="eng-panel">
      <h2>What happened?</h2>
      <p>You are on call. Your team needs you to investigate a problem and recommend a safe first action.</p>
      <p>{d.ticket}</p>
      <p>Inspect the three evidence sources before choosing a response. Look for a contradiction between the report and the records.</p>
      {evidence.map(([label,value])=><details key={label} onToggle={e=>{
        if(e.currentTarget.open)inspect(prev=>prev.includes(label!)?prev:[...prev,label!]);
      }}><summary>{label}{seen.includes(label!)?' · reviewed':''}</summary><pre>{value}</pre></details>)}
      <p role="status">{seen.length} of 3 sources inspected</p>
      {!review && <>
        <div aria-live="polite">
          {d.hints.slice(0,hints).map((hint,i)=><p key={hint}><strong>Hint {i+1}</strong> · {hint}</p>)}
        </div>
        {hints<d.hints.length && <button className="btn" type="button" onClick={()=>setHints(hints+1)}>
          {hints ? 'Show next hint' : 'Show a hint'}
        </button>}
        {[d.suspects,d.responses].map((list,n)=><fieldset disabled={seen.length!==3} key={n}>
          <legend>{n?'What is your first safe response?':'What best explains the evidence?'}</legend>
          {list.map(([text],i)=><label key={text}><input type="radio" name={'decision'+n} checked={(n?action:cause)===i}
            onChange={()=>{(n?choose:pick)(i);judge(false);}}/>{text}</label>)}
        </fieldset>)}
        <button className="btn btn--primary" disabled={cause<0||action<0} onClick={()=>{
          judge(true);
          if(correct){complete(key);show(true);}
        }}>Submit incident decision</button>
      </>}
      {judged&&!correct && <div role="status" aria-atomic="true">
        <p><strong>Cause · {causeCorrect?'Correct':'Incorrect'}</strong> — {d.suspects[cause]![1]}</p>
        <p><strong>Response · {responseCorrect?'Correct':'Incorrect'}</strong> — {d.responses[action]![1]}</p>
        <p>{causeCorrect?'Keep the cause and reconsider the response.':responseCorrect?'Keep the response and reconsider the cause.':'Review the evidence and try both choices again.'}</p>
      </div>}
    </section>
    {review && <section className="eng-panel" aria-label="Incident review">
      <p role="status">✓ Solved · review debrief</p><h2>Post-incident review</h2>
      <h3>Cause</h3><p>{d.suspects[d.cause]![1]}</p>
      <h3>First response</h3><p>{d.responses[d.safe]!.join('. ')}</p>
      <h3>Prevention</h3><p>{d.prevention}</p><h3>Prove recovery</h3><p>{d.verify}</p>
      <label>Write a blameless update for support. Include the impact, known facts and next verification.
        <textarea rows={4} maxLength={1800} placeholder="Private practice. Cleared when you leave."/></label>
      <div className="eng-row">
        <Link to={'/engineering/'+d.module}>Rehearse the repair</Link>
        <button className="btn" onClick={()=>{show(false);judge(false);pick(-1);choose(-1);setHints(0);}}>Try again</button>
      </div>
    </section>}
  </>;
}

function download(name:string,body:string){
  const url=URL.createObjectURL(new Blob([body],{type:'text/plain'}));
  const link=document.createElement('a');
  link.href=url;link.download=name;link.click();
  window.setTimeout(()=>URL.revokeObjectURL(url),10000);
}
function Build({item,data:p}:{item:Activity;data:Project}){
  const {done,complete}=useStudioProgress();
  const [outputs,write]=useState<string[]>([]);
  const [checked,check]=useState(false);
  const [notes,note]=useState('');
  const [accepted,confirm]=useState(false);
  const key='project:'+item.id;
  const validated=p.modules.every(id=>done.includes('lab:'+id));
  const passes=p.tests.every(([,want],i)=>outputs[i]?.trim().toUpperCase()===want.toUpperCase());
  const template=['# '+item.title,'## Problem',item.summary,'## Contract',p.rule,'## Constraints',p.limit,
    '## Components',p.system.join(' → '),'## Expected outputs to verify',...[...p.tests,...p.edgeCases].map(([input,want])=>JSON.stringify(input)+' → '+want),
    '## Failure, repair and remaining risks',notes,'## Interview discussion',p.question].join('\n\n');
  const filename=item.id+'.mjs';
  return <>
    <section className="eng-panel">
      <h2>1. Agree on the outcome</h2>
      <p>{p.rule}</p><p><strong>Operational constraint. </strong>{p.limit}</p>
      <h3>Practise the two building blocks</h3>
      <p>Validate both simulations. Take a before and after snapshot of the evidence you would show a reviewer.</p>
      <ul>{p.modules.map(id=><li key={id}><Link to={'/engineering/'+id}>{modules.find(m=>m.id===id)!.title}</Link> {done.includes('lab:'+id)?'✓ Validated':''}</li>)}</ul>
    </section>
    <section className="eng-panel">
      <h2>2. Build a decision function</h2>
      <p>Work through the rules on this page without installing anything. To build an independent JavaScript version, download the starter. It deliberately fails until you implement the decision.</p>
      <ol>{p.build.map(s=><li key={s}>{s}</li>)}</ol>
      <p>The download tests your function against three worked examples and {p.edgeCases.length} extra {p.edgeCases.length===1?'case':'cases'}. Add one failure of your own.</p>
      <button className="btn" onClick={()=>download(filename,starter(p))}>Download JavaScript starter and tests</button>
      <details><summary>Run locally or inspect the code</summary>
        <p>With Node.js 22 or newer installed, open the downloaded file in a text editor. Replace the throw statement with your rules. In a terminal in that folder run <code>node {filename}</code>. Add a new case before presenting it. The website never executes your code.</p>
        <pre><code>{starter(p)}</code></pre>
      </details>
    </section>
    <section className="eng-panel">
      <h2>3. Predict the acceptance tests</h2>
      <p>Enter the output your function should return for each input. Check the decisions against the rules above. This tests your predictions only.</p>
      {p.tests.map(([input,want,why],i)=><fieldset key={i}>
        <legend>Test {i+1}</legend><pre>{JSON.stringify(input,null,2)}</pre>
        <label>Expected output {i+1} <input type="text" maxLength={36} value={outputs[i]??''} onChange={e=>{
          const update=[...outputs];update[i]=e.target.value;write(update);check(false);
        }}/></label>
        {checked&&<p>{outputs[i]?.trim().toUpperCase()===want.toUpperCase()?'✓ Correct. ':'Recheck. '}{why}</p>}
      </fieldset>)}
      <button className="btn" onClick={()=>check(true)}>Check predictions</button>
      <p role="status">{checked && (passes?'All three predictions match.':'Revise the mismatches and try again.')}</p>
      <details><summary>Worked outputs and reasoning</summary>
        <ol>{p.tests.map(([,want,why],i)=><li key={i}><strong>{want}</strong> · {why}</li>)}</ol>
      </details>
      <details className="eng-extra"><summary>Try the extra cases in the download</summary>
        <p>A solution can pass three examples while missing a business rule. Predict what should happen when one detail changes.</p>
        {p.edgeCases.map(([input,want,reason],i)=><div key={i}>
          <pre>{JSON.stringify(input,null,2)}</pre>
          <details><summary>Check extra case {i+1}</summary>
            <p><strong>{want==='RangeError'?'Throw a RangeError':want}.</strong> {reason}</p>
          </details>
        </div>)}
      </details>
    </section>
    <section className="eng-panel">
      <h2>4. Defend your design</h2>
      <p><strong>Extension. </strong>{p.extension}</p>
      <p><strong>Interview. </strong>{p.question}</p>
      <label>Document a failing case, the change, verification and a remaining limitation.
        <textarea rows={6} maxLength={5000} value={notes} onChange={e=>note(e.target.value)}/></label>
      <p>Only completion is saved. Download your README before leaving. Add your own implementation, evidence and demo before sharing it.</p>
      <button className="btn" onClick={()=>download('README.md',template)}>Download portfolio README</button>
      <label className="eng-tick"><input type="checkbox" checked={accepted} onChange={e=>confirm(e.target.checked)}/>I reviewed my work against the constraints and tried an additional failure.</label>
      <button className="btn btn--primary" disabled={!validated||!checked||!passes||!notes.trim()||!accepted} aria-describedby="requirements"
        onClick={()=>complete(key)}>Record project review</button>
      <p id="requirements" role="status">{done.includes(key)?'✓ Project review saved. Independent implementation is self-reported.':
        'Requires both validated labs, three correct predictions, design notes and your self-review.'}</p>
    </section>
  </>;
}
