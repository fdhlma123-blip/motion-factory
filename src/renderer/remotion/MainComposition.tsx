import {
  AbsoluteFill,
  Sequence,
  interpolate,
  useCurrentFrame,
  useVideoConfig,
  spring,
} from 'remotion';
import { AnimatedText } from './components/AnimatedText';
import { Counter } from './components/Counter';
import { StaggeredList } from './components/StaggeredList';
import { ParallaxBackground } from './components/ParallaxBackground';

interface SceneData {
  id: number;
  type: string;
  duration: number;
  start: number;
  end: number;
}

interface Props {
  scenes: SceneData[];
  title: string;
  accent: string;
}

const HookScene: React.FC<{ accent: string }> = ({ accent }) => {
  return (
    <AbsoluteFill style={{ justifyContent: 'center', alignItems: 'center', padding: 80 }}>
      <AnimatedText text="أداة تُغيّر قواعد اللعبة" fontSize={90} color="#fff" delay={0} />
      <div style={{ height: 60 }} />
      <AnimatedText text="Claude Code" fontSize={70} color={accent} delay={30} fontWeight={900} />
    </AbsoluteFill>
  );
};

const ProblemScene: React.FC<{ accent: string }> = ({ accent }) => {
  return (
    <AbsoluteFill style={{ justifyContent: 'center', alignItems: 'center', padding: 80 }}>
      <AnimatedText text="المشكلة" fontSize={64} color={accent} delay={0} />
      <div style={{ height: 40 }} />
      <StaggeredList
        items={['وقت طويل في البرمجة', 'أخطاء متكررة', 'إعادة كتابة الكود']}
        delay={20}
        fontSize={40}
        accent={accent}
      />
    </AbsoluteFill>
  );
};

const SolutionScene: React.FC<{ accent: string }> = ({ accent }) => {
  return (
    <AbsoluteFill style={{ justifyContent: 'center', alignItems: 'center', padding: 80 }}>
      <AnimatedText text="الحل" fontSize={64} color={accent} delay={0} />
      <div style={{ height: 60 }} />
      <Counter to={10} suffix="x" fontSize={220} color="#fff" delay={20} duration={50} />
      <AnimatedText text="أسرع في الإنجاز" fontSize={40} color="#cbd5e1" delay={70} />
    </AbsoluteFill>
  );
};

const FeaturesScene: React.FC<{ accent: string }> = ({ accent }) => {
  return (
    <AbsoluteFill style={{ justifyContent: 'center', alignItems: 'center', padding: 80 }}>
      <AnimatedText text="المزايا" fontSize={64} color={accent} delay={0} />
      <div style={{ height: 40 }} />
      <StaggeredList
        items={['يفهم مشروعك كاملًا', 'يعدل ملفات متعددة', 'يشغّل الاختبارات', 'ينشئ commits']}
        delay={20}
        fontSize={36}
        accent={accent}
      />
    </AbsoluteFill>
  );
};

const CTAScene: React.FC<{ accent: string }> = ({ accent }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pulse = spring({ frame, fps, config: { damping: 8 } });
  const scale = interpolate(pulse, [0, 1], [0.9, 1]);

  return (
    <AbsoluteFill style={{ justifyContent: 'center', alignItems: 'center', padding: 80 }}>
      <AnimatedText text="جرّبه الآن" fontSize={100} color="#fff" delay={0} fontWeight={900} />
      <div style={{ height: 60 }} />
      <div
        style={{
          transform: `scale(${scale})`,
          padding: '28px 64px',
          borderRadius: 999,
          background: accent,
          color: '#000',
          fontSize: 44,
          fontWeight: 800,
          fontFamily: 'system-ui, sans-serif',
          boxShadow: `0 0 60px ${accent}88`,
        }}
      >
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

export const MainComposition: React.FC<Props> = ({ scenes, title, accent }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Progress bar at top
  const progress = interpolate(frame, [0, fps * 60], [0, 1], { extrapolateRight: 'clamp' });

  return (
    <AbsoluteFill>
      <ParallaxBackground accent={accent} />

      {/* Progress bar */}
      <div
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          height: 8,
          width: `${progress * 100}%`,
          background: accent,
          boxShadow: `0 0 20px ${accent}`,
          zIndex: 100,
        }}
      />

      {scenes.map((s) => (
        <Sequence
          key={s.id}
          from={Math.round(s.start * fps)}
          durationInFrames={Math.round(s.duration * fps)}
        >
          <SceneRenderer scene={s} accent={accent} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
