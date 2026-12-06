import { createHash } from 'node:crypto';
import { readdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

export async function writeOffline(root, dist, pages) {
  const worker = await readFile(join(root, 'scripts/offline-worker.js'), 'utf8');
  const assets = (await readdir(join(dist, 'assets'))).map((name) => `assets/${name}`);
  const starters = (await readdir(join(dist, 'starters'))).map((name) => `starters/${name}`);
  const assetsAndStarters = [...assets, ...starters].sort();
  const files = ['index.html', ...pages.map(({ file }) => file), ...assetsAndStarters];
  const paths = ['/', ...pages.map(({ path }) => path), ...assetsAndStarters.map((name) => `/${name}`)];
  const hash = createHash('sha256').update(worker).update(JSON.stringify(paths));
  let bytes = 0;
  for (const name of files) {
    const file = await readFile(join(dist, name));
    hash.update(file);
    bytes += file.length;
  }
  if (bytes > 5 * 1024 * 1024) throw new Error(`Offline snapshot exceeds 5 MiB (${bytes} bytes)`);
  const version = hash.digest('hex').slice(0, 20);
  await writeFile(join(dist, 'techvisual-offline.js'),
    `const OFFLINE_CACHE = 'techvisual-offline-${version}';\nconst OFFLINE_PATHS = ${JSON.stringify(paths)};\n${worker}`);
}
