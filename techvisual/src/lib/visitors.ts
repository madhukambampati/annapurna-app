import { storage, STORAGE_KEYS } from './storage';

export interface VisitorCounts { monthly: number; live: number }
const KEY = STORAGE_KEYS.visitor;
const WINDOW = 30 * 86_400_000;
const WRITE_INTERVAL = 60_000;
const POLL = 30_000;
const ACTIVE = 300_000;
const UUID = /^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/;

function readOnly() {
  return navigator.doNotTrack === '1' || navigator.webdriver ||
    ('globalPrivacyControl' in navigator && navigator.globalPrivacyControl === true);
}

// Serialize first visits from simultaneous tabs. Never submit a throwaway ID
// when persistence is blocked, or recreate the key after "Delete all data".
function identify(time: number, first: boolean) {
  const raw = storage.get(KEY);
  if (!first && !raw) return;
  const [saved, seen] = raw?.split(':') ?? [];
  const id = saved && UUID.test(saved) && Number.isSafeInteger(Number(seen)) && Number(seen) > time - WINDOW
    ? saved : crypto.randomUUID();
  return storage.set(KEY, id + ':' + time) ? id : undefined;
}

function valid(value: VisitorCounts | null): value is VisitorCounts {
  return !!value && Number.isSafeInteger(value.monthly) && Number.isSafeInteger(value.live)
    && value.live >= 0 && value.live <= value.monthly;
}

function send(id: string | undefined, time: number, signal?: AbortSignal) {
  return fetch('/api/visitors', {
    method: id ? 'POST' : 'GET',
    headers: id ? { 'X-TechVisual-Visitor': id, 'X-TechVisual-Idle-Ms': String(Math.max(0, Date.now() - time)) } : {},
    cache: 'no-store', credentials: 'omit', referrer: '', referrerPolicy: 'strict-origin', redirect: 'error',
    keepalive: !!id, signal,
  });
}

export function observeVisitors(anchor: HTMLElement, show: (value: VisitorCounts | null) => void) {
  let active = true;
  let near = !('IntersectionObserver' in window);
  let first = true;
  let pending = 0;
  let lastWrite = 0;
  let timer: number | undefined;
  let polling: number | undefined;
  let request: AbortController | undefined;
  let submitting = false;
  const visible = () => active && !document.hidden && navigator.onLine;

  async function refresh() {
    if (request || !visible()) return;
    const now = Date.now();
    const visit = pending && now - lastWrite >= WRITE_INTERVAL && now - pending < ACTIVE;
    if (!visit && !near) return;
    const controller = new AbortController();
    request = controller;
    const timeout = window.setTimeout(() => controller.abort(), 8_000);
    try {
      let id: string | undefined;
      const time = pending;
      if (visit) {
        pending = 0;
        lastWrite = now;
        const claim = () => visible() && !controller.signal.aborted && !readOnly()
          ? identify(time, first) : undefined;
        id = navigator.locks ? await navigator.locks.request(KEY, { signal: controller.signal }, claim) : claim();
        first = false;
      }
      if (!visible() || controller.signal.aborted || (!id && !near)) return;
      submitting = !!id;
      const response = await send(id, time, controller.signal);
      const data = response.ok && response.status !== 204 ? await response.json() : null;
      if (visible() && request === controller) show(valid(data) ? data : null);
    } catch {
      if (active && request === controller) show(null);
    } finally {
      window.clearTimeout(timeout);
      if (request === controller) {
        request = undefined;
        submitting = false;
        if (pending && visible()) scheduleVisit();
      }
    }
  }

  // Send the last interaction time even when several actions were batched.
  // Merely reading the totals must never extend a visitor's presence.
  function scheduleVisit() {
    if (timer !== undefined || !pending) return;
    const delay = Math.max(0, lastWrite + WRITE_INTERVAL - Date.now());
    timer = window.setTimeout(() => {
      timer = undefined;
      if (Date.now() - pending >= ACTIVE) pending = 0;
      else void refresh();
    }, delay);
  }
  function activity(event: Event) {
    if (!event.isTrusted || !visible() || readOnly()) return;
    pending = Date.now();
    scheduleVisit();
  }
  function updatePolling() {
    window.clearInterval(polling);
    if (near && visible()) polling = window.setInterval(refresh, POLL);
  }
  function visibility() {
    updatePolling();
    if (!visible()) {
      if (!submitting || !navigator.onLine) request?.abort();
      request = undefined;
      submitting = false;
      window.clearTimeout(timer);
      timer = undefined;
      // A tab can close between the last action and the trailing report.
      // Flush only that action, never a fresh heartbeat just for leaving.
      if (document.hidden && navigator.onLine && pending && Date.now() - pending < ACTIVE && !first && !readOnly()) {
        const id = identify(pending, false);
        if (id) void send(id, pending).catch(() => {});
        pending = 0;
      }
      show(null);
    } else {
      if (first && !readOnly()) pending = Date.now();
      if (pending && Date.now() - pending >= ACTIVE) pending = 0;
      if (pending) scheduleVisit();
      if (near) void refresh();
    }
  }
  const observer = 'IntersectionObserver' in window ? new IntersectionObserver(entries => {
    near = entries.some(entry => entry.isIntersecting);
    updatePolling();
    if (near) void refresh();
  }, { rootMargin: '120px' }) : null;
  observer?.observe(anchor);
  const inputs = ['pointerdown', 'keydown', 'scroll', 'touchstart', 'wheel'];
  for (const name of inputs) window.addEventListener(name, activity, { passive: true, capture: true });
  document.addEventListener('visibilitychange', visibility);
  window.addEventListener('online', visibility);
  window.addEventListener('offline', visibility);
  visibility();

  return () => {
    active = false;
    observer?.disconnect();
    window.clearInterval(polling);
    window.clearTimeout(timer);
    request?.abort();
    for (const name of inputs) window.removeEventListener(name, activity, true);
    document.removeEventListener('visibilitychange', visibility);
    window.removeEventListener('online', visibility);
    window.removeEventListener('offline', visibility);
  };
}
