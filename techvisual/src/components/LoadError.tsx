import { Component, useLayoutEffect, type ReactNode } from 'react';
import { pageTitle, SITE_NAME } from '../seo/meta';

const ERROR_TITLE = 'This page could not load';

/**
 * Shown when part of a page could not be downloaded, usually because the
 * connection dropped. Without it, an in-app link opened offline did nothing
 * visible (QA TV-022).
 */
export function LoadError({ onRetry }: { onRetry?: () => void }) {
  useLayoutEffect(() => {
    document.title = pageTitle(ERROR_TITLE, SITE_NAME);
  }, []);
  const offline = typeof navigator !== 'undefined' && navigator.onLine === false;
  return (
    <div className="notice load-error" role="alert" data-testid="load-error">
      <h1>{ERROR_TITLE}</h1>
      <p>
        {offline
          ? 'You appear to be offline. Check your connection, then try again.'
          : 'Part of the page did not download. This usually means the connection dropped, or the site was updated while this tab was open.'}
      </p>
      <p>
        <button type="button" className="btn btn--primary" onClick={onRetry ?? (() => window.location.reload())} data-testid="load-retry">
          Try again
        </button>
      </p>
    </div>
  );
}

/** Catches a page that fails to load or render, so the rest of the site keeps working. Reset by changing `resetKey` (the path). */
export class PageErrorBoundary extends Component<{ resetKey: string; children: ReactNode }, { failedAt: string | null }> {
  state = { failedAt: null as string | null };

  static getDerivedStateFromError(): Partial<{ failedAt: string | null }> {
    return { failedAt: '' };
  }

  componentDidCatch() {
    this.setState({ failedAt: this.props.resetKey });
  }

  render() {
    const { failedAt } = this.state;
    if (failedAt !== null && (failedAt === '' || failedAt === this.props.resetKey)) return <LoadError />;
    return this.props.children;
  }
}
