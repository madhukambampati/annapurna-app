export type Tone = 'ok' | 'warn' | 'bad' | 'info';

export interface LogItem {
  key: string;
  /** Machine-readable event type, exposed as data-type for tests. */
  type: string;
  tone: Tone;
  text: string;
}

/** Chronological log for "Break the system" panels. Announced politely to screen readers. */
export function EventLog({ heading, empty, items, testId = 'event-log' }: { heading: string; empty: string; items: LogItem[]; testId?: string }) {
  return (
    <>
      <h3>{heading}</h3>
      <ol className="event-log" aria-live="polite" data-testid={testId}>
        {items.length === 0 ? (
          <li className="event-log__empty">{empty}</li>
        ) : (
          items.map((item) => (
            <li key={item.key} className={`event event--${item.tone}`} data-type={item.type}>
              {item.text}
            </li>
          ))
        )}
      </ol>
    </>
  );
}

export function Pill({ tone, children, testId }: { tone: Tone | 'muted'; children: React.ReactNode; testId?: string }) {
  return (
    <span className={`pill pill--${tone}`} data-testid={testId}>
      {children}
    </span>
  );
}
