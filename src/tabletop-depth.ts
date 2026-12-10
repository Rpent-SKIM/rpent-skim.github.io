export type Point = readonly [number, number, number];

export function project([x, y, z]: Point): Point {
  // Along a camera ray, larger world z is closer. The projection is affine,
  // so depth interpolates linearly across both faces and edges.
  return [412 + 118 * x + 63 * z, 291 + 15 * x + 48 * z - 109 * y, z];
}

type Edge = { points: Point[]; tone: string; thickness: number; dashed: boolean };

export function createDepthView(ctx: CanvasRenderingContext2D, width: number, height: number, scale: number) {
  const rasterWidth = Math.round(width * scale);
  const rasterHeight = Math.round(height * scale);
  const image = ctx.createImageData(rasterWidth, rasterHeight);
  const pixels = new Uint32Array(image.data.buffer);
  const depth = new Float32Array(pixels.length);
  const edges: Edge[] = [];
  const labels: { text: string; position: Point; tone: string }[] = [];
  const fills = new Map<string, number>();

  function begin() {
    depth.fill(-Infinity);
    pixels.fill(0xff0b0505); // Opaque #05050b in the image buffer's packed ABGR format.
    edges.length = 0;
    labels.length = 0;
  }

  function triangle(a: Point, b: Point, c: Point, fill: number) {
    const minX = Math.max(0, Math.floor(Math.min(a[0], b[0], c[0])));
    const minY = Math.max(0, Math.floor(Math.min(a[1], b[1], c[1])));
    const maxX = Math.min(rasterWidth - 1, Math.ceil(Math.max(a[0], b[0], c[0])));
    const maxY = Math.min(rasterHeight - 1, Math.ceil(Math.max(a[1], b[1], c[1])));
    const abX = b[0] - a[0];
    const abY = b[1] - a[1];
    const acX = c[0] - a[0];
    const acY = c[1] - a[1];
    const determinant = abX * acY - abY * acX;
    if (Math.abs(determinant) < .001) return;

    for (let y = minY; y <= maxY; y++) {
      const dy = y + .5 - a[1];
      let i = y * rasterWidth + minX;
      for (let x = minX; x <= maxX; x++, i++) {
        const dx = x + .5 - a[0];
        const u = (dx * acY - dy * acX) / determinant;
        const v = (dy * abX - dx * abY) / determinant;
        if (u < 0 || v < 0 || u + v > 1) continue;
        const z = a[2] + u * (b[2] - a[2]) + v * (c[2] - a[2]);
        if (z > depth[i]) {
          depth[i] = z;
          pixels[i] = fill;
        }
      }
    }
  }

  function surface(points: Point[], tone: string) {
    let fill = fills.get(tone);
    if (fill === undefined) {
      const hex = Number.parseInt(tone.slice(1), 16);
      fill = 0xff000000 | (hex & 255) << 16 | (hex & 0xff00) | (hex >> 16);
      fills.set(tone, fill);
    }
    const projected = points.map(point => {
      const [x, y, z] = project(point);
      return [x * scale, y * scale, z] as const;
    });
    for (let i = 1; i < projected.length - 1; i++) {
      triangle(projected[0], projected[i], projected[i + 1], fill);
    }
  }

  function visible(x: number, y: number, z: number) {
    const px = Math.floor(x * scale);
    const py = Math.floor(y * scale);
    return px >= 0 && px < rasterWidth && py >= 0 && py < rasterHeight
      && z + .028 >= depth[py * rasterWidth + px];
  }

  function stroke(points: Point[], tone: string, thickness = 1, dashed = false) {
    edges.push({ points, tone, thickness, dashed });
  }

  function label(text: string, position: Point, tone: string) {
    labels.push({ text, position, tone });
  }

  function finish() {
    // putImageData uses physical pixels and ignores the drawing transform.
    ctx.putImageData(image, 0, 0);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    for (const { points, tone, thickness, dashed } of edges) {
      const projected = points.map(project);
      ctx.beginPath();
      let drawing = false;
      let distance = 0;
      for (let i = 1; i < projected.length; i++) {
        const [x, y, z] = projected[i - 1];
        const [endX, endY, endZ] = projected[i];
        const length = Math.hypot(endX - x, endY - y);
        const steps = Math.max(1, Math.ceil(length * 1.35));
        for (let step = 0; step <= steps; step++) {
          const t = step / steps;
          const px = x + (endX - x) * t;
          const py = y + (endY - y) * t;
          if ((!dashed || (distance + t * length) % 9 < 4) && visible(px, py, z + (endZ - z) * t)) {
            if (drawing) ctx.lineTo(px, py);
            else ctx.moveTo(px, py);
            drawing = true;
          } else {
            drawing = false;
          }
        }
        distance += length;
      }
      ctx.strokeStyle = tone;
      ctx.lineWidth = thickness;
      ctx.stroke();
    }
    ctx.font = '600 13px "IBM Plex Mono", monospace';
    for (const { text, position, tone } of labels) {
      const [x, y, z] = project(position);
      if (!visible(x, y, z)) continue;
      ctx.fillStyle = tone;
      ctx.fillText(text, x, y);
    }
  }

  function pointVisible(position: Point) {
    return visible(...project(position));
  }

  return { begin, surface, stroke, label, finish, pointVisible };
}
