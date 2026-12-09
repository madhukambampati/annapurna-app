// Build step (called by prerender.mjs): write dist/techvisual-offline.js, the
// opt-in offline service worker, with a content-hashed cache name and the list
// of public files to cache. See ARCHITECTURE.md → "Offline download".
import { createHash } from 'node:crypto';
import { readdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

export const OFFLINE_MAX_BYTES = 8 * 1024 * 1024;

export async function writeOffline(root, dist) {
  const worker = await readFile(join(root, 'scripts/offline-worker.js'), 'utf8');
  const list = async (dir) => (await readdir(join(dist, dir))).map((name) => `${dir}/${name}`);
  const assets = (await list('assets')).filter((file) => !/^assets\/(tutor\.worker-|wllama-.*\.wasm$)/.test(file));
  const files = ['index.html', 'favicon.svg', 'theme-init.js', ...assets, ...(await list('starters'))];
  const paths = files.map((f) => (f === 'index.html' ? '/' : `/${f}`));
  const hash = createHash('sha256').update(worker).update(JSON.stringify(paths));
  let bytes = 0;
  for (const name of files) {
    const file = await readFile(join(dist, name));
    hash.update(file);
    bytes += file.length;
  }
  if (bytes > OFFLINE_MAX_BYTES) throw new Error(`Offline download exceeds ${OFFLINE_MAX_BYTES} bytes (${bytes} bytes)`);
  const version = hash.digest('hex').slice(0, 20);
  await writeFile(join(dist, 'techvisual-offline.js'), `const OFFLINE_CACHE = 'techvisual-offline-${version}';\nconst OFFLINE_PATHS = ${JSON.stringify(paths)};\n${worker}`);
  return { files: files.length, bytes };
}
