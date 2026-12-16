import { pipeline } from '../../../lessons/ci-pipelines/sim';
import { check, part } from '../guideParts';
import type { Activity } from '../types';

const guide: Activity = {
  heading: 'Send a change through the release line',
  layout: 'pipeline',
  see: 'Think of a parcel that passes inspection before shipping. A code change goes through checks, then becomes a package that can be released.',
  predict: check('A test catches a broken price calculation. What should happen to the shipment?', ['Release it, then run the test again', 'Stop it before release', 'Delete yesterday’s version'], 1, 'A failed check should block the new package before customers receive it.', ["Releasing first would expose customers to the broken calculation.", "", "The test failed on the new package. The previous release is separate."]),
  interact: 'Follow a code update from commit through tests, build and release.',
  understand: 'Continuous integration checks new changes automatically. A build turns code into an artifact. A release gate permits shipment only when required checks pass.',
  practise: 'Compare running checks one after another with running independent checks together. Compare the estimated time.',
  break: 'Inject a failing price test. Observe which stations the change can no longer reach.',
  fix: 'Apply the correction and rerun. The fix counts after the full release line passes again.',
  validate: check('When should an artifact become eligible to release?', ['When the required checks pass', 'As soon as any test starts', 'When a developer renames the file'], 0, 'A release gate checks the required results before allowing the new version to go out.', ["", "A check can start and still fail. Look for its final result.", "A new name says nothing about how the package behaved under test."]),
  terms: [['Commit', 'A saved change to the code.'], ['Artifact', 'The file or package produced by a build.'], ['Release gate', 'A rule that checks whether a change is safe to advance.']],
  choices: ['Run checks in sequence', 'Run independent checks together'], run: 'Advance the release line', faultLabel: 'Make the price test fail', fixLabel: 'Correct the price and rerun', positions: 5,
  frame: ({ input, position, fault }) => {
    const elapsed = pipeline({ cache: false, parallel: Boolean(input), e2eOnPr: true, failFast: true }).total;
    const stations = ['Commit', 'Automated checks', 'Build package', 'Integration test', 'Release'];
    const blocked = fault && position >= 1;
    const cursor = blocked ? 1 : Math.min(4, position);
    return {
      parts: stations.map((label, i) => part(`station-${i}`, i === 2 ? 'package' : i === 0 ? 'file' : 'gate', label, blocked && i === 1 ? 'Price test failed' : blocked && i > 1 ? 'Blocked' : i <= position ? 'Passed' : 'Waiting', blocked && i === 1 ? 'bad' : i === cursor ? 'active' : undefined)),
      packet: { at: cursor, label: cursor >= 2 ? 'Versioned app package' : 'Code change' },
      caption: blocked ? 'The failed test stops the change. No package is released.' : position >= 4 ? 'Required tests passed and the package can ship.' : 'The change advances after this stage completes.',
      recovered: !blocked && cursor === stations.length - 1,
      result: blocked ? 'Release blocked' : `${position >= 4 ? 'Release allowed' : 'Checks in progress'} · ${elapsed} min estimated test pipeline`,
    };
  },
};

export default guide;
