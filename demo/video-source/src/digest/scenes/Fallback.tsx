import {SAFE_REPLY, UNKNOWN} from '../evidence';
import {SCENES, t} from '../theme';
import {Card, ChatBubble, Disclosure, Headline, Kicker, Pill, Reveal, Scene} from '../ui';

// Shortened (2 bars) to give the architecture scene more room.
export function Fallback() {
  return (
    <Scene duration={SCENES.fallback}>
      <div style={{position: 'absolute', left: t.side, right: t.side, top: 236}}>
        <Reveal at={0}>
          <Kicker color={t.amber}>When it doesn’t know</Kicker>
        </Reveal>
        <Reveal at={4} style={{marginTop: 18}}>
          <Headline>It says so, instead of guessing.</Headline>
        </Reveal>
      </div>
      <div style={{position: 'absolute', left: t.side, right: t.side, top: 580}}>
        <Reveal at={10}>
          <Card style={{fontSize: t.ui, lineHeight: 1.3}}>
            “{UNKNOWN.question}”
            <div style={{display: 'flex', alignItems: 'center', gap: 16, marginTop: 16}}>
              <Pill color={t.amber}>confidence: {UNKNOWN.confidence.toUpperCase()}</Pill>
              <span style={{fontSize: 30, color: t.muted}}>made-up product</span>
            </div>
          </Card>
        </Reveal>
        <Reveal at={30} style={{marginTop: 40}}>
          <ChatBubble side="bot" style={{maxWidth: '100%', borderColor: `${t.amber}88`, fontSize: 44}}>
            {SAFE_REPLY}
          </ChatBubble>
        </Reveal>
      </div>
      <Disclosure at={20}>Real reply text · empty search simulated</Disclosure>
    </Scene>
  );
}
