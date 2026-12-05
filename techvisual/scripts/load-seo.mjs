// Bundle src/seo/pages.ts for Node with Vite (so it can use the app's
// TypeScript, JSON and import.meta.glob) and import it.
import { rm } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { build } from 'vite';

export const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');

export async function loadSeo() {
  const out = join(root, 'node_modules/.cache/techvisual-seo');
  await build({
    root,
    logLevel: 'warn',
    build: { ssr: 'src/seo/pages.ts', outDir: out, emptyOutDir: true, rollupOptions: { output: { entryFileNames: 'pages.mjs' } } },
  });
  const mod = await import(pathToFileURL(join(out, 'pages.mjs')).href);
  await rm(out, { recursive: true, force: true });
  return mod;
}
