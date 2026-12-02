import fs from 'node:fs';
import path from 'node:path';

const proj = fs.readdirSync('projects').filter(d => d.startsWith('proj-')).sort().pop();
if (!proj) { console.error('no project'); process.exit(1); }
const dir = path.join('projects', proj, 'audio');

// Placeholder: في الإنتاج الفعلي، استدعِ OmniVoice + MusicGen + genny هنا.
fs.writeFileSync(path.join(dir, 'README.txt'),
  'Audio pipeline placeholder.\nReplace with OmniVoice (TTS) + MusicGen (music) + genny (SFX).\n');
console.log('[audio] placeholder written to', dir);
