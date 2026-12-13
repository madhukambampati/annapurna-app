/**
 * Optional, independent exercises for the longer snippets in the examples.
 * Display only. Learners run these files on their own machine, never in the app.
 */
export interface ExampleSetup {
  title: string;
  /** First step is the in-browser option. A newline separates an instruction from its copyable command. */
  steps: string[];
  usesPython?: boolean;
  code: string;
  expected: string;
  recovery: string;
  source: string;
}

const node = 'Install the long-term support (LTS) version from nodejs.org. Node.js runs JavaScript on your computer. In a new folder, run this command. A version number should appear.\nnode --version';
const python = [
  'Install Python 3.12 from python.org. Open a terminal in a new empty folder. On Windows use Command Prompt.',
  'Create a private folder for this project’s tools. This keeps them separate from other projects.\npython3 -m venv .venv',
];

interface PlaywrightExercise {
  title: string;
  here: string;
  snippet: string;
  code: string;
  result: string;
  recovery: string;
  api?: { start: string; check: string };
  axe?: boolean;
}

function playwright({ title, here, snippet, code, result, recovery, api, axe }: PlaywrightExercise): ExampleSetup {
  const extras = axe ? ' @axe-core/playwright' : '';
  return {
    title,
    steps: [
      here,
      node,
      'Create the project settings file. npm comes with Node.js and installs packages.\nnpm init -y',
      'Install Playwright and the tools used by this test.\nnpm install --save-dev @playwright/test' + extras,
      ...(api ? [] : ['Install the test browser. npx runs the installed Playwright tool.\nnpx playwright install chromium']),
      snippet + ' Save the complete test here as first.spec.ts in your new folder using a plain text editor.',
      ...(api ? [api.start, api.check] : []),
      (api ? 'Run the test in the second terminal. Stop the server in the first with Ctrl+C afterwards.' : 'Run the test in the project folder.') + '\nnpx playwright test first.spec.ts',
    ],
    code: "import { test, expect } from '@playwright/test'\n" + code,
    expected: 'The terminal shows 1 passed. ' + result,
    recovery: recovery + ' If no test is found, check the folder and ensure the file ends in .spec.ts with no extra .txt.',
    source: 'https://playwright.dev/docs/intro',
  };
}

// A single loopback-only endpoint. No shared server, credentials or external requests.
const localApi = (path: string, response: string) => ({
  start: 'Start a server that only this computer can reach. Wait for Ready, then leave this window running.\n' +
    `node -e "require('node:http').createServer((req,res)=>{` +
    (path === 'orders' ? "if(req.method==='POST'){res.statusCode=201;res.setHeader('Location','/orders/17')}" : '') +
    `res.setHeader('Content-Type','application/json');res.end(JSON.stringify(${response}))` +
    `}).listen(8765,'127.0.0.1',()=>console.log('Ready'))"`,
  check: 'Open a second terminal in the same folder. On Windows replace curl with curl.exe. Use curl to read the reply, including its status and headers.\ncurl -i http://127.0.0.1:8765/' + path,
});

function curl(here: string, title: string, path: string, reply: string, expected: string): ExampleSetup {
  return {
    title,
    steps: [
      here,
      node,
      'The longer commands assume a separate system. This complete practice server returns sample data on your computer. Save it as demo.cjs in the new folder.',
      'Start the server and wait for Ready. Keep the terminal open.\nnode demo.cjs',
      'In a second terminal, use curl.exe on Windows or curl on macOS and Linux. Read the reply.\ncurl -i http://127.0.0.1:8765/' + path,
      'Stop the server with Ctrl+C in the first terminal.',
    ],
    code: `const http = require('node:http')
http.createServer((request, reply) => {
  ${reply}
}).listen(8765, '127.0.0.1', () => console.log('Ready'))`,
    expected,
    recovery: 'If curl is missing, open the local address in a browser. If the port is busy, change 8765 to 8766 in both places and restart the demo.',
    source: 'https://curl.se/docs/tutorial.html',
  };
}

function spark(here: string, title: string, snippet: string, body: string, expected: string): ExampleSetup {
  return {
    title,
    usesPython: true,
    steps: [
      here,
      ...python,
      'Install a free Java 21 development kit from adoptium.net. Set JAVA_HOME to its installation folder. Reopen the terminal in your project folder. Check that this reports version 21.\njava -version',
      'Install Spark in the isolated folder. The download is several hundred megabytes.\n.venv/bin/python -m pip install pyspark',
      snippet + ' Save the complete local example as first.py and run it.\n.venv/bin/python first.py',
    ],
    code: `import os
import sys
from pyspark.sql import SparkSession

os.environ["PYSPARK_PYTHON"] = sys.executable
spark = (SparkSession.builder.master("local[2]")
         .appName("First sales report")
         .config("spark.driver.host", "127.0.0.1")
         .config("spark.driver.bindAddress", "127.0.0.1")
         .config("spark.ui.enabled", "false")
         .getOrCreate())
try:
${body.split('\n').map(line => '    ' + line).join('\n')}
finally:
    spark.stop()`,
    expected,
    recovery: 'If Java cannot start, check that JAVA_HOME points to the Java 21 folder, above bin. If local Spark setup fails, use the lesson simulation.',
    source: 'https://spark.apache.org/docs/latest/api/python/getting_started/install.html',
  };
}

export const exampleSetup: Partial<Record<string, ExampleSetup>> = {
  selenium: {
    usesPython: true,
    title: 'Click a practice Pay button with Selenium',
    steps: [
      'In this lesson, let the button become ready late and extend the wait. No software is needed.',
      ...python,
      'Install Google Chrome, then install Selenium in the project folder.\n.venv/bin/python -m pip install selenium',
      'The lesson snippet assumes an open browser. Save this complete program as first.py. It creates its own pretend checkout. No card or purchase is involved.',
      'Run the file. The first run needs internet access to obtain a driver, the program that lets Selenium control Chrome.\n.venv/bin/python first.py',
    ],
    code: `from urllib.parse import quote
from selenium import webdriver
from selenium.webdriver.common.by import By
from selenium.webdriver.support.ui import WebDriverWait
from selenium.webdriver.support import expected_conditions as EC

html = """<button data-testid="pay" disabled>Pay</button>
<p id="receipt">Pending</p>
<script>
const pay = document.querySelector("button")
pay.onclick = () => document.querySelector("p").textContent = "Order 17"
setTimeout(() => pay.disabled = false, 500)
</script>"""
driver = webdriver.Chrome()
try:
    driver.get("data:text/html;charset=utf-8," + quote(html))
    wait = WebDriverWait(driver, 5)
    button = (By.CSS_SELECTOR, '[data-testid="pay"]')
    wait.until(EC.element_to_be_clickable(button)).click()
    receipt = (By.ID, "receipt")
    wait.until(EC.text_to_be_present_in_element(receipt, "Order 17"))
    print("Confirmed Order 17")
finally:
    driver.quit()`,
    expected: 'Chrome opens briefly, the test clicks once and the terminal prints Confirmed Order 17. The browser closes.',
    recovery: 'If Chrome fails to open, check that it launches normally and the first driver download is allowed. If the wait expires, check the two element names against the HTML.',
    source: 'https://www.selenium.dev/documentation/webdriver/getting_started/install_library/',
  },
  cypress: {
    title: 'Wait for a receipt with Cypress',
    steps: [
      'In this lesson, compare a single read with a repeated receipt check. Notice which one finds the delayed order number.',
      node,
      'Create the project settings file. npm comes with Node.js and installs packages.\nnpm init -y',
      'Install Cypress and its bundled browser.\nnpm install --save-dev cypress',
      'In the project folder, create cypress.config.js containing only module.exports = { e2e: { supportFile: false } }',
      'Create checkout.html beside that file with this single line of text <button data-cy="pay">Pay</button><p data-cy="receipt">Pending</p>',
      'The lesson snippet needs a checkout. This full test uses the practice page and a delayed pretend receipt. Create folders cypress then e2e inside it and save the test as cypress/e2e/receipt.cy.js',
      'Run Cypress from the project folder.\nnpx cypress run --browser electron',
    ],
    code: `it('checks the receipt after a single click', () => {
  cy.visit('checkout.html')
  cy.document().then(doc => {
    const pay = doc.querySelector('[data-cy=pay]')
    const receipt = doc.querySelector('[data-cy=receipt]')
    pay.onclick = () => {
      pay.disabled = true
      setTimeout(() => receipt.textContent = 'Order 17', 500)
    }
  })
  cy.get('[data-cy=pay]').click()
  cy.get('[data-cy=receipt]', { timeout: 4000 })
    .should('be.visible')
    .and('contain.text', 'Order 17')
})`,
    expected: 'Cypress reports one passing test. It clicks once and waits for Pending to become Order 17.',
    recovery: 'If the page is missing, put checkout.html next to cypress.config.js. If the browser cannot start, run npx cypress verify and check the installation requirements below.',
    source: 'https://docs.cypress.io/app/get-started/install-cypress',
  },
  'playwright-page-objects': playwright({
    title: 'Reuse a Playwright page object',
    here: 'In this lesson, change the product layout and compare which button descriptions still find Add to cart.',
    snippet: 'The longer snippets need a separate shop and sign-in helpers. This test supplies its own page.',
    code: `import type { Page } from '@playwright/test'

class ProductPage {
  constructor(private page: Page) {}
  async add() {
    await this.page.getByRole('button', { name: 'Add to cart' }).click()
  }
}

test('add two cups', async ({ page }) => {
  await page.setContent(\`
    <button>Add to cart</button><output>0</output>
    <script>
      const count = document.querySelector('output')
      document.querySelector('button').onclick = () => {
        count.textContent = Number(count.textContent) + 1
      }
    </script>\`)
  const cups = new ProductPage(page)
  await cups.add()
  await cups.add()
  await expect(page.getByRole('status')).toHaveText('2')
})`,
    result: 'Two calls to the same page action move the count from 0 to 2.',
    recovery: 'If the button cannot be found, compare its visible label with the name in the page object.',
  }),
  'defect-lifecycle': playwright({
    title: 'Turn a bug report into a repeatable Playwright check',
    here: 'In this lesson, add exact reproduction steps and compare how easily someone else can repeat the problem.',
    snippet: 'The longer regression test requires a shop and helper functions. This smaller check uses a pretend saved card in Chromium.',
    code: `test('the saved card confirms an order', async ({ page }) => {
  await page.setContent(\`
    <label><input type="checkbox">Saved card</label>
    <button>Pay</button><h1>Waiting</h1>
    <script>
      document.querySelector('button').onclick = () => {
        if (document.querySelector('input').checked)
          document.querySelector('h1').textContent = 'Order confirmed'
      }
    </script>\`)
  await page.getByLabel('Saved card').check()
  await page.getByRole('button', { name: 'Pay' }).click()
  await expect(page.getByRole('heading')).toHaveText('Order confirmed')
})`,
    result: 'The pretend order is confirmed. This checks the example page in Chromium only.',
    recovery: 'Remove the line ending in .check() to see the failure. Restore it to select the saved card and pass again.',
  }),
  'flaky-tests': playwright({
    title: 'Test a slow Save action in Playwright',
    here: 'In this lesson, compare a fixed delay with waiting for the Saved message on a slow run.',
    snippet: 'The snippets assume a running app. Here the page and its delayed reply are included.',
    code: `test('wait for the actual result', async ({ page }) => {
  await page.setContent(\`
    <button>Save</button><p role="status">Waiting</p>
    <script>
      document.querySelector('button').onclick = () => {
        setTimeout(() => document.querySelector('p').textContent = 'Saved', 1200)
      }
    </script>\`)
  await page.getByRole('button', { name: 'Save' }).click()
  await expect(page.getByRole('status')).toHaveText('Saved')
})`,
    result: 'Playwright waits for Saved, even though the reply takes longer than one second.',
    recovery: 'If it times out, check the spelling of Saved and keep the delay below the default five-second check window.',
  }),
  'test-design-techniques': playwright({
    title: 'Check age boundaries in Playwright',
    here: 'In this lesson, select boundary values and see which age reveals the hidden mistake.',
    snippet: 'The longer test needs a separate form. Here the browser applies the rules on a small local form.',
    code: `test('accept ages 18 to 65 inclusive', async ({ page }) => {
  await page.setContent(
    '<label>Age<input type="number" min="18" max="65" required></label>'
  )
  const age = page.getByLabel('Age')
  const cases = [[17, false], [18, true], [65, true], [66, false]] as const
  for (const [years, accepted] of cases) {
    await age.fill(String(years))
    const valid = await age.evaluate((field: HTMLInputElement) =>
      field.checkValidity()
    )
    expect(valid, 'Age ' + years).toBe(accepted)
  }
})`,
    result: 'One test checks four values. The form accepts 18 and 65 and rejects 17 and 66.',
    recovery: 'Change the maximum to 64 to see Age 65 fail. Restore the maximum to 65 and run again.',
  }),
  'web-accessibility-testing': playwright({
    title: 'Check a form label using Playwright and axe',
    here: 'In this lesson, remove the label from the checkout field and check what a screen reader user would hear.',
    axe: true,
    snippet: 'The longer example needs a checkout site. This test includes its own field and checks one axe rule.',
    code: `import AxeBuilder from '@axe-core/playwright'

test('the email field has a label', async ({ page }) => {
  await page.setContent('<label for="email">Email</label><input id="email">')
  const result = await new AxeBuilder({ page })
    .withRules(['label'])
    .analyze()
  expect(result.violations).toEqual([])
})`,
    result: 'The field passes the label check. A full review also needs keyboard and screen reader testing.',
    recovery: 'If the label check fails, match the label’s for value to the input’s id. If AxeBuilder is missing, repeat the install step with both packages.',
  }),
  'api-testing': playwright({
    title: 'Check an API reply with curl and Playwright',
    here: 'In this lesson, turn on the field checks for user 42. Compare the versions with missing and mistyped details.',
    api: localApi('users/42', "{id:42,name:'Asha',email:'asha@example.com'}"),
    snippet: 'The longer snippets need an orders service and test credentials. This complete check uses a made-up customer on your computer. No browser install or account is required.',
    code: `test('user 42 has the expected details', async ({ request }) => {
  const response = await request.get('http://127.0.0.1:8765/users/42')
  expect(response.status()).toBe(200)
  expect(await response.json()).toMatchObject({
    id: 42, name: 'Asha', email: 'asha@example.com'
  })
})`,
    result: 'curl shows 200 OK and the sample user. The test checks the values as well as the status.',
    recovery: 'If the connection fails, check the first terminal. If port 8765 is busy, use 8766 in the server, curl and test.',
  }),
  'http-methods-status-codes': playwright({
    title: 'Inspect HTTP replies with curl and Playwright',
    here: 'In this lesson, switch between GET and POST and compare the order status codes and response headers.',
    api: localApi('orders', "{id:17,status:'pending'}"),
    snippet: 'The longer examples need an orders service. This complete test checks a local practice reply. It saves no orders.',
    code: `test('read an order and check the creation reply', async ({ request }) => {
  const url = 'http://127.0.0.1:8765/orders'
  const read = await request.get(url)
  expect(read.status()).toBe(200)
  expect(read.headers()['content-type']).toContain('application/json')
  expect(await read.json()).toMatchObject({ id: 17 })
  const created = await request.post(url)
  expect(created.status()).toBe(201)
  expect(created.headers().location).toBe('/orders/17')
})`,
    result: 'curl prints 200 OK, the content type and a sample order. Playwright also checks the 201 reply and the new order address.',
    recovery: 'If POST returns 200, stop any earlier practice server with Ctrl+C and start the orders example in its place.',
  }),
  'open-a-website': curl(
    'In this lesson, vary network delay to see when the first page data arrives.',
    'Read a local web page using curl',
    'welcome',
    `reply.setHeader('Content-Type', 'text/plain')
  reply.end('Welcome')`,
    'Look for 200 OK, a text content type and Welcome. This local example skips public name lookup and encryption.',
  ),
  'api-auth': curl(
    'In this lesson, compare an expired sign-in token with a valid one.',
    'See a missing sign-in reply with curl',
    'account',
    `reply.writeHead(401, { 'WWW-Authenticate': 'Bearer' })
  reply.end('Sign-in required')`,
    'You see 401 Unauthorized and a request for a Bearer token. This fixed reply checks no credentials. Leave real passwords and tokens out of it.',
  ),
  'network-troubleshooting': curl(
    'In this lesson, change the fault and compare a missing name with a web service that returns an error.',
    'Distinguish a server error from a connection failure',
    'health',
    `reply.statusCode = 503
  reply.end('Service unavailable')`,
    'A 503 means the test server answered. Repeat curl after stopping it. A connection error means no server answered on that port.',
  ),
  'services-ingress': curl(
    'In this lesson, change how the orders app is exposed and trace a request through the available routes.',
    'Check the requested path with curl',
    'orders',
    `if (request.url === '/orders') reply.end('Orders')
  else {
    reply.statusCode = 404
    reply.end('No matching path')
  }`,
    'The /orders path gives 200 OK. Try /missing for 404. These practice routing rules run locally without a Kubernetes cluster.',
  ),
  'llm-inference-serving': curl(
    'In this lesson, change the number of simultaneous requests and compare the wait for a first answer.',
    'Read a simulated waiting count with curl',
    'metrics',
    `reply.setHeader('Content-Type', 'text/plain')
  reply.end('requests_waiting 3')`,
    'The mock measurement shows three requests waiting. It is a made-up value. This check downloads and runs no AI model.',
  ),
  spark: spark(
    'In this lesson, move work between partitions and see how the slowest group affects the finish time.',
    'Add shop sales with local Spark',
    'The shorter snippet assumes Spark has started. This program starts and stops it.',
    `sales = spark.createDataFrame(
    [("A", 4), ("B", 2), ("A", 3)], ["shop", "amount"]
)
totals = sales.groupBy("shop").sum("amount").orderBy("shop")
for row in totals.collect():
    print(row.shop, row["sum(amount)"])`,
    'Look for A 7 and B 2 among the startup messages. The two sales of 4 and 3 belong to shop A.',
  ),
  'data-lakes-warehouses': spark(
    'In this lesson, switch daily partitions on and off to see how much information a one-day report reads.',
    'Separate two days of orders with local Spark',
    'The larger snippets assume cloud storage and an Iceberg setup. Here Spark stores practice records in a temporary local folder.',
    `from tempfile import TemporaryDirectory
with TemporaryDirectory() as folder:
    path = folder + "/orders"
    orders = spark.createDataFrame(
        [("2026-12-07", 5), ("2026-12-08", 8)], ["day", "amount"]
    )
    orders.write.partitionBy("day").parquet(path)
    one_day = spark.read.parquet(path).where("day = '2026-12-07'")
    print("First day", one_day.first().amount)`,
    'First day 5 appears in the terminal. The sale of 8 falls on a different day. The temporary folder is removed when the example ends.',
  ),
  jenkins: {
    title: 'Run a practice Jenkins Pipeline',
    steps: [
      'In this lesson, vary the number of available workers and see which jobs have to wait.',
      'On a personal computer install a free Java 21 development kit from adoptium.net. Download the Jenkins LTS WAR file from jenkins.io/download to a new, empty folder as jenkins.war.',
      'Open a terminal in that folder. Check java -version shows 21. Start the local practice instance.\njava -DJENKINS_HOME=jenkins-practice -jar jenkins.war --httpListenAddress=127.0.0.1 --httpPort=8787',
      'Open http://127.0.0.1:8787 in your browser. Unlock it privately with the initial password shown in your terminal. Choose Install suggested plugins and finish the local administrator setup.',
      'Choose New Item, enter Receipt, select Pipeline and choose OK. In the Pipeline section choose Pipeline script. The longer project snippet assumes extra files. Paste this complete practice script into the editor.',
      'Choose Save, then Build Now. Open the build number and Console Output. Stop Jenkins with Ctrl+C in the terminal when finished.',
    ],
    code: `pipeline {
  agent any
  stages {
    stage('Test') {
      steps {
        script {
          def total = 4 + 3
          if (total != 7) { error 'Wrong total' }
        }
        echo 'Total is 7'
      }
    }
    stage('Keep result') {
      steps {
        writeFile file: 'receipt.txt', text: 'Total is 7'
        archiveArtifacts artifacts: 'receipt.txt'
      }
    }
  }
  post { always { echo 'Test run finished' } }
}`,
    expected: 'The console shows Total is 7, Test run finished and SUCCESS. The build page lists receipt.txt. No project checkout or cloud account is needed.',
    recovery: 'If Pipeline is missing, check that the Pipeline plugins finished installing. If the build queues, check that a local worker is available. Change 4 to 5 to watch a test failure skip the archive stage.',
    source: 'https://www.jenkins.io/doc/book/installing/war-file/',
  },
  'power-bi': {
    title: 'Build a local Power BI sales card',
    steps: [
      'In this lesson, select East and change the West sale. Check whether the East total changes.',
      'On Windows install the free Power BI Desktop app using the Microsoft guide. Open a blank report. Keep it on your computer without publishing.',
      'Choose Home, then Enter data. Name the table Region. Add columns ID and Name. Enter two rows, 1 with East and 2 with West. Choose Load.',
      'Repeat with a table named Sales and columns RegionID and Amount. Enter three rows, 1 with 25, 1 with 35 and 2 with 30. Set both ID columns and Amount to Whole number.',
      'Open Model view. Check for an active link from Region ID to Sales RegionID. If missing, drag one onto the other. Region is the one side, Sales is the many side. Use single direction.',
      'Select Sales, choose New measure and replace the entire formula with the line here. Press Enter. This formula needs the two practice tables.',
      'In Report view, add a Card showing Revenue and a Slicer using Name from Region. Choose East, then West.',
    ],
    code: 'Revenue = SUM(Sales[Amount])',
    expected: 'The card shows 60 for East, 30 for West and 90 after you clear the selection.',
    recovery: 'If the total stays at 90, check the solid relationship line and confirm the slicer filters the card. If SUM fails, check that Amount is a number.',
    source: 'https://learn.microsoft.com/en-us/power-bi/fundamentals/desktop-get-the-desktop',
  },
};
