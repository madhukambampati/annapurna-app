import { findDeployment, podsOf, TICK_SECONDS, type Cluster, type Pod } from './cluster';
import '../../styles/command-kubernetes.css';

function PodSlot({ pod }: { pod?: Pod }) {
  const running = pod?.phase === 'Running';
  const stopping = pod?.phase === 'Terminating';
  const starting = pod?.phase === 'ContainerCreating';
  return (
    <span className="kube-slot" data-phase={pod?.phase ?? 'empty'}>
      <svg viewBox="0 0 26 26" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" aria-hidden="true">
        {pod ? (
          <>
            <path d="M13 2 24 8v10l-11 6-11-6V8Z" fill="currentColor" fillOpacity={running ? 0.18 : 0.06} />
            {running
              ? <path d="m2 8 11 6 11-6M13 14v10" />
              : stopping ? <path d="M8 13h10" />
              : starting ? <path d="M8 13h10m-5-5v10" />
              : <path d="M13 7v8m0 2v2" />}
          </>
        ) : <path d="m13 11 11 6-11 6-11-6Z" strokeDasharray="3 2" />}
      </svg>
      {pod && <span className="visually-hidden">{pod.name} · {pod.phase}</span>}
    </span>
  );
}

function summary(pods: Pod[], target: number, ready: number) {
  const moving = pods.filter(p => p.phase !== 'Running');
  if (moving.length) {
    const counts = new Map<string, number>();
    for (const pod of moving) {
      const label = pod.phase === 'ContainerCreating' ? 'starting' : pod.phase === 'Terminating' ? 'stopping' : pod.phase;
      counts.set(label, (counts.get(label) ?? 0) + 1);
    }
    return Array.from(counts, ([label, count]) => `${count} ${label}`).join(' · ');
  }
  if (ready < target) return `Waiting for ${target - ready} more to start`;
  if (ready > target) return `Waiting for ${ready - target} to stop`;
  return 'Each cube is a pod. Dashes show free space.';
}

export default function CommandScene({ world }: { world: Cluster }) {
  const web = findDeployment(world, 'web')!;
  const pods = podsOf(world, 'web');
  const ready = pods.filter(p => p.phase === 'Running').length;
  return (
    <figure className="kube-map" aria-label="Web pods on worker machines">
      <figcaption>
        <strong>web · {ready} ready · target {web.replicas}</strong>
        <span>{world.tick * TICK_SECONDS}s</span>
      </figcaption>
      {world.nodes.map(node => {
        const assigned = pods.filter(p => p.node === node.name);
        const slots = Math.max(assigned.length, Math.floor(node.cpu / web.cpu));
        const count = assigned.filter(p => p.phase === 'Running').length;
        return (
          <div className="kube-map__row" key={node.name}>
            <span>{node.name}</span>
            <div className="kube-map__slots">
              {Array.from({ length: slots }, (_, i) => <PodSlot key={assigned[i]?.name ?? i} pod={assigned[i]} />)}
            </div>
            <span>{!node.ready ? 'Offline' : !node.schedulable ? 'Cordoned' : `${count} ready`}</span>
          </div>
        );
      })}
      <div aria-live="polite">{summary(pods, web.replicas, ready)}</div>
    </figure>
  );
}
