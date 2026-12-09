import {interpolate, useCurrentFrame} from 'remotion';
import {SCENES, t} from '../theme';
import {Headline, Kicker, Reveal, Scene, inAt} from '../ui';

// Many threads condense into one digest card: the product idea in one motion.
const THREADS = 6;

export function Hook() {
  const f = useCurrentFrame();
  const squeeze = inAt(f, 42, 34);
  const digest = inAt(f, 70, 18);
  return (
    <Scene duration={SCENES.hook} fadeIn={false}>
      <div style={{position: 'absolute', left: t.side, right: t.side, top: 300}}>
        <Reveal at={-20}>
          <Kicker>Portfolio project · Python</Kicker>
        </Reveal>
        <Reveal at={-20} style={{marginTop: 26}}>
          <Headline size={t.h1}>Reddit has answers,</Headline>
        </Reveal>
        <Reveal at={-20}>
          <Headline size={t.h1}>
            <span style={{color: t.muted}}>buried in threads.</span>
          </Headline>
        </Reveal>
        <Reveal at={14} style={{marginTop: 34}}>
          <div style={{fontSize: t.body, lineHeight: 1.3, color: t.text}}>
            This bot reads them and sends you a{' '}
            <span style={{color: t.accent, fontWeight: 700}}>short digest</span> in chat.
          </div>
        </Reveal>
      </div>

      {/* Thread cards → one digest */}
      <div style={{position: 'absolute', left: t.side, right: t.side, top: 960, height: 760}}>
        {Array.from({length: THREADS}).map((_, i) => {
          const spreadY = i * 108;
          const stackY = 250 + i * 8;
          const y = interpolate(squeeze, [0, 1], [spreadY, stackY]);
          const appear = 1; // visible from frame 0 so the thumbnail shows the "many threads" state
          const opacity = appear * interpolate(digest, [0, 0.45], [1, 0], {extrapolateRight: 'clamp'});
          return (
            <div
              key={i}
              style={{
                position: 'absolute',
                left: i % 2 ? 40 : 0,
                right: i % 2 ? 0 : 40,
                top: y,
                height: 88,
                borderRadius: 22,
                background: t.surface,
                border: `2px solid ${t.line}`,
                opacity,
                display: 'flex',
                alignItems: 'center',
                gap: 22,
                padding: '0 28px',
              }}
            >
              <div style={{width: 44, height: 44, borderRadius: 22, background: t.raised}} />
              <div style={{flex: 1}}>
                <div style={{height: 14, width: `${60 + ((i * 17) % 30)}%`, borderRadius: 7, background: '#33415e'}} />
                <div style={{height: 12, width: `${35 + ((i * 23) % 25)}%`, borderRadius: 6, background: '#26324a', marginTop: 12}} />
              </div>
              <div style={{fontSize: 26, color: t.muted, fontFamily: t.mono}}>{`${[312, 128, 87, 451, 64, 209][i]} comments`}</div>
            </div>
          );
        })}
        <div
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            top: 190,
            opacity: digest,
            scale: interpolate(digest, [0, 1], [0.94, 1]),
            borderRadius: 28,
            background: t.surface,
            border: `3px solid ${t.accent}`,
            padding: '30px 36px',
            boxShadow: `0 0 80px ${t.accent}33`,
          }}
        >
          <div style={{fontSize: 34, fontWeight: 700, color: t.accent, letterSpacing: 2}}>DIGEST</div>
          {[92, 78, 64].map((w, i) => (
            <div key={i} style={{display: 'flex', alignItems: 'center', gap: 18, marginTop: 22}}>
              <div style={{width: 14, height: 14, borderRadius: 7, background: t.accent}} />
              <div style={{height: 16, width: `${w}%`, borderRadius: 8, background: '#3a4766'}} />
            </div>
          ))}
        </div>
      </div>
    </Scene>
  );
}
