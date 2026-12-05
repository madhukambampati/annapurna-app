import { useState } from 'react';
import { ActionButton, RadioGroup } from '../../lesson-kit/controls';
import type { PanelProps } from '../../lesson-kit/StandardLesson';
import {
  canAddVariable, copyObject, copyReference, createObject, deposit, emptyMemory, sharedWith, variablesFor, type Memory,
} from './sim';

const start = () => createObject(emptyMemory());

export function Experiment({ text, onInteract }: PanelProps) {
  const [m, setM] = useState<Memory>(start);
  const [selected, setSelected] = useState('a');
  const [last, setLast] = useState<string | null>(null);
  const sel = m.variables.some((v) => v.name === selected) ? selected : (m.variables[0]?.name ?? 'a');
  const full = !canAddVariable(m);
  const next = m.variables.length < 4 ? ['a', 'b', 'c', 'd'][m.variables.length]! : '';

  const run = (f: (x: Memory) => Memory, code: string) => {
    setM(f);
    setLast(code);
    onInteract();
  };
  const shared = sharedWith(m, sel);

  return (
    <div className="experiment">
      <div className="experiment__controls">
        <RadioGroup<string>
          legend={text('exp.selected')}
          name="oop-var"
          value={sel}
          options={m.variables.map((v) => ({ value: v.name, label: v.name }))}
          onChange={setSelected}
        />
        <div className="break-it__buttons code-buttons">
          <ActionButton label={text('exp.new', { name: next })} onClick={() => run(createObject, `${next} = new BankAccount()`)} disabled={full} testId="oop-new" />
          <ActionButton label={text('exp.copyRef', { name: next, from: sel })} onClick={() => run((x) => copyReference(x, sel), `${next} = ${sel}`)} disabled={full} testId="oop-ref" />
          <ActionButton label={text('exp.copyObj', { name: next, from: sel })} onClick={() => run((x) => copyObject(x, sel), `${next} = ${sel}.copy()`)} disabled={full} testId="oop-copy" />
          <ActionButton tone="success" label={text('exp.deposit', { name: sel })} onClick={() => run((x) => deposit(x, sel), `${sel}.deposit(100)`)} testId="oop-deposit" />
          <ActionButton
            label={text('exp.reset')}
            onClick={() => {
              setM(start());
              setLast(null);
              setSelected('a');
            }}
            testId="oop-reset"
          />
        </div>
        {full && <p className="experiment__note">{text('exp.full')}</p>}
      </div>
      <div className="experiment__results">
        <h3>{text('exp.memoryHeading')}</h3>
        {last && <p className="code-line" data-testid="oop-last"><code>{last}</code></p>}
        <div className="memory" data-testid="oop-memory" data-objects={m.objects.length} data-variables={m.variables.length}>
          <div>
            <h4>{text('exp.variables')}</h4>
            <ul className="memory__list">
              {m.variables.map((v) => (
                <li key={v.name} data-var={v.name} data-ref={v.ref} className={v.name === sel ? 'is-selected' : undefined}>
                  <code>{v.name}</code> → <span>#{v.ref}</span>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h4>{text('exp.objects')}</h4>
            <ul className="memory__list">
              {m.objects.map((o) => (
                <li key={o.id} data-object={o.id} data-balance={o.balance}>
                  <strong>#{o.id}</strong> BankAccount
                  <span className="memory__field">balance = {o.balance}</span>
                  <span className="memory__refs">{text('exp.referencedBy', { names: variablesFor(m, o.id).join(', ') })}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
        <p className={`status-line status-line--${shared.length ? 'busy' : 'ok'}`} role="status" data-testid="oop-shared" data-shared={shared.join(',')}>
          {shared.length ? text('exp.status.shared', { name: sel, others: shared.join(', ') }) : text('exp.status.alone', { name: sel })}
        </p>
      </div>
    </div>
  );
}
