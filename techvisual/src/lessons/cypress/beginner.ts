import { trace } from '../workflow';

export const beginner = trace(["person", "letter", "book", "box"], true);
