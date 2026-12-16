import { DISK_GB, diskPct, usedGb, type LinuxWorld } from './linux';
import '../../styles/command-linux.css';

export default function CommandScene({ world }: { world: LinuxWorld }) {
  const used = usedGb(world);
  const pct = diskPct(world);
  const debug = world.debugGb;
  const active = world.shopApi === 'active';
  return (
    <div className="linux-meter">
      <div className="linux-meter__row">
        <strong>Root disk /</strong>
        <strong className={pct >= 98 ? 'linux-meter__bad' : 'linux-meter__ok'}>{pct}% used</strong>
      </div>
      <div className="linux-meter__bar" aria-hidden="true">
        <span style={{ width: `${(used - debug) / DISK_GB * 100}%` }} />
        <span style={{ width: `${debug / DISK_GB * 100}%` }} />
      </div>
      <div className="linux-meter__row">
        <span>{used.toFixed(1)} of {DISK_GB} GB used</span>
        <span>{(DISK_GB - used).toFixed(1)} GB free</span>
      </div>
      <div className="linux-meter__row">
        <span>{world.debugDeleted ? 'Removed log' : 'Debug log'}</span>
        <strong>{debug.toFixed(1)} GB{world.debugDeleted && debug > 0 && ' still open'}</strong>
      </div>
      <div className="linux-meter__row linux-meter__service">
        <strong>shop-api</strong>
        <strong className={active ? 'linux-meter__ok' : 'linux-meter__bad'}>
          <span aria-hidden="true">{active ? '✓' : '×'}</span> {active ? 'Running' : 'Failed'}
        </strong>
      </div>
    </div>
  );
}
