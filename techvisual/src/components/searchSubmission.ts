import { createContext } from 'react';

// A header submission crosses the lazy route boundary in memory only.
// Router state also persists in browser history, so avoid putting text there.
export const SearchSubmission = createContext<{ query: string; setQuery: (text: string) => void } | null>(null);
