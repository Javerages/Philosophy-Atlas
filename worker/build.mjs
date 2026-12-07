import { mkdir, readFile, writeFile } from 'node:fs/promises';
const projectRoot = new URL('../', import.meta.url);
const readSourceFile = (file) => readFile(new URL(file, projectRoot), 'utf8');
const assetContentTypes = {
  'index.html': 'text/html',
  'style.css': 'text/css',
  'catalog.js': 'text/javascript',
  'd3.min.js': 'text/javascript',
  'D3-LICENSE.txt': 'text/plain',
  'completion.js': 'text/javascript',
  'app.js': 'text/javascript',
  'library.js': 'text/javascript',
  'database.js': 'text/javascript',
  'map-image.js': 'text/javascript'
};
const assets = Object.fromEntries(
  await Promise.all(
    Object.entries(assetContentTypes).map(async ([file, type]) => [
      '/' + file,
      [type + '; charset=utf-8', await readSourceFile('dist/' + file)]
    ])
  )
);
assets['/'] = assets['/index.html'];
const sharedCompletionSource = (
  await readSourceFile('dist/completion.js')
).split('async function completeConcept')[0];
const workerSource = await readSourceFile('worker/index.mjs');
await mkdir(new URL('dist/server/', projectRoot), { recursive: true });
await writeFile(
  new URL('dist/server/index.js', projectRoot),
  'const assets = ' +
    JSON.stringify(assets) +
    ';\n' +
    sharedCompletionSource +
    workerSource
);
