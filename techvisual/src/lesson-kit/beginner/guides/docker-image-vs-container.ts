import { createLifecycle, crash, run, start, writeFile } from '../../../lessons/docker-image-vs-container/sim';
import { check, part } from '../guideParts';
import type { Activity } from '../types';

const guide: Activity = {
  heading: 'Pack an app and start copies',
  layout: 'package',
  see: 'A cookie recipe stays on the counter while you bake several trays. An image packages the app files like a kit of ingredients. A layer records what files changed in one step. Each container starts from the same kit.',
  predict: check('If you start two containers from one image, how many image recipes do you need?', ['Two', 'One', 'None'], 1, 'One image can be reused by several containers. Each container has its own running state.', ["Count the reusable recipe separately from the two running copies.", "", "Each running copy still needs a starting image."]),
  interact: 'Pack the base, tools and app files into the image, then start a container from it.',
  understand: 'An image is the reusable package. A container is a running copy with its own writable layer. Stopping the copy does not rewrite the image.',
  practise: 'Switch to two copies and start them. Check that both use the same three image layers.',
  break: 'Stop the main process in the first copy. Look at the second copy and the image.',
  fix: 'Restart the stopped copy. Check its local file count and confirm both copies are running.',
  validate: check('A container writes a file and then stops. Which statement is correct here?', ['The image now contains the file', 'The other container automatically gets the file', 'The stopped container still has its file when restarted'], 2, 'A stopped container still has its own writable layer. Removing the container would remove that layer.', ["Writing in the container changes its own writable layer.", "The other container has its own writable layer.", ""]),
  terms: [['Image', 'A saved package of app files and what the app needs.'], ['Container', 'An isolated running copy made from an image.'], ['Layer', 'A record of files added, changed or removed in one step.']],
  choices: ['Start one copy', 'Start two copies'], run: 'Pack or run the next step', faultLabel: 'Stop the first copy', fixLabel: 'Restart the stopped copy', positions: 4,
  frame: ({ input, position, fault, fixed }) => {
    const layers = ['Base image', 'App dependencies', 'App files'].slice(0, Math.min(3, position));
    let state = createLifecycle();
    const first = state.containers[0]!.id;
    state = writeFile(state, first);
    if (input) state = run(state);
    if (fault || fixed) state = crash(state, first);
    if (fixed) state = start(state, first);
    const copies = position >= 3 ? state.containers : [];
    const running = copies.filter((c) => c.status === 'running').length;
    return {
      parts: [
        part('recipe', 'file', 'App recipe', 'Files to pack', undefined, ['Base', 'Dependencies', 'App']),
        part('image', 'package', 'Image', layers.length === 3 ? 'Ready to reuse' : 'Packing layers', undefined, layers),
        ...copies.map((c) => part(c.id, 'package', `Container ${c.id}`, c.status === 'running' ? 'Running' : 'Stopped', c.status === 'running' ? 'good' : 'bad', [`${c.files} new local file(s)`])),
      ],
      caption: fault ? 'The first container stops. The saved image still exists.' : fixed ? 'The same container starts again with its own file.' : position >= 3 ? 'Both the image and its starting files stay the same. Different settings, data or network access can change how the app runs.' : 'Each step adds part of the reusable image.',
      recovered: running === 2 && copies.find(c => c.id === first)?.files === 1,
      result: position >= 3 ? `${running} running ${running === 1 ? 'copy' : 'copies'}` : `${layers.length} of 3 layers packed`,
    };
  },
};

export default guide;
