import fs from 'node:fs';
import path from 'node:path';

const proj = fs.readdirSync('projects').filter((d) => d.startsWith('proj-')).sort().pop();
if (!proj) { console.error('[storyboard] no project'); process.exit(1); }

const timeline = path.join('projects', proj, 'timeline.json');
if (!fs.existsSync(timeline)) {
  console.error('[storyboard] timeline.json missing — TTS must run first');
  process.exit(1);
}

const t = JSON.parse(fs.readFileSync(timeline, 'utf8'));
console.log(`[storyboard] timeline from audio: ${t.total}s, ${t.scenes.length} scenes`);
for (const s of t.scenes) {
  console.log(`  scene ${s.id} (${s.type}): ${s.start}s → ${s.end}s (${s.duration}s)`);
}
