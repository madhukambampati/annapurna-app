import { forwardRef, type ReactNode } from 'react';

export const LessonSection = forwardRef<HTMLElement, { id: string; heading: string; actions?: ReactNode; children: ReactNode; fold?: boolean }>(
  function LessonSection({ id, heading, actions, children, fold }, ref) {
    if (fold) return (
      <section id={id} aria-labelledby={`${id}-heading`} ref={ref}>
        <details className="lesson-deep-dive">
          <summary><h2 id={`${id}-heading`}>{heading}</h2></summary>
          {children}
        </details>
      </section>
    );
    return (
      <section className="lesson-section" id={id} aria-labelledby={`${id}-heading`} ref={ref}>
        {actions ? (
          <div className="lesson-section__head">
            <h2 id={`${id}-heading`}>{heading}</h2>
            {actions}
          </div>
        ) : (
          <h2 id={`${id}-heading`}>{heading}</h2>
        )}
        {children}
      </section>
    );
  },
);
