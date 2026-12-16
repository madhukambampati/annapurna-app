import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { DiagramViews } from '../../engine/react/DiagramViews';
import { DraftGroup } from '../../lib/DraftGroup';
import { useDraftState } from '../../lib/useLessonDraft';
import { ModelPanel } from '../ModelPanel';
import type { StandardLessonProps } from '../StandardLesson';
import { makeText, type TextFn } from '../text';
import type { PanelModel } from '../model';
import { AnswerCheck } from './AnswerCheck';
import type { Evidence } from './CodeWorkspace';
import { lessonPrediction } from './lessonPredictions';
import { challengePair, settingLabel } from './modelChallenge';
import { STAGES, type Check } from './types';
import { passWorkshop } from '../../platform/progress/model';
import { progressStore } from '../../platform/progress/store';
import { StageStrip } from './StageStrip';
import { WorkshopSpeech } from './WorkshopSpeech';

const REPAIR_TASKS: Record<string, [string, string]> = {
  hashing: ['Insert a batch of names. Change the first stored key until its entry is lost.', 'Protect keys against changes, insert the names again, then try the same change. Check that the change was blocked.'],
  'ai-agent-loop': ['Take the weather tool offline with the step limit off. Run the reminder and inspect the repeated calls.', 'Bring the tool online and run the reminder again. Check the final event.'],
  'linked-list': ['Insert the new node in the wrong order. Trace which original nodes are now unreachable.', 'Reset the list. Insert the node in the correct order and check that all the original nodes remain reachable.'],
  'classes-and-objects': ['With the balance public, set it directly to a negative value. Inspect the account rule.', 'Reset the account to restore its balance. Enable encapsulation and try the direct change again. Check the rejected write and the current balance.'],
  'stack-and-queue': ['Turn off the base case and run the recursive call. Watch the stack fill.', 'Restore the base case, use an input of 5 and run the call. Check the returned result.'],
  'how-llms-work': ['Use the smallest window without a summary. Send messages until the first message falls out. Ask for the name.', 'Enable the summary and ask for the name again. Inspect which information the simulated model can now see.'],
  'load-balancing': ['Crash one server, then advance one second. Check how many requests failed.', 'Restart the failed server. Advance time until every server is back in rotation and the latest second has no failures.'],
};

function TargetRun({ model, text, repair, onPass }: { model: PanelModel; text: TextFn; repair: boolean; onPass: () => void }) {
  const { first, other } = useMemo(() => challengePair(model), [model]);
  const target = repair ? first : other;
  return <>
    <p><strong>Target outcome</strong> {text(target.result.statusKey, target.result.vars)}</p>
    <details className="lesson-deep-dive"><summary>Show a setup that reaches this outcome</summary>
      <ul>{model.controls.map(c => <li key={c.id}>{text(c.labelKey)} — {settingLabel(c, target.inputs, text)}</li>)}</ul>
    </details>
    <ModelPanel model={model} start={first.inputs} visualComparison text={text} onInteract={() => {}} checkResult={result =>
      <button className="btn" type="button" disabled={result.statusKey !== target.result.statusKey || text(result.statusKey, result.vars) !== text(target.result.statusKey, target.result.vars)} onClick={onPass}>Verify this outcome</button>} />
  </>;
}

export default function GuidedLesson({ lessonId, content, diagram, beginner, Experiment, BreakIt, models, onProgress, focusOnStart }: StandardLessonProps & { onProgress: (e: Evidence) => void; focusOnStart: boolean }) {
  const [stage, setStage] = useDraftState<number>('stage', 0, raw =>
    typeof raw === 'number' && Number.isInteger(raw) && raw >= 0 && raw < STAGES.length ? raw : undefined);
  // A direct link still opens on the introduction, even with a saved stage.
  const [initialStage] = useState(stage);
  const reveal = focusOnStart || stage !== initialStage;
  // A verified Break must never unlock Fix. Only a graded Validate may show completion.
  const [verifiedStage, setVerifiedStage] = useDraftState<number>('verifiedStage', -1, raw => {
    if (raw !== stage || (stage === 7 && !progressStore.get().lessons[lessonId]?.workshopPassed)) return;
    return stage;
  });
  const passed = verifiedStage === stage;
  const verify = useCallback(() => setVerifiedStage(stage), [setVerifiedStage, stage]);
  const invalidate = () => { if (passed) setVerifiedStage(-1); };
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    if (reveal) heading.current?.focus({ preventScroll: true });
  }, [stage, reveal]);
  const text = makeText(content.strings);
  const experiment = models?.experiment;
  const predict = useMemo(() => lessonPrediction(lessonId, content, experiment), [lessonId, content, experiment]);
  const caseIndex = lessonId.length % content.troubleshooting.length;
  const incident = content.troubleshooting[caseIndex]!;
  const diagnose: Check = { question: incident.symptom + ' Which check would you make first?', options: content.troubleshooting.map(row => row.check), correct: caseIndex, reason: incident.cause + ' ' + incident.fix };
  const transferIndex = (caseIndex + 1) % content.troubleshooting.length;
  const transfer = content.troubleshooting[transferIndex]!;
  const validate: Check = {
    question: 'A different case: ' + transfer.symptom + ' You confirm this cause: ' + transfer.cause + ' Which repair fits?',
    options: content.troubleshooting.map(row => row.fix), correct: transferIndex,
    reason: transfer.check + ' ' + transfer.fix,
    hints: content.troubleshooting.map(row => 'That repair addresses a different symptom: ' + row.symptom),
  };
  const custom = REPAIR_TASKS[lessonId];
  const review = lessonId === 'web-vulnerabilities';
  const captions = [
    content.analogy.paragraphs[0] + ' Follow the drawing to its last step.',
    predict.question, review ? 'Change which defensive checks have passing evidence. Watch the release decision.' : content.experiment.intro, content.explanation.paragraphs[0]!,
    models ? 'Adjust the controls to produce the target result. Compare it with your starting run.' : 'Use the evidence in this case to choose the most relevant diagnostic check.',
    (review ? 'Remove a piece of test evidence and inspect the release decision.' : custom?.[0]) ?? content.breakIt.intro, custom?.[1] ?? 'Use the same simulation to recover the starting outcome. Compare the measurements before and after your change.',
    validate.question,
  ];
  const ready = stage === 3 || passed;
  function advance() {
    const evidence = (['see', null, 'interact', 'understand', 'practise', 'break', 'fix', null] as const)[stage];
    if (evidence) onProgress(evidence);
    setStage(stage + 1);
  }
  return <section className="workshop" id="guided-practice" aria-label="Guided workshop">
    <div className="workshop__intro"><h2>Guided workshop</h2><Link to="#objectives">Return to the full lesson</Link></div>
    <StageStrip reveal={reveal} current={stage} highest={stage} passed={i => i < stage || (stage === 7 && passed && i === 7)} />
    <div className="workshop__instruction">
      <h3 ref={heading} tabIndex={-1}>{STAGES[stage]} · {stage + 1} of 8</h3>
      <p>{captions[stage]}</p>
      <WorkshopSpeech caption={stage === 0 ? content.introduction.meaning + ' ' + captions[0] : captions[stage]!} />
    </div>
    {stage === 0 && <DraftGroup name="diagram">
      <DiagramViews technical={diagram} beginner={beginner} strings={content.strings} title={content.title} onFinished={verify} />
    </DraftGroup>}
    {(stage === 1 || stage === 7) && <AnswerCheck key={stage} draftKey={stage === 1 ? 'prediction' : 'validation'}
      question={stage === 1 ? predict : validate} restoreCorrect={passed} onRetry={invalidate} onSolved={() => {
        if (stage === 7) progressStore.update(p => passWorkshop(p, lessonId, new Date()));
        verify();
      }} />}
    {stage === 2 && <DraftGroup name="experiment">
      {models ? <ModelPanel model={models.experiment} text={text} onInteract={verify} /> : <Experiment text={text} onInteract={verify} />}
    </DraftGroup>}
    {stage === 3 && <><p>{content.analogy.paragraphs.at(-1)}</p><p>{content.summary[0]}</p></>}
    <div onChangeCapture={invalidate} onClickCapture={e => { if (e.target instanceof Element && e.target.closest('button')) invalidate(); }}>
      {stage === 4 && <DraftGroup name="practice">
        {models ? <TargetRun model={models.experiment} text={text} repair={false} onPass={verify} />
          : <AnswerCheck draftKey="diagnosis" question={diagnose} restoreCorrect={passed} onSolved={verify} />}
      </DraftGroup>}
      {/* Fix must resume the very same run that the learner broke. */}
      {(stage === 5 || stage === 6) && <DraftGroup name="repair">
        {models ? <TargetRun model={models.breakIt} text={text} repair={stage === 6} onPass={verify} /> :
          <BreakIt text={text} onInteract={() => {}} checkpoint={(broken, repaired) =>
            <button className="btn" type="button" disabled={stage === 5 ? !broken : !repaired} onClick={verify}>Verify this outcome</button>} />}
      </DraftGroup>}
    </div>
    <div className="workshop-actions">
      {stage < 7 && <button className="btn btn--primary" type="button" disabled={!ready} onClick={advance}>Continue to {STAGES[stage + 1]}</button>}
      {stage === 7 && passed && <p role="status">Workshop complete. <Link className="btn" to="#quiz">Take the lesson quiz</Link></p>}
    </div>
  </section>;
}
