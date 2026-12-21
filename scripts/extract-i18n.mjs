// Collects every t('…') / t("…") string under src/ into src/i18n/en.json (key = English text).
import { readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const root = new URL('../src', import.meta.url).pathname;
const out = join(root, 'i18n/en.json');
// t('…') calls, plus literal label/hint/title/description props and catalog fields (translated at render time).
const res = [
  /\bt\(\s*(['"])((?:\\.|(?!\1).)*)\1/g,
  /\b(?:label|hint|title|description)=(['"])((?:\\.|(?!\1).)*)\1/g,
  /\b(?:title|description|name):\s*(['"])((?:\\.|(?!\1).)*)\1/g,
];

const files = [];
(function walk(dir) {
  for (const f of readdirSync(dir)) {
    const p = join(dir, f);
    if (statSync(p).isDirectory()) walk(p);
    else if (/\.(tsx?|jsx?)$/.test(f)) files.push(p);
  }
})(root);

const keys = new Set();
for (const f of files) {
  if (f.endsWith('.test.ts') || f.includes('/seed/')) continue;
  const src = readFileSync(f, 'utf8');
  for (const re of res)
    for (const m of src.matchAll(re)) if (m[2].trim()) keys.add(m[2].replace(/\\(['"])/g, '$1'));
}

const sorted = Object.fromEntries([...keys].sort().map((k) => [k, k]));
writeFileSync(out, JSON.stringify(sorted, null, 2) + '\n');
console.log(`i18n: ${keys.size} keys -> ${out}`);
