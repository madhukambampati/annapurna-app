import { useState, type ComponentType } from 'react';
import { Link } from 'react-router-dom';
import { useI18n } from '../i18n/useI18n';
import type { PanelProps } from './StandardLesson';
import type { TextFn } from './text';

export function AssignmentBench({ Experiment, text, intro, open }: { open: boolean; Experiment: ComponentType<PanelProps>; text: TextFn; intro: string }) {
  const { t } = useI18n();
  const [changed, setChanged] = useState(false);
  const [note, setNote] = useState('');
  if (!open) return null;
  return <>
    <p>{intro}</p><p>Read the starting result. Change one input. Which measurement or event changes first?</p>
    <form aria-label="Assignment experiment" onSubmit={e => e.preventDefault()}>
      <Experiment text={text} onInteract={() => setChanged(true)} />
    </form>
    {changed && <label>What changed, and why? <textarea value={note} onChange={e => setNote(e.target.value)} rows={2} maxLength={1200} placeholder="When I changed … I observed … because …" /></label>}
    <p className="small muted">This rehearsal runs locally. Your observation is a scratch note for this visit.</p>
    <Link to="#setup" state="assignment">{t('setup.back')}</Link>
  </>;
}
