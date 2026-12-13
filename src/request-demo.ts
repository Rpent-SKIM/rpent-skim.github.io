/* At a Glance, reduced to one picture: the same growing history in three rows.
   Every square is one record in its original order. Filled squares go into the next request; faint ones
   are left out. Highlighted squares are the records with the highest scores. */
import { records, requests, selectSKIM } from './request-selection';
import type { MotionRuntime } from './site-motion';
import './request-demo.css';

const WINDOW = 4;
const KEY = .85;                      // score above which a record is drawn as a key record
const GROW = .9, SELECT = 1.6, HOLD = 3.4, END_HOLD = 2.6;   // seconds within each request
const rows = [
  { name: 'Full', pick: (h: typeof records) => new Set(h.map(r => r.id)) },
  { name: 'Sliding window', pick: (h: typeof records) => new Set(h.slice(-WINDOW).map(r => r.id)) },
  { name: 'SKIM', pick: (h: typeof records) => selectSKIM(h) },
];
const N = records.length;

export const requestDemoMarkup = `<div class="panel request-demo" data-playing="false">
  <div class="glance-steps" aria-hidden="true">${requests.map((_, i) => `<i data-step="${i}"></i>`).join('')}<button class="glance-replay" type="button" data-request-replay aria-label="Replay">↻</button></div>
  <div class="glance-rows">${rows.map((row, ri) => `
    <div class="glance-row" data-row="${ri}">
      <span class="glance-name">${row.name}</span>
      <ol class="glance-track" aria-label="${row.name}: records in original order">${records.map(r => `<li data-id="${r.id}" data-state="none"${r.value >= KEY ? ' data-key="true"' : ''} title="${r.id + 1} · ${r.modality} · ${r.title}"></li>`).join('')}</ol>
      <span class="glance-size"><i style="--k:0"></i><b data-count>0</b></span>
    </div>`).join('')}
  </div>
  <div class="glance-legend" aria-hidden="true"><span><i class="kept"></i>sent</span><span><i class="dropped"></i>left out</span><span><i class="key"></i>high score</span></div>
  <p class="glance-status" data-request-status role="status" aria-live="polite" aria-atomic="true"></p>
</div>`;

export function mountRequestDemo(root: HTMLElement, motion: MotionRuntime) {
  const host = root.querySelector<HTMLElement>('.request-demo')!;
  const rowEls = [...host.querySelectorAll<HTMLElement>('.glance-row')];
  const cells = rowEls.map(row => [...row.querySelectorAll<HTMLElement>('li')]);
  const steps = [...host.querySelectorAll<HTMLElement>('[data-step]')];
  const status = host.querySelector<HTMLElement>('[data-request-status]')!;
  let round = 0, t = 0, key = '';

  function render() {
    const end = requests[round].end, start = requests[round - 1]?.end ?? 0;
    const grown = t >= GROW ? end : start + Math.min(end - start, Math.floor((t / GROW) * (end - start + 1)));
    const selected = t >= SELECT;
    const k = `${round}-${grown}-${selected}`;
    if (k === key) return;
    key = k;
    const history = records.slice(0, end);
    steps.forEach((s, i) => s.dataset.on = String(i <= round));
    rows.forEach((row, ri) => {
      const keep = row.pick(selected ? history : records.slice(0, start));
      cells[ri].forEach((cell, id) => {
        const state = id >= grown ? 'none' : !selected && id >= start ? 'new' : keep.has(id) ? 'kept' : 'dropped';
        if (cell.dataset.state !== state) { cell.style.setProperty('--d', `${(selected && id < end ? id * 28 : 0)}ms`); cell.dataset.state = state; }
      });
      const size = keep.size;
      rowEls[ri].querySelector<HTMLElement>('.glance-size i')!.style.setProperty('--k', String(size / N));
      rowEls[ri].querySelector('[data-count]')!.textContent = String(size);
    });
    if (selected) status.textContent = `Request ${round + 1} of ${requests.length}: Full sends ${history.length} records, sliding window ${Math.min(WINDOW, history.length)}, SKIM ${selectSKIM(history).size}.`;
  }

  const finish = () => { round = requests.length - 1; t = HOLD; render(); };
  host.querySelector('[data-request-replay]')!.addEventListener('click', () => { round = 0; t = 0; key = ''; render(); motion.refresh(); });
  if (motion.reduced) finish(); else render();
  motion.watch(host, (_time, delta) => {
    if (motion.reduced) { if (t < HOLD || round < requests.length - 1) finish(); return; }
    if (!delta) return;
    t += delta;
    const last = round === requests.length - 1;
    if (t >= (last ? HOLD + END_HOLD : HOLD)) { round = last ? 0 : round + 1; t = 0; }
    host.dataset.playing = 'true';
    render();
  });
}
