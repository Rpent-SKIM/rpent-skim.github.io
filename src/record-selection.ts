import type { MotionRuntime } from './site-motion';

type Pixel = { x: number; y: number };
type Frame = Pixel & { width: number; height: number };

const colors = ['#ad73ff', '#ff55c8', '#43eaff'];
const retained = [0, 3, 5, 7, 9, 12, 14, 16, 19];
// The initial scene, a mug transfer and the finished task.
const featured = [0, 3, 19];
const frameAtlas = './assets/replays/libero/selection-frames.jpg';
const tiles = Array.from({ length: 40 }, (_, index) => ({
  column: index % 8, row: Math.floor(index / 8),
}));

const clamp = (value: number) => Math.max(0, Math.min(1, value));
const smooth = (value: number) => { const t = clamp(value); return t * t * (3 - 2 * t); };
const hash = (value: number) => { const n = Math.sin(value * 127.1 + 311.7) * 43758.5453; return n - Math.floor(n); };
const interpolate = (from: number, to: number, progress: number) => from + (to - from) * progress;

function rectangle({ x, y, width, height }: Frame, samples: number): Pixel[] {
  return Array.from({ length: samples }, (_, index) => {
    const distance = index / samples * (width + height) * 2;
    if (distance < width) return { x: x + distance, y };
    if (distance < width + height) return { x: x + width, y: y + distance - width };
    if (distance < width * 2 + height) return { x: x + width * 2 + height - distance, y: y + height };
    return { x, y: y + (width + height) * 2 - distance };
  });
}

const targetFrames = colors.map((_, index): Frame => ({ x: 92 + index * 254, y: 480 - index * 146, width: 224, height: 140 }));
const targets = targetFrames.map(frame => rectangle(frame, 180));
const records = Array.from({ length: 20 }, (_, index) => {
  const selected = retained.indexOf(index);
  const group = selected % 3;
  const frame = { x: 76 + index % 4 * 216, y: 86 + Math.floor(index / 4) * 116, width: 144, height: 90 };
  const pixels = rectangle(frame, 60);
  return {
    index, frame, group, delay: hash(index + 8) * .12,
    pixels: pixels.map((pixel, point) => ({
      ...pixel,
      target: selected < 0 ? pixel : targets[group][Math.floor(selected / 3) * pixels.length + point],
      driftX: (hash(index * pixels.length + point + 1) - .4) * 180,
      driftY: 36 + hash(index * pixels.length + point + 2) * 180,
      delay: hash(index * pixels.length + point + 3) * .08,
    })),
  };
});

function paintScreenshot(context: CanvasRenderingContext2D, atlas: HTMLImageElement, record: typeof records[number], progress: number, dropped: number) {
  const { index, frame, group } = record;
  const sx = index % 5 * 160;
  const sy = Math.floor(index / 5) * 100;
  const merge = smooth((progress - .4 - record.delay * .4) / .4);
  const kept = group >= 0;
  const isFeatured = featured[group] === index;
  if (dropped === 1 || (merge === 1 && !isFeatured)) return;

  const travel = kept ? merge : dropped;
  if (travel === 0 || (merge === 1 && isFeatured)) {
    const { x, y, width, height } = travel === 0 ? frame : targetFrames[group];
    context.globalAlpha = 1;
    context.drawImage(atlas, sx, sy, 160, 100, x, y, width, height);
    return;
  }

  const target = targetFrames[group] ?? frame;
  const arc = Math.sin(merge * Math.PI);
  context.globalAlpha = kept ? (isFeatured ? 1 : 1 - merge) : 1 - dropped;
  tiles.forEach(({ column, row }, tile) => {
    const seed = index * tiles.length + tile;
    const x = frame.x + column * frame.width / 8;
    const y = frame.y + row * frame.height / 5;
    const tx = target.x + (isFeatured ? column * target.width / 8 : target.width / 2);
    const ty = target.y + (isFeatured ? row * target.height / 5 : target.height / 2);
    const scatter = kept ? arc : dropped;
    const driftX = (hash(seed + 1) - .5) * 160 * scatter;
    const driftY = (40 + hash(seed + 2) * 140) * scatter;
    const shrink = 1 - (kept && isFeatured ? arc * .5 : travel * .85);
    const width = interpolate(frame.width, target.width, merge) / 8 * shrink;
    const height = interpolate(frame.height, target.height, merge) / 5 * shrink;
    context.drawImage(atlas, sx + column * 20, sy + row * 20, 20, 20,
      Math.round(interpolate(x, tx, merge) + driftX), Math.round(interpolate(y, ty, merge) - driftY), width, height);
  });
}

export function createRecordSelection(root: HTMLElement, motion: MotionRuntime) {
  const host = root.querySelector<HTMLElement>('.method-scroll')!;
  const stage = host.querySelector<HTMLElement>('.method-sticky')!;
  const canvas = host.querySelector<HTMLCanvasElement>('.record-selection canvas')!;
  const context = canvas.getContext('2d');
  if (!context) return;
  const atlas = new Image();
  let previous = -1;

  const paint = (progress: number) => {
    context.clearRect(0, 0, canvas.width, canvas.height);
    const selection = smooth((progress - .08) / .2);
    if (atlas.naturalWidth) {
      for (const record of records) {
        const dropped = record.group < 0 ? smooth((progress - .14 - record.delay) / .24) : 0;
        paintScreenshot(context, atlas, record, progress, dropped);
      }
    }

    // The original edge pixels travel to the final outlines. Scrolling back reverses every path.
    for (const record of records) {
      const kept = record.group >= 0;
      const dropped = kept ? 0 : smooth((progress - .14 - record.delay) / .24);
      if (dropped === 1) continue;
      context.fillStyle = kept ? colors[record.group] : '#7a739f';
      for (const pixel of record.pixels) {
        const merge = smooth((progress - .4 - pixel.delay) / .42);
        const arc = Math.sin(merge * Math.PI);
        const x = interpolate(pixel.x, pixel.target.x, merge) + pixel.driftX * (kept ? arc * .6 : dropped);
        const y = interpolate(pixel.y, pixel.target.y, merge) - pixel.driftY * (kept ? arc : dropped);
        const alpha = kept ? .6 + selection * .4 : (1 - dropped) * .65;
        const size = kept ? 2.8 + merge * .6 : 3.4 * (1 - dropped * .7);
        context.globalAlpha = alpha * .12;
        context.fillRect(Math.round(x) - 2, Math.round(y) - 2, size + 4, size + 4);
        context.globalAlpha = alpha;
        context.fillRect(Math.round(x), Math.round(y), size, size);
      }
    }
    context.globalAlpha = 1;
    canvas.dataset.progress = progress.toFixed(3);
  };

  atlas.addEventListener('load', () => { if (previous >= 0) paint(previous); }, { once: true });
  atlas.src = frameAtlas;
  motion.watch(host, () => {
    if (motion.paused && !motion.reduced && previous >= 0) return;
    const inset = Number.parseFloat(getComputedStyle(stage).top) || 0;
    const distance = Math.max(1, host.offsetHeight - stage.offsetHeight);
    const progress = motion.reduced ? 1 : clamp((inset - host.getBoundingClientRect().top) / distance);
    if (progress !== previous) paint(progress);
    previous = progress;
  });
}
