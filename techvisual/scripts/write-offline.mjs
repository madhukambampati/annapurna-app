// Build step (called by prerender.mjs): write dist/techvisual-offline.js, the
// opt-in offline service worker, with a content-hashed cache name and the list
// of public files to cache. See ARCHITECTURE.md → "Offline download".
import { createHash } from 'node:crypto';
import { readdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { gzipSync } from 'node:zlib';

// The worker keeps each file compressed (see pack() in offline-worker.js), so
// this is the space the download takes. Older browsers keep the originals.
export const OFFLINE_MAX_BYTES = 5 * 1024 * 1024;
export const OFFLINE_MAX_UNPACKED = 12 * 1024 * 1024;

export async function writeOffline(root, dist, art) {
  const worker = await readFile(join(root, 'scripts/offline-worker.js'), 'utf8');
  const list = async (dir) => (await readdir(join(dist, dir))).map((name) => `${dir}/${name}`);
  const assets = (await list('assets')).filter((file) => !/^assets\/(tutor\.worker-|wllama-.*\.wasm$)/.test(file));
  // The two responsive hero images depict the same diagram. Keep just the
  // compact version in the opt-in pack, even on a high-density display.
  const offlineAssets = assets.filter(file => '/' + file !== art.large);
  if (!offlineAssets.includes(art.small.slice(1))) throw new Error('Missing offline diagram');
  const files = [
    'index.html', 'favicon.svg', 'theme-init.js', 'manifest.webmanifest',
    ...(await list('icons')), ...offlineAssets, ...(await list('starters')),
  ];
  const paths = files.map((f) => (f === 'index.html' ? '/' : `/${f}`));
  const hash = createHash('sha256').update(JSON.stringify(art)).update(worker).update(JSON.stringify(paths));
  let bytes = 0;
  let unpacked = 0;
  for (const name of files) {
    const file = await readFile(join(dist, name));
    hash.update(file);
    unpacked += file.length;
    bytes += Math.min(file.length, gzipSync(file).length);
  }
  if (bytes > OFFLINE_MAX_BYTES) throw new Error(`Offline download exceeds ${OFFLINE_MAX_BYTES} bytes (${bytes} bytes)`);
  if (unpacked > OFFLINE_MAX_UNPACKED) throw new Error(`Uncompressed offline files exceed ${OFFLINE_MAX_UNPACKED} bytes (${unpacked} bytes)`);
  const version = hash.digest('hex').slice(0, 20);
  await writeFile(join(dist, 'techvisual-offline.js'), `const OFFLINE_CACHE = 'techvisual-offline-${version}';\nconst OFFLINE_PATHS = ${JSON.stringify(paths)};\nconst OFFLINE_ART = ${JSON.stringify(art)};\n${worker}`);
  return { files: files.length, bytes, unpacked };
}
