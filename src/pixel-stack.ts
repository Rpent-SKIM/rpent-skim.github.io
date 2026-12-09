const columns = 16;
const rows = 14;
export const vesselCapacity = columns * rows;

// Choose one readable unit for both vessels; a short run never rescales its own stack.
export function blockUnit(maxTotal: number) {
  const raw = Math.max(1, maxTotal / vesselCapacity);
  const power = 10 ** Math.floor(Math.log10(raw));
  return [1, 2, 2.5, 3, 4, 5, 6, 8, 10].map(n => n * power).find(n => n >= raw)!;
}

export function createPixelStack(vessel: HTMLElement) {
  const live = new Map<number, HTMLElement>();
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const grid = vessel.querySelector<HTMLElement>('.pixel-grid')!;
  let previous = 0;

  return (total: number, unit: number, animate: boolean) => {
    const count = Math.min(vesselCapacity, Math.floor(total / unit));
    vessel.dataset.blocks = String(count);
    if (!animate || reduced.matches) grid.getAnimations({ subtree: true }).forEach(animation => animation.cancel());
    for (let i = previous - 1; i >= count; i--) { live.get(i)?.remove(); live.delete(i); }
    const distance = grid.clientHeight;
    for (let i = previous; i < count; i++) {
      const block = document.createElement('span');
      const row = Math.floor(i / columns);
      const col = i % columns;
      const slot = (row % 2 ? columns - 1 - col : col) + 1;
      block.className = 'pixel-grain';
      block.style.gridArea = `${rows - row} / ${slot}`;
      grid.append(block);
      live.set(i, block);
      if (animate && !reduced.matches) {
        block.animate([
          { translate: `0 ${-distance * (rows - row) / rows}px`, opacity: 0 },
          { opacity: 1, offset: 0.25 },
          { translate: '0 0', opacity: 1 },
        ], { duration: 300 + (i % 3) * 24, delay: Math.min(110, (i - previous) * 12), easing: 'cubic-bezier(.56,.16,.85,.55)', fill: 'backwards' });
      }
    }
    previous = count;
  };
}
