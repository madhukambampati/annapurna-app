import { useI18n } from '../i18n/useI18n';

export function LastReviewed({ date }: { date: string }) {
  const { t, formatDate } = useI18n();
  return (
    <p className="last-reviewed" data-reviewed={date}>
      {t('lesson.lastReviewed', { date: formatDate(date) })} · {t('lesson.reviewStatus')}
    </p>
  );
}
