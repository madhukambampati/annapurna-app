import { readFile, readdir } from 'node:fs/promises';

const catalogue = new URL('../content/', import.meta.url);
const sources = new Map();

for (const directory of await readdir(catalogue, { withFileTypes: true })) {
  if (!directory.isDirectory()) continue;
  const file = new URL(`${directory.name}/en.json`, catalogue);
  const lesson = JSON.parse(await readFile(file, 'utf8'));
  for (const reference of lesson.references ?? []) {
    const url = new URL(reference.url);
    if (url.protocol !== 'https:' || url.username || url.password) {
      throw new Error(`${directory.name} has a reference without a public HTTPS URL`);
    }
    url.hash = '';
    const entries = sources.get(url.href) ?? [];
    entries.push(directory.name);
    sources.set(url.href, entries);
  }
}

// Only confirmed missing pages fail the check. Publishers may block automated
// traffic or throttle requests despite the link working in a normal browser.
async function status(url) {
  try {
    const response = await fetch(url, { signal: AbortSignal.timeout(8_000) });
    await response.body?.cancel();
    return response.status;
  } catch {
    return 'unreachable';
  }
}

const isMissing = (result) => result === 404 || result === 410;
const pending = sources.entries();
let accessible = 0;
let missing = 0;
let unverified = 0;

async function check() {
  for (const [url, lessons] of pending) {
    let result = await status(url);
    if (isMissing(result)) result = await status(url);
    if (isMissing(result)) {
      missing++;
      console.error(`Missing (${result}) ${url} [${lessons.join(', ')}]`);
    } else if (typeof result === 'number' && result >= 200 && result < 300) {
      accessible++;
    } else {
      unverified++;
      console.warn(`Unverified (${result}) ${url} [${lessons.join(', ')}]`);
    }
  }
}

await Promise.all(Array.from({ length: 8 }, () => check()));
console.log(`Lesson references: ${accessible} accessible, ${missing} missing, ${unverified} unverified`);
if (missing) process.exitCode = 1;
