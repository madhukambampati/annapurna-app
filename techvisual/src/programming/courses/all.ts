// Build and validation only. Client-side routes load one language at a time.
import java from './java';
import javascript from './javascript';
import python from './python';
import rust from './rust';
import typescript from './typescript';
import type { LanguageId } from '../types';
import type { Track } from './model';

export const tracks: Record<LanguageId, Track> = { python, javascript, typescript, java, rust };
