import fs from 'node:fs';
import path from 'node:path';
import { analyze } from '../director/index.js';

const idea = process.argv.includes('--idea')
  ? process.argv[process.argv.indexOf('--idea') + 1]
  : 'فيديو تعريفي عام';

const duration = process.argv.includes('--duration')
  ? parseInt(process.argv[process.argv.indexOf('--duration') + 1], 10)
  : 60;

const aspectArg = (process.argv.includes('--aspect')
  ? process.argv[process.argv.indexOf('--aspect') + 1]
  : '9:16') as '9:16'|'16:9'|'1:1';

const brief = analyze(idea, duration, aspectArg);
const slug = 'proj-' + Date.now();
const dir = path.join('projects', slug);
['audio','captions','scenes','output'].forEach((d) => fs.mkdirSync(path.join(dir, d), { recursive: true }));

fs.writeFileSync(path.join(dir, 'brief.json'), JSON.stringify(brief, null, 2));

// Narration per scene (will be spoken by TTS)
const scenes = [
  {
    id: 1,
    type: 'hook',
    narration: 'هل تعبت من كتابة الكود يدويًا لساعات؟ إليك الحل الذي يُغيّر كل شيء.',
  },
  {
    id: 2,
    type: 'problem',
    narration: 'المشكلة أن البرمجة التقليدية تستهلك وقتًا طويلًا، وتسبب أخطاء متكررة، وتجبرك على إعادة كتابة الكود مرارًا.',
  },
  {
    id: 3,
    type: 'solution',
    narration: 'Claude Code أداة ذكاء اصطناعي تفهم مشروعك كاملًا، وتكتب الكود نيابة عنك، وتشغّل الاختبارات تلقائيًا.',
  },
  {
    id: 4,
    type: 'features',
    narration: 'تعدّل ملفات متعددة في وقت واحد، تُنشئ commits احترافية، وتتعامل مع مشاريع كبيرة دون مشاكل.',
  },
  {
    id: 5,
    type: 'cta',
    narration: 'جرّبه الآن، ووفّر ساعات من وقتك. ابدأ من موقع Claude.',
  },
];

const storyboard = { slug, tone: brief.tone, scenes };
fs.writeFileSync(path.join(dir, 'storyboard.json'), JSON.stringify(storyboard, null, 2));

const scriptMd = `# السيناريو\n\n**الفكرة:** ${idea}\n\n**المنصة:** ${brief.platform} · **النغمة:** ${brief.tone}\n\n## التعليق الصوتي\n${scenes.map((s) => `${s.id}. [${s.type}] ${s.narration}`).join('\n')}\n`;
fs.writeFileSync(path.join(dir, 'script.md'), scriptMd);

console.log('[scriptwriter] wrote', dir, '— scenes with narration');
