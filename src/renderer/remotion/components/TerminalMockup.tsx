import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';

interface Props {
  lines: string[];
  title?: string;
  accent?: string;
  startFrame?: number;
  fontSize?: number;
  typingSpeed?: number;
}

export const TerminalMockup: React.FC<Props> = ({
  lines,
  title = 'claude-code ~ bash',
  accent = '#22d3ee',
  startFrame = 0,
  fontSize = 26,
  typingSpeed = 1.2,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const localFrame = frame - startFrame;

  const enter = spring({ frame: localFrame, fps, config: { damping: 14 } });
  const y = interpolate(enter, [0, 1], [40, 0]);
  const op = interpolate(enter, [0, 1], [0, 1]);

  const typed = Math.max(0, Math.floor(localFrame / typingSpeed));
  let remaining = typed;
  const rendered: { text: string; isPrompt: boolean; done: boolean }[] = [];
  for (const line of lines) {
    const isPrompt = line.startsWith('$ ');
    if (remaining >= line.length) {
      rendered.push({ text: line, isPrompt, done: true });
      remaining -= line.length;
    } else {
      rendered.push({ text: line.slice(0, Math.max(0, remaining)), isPrompt, done: false });
      remaining = 0;
    }
  }
  const cursorVisible = Math.floor(localFrame / 15) % 2 === 0;
  const firstUndone = rendered.findIndex((r) => !r.done);

  return (
    <div
      style={{
        transform: `translateY(${y}px)`,
        opacity: op,
        width: '88%',
        maxWidth: 950,
        borderRadius: 20,
        overflow: 'hidden',
        background: 'rgba(10, 15, 25, 0.96)',
        border: `2px solid ${accent}55`,
        boxShadow: `0 30px 80px ${accent}44, inset 0 1px 0 rgba(255,255,255,0.05)`,
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 10,
          padding: '14px 20px',
          background: 'rgba(255,255,255,0.04)',
          borderBottom: `1px solid ${accent}33`,
        }}
      >
        <div style={{ width: 14, height: 14, borderRadius: '50%', background: '#ff5f57' }} />
        <div style={{ width: 14, height: 14, borderRadius: '50%', background: '#febc2e' }} />
        <div style={{ width: 14, height: 14, borderRadius: '50%', background: '#28c840' }} />
        <div style={{ flex: 1, textAlign: 'center', fontSize: 18, color: '#94a3b8', fontFamily: 'monospace' }}>
          {title}
        </div>
      </div>
      <div
        style={{
          padding: '24px 28px',
          fontFamily: 'ui-monospace, "SF Mono", Menlo, Monaco, monospace',
          fontSize,
          lineHeight: 1.75,
          color: '#e2e8f0',
          minHeight: 260,
          direction: 'ltr',
          textAlign: 'left',
        }}
      >
        {rendered.map((r, i) => {
          const showCursor =
            cursorVisible &&
            ((!r.done && i === firstUndone) ||
              (r.done && i === rendered.length - 1 && firstUndone === -1));
          return (
            <div
              key={i}
              style={{
                color: r.isPrompt ? accent : '#cbd5e1',
                whiteSpace: 'pre-wrap',
                wordBreak: 'break-word',
                fontWeight: r.isPrompt ? 700 : 400,
              }}
            >
              {r.text}
              {showCursor && (
                <span
                  style={{
                    display: 'inline-block',
                    width: fontSize * 0.55,
                    height: fontSize * 1.05,
                    background: accent,
                    marginLeft: 2,
                    verticalAlign: 'middle',
                  }}
                />
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
