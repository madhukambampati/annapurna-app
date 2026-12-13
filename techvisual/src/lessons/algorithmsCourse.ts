import type { LessonEntry } from './registry';

export const lessons: LessonEntry[] = [
  {
    id: 'search-complexity', topic: 'algorithms', slug: 'search-complexity',
    title: 'Algorithms, search and complexity',
    summary: 'Learn what an algorithm is. Search a list one item at a time or by halving it, then compare how the work and extra memory grow.',
    level: 'beginner', minutes: 25, prerequisites: [],
    tags: ['linear search', 'binary search', 'time complexity', 'space complexity', 'Big O', 'Python'],
  },
  {
    id: 'sorting-algorithms', topic: 'algorithms', slug: 'sorting-algorithms',
    title: 'Insertion sort and selection sort',
    summary: 'Sort help requests by urgency. Compare two methods and see why customers with the same priority can end up in a different order.',
    level: 'beginner', minutes: 25, prerequisites: ['search-complexity'],
    tags: ['sorting algorithms', 'insertion sort', 'selection sort', 'stability', 'comparisons', 'Python'],
  },
  {
    id: 'sliding-windows', topic: 'algorithms', slug: 'sliding-windows',
    title: 'Sliding windows and two pointers',
    summary: 'Find the busiest run of days without adding the same figures again. Move two markers to find a pair of prices that fits an exact budget.',
    level: 'intermediate', minutes: 30, prerequisites: ['sorting-algorithms'],
    tags: ['sliding window', 'two pointers', 'running sum', 'contiguous subarray', 'pair sum', 'Python'],
  },
  {
    id: 'recursion-backtracking', topic: 'algorithms', slug: 'recursion-backtracking',
    title: 'Recursion and backtracking',
    summary: 'Choose parcels that exactly fill a bag. Follow each smaller decision, recognise a dead end and return to try another choice.',
    level: 'intermediate', minutes: 30, prerequisites: ['search-complexity'],
    tags: ['recursion', 'backtracking', 'call stack', 'base case', 'subset sum', 'Python'],
  },
  {
    id: 'graph-traversal', topic: 'algorithms', slug: 'graph-traversal',
    title: 'Graph traversal with breadth-first and depth-first search',
    summary: 'Explore a street map one layer or one route at a time. Compare BFS and DFS, avoid repeated visits and find a route with the fewest links.',
    level: 'intermediate', minutes: 30, prerequisites: ['recursion-backtracking'],
    tags: ['BFS', 'DFS', 'graph traversal', 'shortest path', 'queue', 'visited set', 'Python'],
  },
  {
    id: 'dynamic-programming', topic: 'algorithms', slug: 'dynamic-programming',
    title: 'Greedy choices and dynamic programming',
    summary: 'Make change using as few coins as possible. See when taking the largest coin fails and build a table of answers you can reuse.',
    level: 'advanced', minutes: 35, prerequisites: ['recursion-backtracking'],
    tags: ['dynamic programming', 'greedy algorithms', 'memoization', 'tabulation', 'coin change', 'optimal substructure', 'Python'],
  },
];

export const predictions = {
  'search-complexity': {
    question: {
      question: 'On a shelf of books numbered 1 to 9 in order, you open book 5. Where could book 8 be?',
      options: ['Among books 1 to 4', 'Among books 6 to 9', 'On either side'], correct: 1,
      reason: 'Every number on the left is smaller than 5, so a search for 8 can skip that whole side.',
      hints: ['Compare 8 with the largest number in that group.', '', 'The numbers increase from left to right.'],
    },
  },
  'sorting-algorithms': {
    question: {
      question: 'Asha and Dev have the same priority. Asha arrived first. Which order keeps their original places relative to each other?',
      options: ['Dev before Asha', 'Either order', 'Asha before Dev'], correct: 2,
      reason: 'A stable sort keeps the arrival order of people tied on priority.',
      hints: ['Who was waiting first?', 'The question asks you to preserve the order within the tie.', ''],
    },
  },
  'sliding-windows': {
    question: {
      question: 'A shop sold 4, 6 and 8 tickets on successive days. The first two days total 10. What changes when you move one day ahead?',
      options: ['Subtract 4 and add 8', 'Subtract 6 and add 8', 'Add all 8 to the old total'], correct: 0,
      reason: 'The middle day remains in the window. Only the first day leaves and the third enters.',
      hints: ['', 'The middle day belongs to both pairs.', 'The result should still cover two days.'],
    },
  },
  'recursion-backtracking': {
    question: {
      question: 'You need exactly 9 kg from parcels of 4, 3 and 6 kg. No combination with 4 works. What is worth trying next?',
      options: ['Keep 4 and repeat', 'Leave 4 and try 3 with 6', 'Give up on the bag'], correct: 1,
      reason: 'Undoing the first choice opens another route. The other two parcels add to exactly 9 kg.',
      hints: ['The same choice leaves the same remaining weight.', '', 'The failed route began with 4. What if you skip it?'],
    },
  },
  'graph-traversal': {
    question: {
      question: 'A park and a café are one street from home. A school is two streets away. Which places should you visit first to explore by distance?',
      options: ['Both nearby places', 'Only the school', 'The park, then the school'], correct: 0,
      reason: 'Breadth-first search finishes every place at the current distance before visiting the next layer.',
      hints: ['', 'Count the streets between home and school.', 'One equally close place is still waiting.'],
    },
  },
  'dynamic-programming': {
    question: {
      question: 'With unlimited coins worth 1, 4 and 5, which way of making 8 uses the fewest coins?',
      options: ['5 + 1 + 1 + 1', '4 + 1 + 1 + 1 + 1', '4 + 4'], correct: 2,
      reason: 'No coin is worth 8. Two coins are enough, even though the largest coin is absent.',
      hints: ['Starting with the biggest coin leaves three small payments.', 'Can the four ones be replaced with one coin?', ''],
    },
  },
};
