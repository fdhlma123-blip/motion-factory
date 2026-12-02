import { spring, useCurrentFrame, useVideoConfig, interpolate } from 'remotion';
import { loadFont as loadCairo } from '@remotion/google-fonts/Cairo';

const { fontFamily: cairoFamily } = loadCairo('normal', {
  weights: ['400', '600', '700', '800', '900'],
  subsets: ['arabic', 'latin'],
});

interface Props {
  text: string;
  delay?: number;
  fontSize?: number;
  color?: string;
  fontWeight?: number;
  staggerFrames?: number;
  direction?: 'rtl' | 'ltr';
}

export const AnimatedText: React.FC<Props> = ({
  text,
  delay = 0,
  fontSize = 80,
  color = '#fff',
  fontWeight = 800,
  staggerFrames = 4,
  direction = 'rtl',
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // تقسيم النص إلى كلمات (لا حروف) — يحافظ على اتصال العربية
  const words = text.split(/\s+/).filter(Boolean);

  return (
    <div
      style={{
        display: 'flex',
        flexWrap: 'wrap',
        justifyContent: 'center',
        alignItems: 'center',
        gap: `${fontSize * 0.25}px`,
        direction,
        fontFamily: cairoFamily,
        fontSize,
        fontWeight,
        color,
        lineHeight: 1.4,
        textAlign: 'center',
        letterSpacing: 0,
      }}
    >
      {words.map((word, i) => {
        const enter = spring({
          frame: frame - delay - i * staggerFrames,
          fps,
          config: { damping: 13, stiffness: 170 },
        });
        const y = interpolate(enter, [0, 1], [50, 0]);
        const op = interpolate(enter, [0, 1], [0, 1]);
        const blur = interpolate(enter, [0, 1], [8, 0]);
        return (
          <span
            key={i}
            style={{
              display: 'inline-block',
              transform: `translateY(${y}px)`,
              opacity: op,
              filter: `blur(${blur}px)`,
              whiteSpace: 'nowrap',
            }}
          >
            {word}
          </span>
        );
      })}
    </div>
  );
};
