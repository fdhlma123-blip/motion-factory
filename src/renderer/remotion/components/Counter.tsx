import { interpolate, useCurrentFrame, useVideoConfig, spring } from 'remotion';

interface Props {
  from?: number;
  to: number;
  delay?: number;
  duration?: number;
  fontSize?: number;
  color?: string;
  suffix?: string;
}

export const Counter: React.FC<Props> = ({
  from = 0,
  to,
  delay = 0,
  duration = 45,
  fontSize = 160,
  color = '#fff',
  suffix = '',
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const enter = spring({ frame: frame - delay, fps, config: { damping: 14 } });
  const val = interpolate(
    frame,
    [delay, delay + duration],
    [from, to],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
  );
  const scale = interpolate(enter, [0, 1], [0.6, 1]);
  const op = interpolate(enter, [0, 1], [0, 1]);

  return (
    <div
      style={{
        fontSize,
        fontWeight: 900,
        color,
        transform: `scale(${scale})`,
        opacity: op,
        fontFamily: 'system-ui, sans-serif',
        letterSpacing: -2,
      }}
    >
      {Math.round(val).toLocaleString('en-US')}
      {suffix}
    </div>
  );
};
