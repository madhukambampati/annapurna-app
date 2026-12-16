import { useState, useSyncExternalStore } from 'react';
import { Link } from 'react-router-dom';
import { useLessonDrafts } from '../lib/useLessonDraft';
import { discardDraft, draftSaveFailed, subscribeDrafts } from '../lib/lessonDrafts';
import { draftPosition } from '../data/draftPosition';
import { useProgress } from '../platform/progress/store';

/** Keep this small control separate from the panels. Saving a keystroke should
 * not trigger a render of the entire lesson or move the learner's focus. */
export function PracticeDraft({ lessonId, onRestart }: { lessonId: string; onRestart: () => void }) {
  const progress = useProgress();
  const failed = useSyncExternalStore(subscribeDrafts, draftSaveFailed, () => false);
  const saved = useLessonDrafts().find(d => d.lessonId === lessonId);
  const [confirm, setConfirm] = useState(false);
  const [restored] = useState(!!saved);
  const position = saved && draftPosition(saved, progress);
  return <>
    {failed && <p className="notice" role="status">This browser could not save the latest practice change. Keep this tab open or copy your work before leaving.</p>}
    {saved && <div className="draft-tools" data-testid="practice-draft">
      {confirm ? <>
        <span>Clear this lesson’s draft, including code and unsubmitted answers? Your XP, scores and completed parts will stay.</span>
        <button className="btn btn--small" type="button" onClick={() => {
          if (discardDraft(lessonId)) onRestart();
        }}>Clear draft</button>
        <button className="btn btn--small" type="button" onClick={() => setConfirm(false)}>Cancel</button>
      </> : <>
        <span>{failed ? 'Previous draft on this browser' : 'Practice saved on this browser'}</span>
        {restored && position && <Link to={'#' + position.target} state="resume">{position.step ? 'Resume Step ' + position.step : 'Resume practice'}</Link>}
        <button className="btn btn--small" type="button" onClick={() => setConfirm(true)}>Start practice over</button>
      </>}
    </div>}
  </>;
}
