export const preview = {
  question: {
    question: 'A shop sends one receipt per order. Three receipts arrive for ₹30, ₹50 and ₹50. The last is a confirmed copy of the second. How much did customers pay?',
    options: ['₹130', '₹80', '₹30'],
    correct: 1,
    reason: 'The ₹50 payment happened once. Count its original receipt and the ₹30 receipt.',
    hints: ['One payment would appear twice in that sum.', '', 'The original ₹50 receipt still records a payment.'],
  },
};
