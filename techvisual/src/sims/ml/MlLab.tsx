import { mlSession } from './session';
import type { Lab } from '../../data/labs';
import { StatusRows } from '../shared/StatusRows';
import { TerminalLab } from '../shared/TerminalLab';
import { ML_SIM, type MlWorld } from './ml';

const pct = (x: number) => `${(x * 100).toFixed(1)}%`;

function Panel(w: MlWorld) {
  const m = w.model;
  return (
    <StatusRows
      testId="ml-status"
      caption="Model status"
      rows={[
        { label: 'Missing monthly_spend values', value: w.filled ? 'filled' : '405 rows (8.1%)', good: w.filled },
        { label: 'cancellation_date (known only after cancelling)', value: w.dropped.includes('cancellation_date') ? 'dropped' : 'still a feature', good: w.dropped.includes('cancellation_date') },
        {
          label: 'Last model',
          value: m ? `${m.kind}${m.depth ? ` depth ${m.depth}` : ''}: train ${pct(m.train)}, validation ${pct(m.val)}` : 'not trained yet',
          good: m ? !m.leak && m.train - m.val < 0.05 && m.val >= 0.83 : null,
        },
        { label: 'In production', value: w.deployed ? `${w.deployed.kind}${w.deployed.recent ? ', retrained with recent data' : ''}` : 'nothing deployed', good: w.deployed ? (w.events.includes('saw-drift') && !w.deployed.recent ? false : true) : null },
      ]}
    />
  );
}

export default function MlLab({ lab }: { lab: Lab }) {
  return <TerminalLab snapshot={mlSession} lab={lab} sim={ML_SIM} panel={Panel} panelTitle="Churn model" />;
}
