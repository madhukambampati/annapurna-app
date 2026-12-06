import type { Level } from './types';

export interface Project {
  id: string;
  title: string;
  level: Level;
  topic: string;
  summary: string;
  checklist: { id: string; text: string }[];
}

export const PROJECTS: readonly Project[] = [];
