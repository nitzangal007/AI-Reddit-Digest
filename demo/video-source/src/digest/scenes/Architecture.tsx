import type {ReactNode} from 'react';
import {Easing, interpolate, useCurrentFrame} from 'remotion';
import {ROUTED} from '../evidence';
import {SCENES, t} from '../theme';
import {Disclosure, Headline, Kicker, Reveal, Scene, inAt} from '../ui';

/*
 * One message, end to end. A single vertical rail carries the message token from
 * Telegram (top) through parsing, community selection and Reddit retrieval — grouped as
 * "my code decides where to search" — into Gemini, and back to Telegram (bottom).
 * Every node position, dot, group box and the token path derive from LAYOUT below.
 */

type Stage = 'io' | 'code' | 'gemini';
type NodeSpec = {id: string; stage: Stage; title: string; h: number; arrive: number};

const RAIL_X = 132;
const CARD_L = 196;
const CARD_R = 1000;
const TOP = 576;
const GAP = 18;
const TAB = 50; // group label height
const GROUP_PAD = 16;

// arrive = frame the token reaches the node centre (scene-local)
const NODES: NodeSpec[] = [
  {id: 'in', stage: 'io', title: 'Message arrives in Telegram', h: 124, arrive: 24},
  {id: 'parse', stage: 'code', title: 'Parse the question', h: 196, arrive: 66},
  {id: 'route', stage: 'code', title: 'Pick communities to search', h: 150, arrive: 120},
  {id: 'fetch', stage: 'code', title: 'Search Reddit in each one', h: 150, arrive: 170},
  {id: 'gemini', stage: 'gemini', title: 'Summarize with Gemini', h: 132, arrive: 236},
  {id: 'out', stage: 'io', title: 'Digest sent back to Telegram', h: 132, arrive: 284},
];
const DWELL = 8; // token pauses on each node

function computeLayout() {
  let y = TOP;
  let prev: Stage | null = null;
  const out: (NodeSpec & {top: number; cy: number})[] = [];
  const groups: Record<'code' | 'gemini', {top: number; bottom: number}> = {
    code: {top: 0, bottom: 0},
    gemini: {top: 0, bottom: 0},
  };
  for (const n of NODES) {
    const enteringGroup = n.stage !== 'io' && n.stage !== prev;
    const leavingGroup = prev && prev !== 'io' && prev !== n.stage;
    if (leavingGroup) {
      groups[prev as 'code' | 'gemini'].bottom = y - GAP + GROUP_PAD;
      y += GROUP_PAD;
    }
    if (enteringGroup) {
      groups[n.stage as 'code' | 'gemini'].top = y;
      y += TAB;
    }
    out.push({...n, top: y, cy: y + n.h / 2});
    y += n.h + GAP;
    prev = n.stage;
  }
  return {nodes: out, groups};
}
const LAYOUT = computeLayout();

const STAGE_COLOR: Record<Stage, string> = {io: t.text, code: t.accent, gemini: t.gemini};

/** Token y for a scene-local frame: eased travel between node centres, short dwell on each. */
function tokenY(f: number) {
  const ns = LAYOUT.nodes;
  if (f <= ns[0].arrive) return ns[0].cy;
  for (let i = 1; i < ns.length; i++) {
    const leave = ns[i - 1].arrive + DWELL;
    if (f <= leave) return ns[i - 1].cy;
    if (f <= ns[i].arrive) {
      return interpolate(f, [leave, ns[i].arrive], [ns[i - 1].cy, ns[i].cy], {
        easing: Easing.bezier(0.45, 0, 0.25, 1),
      });
    }
  }
  return ns[ns.length - 1].cy;
}

function Chip({children, color, at}: {children: ReactNode; color: string; at: number}) {
  const f = useCurrentFrame();
  const p = inAt(f, at, 10);
  return (
    <span
      style={{
        display: 'inline-block',
        fontFamily: t.mono,
        fontWeight: 700,
        fontSize: 30,
        color,
        background: `${color}1f`,
        border: `2px solid ${color}77`,
        borderRadius: 12,
        padding: '4px 14px',
        marginRight: 10,
        marginTop: 10,
        opacity: p,
        translate: `0px ${(1 - p) * 8}px`,
      }}
    >
      {children}
    </span>
  );
}

function Detail({children, at}: {children: ReactNode; at: number}) {
  const f = useCurrentFrame();
  return (
    <div style={{fontSize: 34, lineHeight: 1.3, color: t.muted, marginTop: 6, opacity: inAt(f, at, 12)}}>
      {children}
    </div>
  );
}

function NodeBody({id, arrive}: {id: string; arrive: number}) {
  const a = arrive + 2;
  switch (id) {
    case 'in':
      return <Detail at={a}>“{ROUTED.question}”</Detail>;
    case 'parse':
      return (
        <div>
          <Chip color={t.text} at={a}>topic: {ROUTED.topic}</Chip>
          <Chip color={t.text} at={a + 5}>intent: {ROUTED.intent}</Chip>
          <Chip color={t.text} at={a + 10}>time: {ROUTED.time}</Chip>
          <Chip color={t.text} at={a + 15}>entity: {ROUTED.entity}</Chip>
          <Chip color={t.teal} at={a + 20}>confidence: {ROUTED.confidence.toUpperCase()}</Chip>
        </div>
      );
    case 'route':
      return (
        <div>
          {ROUTED.searched.map((s, i) => (
            <Chip key={s} color={t.accent} at={a + i * 6}>
              r/{s}
            </Chip>
          ))}
        </div>
      );
    case 'fetch':
      return (
        <Detail at={a}>
          Keeps the best {ROUTED.postsKept} posts + top comments
        </Detail>
      );
    case 'gemini':
      return <Detail at={a}>The prompt contains only those posts</Detail>;
    case 'out':
      return <Detail at={a}>Reply appears in the same chat</Detail>;
    default:
      return null;
  }
}

function GroupBox({
  stage,
  label,
  at,
}: {
  stage: 'code' | 'gemini';
  label: string;
  at: number;
}) {
  const f = useCurrentFrame();
  const g = LAYOUT.groups[stage];
  const color = STAGE_COLOR[stage];
  const p = inAt(f, at, 14);
  return (
    <div
      style={{
        position: 'absolute',
        left: CARD_L - 22,
        right: 1080 - CARD_R - 22,
        top: g.top,
        height: g.bottom - g.top,
        borderRadius: 30,
        border: `3px solid ${color}`,
        background: `${color}10`,
        opacity: p,
      }}
    >
      <div
        style={{
          position: 'absolute',
          left: 24,
          top: 10,
          fontSize: 28,
          fontWeight: 700,
          letterSpacing: 3,
          color,
        }}
      >
        {label}
      </div>
    </div>
  );
}

export function Architecture() {
  const f = useCurrentFrame();
  const ns = LAYOUT.nodes;
  const ty = tokenY(f);
  const tokenOn = inAt(f, ns[0].arrive - 10, 8);
  const done = f >= ns[ns.length - 1].arrive + 4;
  const tokenColor =
    ty > LAYOUT.groups.gemini.top && ty < LAYOUT.groups.gemini.bottom
      ? t.gemini
      : ty > LAYOUT.groups.code.top && ty < LAYOUT.groups.code.bottom
        ? t.accent
        : t.text;

  return (
    <Scene duration={SCENES.architecture}>
      {/* Thesis */}
      <div style={{position: 'absolute', left: t.side, right: t.side, top: 236}}>
        <Reveal at={0}>
          <Kicker>What I built · end to end</Kicker>
        </Reveal>
        <Reveal at={4} style={{marginTop: 18}}>
          <Headline size={72}>
            My code decides
            <br />
            <span style={{color: t.accent}}>where to search</span>
          </Headline>
        </Reveal>
        <Reveal at={14} style={{marginTop: 14}}>
          <div style={{fontSize: 42, fontWeight: 600, color: t.gemini}}>
            before Gemini summarizes anything.
          </div>
        </Reveal>
      </div>

      {/* Group frames */}
      <GroupBox stage="code" label="MY CODE · DECIDES WHERE TO SEARCH" at={ns[1].arrive - 14} />
      <GroupBox stage="gemini" label="GEMINI · SUMMARIZES ONLY THAT" at={ns[4].arrive - 14} />

      {/* Rail: dim full path + lit portion up to the token */}
      <div
        style={{
          position: 'absolute',
          left: RAIL_X - 3,
          top: ns[0].cy,
          width: 6,
          height: ns[ns.length - 1].cy - ns[0].cy,
          borderRadius: 3,
          background: t.line,
          opacity: inAt(f, 6, 12),
        }}
      />
      <div
        style={{
          position: 'absolute',
          left: RAIL_X - 3,
          top: ns[0].cy,
          width: 6,
          height: Math.max(0, ty - ns[0].cy),
          borderRadius: 3,
          background: `linear-gradient(${t.text}, ${t.accent} 30%, ${t.accent} 70%, ${t.gemini})`,
        }}
      />

      {/* Nodes */}
      {ns.map((n) => {
        const reached = f >= n.arrive - 2;
        const lit = inAt(f, n.arrive - 4, 8);
        const color = STAGE_COLOR[n.stage];
        return (
          <div key={n.id}>
            {/* rail dot */}
            <div
              style={{
                position: 'absolute',
                left: RAIL_X - 16,
                top: n.cy - 16,
                width: 32,
                height: 32,
                borderRadius: 16,
                background: reached ? color : t.bg,
                border: `4px solid ${reached ? color : t.line}`,
                opacity: inAt(f, 6, 12),
              }}
            />
            {/* card */}
            <div
              style={{
                position: 'absolute',
                left: CARD_L,
                width: CARD_R - CARD_L,
                top: n.top,
                height: n.h,
                borderRadius: 24,
                background: t.surface,
                border: `2px solid ${reached ? `${color}aa` : t.line}`,
                padding: '18px 26px',
                boxSizing: 'border-box',
                opacity: interpolate(lit, [0, 1], [0.35, 1]) * inAt(f, 6, 12),
              }}
            >
              <div style={{fontSize: 38, fontWeight: 700, color: reached ? t.text : t.muted}}>
                {n.title}
              </div>
              <NodeBody id={n.id} arrive={n.arrive} />
            </div>
          </div>
        );
      })}

      {/* Message token */}
      <div
        style={{
          position: 'absolute',
          left: RAIL_X - 20,
          top: ty - 20,
          width: 40,
          height: 40,
          borderRadius: 20,
          background: tokenColor,
          boxShadow: `0 0 36px 10px ${tokenColor}66`,
          opacity: tokenOn * (done ? 0 : 1),
        }}
      />

      <Disclosure at={40}>Real parser + routing output · commit 54f13c9</Disclosure>
    </Scene>
  );
}
