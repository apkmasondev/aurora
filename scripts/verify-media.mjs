import { existsSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';

const findFfprobe = () => {
  if (process.env.FFPROBE_PATH && existsSync(process.env.FFPROBE_PATH)) return process.env.FFPROBE_PATH;
  const direct = spawnSync('ffprobe', ['-version'], { encoding: 'utf8' });
  if (!direct.error && direct.status === 0) return 'ffprobe';

  if (process.platform === 'win32' && process.env.LOCALAPPDATA) {
    const wingetLink = join(process.env.LOCALAPPDATA, 'Microsoft', 'WinGet', 'Links', 'ffprobe.exe');
    if (existsSync(wingetLink)) return wingetLink;

    const packages = join(process.env.LOCALAPPDATA, 'Microsoft', 'WinGet', 'Packages');
    if (existsSync(packages)) {
      const pending = [packages];
      while (pending.length) {
        const directory = pending.pop();
        if (!directory) break;
        let entries;
        try {
          entries = readdirSync(directory, { withFileTypes: true });
        } catch {
          continue;
        }
        for (const entry of entries) {
          const path = join(directory, entry.name);
          if (entry.isFile() && entry.name.toLowerCase() === 'ffprobe.exe') return path;
          if (entry.isDirectory()) pending.push(path);
        }
      }
    }
  }
  throw new Error('Nie znaleziono ffprobe. Ustaw FFPROBE_PATH albo zainstaluj FFmpeg.');
};

const ffprobe = findFfprobe();
const mediaRoot = new URL('../dist/media/', import.meta.url);
const mediaPath = decodeURIComponent(mediaRoot.pathname).replace(/^\/(?:([A-Za-z]:))/, '$1');
const expected = [
  { file: 'aurora-borealis.mp4', duration: 9.5 },
  { file: 'aurora-australis.mp4', duration: 9 },
];

for (const item of expected) {
  const file = join(mediaPath, item.file);
  const result = spawnSync(ffprobe, [
    '-v', 'error',
    '-show_entries', 'format=duration:stream=codec_type,codec_name,width,height,r_frame_rate,pix_fmt',
    '-of', 'json',
    file,
  ], { encoding: 'utf8' });
  if (result.status !== 0) throw new Error(`${item.file}: ffprobe nie powiódł się\n${result.stderr}`);
  const data = JSON.parse(result.stdout);
  const video = data.streams.find((stream) => stream.codec_type === 'video');
  const audio = data.streams.filter((stream) => stream.codec_type === 'audio');
  const duration = Number(data.format.duration);

  if (!video) throw new Error(`${item.file}: brak strumienia wideo`);
  if (audio.length) throw new Error(`${item.file}: wykryto ${audio.length} strumień audio`);
  if (video.codec_name !== 'h264') throw new Error(`${item.file}: codec ${video.codec_name}, oczekiwano h264`);
  if (video.width !== 1280 || video.height !== 720) throw new Error(`${item.file}: ${video.width}x${video.height}, oczekiwano 1280x720`);
  if (video.r_frame_rate !== '24/1') throw new Error(`${item.file}: fps ${video.r_frame_rate}, oczekiwano 24/1`);
  if (video.pix_fmt !== 'yuv420p') throw new Error(`${item.file}: pixel format ${video.pix_fmt}, oczekiwano yuv420p`);
  if (Math.abs(duration - item.duration) > 0.08) throw new Error(`${item.file}: duration ${duration}, oczekiwano ~${item.duration}`);
}

for (const poster of ['aurora-borealis-poster.webp', 'aurora-australis-poster.webp']) {
  if (!existsSync(join(mediaPath, poster))) throw new Error(`Brak postera: ${poster}`);
}

console.log('media OK · H.264 · 1280×720 · 24 fps · yuv420p · audio 0');
