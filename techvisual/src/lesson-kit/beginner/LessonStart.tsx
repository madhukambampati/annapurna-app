import { useState } from 'react';
import { Link } from 'react-router-dom';
import { CodeBlock } from '../../components/CodeBlock';
import { ExternalLink } from '../../components/ui';
import type { LessonContent } from '../../content/schema';
import { exampleSetup } from '../../data/exampleSetup';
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

/** A self-contained route from the browser activity to a first local run.
 * Checkmarks belong to this visit only and award no completion or XP. */
export function ExampleGuide({ lessonId }: { lessonId: string }) {
  const { t } = useI18n();
  const [windows, setWindows] = useState(false);
  const guide = exampleSetup[lessonId];
  if (!guide) return null;
  const [practice, ...steps] = guide.steps;
  return (
    <details className="example-guide" id="setup">
      <summary>{t('setup.title')}</summary>
      <h3>{guide.title}</h3>
      <div className="example-guide__browser">
        <p>{practice}</p>
        <Link to="#experiment">{t('setup.practice')}</Link>
      </div>
      <h4>{t('setup.local')}</h4>
      <p>{t('setup.info')}</p>
      {lessonId !== 'power-bi' && (
        <details className="example-guide__terminal">
          <summary>{t('setup.terminal')}</summary>
          <p>{t('setup.windows')}</p>
          <p>{t('setup.mac')}</p>
          <p>{t('setup.linux')}</p>
          <p>{t('setup.files')}</p>
        </details>
      )}
      <ExternalLink href={guide.source}>{t('setup.source')}</ExternalLink>
      {guide.usesPython && (
        <label>
          {t('setup.system')}
          <select value={windows ? 'windows' : 'unix'} onChange={event => setWindows(event.target.value === 'windows')}>
            <option value="unix">macOS / Linux</option>
            <option value="windows">Windows</option>
          </select>
        </label>
      )}
      <ol>
        {steps.map((step, index) => {
          const [instruction, snippet] = step.split('\n');
          const command = windows ? snippet?.replace(/^python3 /, 'py ').replace(/^\.venv\/bin\/python /, '.venv\\Scripts\\python.exe ') : snippet;
          return (
            <li key={index}>
              <label><input type="checkbox" /><span>{instruction}</span></label>
              {command && <CodeBlock code={command} language={t('setup.command')} />}
            </li>
          );
        })}
      </ol>
      {guide.code && <CodeBlock code={guide.code} language={t('setup.example')} />}
      <h4>{t('setup.expected')}</h4>
      <p>{guide.expected}</p>
      <h4>{t('setup.recovery')}</h4>
      <p>{guide.recovery}</p>
      <Link to="#config">{t('setup.next')}</Link>
    </details>
  );
}
