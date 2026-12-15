import type { MotionRuntime } from './site-motion';
import './method-process.css';

const stages = [
  { label: 'History', title: 'Collect the original records.', detail: 'Each observation, plan, action and experience enters the history in time order. Tool calls keep their results.', scene: 'The mug is on the table', heading: 'Original records', frame: 0 },
  { label: 'Score', title: 'Rank within each modality.', detail: 'SKIM scores relevance for the next decision. A vision record competes with other images, a plan with other plans.', scene: 'The gripper lifts the mug', heading: 'Rank by modality', frame: 1 },
  { label: 'Select', title: 'Meet the coverage threshold.', detail: 'Within each modality, keep the fewest top-ranked records that cover the required share of relevance. The rest stay in history.', scene: 'The mug clears the table', heading: 'For this request', frame: 2 },
  { label: 'Render', title: 'Compose the next request.', detail: 'Place the selected originals in time order between a stable prefix and the current observation. Keep tool calls and results together.', scene: 'The mug clears the table', heading: 'Original order', frame: 2 },
  { label: 'Repeat', title: 'Feed the result back.', detail: 'The agent acts on the request. The observation, action and tool result join the history. A new view starts the next decision.', scene: 'The mug reaches the plate', heading: 'Updated history', frame: 3 },
] as const;

const observation = 'Mug clear of the table';
const records = [
  { type: 'Vision', text: 'Plate to the right of the mug', rank: 1 },
  { type: 'Plan', text: 'Move the mug to the plate', rank: 1 },
  { type: 'Action + result', text: 'grasp(mug) → grip secured', rank: 1 },
  { type: 'Vision', text: 'Repeated view of the table', rank: 2 },
  { type: 'Experience', text: 'Lift clear of the plate rim', rank: 1 },
  { type: 'Plan', text: 'Approach the handle', rank: 2 },
] as const;
const feedback = [
  { type: 'Vision', text: observation },
  { type: 'Action + result', text: 'move_to(plate) → pose reached' },
  { type: 'Vision', text: 'Mug above the plate' },
];

// The ranks and decisions belong to this example, not to the recorded episode.
const number = (i: number) => String(i + 1).padStart(2, '0');
const steps = stages.map((stage, i) => `
  <li><button type="button" data-method-step="${i}" aria-current="${i === 0 ? 'step' : 'false'}"><span>${number(i)}</span>${stage.label}</button></li>`).join('');

const rows = [...records, ...feedback].map((row, i) => {
  const state = 'rank' in row ? row.rank === 1 ? 'selected' : 'omitted' : 'next';
  return `<li class="method-record" data-record-state="${state}" data-kind="${row.type.split(' ')[0]}" style="--order:${i % records.length}"${state === 'next' ? ' hidden' : ''}>
    <span class="method-index">${number(i)}</span>
    <span class="method-body"><small>${row.type}</small><strong>${row.text}</strong></span>
    <span class="method-mark"></span></li>`;
}).join('');

const kept = records.map((row, i) => row.rank === 1 ?
  `<li style="--order:${i}"><small>${number(i)} · ${row.type}</small><strong>${row.text}</strong></li>` : '').join('');

export const methodProcessMarkup = `
<div class="method-scroll" data-method-scroll>
  <div class="method-sticky">
    <div class="method-story">
      <header class="method-heading">
        <p class="eyebrow">Method · An illustrative task trace</p>
        <h2>From mixed history to the next request.</h2>
      </header>
      <nav class="method-step-nav" aria-label="Method process steps"><ol>${steps}</ol></nav>
      <div class="method-step-copy" aria-live="polite" aria-atomic="true">
        <h3 data-method-title>${stages[0].title}</h3>
        <p data-method-detail>${stages[0].detail}</p>
      </div>
    </div>
    <section class="method-process" data-method-process data-stage="0" aria-label="Illustrative method animation">
      <header class="method-process-head"><span>LIBERO · Move the mug to the plate</span><span data-method-counter>01 / 05</span></header>
      <div class="method-process-grid">
        <figure class="method-task-view">
          <div class="method-task-frames" aria-hidden="true">${[0, 1, 2, 3].map(i => `<span class="method-task-frame" style="background-position:${i * 25}% 0%"></span>`).join('')}</div>
          <figcaption><small>Robot observation</small><strong data-method-scene></strong></figcaption>
          <div class="method-loop-result" hidden><small>Next cycle</small><strong>Action → tool result → new observation</strong></div>
        </figure>
        <section class="method-history" aria-label="Context history in time order">
          <header><strong>History</strong><small data-method-history-label></small></header>
          <ol>${rows}</ol>
        </section>
        <section class="method-request" aria-label="Next request composition">
          <header><strong>Next request</strong></header>
          <div class="method-preview" data-method-preview></div>
          <div class="method-payload" hidden>
            <div class="method-request-prefix"><small>Stable prefix</small><strong>System instructions + tool schema</strong></div>
            <div class="method-request-history"><small>Selected history</small><ol>${kept}</ol></div>
            <div class="method-request-current"><small>Current observation</small><strong>${observation}</strong></div>
          </div>
        </section>
      </div>
      <p class="method-process-note">Illustrative records and ranks. The images come from a LIBERO replay.</p>
    </section>
  </div>
</div>`;

const previews = [
  '<small>Input</small><b>6 records</b><p>Vision, plan, action and experience records accumulate across steps.</p>',
  '<small>Example ranks</small><b>01 ↔ 04</b><p>Image 01 locates the plate. Image 04 repeats the same view, so it ranks second.</p>',
  '<small>Selected IDs</small><b>01 · 02 · 03 · 05</b><p>The repeated view and the earlier approach plan stay out of this request.</p>',
];

export function mountMethodProcess(root: HTMLElement, motion: MotionRuntime) {
  const host = root.querySelector<HTMLElement>('[data-method-scroll]')!;
  const get = (selector: string) => host.querySelector<HTMLElement>(selector)!;
  const sticky = get('.method-sticky');
  const process = get('[data-method-process]');
  const buttons = [...host.querySelectorAll<HTMLButtonElement>('[data-method-step]')];
  const cards = [...host.querySelectorAll<HTMLElement>('.method-record')];
  const frames = [...host.querySelectorAll<HTMLElement>('.method-task-frame')];
  host.style.setProperty('--method-frame-image', 'url("' + new URL('./assets/replays/libero/selection-frames.jpg', document.baseURI).href + '")');
  let previous = -1;

  function render(index: number) {
    if (index === previous) return;
    previous = index;
    const stage = stages[index];
    process.dataset.stage = String(index);
    get('[data-method-title]').textContent = stage.title;
    get('[data-method-detail]').textContent = stage.detail;
    get('[data-method-counter]').textContent = number(index) + ' / 05';
    get('[data-method-scene]').textContent = stage.scene;
    get('[data-method-history-label]').textContent = stage.heading;
    get('.method-loop-result').hidden = index !== 4;
    const preview = get('[data-method-preview]');
    preview.hidden = index >= 3;
    preview.innerHTML = previews[index] ?? '';
    get('.method-payload').hidden = index < 3;
    frames.forEach((frame, i) => frame.classList.toggle('is-current', i === stage.frame));
    buttons.forEach((button, i) => button.setAttribute('aria-current', i === index ? 'step' : 'false'));
    cards.forEach((card, i) => {
      const record = records[i];
      card.hidden = !record && index !== 4;
      const mark = card.querySelector<HTMLElement>('.method-mark')!;
      mark.textContent = !record ? 'New' : index === 1 ? '#' + record.rank :
        index === 2 || index === 3 ? (record.rank === 1 ? 'Keep' : 'Omit') : '';
    });
  }

  const manual = () => motion.reduced || getComputedStyle(sticky).position !== 'sticky';
  const offset = () => Number.parseFloat(getComputedStyle(sticky).top) || 0;
  const travel = () => Math.max(1, host.offsetHeight - sticky.offsetHeight);
  buttons.forEach((button, index) => button.addEventListener('click', () => {
    if (manual()) { render(index); return; }
    if (motion.paused) render(index);
    window.scrollTo({
      top: window.scrollY + host.getBoundingClientRect().top - offset() + travel() * ((index + .35) / stages.length),
      behavior: motion.paused ? 'instant' : 'smooth',
    });
  }));

  render(0);
  motion.watch(host, () => {
    if (motion.paused || manual()) return;
    const progress = (offset() - host.getBoundingClientRect().top) / travel();
    render(Math.min(stages.length - 1, Math.max(0, Math.floor(progress * stages.length))));
  });
}
