import {useCurrentFrame} from 'remotion';
import {ROUTED} from '../evidence';
import {SCENES, t} from '../theme';
import {ChatBubble, ChatHeader, Disclosure, Headline, Kicker, Reveal, Scene, Typed, TypingDots, inAt} from '../ui';

const TYPE_FROM = 14;
const SEND = 52;
const REPLY = 84;

// Illustrative digest shaped like the project's "news" prompt template
// (key developments as bullets + community reaction). Deliberately generic so it
// stays sensible over time. Not real Reddit data.
const REPLY_LINES = [
  'New features: early impressions',
  'Prompt tips people are sharing',
  'Known issues + workarounds',
];

export function Ask() {
  const f = useCurrentFrame();
  const sent = f >= SEND;
  return (
    <Scene duration={SCENES.ask}>
      <div style={{position: 'absolute', left: t.side, right: t.side, top: 250}}>
        <Reveal at={0}>
          <Kicker>What you can do</Kicker>
        </Reveal>
        <Reveal at={4} style={{marginTop: 20}}>
          <Headline>Ask a question in plain English.</Headline>
        </Reveal>
      </div>

      <Reveal at={8} style={{position: 'absolute', left: t.side, right: t.side, top: 520, height: 1060}}>
        <div
          style={{
            height: '100%',
            background: t.surface,
            border: `2px solid ${t.line}`,
            borderRadius: 40,
            padding: '30px 34px',
            display: 'flex',
            flexDirection: 'column',
          }}
        >
          <ChatHeader />
          <div style={{flex: 1, display: 'flex', flexDirection: 'column', gap: 26}}>
            {sent && (
              <div style={{opacity: inAt(f, SEND, 8), translate: `0px ${(1 - inAt(f, SEND, 8)) * 30}px`}}>
                <ChatBubble side="user" style={{fontSize: 44}}>{ROUTED.question}</ChatBubble>
              </div>
            )}
            <TypingDots from={SEND + 8} to={REPLY} />
            {f >= REPLY && (
              <div style={{opacity: inAt(f, REPLY, 10)}}>
                <ChatBubble side="bot" style={{fontSize: 44}}>
                  <div style={{fontWeight: 700, marginBottom: 10}}>ChatGPT · past week</div>
                  {REPLY_LINES.map((line, i) => (
                    <div
                      key={line}
                      style={{
                        display: 'flex',
                        gap: 14,
                        marginTop: 8,
                        opacity: inAt(f, REPLY + 8 + i * 7, 10),
                      }}
                    >
                      <span style={{color: t.accent}}>•</span>
                      <span>{line}</span>
                    </div>
                  ))}
                  <div style={{marginTop: 16, color: t.muted, opacity: inAt(f, REPLY + 32, 10)}}>
                    Mood: curious, a bit skeptical
                  </div>
                </ChatBubble>
              </div>
            )}
          </div>
          {/* Composer */}
          <div
            style={{
              borderRadius: 999,
              background: t.raised,
              border: `2px solid ${f >= TYPE_FROM && !sent ? t.accent : t.line}`,
              padding: '20px 30px',
              fontSize: 36,
              color: sent || f < TYPE_FROM ? t.muted : t.text,
              minHeight: 50,
            }}
          >
            {sent || f < TYPE_FROM ? 'Message' : <Typed text={ROUTED.question} from={TYPE_FROM} cps={1.1} />}
          </div>
        </div>
      </Reveal>

      <Reveal at={150} style={{position: 'absolute', left: t.side, right: t.side, top: 1612, textAlign: 'center'}}>
        <div style={{fontSize: t.ui, color: t.text}}>
          Or schedule it: <span style={{color: t.accent, fontWeight: 700}}>daily · weekly · email</span>
        </div>
      </Reveal>
      <Disclosure at={REPLY + 4}>Sample digest · illustrative, not real Reddit data</Disclosure>
    </Scene>
  );
}
