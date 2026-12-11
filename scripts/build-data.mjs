// Rebuilds assets/data.js from the tables in data/*.json.
// Run after editing any table: node scripts/build-data.mjs
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, dirname, basename } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const dir = join(root, 'data');
const data = {};
for (const f of readdirSync(dir).filter((f) => f.endsWith('.json')).sort()) {
  data[basename(f, '.json')] = JSON.parse(readFileSync(join(dir, f), 'utf8'));
}
writeFileSync(
  join(root, 'assets', 'data.js'),
  '// Generated from data/*.json by scripts/build-data.mjs. Every table comes from the Nigeria AI Landscape Report 2026.\n' +
    'window.NG_DATA = ' + JSON.stringify(data) + ';\n'
);
console.log('assets/data.js written with', Object.keys(data).length, 'tables');
