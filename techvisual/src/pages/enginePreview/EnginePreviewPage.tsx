import { useEffect, useState } from 'react';
import { AnimatedDiagram } from '../../engine/react/AnimatedDiagram';
import { loadContent } from '../../content/loader';
import type { DiagramContent } from '../../content/schema';
import { useI18n } from '../../i18n/useI18n';
import { SimulationNote } from '../../lesson-kit/SimulationNote';
import { LastReviewed } from '../../lesson-kit/LastReviewed';
import { useDocumentHead } from '../../lib/useDocumentHead';
import { previewDiagram } from './diagram';

/** Internal QA page for the lesson engine (noindex, not linked from navigation). */
export default function EnginePreviewPage() {
  const { lang, t } = useI18n();
  const [content, setContent] = useState<{ lang: string; data: DiagramContent } | null>(null);
  useDocumentHead({ title: `${t('preview.title')} – ${t('site.name')}`, description: t('preview.intro'), lang, path: '/engine-preview', noindex: true });

  useEffect(() => {
    let alive = true;
    loadContent<DiagramContent>('engine-preview', lang).then((data) => alive && setContent({ lang, data }));
    return () => {
      alive = false;
    };
  }, [lang]);

  return (
    <article className="lesson">
      <h1>{t('preview.title')}</h1>
      <p>{t('preview.intro')}</p>
      {content?.lang === lang ? (
        <>
          <h2>{content.data.title}</h2>
          <AnimatedDiagram key={lang} config={previewDiagram} strings={content.data.strings} title={content.data.title} />
          <SimulationNote />
          <LastReviewed date={content.data._meta.lastReviewed} />
        </>
      ) : (
        <p className="loading">{t('loading')}</p>
      )}
    </article>
  );
}
