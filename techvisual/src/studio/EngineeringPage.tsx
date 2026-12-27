import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { LevelBadge, PageHeader } from '../components/ui';
import { useDocumentHead } from '../lib/useDocumentHead';
import { groups, intro, modules, studio, studioHead } from './catalog';
import { tracks } from './paths';
import { applied } from './titles';
import { useStudioProgress } from './progress';
import './engineering.css';

function Forecast(){
  const [k,attempts]=useState(3);
  const all=100*0.75**k;
  const any=100*(1-0.25**k);
  return <div className="eng-hero">
    <div>
      <small>FIRST EXPERIMENT · REPEATED SUCCESS</small>
      <h2>Would you trust this agent every time?</h2>
      <p>It succeeds on 75% of individual tasks. Try a different number of runs. Assume each run has the same chance and one result never affects another.</p>
      <div className="eng-row"><label>Runs <select value={k} onChange={e=>attempts(Number(e.target.value))}>
        {[1,2,3,4,5,6,7,8].map(n=><option key={n}>{n}</option>)}
      </select></label><Link className="btn" to="/engineering/pass-at-k">Explore the calculation</Link></div>
    </div>
    <div aria-live="polite">
      <small>AT LEAST ONE SUCCEEDS</small>
      <div className="eng-meter"><strong>{any.toFixed(2)}%</strong><svg aria-hidden="true" viewBox="0 0 300 7"><rect width="300" height="7"/><rect width={3*any} height="7"/></svg></div>
      <small>EVERY RUN SUCCEEDS</small>
      <div className="eng-meter"><strong>{all.toFixed(2)}%</strong><svg aria-hidden="true" viewBox="0 0 300 7"><rect width="300" height="7"/><rect width={3*all} height="7"/></svg></div>
      <p>{k===1?'One try makes the two requirements identical.':Array(k).fill('0.75').join(' × ')+' gives the chance of an unbroken run.'}</p>
    </div>
  </div>;
}
export default function Engineering(){
  const head=studioHead();
  useDocumentHead(head);
  const {hash}=useLocation();
  useEffect(()=>{ if(hash)document.getElementById(hash.slice(1))?.scrollIntoView(); },[hash]);
  const {done}=useStudioProgress();
  const [filter,choose]=useState('');
  const [query,search]=useState('');
  const visible=modules.filter(m=>(!filter||filter===m.group) && [m.title,m.summary,...m.concepts,...Object.keys(m.study)].join(' ').toLowerCase().includes(query.trim().toLowerCase()));
  return <article className="eng">
    <PageHeader title={studio.name} intro={<p>{intro}</p>} crumbs={head.breadcrumbs}/>
    <nav className="eng-row" aria-label="Studio sections">
      <a href="#experiments">{modules.length} experiments</a><a href="#specializations">{tracks.length} specializations</a>
      <a href="#cases">{applied.filter(a=>a.kind==='case').length} investigations</a><a href="#projects">{applied.filter(a=>a.kind==='project').length} projects</a>
    </nav>
    <Forecast/>
    <section id="experiments">
      <h2>Experiments</h2>
      <p>New to code? <Link to="/engineering/execution-scope">Trace your first function</Link>. Each experiment includes a simulation, a knowledge check and an interview prompt.</p>
      <div className="eng-row">
        <label>Subject <select value={filter} onChange={e=>choose(e.target.value)}><option value="">All subjects</option>
          {Object.entries(groups).map(([id,name])=><option value={id} key={id}>{name}</option>)}</select></label>
        <label>Find an experiment <input type="search" value={query} maxLength={90} onChange={e=>search(e.target.value)}/></label>
        <span role="status">{visible.length} results</span>
      </div>
      {Object.entries(groups).map(([id,name])=>{
        const row=visible.filter(m=>m.group===id);
        return row.length>0 && <section key={id}><h3>{name}</h3>
          <div className="eng-grid">{row.map(m=><Link className="eng-card" key={m.id} to={'/engineering/'+m.id}>
            <small>{m.level} · {m.minutes} min</small><strong>{m.title}</strong><span>{m.summary}</span>
            <span className="eng-mark">{done.includes('lab:'+m.id)?'✓ Validated':'Run experiment'} · {done.includes('check:'+m.id)?'✓ Passed':'Check knowledge'}</span>
          </Link>)}</div>
        </section>;
      })}
    </section>
    <section id="specializations">
      <h2>Learning specializations</h2>
      <p>Extend a career path with a sequence of shared labs, an investigation and a capstone. Job titles vary by company.</p>
      <div className="eng-grid">{tracks.map(t=><Link className="eng-card" key={t.id} to={'/specializations/'+t.id}>
        <strong>{t.title}</strong><span>{t.summary}</span><small>{t.modules.length} experiments</small>
      </Link>)}</div>
    </section>
    {(['case','project'] as const).map(kind=><section id={kind==='case'?'cases':'projects'} key={kind}>
      <h2>{kind==='case'?'Investigate a workplace incident':'Build a portfolio project'}</h2>
      <div className="eng-grid">{applied.filter(a=>a.kind===kind).map(a=><Link className="eng-card" key={a.path} to={a.path}>
        {a.level && <span><LevelBadge level={a.level}/></span>}<strong>{a.title}</strong><span>{a.summary}</span><small>{a.minutes} min {done.includes(kind+':'+a.id)?'· ✓ Complete':''}</small>
      </Link>)}</div>
    </section>)}
  </article>;
}
