import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { PageHeader, ProgressBar } from '../../components/ui';
import { findPath } from '../../data/careers';
import { duration } from '../../data/journey';
import { findLesson, lessonPath } from '../../lessons/registry';
import { useDocumentHead } from '../../lib/useDocumentHead';
import NotFoundPage from '../../pages/NotFoundPage';
import { useProgress } from '../../platform/progress/store';
import { coaching } from './coaching';
import { trackHead, tracks, type Track } from './index';
import { trackPlan, type Activity } from './plan';
import './track.css';

function ActivityRow({ activity: a, current }: {activity: Activity; current?: string}) {
  return (
    <li className="specialty-task">
      <div>
        <div className="small muted">{a.type} · {duration(a.minutes)} · {a.done ? '✓ Complete' : 'To do'}</div>
        <Link aria-current={current === a.href ? 'step' : undefined} to={a.href}>{a.title}</Link>
      </div>
      {a.check && <div className="specialty-check">
        <Link aria-current={current === a.check.href ? 'step' : undefined} to={a.check.href}
          aria-label={(a.check.done ? 'Check passed · Review ' : 'Take check for ') + a.title}>
          {a.check.done ? '✓ Check passed' : 'Take check'}
        </Link>
        <Link to={a.href + '#explain'} aria-label={'Explain ' + a.title}>Explain</Link>
      </div>}
    </li>
  );
}

function Discussion({ id }: {id: string}) {
  const [draft, write] = useState('');
  const [open, toggle] = useState(false);
  const notes = coaching[id]!;
  return (
    <section className="specialty-discussion" aria-labelledby="specialty-interview">
      <p className="eyebrow">Interview practice · optional</p>
      <h2 id="specialty-interview">Can You Explain This to Another Engineer?</h2>
      <label htmlFor="specialty-draft">{notes.question}</label>
      <textarea id="specialty-draft" rows={4} maxLength={3000} autoComplete="off" aria-describedby="specialty-note"
        value={draft} onChange={event => { write(event.target.value); toggle(false); }}/>
      <p id="specialty-note" className="small muted">Write your reasoning first. This draft stays on this page and clears when you leave. Compare the evidence and trade-offs yourself.</p>
      <button className="btn" type="button" aria-expanded={open} disabled={!draft.trim()} onClick={() => toggle(!open)}>
        {open ? 'Hide the model answer' : 'Compare with a model answer'}
      </button>
      {open && <div>
        <p>{notes.answer}</p>
        <p><strong>Follow-up question</strong> · {notes.followUp}</p>
      </div>}
    </section>
  );
}

function EvaluationPrimer() {
  const reading = [
    ['test-design-techniques', 'Choose examples that should pass and examples that should fail.'],
    ['llm-evaluation', 'Learn how to score a reply even when several wordings are acceptable.'],
    ['ai-agent-loop', 'Follow a tool call to check whether the requested action really happened.'],
  ] as const;
  return <details className="specialty-discussion">
    <summary>Optional practice before the first lab</summary>
    <p>An evaluation checks how well a system meets a goal. A test case pairs a request with the result you expect. A grader decides whether the result meets that rule.</p>
    <p>A shop accepts returns for up to 14 days, including day 14. The assistant approves day 13, rejects day 14 and gives no answer for day 15. How many of the three requests got the right answer?</p>
    <details>
      <summary>Check your reasoning</summary>
      <p>One of three. Day 13 is correct. Day 14 should also qualify. Day 15 needs a refusal, so silence misses the goal too. The denominator is the number of requests you planned to check, including the unanswered one.</p>
    </details>
    <p>Explore these lessons if any step felt unfamiliar. They do not change your required task count.</p>
    <ul>{reading.map(([id,goal])=>{
      const lesson = findLesson(id)!;
      return <li key={id}><Link to={lessonPath(lesson)}>{lesson.title}</Link> · {goal}</li>;
    })}</ul>
  </details>;
}

function Roadmap({ track }: {track: Track}) {
  const progress = useProgress();
  const { groups, minutes, next, total, earned } = trackPlan(track, progress);
  const head = trackHead(track);
  useDocumentHead(head);
  const notes = coaching[track.id]!;
  const titles = ['Learn the foundations', 'Practise the core decisions', 'Investigate harder failures', 'Workplace case and capstone'];
  const prompts = [notes.first, ...track.stages.map(s => s.goal), notes.evidence];
  const active = groups.findIndex(g => g.some(a => !a.done || a.check?.done === false));
  const base = findPath(track.base)!;
  const nextCareer = findPath(track.next)!;
  return (
    <article className="specialty">
      <PageHeader title={track.title} crumbs={head.breadcrumbs} eyebrow="Engineering specialization"
        intro={<p>{track.summary}</p>}/>
      <div className="specialty-grid">
        <aside className="specialty-next" aria-label="Study plan">
          <p className="eyebrow">Your next step</p>
          <h2>{next ? titles[active] : '✓ Specialization complete'}</h2>
          <ProgressBar value={earned / total} label="Specialization progress" text={earned + ' of ' + total + ' tasks'}/>
          {next ? <Link className="btn btn--primary" to={next.href}>{earned ? 'Continue' : 'Start'} · {next.title}</Link>
            : <p>Review your capstone with a teammate. Practise explaining what changed and how you verified it.</p>}
          <p>{groups[0]!.length} foundation lessons · {track.modules.length} labs with checks · 1 case · 1 project</p>
          <p><strong>About {duration(minutes)}</strong> for a first pass, including checks, the workplace case and a guided project session. Allow extra time for an independent build.</p>
          <details>
            <summary>How completion works</summary>
            <p>Complete the listed lessons, validate each lab and answer every question correctly in its check. Finish the simulated case and capstone checklist. Interview practice is optional.</p>
            <p>Completed activities count across specializations on this browser. This checklist is separate from career path completion.</p>
          </details>
        </aside>
        <div>
          <p>New to this work? The foundation lessons below cover the prerequisites. For a longer introduction, see the <Link to={'/career-paths/' + base.id}>{base.title} roadmap</Link>.</p>
          {track.id==='llm-evaluation' && <EvaluationPrimer/>}
          <ol className="specialty-stages">
            {groups.map((items, i) => {
              const count = items.filter(a => a.done && (!a.check || a.check.done)).length;
              return (
                <li key={titles[i]} data-current={active === i}>
                  <details open={active === i}>
                    <summary>
                      <span>{i + 1} · {titles[i]}</span>
                      <span className="small">{count === items.length ? '✓ Complete' : count + ' of ' + items.length + ' activities'} · {duration(items.reduce((sum, a) => sum + a.minutes, 0))}</span>
                    </summary>
                    <p>{prompts[i]}</p>
                    <ul>{items.map(item => <ActivityRow key={item.href} activity={item} current={next?.href}/>)}</ul>
                  </details>
                </li>
              );
            })}
          </ol>
          <Discussion id={track.id}/>
          <p><strong>Suggested next roadmap</strong> · <Link to={'/career-paths/' + nextCareer.id}>{nextCareer.title}</Link></p>
          <p className="small muted">This specialization groups related engineering responsibilities. Titles and expectations vary across employers.</p>
        </div>
      </div>
    </article>
  );
}

export default function TrackPage() {
  const { id } = useParams<{id: string}>();
  const track = tracks.find(t => t.id === id);
  return track ? <Roadmap key={track.id} track={track}/> : <NotFoundPage/>;
}
