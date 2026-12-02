import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';

interface Props {
  data: { label: string; value: number }[];
  accent?: string;
  maxHeight?: number;
  delay?: number;
  stagger?: number;
}

export const BarChart: React.FC<Props> = ({
  data,
  accent = '#22d3ee',
  maxHeight = 400,
  delay = 0,
  stagger = 8,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const maxVal = Math.max(...data.map((d) => d.value), 1);

  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'flex-end',
        gap: 24,
        height: maxHeight,
        direction: 'ltr',
        padding: '0 20px',
      }}
    >
      {data.map((d, i) => {
        const enter = spring({
          frame: frame - delay - i * stagger,
          fps,
          config: { damping: 12, stiffness: 120 },
        });
        const h = (d.value / maxVal) * maxHeight * enter;
        return (
          <div key={i} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12 }}>
            <div
              style={{
                width: 60,
                height: h,
                background: `linear-gradient(180deg, ${accent} 0%, ${accent}55 100%)`,
                borderRadius: '12px 12px 4px 4px',
                boxShadow: `0 0 30px ${accent}55`,
              }}
            />
            <div
              style={{
                fontFamily: 'Cairo, sans-serif',
                fontSize: 22,
                color: '#cbd5e1',
                fontWeight: 600,
              }}
            >
              {d.label}
            </div>
          </div>
        );
      })}
    </div>
  );
};
