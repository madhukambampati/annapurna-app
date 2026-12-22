import type { LanguageId } from '../programming/types';

interface Practice {
  step: string;
  languages: readonly LanguageId[];
  goal: string;
}

// A bridge to language practice, separate from the earned roadmap checklist.
// The first language is the suggested starting point. Other links are optional.
function at(step: string, goal: string, ...languages: LanguageId[]): Practice {
  return { step, goal, languages };
}

const practice: Record<string, Practice> = {
  'qa-engineer': at('release', 'Once you can test manually, try comparing the expected price with the actual price.', 'python'),
  'qa-automation': at('cases', 'Turn a manual price check into a function. Start with JavaScript for browser tests or Java for a Java test suite.', 'javascript', 'java', 'typescript'),
  devops: at('shell-git', 'Count the failed lines in a sample build report using a loop.', 'python'),
  cloud: at('systems', 'Print just the names of servers marked offline.', 'python'),
  'ai-engineer': at('python', 'Start with instructions and output. Stop when you can loop over a list and count open tickets. Then try the ticket counter here.', 'python'),
  'inference-engineering': at('serve', 'Store a list of request times and print the slowest one. Rust is an optional systems extension.', 'python', 'rust'),
  'agentic-ai': at('model', 'Write a function that checks a ticket number before looking it up.', 'python'),
  'ai-quality': at('rubric', 'Loop through sample answers and count how many contain the required field.', 'python'),
  platform: at('workload', 'Check whether a service name is missing before preparing its settings.', 'python'),
  sre: at('objective', 'Count requests above a time limit and divide by the total. Check the empty list too.', 'python'),
  'ml-engineer': at('data', 'Read a list of customer records and count the missing values.', 'python'),
  frontend: at('states', 'Learn variables and functions first. Use them to switch between empty and loaded states. Try TypeScript after JavaScript.', 'javascript', 'typescript'),
  backend: at('http', 'Use a function to check an order quantity before accepting it. Pick one language for your first service.', 'java', 'python'),
  fullstack: at('interface', 'Calculate a cart total in JavaScript. Later, describe an order with TypeScript.', 'javascript', 'typescript'),
  'data-engineer': at('pipeline', 'Process one row at a time and separate incomplete rows for review.', 'python'),
  'data-scientist': at('python', 'Use a loop to total a list of orders and a function to calculate the average.', 'python'),
  'data-analyst': at('question', 'Count orders by region. Compare the result with your table.', 'python'),
  security: at('response', 'Read fictional access logs and count denied requests without printing private fields.', 'python'),
  'network-engineer': at('network-portfolio', 'Check a list of response times and report which ones exceeded a limit.', 'python'),
  'database-engineer': at('schema', 'Model a row as a dictionary and check for missing fields before saving it.', 'python'),
  mobile: at('screen', 'Represent a screen with a title and a saved draft. Write a function to restore it.', 'java'),
  'business-analyst': at('flows', 'After mapping the business rule, try turning one refund decision into a simple condition.', 'python'),
  fde: at('integration', 'Read a sample response and check for the fields your customer expects.', 'python'),
  'solutions-architect': at('alternatives', 'Turn daily requests and cost per request into a simple cost comparison.', 'python'),
  'etl-testing': at('reconcile', 'Compare the number of records before and after a data transfer.', 'python'),
  aws: at('role', 'Check a fictional permission list before deciding whether a file can be read.', 'python'),
  azure: at('identity', 'Write a condition that distinguishes read access from permission to edit a file.', 'python'),
  'data-structures': at('positions', 'Store ticket numbers in a list and read the first one. Later, compare with a Rust vector.', 'python', 'rust'),
  algorithms: at('search', 'Write a loop that looks for one number in a list. Count the comparisons it makes.', 'python', 'rust'),
  'quantum-computing': at('chance', 'Count zeros and ones in a sample of measurement results and compare their frequencies.', 'python'),
};

export function codingPractice(pathId: string): Practice | undefined {
  return practice[pathId];
}
