import { mkdir, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import { build } from 'esbuild';

const project = new URL('../', import.meta.url);
const assets = new URL('assets/', project);
const output = new URL('dist/', project);
await mkdir(output, {recursive: true});

const bundle = await build({
  entryPoints: ['src/main.js'],
  bundle: true,
  format: 'iife',
  minify: true,
  target: ['chrome105', 'safari16', 'firefox108'],
  write: false,
  outdir: 'dist',
  loader: {'.woff': 'dataurl', '.woff2': 'dataurl', '.svg': 'text'},
  legalComments: 'eof',
});

let exhibit = await readFile(new URL('index.html', project), 'utf8');
for (const file of await readdir(assets)) {
  if (!file.endsWith('.webp')) continue;
  const asset = await readFile(new URL(file, assets));
  exhibit = exhibit.replaceAll(`./assets/${file}`, `data:image/webp;base64,${asset.toString('base64')}`);
}
const css = bundle.outputFiles.find(file => file.path.endsWith('.css')).text;
const js = bundle.outputFiles.find(file => file.path.endsWith('.js')).text;
exhibit = exhibit.replace('</head>', () => `<style>${css}</style></head>`);
exhibit = exhibit.replace('<script type="module" src="/src/main.js"></script>', () => `<script>${js.replace(/<\/script/gi, '<\\/script')}</script>`);

const licenses = await Promise.all([
  ['Lucide', 'assets/icons/LICENSE'],
  ['Manrope', 'node_modules/@fontsource-variable/manrope/LICENSE'],
  ['Anime.js', 'node_modules/animejs/LICENSE.md'],
  ['Three.js', 'node_modules/three/LICENSE'],
  ['ThreeUI Community', 'src/threeui/LICENSE'],
].map(async ([name, path]) => `${name}\n${await readFile(new URL(path, project), 'utf8')}`));

await Promise.all([
  writeFile(new URL('THIRD-PARTY.txt', output), licenses.join('\n\n')),
  writeFile(new URL('index.html', output), exhibit),
  writeFile(new URL('.nojekyll', output), ''),
  rm(new URL('lore.html', output), {force: true}),
  rm(new URL('talk.html', output), {force: true}),
]);
console.log(`Built the self-contained exhibition (${(Buffer.byteLength(exhibit) / 1024 / 1024).toFixed(2)} MiB).`);
