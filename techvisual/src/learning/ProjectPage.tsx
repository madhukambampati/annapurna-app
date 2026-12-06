import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useI18n } from '../i18n/useI18n';
import { SimulationNote } from '../lesson-kit/SimulationNote';
import { LEARNING_PAGES } from './catalogue';
import { evaluateCheckoutProject, isCheckoutCase, MAX_CASES, type CheckoutCase } from './checkoutProject';
import { loadLearning, saveLearning } from './learningProgress';
import { useLearningHead } from './useLearningHead';

export default function ProjectPage() {
  const { t } = useI18n();
  useLearningHead('project');
  const [cases, setCases] = useState<CheckoutCase[]>([]);
  const [result, setResult] = useState<ReturnType<typeof evaluateCheckoutProject> | null>(null);
  const [notice, setNotice] = useState<'project.invalid' | 'dashboard.saveFailed' | null>(null);

  return (
    <article className="lesson">
      <Link className="back-link" to={LEARNING_PAGES.qa.path}>← {t('qa.title')}</Link>
      <h1>{t('project.title')}</h1>
      <p className="lesson__summary">{t('project.description')}</p>
      <p><Link to={LEARNING_PAGES.incident.path}>{t('project.prerequisite')}</Link></p>
      <SimulationNote />
      <section aria-labelledby="contract-title">
        <h2 id="contract-title">{t('project.contract')}</h2>
        <p>{t('project.business')}</p>
        <ol>
          <li>{t('project.control')}</li>
          <li>{t('project.regression')}</li>
          <li>{t('project.compare')}</li>
        </ol>
        <p><code>{t('project.flow')}</code></p>
      </section>
      <section aria-labelledby="project-tests">
        <h2 id="project-tests">{t('project.tests')}</h2>
        <form onSubmit={(event) => {
          event.preventDefault();
          const form = event.currentTarget;
          const data = new FormData(form);
          const value = {
            price: Number(data.get('price')),
            quantity: Number(data.get('quantity')),
            expected: Number(data.get('expected')),
          };
          if (!isCheckoutCase(value) || cases.length >= MAX_CASES) {
            setNotice('project.invalid');
            return;
          }
          setCases([...cases, value]);
          setResult(null);
          setNotice(null);
          form.reset();
        }}>
          <div className="platform-search">
            <label>{t('project.price')} <input name="price" type="number" min={1} max={100000} required /></label>
            <label>{t('project.quantity')} <input name="quantity" type="number" min={1} max={100} required /></label>
            <label>{t('project.expected')} <input name="expected" type="number" min={0} max={10000000} required /></label>
          </div>
          <button className="platform-button" type="submit" disabled={cases.length >= MAX_CASES}>{t('project.add')}</button>
        </form>
        <ol className="project-cases">
          {cases.map((value, index) => <li key={index}>
            {t('project.case', { ...value })}
            <button type="button" aria-label={t('project.remove', { number: index + 1 })} onClick={() => {
              setCases(cases.filter((_, position) => position !== index));
              setResult(null);
              setNotice(null);
            }}>×</button>
          </li>)}
        </ol>
        <button className="platform-button" type="button" disabled={!cases.length} onClick={() => {
          const run = evaluateCheckoutProject(cases);
          setResult(run);
          setNotice(run.complete && !saveLearning({ ...loadLearning(), project: true }) ? 'dashboard.saveFailed' : null);
        }}>{t('project.run')}</button>
        {result && <div aria-live="polite">
          <ol>{result.results.map((item, index) => <li key={index}>{t('project.output', { expected: item.expected, fixed: item.fixed, broken: item.broken })}</li>)}</ol>
          <p>{t(result.complete ? 'project.complete' : 'project.incomplete')}</p>
        </div>}
        {notice && <p role="status">{t(notice)}</p>}
      </section>
      <section aria-labelledby="project-portfolio">
        <h2 id="project-portfolio">{t('project.portfolioTitle')}</h2>
        <p>{t('project.portfolio')}</p>
        <p>{t('project.safety')}</p>
        <p>{t('project.local')}</p>
        <a href="/starters/checkout-contract.test.mjs" download>{t('project.download')}</a>
        <details>
          <summary>{t('project.interview')}</summary>
          <p>{t('project.answer')}</p>
        </details>
      </section>
    </article>
  );
}
