import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { copyFile, cp, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import { build } from 'esbuild';
import QRCode from 'qrcode';
import sharp from 'sharp';

const root = 'https://pwa.wlkr.si/';
await rm('dist', { recursive: true, force: true });
await cp('public', 'dist', { recursive: true });
const fonts = 'node_modules/@fontsource-variable/geist/';
await copyFile(`${fonts}files/geist-latin-wght-normal.woff2`, 'dist/geist.woff2');
await copyFile(`${fonts}LICENSE`, 'dist/geist-license.txt');

const icon = await readFile('public/icon.svg', 'utf8');
const square = icon
  .replace('rx="114"', '')
  .replace('<g fill="#fff">', '<g fill="#fff" transform="translate(40.96 40.96) scale(.84)">');
for (const [file, size, svg] of [
  ['icon-192', 192, icon],
  ['icon-512', 512, icon],
  ['apple-touch-icon', 180, square],
  ['maskable', 512, square],
]) {
  await sharp(Buffer.from(svg)).resize(size).png().toFile(`dist/${file}.png`);
}
await sharp('art/landing.png')
  .resize({ width: 824, withoutEnlargement: true })
  .webp({ quality: 84 })
  .toFile('dist/landing.webp');
await sharp('art/valley.png')
  .resize({ width: 1296, withoutEnlargement: true })
  .webp({ quality: 85 })
  .toFile('dist/valley.webp');
await sharp('art/valley.png').resize(1200, 630).jpeg({ quality: 89, mozjpeg: true }).toFile('dist/share.jpg');
await QRCode.toFile('dist/phone.svg', root, {
  type: 'svg',
  errorCorrectionLevel: 'Q',
  margin: 4,
  color: { dark: '#201e1c', light: '#ffffff' },
});

const result = await build({
  entryPoints: ['src/main.ts', 'src/guide.css'],
  entryNames: '[name]-[hash]',
  outdir: 'dist',
  bundle: true,
  minify: true,
  target: ['safari15', 'chrome95', 'firefox100'],
  external: ['/*.woff2', '/*.webp', '/*.svg'],
  metafile: true,
});
const outputs = Object.keys(result.metafile.outputs);
const asset = (ext) => outputs.find((path) => path.endsWith(ext)).slice('dist'.length);
const html = (await readFile('public/index.html', 'utf8'))
  .replace('GUIDE_SCRIPT', asset('.js'))
  .replace('GUIDE_STYLE', asset('.css'));
await writeFile('dist/index.html', html);
await writeFile(
  'dist/embed.html',
  html
    .replace('<body>', '<body class="embed">')
    .replace(/<!-- standalone:start -->[\s\S]*?<!-- standalone:end -->/g, '')
    .replace('<title>PWA Guide</title>', '<title>Install instructions</title>'),
);

const shell = ['/'];
const digest = createHash('sha256');
const assets = {};
for (const file of (await readdir('dist')).sort()) {
  const bytes = await readFile(`dist/${file}`);
  digest.update(file).update(bytes);
  if (file !== '_headers' && file !== 'sw.js') {
    assets[`/${file}`] = createHash('sha256').update(bytes).digest('hex');
    if (!['embed.html', 'index.html', 'share.jpg', 'geist-license.txt'].includes(file))
      shell.push(`/${file}`);
  }
}
const version = digest.digest('hex').slice(0, 16);
const worker = (await readFile('public/sw.js', 'utf8'))
  .replace('__VERSION__', version)
  .replace(/\/\*__SHELL__\*\/\s*\[\]/, JSON.stringify(shell));
if (!worker.includes('"/manifest.webmanifest"')) throw new Error('Offline shell was not populated.');
await writeFile('dist/sw.js', worker);
assets['/sw.js'] = createHash('sha256').update(worker).digest('hex');
let commit = 'local';
try {
  const git = (...args) =>
    execFileSync('git', args, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();
  if (!git('status', '--porcelain')) commit = git('rev-parse', 'HEAD');
} catch {
  /* Uncommitted local preview. */
}
await writeFile('dist/build-info.json', `${JSON.stringify({ commit, version, assets }, null, 2)}\n`);
console.log('Built PWA Guide', commit, version, shell.length, 'offline resources');
