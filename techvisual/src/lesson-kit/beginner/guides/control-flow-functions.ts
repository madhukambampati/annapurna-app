import { check } from '../guideParts';
import type { CodeGuide } from '../types';

const guide: CodeGuide = {
  heading: 'Watch a loop count deliveries',
  see: 'A delivery worker puts two parcels on a shelf per trip. The loop repeats a trip for each number in range(3), which gives 0, 1 and 2. Run just the first line to start with an empty shelf, then predict the result.',
  starter: 'total = 0\nfor trip in range(3):\n    total = total + 2\nprint(total)',
  broken: 'total = 0\nfor trip in range(3):\ntotal = total + 2\nprint(total)',
  task: 'deliveries', target: '8',
  predict: check('Three trips bring two parcels each. What number should the program print?', ['Three', 'Four', 'Six'], 2, 'Adding 2 three times gives 6. The work inside the loop repeats.', ['Three counts the trips. The program adds two parcels for every trip.', 'Four parcels are on the shelf after trip two. Count the parcels from the third trip too.', '']),
  interact: 'Step through the code until it prints. Watch trip move through 0, 1 and 2 and total change after each delivery.',
  understand: 'range(3) supplies three numbers: 0, 1 and 2. The indented line runs once per number. print lines up with for, so it runs once after the loop.',
  practise: 'Change the trip count so four trips run. Check that the shelf ends with 8 parcels.',
  break: 'Load and run the broken example. Find the delivery line that has lost its indentation.',
  fix: 'Add four spaces in front of total = total + 2. Run and check for 6 in the output.',
  validate: check('How many times does print run in the repaired example?', ['Three times, once on each trip', 'Once, after all trips', 'Twice, because each trip brings two parcels'], 1, 'The print line is outside the indented loop body.', ["Look at the indentation. Only the indented line repeats.", "", "Two is the number of parcels per trip. It does not control how often print runs."]),
  terms: [['Loop', 'A set of instructions repeated for each item.'], ['Iteration', 'One pass through a loop.'], ['Indentation', 'The spaces that show which lines belong together.']],
};

export default guide;
