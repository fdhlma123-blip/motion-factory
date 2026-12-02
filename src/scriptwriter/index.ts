import fs from 'node:fs';
import path from 'node:path';
import { analyze } from '../director/index.js';

const idea = process.argv.includes('--idea')
  ? process.argv[process.argv.indexOf('--idea') + 1]
  : 'فيديو تعريفي عام';

const brief = analyze(idea);
const slug = 'proj-' + Date.now();
const dir = path.join('projects', slug);
fs.mkdirSync(path.join(dir, 'audio'), { recursive: true });
fs.mkdirSync(path.join(dir, 'captions'), { recursive: true });
fs.mkdirSync(path.join(dir, 'scenes'), { recursive: true });
fs.mkdirSync(path.join(dir, 'output'), { recursive: true });

fs.writeFileSync(path.join(dir, 'brief.json'), JSON.stringify(brief, null, 2));

const script = `# السيناريو\n\n**الفكرة:** ${idea}\n\n**الجمهور:** ${brief.audience}\n**المنصة:** ${brief.platform}\n**المدة:** ${brief.duration}s\n**النسبة:** ${brief.aspect}\n\n## المشاهد\n1. Hook (3s)\n2. Problem (8s)\n3. Solution (15s)\n4. Features (20s)\n5. CTA (14s)\n`;
fs.writeFileSync(path.join(dir, 'script.md'), script);

const storyboard = {
  slug,
  scenes: [
    { id: 1, type: 'hook', duration: 3, engine: 'remotion' },
    { id: 2, type: 'problem', duration: 8, engine: 'remotion' },
    { id: 3, type: 'solution', duration: 15, engine: 'remotion' },
    { id: 4, type: 'features', duration: 20, engine: 'motion-canvas' },
    { id: 5, type: 'cta', duration: 14, engine: 'remotion' }
  ]
};
fs.writeFileSync(path.join(dir, 'storyboard.json'), JSON.stringify(storyboard, null, 2));
console.log('[scriptwriter] wrote', dir);
