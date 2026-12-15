/** Optional directions for the learner's own computer. Never executed by the site. */
interface InstallStep {
  task: string;
  help: string;
  url: string;
  command?: string;
}

export const containerSystems = ['Windows', 'macOS', 'Linux'] as const;
type System = typeof containerSystems[number];

export const containerIntro = {
  docker: 'Docker runs an application in a container on your computer.',
  kind: 'Docker runs containers. The kind tool uses them to build a small local Kubernetes cluster. The kubectl command sends instructions to that cluster. You need room for several downloads and a few GB of free memory.',
};

export const chooseSystem = 'If you need these tools, choose your system for installation steps. Skip tools you already have. On a phone, a shared device or a computer without installation permission, use the browser exercise above.';

const docker: Record<System, InstallStep> = {
  Windows: {
    task: 'WSL 2 lets Windows run Linux. Check its version below. If missing or older than 2.1.5, follow the WSL setup in the guide and restart if asked. Under Settings → System → About, find System type. Download the matching Docker Desktop installer, run it and select WSL 2. Open Docker Desktop from Start. Use Linux containers and wait for the engine to start.',
    command: 'wsl --version',
    help: 'Docker Desktop for Windows and WSL 2 requirements',
    url: 'https://docs.docker.com/desktop/setup/install/windows-install/',
  },
  macOS: {
    task: 'Choose Apple menu → About This Mac. For an Apple chip, download the Apple silicon edition of Docker Desktop. For an Intel processor, choose Intel. Open Docker.dmg, drag Docker to Applications, then open it there. Wait for the engine to start.',
    help: 'Docker Desktop for Mac',
    url: 'https://docs.docker.com/desktop/setup/install/mac-install/',
  },
  Linux: {
    task: 'Check Settings → About for your distribution and version. Select that distribution in Docker’s installation guide. Follow its repository method to add the official package source, then install the Engine (docker-ce) and command-line tools (docker-ce-cli) with the other packages listed. Check the service status as shown in the guide. If your user lacks access, use the browser exercise instead of changing permissions.',
    help: 'Docker Engine by Linux distribution',
    url: 'https://docs.docker.com/engine/install/',
  },
};

const cluster: Record<System, [InstallStep, InstallStep]> = {
  Windows: [
    {
      task: 'Open a new Command Prompt. WinGet installs programs from a package catalogue. Run this command if you have WinGet. Otherwise follow the Windows release instructions in the kind guide.',
      command: 'winget install --id Kubernetes.kind --exact',
      help: 'Install kind on Windows',
      url: 'https://kind.sigs.k8s.io/docs/user/quick-start/',
    },
    {
      task: 'Docker Desktop may include kubectl. Run kubectl version --client first. Only run this installer if kubectl is missing. Open a fresh Command Prompt after installation.',
      command: 'winget install --id Kubernetes.kubectl --exact',
      help: 'Install kubectl on Windows',
      url: 'https://kubernetes.io/docs/tasks/tools/install-kubectl-windows/',
    },
  ],
  macOS: [
    {
      task: 'If you use Homebrew, the Mac package manager, install kind in Terminal with this command. Otherwise follow the macOS release instructions in the kind guide, matching your Apple or Intel chip.',
      command: 'brew install kind',
      help: 'Install kind on macOS',
      url: 'https://kind.sigs.k8s.io/docs/user/quick-start/',
    },
    {
      task: 'Docker Desktop may include kubectl. Run kubectl version --client first. If missing, use Homebrew or the official Mac download. Open a new Terminal window afterwards.',
      command: 'brew install kubectl',
      help: 'Install kubectl on macOS',
      url: 'https://kubernetes.io/docs/tasks/tools/install-kubectl-macos/',
    },
  ],
  Linux: [
    {
      task: 'Check your processor below. In the kind guide, choose the Linux release binary for amd64 if the result is x86_64 or arm64 if it is aarch64. Follow the steps to name the file kind, make it executable and put it on PATH, the list of folders your terminal searches for commands.',
      command: 'uname -m',
      help: 'Install the Linux release of kind',
      url: 'https://kind.sigs.k8s.io/docs/user/quick-start/',
    },
    {
      task: 'Choose the same processor in the Linux kubectl guide. Download kubectl and its checksum file. Run the guide’s checksum command to verify the download. Only continue after it reports OK. Follow the install instructions for your user and open a new terminal.',
      help: 'Install and verify kubectl on Linux',
      url: 'https://kubernetes.io/docs/tasks/tools/install-kubectl-linux/',
    },
  ],
};

export const desktopTerms = 'Docker Desktop is free for personal learning and education under its terms. If a paid plan or a sign-in is required on your device, use the browser exercise.';

export function installationSteps(system: System, tools: 'docker' | 'kind'): InstallStep[] {
  return tools === 'kind' ? [docker[system], ...cluster[system]] : [docker[system]];
}
