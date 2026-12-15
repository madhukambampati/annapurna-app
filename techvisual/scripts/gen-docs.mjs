// Write the catalogue docs (see src/docs/catalogueDocs.ts) to the project root.
import { rm, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { build } from 'vite';
import { root } from './load-seo.mjs';

const out = join(root, 'node_modules/.cache/techvisual-docs');
await build({ root, logLevel: 'warn', build: { ssr: 'src/docs/catalogueDocs.ts', outDir: out, emptyOutDir: true, rollupOptions: { output: { entryFileNames: 'docs.mjs' } } } });
const { CATALOGUE_DOCS, studyLinks, labIndex, lessonQuestions, progressIndex } = await import(pathToFileURL(join(out, 'docs.mjs')).href);
await writeFile(join(root, 'src/data/progressIndex.json'), progressIndex());
await writeFile(join(root, 'src/data/studyLinks.json'), studyLinks());
await writeFile(join(root, 'src/data/lessonQuestions.json'), lessonQuestions());
await writeFile(join(root, 'src/data/labIndex.json'), labIndex());
for (const [file, make] of Object.entries(CATALOGUE_DOCS)) {
  await writeFile(join(root, file), make());
  console.log(`wrote ${file}`);
}
await rm(out, { recursive: true, force: true });
