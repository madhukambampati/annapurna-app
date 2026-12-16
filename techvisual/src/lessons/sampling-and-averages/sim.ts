import type { PanelModel } from '../../lesson-kit/model';

// Times in minutes. Keep the original order available alongside the sorted copy.
const daytime = [18, 12, 20, 16, 14];
const evening = [20, 24, 26, 30, 40];
const all = [...daytime, ...evening];

function describe(times: number[]) {
  const sorted = [...times].sort((a, b) => a - b);
  const right = Math.floor(times.length / 2);
  const middle = times.length % 2 ? [right] : [right - 1, right];
  const total = times.reduce((a, b) => a + b, 0);
  const mean = Number((total / times.length).toFixed(2));
  const median = middle.reduce((sum, i) => sum + sorted[i]!, 0) / middle.length;
  return { sorted, middle, total, mean, median };
}

export const EXPERIMENT: PanelModel = {
  testId: 'sampling-and-averages-exp',
  controls: [
    { kind: 'slider', id: 'delay', labelKey: 'exp.delay', min: 0, max: 60, step: 5, initial: 0, unitKey: 'minuteUnit' },
    { kind: 'toggle', id: 'sixth', labelKey: 'exp.sixth', initial: false },
  ],
  evaluate({ delay, sixth }) {
    if (typeof delay !== 'number' || delay < 0 || delay > 60 || delay % 5 !== 0 || typeof sixth !== 'boolean') {
      throw new RangeError('Choose a delay of 0 to 60 minutes in five-minute steps and specify whether to add the sixth order.');
    }
    const times = [...daytime];
    times[2] = times[2]! + delay;
    if (sixth) times.push(22);
    const { sorted, middle, total, mean, median } = describe(times);
    const middleCalculation = middle.length === 1
      ? '@exp.third'
      : '(' + middle.map(i => sorted[i]).join(' + ') + ') ÷ 2';
    return {
      visual: {
        kind: 'slots',
        frames: [
          { label: '@exp.recorded', values: times, selected: [2] },
          { label: '@exp.sorted', values: sorted, selected: middle },
        ],
      },
      status: delay ? 'busy' : 'ok',
      statusKey: delay ? 'exp.delayed' : 'exp.balanced',
      vars: { mean, median, count: times.length, longest: sorted.at(-1)! },
      metrics: [
        { labelKey: 'mean', value: mean },
        { labelKey: 'median', value: median },
        { labelKey: 'total', value: total },
      ],
      table: {
        headKeys: ['measure', 'calculation', 'minutes'],
        rows: [
          { cells: ['@mean', total + ' ÷ ' + times.length, mean] },
          { cells: ['@median', middleCalculation, median] },
        ],
      },
    };
  },
};

export const BREAK_IT: PanelModel = {
  testId: 'sampling-and-averages-break',
  controls: [
    { kind: 'choice', id: 'shift', labelKey: 'break.shift', initial: 'all', options: [
      { value: 'all', labelKey: 'break.all' },
      { value: 'day', labelKey: 'break.day' },
      { value: 'evening', labelKey: 'break.evening' },
    ] },
    { kind: 'slider', id: 'days', labelKey: 'break.days', min: 1, max: 10, initial: 1 },
  ],
  evaluate({ shift, days }) {
    // Each simulated day has exactly the same times. Replication changes counts,
    // never the proportion of slow deliveries within a shift.
    if (typeof days !== 'number' || !Number.isInteger(days) || days < 1 || days > 10 ||
      (shift !== 'all' && shift !== 'day' && shift !== 'evening')) {
      throw new RangeError('Select a shift and between 1 and 10 whole days.');
    }
    const includeDay = shift !== 'evening';
    const includeEvening = shift !== 'day';
    const times = includeDay && includeEvening ? all : includeDay ? daytime : evening;
    const count = times.length * days;
    const population = all.length * days;
    const { mean, median } = describe(times);
    const full = describe(all).mean;
    const gap = Math.abs(mean - full);
    return {
      visual: {
        kind: 'slots',
        frames: [
          { label: includeDay ? '@break.keepDay' : '@break.dropDay', values: [...daytime], selected: includeDay ? daytime.map((_, i) => i) : [] },
          { label: includeEvening ? '@break.keepEvening' : '@break.dropEvening', values: [...evening], selected: includeEvening ? evening.map((_, i) => i) : [] },
        ],
      },
      status: gap ? 'overloaded' : 'ok',
      statusKey: mean < full ? 'break.low' : mean > full ? 'break.high' : 'break.covered',
      vars: { count, population, mean, full, gap },
      metrics: [
        { labelKey: 'mean', value: mean },
        { labelKey: 'median', value: median },
        { labelKey: 'break.full', value: full },
        { labelKey: 'break.missed', value: population - count },
      ],
      table: {
        headKeys: ['break.period', 'break.available', 'break.included', 'mean'],
        rows: [
          { cells: ['@break.day', daytime.length * days, includeDay ? daytime.length * days : 0, describe(daytime).mean] },
          { cells: ['@break.evening', evening.length * days, includeEvening ? evening.length * days : 0, describe(evening).mean] },
        ],
      },
    };
  },
};
