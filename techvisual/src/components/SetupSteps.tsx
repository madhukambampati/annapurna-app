import { useState } from 'react';
import { Link } from 'react-router-dom';
import { CodeBlock } from './CodeBlock';
import { ExternalLink } from './ui';
import type { SetupTarget } from './SetupPanel';
import { ciSteps } from '../data/setup/ci';
import { lessonGuide } from '../data/setup/lessons';
import { chooseSystem, containerIntro, containerSystems, desktopTerms, installationSteps } from '../data/setup/containerInstall';
import { projectGuides } from '../data/setup/projects';
import { useI18n } from '../i18n/useI18n';

/** Local steps are instructions only. Ticks last for this visit and award no XP. */
export default function SetupSteps(target: SetupTarget) {
  const { t } = useI18n();
  const [windows, setWindows] = useState(false);
  const [system, setSystem] = useState<typeof containerSystems[number]>();
  const guide = target.kind === 'lesson' ? lessonGuide(target.id, target.content) : projectGuides[target.id]!;
  const ci = ciSteps[target.id];
  const Heading = target.kind === 'project' ? 'h2' : 'h3';
  const Section = target.kind === 'project' ? 'h3' : 'h4';
  return (
    <>
      <Heading>{guide.title}</Heading>
      <Section>{t('setup.local')}</Section>
      <p>{t('setup.info')}</p>
      {target.id !== 'power-bi' && (
        <details className="example-guide__terminal">
          <summary>{t('setup.terminal')}</summary>
          <p>{t('setup.windows')}</p>
          <p>{t('setup.mac')}</p>
          <p>{t('setup.linux')}</p>
          <p>{t('setup.files')}</p>
        </details>
      )}
      {guide.install ? (
        <>
          <p>{containerIntro[guide.install]} {chooseSystem}</p>
          <label>
            {t('setup.system')}
            <select value={system ?? ''} onChange={e => setSystem(containerSystems.find(name => name === e.currentTarget.value))}>
              <option value="">{t('setup.choose')}</option>
              {containerSystems.map(name => <option key={name}>{name}</option>)}
            </select>
          </label>
          {system && (
            <div className="example-guide__install">
              {system !== 'Linux' && <p>{desktopTerms}</p>}
              <ol>
                {installationSteps(system, guide.install).map(step => (
                  <li key={step.url}>
                    <p>{step.task}</p>
                    {step.command && <CodeBlock code={step.command} language={t('setup.command')} />}
                    <ExternalLink href={step.url}>{step.help}</ExternalLink>
                  </li>
                ))}
              </ol>
            </div>
          )}
        </>
      ) : <ExternalLink href={guide.source}>{t('setup.source')}</ExternalLink>}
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
        {guide.steps.map((step, index) => {
          const [instruction, ...lines] = step.split('\n');
          const snippet = lines.join('\n');
          const command = windows ? snippet.replace(/^python3 /gm, 'py ').replace(/^\.venv\/bin\/python /gm, '.venv\\Scripts\\python.exe ') : snippet;
          return (
            <li key={index}>
              <label><input type="checkbox" /><span>{instruction}</span></label>
              {command && <CodeBlock code={command} language={t('setup.command')} />}
            </li>
          );
        })}
      </ol>
      {guide.code && <CodeBlock code={guide.code} language={t('setup.example')} />}
      <Section>{t('setup.expected')}</Section>
      <p>{guide.expected}</p>
      <Section>{t('setup.recovery')}</Section>
      <p>{guide.recovery}</p>
      {ci && (
        <details>
          <summary>{t('setup.ci')}</summary>
          <p>{t('setup.ciPractice')} <Link to="/labs/jenkins">{t('setup.ciLab')}</Link></p>
          <p>{t('setup.ciHosted')}</p>
          <ol>
            {ci.map(step => (
              <li key={step}><label><input type="checkbox" /><span>{step}</span></label></li>
            ))}
          </ol>
          <ExternalLink href="https://docs.github.com/en/actions/get-started/quickstart">{t('setup.ciSource')}</ExternalLink>
        </details>
      )}
      {target.kind === 'project' ? <Link to="#steps-heading">{t('setup.projectNext')}</Link> : <Link to="#config">{t('setup.next')}</Link>}
    </>
  );
}
