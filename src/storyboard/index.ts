import fs from 'node:fs';
import path from 'node:path';

const proj = fs.readdirSync('projects').filter(d => d.startsWith('proj-')).sort().pop();
if (!proj) { console.error('no project'); process.exit(1); }
const p = path.join('projects', proj);
const sb = JSON.parse(fs.readFileSync(path.join(p, 'storyboard.json'), 'utf8'));
let t = 0;
const timeline = sb.scenes.map((s: any) => {
  const start = t; t += s.duration;
  return { ...s, start, end: t };
});
fs.writeFileSync(path.join(p, 'timeline.json'), JSON.stringify({ total: t, scenes: timeline }, null, 2));
console.log('[storyboard] timeline written, total', t, 's');
