import { trace } from '../workflow';

export const beginner = trace(["person", "book", "box", "letter"], true);
