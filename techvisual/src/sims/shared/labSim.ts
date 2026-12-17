import { parseCommandLine } from '../../platform/terminal/terminal';

/** Contract for a terminal lab simulation. Pure: no React, DOM, timers or randomness. */
export interface LabStep<W> {
  world: W;
  lines: string[];
  error?: boolean;
  /** A usage guide answers a question without attempting a practice goal. */
  help?: boolean;
}

export interface LabSim<W> {
  initial: () => W;
  /** Handle one command. argv is shell words, or `[line]` when `raw` is true. */
  run: (world: W, argv: string[]) => LabStep<W>;
  /** Task checks: given the world and every line typed so far. */
  checks: Record<string, (world: W, commands: readonly string[]) => boolean>;
  prompt: (world: W) => string;
  suggestions: (world: W) => string[];
  banner: string[];
  simplifications: string[];
  terminalLabel: string;
  raw?: boolean;
}

/** Run a list of lines through a simulation (for tests). Returns the final world and all output. */
export function script<W>(sim: LabSim<W>, lines: readonly string[]): { world: W; out: string[] } {
  let world = sim.initial();
  const out: string[] = [];
  for (const line of lines) {
    const parsed = sim.raw ? { ok: true as const, argv: [line.trim()] } : parseCommandLine(line.trim());
    if (!parsed.ok) throw new Error(`cannot parse "${line}": ${parsed.error}`);
    const r = sim.run(world, parsed.argv);
    world = r.world;
    out.push(...r.lines);
  }
  return { world, out };
}
