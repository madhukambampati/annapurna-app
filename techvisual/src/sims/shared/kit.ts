import type { LabStep } from './labSim';

/** Small helpers shared by the terminal lab simulations. */
export const ok = <W,>(world: W, lines: string[]): LabStep<W> => ({ world, lines });
export const fail = <W,>(world: W, lines: string[]): LabStep<W> => ({ world, lines, error: true });

/** Record a one-off event the task checks look for (kept once). */
export function note<W extends { events: readonly string[] }>(w: W, e: string): W {
  return w.events.includes(e) ? w : { ...w, events: [...w.events, e] };
}
export const has = (w: { events: readonly string[] }, e: string) => w.events.includes(e);

/** The answer for a command the simulation does not know (QA TV-023: always say something). */
export const unknownCommand = (cmd: string | undefined) => [`${cmd ?? ''}: command not found in this simulation. Type help for the supported commands.`];
