import { panels } from '../workflow';

export const { EXPERIMENT, BREAK_IT } = panels('cypress', 10, 3,
  (n, flag) => {
    const seen = !flag && n <= 6;
    return [seen, flag ? 1 : Math.min(n, 6) + 1, 1];
  },
  (a, b) => {
    return [!a || b, a ? 16 : 17, Number(!a || !b)];
  },
);
