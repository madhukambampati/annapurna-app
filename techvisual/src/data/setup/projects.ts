import { type Recipe, installPython, script } from './recipe';
import { toolGuides } from './tools';
import { existingGuide } from './lessons';
import { localModels } from './models';

function starter(title: string, name: string, expected: string): Recipe {
  return {
    title, expected, usesPython: true, source: 'https://www.python.org/downloads/',
    steps: [
      ...installPython,
      'Open Starter files below. Save ' + name + '.py in the same folder as your terminal. Read the sample in a text editor first.',
      'Run the file. It uses sample data and the built-in Python tools.\npython3 ' + name + '.py',
    ],
    recovery: 'If the file cannot be found, check whether it is still in Downloads. Move it to your practice folder and confirm its name ends in .py.',
  };
}

export const projectGuides: Record<string, Recipe> = {
  'checkout-decision': starter('Check four checkout decisions', 'checkout-decision', 'The checks pass. The report waits at 200 visitors, flags missing exits and payment failures separately, then recommends releasing B for the clean sample with a gain of +3.20 percentage points.'),
  'ticket-priority': starter('Compare arrival order and priority order', 'ticket-priority', 'Arrival order is A, Z, B. The priority queue serves Z, B, A. Check what happens if two urgent tickets arrive in the opposite order.'),
  'search-audit': starter('Trace an order lookup', 'search-audit', 'The first unsorted lookup misses 42. For the sorted list, the linear search needs seven checks and the binary search needs three.'),
  'quantum-evidence': starter('Compare paired measurement counts', 'quantum-evidence', 'The sample prints a predicted mismatch rate of 18% for 10% readout error per wire. Replace the sample counts with your own circuit lab results.'),
  'inference-serving-benchmark': {
    ...starter('Collect a local model timing', 'inference-benchmark', 'The report includes timing measurements from your local machine. Record the model name and keep these measurements separate from browser simulations.'),
    steps: [
      ...installPython,
      'Only continue if you already have Ollama and a local model. Verify the server is local. If no model is listed, use the browser lab. This exercise needs no model download.\nollama list',
      'Save inference-benchmark.py from Starter files in the same folder. Replace LOCAL_NAME below with a listed name. Use synthetic prompts only.\npython3 inference-benchmark.py --model LOCAL_NAME --concurrency 1',
      'Repeat the same run with --concurrency 4 and compare the timing reports.',
    ],
    recovery: 'Connection refused means no server answered on the expected localhost port. Keep the browser simulation as your baseline. Do not substitute an external endpoint.',
  },
  'api-test-framework': existingGuide('api-testing'),
  'ui-e2e-suite': existingGuide('playwright-page-objects'),
  'cicd-container-pipeline': toolGuides['multi-stage-builds']!,
  'kubernetes-app-deploy': toolGuides['pods-deployments']!,
  'terraform-cloud-network': {
    ...toolGuides['terraform-modules-variables']!,
    title: 'Preview the address ranges without a cloud account',
    code: 'variable "network" {\n  default = "10.20.0.0/16"\n}\noutput "ranges" {\n  value = [for i in range(2) : cidrsubnet(var.network, 8, i)]\n}',
    steps: [
      'Use Terraform 1.4 or later and an empty local folder. This practice version calculates addresses only. No account, cloud credentials or backend is required.\nterraform version',
      'Save the sample as main.tf. Check the configuration and preview its outputs.\nterraform init\nterraform validate\nterraform plan',
      'Change 10.20.0.0 to 10.21.0.0 in main.tf, keeping /16. Repeat terraform plan. Do not apply any cloud configuration.',
    ],
    expected: 'The first two ranges start at 10.20.0.0/24 and 10.20.1.0/24. The new values start with 10.21. No network is created.',
  },
  'observability-stack': script('Identify a slow request from its trace',
    'spans_ms = {"web": 15, "orders": 40, "database": 310}\nprint("Slowest", max(spans_ms, key=spans_ms.get))\nprint("Sequential total", sum(spans_ms.values()))',
    'The database is the slowest span. The total is 365 ms if these spans run one after another. Reduce the database duration and record the improvement.'),
  'rag-assistant': localModels.rag!,
  'tool-using-agent': localModels['ai-agent-loop']!,
  'event-pipeline': localModels['kafka-consumer-lag']!,
  'sql-performance-report': localModels['sql-indexes-query-plans']!,
  'checkout-api-contract': {
    title: 'Detect the cart pricing error with Node.js',
    source: 'https://nodejs.org/en/download',
    steps: [
      'Install the LTS version of Node.js, version 20 or later. Check it in the terminal.\nnode --version',
      'Download checkout-contract.test.mjs below. Save it in your practice folder and run both tests.\nnode --test checkout-contract.test.mjs',
      'Open the file and change const regression = true to const regression = false. Save and run the same command again.',
    ],
    expected: 'The quantity-one case passes twice. The two-line case fails on the seeded error and passes after the fix.',
    recovery: 'If both pass before your edit, check the value of regression and save the original starter again.',
  },
  'checkout-browser-automation': {
    title: 'Run the two local Playwright specifications',
    source: 'https://playwright.dev/docs/intro',
    steps: [
      'Install Node.js LTS. In a new empty folder run each command separately. Browser installation requires a download.\nnpm init -y\nnpm install --save-dev @playwright/test\nnpx playwright install chromium',
      'Download the two .spec.js files below into this folder. The local run needs no workflow or account.',
      'Open each file and replace http://localhost:4173 with the origin of this TechVisual site, including https:// and the host only. Leave TECHVISUAL_ORIGIN unset. The tests use the synthetic checkout on TechVisual.',
      'Run the tests.\nnpx playwright test checkout-browser.spec.js checkout-readiness.spec.js',
    ],
    expected: 'The browser checks run the corrected cart and two quote timings. Inspect any failure in the test report.',
    recovery: 'If navigation fails, confirm that the origin ends at the hostname and contains no /projects path. Check for a previously set TECHVISUAL_ORIGIN.',
  },
  'checkout-release-evidence': script('Apply the simulated release budget',
    'budget_ms = 900\nfor duration in (200, 900, 901):\n    print(duration, "within budget" if duration <= budget_ms else "hold")',
    '200 and 900 ms are within budget. 901 ms triggers a hold. Use your downloaded timings next. Timing alone cannot verify the subtotal.'),
};
