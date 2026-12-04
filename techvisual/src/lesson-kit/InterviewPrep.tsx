import type { InterviewItem } from '../content/schema';

/** Scenario questions with expandable answers. Native <details> is keyboard and screen-reader friendly. */
export function InterviewPrep({ items, intro }: { items: InterviewItem[]; intro: string }) {
  return (
    <div className="interview">
      <p>{intro}</p>
      <ol className="interview__list">
        {items.map((item, i) => (
          <li key={i}>
            <details className="interview__item">
              <summary>{item.question}</summary>
              <div className="interview__answer">{item.answer}</div>
            </details>
          </li>
        ))}
      </ol>
    </div>
  );
}
