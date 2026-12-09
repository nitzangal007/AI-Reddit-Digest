import {AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {SCENES, TOTAL, t} from './theme';
import {TopBar} from './ui';
import {Hook} from './scenes/Hook';
import {Ask} from './scenes/Ask';
import {Architecture} from './scenes/Architecture';
import {Followup} from './scenes/Followup';
import {Fallback} from './scenes/Fallback';
import {Close} from './scenes/Close';

const ORDER = [
  ['Hook', SCENES.hook, Hook],
  ['Ask', SCENES.ask, Ask],
  ['Architecture', SCENES.architecture, Architecture],
  ['Followup', SCENES.followup, Followup],
  ['Fallback', SCENES.fallback, Fallback],
  ['Close', SCENES.close, Close],
] as const;

export const SCENE_STARTS = ORDER.reduce<Record<string, number>>((acc, [name], i) => {
  acc[name] = ORDER.slice(0, i).reduce((s, [, d]) => s + d, 0);
  return acc;
}, {});

export function DigestVideo({withAudio = true}: {withAudio?: boolean}) {
  const f = useCurrentFrame();
  const closeAt = SCENE_STARTS.Close;
  const barOpacity = interpolate(f, [0, closeAt - 6, closeAt + 4], [1, 1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  return (
    <AbsoluteFill style={{background: t.bg}}>
      <AbsoluteFill
        style={{
          background:
            'radial-gradient(ellipse at 0% 100%, #ff8a3d1c 0, transparent 55%), radial-gradient(ellipse at 100% 0%, #3b4bdb26 0, transparent 50%)',
        }}
      />
      <TopBar opacity={barOpacity} />
      {ORDER.map(([name, duration, Comp]) => (
        <Sequence key={name} name={name} from={SCENE_STARTS[name]} durationInFrames={duration}>
          <Comp />
        </Sequence>
      ))}
      {withAudio && (
        <Audio
          src={staticFile('audio/music-a-drive.wav')}
          volume={(fr) =>
            interpolate(fr, [0, 3, TOTAL - 6, TOTAL], [0, 1, 1, 0], {
              extrapolateLeft: 'clamp',
              extrapolateRight: 'clamp',
            })
          }
        />
      )}
    </AbsoluteFill>
  );
}
