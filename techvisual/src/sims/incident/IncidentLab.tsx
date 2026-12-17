import { incidentSession } from './session';
import type { Lab } from '../../data/labs';
import { StatusRows } from '../shared/StatusRows';
import { TerminalLab } from '../shared/TerminalLab';
import { errorRate, fmt, INCIDENT_SIM, type IncidentWorld } from './incident';

function Panel(w: IncidentWorld) {
  const rate = errorRate(w, w.now);
  const has = (e: string) => w.events.includes(e);
  return (
    <>
      <p className="deploy-line" data-testid="incident-summary">
        Time {fmt(w.now)} · checkout 5xx <strong data-testid="incident-rate">{rate.toFixed(1)}%</strong> · version {w.rolledBackAt !== null && w.now >= w.rolledBackAt ? 'v2.3.9' : w.rolledBackAt !== null ? 'rolling back' : 'v2.4.0'}
      </p>
      <StatusRows
        testId="incident-board"
        caption="Incident board"
        rows={[
          { label: 'Customer impact', value: rate > 1 ? `about 1 in 8 checkouts fail (${rate.toFixed(1)}%)` : 'checkouts succeeding', good: rate <= 1 },
          { label: 'Status page', value: w.statusPosts.length ? `${w.statusPosts.length} update${w.statusPosts.length > 1 ? 's' : ''} posted` : 'no update yet', good: w.statusPosts.length > 0 },
          { label: 'Evidence', value: [has('saw-timeout') && 'timeouts in logs', has('trace') && 'trace', has('deploys') && 'deploy history', has('metrics-tax') && 'tax-service metrics'].filter(Boolean).join(', ') || 'none yet', good: null },
          { label: 'Root cause', value: w.rootCause === 'b' ? 'agreed' : w.rootCause ? 'answer not supported by the evidence' : 'not decided', good: w.rootCause === null ? null : w.rootCause === 'b' },
        ]}
      />
    </>
  );
}

export default function IncidentLab({ lab }: { lab: Lab }) {
  return <TerminalLab snapshot={incidentSession} lab={lab} sim={INCIDENT_SIM} panel={Panel} panelTitle="Incident: checkout errors" />;
}
