import { readFile, writeFile } from 'node:fs/promises';

const root = new URL('../', import.meta.url);
const dist = new URL('dist/', root);
const scriptTag = /<script type="module" crossorigin src="\/([^"]+)"><\/script>/;
const styleTag = /<link rel="stylesheet" crossorigin href="\/([^"]+)">/;
const html = await readFile(new URL('index.html', dist), 'utf8');
const script = html.match(scriptTag)?.[1];
const style = html.match(styleTag)?.[1];
if (!script || !style) throw new Error('Missing JavaScript or stylesheet from the Vite output');

const [js, css] = await Promise.all([script, style].map((file) => readFile(new URL(file, dist), 'utf8')));
const preview = html
  .replace(scriptTag, () => `<script>globalThis.portfolioPreviewBase="./public/"</script>
    <script type="module">${js.replace(/<\/script/gi, '<\\/script')}</script>`)
  .replace(styleTag, () => `<style>${css}</style>`);

await writeFile(new URL('portfolio-preview.html', root), preview);
console.log('portfolio-preview.html reads media on demand from ./public/media/');
