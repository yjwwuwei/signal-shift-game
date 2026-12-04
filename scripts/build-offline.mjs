import { readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';

const read = (name) => readFile(new URL('../' + name, import.meta.url), 'utf8');
const [html, css, targets, engine, game] = await Promise.all(
  ['index.html', 'style.css', 'targets.mjs', 'round.mjs', 'game.mjs'].map(read),
);
const withoutModules = (code) => code
  .replace(/^import .*;\n/gm, '')
  .replace(/^export (?=function )/gm, '');
const out = resolve(process.argv[2] ?? 'Signal-Shift.html');
const inlined = html
  .replace('<link rel="stylesheet" href="./style.css">', () => '<style>\n' + css + '</style>')
  .replace('<script type="module" src="./game.mjs"></script>', () =>
    '<script>\n(() => {\n' + [targets, engine, game].map(withoutModules).join('\n') + '\n})();\n</script>');
await writeFile(out, inlined);
console.log(out);
