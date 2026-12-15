import type { Recipe } from './recipe';

function git(title: string, task: string[], expected: string): Recipe {
  return {
    title, expected, source: 'https://git-scm.com/downloads',
    steps: [
      'Install Git 2.28 or newer. Use an empty practice folder outside any existing repository. On Windows use Git Bash. Run each line separately.\ngit --version',
      'Start a local repository on main. These fictional details apply only to this practice repository.\ngit init -b main\ngit config --local user.name "Practice User"\ngit config --local user.email learner@example.invalid',
      'Make your first snapshot. The greater-than sign writes a practice file. Work only in your new folder.\necho draft > note.txt\ngit add note.txt\ngit commit -m "Start note"',
      ...task,
    ],
    recovery: 'If a branch already exists, you may be repeating an exercise. Check git status. Keep your files and start again in a different empty folder. No online account or remote repository is needed.',
  };
}

const change = 'Create a branch for one small change. The two greater-than signs add a new line.\ngit switch -c review\necho ready >> note.txt\ngit add note.txt\ngit commit -m "Mark ready"';

const checkDocker = [
  'A Docker context selects the machine that runs containers. Find the row marked * and check its endpoint. Continue only on your own local engine, typically unix:// on Linux or macOS or npipe:// on Windows. Stop if you see a remote address or are unsure.\ndocker context ls',
  'Check for both Client and Server sections. The client takes your commands. The server runs them. Its OS/Arch should start with linux. If you see only Client, start your local engine before continuing.\ndocker version',
];

function docker(title: string, code: string, task: string[], expected: string): Recipe {
  return {
    title, code, expected, install: 'docker', source: 'https://docs.docker.com/engine/install/',
    steps: [
      ...checkDocker,
      'Open a new folder with no personal files. Save the sample below as Dockerfile with no extension. Run the command from that folder, including the final dot. Building downloads the base image on first use.\ndocker build -t tv-demo:practice .',
      ...task,
    ],
    recovery: 'If Docker cannot connect, check the local engine is running. If the build cannot find Dockerfile, open the terminal in the folder where you saved it. No image push or paid registry is required.',
  };
}

const base = 'FROM busybox:1.37\nCMD ["echo", "ready"]';
const run = 'Start a disposable copy and remove that copy on exit.\ndocker run --rm tv-demo:practice';

const ctl = 'kubectl --kubeconfig=tv-kind.yaml';
function cluster(title: string, steps: string[], expected: string): Recipe {
  return {
    title, expected, install: 'kind', source: 'https://kind.sigs.k8s.io/docs/user/quick-start/',
    steps: [
      ...checkDocker,
      'Look for two version numbers, one for kind and one for the kubectl client. No cluster connection is needed for this check. If a command is missing, check the installation steps for your system and open a new terminal.\nkind version\nkubectl version --client',
      'Open an empty folder. Check which local practice clusters exist. No clusters is fine. If tvpractice is already listed, stop and leave that cluster alone.\nkind get clusters',
      'Create a local cluster named tvpractice. This downloads a node image and saves the connection details in tv-kind.yaml. Keep this file private. Stop if creation fails.\nkind create cluster --name tvpractice --kubeconfig tv-kind.yaml',
      'Check the only node belongs to tvpractice. Use this same file for every command.\n' + ctl + ' get nodes',
      'Run a small web server inside the practice cluster only. Wait for a successful rollout.\n' + ctl + ' create deployment web --image=nginx:alpine\n' + ctl + ' rollout status deployment/web --timeout=120s',
      ...steps.map(s => s.replaceAll('$k', ctl)),
      'After observing the result, remove only the temporary cluster you just created. Keep the name and connection file specific to this exercise.\nkind delete cluster --name tvpractice --kubeconfig tv-kind.yaml',
    ],
    recovery: 'If a pod stays pending, check the local engine has enough memory. If an image download fails, use the browser exercise. Never omit --kubeconfig or point this exercise at a work cluster.',
  };
}

function terraform(title: string, task: string, expected: string): Recipe {
  return {
    title, expected, source: 'https://developer.hashicorp.com/terraform/install',
    steps: [
      'Install the Terraform CLI version 1.4 or later. Work in a new empty folder. This exercise uses only the built-in terraform_data resource, with no cloud provider or remote backend.\nterraform version',
      'Save the sample below as main.tf. Initialise this folder and check the configuration.\nterraform init\nterraform validate',
      'Preview the change. The plan does not create anything.\nterraform plan',
      task,
    ],
    code: 'variable "environment" {\n  default = "demo"\n}\nresource "terraform_data" "network" {\n  input = var.environment\n}\noutput "name" {\n  value = terraform_data.network.input\n}',
    recovery: 'If you see a cloud provider, credentials prompt or a real network name, stop and check the folder. This example needs only main.tf and a local Terraform installation.',
  };
}

export const toolGuides: Record<string, Recipe> = {
  'git-commits-history': git('Compare your working file with a saved commit', [
    'Append a line and inspect the difference before saving it to history.\necho ready >> note.txt\ngit diff',
    'Stage only this file, save a new snapshot and inspect both entries.\ngit add note.txt\ngit commit -m "Mark ready"\ngit log --oneline -2',
  ], 'The difference includes +ready. The newer “Mark ready” entry appears above “Start note”.'),
  'git-branches-merging': git('Move main to a reviewed change', [
    change,
    'Return to main and allow a merge only if the branch can move forward without combining two histories.\ngit switch main\ngit merge --ff-only review\ngit log -1 --oneline',
  ], 'The merge is a fast-forward. The latest commit on main is “Mark ready”.'),
  'git-merge-conflicts': git('Resolve one conflicting line', [
    'Replace the draft differently on each branch.\ngit switch -c review\necho reviewed > note.txt\ngit commit -am "Review note"\ngit switch main\necho approved > note.txt\ngit commit -am "Approve note"',
    'Combine the histories. Stop when Git reports a conflict. Open note.txt and inspect both choices.\ngit merge review',
    'Replace all the file contents, including conflict markers, with one line reading reviewed and approved. Save it, then finish the merge.\ngit add note.txt\ngit commit -m "Keep both decisions"\ngit status',
  ], 'Git first reports a conflict in note.txt. After the merge commit the working tree is clean.'),
  'git-rebase-cherry-pick-revert': git('Copy a change and undo it with a new commit', [
    change,
    'Return to main and apply just the review commit. Read the new history before continuing.\ngit switch main\ngit cherry-pick review\ngit log --oneline -2',
    'Undo that change without erasing the earlier entry.\ngit revert --no-edit HEAD\ngit log --oneline -3',
  ], 'The latest entry is a revert. “Mark ready” remains visible below it and the file again contains just draft.'),
  'git-pull-requests': git('Practise a review and a squash merge with local Git', [
    'On a new branch, propose a change with a typo. The shared copy on main still says draft.\ngit switch -c review\necho redy > note.txt\ngit add note.txt\ngit commit -m "Change note status"\ngit diff main...review',
    'Run this check in Git Bash or a macOS or Linux terminal. It compares the file with the required word. Expect FAIL because redy is missing a letter.\nif test "$(cat note.txt)" = ready; then echo PASS; else echo FAIL; fi',
    'Fix the word on the same branch and save another snapshot. Repeat the check and look for PASS.\necho ready > note.txt\ngit add note.txt\ngit commit -m "Correct the spelling"\nif test "$(cat note.txt)" = ready; then echo PASS; else echo FAIL; fi',
    'Review the proposed changes. You should see +ready and two commits. Explain the change, its purpose and the check you ran. The browser simulation handles the separate reviewer decision.\ngit diff main...review\ngit log --oneline main..review',
    'Only after PASS, return to main and combine the proposed changes. A squash prepares the result for you to commit.\ngit switch main\ngit merge --squash review\ngit commit -m "Mark the note ready"\ngit log -2 --oneline\ncat note.txt',
  ], 'The latest commit on main is “Mark the note ready”, directly above “Start note”. The file says ready. This is local practice. Git alone does not run hosted CI, enforce the check or collect a teammate’s approval.'),

  'docker-image-vs-container': docker('Start two containers from one image', base, [
    run,
    'Reuse the same image but supply a different command for this run.\ndocker run --rm tv-demo:practice echo second',
  ], 'The first container prints ready and the second prints second. Each exits. The image remains available.'),
  'dockerfile-layers': docker('Observe the build cache', 'FROM busybox:1.37\nRUN echo prepared > /message\nCMD ["cat", "/message"]', [
    'Build the same file again and look for the cached RUN instruction.\ndocker build --progress=plain -t tv-demo:practice .',
    run,
  ], 'With BuildKit and an unchanged base, the second build shows a cached step. The container prints prepared.'),
  'docker-volumes-networking': docker('Read data from a second container', base, [
    'Create a fresh volume. Copy the generated name from the output.\ndocker volume create',
    'Replace VOLUME_NAME in both commands with that name. Write from one container and read from a new one.\ndocker run --rm -v VOLUME_NAME:/data tv-demo:practice sh -c "echo saved > /data/note"\ndocker run --rm -v VOLUME_NAME:/data:ro tv-demo:practice cat /data/note',
    'Remove just this temporary volume after checking its name.\ndocker volume rm VOLUME_NAME',
  ], 'The second container reads saved even though the first container was removed.'),
  'multi-stage-builds': docker('Copy only the final result', 'FROM busybox:1.37 AS build\nRUN echo result > /out && echo temporary > /scratch\nFROM busybox:1.37\nCOPY --from=build /out /out\nUSER 10001\nCMD ["cat", "/out"]', [
    run,
    'Verify the temporary file never reached the final stage.\ndocker run --rm tv-demo:practice sh -c "test ! -e /scratch && echo clean"',
  ], 'The image prints result. The second run prints clean because only /out was copied.'),
  'container-security': docker('Check the identity inside a test container', 'FROM busybox:1.37\nUSER 10001\nCMD ["id", "-u"]', [
    'Run with a read-only filesystem and no extra capabilities.\ndocker run --rm --read-only --cap-drop ALL tv-demo:practice',
  ], 'The process prints 10001. The image specifies a non-root user. This identity check alone cannot establish that an image is secure.'),

  'pods-deployments': cluster('Watch an extra pod appear', [
    'Request two copies. Wait until the controller makes both available.\n$k scale deployment/web --replicas=2\n$k rollout status deployment/web --timeout=120s\n$k get pods',
  ], 'The two pod names differ and each should have one ready container.'),
  'kubernetes-node-failure': cluster('Compare scheduling with and without a node', [
    'Mark the only practice node unavailable for new pods. Existing pods keep running.\n$k cordon tvpractice-control-plane\n$k scale deployment/web --replicas=2\n$k get pods',
    'Allow scheduling again and wait for the second pod.\n$k uncordon tvpractice-control-plane\n$k rollout status deployment/web --timeout=120s\n$k get pods',
  ], 'One pod waits while scheduling is disabled. Both become ready after the node is available. Cordoning models a scheduling constraint only, unlike a physical failure.'),
  'probes-requests-limits': cluster('Inspect the memory budget for one pod', [
    'Request 16 MiB and cap the container at 128 MiB. Inspect the new template.\n$k set resources deployment/web --requests=memory=16Mi --limits=memory=128Mi\n$k describe deployment web',
  ], 'The container template shows a request of 16Mi and a limit of 128Mi.'),
  'rolling-updates': cluster('Roll a test deployment back', [
    'Trigger a new revision and inspect its history after the rollout.\n$k rollout restart deployment/web\n$k rollout status deployment/web --timeout=120s\n$k rollout history deployment/web',
    'Return to the previous template and inspect the revision list again.\n$k rollout undo deployment/web\n$k rollout status deployment/web --timeout=120s\n$k rollout history deployment/web',
  ], 'Restart produces a new revision. Undo restores the earlier template as another revision.'),
  'horizontal-pod-autoscaler': cluster('Check what an autoscaler needs', [
    'Set a CPU request so the autoscaler has a baseline, then define a target.\n$k set resources deployment/web --requests=cpu=100m\n$k autoscale deployment web --min=1 --max=3 --cpu=60%\n$k get hpa',
  ], 'The range is one to three replicas. On a fresh kind cluster the measured CPU may read unknown because there is no metrics server. Use the browser activity to observe measured scaling.'),
  'rbac-network-policies': cluster('Check a fresh service account’s permissions', [
    'Create an identity with no additional roles. Ask the API whether it can edit the web deployment.\n$k create serviceaccount reader\n$k auth can-i update deployments --as=system:serviceaccount:default:reader',
  ], 'The answer is no on a fresh practice cluster. The service account was not given write access.'),

  'terraform-plan-apply': terraform('Preview one local resource', 'If the plan lists only terraform_data.network, you may run terraform apply and type yes. Inspect the local state.\nterraform state list', 'The plan predicts one addition. After applying, the local state lists terraform_data.network.'),
  'terraform-state-locking': terraform('Identify what a local state file tracks', 'Apply only this one local resource with terraform apply. Confirm the plan, then inspect its current input. Leave the generated state file private.\nterraform state show terraform_data.network', 'The input is demo. This is local state. Use the simulation to investigate a competing writer without changing a shared backend.'),
  'terraform-modules-variables': terraform('Compare two input values', 'Override the default for this plan only.\nterraform plan -var=environment=test', 'The name output changes from demo to test. The file still supplies demo when no override is given.'),
  'infrastructure-drift': terraform('Compare desired configuration with stored state', 'Apply only the local terraform_data plan. Edit the default in main.tf to test and compare again.\nterraform plan', 'Terraform proposes an input change. This is a configuration edit. In the browser, compare it with a change made outside Terraform.'),
};
