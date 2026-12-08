export interface StatusRow {
  label: string;
  value: string;
  /** true: OK, false: problem, null: neutral or not checked yet. */
  good: boolean | null;
  /** When false the value is hidden behind "Not checked yet". */
  known?: boolean;
}

/** A simple findings table used by several lab panels. */
export function StatusRows({ rows, caption, testId }: { rows: readonly StatusRow[]; caption: string; testId: string }) {
  return (
    <table className="status-table" data-testid={testId}>
      <caption className="visually-hidden">{caption}</caption>
      <tbody>
        {rows.map((r) => (
          <tr key={r.label} data-known={r.known !== false} data-good={r.good === null ? 'neutral' : String(r.good)}>
            <th scope="row">{r.label}</th>
            <td>
              {r.known === false ? (
                <span className="muted">Not checked yet</span>
              ) : (
                <>
                  {r.good !== null && <span className={`badge ${r.good ? 'badge--ok' : 'badge--bad'}`}>{r.good ? 'OK' : 'Problem'}</span>} {r.value}
                </>
              )}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
