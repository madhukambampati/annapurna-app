import { Link } from 'react-router-dom';
import { Icon } from '../../components/Icons';
import { isItemDone } from '../../data/completion';
import { duration, guidedMinutes, type journey } from '../../data/journey';
import { findStudyLink } from '../../data/studyLinks';
import type { ItemKey } from '../../data/types';
import { useI18n } from '../../i18n/useI18n';
import { useProgress } from '../../platform/progress/store';

type Topic = ReturnType<typeof journey>['topics'][number];

/** The activities that count, in order, then related lessons that do not. */
export function StepActivities({ topic, inherited, next, required, begin }: {
  topic: Topic;
  inherited: boolean;
  next: ItemKey | undefined;
  /** Activities the path's completion criteria ask for. */
  required: ReadonlySet<ItemKey>;
  begin: () => void;
}) {
  const progress = useProgress();
  const { t } = useI18n();
  return <>
    {topic.resources.includes('lab:test-pyramid') && (
      <p className="small"><strong>Before the test pyramid lab</strong> The software development life cycle (SDLC) covers planning, building and releasing a feature. The software testing life cycle (STLC) covers deciding what to check, running those checks and reviewing results. They overlap. For example, testers can check the ticket price rule before anyone builds the checkout.</p>
    )}
    <ol className="study-order">
      {topic.resources.map((key, i) => {
        const resource = findStudyLink(key)!;
        const done = isItemDone(progress, key) || (key.startsWith('path:') && inherited);
        const id = `kind-${topic.id}-${i}`;
        return <li key={key} data-next={next === key} data-completed={done}>
          <span className="resource-index" aria-hidden="true">{done ? '✓' : i + 1}</span>
          <span>
            <small id={id}>
              {t(`kind.${resource.kind}`)} · {duration(guidedMinutes(key))}
              {done ? ' · Complete' : next === key ? ' · Up next' : ''}
            </small>
            <Link className="study-link" to={resource.url} onClick={begin} aria-describedby={id}>{resource.title}</Link>
          </span>
          <Icon name="arrow"/>
        </li>;
      })}
    </ol>
    {topic.extra.length > 0 && <div className="step-extra" data-testid="step-extra">
      <h3>Extra lessons and labs</h3>
      <p>You can finish this step without these.
        {topic.extra.some(key => required.has(key)) && ' Items marked ★ count toward the full path’s completion criteria.'}</p>
      <ul>{topic.extra.map(key => {
        const resource = findStudyLink(key)!;
        return <li key={key}>
          <Link to={resource.url}>{resource.title}</Link>
          <small>{t(`kind.${resource.kind}`)} · {duration(guidedMinutes(key))}
            {required.has(key) && <> · <span aria-hidden="true">★</span><span className="visually-hidden">Completion criteria</span></>}
            {isItemDone(progress, key) && ' · Complete'}</small>
        </li>;
      })}</ul>
    </div>}
  </>;
}
