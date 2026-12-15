import { useEffect, useRef, useState } from 'react';
import { STAGES } from './types';

export function StageStrip({ current, highest, passed, go, reveal = false }: {
  current: number;
  highest: number;
  passed: (i: number) => boolean;
  go?: (i: number) => void;
  reveal?: boolean;
}) {
  const row = useRef<HTMLOListElement>(null);
  const [edges, setEdges] = useState({ left: false, right: false });

  useEffect(() => {
    const list = row.current;
    if (!list) return;
    const update = () => {
      const left = list.scrollLeft > 1;
      const right = list.scrollWidth - list.scrollLeft - list.clientWidth > 1;
      setEdges(old => old.left === left && old.right === right ? old : { left, right });
    };
    update();
    list.addEventListener('scroll', update, { passive: true });
    const observer = typeof ResizeObserver === 'function' ? new ResizeObserver(update) : null;
    observer?.observe(list);
    // Font loading and completion marks can resize the steps without resizing the list.
    for (const step of list.children) observer?.observe(step);
    return () => {
      list.removeEventListener('scroll', update);
      observer?.disconnect();
    };
  }, []);

  useEffect(() => {
    const list = row.current;
    const target = list?.children[current];
    if (!list || !target) return;
    if (list.scrollWidth > list.clientWidth) {
      const rect = target.getBoundingClientRect();
      list.scrollLeft += rect.left - list.getBoundingClientRect().left + (rect.width - list.clientWidth) / 2;
    }
    // Leave direct links at the introduction. On a learner's step change,
    // show the whole row above the focused instruction, clear of the header.
    if (reveal) list.scrollIntoView?.({ block: 'start', inline: 'nearest' });
  }, [current, reveal]);

  return <div className="workshop-stepper">
    {/* Allow keyboard scrolling even when every later step is locked. */}
    {/* eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex */}
    <ol ref={row} className="workshop-stages" aria-label="Learning steps" tabIndex={edges.left || edges.right ? 0 : undefined}>
      {STAGES.map((label, i) => {
        const active = i === current ? 'step' : undefined;
        const content = <>
          {i > highest && <svg width="13" height="14" viewBox="0 0 16 18" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><rect x="2" y="8" width="12" height="9" rx="2"/><path d="M4 8V5a4 4 0 0 1 8 0v3"/></svg>}
          {label}{passed(i) && <span aria-label=" complete"> ✓</span>}
        </>;
        return <li key={label} data-passed={passed(i)} aria-current={go ? undefined : active}>
          {go ? <button className="btn" type="button" disabled={i > highest} aria-current={active} onClick={() => go(i)}>{content}</button> : content}
        </li>;
      })}
    </ol>
    {edges.left && <span aria-hidden="true" className="workshop-stepper__cue" data-edge="left">‹</span>}
    {edges.right && <span aria-hidden="true" className="workshop-stepper__cue" data-edge="right">›</span>}
  </div>;
}
