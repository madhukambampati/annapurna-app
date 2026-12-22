import { useState } from 'react';
import { Icon } from '../../components/Icons';
import { isItemDone } from '../../data/completion';
import { duration, guidedMinutes, type journey } from '../../data/journey';
import { findStudyLink } from '../../data/studyLinks';
import type { ItemKey } from '../../data/types';
import { useI18n } from '../../i18n/useI18n';
import { useProgress } from '../../platform/progress/store';
import { Link } from 'react-router-dom';
import { studySessions } from './studySessions';

type Step = ReturnType<typeof journey>['steps'][number];

export function SessionList({ step, original, next, begin }: {
  step: Step;
  original: readonly ItemKey[];
  next: ItemKey | undefined;
  begin: () => void;
}) {
  const progress = useProgress();
  const { t } = useI18n();
  const [picked, pick] = useState<number>();
  const [all, showAll] = useState(false);
  const completed = (key: ItemKey) => isItemDone(progress, key) || (key.startsWith('path:') && step.inherited);
  const sessions = studySessions(step.resources);
  const split = step.resources.length > 3;
  const current = sessions.findIndex(group => group.items.some(key => next ? next === key : !completed(key)));
  const active = picked ?? Math.max(0, current);
  const selected = sessions[active]!;
  const time = (items: ItemKey[]) => duration(items.reduce((sum, key) => sum + guidedMinutes(key), 0));

  return <>
    {split && <div className="session-controls">
      <label htmlFor={'session-' + step.id}>Study one topic at a time</label>
      <select id={'session-' + step.id} value={active} onChange={e => { pick(Number(e.target.value)); showAll(false); }}>
        {sessions.map((group, i) => <option key={i} value={i}>
          {i + 1}. {group.title}{group.items.every(completed) ? ' · Complete' : i === current ? ' · Up next' : ''}
        </option>)}
      </select>
      <div>
        <button type="button" disabled={!active} onClick={() => { pick(active - 1); showAll(false); }}>Previous</button>
        <button type="button" aria-expanded={all} onClick={() => showAll(!all)}>{all ? 'One topic' : 'Show all'}</button>
        <button type="button" disabled={active === sessions.length - 1} onClick={() => { pick(active + 1); showAll(false); }}>Next topic</button>
      </div>
      <p role="status">{all ? `All ${sessions.length} topics` :
        `Part ${active + 1} of ${sessions.length} · ${selected.title} · ${time(selected.items)}`}</p>
    </div>}
    {sessions.map(({title, items}, index) => (
      <div key={items[0]} hidden={split && !all && active !== index}>
        {split && all && <strong>{index + 1}. {title} · {time(items)}</strong>}
        <ol className="study-order">
          {items.map(key => {
            const resource = findStudyLink(key)!;
            const done = completed(key);
            const i = step.resources.indexOf(key);
            return <li key={key} data-next={next === key} data-completed={done}>
              <span className="resource-index" aria-hidden="true">{done ? '✓' : i + 1}</span>
              <span>
                <small id={`kind-${step.id}-${i}`}>
                  {t(`kind.${resource.kind}`)}
                  {!original.includes(key) && ' · Foundation'}
                  {done ? ' · Complete' : next === key ? ' · Up next' : ''}
                </small>
                <Link className="study-link" to={resource.url} onClick={begin}
                  aria-describedby={`kind-${step.id}-${i}`}>{resource.title}</Link>
              </span>
              <Icon name="arrow"/>
            </li>;
          })}
        </ol>
      </div>
    ))}
  </>;
}
