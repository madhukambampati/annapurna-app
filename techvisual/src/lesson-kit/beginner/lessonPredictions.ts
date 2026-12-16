import { predictions as structures } from '../../lessons/structuresCourse';
import { predictions as algorithms } from '../../lessons/algorithmsCourse';
import { predictions as quantum } from '../../lessons/quantumCourse';
import { preview as sampling } from '../../lessons/sampling-and-averages/preview';
import { preview as cleaning } from '../../lessons/cleaning-order-data/preview';
import { preview as churn } from '../../lessons/churn-thresholds/preview';
import { preview as abTesting } from '../../lessons/ab-testing/preview';
import type { LessonContent } from '../../content/schema';
import type { PanelModel } from '../model';
import { makeText } from '../text';
import { predictOutcome } from './modelChallenge';
import type { Check } from './types';

type LessonPreview = { question: Check };

/** Small scenarios that prepare learners for an experiment without reusing its scored quiz. */
export const LESSON_PREVIEWS: Readonly<Record<string, LessonPreview>> = {
  ...structures,
  ...algorithms,
  ...quantum,
  'sampling-and-averages': sampling,
  'cleaning-order-data': cleaning,
  'churn-thresholds': churn,
  'ab-testing': abTesting,
  'load-balancing': {
    question: {
      question: 'Three computers take turns handling requests in the order A, B, C. A fourth request arrives. Who gets it?',
      options: ['Computer C', 'Computer A', 'All three computers'],
      correct: 1,
      reason: 'After C the turn moves back to A. This way of sharing work is called round robin.',
      hints: ['C just had its turn. Who starts the next round?', '', 'Only one computer handles each request here.'],
    },
  },
  'how-llms-work': {
    question: {
      question: 'A model picks the next word at random. The word “blue” has an 80% chance and “grey” has a 20% chance. Could two runs give different answers?',
      options: ['Yes, either word can be picked each time', 'No, blue always wins', 'Only if the question changes'],
      correct: 0,
      reason: 'Blue is more likely, but grey still has a chance on each run. Try repeating the same prompt.',
      hints: ['', 'An 80% chance still leaves room for the other word.', 'The question can stay the same while the random pick changes.'],
    },
  },
  'ai-agent-loop': {
    question: {
      question: 'An assistant checks a weather report before setting a rain reminder. It has one action left, and reading the report takes one action. What can it do?',
      options: ['Read the report and set the reminder', 'Know the forecast without checking', 'Read the report but stop before setting the reminder'],
      correct: 2,
      reason: 'The weather check uses the last allowed action. Setting a reminder would require another action.',
      hints: ['Count the two actions separately.', 'It needs the weather report to know the forecast.', ''],
    },
  },
  'power-bi': {
    question: {
      question: "A manager wants only East revenue. Which receipts should you add?", options: ["Every receipt in the box", "Only receipts with East codes", "Just one receipt per region"], correct: 1,
      reason: "A filter selects all matching purchases before the sum.", hints: ["That gives all-region revenue.", "", "Several purchases can share the same region."],
    },
  },
  'spark': {
    question: {
      question: "Four assistants each get one pile. One pile takes nine minutes, the rest take one each. When can they combine all results?", options: ["After one minute", "After nine minutes", "After twelve minutes"], correct: 1,
      reason: "Workers run together but must wait for the slowest pile.", hints: ["The long pile has not finished yet.", "", "Twelve is the sum of effort when done sequentially."],
    },
  },
  'jenkins': {
    question: {
      question: "A tray fails inspection. Which item is still useful to the baker?", options: ["The delivery label", "The failure report", "The next customer bill"], correct: 1,
      reason: "The report explains how to correct the failed batch.", hints: ["Delivery should wait.", "", "Billing has no evidence of the fault."],
    },
  },
  'cypress': {
    question: {
      question: "Your café order is being prepared. How do you find out when it is ready?", options: ["Pay a second time", "Read the display again", "Take any ready coffee"], correct: 1,
      reason: "Reading again observes progress without changing the order.", hints: ["Paying creates another order.", "", "Check your own receipt number."],
    },
  },
  'selenium': {
    question: {
      question: "The bus is at your stop but its doors are shut. Which condition lets you board?", options: ["The bus arrived", "The doors opened", "The route was printed"], correct: 1,
      reason: "A passenger needs open doors, just as a test needs a usable control.", hints: ["Arrival alone leaves the doors shut.", "", "The route tells you which bus to take."],
    },
  },
  'exceptions-error-handling': {
    question: {
      question: 'A checkout form expects a whole number. Someone enters “two”. What should the app do?',
      options: ['Save the order with zero items', 'Ask for a number before saving', 'Accept the word as a number'],
      correct: 1,
      reason: 'The app can check the quantity before it saves anything and tell the shopper what to change.',
      hints: ['Saving a zero-item order hides the original mistake and changes the shopper’s request.', '', 'In this exercise the form reads digits. The text “two” cannot be converted by that rule.'],
    },
  },
  'async-programming': {
    question: {
      question: 'Two independent photo downloads each take one second. You start them together on an ideal connection. When can both be done?',
      options: ['About one second later', 'About two seconds later', 'As soon as you start them'],
      correct: 0,
      reason: 'Their waits overlap. Both still take one second, but that second passes at the same time for both.',
      hints: ['', 'Two seconds would apply if you waited for the first download before starting the second.', 'Starting a download leaves it in progress. Its transfer still takes time.'],
    },
  },
  'concurrency-threads': {
    question: {
      question: 'Two ticket clerks both read 40 on a shared counter. Each privately adds one and writes 41. What number does the next clerk see?',
      options: ['42', '40', '41'],
      correct: 2,
      reason: 'Both clerks wrote the same value. One increment was lost because the reads and writes overlapped.',
      hints: ['42 would require one clerk to read after the other clerk’s write.', 'Both clerks did write a result. The old value does not stay on the counter.', ''],
    },
  },
  'classes-and-objects': {
    question: {
      question: 'Two library cards were made from the same template. You add a borrowed book to Mei’s card. What happens to Ravi’s separate card?',
      options: ['It gains the book too', 'Its book list stays the same', 'It becomes the template'],
      correct: 1,
      reason: 'The template describes the shape of each card. Each separate card keeps its own list of books.',
      hints: ['That could happen if both names referred to the same card. These cards were created separately.', '', 'Updating a card changes that card’s data. The template still describes how to make a card.'],
    },
  },
  'stack-and-queue': {
    question: {
      question: 'Noor, José and Ada join a café line in that order. The café serves whoever has waited longest. Who is served next?',
      options: ['Noor', 'José', 'Ada'],
      correct: 0,
      reason: 'The first person to join the line is the first to leave it. That is how a queue works.',
      hints: ['', 'José arrived after Noor, so Noor has waited longer.', 'Ada joined last. Taking the newest arrival first would work like a stack.'],
    },
  },
  'linked-list': {
    question: {
      question: 'On a treasure hunt, clue A leads to B, then B leads to C. Give A a new direction straight to C. What does a player following A see next?',
      options: ['B', 'Both B and C at once', 'C'],
      correct: 2,
      reason: 'A player follows the current direction. Skipping B only requires changing where A points.',
      hints: ['B was the old destination. The current direction replaces it.', 'There is one next direction on the clue, so the player can follow one path at this point.', ''],
    },
  },
  hashing: {
    question: {
      question: 'A librarian uses the first letter of a surname to pick a drawer. Khan and Kim both go in K. What else must the librarian check to find Kim’s card?',
      options: ['The full name on the cards in K', 'Only the letter on the drawer', 'The drawer labelled I'],
      correct: 0,
      reason: 'Both names share one drawer. The first letter finds the right place to look, and the full name identifies the matching card.',
      hints: ['', 'The letter K matches both names, so it cannot tell those cards apart.', 'The rule uses the first letter, which is K in both names.'],
    },
  },
  'linux-filesystem-paths': {
    question: {
      question: 'Your current folder is /home/aarav. The notes folder is inside it. Which location does notes/today.txt name?',
      options: ['/notes/today.txt', '/home/aarav/notes/today.txt', '/home/notes/today.txt'],
      correct: 1,
      reason: 'The path starts without a slash, so you begin where you are and follow notes/today.txt from there.',
      hints: ['This answer starts at the top of the filesystem. The written path starts from your current folder.', '', 'The path never says to move up a folder, so aarav stays in the address.'],
    },
  },
};

/** Both reading and guided modes use practice material independent of the scored quiz. */
export function lessonPrediction(id: string, content: LessonContent, experiment?: PanelModel): Check {
  const preview = LESSON_PREVIEWS[id];
  if (preview) return preview.question;
  if (experiment) return predictOutcome(experiment, makeText(content.strings));
  const incident = content.troubleshooting[0]!;
  return {
    question: `${incident.symptom} What could cause this?`,
    options: content.troubleshooting.map(row => row.cause),
    correct: 0,
    reason: incident.check,
  };
}
