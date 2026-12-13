import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import type { ItemKey, Level } from '../data/types';
import { useI18n } from '../i18n/useI18n';
import { toggleBookmark } from '../platform/progress/model';
import { useProgress, useProgressUpdate } from '../platform/progress/store';
import type { Breadcrumb } from '../seo/meta';

/** Page heading with breadcrumbs (also emitted as structured data by useDocumentHead). */
export function PageHeader({
  title, intro, crumbs, children, eyebrow,
}: {
  title: string;
  intro?: ReactNode;
  crumbs?: readonly Breadcrumb[];
  eyebrow?: string;
  children?: ReactNode;
}) {
  const { t } = useI18n();
  return (
    <header className="page-header">
      {crumbs && crumbs.length > 1 && (
        <nav aria-label={t('breadcrumb.label')} className="breadcrumbs">
          <ol>
            {crumbs.map((c, i) => (
              <li key={c.path}>{i < crumbs.length - 1 ? <Link to={c.path}>{c.name}</Link> : <span aria-current="page">{c.name}</span>}</li>
            ))}
          </ol>
        </nav>
      )}
      {eyebrow && <p className="eyebrow">{eyebrow}</p>}
      <h1>{title}</h1>
      {intro && <div className="page-header__intro">{intro}</div>}
      {children}
    </header>
  );
}

export function LevelBadge({ level }: { level: Level }) {
  const { t } = useI18n();
  return <span className={`badge badge--level badge--${level}`}>{t(`level.${level}`)}</span>;
}

export function PlannedBadge() {
  const { t } = useI18n();
  return <span className="badge badge--muted">{t('status.planned')}</span>;
}

export function Minutes({ minutes }: { minutes: number }) {
  const { t } = useI18n();
  return <span className="meta-chip">{t('meta.minutes', { minutes })}</span>;
}

export function BookmarkButton({ itemKey, label }: { itemKey: ItemKey; label: string }) {
  const { t } = useI18n();
  const progress = useProgress();
  const update = useProgressUpdate();
  const on = progress.bookmarks.includes(itemKey);
  return (
    <button
      type="button"
      className={`btn btn--quiet bookmark-btn${on ? ' bookmark-btn--on' : ''}`}
      aria-pressed={on}
      onClick={() => update((p) => toggleBookmark(p, itemKey))}
      data-testid="bookmark"
      title={`${on ? t('bookmark.remove') : t('bookmark.add')}: ${label}`}
    >
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M7 4h10v16l-5-4-5 4z" />
      </svg>
      {on ? t('bookmark.remove') : t('bookmark.add')}
    </button>
  );
}

/** Card linking to a published item. */
export function Card({
  to, title, summary, eyebrow, art, meta, testId, children, onOpen, headingLevel = 3,
}: {
  to?: string;
  title: string;
  summary?: string;
  eyebrow?: string;
  art?: ReactNode;
  meta?: ReactNode;
  testId?: string;
  onOpen?: () => void;
  children?: ReactNode;
  headingLevel?: 2 | 3;
}) {
  const Heading = headingLevel === 2 ? 'h2' : 'h3';
  return (
    <li className={`card${to ? '' : ' card--planned'}${art ? ' card--illustrated' : ''}`} data-testid={testId}>
      {art && <div className="card__art" aria-hidden="true">{art}</div>}
      {eyebrow && <p className="card__eyebrow">{eyebrow}</p>}
      <Heading className="card__title">{to ? <Link to={to} onClick={onOpen} className="card__link">{title}</Link> : title}</Heading>
      {summary && <p className="card__summary">{summary}</p>}
      {meta && <div className="card__meta">{meta}</div>}
      {children}
    </li>
  );
}

/** A labelled progress bar with a text value (not only colour). */
export function ProgressBar({ value, label, text }: { value: number; label: string; text: string }) {
  const pct = Math.round(Math.max(0, Math.min(1, value)) * 100);
  return (
    <div className="progress">
      <span className="progress__bar" role="progressbar" aria-label={label} aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}>
        <span style={{ width: `${pct}%` }} />
      </span>
      <span className="progress__text">{text}</span>
    </div>
  );
}

export function ExternalLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer">
      {children}
    </a>
  );
}
