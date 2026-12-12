import type { InterviewSet } from './interviews';
import { findLab, labPath } from './labs';

type Drill = [question: string, right: string, distractors: [string, string], why: string, points: [string, string, string]];
type SetInfo = { lab: string; intro: string; drills: Drill[]; story: string; example: string };

const material: Record<string, SetInfo> = {
  'etl-testing': {
    lab: 'etl-reconciliation', intro: 'Explain your evidence to an analyst who wants to publish a daily sales report.',
    drills: [
      ['Which check catches A,A replacing A,B?', 'Compare key frequencies', ['Count all target rows', 'Check the amount type'], 'Both batches have two rows. Comparing keys and their frequencies reveals a missing B and a duplicate A.', ['Defines row grain', 'Identifies B as missing', 'Flags duplicate A']],
      ['How should 250 cents appear in the dollar column?', '$2.50', ['$25.00', '$250.00'], 'Divide the integer number of cents by 100. Use exact decimal arithmetic for currency and define rounding for other transformations.', ['States the units', 'Shows the divisor', 'Checks precision']],
      ['A retry doubles revenue. Which write rule fits one row per order?', 'Merge by order ID', ['Append every retry', 'Keep distinct amounts'], 'Merge on a stable order key. Two different customers can spend the same amount, so amounts cannot identify orders.', ['Identifies the retry', 'Chooses a stable key', 'Tests a repeated run']],
      ['A record is missing its mandatory order ID. What protects the published batch?', 'Stop before the write', ['Fill the key with zero', 'Check after publication'], 'Reject or isolate invalid records before publication and keep the previous good report available until reconciliation passes.', ['Explains the constraint', 'Protects prior data', 'Specifies retesting']],
      ['Two orders exchange amounts but the grand total matches. What detects it?', 'Check amounts per ID', ['Sum all order amounts', 'Count unique order IDs'], 'Join source and target by order ID. Validate each converted amount and separately check for missing keys and duplicates.', ['Matches by ID', 'Compares converted values', 'Checks completeness']],
    ],
    story: 'How would you explain delaying a report when the totals look right?',
    example: 'In the simulated load I needed to verify two receipts. I compared IDs and showed that B was missing. After repairing the mapping I checked both rows and the replay before recommending publication.',
  },
  aws: {
    lab: 'aws-s3-access', intro: 'Explain why the report viewer can read a report without broad bucket access.',
    drills: [
      ['How can EC2 obtain temporary credentials for this app?', 'Use an instance role', ['Use a public bucket', 'Save a key in the image'], 'Attach an IAM role through an instance profile. The app uses temporary credentials without distributing a long-lived access key.', ['Names the role', 'Connects the profile', 'Explains credential lifetime']],
      ['Which S3 action reads the known key reports/today.csv?', 's3:GetObject', ['s3:ListBucket', 's3:PutObject'], 'GetObject retrieves the object bytes. Listing the bucket only enumerates keys and cannot authorise the read.', ['Identifies the action', 'Distinguishes listing', 'Names the key']],
      ['Which object resource limits reads to the reports prefix?', 'arn:aws:s3:::shop/reports/*', ['arn:aws:s3:::shop/*', 'arn:aws:s3:::shop'], 'The object ARN contains the bucket name followed by the key pattern. A wildcard after reports/ excludes the private/ prefix.', ['Names the bucket', 'Explains the prefix', 'Tests a sibling key']],
      ['The role allows only GetObject on reports/*. What happens to a report upload?', 'Denied by default', ['Allowed for that prefix', 'Allowed after listing'], 'A write requires PutObject. In this example no other grant exists. Verify the allowed read alongside this denied write.', ['Distinguishes read and write', 'States the assumption', 'Tests both actions']],
      ['Both reports and private payroll can be read. What should you narrow first?', 'The IAM object pattern', ['The instance disk size', 'The number of zones'], 'A bucket-wide object pattern can include both prefixes. Check the effective role and resource grants and retest both keys.', ['Finds excessive scope', 'Reviews other grants', 'Repeats negative test']],
    ],
    story: 'How would you respond when asked to grant all S3 actions to fix a failed read?',
    example: 'In the report simulation I had to unblock one read. I compared the action and object pattern, scoped GetObject to reports and demonstrated the successful read and denied upload to the requester.',
  },
  azure: {
    lab: 'azure-blob-access', intro: 'Explain how an app can read one container and leave another private.',
    drills: [
      ['What lets App Service request a token without an embedded password?', 'Managed identity', ['A container name', 'A larger app plan'], 'A managed identity is a principal for the application. It can obtain an Entra token. Assign the required permissions separately.', ['Identifies the app', 'Mentions token acquisition', 'Separates authorisation']],
      ['Why can generic Reader see settings but fail to read a private blob with Entra?', 'Missing data permission', ['Missing storage capacity', 'Incorrect service tier'], 'The management Reader role can inspect resources but lacks the blob data action. Check the identity and data role.', ['Describes management plane', 'Names data action', 'Verifies principal']],
      ['Which assignment grants the requested read without upload?', 'Storage Blob Data Reader', ['Storage Blob Data Contributor', 'Resource group Reader'], 'The data reader role covers blob reads. Contributor adds unnecessary changes. Restrict the assignment to the required container.', ['Allows data reads', 'Excludes upload', 'Specifies scope']],
      ['Which assignment scope limits the app to reports?', 'The reports container', ['The storage account', 'The whole subscription'], 'A container assignment can exclude a sibling container. Wider assignments inherited by the app can still allow access.', ['Selects container', 'Checks inheritance', 'Tests payroll denial']],
      ['Which pair of results demonstrates a working read-only setup within reports?', 'Read succeeds, upload fails', ['Read fails, upload fails', 'Both operations succeed'], 'A failed upload alone might mean the service is unreachable. A successful read shows the permitted operation works as well.', ['Checks positive path', 'Checks negative path', 'Rules out total failure']],
    ],
    story: 'How would you explain a permission change to a team concerned about payroll privacy?',
    example: 'In the simulation I needed to allow report reads only. I moved the data role from account to container scope. I showed that reports still loaded and that payroll and uploads were denied.',
  },
};

export const specialistInterviews: InterviewSet[] = Object.entries(material).map(([pathId, set]) => ({
  pathId, intro: set.intro,
  questions: [
    ...set.drills.map(([question, right, , why, rubric], index): InterviewSet['questions'][number] => ({
      id: 'case-' + index, kind: index < 2 ? 'concept' : 'scenario', level: index < 2 ? 'beginner' : 'intermediate',
      question, intent: set.intro, answer: [right + '. ' + why], rubric, redFlags: ['Gives no evidence for the decision'],
      followUps: ['Which input would change your conclusion?'], practice: [`lab:${set.lab}`],
    })),
    { id: 'explain', kind: 'behavioural', level: 'intermediate', question: set.story, intent: 'Explain a trade-off to a colleague using evidence.',
      answer: [set.example], rubric: ['Gives context and task', 'Describes individual actions', 'Reports the observed result'],
      redFlags: ['Claims simulated work as employment'], followUps: ['What would you verify next?'], practice: [`lab:${set.lab}`] },
  ],
}));

export function specialistQuestions() {
  return Object.entries(material).flatMap(([id, set]) => {
    const lab = findLab(set.lab)!;
    return set.drills.map(([prompt, right, others, explanation], index) => ({
      id: 'lab-' + id + '-' + index, prompt, options: [right, ...others], explanation, correct: [0], topic: lab.topic,
      source: { title: lab.title, url: labPath(lab.id), labId: lab.id },
    }));
  });
}
