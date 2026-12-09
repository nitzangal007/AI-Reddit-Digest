import {Composition, Folder} from 'remotion';
import registry from '../compositions.json';
import {DigestVideo} from './digest/DigestVideo';
import {SCENES, TOTAL} from './digest/theme';
import {Hook} from './digest/scenes/Hook';
import {Ask} from './digest/scenes/Ask';
import {Architecture} from './digest/scenes/Architecture';
import {Followup} from './digest/scenes/Followup';
import {Fallback} from './digest/scenes/Fallback';
import {Close} from './digest/scenes/Close';

const {reviewFrames: _review, ...main} = registry.DigestRecruiter;
if (main.durationInFrames !== TOTAL) {
  throw new Error(`compositions.json duration ${main.durationInFrames} != scene total ${TOTAL}`);
}
const size = {width: main.width, height: main.height, fps: main.fps};

export function Root() {
  return (
    <>
      <Composition {...main} id="DigestRecruiter" component={DigestVideo} defaultProps={{withAudio: true}} />
      {/* Individual scenes for editing (no background/top bar). */}
      <Folder name="Scenes">
        <Composition {...size} id="S1-Hook" component={Hook} durationInFrames={SCENES.hook} />
        <Composition {...size} id="S2-Ask" component={Ask} durationInFrames={SCENES.ask} />
        <Composition {...size} id="S3-Architecture" component={Architecture} durationInFrames={SCENES.architecture} />
        <Composition {...size} id="S4-Followup" component={Followup} durationInFrames={SCENES.followup} />
        <Composition {...size} id="S5-Fallback" component={Fallback} durationInFrames={SCENES.fallback} />
        <Composition {...size} id="S6-Close" component={Close} durationInFrames={SCENES.close} />
      </Folder>
    </>
  );
}
