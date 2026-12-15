import type { ExampleSetup } from '../exampleSetup';

export type Recipe = Omit<ExampleSetup, 'code'> & {
  code?: string;
  /** Optional OS-specific preparation, shared by lessons and project starters. */
  install?: 'docker' | 'kind';
};

export const installPython = [
  'Install Python 3.12 from python.org if you do not have it. Open a terminal in a new empty folder. On Windows use Command Prompt and select Windows above.',
  'Check that the command shows a Python 3 version.\npython3 --version',
];

/** All scripts here use synthetic data. Only the three circuit scripts require a package. */
export function script(title: string, code: string, expected: string, qiskit = false): Recipe {
  return {
    title, code, expected, usesPython: true,
    source: qiskit ? 'https://quantum.cloud.ibm.com/docs/en/guides/install-qiskit' : 'https://www.python.org/downloads/',
    steps: [
      ...installPython,
      ...(qiskit ? [
        'Create a separate folder for the circuit simulator and its dependencies.\npython3 -m venv .venv',
        'Install the simulator tools there. This needs a download. No hardware account or API key is required.\n.venv/bin/python -m pip install qiskit==2.6.3',
      ] : []),
      'Copy the practice example below into a plain text editor. Keep the spaces at the start of each line. Save the file as demo.py.',
      'Run the file from its folder.\n' + (qiskit ? '.venv/bin/python' : 'python3') + ' demo.py',
    ],
    recovery: qiskit
      ? 'If Python cannot find qiskit, check that you used the same .venv interpreter to install and run. Keep the file name demo.py so it cannot hide the package.'
      : 'If the file is missing, check that you are in its folder and that the file name does not end in .txt. If Python reports an indentation error, copy the code again with its leading spaces.',
  };
}
