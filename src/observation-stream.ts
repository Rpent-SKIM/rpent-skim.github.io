import type { MotionRuntime } from './site-motion';

const modalities = ['Image', 'Text', 'Action'] as const;
const icon = '<span class="observation-icon" aria-hidden="true"><i></i><i></i><i></i></span>';

export const observationStreamMarkup = `
  <section class="shell observation-strip" id="live-scene" aria-labelledby="observation-title">
    <div class="observation-flow">
      <div class="observation-source">
        <h2 id="observation-title">Live scene</h2>
        <div class="observation-lane" aria-hidden="true"><span class="observation-emitter"></span></div>
      </div>
      <div class="observation-pool">
        <header><h3>Memory pool</h3><span class="observation-count" aria-hidden="true">3 stored</span></header>
        <div class="observation-slots" aria-hidden="true"><span></span><span></span><span></span></div>
      </div>
      <div class="observation-blocks" role="img" aria-label="Image, text and action blocks travel from left to right and accumulate in the memory pool. The pool shows the most recent arrivals."></div>
    </div>
    <ul class="observation-legend" aria-label="Observation types">
      ${modalities.map(label => `<li data-kind="${label.toLowerCase()}">${icon}${label}</li>`).join('')}
    </ul>
  </section>`;

const interval = .95;
const travelTime = 2.4;
const initialStored = 3;
const clamp = (value: number) => Math.min(1, Math.max(0, value));

export function createObservationStream(root: HTMLElement, motion: MotionRuntime) {
  const host = root.querySelector<HTMLElement>('#live-scene')!;
  const flow = host.querySelector<HTMLElement>('.observation-flow')!;
  const emitter = host.querySelector<HTMLElement>('.observation-emitter')!;
  const slots = host.querySelectorAll<HTMLElement>('.observation-slots > span');
  const counter = host.querySelector<HTMLElement>('.observation-count')!;
  const blocks = host.querySelector<HTMLElement>('.observation-blocks')!;
  const tokens = Array.from({ length: slots.length + 1 + Math.ceil(travelTime / interval) }, () => {
    const token = document.createElement('span');
    token.className = 'observation-block';
    token.innerHTML = icon;
    blocks.append(token);
    return token;
  });
  let elapsed = 0;
  let lastCount = initialStored;

  motion.watch(host, (_time, delta) => {
    const reduced = motion.reduced;
    if (!reduced) elapsed += delta;
    const clock = reduced ? 0 : elapsed + .45;
    const arrivals = Math.floor(clock / interval);
    const arrivalProgress = clock / interval - arrivals;
    const bounds = flow.getBoundingClientRect();
    const source = emitter.getBoundingClientRect();
    const first = slots[0].getBoundingClientRect();
    const second = slots[1].getBoundingClientRect();
    const startX = source.left + source.width / 2 - bounds.left;
    const inletX = first.left + first.width / 2 - bounds.left;
    const y = first.top + first.height / 2 - bounds.top;
    const stride = second.left - first.left;

    tokens.forEach((token, index) => {
      const record = arrivals - slots.length - 1 + index;
      const age = clock - (record + 1) * interval;
      const inTransit = record >= arrivals;
      const offset = arrivals - 1 - record + arrivalProgress;
      const opacity = inTransit ? clamp((age + travelTime) * 7) : 1 - clamp(offset - (slots.length - 1));
      token.hidden = opacity === 0 || (reduced && inTransit);
      if (token.hidden) return;
      const x = inTransit ? startX + (inletX - startX) * clamp(1 + age / travelTime) : inletX + stride * Math.min(slots.length - 1, offset);
      const kind = modalities[((record % modalities.length) + modalities.length) % modalities.length].toLowerCase();
      if (token.dataset.kind !== kind) token.dataset.kind = kind;
      token.dataset.record = String(record);
      token.dataset.phase = inTransit ? 'streaming' : 'stored';
      token.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%)`;
      token.style.opacity = String(opacity);
    });

    const stored = initialStored + arrivals;
    if (lastCount !== stored) {
      counter.textContent = `${stored} stored`;
      lastCount = stored;
    }
  });
}
