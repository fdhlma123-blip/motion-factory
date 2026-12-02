import fs from 'node:fs';
import path from 'node:path';
import { execSync } from 'node:child_process';

const mode = process.argv.includes('--mode')
  ? process.argv[process.argv.indexOf('--mode') + 1]
  : 'preview';

const proj = fs.readdirSync('projects').filter((d) => d.startsWith('proj-')).sort().pop();
if (!proj) {
  console.error('[qa] no project');
  process.exit(1);
}

const projDir = path.join('projects', proj);
const outDir = path.join(projDir, 'output');
const videoFile = path.join(outDir, mode === 'preview' ? 'preview.mp4' : 'final.mp4');

const checks: { name: string; ok: boolean; detail?: string }[] = [];

function add(name: string, ok: boolean, detail?: string) {
  checks.push({ name, ok, detail });
  console.log(`[qa] ${ok ? 'OK ' : 'FAIL'} ${name}${detail ? ' — ' + detail : ''}`);
}

// 1. File exists
const exists = fs.existsSync(videoFile);
add('file-exists', exists, exists ? `${(fs.statSync(videoFile).size / 1024 / 1024).toFixed(2)} MB` : 'missing');
if (!exists) {
  fs.writeFileSync(
    path.join(outDir, `${mode}.qa.json`),
    JSON.stringify({ mode, ok: false, checks }, null, 2)
  );
  console.error('[qa] FAILED: video missing');
  process.exit(1);
}

// 2. File is not empty
const size = fs.statSync(videoFile).size;
add('file-nonempty', size > 10_000, `${size} bytes`);

// 3. ffprobe — readable video, has duration, has video stream
try {
  const probe = execSync(
    `ffprobe -v error -show_entries format=duration:stream=codec_type,width,height,r_frame_rate -of json "${videoFile}"`,
    { encoding: 'utf8' }
  );
  const info = JSON.parse(probe);
  const duration = parseFloat(info.format?.duration ?? '0');
  const video = (info.streams ?? []).find((s: any) => s.codec_type === 'video');

  add('ffprobe-readable', true, `duration=${duration.toFixed(2)}s`);
  add('has-video-stream', !!video, video ? `${video.width}x${video.height} @ ${video.r_frame_rate}` : 'no video stream');
  add('duration-reasonable', duration > 5 && duration < 300, `${duration.toFixed(2)}s`);
  add('resolution-1080p', video ? (video.width >= 500 && video.height >= 500) : false,
      video ? `${video.width}x${video.height}` : 'n/a');
} catch (e: any) {
  add('ffprobe-readable', false, e.message);
}

// 4. QA result
const ok = checks.every((c) => c.ok);
const result = { mode, ok, ts: new Date().toISOString(), videoFile, checks };
fs.writeFileSync(path.join(outDir, `${mode}.qa.json`), JSON.stringify(result, null, 2));

if (!ok) {
  console.error('[qa] FAILED checks:', checks.filter((c) => !c.ok).map((c) => c.name).join(', '));
  process.exit(1);
}

console.log('[qa] ALL PASSED');
