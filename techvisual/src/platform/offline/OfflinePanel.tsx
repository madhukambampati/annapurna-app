/**
 * Opt-in offline download (ported from the Codex branch). Registers the
 * build-generated /techvisual-offline.js service worker only when the learner
 * asks, and removes it and its cache on request. Progress stays in
 * localStorage and is never touched.
 */
import { useEffect, useState } from 'react';

export const OFFLINE_WORKER = '/techvisual-offline.js';
export const OFFLINE_CACHE_PREFIX = 'techvisual-offline-';

type Status = 'idle' | 'busy' | 'ready' | 'removed' | 'error';

const ownsWorker = (r: ServiceWorkerRegistration | undefined) =>
  [r?.active, r?.waiting, r?.installing].some((w) => w && new URL(w.scriptURL).pathname === OFFLINE_WORKER);

const MESSAGES: Record<Exclude<Status, 'idle'>, string> = {
  busy: 'Updating the offline download…',
  ready: 'Offline download ready. Lessons, labs, scenarios and your dashboard now open without a connection in this browser.',
  removed: 'Offline download removed. Your learning progress is still saved.',
  error: 'The offline download could not be updated. Check your connection and the storage available to this browser.',
};

export function OfflinePanel() {
  const supported = typeof navigator !== 'undefined' && 'serviceWorker' in navigator && typeof window !== 'undefined' && 'caches' in window;
  const [status, setStatus] = useState<Status>('idle');

  useEffect(() => {
    if (!supported) return;
    let alive = true;
    navigator.serviceWorker
      .getRegistration('/')
      .then((r) => { if (alive && ownsWorker(r) && r?.active?.state === 'activated') setStatus('ready'); })
      .catch(() => {});
    return () => { alive = false; };
  }, [supported]);

  async function install() {
    setStatus('busy');
    try {
      const existing = await navigator.serviceWorker.getRegistration('/');
      if (existing && !ownsWorker(existing)) throw new Error('Another service worker controls this site');
      const r = await navigator.serviceWorker.register(OFFLINE_WORKER);
      const worker = r.installing ?? r.waiting ?? r.active;
      if (!worker) throw new Error('Service worker unavailable');
      if (worker.state !== 'activated') {
        await new Promise<void>((resolve, reject) => {
          const changed = () => {
            if (worker.state === 'redundant') { worker.removeEventListener('statechange', changed); reject(new Error('Installation failed')); }
            else if (worker.state === 'activated') { worker.removeEventListener('statechange', changed); resolve(); }
          };
          worker.addEventListener('statechange', changed);
          changed();
        });
      }
      setStatus('ready');
    } catch {
      setStatus('error');
    }
  }

  async function remove() {
    setStatus('busy');
    try {
      const r = await navigator.serviceWorker.getRegistration('/');
      if (r && ownsWorker(r)) await r.unregister();
      const names = await caches.keys();
      await Promise.all(names.filter((n) => n.startsWith(OFFLINE_CACHE_PREFIX)).map((n) => caches.delete(n)));
      setStatus('removed');
    } catch {
      setStatus('error');
    }
  }

  return (
    <section aria-labelledby="offline-heading" className="panel" data-testid="offline-panel">
      <h2 id="offline-heading">Offline learning</h2>
      {supported ? (
        <>
          <p>
            Download the site&apos;s public learning files (about 3 MB, or 8 MB in older browsers) so lessons, labs, scenarios and this dashboard open without a connection. Nothing is downloaded until you
            choose to. Your progress already stays in this browser. Removing the download keeps that progress. The browser may clear downloaded files if it runs low on storage.
          </p>
          <p>
            <button className="btn btn--primary" type="button" disabled={status === 'busy' || status === 'ready'} onClick={() => void install()}>
              Download offline lessons
            </button>{' '}
            <button className="btn" type="button" disabled={status === 'busy'} onClick={() => void remove()}>
              Remove offline download
            </button>
          </p>
        </>
      ) : (
        <p>Offline downloads need a browser that supports service workers, on HTTPS or localhost.</p>
      )}
      {status !== 'idle' && <p role="status">{MESSAGES[status]}</p>}
    </section>
  );
}
