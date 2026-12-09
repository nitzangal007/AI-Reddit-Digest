import {REPO} from '../evidence';
import {SCENES, t} from '../theme';
import {Mark, Reveal, Scene} from '../ui';

const STACK = ['Python', 'Telegram bot', 'Reddit API · PRAW', 'Gemini API', 'SQLite', 'Scheduled jobs', 'SMTP email'];

export function Close() {
  const [host, name] = [REPO.slice(0, REPO.lastIndexOf('/') + 1), REPO.slice(REPO.lastIndexOf('/') + 1)];
  return (
    <Scene duration={SCENES.close} fadeOut={false}>
      <div
        style={{
          position: 'absolute',
          left: t.side,
          right: t.side,
          top: 400,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          textAlign: 'center',
        }}
      >
        <Reveal at={0}>
          <Mark size={150} />
        </Reveal>
        <Reveal at={6} style={{marginTop: 40}}>
          <div style={{fontSize: 96, fontWeight: 700, letterSpacing: -3}}>AI Reddit Digest</div>
        </Reveal>
        <Reveal at={12} style={{marginTop: 10}}>
          <div style={{fontSize: 52, color: t.muted}}>Built by Nitzan Gal</div>
        </Reveal>
        <div style={{display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 16, marginTop: 60}}>
          {STACK.map((s, i) => (
            <Reveal key={s} at={20 + i * 3} rise={10}>
              <div
                style={{
                  fontSize: 38,
                  padding: '12px 26px',
                  borderRadius: 999,
                  border: `2px solid ${t.line}`,
                  background: t.surface,
                }}
              >
                {s}
              </div>
            </Reveal>
          ))}
        </div>
        <Reveal at={40} style={{marginTop: 80, width: '100%'}}>
          <div
            style={{
              border: `3px solid ${t.accent}`,
              borderRadius: 32,
              padding: '32px 30px',
              background: t.surface,
            }}
          >
            <div style={{fontSize: 30, color: t.muted, letterSpacing: 3, fontWeight: 700}}>SOURCE CODE</div>
            <div style={{fontSize: 50, fontWeight: 700, color: t.accent, marginTop: 14, lineHeight: 1.2}}>
              {host}
              <br />
              {name}
            </div>
          </div>
        </Reveal>
        <Reveal at={52} style={{marginTop: 40}}>
          <div style={{fontSize: 38, color: t.muted, lineHeight: 1.35}}>
            Hosted bot is offline · runs locally
            <br />
            with your own API keys
          </div>
        </Reveal>
      </div>
    </Scene>
  );
}
