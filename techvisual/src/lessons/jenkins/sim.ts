import { panels } from '../workflow';

export const { EXPERIMENT, BREAK_IT } = panels('jenkins', 8, 2,
  (n, flag) => {
    const waves = Math.ceil(n / (flag ? 2 : 1));
    return [waves <= 3, waves * 2, waves];
  },
  (a, b) => {
    const saved = !a || b;
    return [saved, Number(!a), Number(saved)];
  },
);
