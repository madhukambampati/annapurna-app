export const preview = {
  question: {
    question: 'A subscription team flags scores of 60 or more. Today’s scores are 41, 60 and 72. If the team raises the cutoff to 70, whose flag disappears?',
    options: ['The customer scoring 41', 'The customer scoring 60', 'The customer scoring 72'],
    correct: 1,
    reason: 'A score of 60 met the old cutoff exactly and falls below the new one. The scores themselves stayed the same.',
    hints: ['41 was below both cutoffs.', '', '72 is still at least 70.'],
  },
};
