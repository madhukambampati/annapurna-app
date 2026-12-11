import { terraformSnapshot } from './snapshot';
import type { Lab } from '../../data/labs';
import { StatusRows } from '../shared/StatusRows';
import { TerminalLab } from '../shared/TerminalLab';
import { computePlan, OFFICE_CIDR, TF_SIM, type TfWorld } from './terraform';

function Panel(w: TfWorld) {
  const plan = computePlan(w);
  const pending = plan.add + plan.change + plan.destroy;
  return (
    <>
      <p className="deploy-line" data-testid="tf-pending">
        {w.initialized ? (pending ? `${pending} pending change${pending > 1 ? 's' : ''} between main.tf and the cloud` : 'main.tf and the cloud match') : 'Workspace not initialised (run terraform init)'}
      </p>
      <StatusRows
        testId="tf-cloud"
        caption="What exists in the cloud"
        rows={[
          { label: 'Database port 3306 open to the internet', value: w.cloud.manualMysqlRule ? 'open (added by hand in the console)' : 'closed', good: !w.cloud.manualMysqlRule },
          { label: 'SSH (port 22) allowed from', value: w.cloud.sshCidr, good: w.cloud.sshCidr === OFFICE_CIDR },
          { label: 'Assets bucket public access', value: w.cloud.bucketPublic ? 'allowed' : 'blocked', good: !w.cloud.bucketPublic },
          { label: 'Web server', value: `${w.cloud.instanceType}, ${w.cloud.ami}`, good: null },
        ]}
      />
    </>
  );
}

export default function TerraformLab({ lab }: { lab: Lab }) {
  return <TerminalLab snapshot={terraformSnapshot} lab={lab} sim={TF_SIM} panel={Panel} panelTitle="Production web stack (AWS, simulated)" />;
}
