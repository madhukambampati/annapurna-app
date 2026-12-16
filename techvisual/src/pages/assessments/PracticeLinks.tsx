import { Link } from 'react-router-dom';
import { practiceForTopic } from '../../data/catalog';
import { findTopic } from '../../data/topics';
import { lessonPath, lessonsInTopic } from '../../lessons/registry';

export default function PracticeLinks({ weak }: { weak: string[] }) {
  return (
    <ul data-testid="weak-areas">
      {weak.map((id) => {
        const tp = findTopic(id);
        const items = [...lessonsInTopic(id).map((l) => ({ url: lessonPath(l), title: l.title })), ...practiceForTopic(id).map((d) => ({ url: d.url, title: d.title }))].slice(0, 4);
        return (
          <li key={id}>
            <strong>{tp?.name ?? id}</strong>
            {items.length > 0 && (
              <>
                :{' '}
                {items.map((x, i) => (
                  <span key={x.url}>
                    {i > 0 && ' · '}
                    <Link to={x.url}>{x.title}</Link>
                  </span>
                ))}
              </>
            )}
          </li>
        );
      })}
    </ul>
  );
}
