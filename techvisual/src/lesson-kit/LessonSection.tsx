import type { ReactNode } from 'react';

export function LessonSection({ id, heading, children }: { id: string; heading: string; children: ReactNode }) {
  return (
    <section className="lesson-section" id={id} aria-labelledby={`${id}-heading`}>
      <h2 id={`${id}-heading`}>{heading}</h2>
      {children}
    </section>
  );
}
