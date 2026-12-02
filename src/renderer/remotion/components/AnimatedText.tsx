import { spring, useCurrentFrame, useVideoConfig, interpolate } from 'remotion';

interface Props {
  text: string;
  delay?: number;
  fontSize?: number;
  color?: string;
  fontWeight?: number;
  staggerFrames?: number;
}

export const AnimatedText: React.FC<Props> = ({
  text,
  delay = 0,
  fontSize = 80,
  color = '#fff',
  fontWeight = 800,
  staggerFrames = 2,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const chars = Array.from(text);

  return (
    <div
      style={{
        display: 'flex',
        flexWrap: 'wrap',
        justifyContent: 'center',
        direction: 'rtl',
        fontFamily: 'system-ui, -apple-system, sans-serif',
        fontSize,
        fontWeight,
        color,
        lineHeight: 1.3,
        textAlign: 'center',
      }}
    >
      {chars.map((ch, i) => {
        const enter = spring({
          frame: frame - delay - i * staggerFrames,
          fps,
          config: { damping: 12, stiffness: 200 },
        });
        const y = interpolate(enter, [0, 1], [40, 0]);
        const op = interpolate(enter, [0, 1], [0, 1]);
        const rot = interpolate(enter, [0, 1], [-8, 0]);
        return (
          <span
            key={i}
            style={{
              display: 'inline-block',
              transform: `translateY(${y}px) rotate(${rot}deg)`,
              opacity: op,
              whiteSpace: ch === ' ' ? 'pre' : 'normal',
            }}
          >
            {ch}
          </span>
        );
      })}
    </div>
  );
};
