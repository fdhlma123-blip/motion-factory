import {
  AbsoluteFill, Sequence, interpolate, useCurrentFrame, useVideoConfig, spring,
} from 'remotion';
import { AnimatedText } from './components/AnimatedText';
import { Counter } from './components/Counter';
import { StaggeredList } from './components/StaggeredList';
import { ParallaxBackground } from './components/ParallaxBackground';
import { TerminalMockup } from './components/TerminalMockup';
import { IconRow } from './components/IconRow';

interface SceneData {
  id: number; type: string; duration: number; start: number; end: number;
}
interface Props { scenes: SceneData[]; title: string; accent: string; }

const HookScene: React.FC<{ accent: string }> = ({ accent }) => (
  <AbsoluteFill style={{ justifyContent: 'center', alignItems: 'center', padding: 80, gap: 40 }}>
    <IconRow icons={['sparkles', 'zap', 'rocket']} accent={accent} size={110} delay={0} stagger={5} />
    <AnimatedText text="أداة تُغيّر قواعد اللعبة" fontSize={80} color="#fff" delay={25} staggerFrames={5} />
    <AnimatedText text="Claude Code" fontSize={72} color={accent} delay={60} fontWeight={900} staggerFrames={5} />
  </AbsoluteFill>
);

const ProblemScene: React.FC<{ accent: string }> = ({ accent }) => (
  <AbsoluteFill style={{ justifyContent: 'center', alignItems: 'center', padding: 80, gap: 30 }}>
    <IconRow icons={['x', 'x', 'x']} accent="#ef4444" size={80} delay={0} stagger={6} />
    <AnimatedText text="المشكلة" fontSize={60} color="#ef4444" delay={15} staggerFrames={5} />
    <StaggeredList items={['وقت طويل في البرمجة', 'أخطاء متكررة', 'إعادة كتابة الكود']} delay={30} fontSize={38} color="#fff" accent="#ef4444" />
  </AbsoluteFill>
);

const SolutionScene: React.FC<{ accent: string }> = ({ accent }) => (
  <AbsoluteFill style={{ justifyContent: 'center', alignItems: 'center', padding: 80, gap: 30 }}>
    <AnimatedText text="الحل" fontSize={54} color={accent} delay={0} staggerFrames={4} />
    <TerminalMockup
      lines={['$ claude code', '> analyzing project...', '> editing 3 files', '> running tests ✓', '> all tests passed', '> commit created 🎯']}
      title="claude-code ~ workspace" accent={accent} startFrame={20} fontSize={26} typingSpeed={0.9}
    />
  </AbsoluteFill>
);

const FeaturesScene: React.FC<{ accent: string }> = ({ accent }) => (
  <AbsoluteFill style={{ justifyContent: 'center', alignItems: 'center', padding: 80, gap: 30 }}>
    <AnimatedText text="المزايا" fontSize={54} color={accent} delay={0} staggerFrames={4} />
    <IconRow icons={['terminal', 'zap', 'rocket', 'sparkles']} accent={accent} size={90} delay={15} stagger={6} />
    <StaggeredList items={['يفهم مشروعك كاملًا', 'يعدل ملفات متعددة', 'يشغّل الاختبارات', 'ينشئ commits']} delay={40} fontSize={34} color="#fff" accent={accent} />
  </AbsoluteFill>
);

const CTAScene: React.FC<{ accent: string }> = ({ accent }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pulse = spring({ frame, fps, config: { damping: 8 } });
  const scale = interpolate(pulse, [0, 1], [0.9, 1]);
  return (
    <AbsoluteFill style={{ justifyContent: 'center', alignItems: 'center', padding: 80, gap: 40 }}>
      <Counter to={10} suffix="x" fontSize={200} color="#fff" delay={0} duration={40} />
      <AnimatedText text="أسرع في الإنجاز" fontSize={42} color={accent} delay={45} staggerFrames={4} />
      <div style={{ transform: `scale(${scale})`, padding: '28px 64px', borderRadius: 999, background: accent, color: '#000', fontSize: 44, fontWeight: 800, fontFamily: 'Cairo, sans-serif', boxShadow: `0 0 60px ${accent}88` }}>
        claude.ai/code
      </div>
    </AbsoluteFill>
  );
};

const SceneRenderer: React.FC<{ scene: SceneData; accent: string }> = ({ scene, accent }) => {
  switch (scene.type) {
    case 'hook': return <HookScene accent={accent} />;
    case 'problem': return <ProblemScene accent={accent} />;
    case 'solution': return <SolutionScene accent={accent} />;
    case 'features': return <FeaturesScene accent={accent} />;
    case 'cta': return <CTAScene accent={accent} />;
    default: return <HookScene accent={accent} />;
  }
};

const TRANSITION_FRAMES = 18;

const SceneWithTransition: React.FC<{
  scene: SceneData; accent: string; durationFrames: number;
  isFirst: boolean; isLast: boolean; index: number;
}> = ({ scene, accent, durationFrames, isFirst, isLast, index }) => {
  const frame = useCurrentFrame();
  const T = Math.min(TRANSITION_FRAMES, Math.floor(durationFrames / 3));

  const fadeIn = isFirst ? 1 : interpolate(frame, [0, T], [0, 1], { extrapolateRight: 'clamp' });
  const fadeOut = isLast ? 1 : interpolate(frame, [durationFrames - T, durationFrames], [1, 0], { extrapolateLeft: 'clamp' });
  const opacity = Math.min(fadeIn, fadeOut);

  let transform = '';
  if (index % 3 === 0) {
    // slide from right
    const x = interpolate(fadeIn, [0, 1], [120, 0]);
    transform = `translateX(${x}px)`;
  } else if (index % 3 === 1) {
    // zoom + rotate
    const s = interpolate(fadeIn, [0, 1], [1.12, 1]);
    const r = interpolate(fadeIn, [0, 1], [-3, 0]);
    transform = `scale(${s}) rotate(${r}deg)`;
  } else {
    // slide from bottom
    const y = interpolate(fadeIn, [0, 1], [100, 0]);
    transform = `translateY(${y}px)`;
  }

  return (
    <AbsoluteFill style={{ opacity, transform }}>
      <SceneRenderer scene={scene} accent={accent} />
    </AbsoluteFill>
  );
};

export const MainComposition: React.FC<Props> = ({ scenes, title, accent }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const total = Math.round(Math.max(...scenes.map(s => s.end), 1) * fps);
  const progress = interpolate(frame, [0, total], [0, 1], { extrapolateRight: 'clamp' });

  return (
    <AbsoluteFill>
      <ParallaxBackground accent={accent} />
      <div style={{ position: 'absolute', top: 0, left: 0, height: 8, width: `${progress * 100}%`, background: accent, boxShadow: `0 0 20px ${accent}`, zIndex: 100 }} />
      {scenes.map((s, i) => {
        const startFrame = Math.round(s.start * fps);
        const durFrames = Math.round(s.duration * fps);
        return (
          <Sequence key={s.id} from={startFrame} durationInFrames={durFrames}>
            <SceneWithTransition scene={s} accent={accent} durationFrames={durFrames} isFirst={i === 0} isLast={i === scenes.length - 1} index={i} />
          </Sequence>
        );
      })}
    </AbsoluteFill>
  );
};
