import type { Lab } from './labs';

export const dsaLabs: Lab[] = [
  {
    id: 'structure-workbench',
    topic: 'data-structures',
    title: 'Structure workbench · arrays and heaps',
    summary: 'Move values between numbered slots, track the space they use and follow the smallest value to the top of a heap.',
    level: 'beginner',
    minutes: 15,
    tags: ['array', 'memory', 'index', 'insertion', 'deletion', 'binary heap', 'min-heap', 'priority queue'],
    prerequisites: ['array-operations'],
    intro: [
      'A data structure arranges information for a particular job. An array stores values in numbered slots so you can go straight to a position. A min-heap keeps the smallest value at the top so you can find it quickly.',
      'Imagine organising deliveries. An array can hold stops in route order. A heap can tell you which delivery is due soonest. Change the numbers and compare what has to move.',
    ],
    tasks: [
      {
        id: 'insert', title: 'Make room in the middle',
        detail: 'Insert a number between two existing array values. Count how many values move right.',
        hints: ['Slots start at 0. Choose a slot after the first value and before the end of the list.', 'Try inserting 25 at slot 2 in the starting array. Run through the last step.'],
      },
      {
        id: 'delete', title: 'Close a gap',
        detail: 'Delete an array value that has another value to its right. Watch the last occupied slot become free.',
        hints: ['Deleting the last value needs no shifts. Choose an earlier slot.', 'With the starting values, select slot 2 and choose Delete.'],
      },
      {
        id: 'push', title: 'Move a new minimum to the top',
        detail: 'Open Min-heap and add a value smaller than the current top number. Follow each swap.',
        hints: ['The top is also slot 0. The new value starts in the first free slot.', 'The starting heap has 8 at the top. Try adding 3.'],
      },
      {
        id: 'pop', title: 'Restore the heap after removal',
        detail: 'Remove the smallest number from a heap with at least three values. Make the replacement swap with a smaller child.',
        hints: ['The last value fills the empty top spot. It moves down if a child is smaller.', 'Choose Remove smallest in the starting heap. Check the new top number against the remaining slots.'],
      },
    ],
  },
  {
    id: 'algorithm-race',
    topic: 'algorithms',
    title: 'Algorithm race · search and sort',
    summary: 'Compare linear and binary search, catch a missed match and repair the list with bubble sort. Trace each check and swap.',
    level: 'beginner',
    minutes: 15,
    tags: ['linear search', 'binary search', 'bubble sort', 'comparisons', 'complexity', 'algorithm'],
    prerequisites: ['search-complexity'],
    intro: [
      'An algorithm is a sequence of steps for solving a problem. Linear search checks one value at a time. Binary search checks the middle of a sorted list and rules out half at a time.',
      'A ticket desk needs to find ticket 42. Count the checks each search makes, then see what happens when a ticket is out of order. Bubble sort repairs the list by swapping neighbouring values.',
    ],
    tasks: [
      {
        id: 'race', title: 'Compare two searches',
        detail: 'Find a number in a sorted list where binary search uses fewer checks than linear search.',
        hints: ['A number near the end takes more steps to reach from the left.', 'Search for 42 in the starting list and let both searches finish.'],
      },
      {
        id: 'miss', title: 'Catch a missed match',
        detail: 'Find a case where linear search finds the target and binary search misses it.',
        hints: ['Binary search assumes every value left of the middle is no larger than the middle value.', 'Choose Unsorted example, then Race searches. Watch which half contains 42.'],
      },
      {
        id: 'sort', title: 'Repair the same list',
        detail: 'After the missed match, use Bubble sort on that list. Follow the swaps until the numbers are in order.',
        hints: ['Keep the target and list unchanged after the failed race.', 'If you reloaded, run the unsorted example again before sorting it.'],
      },
      {
        id: 'recover', title: 'Verify the repair',
        detail: 'Run both searches on the repaired list with the same target. Check that both now find it.',
        hints: ['Bubble sort puts the repaired numbers in the input for you.', 'Choose Race searches again without editing the numbers.'],
      },
    ],
  },
];
