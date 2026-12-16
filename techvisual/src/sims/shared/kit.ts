import { unknownFlagLines } from '../../platform/terminal/terminal';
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

/** Validate commands that accept only the listed boolean switches, before awarding credit. */
export function flagsOnlyError<W>(world: W, cmd: string, args: readonly string[], supported: readonly string[] = []): LabStep<W> | undefined {
  const switches = supported.map(name => name.length === 1 ? '-' + name : '--' + name);
  const unknown = args.filter(arg => arg.startsWith('-') && !switches.includes(arg));
  if (unknown.length) return fail(world, unknownFlagLines(cmd, unknown, supported));
  if (args.some(arg => !arg.startsWith('-'))) {
    const usage = [cmd, ...switches.map(flag => `[${flag}]`)].join(' ');
    return fail(world, [`${cmd}: unexpected argument. In this simulation, use ${usage}.`]);
  }
}
