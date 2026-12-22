// A few foundation titles already begin with their concept. Keep their full
// wording without repeating the concept in the subtitle.
export function StepTitle({ label, title }: { label: string; title: string }) {
  const split = title.indexOf(' · ');
  const hasPrefix = split > 0 && label.endsWith(' · ' + title.slice(0, split));
  return <>{label}{hasPrefix ? <span className="visually-hidden"> · </span> : ' '}
    <span className="course-task">{hasPrefix ? title.slice(split + 3) : title}</span>
  </>;
}
