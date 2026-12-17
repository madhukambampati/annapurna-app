/**
 * UI test automation lab: a Playwright-style suite for a shop's checkout.
 * cart.spec waits a fixed 500 ms for an API that sometimes takes longer
 * (flaky); checkout.spec uses a generated CSS id that changed in a redesign
 * (brittle); the Place order button is an icon with no accessible name, so a
 * role-based locator only works after the app is fixed. Latencies follow a
 * fixed sequence, so runs are reproducible.
 */
import { fail, has, note, ok, unknownCommand } from '../shared/kit';
import type { LabSim, LabStep } from '../shared/labSim';

export const LATENCIES = [320, 410, 760, 380, 450, 890, 300, 520, 360, 640];
const AUTO_TIMEOUT = 5000;
export const RULES = ['button-name', 'image-alt'] as const;
export type Rule = (typeof RULES)[number];

export interface UiWorld {
  cartWait: { kind: 'timeout'; ms: number } | { kind: 'auto' };
  checkoutLocator: string;
  fixed: Rule[];
  runs: number;
  events: string[];
}

export const initialUi = (): UiWorld => ({ cartWait: { kind: 'timeout', ms: 500 }, checkoutLocator: "page.locator('#btn-23 > span')", fixed: [], runs: 0, events: [] });

type LocatorKind = { kind: 'role'; role: string; name: string } | { kind: 'testid'; id: string } | { kind: 'text'; text: string } | { kind: 'css'; css: string };

export function parseLocator(expr: string): LocatorKind {
  const role = /getByRole\(\s*['"](\w+)['"]\s*,\s*\{\s*name:\s*['"]([^'"]+)['"]\s*\}\s*\)/.exec(expr);
  if (role) return { kind: 'role', role: role[1]!, name: role[2]! };
  const tid = /getByTestId\(\s*['"]([\w-]+)['"]\s*\)/.exec(expr);
  if (tid) return { kind: 'testid', id: tid[1]! };
  const text = /getByText\(\s*['"]([^'"]+)['"]\s*\)/.exec(expr);
  if (text) return { kind: 'text', text: text[1]! };
  const css = /locator\(\s*['"]([^'"]+)['"]\s*\)/.exec(expr);
  return { kind: 'css', css: css ? css[1]! : expr };
}

/** Result of clicking the checkout locator: null when it passes, else the error. */
function checkoutError(w: UiWorld): string | null {
  const l = parseLocator(w.checkoutLocator);
  const named = w.fixed.includes('button-name');
  switch (l.kind) {
    case 'role':
      if (l.role === 'button' && l.name.toLowerCase() === 'place order') return named ? null : `Error: locator.click: Timeout 5000ms exceeded. getByRole('button', { name: 'Place order' }) found no match: the page has a button with no accessible name.`;
      return `Error: locator.click: Timeout 5000ms exceeded. No element with role "${l.role}" and name "${l.name}".`;
    case 'testid':
      return l.id === 'place-order' ? null : `Error: locator.click: Timeout 5000ms exceeded. No element with data-testid="${l.id}".`;
    case 'text':
      return `Error: locator.click: Timeout 5000ms exceeded. getByText('${l.text}') resolved to 0 elements (the button shows only an icon).`;
    case 'css':
      if (l.css === '.btn-primary' || l.css === 'button.btn-primary') return `Error: strict mode violation: locator('${l.css}') resolved to 2 elements (Place order and Apply coupon).`;
      if (l.css === "[data-testid='place-order']" || l.css === '[data-testid="place-order"]') return null;
      return `Error: locator.click: Timeout 5000ms exceeded. locator('${l.css}') resolved to 0 elements. (Generated ids such as #btn-23 change when the page is rebuilt.)`;
  }
}

interface Outcome {
  file: string;
  title: string;
  error: string | null;
  ms: number;
}

function runOnce(w: UiWorld, run: number, file: string | null): Outcome[] {
  const out: Outcome[] = [];
  if (!file || file === 'login.spec.ts') out.push({ file: 'login.spec.ts', title: 'customer can sign in', error: null, ms: 820 });
  if (!file || file === 'cart.spec.ts') {
    const lat = LATENCIES[run % LATENCIES.length]!;
    const limit = w.cartWait.kind === 'auto' ? AUTO_TIMEOUT : w.cartWait.ms;
    const error = lat <= limit ? null : `Error: expect(locator).toHaveText('1 item') failed: received '0 items' after a fixed wait of ${limit}ms (the cart API answered after ${lat}ms).`;
    out.push({ file: 'cart.spec.ts', title: 'adds a lamp to the cart', error, ms: w.cartWait.kind === 'auto' ? lat + 60 : limit + 60 });
  }
  if (!file || file === 'checkout.spec.ts') {
    const error = checkoutError(w);
    out.push({ file: 'checkout.spec.ts', title: 'places an order', error, ms: error ? 5000 : 1240 });
  }
  return out;
}

const SPECS = ['login.spec.ts', 'cart.spec.ts', 'checkout.spec.ts'];

function test(w: UiWorld, argv: string[]): LabStep<UiWorld> {
  const args = argv.slice(argv[0] === 'npx' ? 3 : 2);
  let repeat = 1;
  let file: string | null = null;
  for (let i = 0; i < args.length; i++) {
    const a = args[i]!;
    if (a === '--repeat-each') repeat = Number(args[++i]);
    else if (a.startsWith('--repeat-each=')) repeat = Number(a.split('=')[1]);
    else if (a.startsWith('-')) return fail(w, [`playwright: option ${a} is not simulated (supported: --repeat-each <n>)`]);
    else if (file) return fail(w, ['Choose one spec file per run or omit the file to run all specs.']);
    else file = a.replace(/^tests\//, '').replace(/\.spec$/, '.spec.ts');
  }
  if (!Number.isInteger(repeat) || repeat < 1 || repeat > 20) return fail(w, ['--repeat-each must be from 1 to 20']);
  if (file && !SPECS.includes(file)) return fail(w, [`Error: No tests found matching "${file}". Specs: ${SPECS.join(', ')}`]);
  const lines: string[] = [`Running tests in ${file ?? 'all 3 files'}${repeat > 1 ? `, each ${repeat} times` : ''} (1 worker, chromium)`, ''];
  let passed = 0;
  let failed = 0;
  const cart: boolean[] = [];
  let checkoutOk = false;
  for (let r = 0; r < repeat; r++) {
    for (const o of runOnce(w, w.runs + r, file)) {
      lines.push(`  ${o.error ? '✘' : '✓'} ${o.file} › ${o.title} (${(o.ms / 1000).toFixed(1)}s)${repeat > 1 ? ` [run ${r + 1}]` : ''}`);
      if (o.error) {
        lines.push(`      ${o.error}`);
        failed++;
      } else passed++;
      if (o.file === 'cart.spec.ts') cart.push(!o.error);
      if (o.file === 'checkout.spec.ts' && !o.error) checkoutOk = true;
    }
  }
  lines.push('', `  ${passed} passed${failed ? `, ${failed} failed` : ''}`);
  let world: UiWorld = { ...w, runs: w.runs + repeat };
  if (!file) world = note(world, 'ran-suite');
  if (cart.includes(true) && cart.includes(false)) world = note(world, 'saw-flake');
  if (w.cartWait.kind === 'auto' && cart.length >= 10 && cart.every(Boolean)) world = note(world, 'cart-stable');
  if (checkoutOk && parseLocator(w.checkoutLocator).kind === 'role') world = note(world, 'checkout-role-pass');
  return { world, lines, ...(failed ? { error: true } : {}) };
}

function cat(w: UiWorld, file: string): string[] | null {
  const f = file.replace(/^tests\//, '');
  if (f === 'cart.spec.ts') {
    return ["test('adds a lamp to the cart', async ({ page }) => {", "  await page.goto('/products/desk-lamp');", "  await page.getByRole('button', { name: 'Add to cart' }).click();", ...(w.cartWait.kind === 'auto' ? [] : [`  await page.waitForTimeout(${w.cartWait.ms});   // fixed wait`]), `  await expect(page.getByTestId('cart-count')).toHaveText('1 item');${w.cartWait.kind === 'auto' ? '   // web-first assertion: retries until it passes or times out (5s)' : ''}`, '});'];
  }
  if (f === 'checkout.spec.ts') return ["test('places an order', async ({ page }) => {", "  await page.goto('/checkout');", `  await ${w.checkoutLocator}.click();`, "  await expect(page.getByRole('heading', { name: 'Order confirmed' })).toBeVisible();", '});'];
  if (f === 'login.spec.ts') return ["test('customer can sign in', async ({ page }) => {", "  await page.goto('/login');", "  await page.getByLabel('Email').fill('test@shop.test');", "  await page.getByLabel('Password').fill(process.env.TEST_PASSWORD!);", "  await page.getByRole('button', { name: 'Sign in' }).click();", '});'];
  return null;
}

function dom(w: UiWorld): string[] {
  const named = w.fixed.includes('button-name');
  const alt = w.fixed.includes('image-alt');
  return [
    '<main>',
    `  <img src="/img/desk-lamp.jpg"${alt ? ' alt="Desk lamp, brass, 40 cm"' : ''}>`,
    '  <p data-testid="cart-count">1 item</p>',
    '  <button class="btn btn-primary">Apply coupon</button>',
    `  <button id="btn-87" class="btn btn-primary" data-testid="place-order"${named ? ' aria-label="Place order"' : ''}>`,
    '    <svg aria-hidden="true"><!-- shopping bag icon --></svg>',
    '  </button>',
    '</main>',
  ];
}

function scan(w: UiWorld): string[] {
  const open = RULES.filter((r) => !w.fixed.includes(r));
  if (!open.length) return ['axe scan of /checkout: 0 violations.'];
  const text: Record<Rule, string> = {
    'button-name': 'critical  button-name   Buttons must have discernible text: <button id="btn-87" ...><svg aria-hidden="true">',
    'image-alt': 'critical  image-alt     Images must have alternative text: <img src="/img/desk-lamp.jpg">',
  };
  return [`axe scan of /checkout: ${open.length} violation${open.length > 1 ? 's' : ''}`, ...open.map((r) => `  ${text[r]}`), 'Fix them in the app with: app fix <rule>'];
}

const HELP = [
  'Supported commands (simulated):',
  '  npx playwright test [<file>] [--repeat-each <n>]   run the suite or one spec',
  '  cat tests/<file>                 login.spec.ts, cart.spec.ts, checkout.spec.ts',
  '  edit cart.spec.ts wait auto | wait timeout <ms>   how the cart test waits',
  "  edit checkout.spec.ts locator \"getByRole('button', { name: 'Place order' })\"",
  '  dom /checkout                    the checkout page HTML',
  '  a11y scan /checkout              run an axe accessibility scan',
  '  app fix <rule>                   fix an accessibility problem in the app (button-name, image-alt)',
];

export function runUi(w: UiWorld, argv: string[]): LabStep<UiWorld> {
  const cmd = argv[0];
  switch (cmd) {
    case undefined:
      return ok(w, []);
    case 'help':
      return ok(w, HELP);
    case 'npx':
      if (argv[1] !== 'playwright' || argv[2] !== 'test') return fail(w, ['usage: npx playwright test [<file>] [--repeat-each <n>]']);
      return test(w, argv);
    case 'playwright':
      return argv[1] === 'test' ? test(w, argv) : fail(w, ['usage: npx playwright test']);
    case 'cat': {
      if (argv.length !== 2) return fail(w, ['usage: cat tests/<file>']);
      const lines = cat(w, argv[1] ?? '');
      return lines ? ok(w, lines) : fail(w, ['cat: files are tests/login.spec.ts, tests/cart.spec.ts, tests/checkout.spec.ts']);
    }
    case 'edit': {
      const file = (argv[1] ?? '').replace(/^tests\//, '').replace(/\.spec$/, '.spec.ts');
      if (file === 'cart.spec.ts' && argv[2] === 'wait') {
        if (argv.length === 4 && argv[3] === 'auto') return ok({ ...w, cartWait: { kind: 'auto' } }, ['cart.spec.ts: removed waitForTimeout; the expect now retries until the cart shows 1 item (up to 5 s).']);
        const ms = Number(argv[4]);
        if (argv.length === 5 && argv[3] === 'timeout' && Number.isInteger(ms) && ms >= 100 && ms <= 5000) return ok(note({ ...w, cartWait: { kind: 'timeout', ms } }, `timeout:${ms}`), [`cart.spec.ts: fixed wait is now ${ms} ms.${ms >= 900 ? ' Every run now waits that long, even when the cart is ready in 300 ms.' : ''}`]);
        return fail(w, ['usage: edit cart.spec.ts wait auto | wait timeout <100-5000>']);
      }
      if (file === 'checkout.spec.ts' && argv[2] === 'locator' && argv[3]) {
        const expr = argv.slice(3).join(' ');
        const full = /^(page\.)/.test(expr) ? expr : `page.${expr.replace(/^\./, '')}`;
        return ok({ ...w, checkoutLocator: full }, [`checkout.spec.ts: locator is now ${full}`]);
      }
      return fail(w, ['usage: edit cart.spec.ts wait auto|timeout <ms>   or   edit checkout.spec.ts locator "<locator>"']);
    }
    case 'dom':
      if (argv.length !== 2 || argv[1] !== '/checkout') return fail(w, ['usage: dom /checkout']);
      return ok(note(w, 'dom'), dom(w));
    case 'a11y':
    case 'axe': {
      if (argv.length !== 3 || argv[1] !== 'scan' || argv[2] !== '/checkout') return fail(w, ['usage: a11y scan /checkout']);
      const open = RULES.filter((r) => !w.fixed.includes(r));
      let world = note(w, 'scanned');
      if (!open.length) world = note(world, 'scan-clean');
      return ok(world, scan(w));
    }
    case 'app': {
      const rule = argv[2] as Rule;
      if (argv.length !== 3 || argv[1] !== 'fix' || !RULES.includes(rule)) return fail(w, ['usage: app fix button-name | app fix image-alt']);
      const msg = rule === 'button-name' ? 'Added aria-label="Place order" to the icon button. Screen readers now announce "Place order, button".' : 'Added alt="Desk lamp, brass, 40 cm" to the product image.';
      return ok({ ...w, fixed: w.fixed.includes(rule) ? w.fixed : [...w.fixed, rule] }, [msg]);
    }
    default:
      return fail(w, unknownCommand(cmd));
  }
}

export const UI_SIM: LabSim<UiWorld> = {
  initial: initialUi,
  run: runUi,
  prompt: () => 'qa@laptop:~/shop-e2e$',
  suggestions: () => ['npx playwright test', 'npx playwright test cart.spec.ts --repeat-each 10', 'cat tests/checkout.spec.ts', 'a11y scan /checkout'],
  terminalLabel: 'Simulated test automation terminal',
  banner: ['Project ~/shop-e2e: three Playwright tests for the shop checkout (simulated). Type help for the commands.'],
  simplifications: [
    'Tests do not drive a real browser. Results come from a model of the page and a fixed sequence of API response times.',
    'edit changes one line of a spec for you. In real work you edit the file and run it locally before pushing.',
    'The accessibility scan finds two planted problems. Real axe scans find more, and they cannot catch every barrier: manual checks are still needed.',
    'Only --repeat-each is simulated; retries, sharding and traces are not.',
  ],
  checks: {
    run: (w) => has(w, 'ran-suite'),
    flaky: (w) => has(w, 'saw-flake') && has(w, 'cart-stable'),
    locator: (w) => has(w, 'checkout-role-pass'),
    a11y: (w) => has(w, 'scanned') && has(w, 'scan-clean'),
  },
};
