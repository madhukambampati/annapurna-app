import { trace } from '../workflow';

export const beginner = trace(["book", "box", "person", "checklist"], true);
