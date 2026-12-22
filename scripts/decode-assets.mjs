// Assets binários (camadas do hero e stills) são versionados em base64 em
// assets/ e decodificados para public/ antes do build/dev.
import {mkdirSync, readdirSync, readFileSync, statSync, writeFileSync} from 'node:fs';
import {dirname, join, relative} from 'node:path';
import {fileURLToPath} from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const srcDir = join(root, 'assets');
const outDir = join(root, 'public');

function walk(dir) {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? walk(path) : [path];
  });
}

for (const file of walk(srcDir)) {
  if (!file.endsWith('.b64')) continue;
  const rel = relative(srcDir, file).replace(/\.b64$/, '');
  const out = join(outDir, rel);
  mkdirSync(dirname(out), {recursive: true});
  writeFileSync(out, Buffer.from(readFileSync(file, 'utf8').replace(/\s/g, ''), 'base64'));
}
console.log('assets decodificados para public/');
