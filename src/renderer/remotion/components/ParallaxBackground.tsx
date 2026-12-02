import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from 'remotion';

interface Props {
  accent: string;
}

export const ParallaxBackground: React.FC<Props> = ({ accent }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const hue = interpolate(frame, [0, durationInFrames], [220, 280]);
  const bg = `linear-gradient(135deg,
    hsl(${hue}, 75%, 8%) 0%,
    hsl(${hue + 30}, 70%, 14%) 50%,
    hsl(${hue - 30}, 70%, 10%) 100%)`;

  const gridOffset = (frame * 0.4) % 100;
  const blob1X = Math.sin(frame / 60) * 150;
  const blob1Y = Math.cos(frame / 80) * 120;
  const blob2X = Math.cos(frame / 70) * 180;
  const blob2Y = Math.sin(frame / 90) * 160;

  return (
    <AbsoluteFill style={{ background: bg, overflow: 'hidden' }}>
      {/* Blob layer 1 */}
      <div
        style={{
          position: 'absolute',
          width: 700,
          height: 700,
          borderRadius: '50%',
          background: `radial-gradient(circle, ${accent}66 0%, transparent 70%)`,
          top: '10%',
          left: '5%',
          transform: `translate(${blob1X}px, ${blob1Y}px)`,
          filter: 'blur(60px)',
        }}
      />
      {/* Blob layer 2 */}
      <div
        style={{
          position: 'absolute',
          width: 600,
          height: 600,
          borderRadius: '50%',
          background: `radial-gradient(circle, #a855f766 0%, transparent 70%)`,
          bottom: '8%',
          right: '5%',
          transform: `translate(${blob2X}px, ${blob2Y}px)`,
          filter: 'blur(70px)',
        }}
      />
      {/* Grid */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          backgroundImage: `
            linear-gradient(${accent}22 1px, transparent 1px),
            linear-gradient(90deg, ${accent}22 1px, transparent 1px)
          `,
          backgroundSize: '100px 100px',
          backgroundPosition: `${gridOffset}px ${gridOffset}px`,
          opacity: 0.4,
        }}
      />
      {/* Vignette */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: 'radial-gradient(circle, transparent 40%, rgba(0,0,0,0.6) 100%)',
        }}
      />
    </AbsoluteFill>
  );
};
