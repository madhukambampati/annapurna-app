import { describe, expect, it } from 'vitest';
import { script } from '../shared/labSim';
import { TF_SIM } from './terraform';

const run = (lines: string[]) => script(TF_SIM, lines);

describe('terraform simulation', () => {
  it('plan needs init', () => {
    expect(run(['terraform plan']).out.join('\n')).toContain('terraform init');
  });

  it('plan reports the console change as drift and apply removes it', () => {
    const r = run(['terraform init', 'terraform plan']);
    expect(r.out.join('\n')).toContain('Objects have changed outside of Terraform');
    expect(run(['terraform init', 'terraform apply -auto-approve']).world.cloud.manualMysqlRule).toBe(false);
  });

  it('credits drift removal directly from the cloud state, including an auto-approved first apply', () => {
    const before = run(['terraform init', 'terraform plan -out tf.plan']);
    expect(TF_SIM.checks.drift!(before.world, [])).toBe(false);
    for (const commands of [['terraform init', 'terraform apply -auto-approve'], ['terraform init', 'terraform plan -out tf.plan', 'terraform apply tf.plan']]) {
      const { world } = run(commands);
      expect(TF_SIM.checks.drift!(world, commands)).toBe(true);
    }
  });

  it('a saved plan goes stale when the configuration changes', () => {
    const r = run(['terraform init', 'terraform plan -out tf.plan', 'set bucket.block_public true', 'terraform apply tf.plan']);
    expect(r.out.join('\n')).toContain('stale');
    expect(r.world.cloud.bucketPublic).toBe(true);
  });

  it('a new AMI forces replacement; an instance type change does not', () => {
    expect(run(['terraform init', 'set web.ami ami-0e1f2a3b4c5d6e7f8', 'terraform plan']).out.join('\n')).toContain('must be replaced');
    expect(run(['terraform init', 'set web.instance_type t3.small', 'terraform plan']).out.join('\n')).not.toContain('must be replaced');
  });

  it('rejects an unknown AMI without changing the configuration or crediting a replacement', () => {
    const { world, out } = run(['terraform init', 'aws ec2 describe-images', 'set web.ami ami-0b2c3d4e', 'terraform plan']);
    expect(out.join('\n')).toContain('Unknown AMI ami-0b2c3d4e');
    expect(out.join('\n')).not.toContain('must be replaced');
    expect(world.config.ami).toBe(world.cloud.ami);
    expect(TF_SIM.checks.replace!(world, [])).toBe(false);
  });

  it('destroy is blocked and bad values are rejected', () => {
    expect(run(['terraform init', 'terraform destroy']).out.join('')).toContain('Blocked');
    expect(run(['set web_sg.ssh_cidr 999.1.1.1/24']).world.config.sshCidr).toBe('0.0.0.0/0');
  });

  it('a full walkthrough completes every task', () => {
    const lines = [
      'terraform init', 'terraform plan', 'aws ec2 describe-security-groups',
      'set web_sg.ssh_cidr 203.0.113.0/24', 'set bucket.block_public true', 'terraform plan -out tf.plan', 'terraform apply tf.plan',
      'set web.ami ami-0e1f2a3b4c5d6e7f8', 'terraform plan',
    ];
    const { world } = run(lines);
    expect(Object.entries(TF_SIM.checks).filter(([, c]) => c(world, lines)).map(([k]) => k).sort()).toEqual(Object.keys(TF_SIM.checks).sort());
  });
});
