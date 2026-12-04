import fs from 'node:fs';
import path from 'node:path';
import { execSync } from 'node:child_process';

const proj = fs.readdirSync('projects').filter((d) => d.startsWith('proj-')).sort().pop();
if (!proj) { console.error('[audio] no project'); process.exit(1); }

const projDir = path.resolve('projects', proj);
const voice = process.env.TTS_VOICE ?? 'egyptian-female';
const rate = process.env.TTS_RATE ?? '-8%';
const pitch = process.env.TTS_PITCH ?? '+0Hz';

console.log(`[audio] voice=${voice} rate=${rate} pitch=${pitch}`);
try {
  execSync(`python3 scripts/tts_arabic.py "${projDir}" "${voice}" "${rate}" "${pitch}"`, { stdio: 'inherit' });
  console.log('[audio] done');
} catch (e) {
  console.error('[audio] TTS failed');
  process.exit(1);
}
