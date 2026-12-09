import type {CSSProperties, ReactNode} from 'react';
import {Easing, interpolate, useCurrentFrame} from 'remotion';
import {t} from './theme';

const ease = Easing.bezier(0.16, 1, 0.3, 1);

/** 0→1 settle starting at `from`, lasting `dur` frames. */
export const inAt = (frame: number, from: number, dur = 16) =>
  interpolate(frame, [from, from + dur], [0, 1], {
    easing: ease,
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

/** Fade-and-rise wrapper. */
export function Reveal({
  at,
  children,
  rise = 24,
  style,
}: {
  at: number;
  children: ReactNode;
  rise?: number;
  style?: CSSProperties;
}) {
  const f = useCurrentFrame();
  const p = inAt(f, at);
  return (
    <div style={{opacity: p, translate: `0px ${(1 - p) * rise}px`, ...style}}>
      {children}
    </div>
  );
}

/** Scene shell: fades in over the first frames and out over the last frames. */
export function Scene({
  duration,
  children,
  fadeIn = true,
  fadeOut = true,
}: {
  duration: number;
  children: ReactNode;
  fadeIn?: boolean;
  fadeOut?: boolean;
}) {
  const f = useCurrentFrame();
  const opacity = interpolate(f, [0, fadeIn ? 8 : 0.001, duration - 8, duration], [fadeIn ? 0 : 1, 1, 1, fadeOut ? 0 : 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        opacity,
        fontFamily: t.font,
        color: t.text,
      }}
    >
      {children}
    </div>
  );
}

export function Kicker({children, color = t.accent}: {children: ReactNode; color?: string}) {
  return (
    <div
      style={{
        fontSize: t.small,
        fontWeight: 700,
        letterSpacing: 4,
        textTransform: 'uppercase',
        color,
      }}
    >
      {children}
    </div>
  );
}

export function Headline({children, size = t.h2}: {children: ReactNode; size?: number}) {
  return (
    <div
      style={{
        fontSize: size,
        fontWeight: 700,
        lineHeight: 1.08,
        letterSpacing: -2.5,
      }}
    >
      {children}
    </div>
  );
}

/** Small honest-labelling pill at the bottom of the frame. */
export function Disclosure({children, at = 0}: {children: ReactNode; at?: number}) {
  return (
    <Reveal
      at={at}
      rise={0}
      style={{
        position: 'absolute',
        left: t.side,
        right: t.side,
        bottom: 120,
        display: 'flex',
        justifyContent: 'center',
      }}
    >
      <div
        style={{
          fontSize: 30,
          lineHeight: 1.3,
          color: t.muted,
          border: `2px solid ${t.line}`,
          borderRadius: 999,
          padding: '14px 30px',
          textAlign: 'center',
          background: '#0a0f1ccc',
        }}
      >
        {children}
      </div>
    </Reveal>
  );
}

export function Card({children, style}: {children: ReactNode; style?: CSSProperties}) {
  return (
    <div
      style={{
        background: t.surface,
        border: `2px solid ${t.line}`,
        borderRadius: 32,
        padding: '30px 36px',
        ...style,
      }}
    >
      {children}
    </div>
  );
}

export function Pill({
  children,
  color,
  style,
}: {
  children: ReactNode;
  color: string;
  style?: CSSProperties;
}) {
  return (
    <span
      style={{
        display: 'inline-block',
        fontFamily: t.mono,
        fontWeight: 700,
        fontSize: t.ui - 4,
        color,
        background: `${color}22`,
        border: `2px solid ${color}88`,
        borderRadius: 16,
        padding: '6px 18px',
        ...style,
      }}
    >
      {children}
    </span>
  );
}

/** Project mark: a stack of thread lines condensing into one highlighted line. Original artwork. */
export function Mark({size = 64}: {size?: number}) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64">
      <rect x="0" y="0" width="64" height="64" rx="16" fill={t.accent} />
      <rect x="14" y="16" width="36" height="6" rx="3" fill="#0a0f1c" opacity="0.45" />
      <rect x="14" y="29" width="28" height="6" rx="3" fill="#0a0f1c" opacity="0.45" />
      <rect x="14" y="42" width="36" height="7" rx="3.5" fill="#0a0f1c" />
    </svg>
  );
}

/** Persistent top bar: keeps the project name and builder visible. */
export function TopBar({opacity}: {opacity: number}) {
  return (
    <div
      style={{
        position: 'absolute',
        top: 96,
        left: t.side,
        right: t.side,
        display: 'flex',
        alignItems: 'center',
        gap: 20,
        opacity,
        fontFamily: t.font,
      }}
    >
      <Mark size={60} />
      <div style={{fontSize: 36, fontWeight: 700, color: t.text}}>AI Reddit Digest</div>
      <div style={{flex: 1}} />
      <div style={{fontSize: 30, color: t.muted}}>by Nitzan Gal</div>
    </div>
  );
}

export function ChatBubble({
  side,
  children,
  style,
}: {
  side: 'user' | 'bot';
  children: ReactNode;
  style?: CSSProperties;
}) {
  const user = side === 'user';
  return (
    <div style={{display: 'flex', justifyContent: user ? 'flex-end' : 'flex-start'}}>
      <div
        style={{
          maxWidth: '88%',
          background: user ? t.userBubble : t.botBubble,
          border: user ? 'none' : `2px solid ${t.line}`,
          borderRadius: 30,
          borderBottomRightRadius: user ? 8 : 30,
          borderBottomLeftRadius: user ? 30 : 8,
          padding: '22px 30px',
          fontSize: 40,
          lineHeight: 1.3,
          ...style,
        }}
      >
        {children}
      </div>
    </div>
  );
}

/** Characters revealed by frame, with a blinking caret while typing. */
export function Typed({text, from, cps = 1.1}: {text: string; from: number; cps?: number}) {
  const f = useCurrentFrame();
  const n = Math.max(0, Math.min(text.length, Math.floor((f - from) * cps)));
  const typing = n < text.length && f >= from;
  const caret = typing && Math.floor(f / 8) % 2 === 0;
  return (
    <span>
      {text.slice(0, n)}
      <span style={{opacity: caret ? 1 : 0, color: t.accent}}>|</span>
    </span>
  );
}

export function TypingDots({from, to}: {from: number; to: number}) {
  const f = useCurrentFrame();
  if (f < from || f >= to) return null;
  return (
    <ChatBubble side="bot" style={{padding: '24px 30px'}}>
      <div style={{display: 'flex', gap: 12}}>
        {[0, 1, 2].map((i) => (
          <div
            key={i}
            style={{
              width: 16,
              height: 16,
              borderRadius: 8,
              background: t.muted,
              opacity: 0.35 + 0.65 * (Math.floor((f - from) / 5 + 3 - i) % 3 === 0 ? 1 : 0),
            }}
          />
        ))}
      </div>
    </ChatBubble>
  );
}

export function ChatHeader() {
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 18,
        paddingBottom: 26,
        borderBottom: `2px solid ${t.line}`,
        marginBottom: 30,
      }}
    >
      <Mark size={56} />
      <div>
        <div style={{fontSize: 36, fontWeight: 700}}>AI Reddit Digest</div>
        <div style={{fontSize: 26, color: t.muted}}>bot · chat</div>
      </div>
    </div>
  );
}
