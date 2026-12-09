// Generate public/audio/music-a-drive.wav from tools/make_music.py when it is missing
// (or always with --force). The track is deterministic, so it is not committed.
import {existsSync, mkdirSync} from 'node:fs';
import {spawnSync} from 'node:child_process';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const wav = path.join(root, 'public', 'audio', 'music-a-drive.wav');
if (existsSync(wav) && !process.argv.includes('--force')) process.exit(0);
mkdirSync(path.dirname(wav), {recursive: true});
for (const py of ['python3', 'python']) {
  const r = spawnSync(py, [path.join(root, 'tools', 'make_music.py'), 'A', wav], {stdio: 'inherit'});
  if (!r.error && r.status === 0) process.exit(0);
}
console.error('Could not generate the music: install Python 3 with numpy (pip install numpy).');
process.exit(1);
