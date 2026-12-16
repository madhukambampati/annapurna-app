import type { Project } from './projects';

// Internal content review 2026-12-16. Counts come from the checkout lab with seed 42.
export const checkoutDecision: Project = {
  id: 'checkout-decision',
  title: 'Should we launch the new checkout?',
  summary: 'Investigate a misleading A/B test. Use purchase rates, missing visits and payment failures to defend a release decision in a one-page experiment report.',
  level: 'intermediate',
  paths: ['data-scientist'],
  topic: 'data-science',
  hours: '1–2 hours',
  tags: ['data science', 'A/B testing', 'statistics', 'conversion rate', 'confidence interval', 'Python'],
  brief: [
    'An A/B test randomly shows each visitor one of two designs. The shop wants to replace its current checkout (A) with a shorter one (B). Your job is to decide whether B helps more people buy without causing too many payment failures.',
    'Follow a visitor from assignment to a purchase, a failed payment or an exit. Compare the assignment list with the visit records and the separate payment log. You can complete every step in the Checkout experiment lab using fictional data and your own notes.',
    'Before starting, practise dividing a count by a total and work through the A/B testing lesson. In this simulation each person has one outcome. Count each person once, including those who left.',
  ],
  requirements: [
    'Write a launch rule before opening the results. Require complete records and 10,000 visitors per version. The purchase-rate gain must have a positive lower end to its approximate 95% confidence interval, the range of differences consistent with the data under this model.',
    'Set a safety limit. B may have at most one extra payment failure per 100 assigned visitors compared with A. Moving from 1% to 2% is one percentage point.',
    'Make a table with a row for each run. Include both versions’ assigned counts, recorded visits, purchases and payment failures. Give a decision and one reason for each row.',
    'Use synthetic counts only. Label the report as a simulation, keep any personal records out of it and include enough settings for someone else to repeat the work.',
  ],
  steps: [
    { id: 'plan', text: 'Write the rule above in your own words. Divide buyers by assigned visitors and multiply by 100 to get the purchase rate as a percentage. Subtract A’s rate from B’s to find the gap in percentage points. Apply the same calculation to the payment error rates.' },
    { id: 'pilot', text: 'Select 200 visitors per version and leave both faults off. A gets 43 purchases and B gets 40. Record the gap of −1.50 points and a range that crosses zero. Explain why you would wait even if the early numbers favoured B.' },
    { id: 'tracking', text: 'Select 10,000 per version and turn on only “Drop some exits from B”. B reports 2,314 buyers among 8,128 recorded visitors. Find the 1,872 missing visits. Write down how losing exits inflates the displayed rate to 28.47% and why you would pause the decision.' },
    { id: 'payments', text: 'Turn off dropped exits and switch on “Payment fault in B”. Compare B’s 424 failures with A’s 97. Calculate the 3.27-point increase. Explain why the extra purchases do not justify exceeding the agreed safety limit.' },
    { id: 'recheck', text: 'Clear both faults at 10,000 visitors per version. Verify A has 1,994 buyers and B has 2,314. Check the +3.20-point gain, approximate range of +2.06 to +4.34 points and equal failure counts. If B still shows 28.47%, compare recorded and assigned totals before proceeding.' },
    { id: 'decision', text: 'Give the shop a recommendation in three sentences. Name the evidence, a limitation and a reason to pause a rollout. Include how you would monitor payments. Check that another learner can reproduce your four rows from the settings.' },
  ],
  stretch: [
    'Repeat the clean comparison at 2,000 visitors per version. Explain why the apparent gain there could still be consistent with no improvement. Keep the original final sample size.',
    'Suppose the team required at least a three-point gain at the lower end of the interval. Would your final recommendation change? Label this as a separate decision rule for a future experiment.',
  ],
  showcase: [
    'Lead your README with the decision and the safety condition. Include the four-row table and one chart showing the purchase-rate gaps with a visible zero line.',
    'Show the misleading 28.47% alongside the corrected 23.14%. Explain which missing outcomes caused the difference.',
    'Prepare an interview answer to “What if one shopper could return on several devices?” Explain why the unit you randomise and the unit you count must agree.',
  ],
  tools: ['Checkout experiment lab', 'A text editor or spreadsheet for notes', 'Optional Python 3 standard library'],
  practice: ['lesson:sampling-and-averages', 'lesson:cleaning-order-data', 'lesson:ab-testing', 'lab:checkout-experiment', 'interview:data-scientist'],
  starters: [{ file: 'checkout-decision.py', label: 'Download the checkout analysis and self-checks' }],
  starterIntro: 'Optional local practice. Save the file and run python3 checkout-decision.py on macOS or Linux, or py checkout-decision.py on Windows. It checks the calculations and prints the four simulated decisions. Add a 2,000-visitor row from the lab to try the stretch goal.',
};
