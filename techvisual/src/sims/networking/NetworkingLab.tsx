import type { Lab } from '../../data/labs';
import { networkSession } from './session';
import { TerminalLab } from '../shared/TerminalLab';
import { NETWORK_SIM, systemResolve, type NetWorld } from './network';

/** A findings board: each row fills in once the learner has run a command that reveals it. */
function Panel(w: NetWorld) {
  const seen = (pred: (e: string) => boolean) => w.events.some(pred);
  const laptopSees = systemResolve({ ...w, host: 'laptop' }, 'api.shop.example.com').ip;
  const rows: { label: string; known: boolean; value: string; good: boolean }[] = [
    { label: 'Public DNS answer for api.shop.example.com', known: seen((e) => e === 'dig:api.shop.example.com'), value: '203.0.113.20', good: true },
    {
      label: 'Address the laptop actually uses',
      known: seen((e) => e === 'getent:api.shop.example.com' || e === 'cat-hosts:laptop' || e === 'hosts-fixed'),
      value: `${laptopSees}${w.hostsStale ? ' (from /etc/hosts)' : ' (from DNS)'}`,
      good: !w.hostsStale,
    },
    {
      label: 'TCP 443 on api-server from outside',
      known: seen((e) => e === 'ufw-status' || e === 'ufw-allow-443' || e === 'nc:api.shop.example.com:443' || e === 'nc:203.0.113.20:443'),
      value: w.port443Open ? 'allowed by the firewall' : 'blocked by the firewall (ufw)',
      good: w.port443Open,
    },
    { label: 'nginx on api-server', known: seen((e) => e === 'ss' || e === 'nginx-status' || e === 'api-ok-local'), value: 'running, listening on 80 and 443', good: true },
  ];
  return (
    <>
      <p className="muted small">
        You are on <strong data-testid="net-host">{w.host}</strong>. Path: laptop → home router → ISP → transit → shop load balancer and api-server.
      </p>
      <table className="status-table" data-testid="net-status">
        <caption className="visually-hidden">Findings so far</caption>
        <tbody>
          {rows.map((r) => (
            <tr key={r.label} data-known={r.known}>
              <th scope="row">{r.label}</th>
              <td>
                {r.known ? (
                  <>
                    <span className={`badge ${r.good ? 'badge--ok' : 'badge--bad'}`}>{r.good ? 'OK' : 'Problem'}</span> {r.value}
                  </>
                ) : (
                  <span className="muted">Not checked yet</span>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  );
}

export default function NetworkingLab({ lab }: { lab: Lab }) {
  return <TerminalLab snapshot={networkSession} lab={lab} sim={NETWORK_SIM} panel={Panel} panelTitle="Network" />;
}
