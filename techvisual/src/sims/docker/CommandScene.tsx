import type { DockerWorld } from './docker';
import '../../styles/command-docker.css';

export default function CommandScene({ world }: { world: DockerWorld }) {
  // Keep the lab's unrelated, failed API out of the web route.
  const shop = world.containers.filter(c => c.image === 'shop-web:1.0').at(-1);
  const open = shop?.status === 'running' && shop.port?.container === 80;
  const caption = !shop
    ? world.events.includes('images') ? 'Image found · no shop container yet' : 'Waiting for a shop container'
    : shop.status === 'exited' ? 'Stopped · settings kept'
    : !shop.port ? 'Running · no published port'
    : !open ? 'Running · shop listens on port 80'
    : 'Running · shop reachable';

  return (
    <div className="docker-route" data-open={open} data-testid="docker-route">
      <div className="docker-route__side">
        <svg aria-hidden="true" viewBox="0 0 64 44">
          <rect x="7" y="4" width="50" height="32" rx="3" />
          <path d="M2 39h60l-5 3H7z M7 12h50 M12 8h1m4 0h1m4 0h1" />
          {open && <path d="M25 23l5 5 9-10" />}
        </svg>
        <strong>Laptop</strong>
        <span>{shop?.port ? `Port ${shop.port.host}` : 'No port'}</span>
      </div>
      <svg aria-hidden="true" className="docker-route__link" viewBox="0 0 60 44">
        {open
          ? <path d="M2 17h55l-6-6m6 6-6 6M58 29H3l6-6m-6 6 6 6" />
          : <path d="M2 22h16m24 0h16M25 17l10 10m0-10L25 27" />}
      </svg>
      <div className="docker-route__side">
        <svg aria-hidden="true" viewBox="0 0 64 44">
          <path d="M7 9l34-6 16 5v28l-34 6-16-6zM7 9l16 5 34-6M23 14v28M29 18v17m7-18v17m7-18v17m7-19v17M15 12v26" />
        </svg>
        <strong>{shop?.name || 'Container'}</strong>
        <span>{shop?.port ? `Port ${shop.port.container}` : 'Unmapped'}</span>
      </div>
      <strong className="docker-route__state">{caption}</strong>
    </div>
  );
}
