import { panels } from '../workflow';

export const { EXPERIMENT, BREAK_IT } = panels('power-bi', 60, 30,
  (n, flag) => {
    return [!flag, flag ? 60 + n : 60, flag ? 3 : 2];
  },
  (a, b) => {
    const counting = a && !b;
    return [!counting, counting ? 2 : 60, 2];
  },
);
