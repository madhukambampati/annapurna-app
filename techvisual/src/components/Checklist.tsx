import { toggleChecklistItem } from '../platform/progress/model';
import { useProgress, useProgressUpdate } from '../platform/progress/store';
import { ProgressBar } from './ui';

/** A checklist saved in local progress under `listId`. */
export function Checklist({ listId, items, label, testId }: { listId: string; items: readonly { id: string; text: string }[]; label: string; testId: string }) {
  const progress = useProgress();
  const update = useProgressUpdate();
  const done = progress.checklists[listId] ?? [];
  const count = items.filter((i) => done.includes(i.id)).length;
  return (
    <div data-testid={testId}>
      <ProgressBar value={count / items.length} label={label} text={`${count} of ${items.length} done`} />
      <p className="small muted">Your own record: ticking an item is self-reported, so it earns no XP.</p>
      <fieldset className="checklist">
        <legend className="visually-hidden">{label}</legend>
        {items.map((it) => (
          <label key={it.id} className="quiz__opt">
            <input type="checkbox" checked={done.includes(it.id)} onChange={() => update((p) => toggleChecklistItem(p, listId, it.id, new Date()))} data-item={it.id} />
            <span>{it.text}</span>
          </label>
        ))}
      </fieldset>
    </div>
  );
}

