import { describe, expect, it } from 'vitest';
import { plan as git } from '../git/commandPlan';
import { plan as docker } from '../docker/commandPlan';
import { plan as linux } from '../linux/commandPlan';
import { plan as kubernetes } from '../kubernetes/commandPlan';
import { plan as sql } from '../database/commandPlan';
import { execute, start } from '../commands/engine';
import type { CommandPlan } from '../commands/plan';

function checkConsole<W>(plan: CommandPlan<W>, help: string, typos: Record<string, string>) {
  it('returns local help without changing the state or awarding a step for ' + help, () => {
    const frame = start(plan);
    const assisted = execute(plan, plan.guided, frame, help);
    expect(assisted.world).toBe(frame.world);
    expect(assisted.feedback).toBeUndefined();
    expect(assisted.passed).toBe(0);
    expect(assisted.term.lines[1]).toMatchObject({ kind: 'output' });
    expect(assisted.term.lines.length).toBeGreaterThan(3);
  });

  for (const [line, hint] of Object.entries(typos)) {
    it('suggests a correction without executing ' + line, () => {
      const frame = start(plan);
      const attempt = execute(plan, plan.challenge, frame, line);
      expect(attempt.world).toBe(frame.world);
      expect(attempt.passed).toBe(0);
      expect(attempt.feedback?.message).toContain(`Did you mean "${hint}"?`);
    });
  }
}

describe('simulated command help', () => {
  checkConsole(git, 'git --help', { 'gti status': 'git', 'git statsu': 'git status' });
  checkConsole(docker, 'docker --help', { 'dcoker ps': 'docker', 'docker imgaes': 'docker images' });
  checkConsole(kubernetes, 'kubectl --help', { 'kubect get pods': 'kubectl', 'kubectl gte pods': 'kubectl get', 'k get pds': 'kubectl get pods' });
  checkConsole(linux, 'systemctl --help', { 'sudo systemclt status shop-api': 'systemctl', 'systemctl restatr shop-api': 'systemctl restart' });
  checkConsole(sql, 'help', { 'SELEC id FROM orders;': 'SELECT' });

  for (const line of ['git', 'git -h', 'git add -h', 'git help commit']) checkConsole(git, line, {});
  for (const line of ['docker', 'docker -h', 'docker help', 'docker run -h', 'docker ps -h']) checkConsole(docker, line, {});
  for (const line of ['kubectl', 'k -h', 'kubectl get -h', 'kubectl -h']) checkConsole(kubernetes, line, {});
  checkConsole(linux, 'systemctl -h', {});
  checkConsole(sql, '-h', {});

  it('keeps human-readable disk sizes distinct from a help request', () => {
    const attempt = execute(linux, linux.challenge, start(linux), 'df -h');
    expect(attempt.passed).toBe(1);
    expect(attempt.term.lines.map(line => line.text).join(' ')).toContain('99%');
  });

  it('does not expose another simulator’s help through a bare command', () => {
    expect(linux.sim.run(linux.sim.initial(), ['git']).error).toBe(true);
    expect(git.sim.run(git.sim.initial(), ['docker']).error).toBe(true);
  });

  it('keeps a literal help flag inside a file edit as text', () => {
    const frame = start(git);
    const attempt = execute(git, git.guided, frame, 'append README.md "--help"');
    expect(attempt.world.work['README.md']).toMatch(/--help$/);
  });
});
