// Compare production bundles behind the same local, gzip-enabled static server.
// This measures a synthetic cold visit. It is not field telemetry.
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, resolve, sep } from 'node:path';
import { gzipSync } from 'node:zlib';
import { chromium } from '@playwright/test';

const dir = resolve(process.argv[2] || 'dist');
const routes = ['/', '/learn/programming/variables-types-and-memory', '/learn/ai/rag', '/assessments', '/assessments/qa-engineer', '/labs/docker', '/troubleshooting/crashloopbackoff', '/career-paths/devops'];
const mime = { '.webp': 'image/webp', '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };
const server = createServer(async (request, response) => {
  const path = new URL(request.url, 'http://localhost').pathname;
  const file = resolve(dir, '.' + (path === '/' ? '/index.html' : extname(path) ? path : path + '.html'));
  if (!file.startsWith(dir + sep)) return response.writeHead(400).end();
  try {
    const body = gzipSync(await readFile(file));
    response.writeHead(200, { 'Content-Encoding': 'gzip', 'Content-Type': mime[extname(file)] || 'application/octet-stream', 'Content-Length': body.length });
    response.end(body);
  } catch {
    response.writeHead(404).end();
  }
});
const browser = await chromium.launch();
try {
  await new Promise(done => server.listen(0, '127.0.0.1', done));
  for (const route of routes) {
    const page = await browser.newPage({ viewport: { width: 360, height: 640 }, isMobile: true, hasTouch: true });
    const cdp = await page.context().newCDPSession(page);
    await cdp.send('Network.enable');
    await cdp.send('Network.emulateNetworkConditions', { offline: false, latency: 150, downloadThroughput: 1600000 / 8, uploadThroughput: 750000 / 8 });
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: 6 });
    await page.addInitScript(() => {
      new PerformanceObserver(list => {
        window.lastPaint = Math.round(list.getEntries().at(-1).startTime);
      }).observe({ type: 'largest-contentful-paint', buffered: true });
    });
    const response = await page.goto('http://127.0.0.1:' + server.address().port + route, { waitUntil: 'networkidle' });
    if (!response.ok()) throw new Error('Cannot load ' + route);
    await page.locator('main h1').first().waitFor();
    await page.evaluate(() => new Promise(done => requestAnimationFrame(() => requestAnimationFrame(done))));
    const [lcp, bytes, requests] = await page.evaluate(() => {
      const resources = performance.getEntriesByType('resource');
      return [window.lastPaint, resources.reduce((n, e) => n + e.encodedBodySize, 0), resources.length + 1];
    });
    console.log(route, lcp, 'ms LCP,', bytes, 'compressed resource bytes,', requests, 'requests including document');
    if (!lcp || lcp > 2500) process.exitCode = 1;
    await page.close();
  }
} finally {
  await browser.close();
  server.close();
}
