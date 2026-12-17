import { uiSession } from './session';
import type { Lab } from '../../data/labs';
import { StatusRows } from '../shared/StatusRows';
import { TerminalLab } from '../shared/TerminalLab';
import { parseLocator, RULES, UI_SIM, type UiWorld } from './uiTests';

function Panel(w: UiWorld) {
  const loc = parseLocator(w.checkoutLocator);
  const open = RULES.filter((r) => !w.fixed.includes(r));
  return (
    <StatusRows
      testId="ui-status"
      caption="Test suite health"
      rows={[
        { label: 'cart.spec.ts waits by', value: w.cartWait.kind === 'auto' ? 'a web-first assertion (retries up to 5 s)' : `a fixed ${w.cartWait.ms} ms pause`, good: w.cartWait.kind === 'auto' },
        { label: 'checkout.spec.ts locator', value: w.checkoutLocator.replace(/^page\./, ''), good: loc.kind === 'role' ? true : loc.kind === 'testid' ? null : false },
        { label: 'Accessibility of /checkout', value: open.length ? `${open.length} known problem${open.length > 1 ? 's' : ''} (run a11y scan)` : 'no violations found by axe', good: open.length === 0 },
        { label: 'Test runs so far', value: String(w.runs), good: null },
      ]}
    />
  );
}

export default function UiTestsLab({ lab }: { lab: Lab }) {
  return <TerminalLab snapshot={uiSession} lab={lab} sim={UI_SIM} panel={Panel} panelTitle="Checkout test suite" />;
}
