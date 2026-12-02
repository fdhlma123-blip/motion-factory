#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';

const allowed = ['MIT','ISC','Apache-2.0','BSD-2-Clause','BSD-3-Clause','CC0-1.0','OFL-1.1'];
const roots = ['assets/icons','assets/fonts'];
let failed = 0;

for (const root of roots) {
  if (!fs.existsSync(root)) continue;
  for (const dir of fs.readdirSync(root)) {
    const p = path.join(root, dir, 'LICENSE');
    const p2 = path.join(root, dir, 'LICENSE.md');
    const file = fs.existsSync(p) ? p : (fs.existsSync(p2) ? p2 : null);
    if (!file) {
      console.warn(`[warn] no LICENSE in ${root}/${dir}`);
      continue;
    }
    const txt = fs.readFileSync(file, 'utf8').toLowerCase();
    const ok = allowed.some(l => txt.includes(l.toLowerCase()) || txt.includes(l.toLowerCase().replace('-',' ')));
    console.log(`${ok ? 'OK ' : 'BAD'} ${root}/${dir}`);
    if (!ok) failed++;
  }
}
if (failed) { console.error(`[fail] ${failed} asset(s) with unrecognized license`); process.exit(1); }
console.log('[done] licenses validated');
