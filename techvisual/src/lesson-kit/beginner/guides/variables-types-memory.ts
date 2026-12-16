import { check } from '../guideParts';
import type { CodeGuide } from '../types';

const guide: CodeGuide = {
  heading: 'Track open support tickets in Python',
  see: 'Python is a language for writing instructions. Memory is where the computer keeps values while a program runs. Start with two open tickets. In tickets = 2, the = sign makes the name tickets refer to the value 2. Run just the first line, then predict what happens next.',
  starter: 'tickets = 2\ntickets = tickets + 1\nprint(tickets)',
  broken: 'tickets = "2"\ntickets = tickets + 1\nprint(tickets)',
  task: 'tickets', target: '5',
  predict: check('There are 2 open tickets. What should the screen show when one more arrives?', ['2', '3', '1'], 1, 'The second line reads the old value, adds one and makes tickets refer to the result.', ['2 is the starting value. The next line adds one before print runs.', '', 'The new request adds one to the two tickets that are already open.']),
  interact: 'Run one line at a time. Watch the value of tickets change in memory. Which line shows the result on screen?',
  understand: 'A variable is a name that points to a value. The right side of = is worked out first. The left side is the name to update. print shows a value on the screen.',
  practise: 'Change the 2 in the first line. Leave the + 1 alone. Can you make the screen show 5? Run your version to check.',
  break: 'Load the broken example and run it. The quotes make 2 a piece of text.',
  fix: 'Remove the quotes around 2 and run the program again. Confirm that 3 appears.',
  validate: check('Which line updates tickets using its current value?', ['print(tickets)', 'tickets = 1', 'tickets = tickets + 1'], 2, 'Python reads the current value before it updates the name.', ["Printing reads the value. Which line makes tickets refer to a new value?", "Assigning 1 replaces the old number without reading it.", ""]),
  terms: [['Value', 'A piece of data such as the number 2.'], ['Variable', 'A name you use to find a value.'], ['Output', 'What the program shows after it runs.']],
};

export default guide;
