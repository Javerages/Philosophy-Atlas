import { mkdir, readFile, writeFile } from 'node:fs/promises';
const root = new URL('../', import.meta.url);
const read = file => readFile(new URL(file, root), 'utf8');
const files = {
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
const assets = Object.fromEntries(await Promise.all(Object.entries(files).map(async ([file, type]) => [
  '/' + file, [type + '; charset=utf-8', await read('dist/' + file)]
])));
assets['/'] = assets['/index.html'];
const shared = (await read('dist/completion.js')).split('async function completeConcept')[0];
const worker = await read('worker/index.mjs');
await mkdir(new URL('dist/server/', root), { recursive: true });
await writeFile(new URL('dist/server/index.js', root), 'const assets = ' + JSON.stringify(assets) + ';\n' + shared + worker);
