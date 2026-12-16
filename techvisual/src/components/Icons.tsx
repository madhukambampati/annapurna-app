const shapes = {
  coffee: 'M4 9h13v5a6 6 0 0 1-6 6h-1a6 6 0 0 1-6-6V9Zm13 1h1.5a3 3 0 0 1 0 6H17M7 3v2m4-3v3m4-2v2',
  globe: 'M2 12a10 10 0 1 0 20 0 10 10 0 1 0-20 0M2 12h20M12 2c-6 5-6 15 0 20M12 2c6 5 6 15 0 20',
  quantum: 'M10 12a2 2 0 1 0 4 0 2 2 0 1 0-4 0M3 3C7-2 26 17 21 21S-2 7 3 3ZM21 3C17-2-2 17 3 21S26 7 21 3Z',
  monitor: 'M4 4h16q2 0 2 2v10q0 2-2 2H4q-2 0-2-2V6q0-2 2-2Zm8 14v3m-4 0h8',
  server: 'M4 3h16a1 1 0 0 1 1 1v6H3V4q0-1 1-1ZM3 14h18v6q0 1-1 1H4q-1 0-1-1ZM6 6.5h.5M6 17.5h.5M15 6.5h3m-3 11h3',
  refresh: 'M3 4v6h6m-6 0a9 9 0 1 1 1 7',
  cap: 'm1.5 9 10.5-5 10.5 5-10.5 5L1.5 9Zm4 2v6q6.5 5 13 0v-6m3 0v6',
  chevron: 'm6 9 6 6 6-6',
  pause: 'M7 5v14m10-14v14',
  status: 'M2 12h5l3-9 4 18 3-9h5',
  upRight: 'M5 19 19 5M6 5h13v13',
  layers: 'm12 2 10 5-10 5L2 7Zm-10 10 10 5 10-5M2 17l10 5 10-5',
  path: 'M6 8a3 3 0 1 0 0-6 3 3 0 0 0 0 6Zm12 14a3 3 0 1 0 0-6 3 3 0 0 0 0 6ZM9 5h8a3.5 3.5 0 0 1 0 7H7a3.5 3.5 0 0 0 0 7h8',
  learn: 'M12 6C8 3 5 3 2 4v15c3-1 6-1 10 2 4-3 7-3 10-2V4c-3-1-6-1-10 2v15',
  lab: 'M9 3h6m-5 0v7l-6 9q-1 2 2 2h12q3 0 2-2l-6-9V3M7 15h10',
  grid: 'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
  arrow: 'M4 12h16m-6-6 6 6-6 6',
  test: 'M9 4H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2h-3M9 2h6v5H9zM8 14l3 3 5-6',
  code: 'm7 7-5 5 5 5m10-10 5 5-5 5m-3-13-4 16',
  cloud: 'M6 19a5 5 0 0 1-1-10 7 7 0 0 1 13.6 1A4.5 4.5 0 0 1 18 19H6Z',
  devops: 'M12 12C9 7 8 6 6 6a6 6 0 0 0 0 12c5 0 7-12 12-12a6 6 0 0 1 0 12c-2 0-4-2-6-6Z',
  ai: 'M12 2a12 12 0 0 0 10 10 12 12 0 0 0-10 10A12 12 0 0 0 2 12 12 12 0 0 0 12 2ZM4 2v4M2 4h4m14 14v4m-2-2h4',
  network: 'M9 2h6v5H9zM2 17h6v5H2zM16 17h6v5h-6zM12 7v5m-7 5v-5h14v5',
  data: 'M4 6a8 3 0 1 0 16 0 8 3 0 1 0-16 0v12a8 3 0 0 0 16 0V6M4 12a8 3 0 0 0 16 0',
  agent: 'M3 9q0-2 2-2h14q2 0 2 2v9q0 2-2 2H5q-2 0-2-2ZM9 12v3m6-3v3M12 7V3H9',
  medal: 'M5 9a7 7 0 1 0 14 0A7 7 0 1 0 5 9Zm3 6-2 7 6-3 6 3-2-7M9 9l2 2 4-4',
  profile: 'M8 7a4 4 0 1 0 8 0 4 4 0 0 0-8 0ZM4 21v-2c0-7 16-7 16 0v2Z',
  play: 'M6 3v18l14-9Z',
};

export function Icon({ name }: { name: keyof typeof shapes }) {
  return <svg className="tv-icon" viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={shapes[name]} /></svg>;
}

const roles: Record<string, keyof typeof shapes> = {
  'data-structures': 'network', algorithms: 'path', 'quantum-computing': 'quantum',
  'qa-engineer': 'test', 'qa-automation': 'code', devops: 'devops', cloud: 'cloud', 'ai-engineer': 'ai',
  'agentic-ai': 'agent', 'network-engineer': 'network', 'ai-quality': 'test', 'data-engineer': 'data',
  'data-scientist': 'status',
  'data-analyst': 'data', 'database-engineer': 'data', 'ml-engineer': 'ai', 'inference-engineering': 'ai',
  aws: 'cloud', azure: 'cloud', 'etl-testing': 'data', 'solutions-architect': 'network', sre: 'devops', security: 'test', platform: 'grid',
};

export function CareerIcon({ id }: { id: string }) {
  const name = roles[id] ?? 'code';
  return <span className={`career-icon career-icon--${name}`}><Icon name={name} /></span>;
}
