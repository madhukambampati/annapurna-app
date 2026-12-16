import type { GuidedRoadmap } from './guidedRoadmaps';

// Follow a single shop from its first records to an experiment and a launch decision.
export const dataScientistGuide: GuidedRoadmap = {
  start: 'A shop wants to know if a shorter checkout helps more customers finish an order. Start with a single number, then learn how to compare thousands of visits fairly. You can do every required activity here in your browser.',
  steps: [
    {
      id: 'python', title: 'Learn Python with a small order counter',
      learn: 'Python is a language for giving a computer instructions. A variable gives a value a name. A loop repeats a set of instructions, which is useful when you have many orders.',
      practice: 'Run the counter one line at a time. Predict the printed value before changing the starting count. In the loop exercise, trace how a running total changes after each delivery.',
      doneWhen: 'You can point to the line that changes the total and predict what happens when the loop runs zero times.',
      resources: ['lesson:variables-types-memory', 'lesson:control-flow-functions'],
      references: [{ label: 'Python tutorial · an informal introduction', href: 'https://docs.python.org/3/tutorial/introduction.html' }],
    },
    {
      id: 'sql', title: 'Find the right records with SQL',
      learn: 'A table has rows and columns. A row might stand for an order or for just one item in that order. SQL is the language you can use to ask a database for particular rows.',
      practice: 'Match customers with their orders. Give one customer two orders and leave another without an order. Compare the rows that survive each join.',
      doneWhen: 'You can say what each row means and explain why counting rows after a join might count the same person twice.',
      resources: ['lesson:sql-tables-joins'],
      references: [{ label: 'PostgreSQL · joining tables', href: 'https://www.postgresql.org/docs/current/tutorial-join.html' }],
    },
    {
      id: 'samples', title: 'Learn statistics by timing deliveries',
      learn: 'Statistics helps us describe measurements and judge what we can learn from them. A sample is the part of a larger group we actually observe. It matters who gets left out.',
      practice: 'Delay one delivery. Compare the mean, which shares the total evenly, with the median, the middle value. Then leave out one shift and see whether the report still represents the whole day.',
      doneWhen: 'You can explain how one long wait changes a typical time and why the shop needs records from every shift.',
      resources: ['lesson:sampling-and-averages'],
      references: [{ label: 'NIST · measures of location', href: 'https://www.itl.nist.gov/div898/handbook/eda/section3/eda351.htm' }],
    },
    {
      id: 'clean', title: 'Clean order data with pandas and NumPy',
      learn: 'pandas helps Python work with tables. NumPy helps it calculate with groups of numbers. Before adding amounts, check for repeated orders and values nobody recorded.',
      practice: 'Inspect the order IDs and amounts. Keep a record of what you leave out. Compare a missing amount with a real order worth zero, then explain the difference to a teammate.',
      doneWhen: 'You can account for the original rows, show which ones were excluded and reproduce the total from the retained records.',
      resources: ['lesson:cleaning-order-data'],
      references: [
        { label: 'pandas · working with missing data', href: 'https://pandas.pydata.org/docs/user_guide/missing_data.html' },
        { label: 'NumPy · the absolute basics', href: 'https://numpy.org/doc/stable/user/absolute_beginners.html' },
      ],
    },
    {
      id: 'chart', title: 'Turn sales into a chart you can defend',
      learn: 'A chart makes a comparison visible. Its labels need to say which orders were counted and whether the bars show money, people or purchases.',
      practice: 'In the sales lab, clean the receipts, match orders with customers and calculate the sales total by region. Compare the chart with your own calculation of the East share.',
      doneWhen: 'Your regional bars add up to known revenue and you can name the records that could change your conclusion.',
      resources: ['lab:sales-analysis'],
      references: [{ label: 'PostgreSQL · aggregate functions', href: 'https://www.postgresql.org/docs/current/tutorial-agg.html' }],
    },
    {
      id: 'predict', title: 'Predict cancellations and weigh mistakes',
      learn: 'Machine learning finds patterns in old examples to make predictions about new ones. Churn means a customer stops using a service. A score can guide who to contact, but a wrong prediction has a cost.',
      practice: 'Compare training results with results on separate examples. Change the score needed to flag a customer. Track missed cancellations and unnecessary calls, then decide which mistake costs more.',
      doneWhen: 'You can justify a cutoff using data set aside for choosing it and explain why a separate final test is still necessary.',
      resources: ['lesson:ml-training-overfitting', 'lesson:churn-thresholds'],
      references: [{ label: 'scikit-learn · choosing a decision threshold', href: 'https://scikit-learn.org/stable/modules/classification_threshold.html' }],
    },
    {
      id: 'experiment', title: 'Compare two checkouts in an A/B test',
      learn: 'An A/B test randomly assigns people to the current checkout or a proposed version. Compare the share who finish an order. Check how much the result could vary and whether payments still work.',
      practice: 'Inspect the small trial, investigate the missing visits and check failed payments. Use the clean report to decide if the evidence supports a release.',
      doneWhen: 'You can calculate the difference in percentage points, describe its uncertainty and explain when a higher order rate is still a reason to pause.',
      resources: ['lesson:ab-testing', 'lab:checkout-experiment'],
      references: [{ label: 'Microsoft Research · online controlled experiments', href: 'https://www.microsoft.com/en-us/research/group/experimentation-platform-exp/' }],
    },
    {
      id: 'decision', title: 'Build a portfolio report and defend your decision',
      learn: 'A decision report explains the question, the evidence and the action you recommend. A reader should be able to repeat your calculation and see what would change your mind.',
      practice: 'Prepare the checkout project using the simulated records. Include a reason to pause, the result after the problem is fixed and one risk to monitor. Practise presenting the recommendation in one minute.',
      doneWhen: 'Another person can recreate your numbers, tell which checks passed and explain your release decision without opening your code.',
      resources: ['project:checkout-decision'],
    },
  ],
  connections: [
    { label: 'Explore reporting and dashboards', href: '/career-paths/data-analyst' },
    { label: 'Learn to deploy and monitor models', href: '/career-paths/ml-engineer' },
  ],
};
