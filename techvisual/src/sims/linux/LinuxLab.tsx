import type { Lab } from '../../data/labs';
import { StatusRows } from '../shared/StatusRows';
import { TerminalLab } from '../shared/TerminalLab';
import { cpuTotal, DISK_GB, diskPct, LINUX_SIM, usedGb, type LinuxWorld } from './linux';

function Panel(w: LinuxWorld) {
  const pct = diskPct(w);
  const busiest = [...w.procs].sort((a, b) => b.cpu - a.cpu)[0]!;
  return (
    <>
      <p className="deploy-line" data-testid="linux-summary">
        Disk / <strong data-testid="linux-disk">{pct}%</strong> used ({usedGb(w).toFixed(1)} of {DISK_GB} GB) · CPU {cpuTotal(w).toFixed(1)}%
      </p>
      <StatusRows
        testId="linux-status"
        caption="Server health"
        rows={[
          { label: 'Root filesystem', value: `${pct}% used`, good: pct < 80 },
          { label: 'shop-api service', value: w.shopApi === 'active' ? 'active (running)' : 'failed', good: w.shopApi === 'active' },
          { label: 'Busiest process', value: `${busiest.cmd.split(' ').slice(0, 2).join(' ')} at ${busiest.cpu.toFixed(1)}% CPU`, good: busiest.cpu < 50 },
          { label: '/opt/backup.sh', value: w.backupExec ? 'executable (-rwxr-xr-x)' : 'not executable (-rw-r--r--)', good: w.backupExec },
        ]}
      />
    </>
  );
}

export default function LinuxLab({ lab }: { lab: Lab }) {
  return <TerminalLab lab={lab} sim={LINUX_SIM} panel={Panel} panelTitle="Server web-1" />;
}
