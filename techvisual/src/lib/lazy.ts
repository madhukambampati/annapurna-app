import { lazy as reactLazy } from 'react';

// During a full navigation WebKit cancels outstanding imports after
// beforeunload, while the old document can still paint for several seconds.
// Rejecting a React.lazy promise here would replace that page with LoadError.
export async function loadPagePart<T>(load: () => Promise<T>): Promise<T> {
  const events = new AbortController();
  const { signal } = events;
  let leaving = false;
  let hidden = false;
  window.addEventListener('beforeunload', () => { leaving = true; }, { signal });
  window.addEventListener('pagehide', () => { hidden = true; }, { signal });
  window.addEventListener('pageshow', () => { leaving = hidden = false; }, { signal });

  try {
    return await load();
  } catch (error) {
    if (!leaving || !(error instanceof TypeError) || error.message !== 'Importing a module script failed.') {
      throw error;
    }

    // If Back restores this document, or navigation was cancelled, give the
    // interrupted component one fresh attempt. Some browsers cache failures,
    // so the normal error boundary and Try again still handle a second error.
    await new Promise<void>(resolve => {
      const resume = () => { window.clearTimeout(timer); resolve(); };
      const timer = window.setTimeout(() => { if (!hidden) resume(); }, 5_000);
      window.addEventListener('pageshow', resume, { signal });
      window.addEventListener('pointerdown', resume, { signal });
      window.addEventListener('keydown', resume, { signal });
    });
    return load();
  } finally {
    events.abort();
  }
}

export const lazy: typeof reactLazy = load => reactLazy(() => loadPagePart(load));
