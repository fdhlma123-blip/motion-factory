import {
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
  Sequence,
} from 'remotion';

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

const SceneCard: React.FC<{ scene: SceneData; accent: string; fps: number }> = ({
  scene,
  accent,
  fps,
}) => {
  const frame = useCurrentFrame();
  const { fps: vfps } = useVideoConfig();
  const local = frame;
  const dur = scene.duration * vfps;

  const enter = spring({ frame: local, fps: vfps, config: { damping: 14 } });
  const exit = interpolate(local, [dur - 20, dur], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const opacity = Math.min(enter, exit);
  const translateY = interpolate(enter, [0, 1], [60, 0]);
  const scale = interpolate(enter, [0, 1], [0.92, 1]);

  return (
    <AbsoluteFill
      style={{
        justifyContent: 'center',
        alignItems: 'center',
        opacity,
        transform: `translateY(${translateY}px) scale(${scale})`,
      }}
    >
      <div
        style={{
          background: 'rgba(15, 23, 42, 0.92)',
          borderRadius: 32,
          padding: '60px 80px',
          border: `3px solid ${accent}`,
          boxShadow: `0 20px 60px ${accent}55`,
          maxWidth: '85%',
        }}
      >
        <div
          style={{
            fontFamily: 'system-ui, sans-serif',
            fontSize: 72,
            fontWeight: 800,
            color: '#fff',
            textAlign: 'center',
            lineHeight: 1.3,
          }}
        >
          {scene.type.toUpperCase()}
        </div>
        <div
          style={{
            fontFamily: 'system-ui, sans-serif',
            fontSize: 36,
            color: accent,
            textAlign: 'center',
            marginTop: 20,
          }}
        >
          Scene {scene.id}
        </div>
      </div>
    </AbsoluteFill>
  );
};

export const MainComposition: React.FC<Props> = ({ scenes, title, accent }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Animated gradient background
  const hue = interpolate(frame, [0, fps * 60], [220, 280]);
  const bg = `linear-gradient(135deg,
    hsl(${hue}, 70%, 8%) 0%,
    hsl(${hue + 30}, 70%, 15%) 50%,
    hsl(${hue - 30}, 70%, 10%) 100%)`;

  // Animated grid
  const gridOffset = (frame * 0.5) % 80;

  return (
    <AbsoluteFill style={{ background: bg }}>
      {/* Animated grid */}
      <AbsoluteFill
        style={{
          backgroundImage: `
            linear-gradient(${accent}22 1px, transparent 1px),
            linear-gradient(90deg, ${accent}22 1px, transparent 1px)
          `,
          backgroundSize: '80px 80px',
          backgroundPosition: `${gridOffset}px ${gridOffset}px`,
          opacity: 0.5,
        }}
      />

      {/* Title */}
      <AbsoluteFill
        style={{
          justifyContent: 'flex-start',
          alignItems: 'center',
          paddingTop: 120,
        }}
      >
        <div
          style={{
            fontFamily: 'system-ui, sans-serif',
            fontSize: 44,
            fontWeight: 700,
            color: '#fff',
            opacity: interpolate(frame, [0, 30], [0, 1], {
              extrapolateRight: 'clamp',
            }),
            textAlign: 'center',
            padding: '0 60px',
          }}
        >
          {title}
        </div>
      </AbsoluteFill>

      {/* Scenes */}
      {scenes.map((s) => (
        <Sequence
          key={s.id}
          from={Math.round(s.start * fps)}
          durationInFrames={Math.round(s.duration * fps)}
        >
          <SceneCard scene={s} accent={accent} fps={fps} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
