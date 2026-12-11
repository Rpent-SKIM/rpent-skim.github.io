import { placementFraction, tabletopBeats, tabletopHeight, tabletopWidth } from './tabletop-beats';

import { createDepthView, type Point } from './tabletop-depth';
type ObjectName = 'ring' | 'cube' | 'cylinder';

const shoulder: Point = [-1.84, .56, -.41];
const home: Point = [-1.14, .7, .39];
const containers = {
  A: [1.50, 0, -.98],
  B: [1.74, 0, .08],
  C: [1.45, 0, 1.18],
} satisfies Record<string, Point>;
const foot = { w: .34, d: .32, h: .055 };
const floor = .028;
const ringHeight = .072;
const cubeSize = .212;
const cylinderHeight = .249;
const objectStart = {
  ring: [-.78, 0, .92],
  cube: [.12, 0, 1.18],
  cylinder: [.50, 0, -.55],
} satisfies Record<ObjectName, Point>;
const objectEnd = {
  ring: [containers.A[0], floor, containers.A[2]],
  cube: [containers.B[0], floor, containers.B[2]],
  cylinder: [containers.C[0], floor, containers.C[2]],
} satisfies Record<ObjectName, Point>;

const color = {
  line: '#bbc0df', dim: '#787d9d', grid: '#232438',
  accent: '#ff9b78', dimAccent: '#9a4f3a', pale: '#eef0ff', panel: '#10101e',
};

const ease = (value: number) => {
  const t = Math.max(0, Math.min(1, value));
  return t * t * (3 - 2 * t);
};
const mix = (a: Point, b: Point, t: number): Point => [
  a[0] + (b[0] - a[0]) * t,
  a[1] + (b[1] - a[1]) * t,
  a[2] + (b[2] - a[2]) * t,
];
const lift = ([x, y, z]: Point, amount: number): Point => [x, y + amount, z];
function carry(a: Point, b: Point, t: number, height: number) {
  const horizontal = ease((t - .18) / .64);
  const vertical = Math.min(ease(t / .22), ease((1 - t) / .22));
  return lift(mix(a, b, horizontal), height * vertical);
}

const transfers: readonly { part: ObjectName; handle: number }[] = [
  { part: 'ring', handle: .16 }, { part: 'cube', handle: .27 }, { part: 'cylinder', handle: .30 },
];

function frameAt(time: number) {
  const index = Math.min(tabletopBeats.length - 1, Math.floor(time));
  const phase = Math.min(1, time - index);
  const objects: Record<ObjectName, Point> = { ...objectStart };
  let tip = home;
  let activePart: ObjectName | undefined;
  let closed = false;
  const contact = .55;
  const height = .46;
  transfers.forEach(({ part, handle }, i) => {
    const pick = i * 2 + 1;
    const place = pick + 1;
    const start = objectStart[part];
    const dest = objectEnd[part];
    const prior = transfers[i - 1];
    const rest = prior ? lift(objectEnd[prior.part], prior.handle + .24) : home;
    if (index === pick) {
      activePart = part;
      if (phase < contact) tip = carry(rest, lift(start, handle), phase / contact, .14);
      else { objects[part] = lift(start, height * ease((phase - contact) / (1 - contact))); tip = lift(objects[part], handle); closed = true; }
    } else if (index === place) {
      activePart = part;
      const t = Math.min(1, phase / placementFraction);
      const [x, , z] = mix(start, dest, ease(t / .72));
      objects[part] = [x, height + (dest[1] - height) * ease((t - .65) / .35), z];
      closed = phase < placementFraction;
      tip = lift(objects[part], handle + (closed ? 0 : .24 * ease((phase - placementFraction) / (1 - placementFraction))));
    } else if (index > place) objects[part] = dest;
  });
  const rest = lift(objectEnd.cylinder, .54);
  if (index === 7) tip = rest;
  if (index === 8) tip = carry(rest, home, phase, .16);
  return { tip, objects, activePart, closed };
}

export function createTabletopScene(canvas: HTMLCanvasElement, pixelRatio = window.devicePixelRatio) {
  const scale = Math.min(2, Math.max(1, pixelRatio));
  canvas.width = Math.round(tabletopWidth * scale);
  canvas.height = Math.round(tabletopHeight * scale);
  const context = canvas.getContext('2d');
  if (!context) return (_time: number) => false;
  const ctx = context;
  ctx.scale(scale, scale);

  const view = createDepthView(ctx, tabletopWidth, tabletopHeight, scale);
  const { stroke, label } = view;

  function surface(points: Point[], tone: string, fill = color.panel) {
    view.surface(points, fill);
    stroke([...points, points[0]], tone, 1.15);
  }

  function circle([x, y, z]: Point, radius: number) {
    return Array.from({ length: 24 }, (_, i): Point => {
      const angle = i * Math.PI / 12;
      return [x + radius * Math.cos(angle), y, z + radius * Math.sin(angle)];
    });
  }

  function ring(p: Point, radius: number, tone: string) {
    const points = circle(p, radius);
    stroke([...points, points[0]], tone, 1.25);
  }

  function rect([x, y, z]: Point, w: number, d: number): Point[] {
    return [[x - w, y, z - d], [x + w, y, z - d], [x + w, y, z + d], [x - w, y, z + d]];
  }

  function box(p: Point, w: number, d: number, h: number, tone: string, open = false) {
    const bottom = rect(p, w, d);
    const top = bottom.map(vertex => lift(vertex, h));
    if (open) surface(bottom, tone, '#0b0b16');
    else surface(top, tone);
    for (let i = 0; i < 4; i++) {
      const next = (i + 1) % 4;
      surface([bottom[i], bottom[next], top[next], top[i]], tone);
    }
  }

  function drawRing(p: Point, tone: string) {
    const bottom = circle(p, .145);
    const outer = circle(lift(p, ringHeight), .145);
    const inner = circle(lift(p, ringHeight), .078);
    const hole = circle(p, .078);
    for (let i = 0; i < outer.length; i++) {
      const next = (i + 1) % outer.length;
      view.surface([outer[i], outer[next], inner[next], inner[i]], '#1d1934');
      view.surface([bottom[i], bottom[next], outer[next], outer[i]], color.panel);
      view.surface([hole[i], hole[next], inner[next], inner[i]], color.panel);
    }
    for (const curve of [bottom, outer, inner]) stroke([...curve, curve[0]], tone, 1.3);
  }

  function drawCylinder(p: Point, tone: string) {
    const bottom = circle(p, .106);
    const top = circle(lift(p, cylinderHeight), .106);
    surface(top, tone, '#1d1934');
    for (let i = 0; i < top.length; i++) {
      const next = (i + 1) % top.length;
      view.surface([bottom[i], bottom[next], top[next], top[i]], color.panel);
    }
    stroke([...bottom, bottom[0]], tone, 1.25);
    for (const i of [0, 12]) stroke([bottom[i], top[i]], tone);
  }

  function armLink(a: Point, b: Point, radius: number) {
    surface([
      lift(a, radius), lift(b, radius), lift(b, -radius), lift(a, -radius),
    ], color.line);
  }

  function joint(p: Point, radius: number) {
    const points = circle(p, radius);
    surface(points, color.line, '#11111f');
  }

  return (time: number) => {
    const { tip, objects, activePart, closed } = frameAt(time);
    view.begin();

    for (let i = -6; i <= 5; i++) stroke([[i * .38, 0, -1.68], [i * .38, 0, 1.56]], color.grid);
    for (let i = -4; i <= 3; i++) stroke([[-2.28, 0, i * .4], [2.08, 0, i * .4]], color.grid);
    const edges = rect([-.10, 0, -.06], 2.18, 1.62);
    stroke([...edges, edges[0]], color.dim);

    for (const [name, center] of Object.entries(containers)) {
      const isTarget = activePart !== undefined && activePart === transfers[['A', 'B', 'C'].indexOf(name)]?.part;
      box(center, foot.w, foot.d, foot.h, isTarget ? color.dimAccent : color.dim, true);
      label(name, [center[0] + .40, .16, center[2]], isTarget ? color.accent : color.line);
    }

    drawRing(objects.ring, activePart === 'ring' ? color.accent : color.pale);
    box(objects.cube, cubeSize / 2, cubeSize / 2, cubeSize, activePart === 'cube' ? color.accent : color.pale);
    drawCylinder(objects.cylinder, activePart === 'cylinder' ? color.accent : color.pale);

    const elbow: Point = [shoulder[0] + (tip[0] - shoulder[0]) * .47, 1.46 - .09 * tip[0], -.47];
    const wrist = lift(tip, .16);
    box([shoulder[0], 0, shoulder[2]], .30, .22, .15, color.dim);
    ring([shoulder[0], .16, shoulder[2]], .21, color.line);
    armLink([shoulder[0], .16, shoulder[2]], shoulder, .08);
    armLink(shoulder, elbow, .085);
    armLink(elbow, wrist, .057);
    joint(shoulder, .082);
    joint(elbow, .069);
    joint(wrist, .049);
    stroke([wrist, tip], color.line, 1.4);
    const grip = closed ? (activePart === 'ring' ? .15 : .112) : .205;
    const [tx, ty, tz] = tip;
    const fingers: Point[] = [[tx - grip, ty, tz], [tx + grip, ty, tz]];
    stroke(fingers, color.pale, 1.4);
    for (const point of fingers) {
      stroke([point, lift(point, -.12)], closed ? color.accent : color.line, 1.65);
    }
    view.finish();

  };
}
