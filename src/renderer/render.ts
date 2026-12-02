import fs from 'node:fs';
import path from 'node:path';

const mode = process.argv.includes('--mode') ? process.argv[process.argv.indexOf('--mode') + 1] : 'preview';
const proj = fs.readdirSync('projects').filter(d => d.startsWith('proj-')).sort().pop();
if (!proj) { console.error('no project'); process.exit(1); }
const dir = path.join('projects', proj, 'output');
fs.mkdirSync(dir, { recursive: true });
fs.writeFileSync(path.join(dir, `${mode}.placeholder.txt`),
  `Render mode=${mode}\nReplace with actual Remotion/Motion Canvas render.\n`);
console.log('[renderer]', mode, 'placeholder in', dir);
