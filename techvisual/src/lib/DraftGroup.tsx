import { useContext, type ReactNode } from 'react';
import { DraftContext } from './useLessonDraft';
import type { DraftArea } from './lessonDrafts';

export function LessonDraftScope({ lessonId, area, children }: { lessonId: string; area: DraftArea; children: ReactNode }) {
  return <DraftContext.Provider value={{ lessonId, area, prefix: '' }} key={lessonId + '/' + area}>
    {children}
  </DraftContext.Provider>;
}

export function DraftGroup({ name, children }: { name: string; children: ReactNode }) {
  const parent = useContext(DraftContext);
  const value = parent && { ...parent, prefix: parent.prefix + name + '/' };
  return <DraftContext.Provider value={value}>{children}</DraftContext.Provider>;
}
