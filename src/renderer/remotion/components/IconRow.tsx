import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';

type IconName = 'check' | 'x' | 'zap' | 'sparkles' | 'terminal' | 'rocket' | 'arrow';

const IconPaths: Record<IconName, string> = {
  check: 'M20 6L9 17l-5-5',
  x: 'M18 6L6 18M6 6l12 12',
  zap: 'M13 2L3 14h9l-1 8 10-12h-9l1-8z',
  sparkles: 'M12 3l1.9 5.8L20 10l-6.1 1.2L12 17l-1.9-5.8L4 10l6.1-1.2L12 3z',
  terminal: 'M4 17l6-6-6-6M12 19h8',
  rocket: 'M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 00-2.91-.09zM12 15l-3-3a22 22 0 012-3.95A12.88 12.88 0 0122 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 01-4 2zM9 12H4s.55-3.03 2-4c1.62-1.08 5 0 5 0M12 15v5s3.03-.55 4-2c1.08-1.62 0-5 0-5',
  arrow: 'M5 12h14M12 5l7 7-7 7',
};

interface Props {
  icons: IconName[];
  accent?: string;
  color?: string;
  size?: number;
  gap?: number;
  delay?: number;
  stagger?: number;
}

export const IconRow: React.FC<Props> = ({
  icons,
  accent = '#22d3ee',
  color = '#fff',
  size = 88,
  gap = 32,
  delay = 0,
  stagger = 8,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  return (
    <div style={{ display: 'flex', gap, alignItems: 'center', justifyContent: 'center', flexWrap: 'wrap' }}>
      {icons.map((name, i) => {
        const enter = spring({
          frame: frame - delay - i * stagger,
          fps,
          config: { damping: 11, stiffness: 200 },
        });
        const scale = interpolate(enter, [0, 1], [0, 1]);
        const rot = interpolate(enter, [0, 1], [-45, 0]);
        const glow = interpolate(enter, [0, 1], [0, 1]);
        return (
          <div
            key={i}
            style={{
              transform: `scale(${scale}) rotate(${rot}deg)`,
              width: size,
              height: size,
              borderRadius: size * 0.28,
              background: `linear-gradient(135deg, ${accent}33, ${accent}11)`,
              border: `2px solid ${accent}`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: `0 0 ${40 * glow}px ${accent}66`,
            }}
          >
            <svg
              width={size * 0.55}
              height={size * 0.55}
              viewBox="0 0 24 24"
              fill="none"
              stroke={color}
              strokeWidth={2.2}
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d={IconPaths[name]} />
            </svg>
          </div>
        );
      })}
    </div>
  );
};
