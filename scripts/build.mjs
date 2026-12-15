import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { copyFile, cp, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import { relative, join } from 'node:path';
import { build } from 'esbuild';
import { zipSync } from 'fflate';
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

const target = ['safari15', 'chrome95', 'firefox100'];
// public/ holds previously published bytes for each SRI pin. Only /v1/ follows the build.
const versionPath = 'v1.0.0/install.js';
const license = await readFile('LICENSE', 'utf8');
const notice = `/*! PWA Guide · https://github.com/wlkr-si/pwa\n${license.trim()}\n*/`;
const common = { bundle: true, target, charset: 'utf8' };
const result = await build({
  ...common,
  entryPoints: ['src/main.ts', 'src/guide.css', 'src/frame.ts', 'src/frame.css'],
  entryNames: '[name]-[hash]',
  outdir: 'dist',
  minify: true,
  external: ['/*.woff2', '/*.webp', '/*.svg'],
  metafile: true,
});

await build({
  ...common,
  entryPoints: ['src/hosted.ts'],
  outfile: 'dist/v1/install.js',
  format: 'iife',
  minify: true,
  banner: { js: notice },
});
await build({
  ...common,
  entryPoints: ['src/offline.ts'],
  outfile: 'dist/install.js',
  format: 'iife',
  loader: { '.css': 'text' },
  banner: {
    js: `${notice}\n/* Self-contained. Load once with <script defer src="/install.js"></script>. */`,
  },
});
// Keep the downloadable starter separate from the guide's own app identity.
const example = { LICENSE: Buffer.from(license), 'install.js': await readFile('dist/install.js') };
for (const file of ['index.html', 'manifest.webmanifest', 'icon.svg', 'README.md']) {
  example[file] = await readFile(`example/${file}`);
}
for (const size of [192, 512]) {
  example[`${size}.png`] = await sharp(example['icon.svg']).resize(size).png().toBuffer();
}
await writeFile('dist/example.zip', zipSync(example, { level: 9, mtime: new Date(2026, 0, 1) }));
const integrity = `sha384-${createHash('sha384')
  .update(await readFile(`dist/${versionPath}`))
  .digest('base64')}`;
const outputs = Object.entries(result.metafile.outputs);
const asset = (source) =>
  outputs.find(([, meta]) => meta.entryPoint === `src/${source}`)[0].slice('dist'.length);
const html = (await readFile('public/index.html', 'utf8'))
  .replace('GUIDE_SCRIPT', asset('main.ts'))
  .replace('GUIDE_STYLE', asset('guide.css'))
  .replace('VERSION_PATH', versionPath)
  .replace('VERSION_INTEGRITY', integrity);
await writeFile('dist/index.html', html);
for (const [route, title] of [
  ['button', 'Get the install button'],
  ['contribute', 'Report a browser screen'],
]) {
  await writeFile(
    `dist/${route}.html`,
    html
      .replace('<title>PWA Guide</title>', `<title>${title} · PWA Guide</title>`)
      .replaceAll('href="https://pwa.wlkr.si/"', `href="https://pwa.wlkr.si/${route}"`)
      .replace('content="https://pwa.wlkr.si/"', `content="https://pwa.wlkr.si/${route}"`),
  );
}
const frame = (await readFile('public/embed.html', 'utf8'))
  .replace('FRAME_SCRIPT', asset('frame.ts'))
  .replace('FRAME_STYLE', asset('frame.css'));
await writeFile('dist/embed.html', frame);

const shell = ['/'];
const digest = createHash('sha256');
const assets = {};
const files = (await readdir('dist', { recursive: true, withFileTypes: true }))
  .filter((f) => f.isFile())
  .map((f) => relative('dist', join(f.parentPath, f.name)))
  .sort();
for (const file of files) {
  const bytes = await readFile(`dist/${file}`);
  digest.update(file).update(bytes);
  if (file !== '_headers' && file !== 'sw.js') {
    assets[`/${file}`] = createHash('sha256').update(bytes).digest('hex');
    if (
      !file.includes('/') &&
      !file.startsWith('frame-') &&
      !file.endsWith('.html') &&
      !['share.jpg', 'geist-license.txt', 'install.js', 'example.zip'].includes(file)
    )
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
  // An extracted source archive may be inside an unrelated Git checkout.
  if (!git('rev-parse', '--show-prefix') && !git('status', '--porcelain')) {
    commit = git('rev-parse', 'HEAD');
  }
} catch {
  /* Uncommitted local preview. */
}
await writeFile('dist/build-info.json', `${JSON.stringify({ commit, version, assets }, null, 2)}\n`);
console.log('Built PWA Guide', commit, version, shell.length, 'offline resources');
