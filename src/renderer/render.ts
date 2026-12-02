import fs from 'node:fs';
import path from 'node:path';
import { execSync } from 'node:child_process';

const mode = process.argv.includes('--mode')
  ? process.argv[process.argv.indexOf('--mode') + 1]
  : 'preview';

const proj = fs.readdirSync('projects').filter((d) => d.startsWith('proj-')).sort().pop();
if (!proj) { console.error('[renderer] no project'); process.exit(1); }

const projDir = path.resolve('projects', proj);
const outDir = path.join(projDir, 'output');
fs.mkdirSync(outDir, { recursive: true });

const timeline = JSON.parse(fs.readFileSync(path.join(projDir, 'timeline.json'), 'utf8'));
const brief = JSON.parse(fs.readFileSync(path.join(projDir, 'brief.json'), 'utf8'));

const accent =
  brief.tone === 'promo' ? '#f97316' :
  brief.tone === 'explainer' ? '#22d3ee' :
  brief.tone === 'comparison' ? '#a855f7' : '#10b981';

const FPS = 30;
const totalFrames = Math.round(timeline.total * FPS);

const propsFile = path.join(projDir, 'remotion-props.json');
fs.writeFileSync(propsFile, JSON.stringify({
  scenes: timeline.scenes,
  title: brief.idea.slice(0, 80),
  accent,
  totalFrames,
}, null, 2));

const outFile = path.join(outDir, mode === 'preview' ? 'preview.mp4' : 'final.mp4');
const scale = mode === 'preview' ? '0.5' : '1';
const concurrency = mode === 'preview' ? '4' : '2';

const cmd = [
  'npx remotion render',
  'src/renderer/remotion/index.ts',
  'Main',
  outFile,
  `--props=${propsFile}`,
  `--scale=${scale}`,
  `--concurrency=${concurrency}`,
  '--codec=h264',
  '--overwrite',
].join(' ');

console.log(`[renderer] mode=${mode} duration=${timeline.total}s (${totalFrames} frames)`);
console.log('[renderer] running:', cmd);
try {
  execSync(cmd, { stdio: 'inherit', cwd: process.cwd() });
  if (!fs.existsSync(outFile)) { console.error('[renderer] output missing'); process.exit(1); }
  console.log('[renderer] done:', outFile);
} catch (e) {
  console.error('[renderer] failed');
  process.exit(1);
}
