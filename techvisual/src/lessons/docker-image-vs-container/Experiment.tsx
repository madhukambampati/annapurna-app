import { sliderValue } from '../../lesson-kit/text';
import { choice, range, useSimState } from '../../lesson-kit/simDraft';
import { useMemo } from 'react';
import { Pill } from '../../lesson-kit/EventLog';
import { RadioGroup, Slider } from '../../lesson-kit/controls';
import type { PanelProps } from '../../lesson-kit/StandardLesson';
import { DISK_LIMITS, diskUsage, rebuild, type Change } from './sim';

export function Experiment({ text, onInteract }: PanelProps) {
  const [containers, setContainers] = useSimState('containers', 3, range(DISK_LIMITS.containers));
  const [imageMb, setImageMb] = useSimState('imageMb', 300, range(DISK_LIMITS.imageMb));
  const [writeMb, setWriteMb] = useSimState('writeMb', 20, range(DISK_LIMITS.writeMb));
  const [change, setChange] = useSimState<Change>('change', 'code', choice('none', 'code', 'deps', 'base'));
  const disk = useMemo(() => diskUsage({ containers, imageMb, writeMb }), [containers, imageMb, writeMb]);
  const layers = useMemo(() => rebuild(change), [change]);
  const on = <T,>(set: (v: T) => void) => (v: T) => {
    set(v);
    onInteract();
  };
  const mb = (v: number) => text('exp.mb', { mb: v });

  return (
    <div className="experiment">
      <div className="experiment__controls">
        <h3>{text('exp.diskHeading')}</h3>
        <Slider label={text('exp.containers')} value={containers} {...DISK_LIMITS.containers} valueText={sliderValue(text, containers, 'exp.containers.unit')} onChange={on(setContainers)} testId="exp-containers" />
        <Slider label={text('exp.imageSize')} value={imageMb} {...DISK_LIMITS.imageMb} valueText={mb(imageMb)} onChange={on(setImageMb)} testId="exp-image" />
        <Slider label={text('exp.writeSize')} value={writeMb} {...DISK_LIMITS.writeMb} valueText={mb(writeMb)} onChange={on(setWriteMb)} testId="exp-write" />
        <dl className="figures" data-testid="exp-disk" data-total={disk.totalMb} data-saved={disk.savedMb}>
          <div><dt>{text('exp.shared')}</dt><dd>{mb(disk.sharedMb)}</dd></div>
          <div><dt>{text('exp.writable')}</dt><dd>{mb(disk.writableMb)}</dd></div>
          <div className="figures__total"><dt>{text('exp.total')}</dt><dd>{mb(disk.totalMb)}</dd></div>
          <div><dt>{text('exp.fullCopies')}</dt><dd>{mb(disk.fullCopiesMb)}</dd></div>
        </dl>
        <p className="status-line status-line--ok" role="status">{text('exp.saved', { mb: disk.savedMb })}</p>
      </div>
      <div className="experiment__results">
        <h3>{text('exp.cacheHeading')}</h3>
        <RadioGroup<Change>
          legend={text('exp.change')}
          name="docker-change"
          value={change}
          options={[
            { value: 'none', label: text('exp.change.none') },
            { value: 'code', label: text('exp.change.code') },
            { value: 'deps', label: text('exp.change.deps') },
            { value: 'base', label: text('exp.change.base') },
          ]}
          onChange={on(setChange)}
        />
        <ol className="layer-stack" data-testid="exp-layers">
          {[...layers].reverse().map((l) => (
            <li key={l.id} data-layer={l.id} data-status={l.status} className={`layer layer--${l.status}`}>
              <code className="layer__cmd">{text(`exp.layer.${l.id}`)}</code>
              <Pill tone={l.status === 'cached' ? 'ok' : 'warn'}>{text(`exp.layerStatus.${l.status}`)}</Pill>
            </li>
          ))}
        </ol>
        <p className="experiment__note">{text('exp.cacheNote')}</p>
      </div>
    </div>
  );
}
