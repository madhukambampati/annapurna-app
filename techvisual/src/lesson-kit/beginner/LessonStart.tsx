import type { LessonContent } from '../../content/schema';
import { useI18n } from '../../i18n/useI18n';
import { WorkshopSpeech } from './WorkshopSpeech';

export function LessonTerms({ words }: { words: LessonContent['vocabulary'] }) {
  const { t } = useI18n();
  const entries = Object.entries(words);
  return (
    <details className="lesson-words" id="lesson-words" open>
      <summary>{t('intro.words')}</summary>
      <dl>
        {entries.map(([name, meaning]) => <div key={name}><dt>{name}</dt><dd>{meaning}</dd></div>)}
      </dl>
      <WorkshopSpeech label={t('intro.listenWords')} caption={entries.map(([name, meaning]) => name + '. ' + meaning).join(' ')} />
    </details>
  );
}
