import { modules, intro, studio } from './catalog';
import { tracks } from './paths';
import { applied } from './titles';
import type { SearchDoc } from '../platform/search/search';

export const studioDocs: SearchDoc<'studio'>[] = [
  { key:'studio:home', kind:'studio', title:studio.name, summary:intro, tags:['experiments'], url:studio.path },
  ...modules.map((m):SearchDoc<'studio'>=>({
    key:`studio:${m.id}`, kind:'studio', title:m.title, summary:m.summary, url:'/engineering/'+m.id,
    tags:[...m.concepts,...Object.keys(m.study),m.id,'simulation','experiment'], level:m.level==='Beginner'?'beginner':m.level==='Intermediate'?'intermediate':'advanced',
  })),
  ...tracks.map((t):SearchDoc<'studio'>=>({
    key:`studio:track-${t.id}`, kind:'studio', title:t.title+' specialization', summary:t.summary, url:'/specializations/'+t.id,tags:['career','specialization'],
  })),
  ...applied.map((a):SearchDoc<'studio'>=>({
    key:`studio:${a.kind}-${a.id}`, kind:'studio', title:a.title, summary:a.summary, url:a.path, level:a.level,
    tags:a.kind==='case'?['scenario','incident','workplace']:['portfolio','project','capstone'],
  })),
];
