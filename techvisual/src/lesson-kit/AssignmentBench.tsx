import { useState, type ComponentType } from 'react';
import { Link } from 'react-router-dom';
import type { PanelProps } from './StandardLesson';
import type { TextFn } from './text';

export function AssignmentBench({ Experiment, text, intro }: { Experiment: ComponentType<PanelProps>; text: TextFn; intro: string }) {
  const [open, setOpen] = useState(false);
  const [changed, setChanged] = useState(false);
  const [note, setNote] = useState('');
  return <details className="lesson-deep-dive" onToggle={e => setOpen(e.currentTarget.open)}>
    <summary>Try a browser rehearsal first</summary>
    {open && <>
      <p>{intro}</p><p>Read the starting result. Change one input. Which measurement or event changes first?</p>
      <form aria-label="Assignment experiment" onSubmit={e => e.preventDefault()}>
        <Experiment text={text} onInteract={() => setChanged(true)} />
      </form>
      {changed && <label>What changed, and why? <textarea value={note} onChange={e => setNote(e.target.value)} rows={2} maxLength={1200} placeholder="When I changed … I observed … because …" /></label>}
      <p className="small muted">This rehearsal runs locally. Your observation is a scratch note for this visit.</p>
      <details><summary>Set up tools for an optional local assignment</summary>
        <p>A terminal is a place to enter commands. In the <Link to="/labs/linux-server">Linux lab</Link>, choose “Check which disk is full” to see a command and its output.</p>
        <p>For a Python assignment, install Python 3 from the official downloads page. Create a folder for your exercise, open a terminal in that folder and run <code>python3 --version</code> (on Windows, <code>py --version</code>). A version number confirms that the interpreter is available.</p>
        <p>Create a file named <code>practice.py</code> containing <code>print("Ready")</code>. Run <code>python3 practice.py</code> or <code>py practice.py</code>. Look for <samp>Ready</samp> before adding the assignment code. For HTTP exercises you can send and inspect requests immediately in the <Link to="/labs/api-testing">mock API lab</Link>.</p>
        <a href="https://www.python.org/downloads/" target="_blank" rel="noopener noreferrer">Official Python downloads</a>
      </details>
    </>}
  </details>;
}
