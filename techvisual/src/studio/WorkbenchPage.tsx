import { firstRun } from './firstRun';
import type { Decision } from './types';
import { lazy } from '../lib/lazy';
import { Suspense, useEffect, useId, useMemo, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { PageHeader, Minutes } from '../components/ui';
import { RangeEndpoints } from '../components/RangeEndpoints';
import { useTimeline, readingTimeMs } from '../engine/react/useTimeline';
import { useSpeakStep, useStepReadAloud } from '../engine/react/useReadAloud';
import { ReadAloudToggle } from '../engine/react/ReadAloud';
import { findLesson, lessonPath } from '../lessons/registry';
import { useDocumentHead } from '../lib/useDocumentHead';
import NotFoundPage from '../pages/NotFoundPage';
import { groups, modules, studioHead, prerequisiteList, nextModule, type Module } from './catalog';
import { useStudioProgress } from './progress';
import { tracks } from './paths';
import type { Control, Experiment, Question, Reading, Run, Values } from './types';
import './engineering.css';

// Lazy boundaries by subject. No lesson text or simulation runtime in the home chunk.
const loaders = import.meta.glob<{ experiments: Experiment[] }>('./{agents,distributed,evals,reliability,product}/index.ts');
// Each instrument is loaded with its subject, never with unrelated routes.
const instruments = {
  agents: lazy(()=>import('./agents/Instrument').then(m=>({default:m.Instrument}))),
  distributed: lazy(()=>import('./distributed/Instrument').then(m=>({default:m.Instrument}))),
  evals: lazy(()=>import('./evals/Instrument').then(m=>({default:m.Instrument}))),
  product: lazy(()=>import('./product/Instrument').then(m=>({default:m.Instrument}))),
  reliability: lazy(()=>import('./reliability/Instrument').then(m=>({default:m.Instrument}))),
};
export default function Workbench(){
  const { id } = useParams();
  const item = modules.find(m=>m.id===id);
  return item ? <Load key={id} item={item}/> : <NotFoundPage/>;
}

function Load({item}:{item:Module}){
  const [guided,guide]=useState(false);
  useEffect(()=>{
    if(guided){
      document.getElementById('lab')?.focus();
      document.getElementById('lab')?.scrollIntoView();
    }
  },[guided]);
  const head = studioHead(item);
  useDocumentHead(head);
  const [loaded, setLoaded] = useState<Experiment|null>();
  const { hash } = useLocation();
  useEffect(()=>{
    let active = true;
    void loaders['./'+item.group+'/index.ts']!().then(pack=>{
      if(active) setLoaded(pack.experiments.find(e=>e.id===item.id) ?? null);
    }).catch(()=>{if(active) setLoaded(null);});
    return ()=>{active=false;};
  },[item]);
  useEffect(()=>{
    if(loaded && hash) document.getElementById(hash.slice(1))?.scrollIntoView();
  },[hash,loaded]);
  const prereqs=prerequisiteList(item.id);
  const next=nextModule(item.id);
  const roles=tracks.filter(t=>t.modules.includes(item.id));
  return <article className="eng">
    <PageHeader title={item.title} eyebrow={groups[item.group]} crumbs={head.breadcrumbs}
      intro={<><p>{item.summary}</p><div className="eng-row"><span className="badge">{item.level}</span><Minutes minutes={item.minutes}/>Local simulation · fictional data</div></>}/>
    {loaded===undefined ? <p role="status">Loading the experiment…</p> : loaded===null ?
      <p role="alert">Couldn’t open this experiment. Check the connection and <a href={head.path}>reload</a>.</p> :
    <>
      <div className="eng-start">
        <div><h2>Why this matters</h2><p>{loaded.purpose}</p><p>{loaded.analogy}</p>
          <h3>One question to start</h3>
          <p>{firstRun[item.id]![0]}</p>
          <div className="eng-row">
            <button className="btn btn--primary" onClick={()=>{
              if(!guided)guide(true);
              else document.getElementById('lab')?.scrollIntoView();
            }}>Walk me through it</button>
            <a href="#lab" onClick={()=>guide(false)}>Try the controls</a>
          </div>
        </div>
        <aside><h3>Before you begin</h3>
          {prereqs.length ? <ul>{prereqs.map(m=><li key={m.id}><Link to={'/engineering/'+m.id}>{m.title}</Link></li>)}</ul> :
          <p>Start here. Use Next step to inspect one event at a time.</p>}
          {item.lessons.length>0 && <details><summary>Related lessons</summary>{item.lessons.map(key=>{
            const l=findLesson(key);
            return l && <p key={key}><Link to={lessonPath(l)}>{l.title}</Link></p>;
          })}</details>}
        </aside>
      </div>
      <details className="eng-panel"><summary>How it works · {loaded.mechanics.length} steps</summary><ol>{loaded.mechanics.map(line=><li key={line}>{line}</li>)}</ol></details>
      <Drills item={item}/>
      <p><strong>At work. </strong>{loaded.example}</p>
      <Playground model={loaded} guided={guided} exit={()=>guide(false)} key={guided?"guided":"independent"}/>
      <section className="eng-start">
        <div><h2>Common mistake</h2><p>{loaded.mistake}</p></div>
        <div><h2>Limits of this model</h2><p>{loaded.tradeoff}</p></div>
      </section>
      <Checks model={loaded}/>
      <details className="eng-panel"><summary>Sources and scope</summary>
        <p>Last reviewed 22 December 2026 · internal review, external review pending. Inputs and outcomes are teaching examples. No live AI or financial services are used.</p>
        <ul>{loaded.sources.map(([label,url])=><li key={url}><a href={url} target="_blank" rel="noopener noreferrer">{label}</a></li>)}</ul>
      </details>
      <h2>Apply it</h2>
      <div className="eng-row">{roles.map(t=><Link key={t.id} to={'/specializations/'+t.id}>{t.title}</Link>)}
        {next && <Link className="btn" to={'/engineering/'+next.id}>Next · {next.title}</Link>}
        <Link to="/engineering">All experiments</Link>
      </div>
    </>}
  </article>;
}

function FieldDecision({data}: {data:Decision}){
  const group=useId();
  const [pick,choose]=useState<number>();
  const best=pick===data.best;
  return <div className="eng-decision">
    <fieldset>
      <legend>Make the call</legend>
      <p id={group+'-context'}>{data.situation}</p>
      {data.options.map(([text],i)=><label key={i}>
        <input type="radio" name={group} aria-describedby={group+'-context'}
          checked={pick===i} onChange={()=>choose(i)}/>{text}
      </label>)}
      <div role="status" aria-atomic="true">{pick!==undefined &&
        <p><strong>{best?'Supported by the evidence. ':'Check the consequence. '}</strong>
          {data.options[pick]![1]}</p>}
      </div>
    </fieldset>
    {best && <details><summary>What if the conditions change?</summary><p>{data.transfer}</p></details>}
  </div>;
}

type DrillsByName = Record<string,[string,string]>;
const lessons=import.meta.glob<DrillsByName>('./*/notes.ts',{import:'notes'});
const choices=import.meta.glob<Record<string,Decision>>('./*/decisions.json',{import:'default'});
function Drills({item}:{item:Module}){
  const [packs,receive]=useState<Record<string,DrillsByName>>({});
  const [decisions,apply]=useState<Record<string,Decision>>({});
  const [failed,fail]=useState(false);
  const subjects=Object.keys(item.study);
  useEffect(()=>{
    let active=true;
    const imports=Array.from(new Set(Object.values(item.study))).map(async key=>{
      const [notes,practice]=await Promise.all([lessons['./'+key+'/notes.ts']!(),choices['./'+key+'/decisions.json']!()]);
      return {key,notes,practice};
    });
    void Promise.all(imports).then(data=>{
      if(!active)return;
      receive(Object.fromEntries(data.map(({key,notes})=>[key,notes])));
      apply(Object.assign({},...data.map(({practice})=>practice)));
    }).catch(()=>{if(active)fail(true);});
    return ()=>{active=false;};
  },[item]);
  if(!subjects.length)return null;
  const count=subjects.filter(label=>decisions[label]).length;
  return <details className="eng-panel"><summary>Learn the terms · {subjects.length} short {subjects.length===1?'exercise':'exercises'}{count>0?' · '+count+(count===1?' decision':' decisions'):''}</summary>
    {count>0&&<p>Try a decision before running the lab. Compare the consequences of each choice. These optional exercises reset when you leave.</p>}
    {failed && <p role="alert">Could not load explanations. Reload when you are connected.</p>}
    {subjects.map(label=>{
      const lines=packs[item.study[label]!]?.[label];
      if(!lines)return null;
      const split=lines[0].includes('?')?-1:lines[1].indexOf('?');
      const prompt=split<0?lines[0]:lines[0]+' '+lines[1].slice(0,split+1);
      const answer=lines[1].slice(split+1);
      return <details className="eng-drill" key={label}>
        <summary>{label}{decisions[label] && <small className="eng-practice-label">Practise</small>}</summary><p>{prompt}</p>
        <details><summary>Check your reasoning</summary><p>{answer}</p></details>
        {decisions[label] && <FieldDecision data={decisions[label]}/>}
      </details>;
    })}
  </details>;
}

function Knob({control:c,value,onChange}:{control:Control;value:number;onChange:(n:number)=>void}){
  const suffix=c.unit ? ' '+c.unit : '';
  return <label className="eng-control"><span>{c.label}</span>
    {c.options ? <select aria-label={c.label} value={value} onChange={e=>onChange(Number(e.target.value))}>
      {c.options.map((t,i)=><option key={i} value={i}>{t}</option>)}
    </select> : <>
      <strong>{value}{suffix}</strong>
      <input type="range" aria-label={c.label} min={c.min??0} max={c.max??100} step={c.step??1} value={value}
        aria-valuetext={value+suffix} onChange={e=>onChange(e.target.valueAsNumber)}/>
      <RangeEndpoints min={c.min??0} max={c.max??100}/>
    </>}
    {c.options && c.options[value]!.length>22 && <small>{c.options[value]}</small>}
    {c.hint && <small>{c.hint}</small>}
  </label>;
}

function Readings({values,previous}:{values:Reading;previous?:Reading}){
  return <dl className="eng-readings">{Object.entries(values).map(([key,n])=>{
    const changed=previous?.[key]!==undefined && previous[key]!==n;
    return <div key={key} data-change={changed}><dt>{key}</dt><dd>{changed && <small><s>{previous[key]}</s> → </small>}{n}</dd></div>;
  })}</dl>;
}

function Outcome({run}:{run:Run}){
  return <section className="eng-outcome" data-tone={run.ok?'ok':'error'}>
    <h3>{run.ok?'Target reached':'Target missed'}</h3><p>{run.result}</p>
    <Readings values={run.metrics}/>
    {/* A wide result table needs a keyboard scroll target inside the viewport. */}
    {/* eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex */}
    {run.table && <div className="eng-table" role="region" aria-label="Results table" tabIndex={0}><table>
      <thead><tr>{run.table.headers.map((s,i)=><th key={i} scope="col">{s}</th>)}</tr></thead>
      <tbody>{run.table.rows.map((row,i)=><tr key={i}>{row.map((cell,j)=><td key={j}>{cell}</td>)}</tr>)}</tbody>
    </table></div>}
  </section>;
}

function Playground({model:m,guided,exit}:{model:Experiment;guided:boolean;exit:()=>void}){
  const [question,reflection]=firstRun[m.id]!;
  const {done,complete}=useStudioProgress();
  const Instrument=instruments[modules.find(item=>item.id===m.id)!.group];
  const [input,set]=useState(m.initial);
  const [speed,pace]=useState(1);
  const [started,begin]=useState(false);
  const [message,notice]=useState('');
  const run=useMemo(()=>m.run(input),[m,input]);
  const {frames}=run;
  const voice=useStepReadAloud();
  const [time,dispatch]=useTimeline(frames.length, i=>readingTimeMs(frames[i]?.why??'',speed),voice.holding);
  const i=Math.min(time.index,frames.length-1);
  const frame=frames[i]!;
  const end=i===frames.length-1;
  useSpeakStep(voice,i,frame.actor+'. '+frame.action+'. '+frame.why);
  function change(v:Values){
    set(v); begin(false); dispatch({type:'restart'}); notice('');
  }
  const visited=frames.slice(0,i+1);
  const key='lab:'+m.id;
  function practise(){
    exit();
    requestAnimationFrame(()=>{
      document.getElementById('lab')?.focus();
      document.getElementById('lab')?.scrollIntoView();
    });
  }
  return <section className="eng-sim" id="lab" tabIndex={-1} aria-labelledby="eng-task-title">
    {guided ? <div className="eng-task">
      <p className="eyebrow">Guided example · no setup</p>
      <h2 id="eng-task-title">{question}</h2>
      <p>Use <strong>Next step</strong> to follow one change at a time. Read the line under the event title for the reason. You can go back with <strong>Previous</strong>.</p>
      <button className="btn" onClick={practise}>Leave walkthrough</button>
    </div> : <>
    <div className="eng-task">
      <p className="eyebrow">Your experiment</p>
      <h2 id="eng-task-title">Predict the outcome</h2>
      <p>{m.task}</p>
      <p>Run the failure first. Watch what changes, adjust the inputs and validate the last step. Restart restores the original inputs.</p>
    </div>
    <div className="eng-row">
      <button className="btn" onClick={()=>change(m.broken)}>Trigger failure</button>
      <button className="btn" onClick={()=>{change(m.initial);pace(1);notice('Restarted with the original inputs.');}}>Restart</button>
      {done.includes(key) && <strong>✓ Lab validated</strong>}
    </div>
    <div className="eng-inputs">{m.controls.map(c=><Knob key={c.key} control={c} value={input[c.key]!} onChange={n=>change({...input,[c.key]:n})}/>)}</div>
    </>}
    <div className="eng-row eng-player">
      <button className="btn" disabled={!i} onClick={()=>dispatch({type:'prev'})}>Previous</button>
      <button className="btn btn--primary" onClick={()=>{
        if(time.playing)voice.pause();else{begin(true);voice.start();voice.resume();}dispatch({type:'toggle'});
      }}>{time.playing?'Pause':end?'Replay':(started||i)?'Resume':'Start'}</button>
      <button className="btn" disabled={end} onClick={()=>dispatch({type:'next'})}>Next step</button>
      <button className="btn" disabled={end} onClick={()=>dispatch({type:'goto',index:frames.length-1})}>Run to end</button>
      <label>Speed <select value={speed} onChange={e=>pace(Number(e.target.value))}>{[0.5,1,1.5,2,4].map(n=><option value={n} key={n}>{n}×</option>)}</select></label>
      <ReadAloudToggle control={voice} label="Read aloud" hint="Listen to each event using a local voice."/>
    </div>
    <div className="eng-trace">
      <div className="eng-sequence" role="group" aria-label="Jump to event">
        {frames.map((f,n)=><button key={n} type="button" onClick={()=>dispatch({type:'goto',index:n})}
          data-event={n+1} aria-current={i===n?'step':undefined} data-tone={n<=i?f.tone:undefined} data-seen={n<=i}>
          <span>{n+1}</span>{f.actor}</button>)}
      </div>
      <div className="eng-event" data-tone={frame.tone}>
        <div aria-live="polite" aria-atomic="true">
          <small>Event {i+1} of {frames.length} · {frame.actor}</small>
          <h3>{frame.action}</h3><p>{frame.why}</p>
        </div>
        <Suspense fallback={<p>Preparing the visual…</p>}><Instrument model={m} input={input} frame={frame} index={i}/></Suspense>
        {frame.code && <pre><code>{frame.code}</code></pre>}
        {frame.bars?.map(({label,value,max},j)=><div className="eng-meter" key={j}>
          <span>{label}</span><strong>{value} / {max}</strong>
          <svg aria-hidden="true" viewBox="0 0 300 7" preserveAspectRatio="none">
            <rect width="300" height="7" rx="3.5"/><rect width={max>0?Math.max(0,Math.min(300,value*300/max)):0} height="7" rx="3.5"/>
          </svg></div>)}
        <Readings values={frame.state} previous={frames[i-1]?.state}/>
        {frame.metrics && <Readings values={frame.metrics} previous={frames[i-1]?.metrics}/>}
      </div>
    </div>
    <details><summary>Event log · {visited.length} recorded</summary>
      <ol>{visited.map((f,j)=><li key={j}><strong>{f.actor}</strong> · {f.action}</li>)}</ol>
    </details>
    {guided && end && <div className="eng-reflection" role="status">
      <h3>What did we learn?</h3><p>{reflection}</p>
      <p>Now try changing one setting. Only your own practice run can earn lab credit.</p>
      <button className="btn btn--primary" onClick={practise}>Try it myself</button>
    </div>}
    {end && <Outcome run={run}/>}
    {!guided && <>
    <div className="eng-row">
      <button className="btn btn--primary" onClick={()=>{
        if(!end)notice('Finish the trace first. Use Next step or Run to end.');
        else if(!run.ok)notice('The target is still unmet. '+run.result);
        else{complete(key);notice('✓ Validated. Now check what you learned.');}
      }}>Validate fix</button>
      <a href="#check">Knowledge check</a>
    </div>
    <div role="status">{message}</div>
    <details><summary>Troubleshoot and compare both outcomes</summary>
      <p>{m.repair}</p><button className="btn" onClick={()=>change(m.fixed)}>Load worked repair</button>
      <Comparison model={m}/>
    </details>
    </>}
  </section>;
}

function Comparison({model}:{model:Experiment}){
  const pair=useMemo(()=>[model.run(model.broken),model.run(model.fixed)],[model]);
  return <div className="eng-comparison">{pair.map((run,i)=><div key={i}>
    <h3>{i?'With the repair':'Failure example'}</h3>
    <p>{run.result}</p><Readings values={run.metrics}/>
  </div>)}</div>;
}

function Checks({model}:{model:Experiment}){
  const [answers,set]=useState<Record<number,number>>({});
  const [explanation,write]=useState('');
  const [show,reveal]=useState(false);
  const {complete,done}=useStudioProgress();
  const key='check:'+model.id;
  const correct=(q:Question,i:number)=>answers[i]===q.answer;
  const score=model.questions.filter(correct).length;
  return <>
    <section id="check" className="eng-panel">
      <p className="eyebrow">Knowledge check · {model.level}</p>
      <h2>What would you expect?</h2>
      {model.questions.map((q,i)=><fieldset key={i}>
        <legend>{i+1}. {q.prompt}</legend>
        {q.options.map((opt,j)=><label key={j}>
          <input type="radio" name={'question'+i} checked={answers[i]===j} onChange={()=>{
            const next={...answers,[i]:j};
            set(next);
            if(model.questions.every((item,n)=>next[n]===item.answer))complete(key);
          }}/>{opt}
        </label>)}
        <div role="status">{answers[i]!==undefined && <p><strong>{correct(q,i)?'Correct. ':'Try again. '}</strong>{q.feedback[answers[i]!]}</p>}</div>
      </fieldset>)}
      <p role="status">{score} of {model.questions.length} correct · {done.includes(key)?'✓ Check passed':'Answer every question correctly to pass.'}</p>
    </section>
    <section id="explain" className="eng-panel">
      <h2>Can You Explain This to Another Engineer?</h2>
      <label>{model.interview.prompt}
        <textarea rows={4} value={explanation} maxLength={3000} placeholder="What would you check first, and why?" onChange={e=>write(e.target.value)}/>
      </label>
      <p>This answer stays on this page. Compare it yourself. It is never auto-graded.</p>
      <button className="btn" aria-expanded={show} disabled={!explanation.trim()} onClick={()=>reveal(!show)}>{show?'Hide':'Compare with'} model answer</button>
      {show && <div><p>{model.interview.answer}</p><p><strong>Trade-off. </strong>{model.tradeoff}</p><h3>Follow-up</h3>{model.interview.followUp}</div>}
    </section>
  </>;
}
