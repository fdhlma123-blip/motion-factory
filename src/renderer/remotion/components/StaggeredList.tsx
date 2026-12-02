import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';

interface Props {
  items: string[];
  delay?: number;
  fontSize?: number;
  color?: string;
  accent?: string;
}

export const StaggeredList: React.FC<Props> = ({
  items,
  delay = 0,
  fontSize = 44,
  color = '#fff',
  accent = '#22d3ee',
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: 24,
        direction: 'rtl',
        fontFamily: 'system-ui, sans-serif',
      }}
    >
      {items.map((it, i) => {
        const enter = spring({
          frame: frame - delay - i * 10,
          fps,
          config: { damping: 13, stiffness: 180 },
        });
        const x = interpolate(enter, [0, 1], [80, 0]);
        const op = interpolate(enter, [0, 1], [0, 1]);
        return (
          <div
            key={i}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 20,
              transform: `translateX(${x}px)`,
              opacity: op,
            }}
          >
            <div
              style={{
                width: 16,
                height: 16,
                borderRadius: '50%',
                background: accent,
                boxShadow: `0 0 20px ${accent}`,
                flexShrink: 0,
              }}
            />
            <div style={{ fontSize, color, fontWeight: 600 }}>{it}</div>
          </div>
        );
      })}
    </div>
  );
};
