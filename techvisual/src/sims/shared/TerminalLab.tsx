import { useEffect, useReducer, useState, type ReactNode } from 'react';
import { Terminal } from '../../components/Terminal';
import type { Lab } from '../../data/labs';
import { completeLabTask } from '../../platform/progress/model';
import { useProgress, useProgressUpdate } from '../../platform/progress/store';
import { emptyTerminal, runLine, type TerminalState } from '../../platform/terminal/terminal';
import type { LabSim } from './labSim';
import { LabResetControls } from './LabResetControls';
import { LabLaunch } from './LabLaunch';

interface State<W> {
  world: W;
  term: TerminalState;
  commands: string[];
}

/**
 * Shared page body for terminal labs: a status panel drawn from the simulated
 * world, a terminal wired to the simulation, the task list (checked after every
 * change) and the list of simplifications. Each lab supplies a pure `LabSim`.
 */
export function TerminalLab<W>({ lab, sim, panel, panelTitle, snapshot }: { snapshot?: { load: () => W | undefined; save: (world: W) => void }; lab: Lab; sim: LabSim<W>; panel: (world: W) => ReactNode; panelTitle: string }) {
  const init = (): State<W> => ({ world: sim.initial(), term: emptyTerminal(sim.banner), commands: [] });
  const [state, dispatch] = useReducer((s: State<W>, a: { type: 'run'; line: string } | { type: 'reset' }): State<W> => {
    if (a.type === 'reset') return init();
    let world = s.world;
    const term = runLine(
      s.term,
      a.line,
      (argv) => {
        const r = sim.run(world, argv);
        world = r.world;
        return { lines: r.lines, ...(r.error ? { error: true } : {}) };
      },
      sim.prompt(s.world),
      sim.raw ?? false,
    );
    const line = a.line.trim();
    return { world, term, commands: line ? [...s.commands, line].slice(-300) : s.commands };
  }, undefined, () => ({ ...init(), world: snapshot?.load() ?? sim.initial() }));
  useEffect(() => { snapshot?.save(state.world); }, [state.world, snapshot]);
  const progress = useProgress();
  const update = useProgressUpdate();
  const done = progress.labs[lab.id]?.tasks ?? [];

  useEffect(() => {
    const ids = lab.tasks.map((t) => t.id);
    for (const t of lab.tasks) {
      if (sim.checks[t.id]?.(state.world, state.commands)) update((p) => completeLabTask(p, lab.id, t.id, ids, new Date()));
    }
  }, [state.world, state.commands, lab, sim, update]);

  return (
    <div className="lab" data-testid={`${lab.id}-lab`}>
      <div className="lab__grid">
        <section className="panel" aria-labelledby="lab-panel-heading">
          <div className="lab__bar">
            <h2 id="lab-panel-heading">{panelTitle}</h2>
          </div>
          {panel(state.world)}
          <div className="lab__controls">
            <LabResetControls labId={lab.id} label="Reset the simulation" onReset={() => dispatch({ type: 'reset' })} hasProgress={done.length > 0} />
          </div>
        </section>
        <section className="lab__terminal" aria-labelledby="terminal-heading">
          <h2 id="terminal-heading">Terminal</h2>
          <LabLaunch labId={lab.id} onRun={(line) => dispatch({ type: 'run', line })} />
          <Terminal
            state={state.term}
            onRun={(line) => dispatch({ type: 'run', line })}
            prompt={sim.prompt(state.world)}
            label={sim.terminalLabel}
            suggestions={sim.suggestions(state.world)}
          />
        </section>
      </div>
      <LabTasks lab={lab} done={done} />
      <section aria-labelledby="simplified-heading">
        <h2 id="simplified-heading">What this simulation simplifies</h2>
        <ul>{sim.simplifications.map((s) => <li key={s}>{s}</li>)}</ul>
      </section>
    </div>
  );
}

export function LabTasks({ lab, done }: { lab: Lab; done: readonly string[] }) {
  return (
    <section className="panel" aria-labelledby="tasks-heading">
      <h2 id="tasks-heading">
        Tasks <span className="muted">({done.length} of {lab.tasks.length} done)</span>
      </h2>
      <ol className="lab-tasks" data-testid="lab-tasks">
        {lab.tasks.map((t) => {
          const ok = done.includes(t.id);
          return (
            <li key={t.id} className={ok ? 'lab-task lab-task--done' : 'lab-task'} data-task={t.id} data-done={ok}>
              <p className="lab-task__title">
                <span className={`badge ${ok ? 'badge--ok' : 'badge--muted'}`}>{ok ? 'Done' : 'To do'}</span> <strong>{t.title}</strong>
              </p>
              <p>{t.detail}</p>
              <Hints hints={t.hints} />
            </li>
          );
        })}
      </ol>
    </section>
  );
}

function Hints({ hints }: { hints: readonly string[] }) {
  const [shown, setShown] = useState(0);
  return (
    <div className="hints">
      {hints.slice(0, shown).map((h, i) => (
        <p key={i} className="hint">
          <strong>Hint {i + 1}:</strong> {h}
        </p>
      ))}
      {shown < hints.length && (
        <button type="button" className="btn btn--small btn--quiet" onClick={() => setShown(shown + 1)}>
          {shown === 0 ? 'Show a hint' : 'Show another hint'}
        </button>
      )}
    </div>
  );
}
