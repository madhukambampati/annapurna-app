import { trace } from '../workflow';

export const beginner = trace(["person", "book", "letter", "checklist"], true);
