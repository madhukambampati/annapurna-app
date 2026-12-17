/**
 * Terraform lab: a small AWS setup (security group, S3 bucket, EC2 instance)
 * already managed by Terraform. Someone added a database port by hand in the
 * console (drift), SSH is open to the world and the bucket is public. The
 * learner plans and applies fixes. Plans are computed by comparing the
 * configuration with the simulated cloud.
 */
import { fail, flagsOnlyError, has, note, ok, unknownCommand } from '../shared/kit';
import type { LabSim, LabStep } from '../shared/labSim';

export interface Infra {
  sshCidr: string;
  bucketPublic: boolean;
  instanceType: string;
  ami: string;
}

export interface TfWorld {
  initialized: boolean;
  config: Infra;
  /** What exists in the simulated cloud. */
  cloud: Infra & { manualMysqlRule: boolean };
  /** Configuration a saved plan was made from (null when no plan file). */
  savedPlan: Infra | null;
  events: string[];
}

export const OFFICE_CIDR = '203.0.113.0/24';
export const IMAGES = [
  { id: 'ami-0c55b159cbfafe1f0', name: 'ubuntu-22.04-2025-03' },
  { id: 'ami-0e1f2a3b4c5d6e7f8', name: 'ubuntu-24.04-2026-11' },
] as const;
const PATCHED_IMAGE = IMAGES[1].id;
const START: Infra = { sshCidr: '0.0.0.0/0', bucketPublic: true, instanceType: 't3.micro', ami: IMAGES[0].id };

export const initialTf = (): TfWorld => ({ initialized: false, config: { ...START }, cloud: { ...START, manualMysqlRule: true }, savedPlan: null, events: [] });

const same = (a: Infra, b: Infra) => a.sshCidr === b.sshCidr && a.bucketPublic === b.bucketPublic && a.instanceType === b.instanceType && a.ami === b.ami;
export const validCidr = (s: string) => /^(\d{1,3}\.){3}\d{1,3}\/(\d|[12]\d|3[0-2])$/.test(s) && s.split('/')[0]!.split('.').every((n) => Number(n) <= 255);

interface Plan {
  lines: string[];
  add: number;
  change: number;
  destroy: number;
  drift: boolean;
  replace: boolean;
}

export function computePlan(w: TfWorld): Plan {
  const { config: c, cloud } = w;
  const lines: string[] = [];
  let add = 0;
  let change = 0;
  let destroy = 0;
  if (cloud.manualMysqlRule) {
    lines.push('Note: Objects have changed outside of Terraform', '', '  # aws_security_group.web has changed', '  ~ ingress {', '      + rule: tcp 3306 from 0.0.0.0/0  (added in the AWS console, not in main.tf)', '    }', '');
  }
  if (cloud.manualMysqlRule || c.sshCidr !== cloud.sshCidr) {
    change++;
    lines.push('  # aws_security_group.web will be updated in-place', '  ~ resource "aws_security_group" "web" {');
    if (c.sshCidr !== cloud.sshCidr) lines.push(`      ~ ingress tcp 22 cidr_blocks = ["${cloud.sshCidr}"] -> ["${c.sshCidr}"]`);
    if (cloud.manualMysqlRule) lines.push('      - ingress tcp 3306 cidr_blocks = ["0.0.0.0/0"]  (not in the configuration, so it will be removed)');
    lines.push('    }', '');
  }
  if (c.bucketPublic !== cloud.bucketPublic) {
    change++;
    lines.push('  # aws_s3_bucket_public_access_block.assets will be updated in-place', `      ~ block_public_acls       = ${!cloud.bucketPublic} -> ${!c.bucketPublic}`, `      ~ restrict_public_buckets = ${!cloud.bucketPublic} -> ${!c.bucketPublic}`, '');
  }
  const replace = c.ami !== cloud.ami;
  if (replace) {
    add++;
    destroy++;
    lines.push('  # aws_instance.web must be replaced', '-/+ resource "aws_instance" "web" {', `      ~ ami = "${cloud.ami}" -> "${c.ami}" # forces replacement`, ...(c.instanceType !== cloud.instanceType ? [`      ~ instance_type = "${cloud.instanceType}" -> "${c.instanceType}"`] : []), '      ~ id  = "i-0abc123def4567890" -> (known after apply)', '      ~ public_ip = "198.51.100.40" -> (known after apply)', '    }', '');
  } else if (c.instanceType !== cloud.instanceType) {
    change++;
    lines.push('  # aws_instance.web will be updated in-place (the instance stops and starts)', `      ~ instance_type = "${cloud.instanceType}" -> "${c.instanceType}"`, '');
  }
  if (!add && !change && !destroy) lines.push('No changes. Your infrastructure matches the configuration.');
  else lines.push(`Plan: ${add} to add, ${change} to change, ${destroy} to destroy.`);
  return { lines, add, change, destroy, drift: cloud.manualMysqlRule, replace };
}

function apply(w: TfWorld): TfWorld {
  return { ...w, cloud: { ...w.config, manualMysqlRule: false }, savedPlan: null };
}

function mainTf(c: Infra): string[] {
  return [
    'resource "aws_security_group" "web" {',
    '  name = "web-sg"',
    '  ingress { from_port = 443  to_port = 443  protocol = "tcp"  cidr_blocks = ["0.0.0.0/0"] }',
    `  ingress { from_port = 22   to_port = 22   protocol = "tcp"  cidr_blocks = ["${c.sshCidr}"] }   # setting: web_sg.ssh_cidr`,
    '}',
    '',
    'resource "aws_s3_bucket_public_access_block" "assets" {',
    '  bucket                  = aws_s3_bucket.assets.id',
    `  block_public_acls       = ${!c.bucketPublic}   # setting: bucket.block_public (true/false)`,
    `  restrict_public_buckets = ${!c.bucketPublic}`,
    '}',
    '',
    'resource "aws_instance" "web" {',
    `  ami           = "${c.ami}"   # setting: web.ami`,
    `  instance_type = "${c.instanceType}"   # setting: web.instance_type`,
    '  vpc_security_group_ids = [aws_security_group.web.id]',
    '}',
  ];
}

function terraform(w: TfWorld, argv: string[]): LabStep<TfWorld> {
  const sub = argv[1];
  if (sub === 'init' || sub === 'fmt' || sub === 'validate') {
    const error = flagsOnlyError(w, 'terraform ' + sub, argv.slice(2));
    if (error) return error;
  }
  if (sub === 'init') return ok(note({ ...w, initialized: true }, 'init'), ['Initializing the backend... (s3 bucket shop-tfstate, lock table shop-tflock)', 'Initializing provider plugins...', '- Installing hashicorp/aws v5.80.0...', '', 'Terraform has been successfully initialized!']);
  if (sub === 'fmt' || sub === 'validate') return ok(w, sub === 'validate' ? ['Success! The configuration is valid.'] : []);
  if (!w.initialized) return fail(w, ['Error: Backend initialization required, please run "terraform init"']);
  switch (sub) {
    case 'plan': {
      if (argv.length > 2 && !(argv.length === 3 && argv[2] === '-out=tf.plan') &&
          !(argv.length === 4 && argv[2] === '-out' && argv[3] === 'tf.plan')) return fail(w, ['usage: terraform plan [-out tf.plan]']);
      const plan = computePlan(w);
      let world = note(w, 'planned');
      if (plan.replace && w.config.ami === PATCHED_IMAGE) world = note(world, 'saw-replace');
      const out = argv.includes('-out') || argv.some((a) => a.startsWith('-out='));
      if (out) world = { ...world, savedPlan: { ...w.config } };
      return ok(world, [...plan.lines, ...(out ? ['', 'Saved the plan to: tf.plan', 'To perform exactly these actions, run: terraform apply tf.plan'] : ['', 'Note: You didn\'t use the -out option to save this plan.'])]);
    }
    case 'apply': {
      if (argv.length > 3 || (argv[2]?.startsWith('-') && argv[2] !== '-auto-approve')) return fail(w, ['usage: terraform apply [tf.plan | -auto-approve]']);
      const file = argv.slice(2).find((a) => !a.startsWith('-'));
      if (file) {
        if (file !== 'tf.plan' || !w.savedPlan) return fail(w, [`Error: Failed to load "${file}" as a plan file. Run terraform plan -out tf.plan first.`]);
        if (!same(w.savedPlan, w.config)) return fail({ ...w, savedPlan: null }, ['Error: Saved plan is stale', 'The configuration changed after this plan was made. Run terraform plan -out tf.plan again.']);
      } else if (!argv.includes('-auto-approve')) {
        return fail(w, [...computePlan(w).lines, '', 'Do you want to perform these actions? Only \'yes\' will be accepted to approve.', '(This simulated terminal cannot answer prompts. Save a plan with terraform plan -out tf.plan and apply it with terraform apply tf.plan, or use -auto-approve.)']);
      }
      const plan = computePlan(w);
      if (!plan.add && !plan.change && !plan.destroy) return ok(w, ['No changes. Your infrastructure matches the configuration.', 'Apply complete! Resources: 0 added, 0 changed, 0 destroyed.']);
      let world = note(apply(w), 'applied');
      if (plan.replace) world = note(world, 'replaced');
      return ok(world, [plan.replace ? 'aws_instance.web: Destroying... aws_instance.web: Creating...' : 'Modifying...', `Apply complete! Resources: ${plan.add} added, ${plan.change} changed, ${plan.destroy} destroyed.`]);
    }
    case 'destroy':
      return fail(w, ['Blocked in this lab: terraform destroy would delete every resource in this workspace (production). Change the configuration and apply instead.']);
    case 'state': {
      if (argv.length === 3 && argv[2] === 'list') return ok(w, ['aws_instance.web', 'aws_s3_bucket.assets', 'aws_s3_bucket_public_access_block.assets', 'aws_security_group.web']);
      if (argv.length === 4 && argv[2] === 'show') return ok(w, mainTf(w.cloud).filter((l) => /ami|instance_type|cidr|block_public/.test(l)).map((l) => l.replace(/\s+# setting.*$/, '')));
      return fail(w, ['usage: terraform state list | terraform state show <address>']);
    }
    case 'show':
      if (argv.length !== 2) return fail(w, ['usage: terraform show']);
      return ok(w, [`aws_instance.web: ${w.cloud.instanceType}, ${w.cloud.ami}`, `aws_security_group.web: 443 from 0.0.0.0/0, 22 from ${w.cloud.sshCidr}`, `aws_s3_bucket.assets: public access ${w.cloud.bucketPublic ? 'allowed' : 'blocked'}`]);
    default:
      return fail(w, [`terraform ${sub ?? ''}: not simulated. Supported: init, plan [-out tf.plan], apply [tf.plan | -auto-approve], state list, show`]);
  }
}

function set(w: TfWorld, argv: string[]): LabStep<TfWorld> {
  const [key, value] = [argv[1], argv[2]];
  if (argv.length !== 3 || !key || value === undefined) return fail(w, ['usage: set <setting> <value>   settings: web_sg.ssh_cidr, bucket.block_public, web.instance_type, web.ami']);
  const c = { ...w.config };
  switch (key) {
    case 'web_sg.ssh_cidr':
      if (!validCidr(value)) return fail(w, [`Error: "${value}" is not a valid CIDR block, e.g. ${OFFICE_CIDR}`]);
      c.sshCidr = value;
      break;
    case 'bucket.block_public':
      if (value !== 'true' && value !== 'false') return fail(w, ['bucket.block_public must be true or false']);
      c.bucketPublic = value === 'false';
      break;
    case 'web.instance_type':
      if (!/^[a-z]\d[a-z]?\.(nano|micro|small|medium|large|xlarge)$/.test(value)) return fail(w, ['Error: expected an instance type such as t3.small']);
      c.instanceType = value;
      break;
    case 'web.ami':
      if (!IMAGES.some((image) => image.id === value)) return fail(w, [`Error: Unknown AMI ${value}. Run aws ec2 describe-images for the images available in this lab.`]);
      c.ami = value;
      break;
    default:
      return fail(w, [`Unknown setting ${key}. Settings: web_sg.ssh_cidr, bucket.block_public, web.instance_type, web.ami`]);
  }
  return ok({ ...w, config: c }, [`(main.tf updated: ${key} = ${value})`]);
}

function aws(w: TfWorld, argv: string[]): LabStep<TfWorld> {
  const line = argv.join(' ');
  if (line === 'aws ec2 describe-security-groups') {
    return ok(note(w, 'aws-sg'), ['SecurityGroup web-sg (sg-0f1e2d3c4b5a69788)', '  Inbound  tcp 443   from 0.0.0.0/0', `  Inbound  tcp 22    from ${w.cloud.sshCidr}`, ...(w.cloud.manualMysqlRule ? ['  Inbound  tcp 3306  from 0.0.0.0/0     (description: "temp debug - remove later")'] : [])]);
  }
  if (line === 'aws s3api get-public-access-block --bucket shop-assets') return ok(w, [`BlockPublicAcls: ${!w.cloud.bucketPublic}`, `RestrictPublicBuckets: ${!w.cloud.bucketPublic}`]);
  if (line === 'aws ec2 describe-images') {
    return ok(w, IMAGES.map((image) => {
      const labels = [image.id === w.cloud.ami ? 'current' : '', image.id === PATCHED_IMAGE ? 'latest patched image' : ''].filter(Boolean);
      return `${image.id}  ${image.name}${labels.length ? `  (${labels.join(', ')})` : ''}`;
    }));
  }
  return fail(w, ['Supported: aws ec2 describe-security-groups, aws s3api get-public-access-block --bucket shop-assets, aws ec2 describe-images']);
}

const HELP = [
  'Supported commands (simulated):',
  '  terraform init | plan [-out tf.plan] | apply [tf.plan | -auto-approve] | state list | show',
  '  cat main.tf                       the configuration',
  '  set <setting> <value>             edit main.tf: web_sg.ssh_cidr, bucket.block_public, web.instance_type, web.ami',
  '  aws ec2 describe-security-groups  what really exists in the cloud',
  '  aws s3api get-public-access-block --bucket shop-assets',
  '  aws ec2 describe-images           available machine images',
];

export function runTf(w: TfWorld, argv: string[]): LabStep<TfWorld> {
  const cmd = argv[0];
  switch (cmd) {
    case undefined:
      return ok(w, []);
    case 'help':
      return ok(w, HELP);
    case 'terraform':
    case 'tf':
      return terraform(w, argv);
    case 'cat':
      if (argv.length !== 2 || argv[1] !== 'main.tf') return fail(w, ['cat: this lab has main.tf']);
      return ok(note(w, 'cat'), mainTf(w.config));
    case 'set':
      return set(w, argv);
    case 'aws':
      return aws(w, argv);
    default:
      return fail(w, unknownCommand(cmd));
  }
}

export const TF_SIM: LabSim<TfWorld> = {
  initial: initialTf,
  run: runTf,
  prompt: () => 'ops@laptop:~/infra$',
  suggestions: (w) => (w.initialized ? ['terraform plan', 'cat main.tf', 'aws ec2 describe-security-groups', 'terraform plan -out tf.plan'] : ['terraform init', 'cat main.tf']),
  terminalLabel: 'Simulated Terraform terminal',
  banner: ['Workspace ~/infra manages the shop\'s production web server on AWS (simulated). Type help for the commands.'],
  simplifications: [
    'The workspace has four resources and the cloud is a model: plans compare main.tf with it directly. Real plans also refresh state from the provider APIs.',
    'set edits main.tf for you. In real work you edit the file, run terraform fmt and validate, and get the change reviewed.',
    'AMI ids are synthetic and checked against the lab inventory. Real images also depend on region and account access.',
    'Applying is instant and never fails. Real applies can fail halfway, and replacing an instance changes its IP address.',
    'State locking and remote state exist in the banner only; nobody else runs Terraform at the same time here.',
  ],
  checks: {
    init: (w) => has(w, 'init') && has(w, 'planned'),
    drift: (w) => !w.cloud.manualMysqlRule,
    ssh: (w) => w.cloud.sshCidr === OFFICE_CIDR,
    bucket: (w) => !w.cloud.bucketPublic,
    replace: (w) => has(w, 'saw-replace'),
  },
};
