import type { DiagramConfig } from '../types';
import { useI18n } from '../../i18n/useI18n';
import { DraftGroup } from '../../lib/DraftGroup';
import { useDraftState } from '../../lib/useLessonDraft';
import { AnimatedDiagram } from './AnimatedDiagram';

type View = 'beginner' | 'technical';

/**
 * A lesson's diagram in two connected views: a simple everyday picture for
 * beginners and the real technical architecture. Lessons without a simple
 * view show the technical diagram only.
 */
export function DiagramViews({
  technical, beginner, strings, title, onFinished,
}: {
  technical: DiagramConfig;
  beginner?: DiagramConfig;
  strings: Record<string, string>;
  title: string;
  onFinished?: () => void;
}) {
  const { t } = useI18n();
  const [view, setView] = useDraftState<View>('view', beginner ? 'beginner' : 'technical', raw =>
    raw === 'technical' || (raw === 'beginner' && beginner) ? raw : undefined);
  const config = view === 'beginner' && beginner ? beginner : technical;
  const intro = config.introKey ? strings[config.introKey] : undefined;

  return (
    <div className="diagram-views" data-view={view}>
      {beginner && (
        <div className="view-toggle" role="group" aria-label={t('view.label')}>
          {(['beginner', 'technical'] as const).map((v) => (
            <button
              key={v}
              type="button"
              className={`view-toggle__btn${view === v ? ' is-on' : ''}`}
              aria-pressed={view === v}
              onClick={() => setView(v)}
              data-testid={`view-${v}`}
            >
              {t(`view.${v}`)}
            </button>
          ))}
        </div>
      )}
      {beginner && <p className="view-note" data-testid="view-note">{t(view === 'beginner' ? 'view.beginnerNote' : 'view.technicalNote')}</p>}
      {intro && <p className="view-intro" data-testid="view-intro">{intro}</p>}
      <DraftGroup key={view} name={view}>
        <AnimatedDiagram hasVoiceHint config={config} strings={strings} title={title} onFinished={onFinished} />
      </DraftGroup>
    </div>
  );
}
