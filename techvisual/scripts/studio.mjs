// Regenerate the small route/search index without shipping audit notes or experiment runtimes.
import { mkdir, rm, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { build } from 'vite';

const outDir=resolve('node_modules/.cache/studio-index');
await mkdir(outDir,{recursive:true});
try {
  await build({logLevel:'warn',build:{ssr:'src/studio/inventory.ts',outDir,emptyOutDir:true,
    rollupOptions:{output:{entryFileNames:'index.mjs'}}}});
  const {catalog,experiments,coverage,lessonBridges,progressIds}=await import(pathToFileURL(resolve(outDir,'index.mjs')).href);
  const write=(path,value)=>writeFile(path,JSON.stringify(value,null,2)+'\n');
  await write('src/studio/catalog.json',catalog());
  await write('src/studio/bridges.json',lessonBridges());
  await write('src/studio/ids.json',progressIds);
  console.log(experiments.length,'modules');
  if(process.argv.includes('--sources')){
    await write(process.argv.at(-1),[...new Set(experiments.flatMap(e=>e.sources.map(s=>s[1])))]);
  }
  const rows=coverage();
  if(rows.length)await write('CURRICULUM_COVERAGE.json',rows);
  console.log(rows.length,'audit records');
}finally{
  await rm(outDir,{recursive:true,force:true});
}
