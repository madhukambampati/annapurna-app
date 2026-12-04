import { forwardRef, type ReactNode } from 'react';

export const LessonSection = forwardRef<HTMLElement, { id: string; heading: string; children: ReactNode }>(
  function LessonSection({ id, heading, children }, ref) {
    return (
      <section className="lesson-section" id={id} aria-labelledby={`${id}-heading`} ref={ref}>
        <h2 id={`${id}-heading`}>{heading}</h2>
        {children}
      </section>
    );
  },
);
