import { useSearchParams } from 'react-router-dom';
import { LEVELS } from '../../data/types';
import { useI18n } from '../../i18n/useI18n';

export function useInterviewDifficulty() {
  const { t } = useI18n();
  const [params, setParams] = useSearchParams();
  const level = LEVELS.find(option => option === params.get('level'));
  function change(value: string) {
    const next = new URLSearchParams(params);
    if (value) next.set('level', value);
    else next.delete('level');
    setParams(next, { replace: true, preventScrollReset: true });
  }
  const filter = (
    <div className="field">
      <label htmlFor="interview-level">Difficulty</label>
      <select id="interview-level" value={level ?? ''} onChange={event => change(event.target.value)}>
        <option value="">All levels</option>
        {LEVELS.map(value => <option key={value} value={value}>{t(`level.${value}`)}</option>)}
      </select>
    </div>
  );
  return { level, filter };
}
