export const preview = {
  question: {
    question: 'A checkout test assigns 100 shoppers to each version. Twenty buy with A and 24 buy with B. The report drops 20 people from B who left without buying. What happens to the displayed rate for B?',
    options: ['It falls to 20%', 'It stays at 24%', 'It rises to 30%'],
    correct: 2,
    reason: 'The report now divides 24 buyers by 80 visible shoppers. No extra sale took place.',
    hints: ['The missing shoppers made no purchases, so all 24 buyers are still counted.', 'Count how many shoppers remain in the report.', ''],
  },
};
