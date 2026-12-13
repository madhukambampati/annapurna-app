import type { LessonEntry } from './registry';

export const lessons: LessonEntry[] = [
  {
    id: 'array-operations', topic: 'data-structures', slug: 'array-operations',
    title: 'What is a data structure? Arrays and positions',
    summary: 'Start with a row of numbered slots. Read, insert and remove items, then fix a shift that loses data.',
    level: 'beginner', minutes: 22, prerequisites: [],
    tags: ['arrays', 'index', 'list', 'insertion', 'deletion', 'Python'],
  },
  {
    id: 'binary-search-trees', topic: 'data-structures', slug: 'binary-search-trees',
    title: 'Binary search trees and ordered lookups',
    summary: 'Follow a search from the root, compare two tree shapes and recover a missing result by correcting misplaced keys.',
    level: 'beginner', minutes: 25, prerequisites: ['array-operations'],
    tags: ['binary search tree', 'BST', 'node', 'root', 'subtree', 'balance'],
  },
  {
    id: 'graph-representations', topic: 'data-structures', slug: 'graph-representations',
    title: 'Graphs, neighbour lists and connection tables',
    summary: 'Build a map of one-way links. Switch between a list and a matrix, close a connection and restore a return route.',
    level: 'intermediate', minutes: 27, prerequisites: ['array-operations'],
    tags: ['graphs', 'adjacency list', 'adjacency matrix', 'edges', 'vertices', 'directed graph'],
  },
  {
    id: 'priority-heaps', topic: 'data-structures', slug: 'priority-heaps',
    title: 'Priority queues and min-heaps',
    summary: 'Give a new job a deadline, watch it move through a heap and fix a scheduler that picks the wrong child after removal.',
    level: 'intermediate', minutes: 28, prerequisites: ['array-operations', 'binary-search-trees'],
    tags: ['priority queue', 'heap', 'min-heap', 'heapq', 'sift up', 'sift down', 'scheduling'],
  },
];

export const predictions = {
  'array-operations': {
    question: {
      question: 'A shelf holds three books in order, with space at the end. A new book must go before the first. Which book should move first to keep all three?',
      options: ['The first book', 'The last book', 'The middle book'], correct: 1,
      reason: 'Moving the last book into the spare slot opens a gap for the next book.',
      hints: ['Its next slot is occupied.', '', 'The last book is still in the way.'],
    },
  },
  'binary-search-trees': {
    question: {
      question: 'The first card reads 40. All smaller cards are on the left and all larger ones on the right. Where should you look for 37?',
      options: ['On the left', 'On the right', 'Stop at 40'], correct: 0,
      reason: '37 is smaller than 40, so the whole right side can be skipped.',
      hints: ['', 'That side holds cards larger than 40.', '40 and 37 are different numbers.'],
    },
  },
  'graph-representations': {
    question: {
      question: 'A bus timetable lists a direct trip from the port to the fort. What do you know about a return bus?',
      options: ['It leaves at the same time', 'It must take the same road', 'Check for a separate return trip'], correct: 2,
      reason: 'A one-way link records a single direction. The reverse trip needs its own entry.',
      hints: ['The listing only gives the outward trip.', 'A return service could use a different road.', ''],
    },
  },
  'priority-heaps': {
    question: {
      question: 'A bakery always starts the order due soonest. The next collection is in 20 minutes. A new order is due in 12 minutes. Which waiting order comes first?',
      options: ['The original order', 'The new order', 'Either order'], correct: 1,
      reason: 'The new deadline is earlier. A priority queue can serve a later arrival first.',
      hints: ['This bakery uses deadlines, so arrival time is secondary.', '', 'Only one of these orders has the earliest deadline.'],
    },
  },
};
