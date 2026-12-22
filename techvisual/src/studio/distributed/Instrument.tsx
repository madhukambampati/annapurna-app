import type { Experiment, Frame, Values } from '../types'
import './instrument.css'

type Props = { model: Experiment; input: Values; frame: Frame; index: number }

/** Read the frame, not the final result. A lost reply appears only once the browser
 * times out. Moving backwards restores the ledger and removes later replies. */
function LedgerSlip({ frame }: Pick<Props, 'frame'>) {
  const requests = Number(frame.metrics?.['API requests'])
  const debits = Number(frame.metrics?.['Ledger entries'])
  const reused = Number(frame.metrics?.['Duplicates prevented']) === 1
  const timedOut = requests > 1 || (requests === 1 && frame.actor === 'Frontend')
  const confirmed = requests > 0 && frame.actor === 'Customer'
  return <div className="ds-instrument">
    <table>
      <caption>Order 05 · payment ledger</caption>
      <thead><tr><th scope="col">Call</th><th scope="col">Debit</th><th scope="col">Reply</th></tr></thead>
      <tbody>
        {requests === 0 && <tr><td colSpan={3}>No requests sent</td></tr>}
        {Array.from({ length: requests }, (_, i) => {
          const written = i < debits
          const repeat = i === 1 && reused
          const lost = i === 0 && timedOut
          const returned = confirmed && i === requests - 1
          return <tr key={i}>
            <th scope="row">{i === 0 ? 'First' : 'Retry'}</th>
            <td data-mark={i === 0 && written || repeat ? 'ok' : written ? 'warn' : undefined}>
              {repeat ? 'L1 reused' : written ? 'L' + (i + 1) + ' saved' : 'Pending'}
            </td>
            <td data-mark={lost ? 'warn' : returned ? 'ok' : undefined}>
              {lost ? 'Timeout' : returned ? 'Received' : 'Waiting'}
            </td>
          </tr>
        })}
      </tbody>
      <tfoot><tr><th scope="row" colSpan={2}>Posted total</th><td data-mark={debits > 1 ? 'warn' : undefined}>{frame.metrics?.['Customer charges']}</td></tr></tfoot>
    </table>
  </div>
}

/** Reveal one SQL source row per step. NULL and an actual empty string must
 * stay visually distinguishable and retain their names for speech users. */
function QueryTape({ model, input, index }: Props) {
  const rows = model.run(input).table!.rows.filter(row => row[0] !== 'No rows')
  return <div className="ds-instrument">
    <table>
      <caption>Tickets · source column</caption>
      <thead><tr><th scope="col">Row</th><th scope="col">Code</th><th scope="col">Scan</th></tr></thead>
      <tbody>
        {!rows.length && <tr><td colSpan={3}>The table is empty</td></tr>}
        {rows.map(([row, code], i) => {
          const current = i + 1 === index
          const state = current ? 'Reading' : i < index ? 'Read' : 'Waiting'
          return <tr key={row} data-focused={current}>
            <th scope="row">{row}</th>
            <td>{code === "''" ? "'' empty" : code === 'NULL' ? 'NULL' : code}</td>
            <td>{state}</td>
          </tr>
        })}
      </tbody>
    </table>
  </div>
}

function RequestClock({ model, input, frame }: Props) {
  const values = frame.metrics ?? frame.state
  const elapsed = Number.parseInt(String(values['Time used']), 10)
  const calls = Number(values.Requests)
  const rows = model.run(input).table!.rows.slice(0, calls)
  return <figure className="ds-instrument">
    <figcaption>Deadline · {elapsed} of 1,000 ms used</figcaption>
    <svg viewBox="0 0 1000 62" preserveAspectRatio="none" aria-hidden="true">
      <rect width="1000" height="62" fill="#345578" />
      <rect width={elapsed} height="62" fill="#83b7e6" />
      {rows.map(([attempt, start, duration, response]) =>
        <rect key={attempt} x={start} width={duration} height="62" fill={response === '200 OK' ? '#5ae4d6' : '#ffbe56'} stroke="#0a172e" strokeWidth="4" />)}
    </svg>
    <div className="ds-axis" aria-hidden="true"><span>0 ms</span><span>500</span><span>1,000</span></div>
    <span className="ds-status">{!calls ? 'No calls yet' : rows.map(([n, start, duration, response]) =>
      'Call ' + n + ' · ' + start + '–' + (Number(start) + Number(duration)) + ' ms · ' + response).join(' / ')}</span>
    <span className="ds-status">Gaps between calls show time spent waiting to retry.</span>
  </figure>
}

export function Instrument(props: Props) {
  switch (props.model.id) {
    case 'duplicate-payment': return <LedgerSlip frame={props.frame} />
    case 'sql-counts': return <QueryTape {...props} />
    case 'retry-timeout': return <RequestClock {...props} />
    default: return null
  }
}
