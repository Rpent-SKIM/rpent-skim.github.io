import { paintFragments } from './memory-fragments';

type State = 'pending' | 'kept' | 'dropped';
export type ReplayMemory = { steps: number[]; requests: { images: number; candidates: number; states: State[] }[] };
const describe = { pending: 'Not yet observed', kept: 'Included in model input', dropped: 'Not included in model input', current: 'Latest action, included in model input' };

export function memoryLaneMarkup(memory: ReplayMemory, name: string, index: string, imageURL: (step: number) => string) {
  return `<section class="memory-flow-method" aria-labelledby="replay-memory-${index}">
    <header><h4 id="replay-memory-${index}">${name}</h4><span class="memory-flow-budget"></span><span class="memory-flow-count"></span></header>
    <div class="memory-flow-board" data-phase="timeline">
      <ol class="memory-flow-grid" aria-label="Sampled visual observations in action order">${memory.steps.map(step => `<li class="memory-flow-record" data-state="pending">
        <div class="memory-flow-slot"><img src="${imageURL(step)}" width="208" height="122" alt=""><canvas width="338" height="218" aria-hidden="true" hidden></canvas></div>
        <span class="replay-memory-label">Step ${step}</span></li>`).join('')}</ol>
      <div class="memory-flow-stack" aria-hidden="true" hidden><div class="memory-flow-deck"></div></div>
    </div></section>`;
}

export function createReplayMemory(lane: HTMLElement, memory: ReplayMemory) {
  const board = lane.querySelector<HTMLElement>('.memory-flow-board')!;
  const stack = lane.querySelector<HTMLElement>('.memory-flow-stack')!;
  const deck = lane.querySelector<HTMLElement>('.memory-flow-deck')!;
  const count = lane.querySelector<HTMLElement>('.memory-flow-count')!;
  const budget = lane.querySelector<HTMLElement>('.memory-flow-budget')!;
  const records = [...lane.querySelectorAll<HTMLElement>('.memory-flow-record')].map(element => ({ element, image: element.querySelector('img')!, canvas: element.querySelector('canvas')!, state: 'pending' as keyof typeof describe }));
  let prev = -1;
  let complete = false;
  let raf = 0;
  function clear() {
    cancelAnimationFrame(raf);
    records.forEach(({ element, canvas }) => { canvas.hidden = true; element.classList.remove('is-dissolving'); });
  }
  return (done: number, latest: number | null, input: number | undefined, finished: boolean, animate: boolean, force: boolean) => {
    if (prev === done && complete === finished && !force) return;
    clear();
    const bounds = board.getBoundingClientRect();
    animate &&= bounds.bottom > 0 && bounds.top < innerHeight;
    const request = memory.requests[done - 1];
    const dropped: typeof records = [];
    const retained: typeof records = [];
    records.forEach((record, index) => {
      const step = memory.steps[index];
      const state = request?.states[index] ?? 'pending';
      const next = state === 'kept' && step === latest && !finished ? 'current' : state;
      if (next === 'dropped' && (record.state === 'kept' || record.state === 'current') && record.image.naturalWidth) dropped.push(record);
      if (next === 'kept' || next === 'current') retained.push(record);
      record.state = next;
      record.element.dataset.state = next;
      record.element.setAttribute('aria-label', `Action ${step} · ${describe[next]}`);
      record.element.title = describe[next];
    });
    budget.textContent = input === undefined ? '—' : `${input.toLocaleString('en-US')} input tokens`;
    count.textContent = request ? `${request.images} / ${request.candidates} images sent · ${retained.length} / ${records.length} sample cards included` : 'Waiting for first request';
    stack.hidden = !finished || !retained.length;
    if (finished && retained.length && !complete) {
      const dest = deck.getBoundingClientRect();
      deck.replaceChildren(...retained.map(({ image }, rank) => {
        const layer = document.createElement('img');
        layer.className = 'memory-flow-layer'; layer.src = image.src; layer.alt = '';
        const offset = rank - (retained.length - 1) / 2;
        layer.style.setProperty('--pile-layer', String(retained.length - rank));
        layer.style.setProperty('--pile-rest', `translate(${offset * 7}px, ${offset * 3}px) rotate(${offset * 2}deg)`);
        if (animate && dest.width) {
          const from = image.getBoundingClientRect();
          layer.style.setProperty('--pile-start', `translate(${from.left - dest.left}px, ${from.top - dest.top}px) scale(${from.width / dest.width})`);
          layer.style.setProperty('--pile-delay', `${rank * 35}ms`);
          layer.classList.add('memory-flow-layer-in');
        }
        return layer;
      }));
    } else if (!finished) deck.replaceChildren();
    board.dataset.phase = stack.hidden ? 'timeline' : 'stack';
    if (animate && !finished && done > prev && dropped.length) {
      const start = performance.now();
      for (const { element, canvas, image } of dropped) { element.classList.add('is-dissolving'); paintFragments(canvas, image, 0); canvas.hidden = false; }
      const frame = (now: number) => {
        const t = (now - start) / 520;
        if (t >= 1) { clear(); return; }
        for (const { canvas, image } of dropped) paintFragments(canvas, image, t);
        raf = requestAnimationFrame(frame);
      };
      raf = requestAnimationFrame(frame);
    }
    prev = done; complete = finished;
  };
}
