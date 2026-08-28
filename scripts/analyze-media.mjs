import { readFileSync } from "node:fs";

const WIDTH = 160;
const HEIGHT = 90;
const FPS = 24;
const FRAME_SIZE = WIDTH * HEIGHT;

function mse(a, b) {
  let sum = 0;
  for (let index = 0; index < FRAME_SIZE; index += 1) {
    const delta = a[index] - b[index];
    sum += delta * delta;
  }
  return sum / FRAME_SIZE;
}

function mean(frame) {
  let sum = 0;
  for (const value of frame) sum += value;
  return sum / FRAME_SIZE;
}

function analyze(name) {
  const data = readFileSync(new URL(`../docs/media/${name}-gray-160x90.raw`, import.meta.url));
  const frameCount = data.length / FRAME_SIZE;
  const frames = Array.from({ length: frameCount }, (_, index) =>
    data.subarray(index * FRAME_SIZE, (index + 1) * FRAME_SIZE),
  );
  const adjacent = frames.slice(1).map((frame, index) => mse(frames[index], frame));
  const adjacentMean = adjacent.reduce((sum, value) => sum + value, 0) / adjacent.length;
  const adjacentSorted = [...adjacent].sort((a, b) => a - b);
  const percentile = (p) => adjacentSorted[Math.floor((adjacentSorted.length - 1) * p)];
  const seam = mse(frames.at(-1), frames[0]);

  const candidates = [];
  const minimumFrames = FPS * 7;
  for (let start = 0; start < frameCount - minimumFrames; start += 1) {
    for (let end = start + minimumFrames; end < frameCount; end += 1) {
      const error = mse(frames[end], frames[start]);
      candidates.push({ start, end, duration: (end - start) / FPS, mse: error });
    }
  }
  candidates.sort((a, b) => a.mse - b.mse);

  return {
    name,
    frameCount,
    adjacentMse: {
      mean: adjacentMean,
      p50: percentile(0.5),
      p95: percentile(0.95),
      max: adjacentSorted.at(-1),
    },
    directSeam: {
      mse: seam,
      versusAdjacentMean: seam / adjacentMean,
      luminanceJump: mean(frames[0]) - mean(frames.at(-1)),
    },
    bestInternalCuts: candidates.slice(0, 10).map((candidate) => ({
      startSeconds: candidate.start / FPS,
      endSeconds: candidate.end / FPS,
      durationSeconds: candidate.duration,
      mse: candidate.mse,
      versusAdjacentMean: candidate.mse / adjacentMean,
    })),
  };
}

const names = process.argv.slice(2);
console.log(JSON.stringify((names.length ? names : ["australis", "borealis"]).map(analyze), null, 2));
