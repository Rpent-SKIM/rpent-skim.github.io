import { modalities, records, requests, rho, selectNC } from './request-selection';
import type { MotionRuntime } from './site-motion';
import './request-demo.css';

const repeatCount = 2;
const roundDuration = 5.6;
const selectionTime = 2.25;
const blockTravelTime = .85;
const blockStagger = .22;
const icon = '<span class="observation-icon" aria-hidden="true"><i></i><i></i><i></i></span>';
const kinds = { Vision: 'image', Plan: 'text', Action: 'action', Experience: 'experience' };
const methods = [
  { name: 'Full', policy: 'Keep every block' },
  { name: 'Sliding Window', policy: 'Keep the latest blocks' },
  { name: 'NC', policy: 'Select by score coverage' },
];

export const requestDemoMarkup = `<div class="panel request-demo" data-playing="false">
  <header class="request-demo-head">
    <h3>Memory over time</h3>
    <div class="request-playback"><span data-request-pass></span><button class="button" type="button" data-request-play>Pause</button><button class="button" type="button" data-request-replay aria-label="Replay memory comparison">↻ Replay</button></div>
  </header>
  <div class="request-controls">
    <label>Model request <output data-request-number aria-live="off"></output><input aria-label="Model request" data-request type="range" min="1" max="${requests.length}" value="1"></label>
    <label>Sliding Window size <output data-request-window-label aria-live="off"></output><input aria-label="Sliding Window size" data-request-window type="range" min="1" max="8" value="4"></label>
  </div>
  <p class="request-goal" data-request-goal></p>
  <div class="request-viewport">
    <div class="request-camera">
      <div class="request-collection">
        <div class="request-source"><span class="request-source-title">Incoming blocks</span><div class="request-emitter" aria-hidden="true">${icon}</div><span data-request-incoming></span></div>
        <section class="request-archive" aria-label="Accumulated memory pool">
          <header><h4>Memory pool</h4><span data-request-stored></span></header>
          <ol>${records.map(record => `<li data-archive-record="${record.id}" data-kind="${kinds[record.modality]}" data-stored="false" title="${record.id + 1} · ${record.modality} · ${record.title}">${icon}<span>${record.id + 1}</span></li>`).join('')}</ol>
        </section>
        <div class="request-transfers" aria-hidden="true">${records.map(record => `<span class="request-transfer" data-transfer="${record.id}" data-kind="${kinds[record.modality]}" hidden>${icon}<span>${record.id + 1}</span></span>`).join('')}</div>
      </div>
      <div class="request-routing"><span data-request-phase></span><span data-request-context></span></div>
      <div class="request-lanes">${methods.map((method, index) => `<section class="request-lane" data-method="${index}" aria-labelledby="request-method-${index}">
        <header><h4 id="request-method-${index}">${method.name}</h4><span data-request-coverage></span></header>
        <p class="request-policy">${method.policy}</p>
        <ol class="request-memory-pool" aria-label="${method.name} memory blocks in original order">${records.map(record => `<li data-record="${record.id}" data-block-number="${record.id + 1}" data-kind="${kinds[record.modality]}" data-status="pending"><div class="request-memory-block"><span class="request-block-head">${icon}<span>${record.id + 1}</span></span><strong>${record.title}</strong></div></li>`).join('')}</ol>
        <details><summary>Score coverage</summary><dl data-request-channels></dl></details>
      </section>`).join('')}</div>
    </div>
  </div>
  <div class="request-legend" aria-label="Memory block types">${modalities.map(modality => `<span data-kind="${kinds[modality]}">${icon}${modality}</span>`).join('')}<span class="request-empty-key">Empty slot · outside this request</span></div>
  <p class="request-status" data-request-status role="status" aria-live="polite" aria-atomic="true"></p>
  <details class="request-explanation"><summary>How NC selects memory</summary><p>Vision uses (relevance + novelty) / 2. Plans use (relevance + critical event + relevance × novelty) / 3. Actions use (state transition + critical event) / 2. Experience uses relevance. NC ranks within each modality and retains the smallest subset meeting ${rho * 100}% of eligible score mass, then renders the original blocks in chronological order. Blocks remain in the memory pool and are eligible for selection in later requests.</p></details>
  <p class="motion-note">Illustrative normalized scores. Each pass shows ${requests.length} model requests. Plays ${repeatCount} times, then holds the final comparison.</p>
</div>`;

const clamp = (value: number) => Math.max(0, Math.min(1, value));

export function mountRequestDemo(root: HTMLElement, motion: MotionRuntime) {
  const host = root.querySelector<HTMLElement>('.request-demo')!;
  const slider = host.querySelector<HTMLInputElement>('[data-request]')!;
  const windowSize = host.querySelector<HTMLInputElement>('[data-request-window]')!;
  const play = host.querySelector<HTMLButtonElement>('[data-request-play]')!;
  const replay = host.querySelector<HTMLButtonElement>('[data-request-replay]')!;
  const lanes = [...host.querySelectorAll<HTMLElement>('.request-lane')];
  const archive = [...host.querySelectorAll<HTMLElement>('[data-archive-record]')];
  const transfers = [...host.querySelectorAll<HTMLElement>('[data-transfer]')];
  const collection = host.querySelector<HTMLElement>('.request-collection')!;
  const viewport = host.querySelector<HTMLElement>('.request-viewport')!;
  const emitter = host.querySelector<HTMLElement>('.request-emitter')!;
  const camera = host.querySelector<HTMLElement>('.request-camera')!;
  const status = host.querySelector<HTMLElement>('[data-request-status]')!;
  const phaseLabel = host.querySelector<HTMLElement>('[data-request-phase]')!;
  const passLabel = host.querySelector<HTMLElement>('[data-request-pass]')!;
  let round = 0;
  let pass = 1;
  let elapsed = 0;
  let playing = !motion.reduced;
  let finished = false;
  let renderKey = '';
  let controlKey = '';
  let paused = motion.paused;
  let reduced = motion.reduced;

  function render() {
    const end = requests[round].end;
    const start = requests[round - 1]?.end ?? 0;
    const selected = elapsed >= selectionTime;
    const acquired = Math.min(end - start, Math.max(0, 1 + Math.floor((elapsed - blockTravelTime) / blockStagger)));
    const stored = start + acquired;
    let focus = 'all';
    if (!selected) focus = 'pool';
    else if (elapsed >= 4.6) focus = 'nc';
    else if (elapsed >= 3.8) focus = 'window';
    else if (elapsed >= 3.1) focus = 'full';
    const moving = playing && !paused;
    const nextControlKey = `${focus}-${moving}-${pass}-${finished}-${reduced}-${playing}`;
    if (nextControlKey !== controlKey) {
      controlKey = nextControlKey;
      camera.dataset.focus = moving ? focus : 'all';
      host.dataset.playing = String(moving);
      play.disabled = reduced || finished;
      replay.disabled = reduced;
      play.textContent = playing ? 'Pause' : 'Play';
      passLabel.textContent = reduced ? 'Reduced motion' : finished ? `Complete · ${repeatCount} passes` : `Pass ${pass} / ${repeatCount}`;
    }

    const key = `${round}-${stored}-${selected}-${windowSize.value}-${finished}`;
    if (key !== renderKey) {
      renderKey = key;
      slider.value = String(round + 1);
      host.querySelector('[data-request-number]')!.textContent = `${round + 1} / ${requests.length}`;
      host.querySelector('[data-request-window-label]')!.textContent = `${windowSize.value} blocks`;
      host.querySelector('[data-request-goal]')!.textContent = requests[round].label;
      host.querySelector('[data-request-incoming]')!.textContent = `+${end - start} this round`;
      host.querySelector('[data-request-stored]')!.textContent = `${stored} stored`;
      phaseLabel.textContent = selected ? `Context for request ${round + 1}` : `Collecting for request ${round + 1}`;
      const contextLabel = host.querySelector('[data-request-context]')!;
      contextLabel.textContent = !selected && round > 0 ? `Pools show request ${round} until collection ends` : 'Stable prefix + current observation in every request';
      archive.forEach((block, id) => {
        block.dataset.stored = String(id < stored);
        block.setAttribute('aria-label', `${id + 1}. ${records[id].modality}. ${records[id].title}. ${id < stored ? 'Stored in memory pool' : 'Awaiting arrival'}`);
      });
      const history = records.slice(0, selected ? end : start);
      const selections = [new Set(history.map(item => item.id)), new Set(history.slice(-windowSize.valueAsNumber).map(item => item.id)), selectNC(history)];
      lanes.forEach((lane, index) => {
        const retained = selections[index];
        lane.querySelector('[data-request-coverage]')!.textContent = `${retained.size} / ${history.length} blocks`;
        lane.querySelectorAll<HTMLElement>('[data-record]').forEach((card, id) => {
          const next = id >= history.length ? 'pending' : retained.has(id) ? 'included' : 'omitted';
          card.dataset.status = next;
          const record = records[id];
          const description = `${id + 1}. ${record.modality}. ${record.title}. Score ${record.value.toFixed(2)}. ${next === 'included' ? 'Included in context' : next === 'omitted' ? 'Outside the current context' : 'Awaiting selection'}`;
          card.setAttribute('aria-label', description);
          card.title = description;
        });
        lane.querySelector('[data-request-channels]')!.innerHTML = modalities.map(modality => {
          const channel = history.filter(item => item.modality === modality);
          const total = channel.reduce((sum, item) => sum + item.value, 0);
          const kept = channel.filter(item => retained.has(item.id)).reduce((sum, item) => sum + item.value, 0);
          return `<div><dt>${modality}</dt><dd>${total ? `${Math.round(100 * kept / total)}%` : '—'}</dd></div>`;
        }).join('');
      });
      // Announce the comparison once its context is ready, avoiding per-block announcements.
      if (selected) status.textContent = `Request ${round + 1}. Full keeps ${selections[0].size} blocks. Sliding Window keeps ${selections[1].size}. NC selects ${selections[2].size}.${finished ? ` ${repeatCount} passes complete.` : ''}`;
    }

    if (reduced || stored === end) {
      transfers.forEach(token => { if (!token.hidden) token.hidden = true; });
      return;
    }
    const bounds = collection.getBoundingClientRect();
    const scale = bounds.width / collection.offsetWidth || 1;
    const source = emitter.getBoundingClientRect();
    const originX = source.left + source.width / 2;
    const originY = source.top + source.height / 2;
    transfers.forEach((token, id) => {
      const progress = (elapsed - (id - start) * blockStagger) / blockTravelTime;
      token.hidden = id < start || id >= end || progress < 0 || progress >= 1;
      if (token.hidden) return;
      const target = archive[id].getBoundingClientRect();
      const eased = 1 - Math.pow(1 - clamp(progress), 3);
      const x = (originX - bounds.left + (target.left + target.width / 2 - originX) * eased) / scale;
      const y = (originY - bounds.top + (target.top + target.height / 2 - originY) * eased) / scale - Math.sin(progress * Math.PI) * 22;
      token.style.transform = `translate(${x}px, ${y}px) translate(-50%, -50%) scale(${1 - progress * .25})`;
      token.style.opacity = String(clamp(progress * 8));
    });
  }

  function restart() {
    round = 0;
    pass = 1;
    elapsed = 0;
    finished = false;
    playing = true;
    render();
    motion.refresh();
  }

  slider.addEventListener('input', () => {
    round = slider.valueAsNumber - 1;
    elapsed = roundDuration;
    playing = false;
    finished = false;
    render();
  });
  windowSize.addEventListener('input', render);
  replay.addEventListener('click', restart);
  play.addEventListener('click', () => {
    playing = !playing;
    render();
    motion.refresh();
  });

  if (reduced) elapsed = roundDuration;
  render();
  motion.watch(viewport, (_time, delta) => {
    if ((!playing || !delta) && motion.paused === paused && motion.reduced === reduced) return;
    if (motion.reduced && !reduced) { playing = false; elapsed = roundDuration; }
    paused = motion.paused;
    reduced = motion.reduced;
    if (playing && delta) {
      elapsed += delta;
      if (elapsed >= roundDuration) {
        if (round < requests.length - 1) { round++; elapsed = 0; }
        else if (pass < repeatCount) { pass++; round = 0; elapsed = 0; }
        else { elapsed = roundDuration; playing = false; finished = true; }
      }
    }
    render();
  });
}
