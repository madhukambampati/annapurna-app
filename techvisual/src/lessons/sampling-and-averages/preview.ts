import type { Check } from '../../lesson-kit/beginner/types';

export const preview = {
  question: {
    question: 'Five delivery times in order are 12, 14, 16, 18 and 20 minutes. The median is the middle time. If the last delivery takes 80 minutes instead, what happens to the median?',
    options: ['It rises to 28 minutes', 'It stays at 16 minutes', 'It rises to 80 minutes'],
    correct: 1,
    reason: 'Only the longest time changed. The third delivery in the sorted list still took 16 minutes. The mean rises because the total time increases.',
    hints: ['Dividing the new total by five gives the mean. Which number sits in the middle?', '', 'That is the longest time. Count three places from the left.'],
  } satisfies Check,
};
