import labIds from '../../studio/ids.json' with { type: 'json' };

export const SECTION_IDS = ['analogy', 'explanation', 'diagram', 'experiment', 'breakIt', 'interview', 'quiz'] as const;
export type SectionId = (typeof SECTION_IDS)[number];
export const studioKeys: ReadonlySet<string> = new Set(labIds);

export type Obj = Record<string, unknown>;
export const isObj = (v: unknown): v is Obj => !!v && typeof v === 'object' && !Array.isArray(v);
