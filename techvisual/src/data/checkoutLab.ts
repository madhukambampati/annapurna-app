import type { Lab } from './labs';

export const checkoutLab: Lab = {
  id: 'checkout-experiment',
  title: 'Checkout experiment lab',
  summary: 'Compare two checkouts with an A/B test. Spot missing visits, measure uncertainty and weigh extra orders against failed payments before recommending a release.',
  topic: 'data-science',
  level: 'intermediate',
  minutes: 20,
  tags: ['data science', 'A/B testing', 'conversion rate', 'confidence interval', 'bias', 'guardrails', 'experimentation'],
  prerequisites: ['ab-testing'],
  intro: [
    'An A/B test randomly assigns each visitor to one of two versions so a team can compare results. Here a shop wants to know whether a one-page checkout helps more people finish their orders.',
    'A is the current checkout. B is the new one. You are the data scientist deciding whether to offer B to everyone. Check how many people the shop counted, how much the results might vary and whether more payments failed.',
  ],
  tasks: [
    {
      id: 'pilot',
      title: 'Read the first sample',
      detail: 'Compare 200 visitors per version with both faults off. Read the range around the difference and choose a decision for this early report.',
      hints: [
        'The range includes both a loss and a gain. Even the direction of the change is uncertain.',
        'Choose Wait for the planned sample. The team agreed to evaluate the release at 10,000 visitors per version.',
      ],
    },
    {
      id: 'tracking',
      title: 'Investigate missing visits',
      detail: 'Select 10,000 visitors per version. Turn on Drop some exits from B only. Compare the assigned and recorded counts and decide what to repair.',
      hints: [
        'The purchase count has stayed the same. Why did the reported purchase rate jump?',
        'Choose Repair tracking. B has lost visits from shoppers who left without buying. Restore the missing rows by switching the tracking fault off.',
      ],
    },
    {
      id: 'payments',
      title: 'Check the cost of extra orders',
      detail: 'At 10,000 visitors per version, turn off missing exits and turn on Payment fault in B. Check the payment error gap and choose a decision.',
      hints: [
        'The team permits at most one extra payment error per 100 assigned visitors.',
        'The gap is above the limit even though B gets more orders. Choose Fix payments.',
      ],
    },
    {
      id: 'release',
      title: 'Make a release recommendation',
      detail: 'At 10,000 visitors per version, clear both faults. Read the lower end of the range and check the error limit before making your final decision.',
      hints: [
        'A positive lower end supports a gain in purchases. Check that all assigned visitors are recorded and the payment error gap is within the limit.',
        'Choose Release B. Report the gap in percentage points and the uncertainty around it. A real release would also need monitoring.',
      ],
    },
  ],
};
