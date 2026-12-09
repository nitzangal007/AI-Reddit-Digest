// Reproduce the published file: render the picture with Remotion, then mux the music
// directly with FFmpeg (Remotion's audio mix comes out about 1.4 dB quieter).
import {spawnSync} from 'node:child_process';
import {existsSync, renameSync} from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const rendered = path.join(root, 'out', 'ai-reddit-digest-recruiter-1080x1920.mp4');
const final = path.join(root, 'out', 'AI-Reddit-Digest-Demo-Video.mp4');
const run = (cmd, args) => {
  const r = spawnSync(cmd, args, {cwd: root, stdio: 'inherit'});
  if (r.status !== 0) process.exit(r.status ?? 1);
};
if (existsSync(final)) {
  console.error(`Refusing to overwrite ${final}; move it first.`);
  process.exit(1);
}
if (!existsSync(rendered)) run(process.execPath, ['render.mjs', 'DigestRecruiter', 'out/ai-reddit-digest-recruiter-1080x1920.mp4', '1']);
const tmp = final.replace(/\.mp4$/, '.tmp.mp4');
run('ffmpeg', ['-v', 'error', '-y', '-i', rendered, '-i', 'public/audio/music-a-drive.wav',
  '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-ar', '48000',
  '-t', '46', '-movflags', '+faststart', tmp]);
run('ffmpeg', ['-v', 'error', '-xerror', '-i', tmp, '-f', 'null', '-']);
renameSync(tmp, final);
console.log(`Wrote and fully decoded ${final}`);
