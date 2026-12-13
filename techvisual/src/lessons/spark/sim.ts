import { panels } from '../workflow';

export const { EXPERIMENT, BREAK_IT } = panels('spark', 4, 2,
  (n, flag) => {
    const waves = Math.ceil(4 / n);
    const time = waves * (flag ? 6 : 3);
    return [time <= 6, time, waves];
  },
  (a, b) => {
    const hot = a && !b;
    return [!hot, hot ? 9 : 3, 12];
  },
);
