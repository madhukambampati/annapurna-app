import { panels } from '../workflow';

export const { EXPERIMENT, BREAK_IT } = panels('selenium', 12, 4,
  (n, flag) => {
    const limit = flag ? 1200 : 600;
    const ready = n * 100;
    return [ready <= limit, Math.min(ready, limit), Number(ready <= limit)];
  },
  (a, b) => {
    const reached = !a || b;
    return [reached, Number(reached), Number(reached)];
  },
);
