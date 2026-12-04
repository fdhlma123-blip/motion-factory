import fs from 'node:fs';
import path from 'node:path';
import { execSync } from 'node:child_process';

const proj = fs.readdirSync('projects').filter((d) => d.startsWith('proj-')).sort().pop();
if (!proj) { console.error('[audio] no project'); process.exit(1); }
const projDir = path.resolve('projects', proj);

const engine = (process.env.TTS_ENGINE ?? 'supertonic').toLowerCase();
const voice  = process.env.TTS_VOICE ?? 'F1';
const speed  = process.env.TTS_SPEED ?? '1.0';
const steps  = process.env.TTS_STEPS ?? '8';
const useWhisper = process.env.USE_WHISPER ?? '0';

const runSupertonic = () =>
  execSync(`python3 scripts/tts_supertonic.py "${projDir}" "${voice}" ${speed} ${steps}`, {
    stdio: 'inherit',
    env: { ...process.env, USE_WHISPER: useWhisper },
  });

const runEdge = () =>
  execSync(
    `python3 scripts/tts_arabic.py "${projDir}" "${process.env.EDGE_VOICE ?? 'egyptian-female'}" "${process.env.EDGE_RATE ?? '-8%'}" "${process.env.EDGE_PITCH ?? '+0Hz'}"`,
    { stdio: 'inherit' }
  );

console.log(`[audio] engine=${engine} voice=${voice} speed=${speed} steps=${steps} whisper=${useWhisper}`);

if (engine === 'supertonic') {
  try {
    runSupertonic();
    console.log('[audio] Supertonic OK');
  } catch (e) {
    console.error('[audio] Supertonic failed — falling back to edge-tts');
    runEdge();
  }
} else {
  runEdge();
}
