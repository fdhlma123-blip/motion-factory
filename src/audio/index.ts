import fs from 'node:fs';
import path from 'node:path';
import { execSync } from 'node:child_process';

const proj = fs.readdirSync('projects').filter((d) => d.startsWith('proj-')).sort().pop();
if (!proj) { console.error('[audio] no project'); process.exit(1); }

const projDir = path.resolve('projects', proj);
const brief = JSON.parse(fs.readFileSync(path.join(projDir, 'brief.json'), 'utf8'));

// اختر الصوت حسب الجمهور (افتراضي: سعودي ذكر)
const voiceKey = process.env.TTS_VOICE ?? 'saudi-male';

console.log(`[audio] generating Arabic TTS with voice=${voiceKey}`);
try {
  execSync(`python3 scripts/tts_arabic.py "${projDir}" ${voiceKey}`, { stdio: 'inherit' });
  console.log('[audio] done');
} catch (e) {
  console.error('[audio] TTS failed');
  process.exit(1);
}
