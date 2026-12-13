import { useState } from 'react';
import { Icon } from '../../components/Icons';
import type { LessonIntroduction } from '../../content/schema';
import { useI18n } from '../../i18n/useI18n';
import { WorkshopSpeech } from './WorkshopSpeech';

/** The name stays put while the count changes. This is independent of the Python editor. */
function AppleCounter() {
  const { t } = useI18n();
  const [extra, setExtra] = useState(false);
  const count = extra ? 3 : 2;
  return (
    <div className="apple-counter">
      <div className="apple-counter__fruit" aria-hidden="true">
        {Array.from({ length: count }, (_, i) => (
          <svg key={i} width="44" height="48" viewBox="0 0 48 52">
            <path fill="#944023" d="M23 20Q25 10 19 4l4-2q5 7 3 18Z" />
            <path fill="#38a768" d="M25 13Q25 1 41 3Q39 13 25 13Z" />
            <path fill="#d73748" d="M24 16C9 8 0 20 5 36Q11 54 24 48Q37 54 43 36C48 20 39 8 24 16Z" />
            <path fill="#fc5561" d="M23 16C9 9 2 24 9 37Q14 46 23 45Z" />
            <path d="M16 20Q11 22 11 28" stroke="#ffe7dc" strokeWidth="3" strokeLinecap="round" fill="none" />
          </svg>
        ))}
      </div>
      <dl aria-live="polite" aria-atomic="true">
        <div><dt>{t('intro.name')}</dt><dd>apples</dd></div>
        <div><dt>{t('intro.value')}</dt><dd>{count}</dd></div>
      </dl>
      <button className="btn" type="button" onClick={() => setExtra(!extra)}>
        {extra ? t('intro.removeApple') : t('intro.addApple')}
      </button>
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
          <h3><Icon name="path" />{t('intro.purpose')}</h3>
          <p>{intro.purpose}</p>
        </div>
        <div>
          <h3><Icon name="learn" />{t('intro.example')}</h3>
          <p>{intro.example}</p>
        </div>
      </div>
      {lessonId === 'variables-types-memory' && <AppleCounter />}
      <WorkshopSpeech caption={[intro.question, intro.meaning, intro.purpose, intro.example].join(' ')} label={t('intro.listen')} />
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
