/** A job in everyday language and a short decision a newcomer can make before studying the tools. */
export interface Introduction {
  work: string;
  situation: string;
  choices: [string, string];
  answer: number;
  why: string;
}

function example(work: string, situation: string, first: string, second: string, answer: number, why: string): Introduction {
  return { work, situation, choices: [first, second], answer, why };
}

export const introductions: Readonly<Record<string, Introduction>> = {
  'data-structures': example('Organise records so a program can find and update them.', 'An urgent request arrives after five routine ones. Which rule lets the team take it first?', 'Oldest request first', 'Highest priority first', 1, 'Arrival order works for a waiting line. For urgent work we need a way to choose by priority.'),
  algorithms: example('Compare different ways to solve a problem and count the work involved.', 'A list runs from the smallest order number to the largest. The middle number is 50. Where could 72 be?', 'After the middle', 'Before the middle', 0, 'Every earlier number is at most 50. Knowing the order lets you rule out half the list.'),
  'quantum-computing': example('Use a simulated circuit to change the chances of seeing a zero or a one.', 'A device gives either result with equal chance on each independent run. You just saw a zero. What must come next?', 'A one', 'Either result is possible', 1, 'Each run starts fresh. Even when both results are equally likely, the same result can occur twice.'),
  'etl-testing': example('Check that reports match the original records.', 'Three orders went in. Three came out. Is that enough evidence?', 'Yes, the counts match', 'Compare the order IDs too', 1, 'A duplicate can take the place of a missing order.'),
  aws: example('Give a cloud application access to just the files it needs.', 'A report viewer needs one folder. What would you grant?', 'Read only those reports', 'Edit every folder', 0, 'Start with the smallest set of actions and files the job requires.'),
  azure: example('Connect a hosted app to storage without saving a password in code.', 'A viewer can see storage settings. Can it read a private report?', 'Always', 'Check file access separately', 1, 'Viewing resource settings and reading the stored data are different permissions.'),
  'qa-engineer': example('Check that a feature works for the people using it.', 'One ticket costs $3. You add two and the cart shows $3. What should you report?', 'Expected $6, saw $3', 'The price looks low', 0, 'Two tickets should cost $6. Giving the steps and both amounts helps someone reproduce the problem.'),
  'qa-automation': example('Teach a computer to repeat a test you can already run by hand.', 'You want to check a shopping cart after every update. What do you need first?', 'A faster computer', 'An example with a known total', 1, 'First work out the total by hand. That gives the automated check a result to compare against.'),
  'ai-quality': example('Check whether an AI answer is accurate and useful.', 'The policy says returns are allowed for 14 days. A helpful sounding assistant says 30. How should it score for accuracy?', 'Pass', 'Fail', 1, 'The policy sets the correct answer. A friendly tone can be rated separately.'),
  devops: example('Help teams test changes and get them safely to users.', 'A new checkout version fails the payment test. Which version should customers use while you investigate?', 'The working version', 'The newest version', 0, 'A failed test is a reason to pause the update. The working version keeps customers shopping.'),
  cloud: example('Use computing services rented over the internet to keep apps running.', 'A storm takes one building offline. Where would a second working copy help most?', 'Beside the original', 'In a separate location', 1, 'A separate location can keep working through a local outage if it has the data and receives the traffic.'),
  platform: example('Build tools that help other developers launch apps safely.', 'Five teams repeat the same setup and often miss a step. What could help all five?', 'One tested setup they can reuse', 'Five separate sets of handwritten notes', 0, 'A shared setup can run the same checks for everyone. An improvement then helps all five teams.'),
  sre: example('Keep websites and apps working when people need them.', 'Ten shoppers press Pay. Two payments fail. What fraction of shoppers could check out?', '8 out of 10', '10 out of 10', 0, 'Eight payments succeeded. Measuring what worked for real users is a first step in site reliability engineering (SRE).'),
  'ai-engineer': example('Build apps that use AI to help people solve a problem.', 'A help desk wants to sort messages. Which example would teach a program what “urgent” means?', 'A blank message', '“Cannot pay” marked urgent', 1, 'A message paired with the right label is a worked example. Start by learning how Python stores that information.'),
  'inference-engineering': example('Make a trained AI model answer people quickly on the hardware available.', 'A chatbot starts replying after 9 seconds and finishes after 12. How long did the user wait to see the first word?', '9 seconds', '12 seconds', 0, 'The delay before a reply starts and the time to finish are different. Both affect how a chat feels.'),
  'agentic-ai': example('Connect an AI assistant to tools so it can take useful actions safely.', 'A customer asks when an order will arrive. What should the assistant do?', 'Guess from past orders', 'Check the authorised tracking record', 1, 'The tracking tool provides current evidence. If it is unavailable, the assistant should say so.'),
  'ml-engineer': example('Teach a program to recognise patterns from examples.', 'You teach a program to recognise cats. Which pictures best check what it learned?', 'New photos with known answers', 'Only its training photos', 0, 'A fresh example tests whether the program can use the pattern beyond the pictures it has seen.'),
  frontend: example('Build the parts of a website people see and use.', 'A visitor adds a book to an empty cart. What change tells them it worked?', 'A different background colour', 'A cart count of 1', 1, 'The count shows exactly what changed and can be read aloud by assistive technology.'),
  backend: example('Build the part of an app that checks requests and saves results.', 'Two people try to book the last seat. Where should the final availability check happen?', 'At the shared booking service', 'On each phone separately', 0, 'Both phones could show an old seat map. The service can check and reserve the seat together.'),
  fullstack: example('Connect what people see on screen with the service that saves their work.', 'When should a booking page say “Confirmed”?', 'When you tap Book', 'When the service confirms the seat', 1, 'The button starts a request. The reply tells the screen whether the booking succeeded.'),
  'data-engineer': example('Move and prepare records so people can trust the numbers they use.', 'The same order file arrives twice. How can you avoid counting each order twice?', 'Check the order numbers', 'Add both files together', 0, 'A stable order number lets you recognise a repeated record.'),
  'data-scientist': example('Learn Python and SQL, predict customer churn and test whether a new checkout helps more people buy.', '20 of 100 visitors buy with checkout A. With B, 30 of 200 buy. Which checkout has the higher purchase rate?', 'A', 'B', 0, 'A had 20 buyers per 100 visitors. B had 15 per 100. B had more buyers overall, but A had the higher observed rate. To see if the design caused the difference, we need a fair experiment.'),
  'data-analyst': example('Use records to answer questions about a business.', 'Two orders are worth $4 and $6. What is the average order value?', '$10', '$5', 1, 'Divide the $10 total by two orders. The question determines which calculation to use.'),
  security: example('Protect accounts and information by limiting who can do what.', 'A reviewer needs to read a report. What access should you give?', 'Read the report', 'Edit every report', 0, 'Give only the access required for the task. This principle is called least privilege.'),
  'network-engineer': example('Connect devices and trace where messages stop on the way to their destination.', 'Every phone on one Wi-Fi network loses access. The same site works over mobile data. What would you check first?', 'The site’s font', 'The shared Wi-Fi connection', 1, 'The Wi-Fi connection is common to the failures. Comparing two routes helps narrow down the cause.'),
  'database-engineer': example('Store records so apps can find and change the right information.', 'Two customers share a name. What identifies a single account reliably?', 'Its unique customer number', 'The shared name', 0, 'A unique number distinguishes records even when a name changes or repeats.'),
  mobile: example('Build apps that work on phones through interruptions and changing connections.', 'A call interrupts a message. What should the app do when you return?', 'Clear the screen', 'Restore the unfinished message', 1, 'Saving the draft protects the work when a phone pauses the app.'),
  'business-analyst': example('Turn a business need into a clear rule a team can build and test.', 'Which delivery rule can two people test the same way?', 'Free for orders of $50 or more', 'Free for large orders', 0, 'A specific limit lets the team check examples just below and at $50.'),
  fde: example('Work alongside a customer to fit software into their everyday work.', 'A warehouse wants faster packing. What should you measure before changing the app?', 'Number of screen colours', 'Minutes to pack one order', 1, 'The original time gives you a starting point for measuring the change.'),
  'solutions-architect': example('Choose how the parts of a system fit together to meet a business need.', 'A clinic needs access during a power cut. What should you ask before choosing equipment?', 'How long can work stop?', 'Which logo should we use?', 0, 'How quickly access must return helps determine whether to keep a spare system ready.'),
};

export const topicQuestions: Readonly<Record<string, string>> = {
  'data-structures': 'How could a support desk choose its most urgent ticket without reading every ticket again?',
  algorithms: 'How many records do you have to check to find a particular order number?',
  'quantum-computing': 'How can the same set of instructions produce different answers when you run it again?',
  programming: 'How does a shopping cart remember a price and update the total?',
  networking: 'How does typing a web address bring a page to your screen?',
  linux: 'How can you find a file on a computer using only the keyboard?',
  git: 'How can two people change a file and still recover yesterday’s version?',
  testing: 'If a shop promises free delivery at $50, which orders would you try?',
  apis: 'How does a weather app ask another computer for today’s forecast?',
  'system-design': 'What keeps a ticket shop running when thousands of fans arrive together?',
  docker: 'Why does a program work on one laptop and fail on another?',
  kubernetes: 'If a computer stops working, who starts the missing apps again?',
  cloud: 'How can a shop keep selling when one of its computer buildings loses power?',
  iac: 'How can a team recreate the same setup without repeating every click?',
  cicd: 'How does a team catch a broken change before customers see it?',
  databases: 'How does a shop match an order to the right customer?',
  kafka: 'How can one order update the warehouse and the delivery team independently?',
  'data-science': 'How do you know whether a faster checkout really helped customers buy?',
  'data-engineering': 'How do thousands of separate receipts become a daily sales report?',
  ai: 'How does a program learn to recognise a new example?',
  security: 'How can a website protect a password while checking that it is yours?',
};
