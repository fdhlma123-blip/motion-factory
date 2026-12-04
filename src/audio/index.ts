import fs from 'node:fs';
import path from 'node:path';
import { execSync } from 'node:child_process';

const proj = fs.readdirSync('projects').filter((d) => d.startsWith('proj-')).sort().pop();
if (!proj) { console.error('[audio] no project'); process.exit(1); }
const projDir = path.resolve('projects', proj);

const engine = (process.env.TTS_ENGINE ?? 'silma').toLowerCase();
const speed  = process.env.TTS_SPEED ?? '1.0';
const nfe    = process.env.TTS_NFE ?? '16';
const voice  = process.env.TTS_VOICE ?? 'egyptian-female';
const rate   = process.env.TTS_RATE ?? '-8%';
const pitch  = process.env.TTS_PITCH ?? '+0Hz';

const runSilma = () =>
  execSync(`python3 scripts/tts_silma.py "${projDir}" ${speed} ${nfe}`, { stdio: 'inherit' });

const runEdge = () =>
  execSync(`python3 scripts/tts_arabic.py "${projDir}" "${voice}" "${rate}" "${pitch}"`, { stdio: 'inherit' });

console.log(`[audio] engine=${engine} (silma: speed=${speed}, nfe_step=${nfe})`);

if (engine === 'silma') {
  try {
    runSilma();
    console.log('[audio] SILMA OK');
  } catch (e) {
    console.error('[audio] SILMA failed — falling back to edge-tts');
    runEdge();
  }
} else {
  runEdge();
}
