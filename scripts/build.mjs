import { createHash } from 'node:crypto';
import { copyFile, mkdir, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import { build } from 'esbuild';

const project = new URL('../', import.meta.url);
const assets = new URL('assets/', project);
const output = new URL('dist/', project);
const outputAssets = new URL('assets/', output);
const offline = new URL('.offline/', project);
await Promise.all([
  mkdir(outputAssets, {recursive: true}),
  mkdir(offline, {recursive: true}),
]);

const bundle = await build({
  entryPoints: ['src/main.js'],
  bundle: true,
  format: 'iife',
  minify: true,
  define: {'process.env.NODE_ENV': '"production"'},
  target: ['chrome105', 'safari16', 'firefox108'],
  write: false,
  outdir: 'dist',
  loader: {'.woff': 'dataurl', '.woff2': 'dataurl', '.svg': 'text'},
  legalComments: 'eof',
});
const css = bundle.outputFiles.find(file => file.path.endsWith('.css')).text;
const js = bundle.outputFiles.find(file => file.path.endsWith('.js')).text;
const codeName = (text, extension) => `exhibition-${createHash('sha256').update(text).digest('hex').slice(0, 10)}.${extension}`;
const cssFile = codeName(css, 'css');
const jsFile = codeName(js, 'js');

const sourceHTML = await readFile(new URL('index.html', project), 'utf8');
const entry = '<script type="module" src="/src/main.js"></script>';
const onlineHTML = sourceHTML.replace('</head>', `<link rel="stylesheet" href="./assets/${cssFile}"></head>`)
  .replace(entry, `<script defer src="./assets/${jsFile}"></script>`);

let offlineHTML = sourceHTML;
const images = (await readdir(assets)).filter(file => file.endsWith('.webp') && sourceHTML.includes(`./assets/${file}`));
for (const file of images) {
  const asset = await readFile(new URL(file, assets));
  offlineHTML = offlineHTML.replaceAll(`./assets/${file}`, `data:image/webp;base64,${asset.toString('base64')}`);
}
offlineHTML = offlineHTML.replace('</head>', () => `<style>${css}</style></head>`)
  .replace(entry, () => `<script>${js.replace(/<\/script/gi, '<\\/script')}</script>`);

const licenses = (await Promise.all([
  ['Lucide', 'assets/icons/LICENSE'],
  ['Manrope', 'node_modules/@fontsource-variable/manrope/LICENSE'],
  ['Anime.js', 'node_modules/animejs/LICENSE.md'],
  ['Three.js', 'node_modules/three/LICENSE'],
  ['ThreeUI Community', 'src/threeui/LICENSE'],
  ['React', 'node_modules/react/LICENSE'],
  ['React DOM', 'node_modules/react-dom/LICENSE'],
  ['Remotion and Remotion Player', 'src/REMOTION-LICENSE.md'],
].map(async ([name, path]) => `${name}\n${await readFile(new URL(path, project), 'utf8')}`))).join('\n\n');

const oldBundles = (await readdir(outputAssets))
  .filter(file => /^exhibition-[0-9a-f]{10}\.(css|js)$/.test(file) && file !== cssFile && file !== jsFile);
await Promise.all([
  ...images.map(file => copyFile(new URL(file, assets), new URL(file, outputAssets))),
  ...oldBundles.map(file => rm(new URL(file, outputAssets), {force: true})),
  writeFile(new URL(cssFile, outputAssets), css),
  writeFile(new URL(jsFile, outputAssets), js),
  writeFile(new URL('THIRD-PARTY.txt', output), licenses),
  writeFile(new URL('THIRD-PARTY.txt', offline), licenses),
  writeFile(new URL('index.html', output), onlineHTML),
  writeFile(new URL('index.html', offline), offlineHTML),
  writeFile(new URL('.nojekyll', output), ''),
  rm(new URL('lore.html', output), {force: true}),
  rm(new URL('talk.html', output), {force: true}),
]);
console.log(`Built a ${Math.round(Buffer.byteLength(onlineHTML) / 1024)} KiB web entry and a ${(Buffer.byteLength(offlineHTML) / 1024 / 1024).toFixed(2)} MiB standalone edition.`);
