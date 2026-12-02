import fs from 'node:fs';
import path from 'node:path';

const mode = process.argv.includes('--mode') ? process.argv[process.argv.indexOf('--mode') + 1] : 'preview';
const proj = fs.readdirSync('projects').filter(d => d.startsWith('proj-')).sort().pop();
if (!proj) { console.error('no project'); process.exit(1); }
const dir = path.join('projects', proj, 'output');
const marker = path.join(dir, `${mode}.placeholder.txt`);
if (!fs.existsSync(marker)) { console.error('[qa] missing render output'); process.exit(1); }
fs.writeFileSync(path.join(dir, `${mode}.qa.json`), JSON.stringify({ mode, ok: true, ts: Date.now() }, null, 2));
console.log('[qa] passed for', mode);
