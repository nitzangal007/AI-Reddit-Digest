import type {ReactNode} from 'react';
import {useCurrentFrame} from 'remotion';
import {FOLLOWUP, ROUTED} from '../evidence';
import {SCENES, t} from '../theme';
import {ChatBubble, Disclosure, Headline, Kicker, Pill, Reveal, Scene, inAt} from '../ui';

function Row({
  k,
  children,
  changed,
  at,
}: {
  k: string;
  children: ReactNode;
  changed?: boolean;
  at: number;
}) {
  const f = useCurrentFrame();
  const p = inAt(f, at, 12);
  const color = changed ? t.accent : t.teal;
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 20,
        padding: '16px 24px',
        borderRadius: 20,
        background: changed ? `${t.accent}1c` : 'transparent',
        border: changed ? `2px solid ${t.accent}88` : '2px solid transparent',
        borderBottom: changed ? undefined : `2px solid ${t.line}`,
        opacity: p,
        translate: `${(1 - p) * 24}px 0px`,
      }}
    >
      <div style={{width: 230, fontFamily: t.mono, fontSize: 34, color: t.muted}}>{k}</div>
      <div style={{flex: 1, fontFamily: t.mono, fontSize: 38, fontWeight: 700, lineHeight: 1.3}}>{children}</div>
      <div
        style={{
          fontSize: 26,
          fontWeight: 700,
          letterSpacing: 2,
          color,
          border: `2px solid ${color}88`,
          borderRadius: 999,
          padding: '6px 16px',
        }}
      >
        {changed ? 'CHANGES' : 'KEPT'}
      </div>
    </div>
  );
}

export function Followup() {
  return (
    <Scene duration={SCENES.followup}>
      <div style={{position: 'absolute', left: t.side, right: t.side, top: 236}}>
        <Reveal at={0}>
          <Kicker>Follow-ups</Kicker>
        </Reveal>
        <Reveal at={4} style={{marginTop: 18}}>
          <Headline>It remembers the conversation.</Headline>
        </Reveal>
      </div>
      <div style={{position: 'absolute', left: t.side, right: t.side, top: 560}}>
        <Reveal at={14}>
          <ChatBubble side="user" style={{fontSize: 44}}>
            {FOLLOWUP.message}
          </ChatBubble>
        </Reveal>
        <Reveal at={32} style={{marginTop: 30, display: 'flex', alignItems: 'center', gap: 18}}>
          <span style={{fontSize: 34, color: t.muted}}>classified as</span>
          <Pill color={t.teal}>{FOLLOWUP.type}</Pill>
        </Reveal>
        <div style={{marginTop: 36, display: 'flex', flexDirection: 'column', gap: 6}}>
          <Row k="time" changed at={50}>
            <span style={{color: t.muted, textDecoration: 'line-through'}}>{ROUTED.time}</span>
            <span style={{color: t.accent}}> → {FOLLOWUP.time}</span>
          </Row>
          <Row k="topic" at={76}>{ROUTED.topic}</Row>
          <Row k="intent" at={83}>{ROUTED.intent}</Row>
          <Row k="entity" at={90}>{ROUTED.entity}</Row>
          <Row k="communities" at={97}>
            <span style={{fontSize: 32}}>{ROUTED.searched.map((s) => `r/${s}`).join(' ')}</span>
          </Row>
          <Row k="Gemini" at={104}>
            <span style={{fontFamily: t.font, fontWeight: 600, fontSize: 36}}>also gets the first question</span>
          </Row>
        </div>
      </div>
      <Disclosure at={40}>Real follow-up logic output (app/conversation.py)</Disclosure>
    </Scene>
  );
}
