import { describe, expect, it } from 'vitest';
import { DOCKER_SIM } from '../docker/docker';
import { GIT_SIM } from '../git/git';
import { INCIDENT_SIM } from '../incident/incident';
import { ML_SIM } from '../ml/ml';
import { TF_SIM } from '../terraform/terraform';
import type { LabSim } from './labSim';

function checkCommands<W>(sim: LabSim<W>, commands: string[]) {
  it.each(commands)('rejects unsupported input before running %s', line => {
    const before = sim.initial();
    const words = line.split(' ');
    const flag = sim.run(before, [...words, '--banana-flag']);
    expect(flag).toMatchObject({ error: true, world: before });
    expect(flag.lines[0]).toContain('unknown flag --banana-flag');
    expect(flag.lines[1]).toContain('supports only');
    const extra = sim.run(before, [...words, 'unexpected']);
    expect(extra).toMatchObject({ error: true, world: before });
    expect(extra.lines[0]).toContain('unexpected argument');
    expect(sim.run(before, words).error).toBeFalsy();
  });
}

describe('commands with no positional arguments', () => {
  checkCommands(DOCKER_SIM, ['docker ps -a', 'docker images', 'docker image ls']);
  checkCommands(GIT_SIM, ['git status', 'git log --oneline --all --graph', 'git diff --cached']);
  checkCommands(TF_SIM, ['terraform init', 'tf init', 'terraform fmt', 'terraform validate']);
  checkCommands(INCIDENT_SIM, ['alerts', 'deploys']);
  checkCommands(ML_SIM, ['data describe', 'data head', 'data nulls', 'data corr']);
});
