import { useEffect, useState } from 'react';
import { useI18n } from '../i18n/useI18n';

const WORKER = '/techvisual-offline.js';
const PREFIX = 'techvisual-offline-';
const ownsWorker = (registration: ServiceWorkerRegistration | undefined) =>
  [registration?.active, registration?.waiting, registration?.installing]
    .some((worker) => worker && new URL(worker.scriptURL).pathname === WORKER);

export function OfflinePanel() {
  const { t } = useI18n();
  const supported = 'serviceWorker' in navigator && 'caches' in window;
  const [status, setStatus] = useState<'idle' | 'busy' | 'ready' | 'removed' | 'error'>('idle');

  useEffect(() => {
    if (!supported) return;
    let alive = true;
    void navigator.serviceWorker.getRegistration('/').then((registration) => {
      if (alive && ownsWorker(registration) && registration?.active?.state === 'activated') setStatus('ready');
    }).catch(() => {});
    return () => { alive = false; };
  }, [supported]);

  async function install() {
    setStatus('busy');
    try {
      const existing = await navigator.serviceWorker.getRegistration('/');
      if (existing && !ownsWorker(existing)) throw new Error('Service worker scope is already in use');
      const registration = await navigator.serviceWorker.register(WORKER);
      const worker = registration.installing ?? registration.waiting ?? registration.active;
      if (!worker) throw new Error('Service worker unavailable');
      if (worker.state !== 'activated' && !registration.active) {
        await new Promise<void>((resolve, reject) => {
          function stateChanged() {
            if (worker?.state !== 'activated' && worker?.state !== 'redundant') return;
            worker.removeEventListener('statechange', stateChanged);
            if (worker.state === 'redundant') reject(new Error('Installation failed'));
            else resolve();
          }
          worker.addEventListener('statechange', stateChanged);
          stateChanged();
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
      const registration = await navigator.serviceWorker.getRegistration('/');
      if (registration && ownsWorker(registration)) await registration.unregister();
      const names = await caches.keys();
      await Promise.all(names.filter((name) => name.startsWith(PREFIX)).map((name) => caches.delete(name)));
      setStatus('removed');
    } catch {
      setStatus('error');
    }
  }

  return <section className="panel platform-backup" aria-labelledby="offline-heading">
    <h2 id="offline-heading">{t('offline.heading')}</h2>
    <p>{t(supported ? 'offline.description' : 'offline.unsupported')}</p>
    {supported && <div>
      <button className="platform-button" type="button" disabled={status === 'busy' || status === 'ready'} onClick={() => { void install(); }}>{t('offline.enable')}</button>
      {' '}<button className="platform-button" type="button" disabled={status === 'busy'} onClick={() => { void remove(); }}>{t('offline.remove')}</button>
    </div>}
    {status !== 'idle' && <p role="status">{t(`offline.${status}`)}</p>}
  </section>;
}
