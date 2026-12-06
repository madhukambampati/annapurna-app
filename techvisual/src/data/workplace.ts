export interface Assignment {
  id: string;
  title: string;
  tasks: { id: string; text: string }[];
}

export const ASSIGNMENTS: readonly Assignment[] = [];
