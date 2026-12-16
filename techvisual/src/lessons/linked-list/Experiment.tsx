import { sliderValue } from '../../lesson-kit/text';
import { bool, integer, useSimState } from '../../lesson-kit/simDraft';
import { Slider, Toggle } from '../../lesson-kit/controls';
import type { PanelProps } from '../../lesson-kit/StandardLesson';
import { costs, winner } from './sim';

export function Experiment({ text, onInteract }: PanelProps) {
  const [n, setN] = useSimState('n', 100, integer(10, 1000, 10));
  const [tail, setTail] = useSimState('tail', false, bool);
  const rows = costs(n, tail).map((c) => ({ ...c, win: winner(c) }));
  const listWins = rows.filter((r) => r.win === 'list').length;
  const arrayWins = rows.filter((r) => r.win === 'array').length;

  return (
    <div className="experiment">
      <div className="experiment__controls">
        <Slider label={text('exp.n')} value={n} valueText={sliderValue(text, n, 'exp.n.unit')} min={10} max={1000} step={10} onChange={(v) => { setN(v); onInteract(); }} testId="ll-n" />
        <Toggle label={text('exp.tail')} checked={tail} onChange={(on) => { setTail(on); onInteract(); }} testId="ll-tail" />
        <p className="experiment__note">{text('exp.unit')}</p>
      </div>
      <div className="experiment__results">
        <table className="break-it__table" data-testid="ll-costs">
          <thead>
            <tr>
              <th scope="col">{text('exp.col.op')}</th>
              <th scope="col">{text('exp.col.array')}</th>
              <th scope="col">{text('exp.col.list')}</th>
              <th scope="col">{text('exp.col.winner')}</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.op} data-op={r.op} data-array={r.array} data-list={r.list} data-winner={r.win}>
                <th scope="row">{text(`exp.op.${r.op}`)}</th>
                <td className="num" data-label={text('exp.col.array')}>{r.array}</td>
                <td className="num" data-label={text('exp.col.list')}>{r.list}</td>
                <td data-label={text('exp.col.winner')}>
                  <span className={`pill pill--${r.win === 'tie' ? 'muted' : r.win === 'list' ? 'ok' : 'info'}`}>{text(`exp.winner.${r.win}`)}</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="status-line status-line--ok" role="status" data-testid="ll-summary" data-list-wins={listWins} data-array-wins={arrayWins}>
          {text('exp.summary', { list: listWins, array: arrayWins })}
        </p>
      </div>
    </div>
  );
}
