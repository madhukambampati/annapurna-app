import type { InterviewSet } from './interviews';

// Internal content review 2026-12-16. The cases use synthetic orders and visitors.
export const dataScientistInterview: InterviewSet = {
  pathId: 'data-scientist',
  intro: 'A data scientist turns a business question into a comparison people can check. Talk through each decision, show your arithmetic and say what could change your mind. Use the fictional checkout experiment for a practice story.',
  questions: [
    {
      id: 'delivery-time', kind: 'concept', level: 'beginner',
      question: 'Five deliveries took 10, 11, 12, 13 and 74 minutes. Which number would you use to describe a typical delivery?',
      intent: 'Choose a summary that fits the question and keep unusual experiences visible.',
      answer: [
        'I would report the median, the middle value after sorting, as 12 minutes. The five times add up to 120 minutes, so the mean is 24. The 74-minute delivery pulls the mean upward.',
        'I would show the slow delivery too and investigate it. If the goal were to estimate total courier time, the mean would be useful. I would need a larger sample from different shifts to describe the whole service.',
      ],
      rubric: ['Computes both summaries', 'Explains how the longest trip affects the mean', 'Connects the measure to the decision and mentions the small sample'],
      redFlags: ['Deletes the slow trip just because it is unusual.'],
      followUps: ['What might go wrong if all five deliveries came from one quiet morning?'],
      practice: ['lesson:sampling-and-averages'],
    },
    {
      id: 'missing-amount', kind: 'hands-on', level: 'beginner',
      question: 'An export contains the same ₹300 order twice, a confirmed ₹0 order and one order with a blank amount. What total would you report?',
      intent: 'Check whether the learner can distinguish a missing observation from a genuine zero.',
      answer: [
        'I would check that each row represents a whole order and compare the repeated ID and all its fields. If both rows are identical copies, I keep one in my analysis and preserve the raw export.',
        'The known subtotal is ₹300 across two orders, including the zero. I would flag the third order for reconciliation and label the total incomplete until I found its amount. In pandas an empty string is still text. I would trim text, convert blank amounts to pd.NA, then use isna() to flag missing values and duplicated() to find repeated rows.',
      ],
      rubric: ['Checks what each row represents before deduplicating', 'Counts the confirmed zero', 'Labels ₹300 as a subtotal and flags one missing amount'],
      redFlags: ['Fills every missing amount with zero without an agreed rule.'],
      followUps: ['What would you do if the same order ID had two different amounts?'],
      practice: ['lesson:cleaning-order-data'],
    },
    {
      id: 'unique-buyers', kind: 'hands-on', level: 'intermediate',
      question: 'Three visitors saw version A. One placed two orders and the other two placed none. How would you calculate the percentage who bought something in SQL?',
      intent: 'Count people once and keep the visitors who placed no orders.',
      answer: [
        'I would start with one assignment per visitor and count distinct buyer IDs in the agreed time window. One visitor bought something, so the rate is 1 divided by 3, about 33.3%.',
        'With buyers already restricted to that window, I could use SELECT a.version, 100.0 * COUNT(DISTINCT b.visitor_id) / COUNT(DISTINCT a.visitor_id) FROM assignments a LEFT JOIN buyers b ON a.visitor_id = b.visitor_id GROUP BY a.version. The left join keeps visitors with no matching purchase.',
      ],
      rubric: ['Starts with all assigned visitors', 'Counts a buyer with multiple orders once', 'Explains how the query retains non-buyers and obtains 33.3%'],
      redFlags: ['Uses an inner join that excludes everyone who placed no order.'],
      followUps: ['Where would you put the time filter so that visitors without a purchase remain in the result?'],
      practice: ['lesson:sql-tables-joins', 'lesson:ab-testing'],
    },
    {
      id: 'future-information', kind: 'scenario', level: 'intermediate',
      question: 'At checkout, a model predicts which orders will be returned. Its best input is the date a refund was issued. Why would you stop the rollout?',
      intent: 'Detect information that is available only after a prediction should have been made.',
      answer: [
        'At checkout the refund has not happened yet. A historical table can contain future information that reveals the answer during training. This is data leakage.',
        'I would rebuild each row using only information available at checkout. I would train on earlier orders and test on a later period whose return window has already closed. I would compare the rebuilt model with a simple baseline and count missed returns and false alarms.',
      ],
      rubric: ['Names the prediction time', 'Removes future information and rebuilds historical inputs', 'Tests on later orders with known outcomes against a baseline'],
      redFlags: ['Treats an unusually high historical score as proof of production accuracy.'],
      followUps: ['Could a field called customer_return_count also contain future information?'],
      practice: ['lesson:ml-training-overfitting'],
    },
    {
      id: 'churn-cost', kind: 'hands-on', level: 'intermediate',
      question: 'Missing a cancellation costs ₹500. Each unnecessary call costs ₹50. One cutoff misses two cancellations and causes six unnecessary calls. Another misses one and causes twelve. Which would you test next?',
      intent: 'Connect the score needed to trigger a call with the different costs of mistakes.',
      answer: [
        'On the same validation group, the first cutoff costs 2 × ₹500 + 6 × ₹50 = ₹1,300. The second costs ₹500 + 12 × ₹50 = ₹1,100. With only those costs and enough call capacity, I would choose the second and evaluate it on separate, untouched test data.',
        'These are assumed costs. Predicting who will cancel cannot establish whether a phone call keeps them. To check that, I would randomly offer calls to some eligible customers and compare cancellation rates with the group receiving usual service.',
      ],
      rubric: ['Calculates both costs', 'Selects a cutoff on validation data and checks it on untouched examples', 'Separates predicting cancellation from measuring the effect of a call'],
      redFlags: ['Claims every identified cancellation can be prevented.'],
      followUps: ['Which cutoff would cost less if an unnecessary call cost ₹100?'],
      practice: ['lesson:churn-thresholds', 'lesson:ab-testing'],
    },
    {
      id: 'checkout-denominator', kind: 'scenario', level: 'intermediate',
      question: 'The experiment assigned 10,000 people to version B. Its dashboard shows 2,314 purchases from 8,128 visitors. Can the team trust the apparent 28.47% purchase rate?',
      intent: 'Investigate missing observations before making a causal claim.',
      answer: [
        'The dashboard lost 1,872 assigned visitors. I would compare assignment IDs with recorded visits and the independent payments log, separately for A and B.',
        'In the lab the missing rows are exits. Once I verify the purchase count is complete, the corrected rate is 2,314 divided by 10,000, or 23.14%. If I could not reconstruct the missing outcomes, I would fix tracking and repeat the experiment before recommending a launch.',
      ],
      rubric: ['Finds the gap of 1,872 visitors', 'Checks which outcomes are missing against another source', 'Conditions the corrected rate or decision on that evidence'],
      redFlags: ['Assumes every missing visitor abandoned checkout without checking.'],
      followUps: ['How could a tracking problem affect A and B equally while still distorting the rates?'],
      practice: ['lab:checkout-experiment', 'lesson:ab-testing'],
    },
    {
      id: 'early-stop', kind: 'concept', level: 'advanced',
      question: 'Your team plans 10,000 visitors per group but wants to launch the first day a 95% interval for the purchase-rate difference is entirely positive. What could go wrong?',
      intent: 'Reason about repeated looks at the same experiment and the cost of a false win.',
      answer: [
        'A fixed-sample interval is designed for a planned analysis. Looking repeatedly and keeping the first favourable result gives random fluctuations more chances to trigger a launch, even with no real improvement.',
        'I would agree on the main measure, minimum useful gain, sample size and analysis time in advance. I would still monitor payment failures for safety. If early decisions are essential, I would plan a sequential test with rules that account for the repeated looks.',
      ],
      rubric: ['Explains how repeated opportunities can cause a false win', 'Proposes a planned analysis or a sequential method', 'Keeps a separate safety check for payment failures'],
      redFlags: ['Promises a 95% chance that B wins because one daily interval excludes zero.'],
      followUps: ['Why could a precisely measured gain still be too small to justify switching?'],
      practice: ['lesson:ab-testing', 'lab:checkout-experiment'],
    },
    {
      id: 'explain-hold', kind: 'behavioural', level: 'advanced',
      question: 'Tell a product lead about a time when your analysis changed a launch recommendation. You can use your TechVisual project and identify it as a simulation.',
      intent: 'Practise a concise Situation, Task, Action, Result account grounded in evidence.',
      answer: [
        'In my checkout simulation the new design increased purchases. I had to check whether customers could still pay reliably. I compared payment errors per 10,000 assigned visitors and found 424 on B versus 97 on A.',
        'That was an increase of 3.27 percentage points, above our one-point limit. I recommended holding B. After I removed the simulated fault, both versions recorded 97 errors. I documented the new decision, the safety limit and the need to monitor a real release.',
      ],
      rubric: ['Describes the simulated situation and decision', 'Shows the evidence that changed the recommendation', 'Explains what was retested and what remains uncertain'],
      redFlags: ['Presents a simulated checkout as a real client result.'],
      followUps: ['How would you explain the difference between a percentage point and a relative percentage change?'],
      practice: ['project:checkout-decision', 'lab:checkout-experiment'],
    },
  ],
};
