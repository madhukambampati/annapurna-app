import { useState } from 'react';
import { Icon } from '../../components/Icons';
import type { LessonIntroduction } from '../../content/schema';
import { useI18n } from '../../i18n/useI18n';
import { WorkshopSpeech } from './WorkshopSpeech';

/** Local practice only. The Python workshop starts from its own initial value. */
function TicketVariable() {
  const { t } = useI18n();
  const [count, setCount] = useState(2);
  return (
    <div className="ticket-variable" role="group" aria-label={t('intro.queue')}>
      <dl aria-live="polite" aria-atomic="true">
        <div><dt>{t('intro.name')}</dt><dd>tickets</dd></div>
        <div><dt>{t('intro.value')}</dt><dd>{count}</dd></div>
      </dl>
      <div className="ticket-variable__actions">
        <button type="button" className="btn btn--primary" onClick={() => setCount(count + 1)} disabled={count >= 99}>{t('intro.newTicket')}</button>
        <button type="button" className="btn" onClick={() => setCount(count - 1)} disabled={count === 0}>{t('intro.resolveTicket')}</button>
        <button type="button" className="ticket-variable__reset" onClick={() => setCount(2)}>{t('intro.reset')}</button>
      </div>
    </div>
  );
}

/** An optional, unscored check. Opening an answer never awards progress. */
export function LessonIntro({ intro, lessonId }: { intro: LessonIntroduction; lessonId: string }) {
  const { t } = useI18n();
  return (
    <section className="lesson-intro" id="lesson-intro" aria-labelledby="intro-question">
      <h2 id="intro-question">{intro.question}</h2>
      <p className="lesson-intro__meaning">{intro.meaning}</p>
      <div className="lesson-intro__steps">
        <div>
          <h3>{t('intro.purpose')}</h3>
          <p>{intro.purpose}</p>
        </div>
        <div>
          <h3>{t('intro.example')}</h3>
          <p>{intro.example}</p>
        </div>
      </div>
      {lessonId === 'variables-types-memory' && <TicketVariable />}
      <WorkshopSpeech showHint caption={[intro.question, intro.meaning, intro.purpose, intro.example].join(' ')} label={t('intro.listen')} />
      <details className="lesson-intro__check">
        <summary>
          <span>{t('intro.check')}</span>
          <strong>{intro.check}</strong>
          <span className="lesson-intro__reveal">
            <span>{t('intro.reveal')}</span><span>{t('intro.hide')}</span><Icon name="chevron" />
          </span>
        </summary>
        <p>{intro.answer}</p>
      </details>
    </section>
  );
}
