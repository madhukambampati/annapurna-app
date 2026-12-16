import type { CommandPlan, Goal } from '../commands/plan';
import { DOCKER_SIM, type DockerWorld } from './docker';

// Content review 2026-12-16. Docker references
// https://docs.docker.com/engine/containers/run/
// https://docs.docker.com/engine/network/port-publishing/
type Step = Goal<DockerWorld>;
const image = 'shop-web:1.0';
const named = (world: DockerWorld, name: string) => world.containers.find(c => c.name === name);

const inventory: Step = {
  goal: 'List the images available on this laptop.',
  example: 'docker images',
  why: 'An image is the package Docker uses to create a container. Find the shop package and its version, called a tag.',
  effect: 'The shop-web row has tag 1.0. The package is ready to use, but the shop is not running yet.',
  check: ({ after, argv, lines }) => {
    if (after.containers.some(c => c.image === image && c.status === 'running')) return 'You already have a shop running. Undo its launch so you can inspect the image first.';
    if (argv[1] === 'ps') return 'This lists containers. An image can be available even when no container is running.';
    const command = argv.join(' ');
    return (/^docker (?:images|image ls)(?: -a| --all)?$/.test(command) && lines.some(line => /^shop-web\s+1\.0\s/.test(line)))
      || 'Look for a list of images with a repository name and a tag.';
  },
};

function publish(name: string, port: number): Step {
  return {
    goal: `Run ${image} in the background as ${name}. Connect laptop port ${port} to container port 80.`,
    example: `docker run -d --name ${name} -p ${port}:80 ${image}`,
    why: 'The shop listens on port 80. The -p option puts the laptop port first. Use --name to label the container and -d to keep your terminal free.',
    effect: `Docker printed the new container’s ID. Requests to laptop port ${port} can now reach the shop on port 80.`,
    check: ({ before, after, argv }) => {
      const created = after.containers.find(c => !before.containers.some(other => other.id === c.id));
      if (!created) return 'You need a new container. Inspecting an image or starting an existing container does not create one.';
      if (created.status !== 'running') return 'That container exited. Undo and choose the image that serves the shop page.';
      if (created.image !== image) return `That container uses ${created.image}. Undo and choose the shop web image.`;
      if (created.name !== name) return `You created “${created.name}”. Undo and give the container the required name, ${name}.`;
      if (!created.port) return 'The shop is running without a published port. Undo and connect the laptop to the shop.';
      if (created.port.container !== 80) return `Traffic goes to port ${created.port.container} inside the container. The shop listens on 80. Undo and check the order of the ports.`;
      if (created.port.host !== port) return `That opens laptop port ${created.port.host}. Undo and use ${port} on the laptop side.`;
      if (argv.at(-1) !== image || argv.includes('--rm')) return 'Use the image last and keep the container after it stops so you can start it again. Undo and retry.';
      return argv.some(a => a === '-d' || a === '--detach')
        || 'In a real terminal this would keep the shop in the foreground. Undo and choose background mode.';
    },
  };
}

function request(name: string, port: number): Step {
  return {
    goal: `Fetch the shop homepage through laptop port ${port}.`,
    example: `curl localhost:${port}`,
    why: 'curl asks for a page and prints the response. localhost means this laptop. Use the port on the laptop side.',
    effect: '“Welcome to the shop” came back through the published port. That verifies the whole trip.',
    check: ({ after, argv, lines }) => {
      const web = named(after, name);
      if (web?.status !== 'running' || web.image !== image || web.port?.host !== port || web.port.container !== 80) {
        return `Check that ${name} is running with the original port mapping.`;
      }
      if (argv[0] !== 'curl') return 'A running container can still be unreachable. Request the page from the laptop to verify the connection.';
      const targets = argv.slice(1).filter(a => !/^(-[sfSL]+|--silent|--fail|--show-error|--location)$/.test(a));
      if (targets.length !== 1) return 'For this check, request one homepage without extra options.';
      const url = targets[0]!;
      const match = /^(?:http:\/\/)?(?:localhost|127\.0\.0\.1):(\d+)\/?$/.exec(url);
      return (Number(match?.[1]) === port && lines.some(line => line.includes('Welcome to the shop')))
        || `Check the address. The homepage should come from this laptop on port ${port}.`;
    },
  };
}

function power(name: string, port: number, start: boolean): Step {
  const action = start ? 'start' : 'stop';
  return {
    goal: start ? `Bring the same ${name} container back online.` : `Stop ${name} without removing it.`,
    example: `docker ${action} ${name}`,
    why: start
      ? 'Start the existing container by name. Its port settings are still there.'
      : 'Stopping ends the running program. The container and its settings stay on the laptop.',
    effect: start
      ? `The shop is running again with the same container ID and laptop port ${port}.`
      : `The shop has stopped serving on port ${port}. Its container still exists.`,
    check: ({ before, after, argv }) => {
      const prev = named(before, name);
      const next = named(after, name);
      if (!next || next.id !== prev?.id) return 'The original container must still exist. Undo the change to restore it.';
      if (next.image !== image || next.port?.host !== port || next.port.container !== 80) return 'Restore the container with its original image and port mapping.';
      if (next.status === prev.status) return `The ${name} container is still ${next.status === 'running' ? 'running' : 'stopped'}. Check the container name and action.`;
      return (next.status === (start ? 'running' : 'exited') && argv.length === 3)
        || 'Undo and change the state of just this container using its name.';
    },
  };
}

export const plan: CommandPlan<DockerWorld> = {
  sim: DOCKER_SIM,
  concept: 'A port is a numbered entry point for a service. Publishing a port lets Docker forward requests from the laptop to a program inside a container.',
  guided: {
    title: 'Open a shop on your laptop',
    brief: 'Launch a test shop, fetch the page and see which settings survive a stop and start.',
    steps: [inventory, publish('web', 8080), request('web', 8080), power('web', 8080, false), power('web', 8080, true)],
    takeaway: 'The port mapping belongs to the container. Stopping it interrupts traffic but keeps the mapping. With real Docker, publishing this way can also make the service reachable from other machines.',
  },
  challenge: {
    title: 'Prepare a second shop demo',
    brief: 'The review team needs a fresh preview on a different port. Prove that customers can reach it after a maintenance stop.',
    steps: [publish('preview', 9090), power('preview', 9090, false), power('preview', 9090, true), request('preview', 9090)],
    takeaway: 'You changed the laptop port while the app kept listening on port 80. Fetching the page after maintenance confirmed the route worked again.',
  },
};
