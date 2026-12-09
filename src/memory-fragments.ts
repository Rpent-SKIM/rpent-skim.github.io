const imageWidth = 208;
const imageHeight = 122;
const edgeX = 65;
const edgeY = 48;
const fragmentSize = 8;
const fragments = Array.from({ length: Math.ceil(imageHeight / fragmentSize) }, (_, row) =>
  Array.from({ length: imageWidth / fragmentSize }, (_, column) => {
    const x = column * fragmentSize;
    const y = row * fragmentSize;
    const variation = ((row * 37 + column * 17) % 43) / 42;
    return {
      x, y, height: Math.min(fragmentSize, imageHeight - y),
      delay: (1 - x / imageWidth) * .26 + variation * .18,
      driftX: 12 + variation * 51,
      driftY: -14 - ((row * 19 + column * 29) % 34),
      spark: (row * 3 + column * 7) % 13 === 0,
    };
  }),
).flat();

export function paintFragments(canvas: HTMLCanvasElement, image: HTMLImageElement | HTMLCanvasElement, elapsed: number) {
  const context = canvas.getContext('2d')!;
  context.clearRect(0, 0, canvas.width, canvas.height);
  context.fillStyle = '#ffb3a1';
  const sx = (image instanceof HTMLImageElement ? image.naturalWidth : image.width) / imageWidth;
  const sy = (image instanceof HTMLImageElement ? image.naturalHeight : image.height) / imageHeight;
  for (const tile of fragments) {
    const progress = Math.max(0, (elapsed - tile.delay) / (1 - tile.delay));
    const travel = progress * (.55 + progress * .45);
    const x = Math.round(edgeX + tile.x + tile.driftX * travel);
    const y = Math.round(edgeY + tile.y + tile.driftY * travel);
    const size = 1 - .7 * progress;
    context.globalAlpha = 1 - progress;
    context.drawImage(image, tile.x * sx, tile.y * sy, fragmentSize * sx, tile.height * sy, x, y, Math.ceil(fragmentSize * size), Math.ceil(tile.height * size));
    if (tile.spark && progress > .06) {
      context.globalAlpha = (1 - progress) * .55;
      context.fillRect(x, y, Math.ceil(4 * size), Math.ceil(4 * size));
    }
  }
  context.globalAlpha = 1;
}
