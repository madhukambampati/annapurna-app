import { dockerSession } from './session';
import { CommandWorkspace, type CommandLabProps } from '../commands/CommandWorkspace';
import CommandScene from './CommandScene';
import { plan } from './commandPlan';
import { TerminalLab } from '../shared/TerminalLab';
import { DOCKER_SIM, ordersIn, type DockerWorld } from './docker';

function Panel(w: DockerWorld) {
  return (
    <>
      <table className="status-table" data-testid="docker-containers">
        <caption className="visually-hidden">Containers on this machine</caption>
        <thead>
          <tr>
            <th scope="col">Container</th>
            <th scope="col">State</th>
            <th scope="col">Details</th>
          </tr>
        </thead>
        <tbody>
          {w.containers.length === 0 && (
            <tr>
              <td colSpan={3} className="muted">No containers</td>
            </tr>
          )}
          {w.containers.map((c) => (
            <tr key={c.id} data-container={c.name} data-status={c.status}>
              <th scope="row">
                {c.name} <span className="muted small">{c.image}</span>
              </th>
              <td>
                <span className={`badge ${c.status === 'running' ? 'badge--ok' : 'badge--bad'}`}>{c.status === 'running' ? 'Running' : `Exited (${c.exitCode})`}</span>
              </td>
              <td className="small">
                {c.port ? `localhost:${c.port.host} → ${c.port.container}` : 'no published port'}
                {c.volume ? ` · volume ${c.volume}` : ''}
                {c.image.startsWith('postgres') ? ` · ${ordersIn(w, c)} orders` : ''}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="muted small" data-testid="docker-volumes">
        Volumes: {Object.keys(w.volumes).length ? Object.entries(w.volumes).map(([v, n]) => `${v} (${n} orders)`).join(', ') : 'none'} · Images:{' '}
        {w.images.map((i) => `${i.repo}:${i.tag} ${i.sizeMb >= 1000 ? `${(i.sizeMb / 1000).toFixed(2)} GB` : `${i.sizeMb} MB`}`).join(', ')}
      </p>
    </>
  );
}

export default function DockerLab({ lab, mode }: CommandLabProps) {
  return <CommandWorkspace id="docker" plan={plan} Scene={CommandScene} mode={mode}>
    <TerminalLab snapshot={dockerSession} lab={lab} sim={DOCKER_SIM} panel={Panel} panelTitle="Containers on your laptop" />
  </CommandWorkspace>;
}
