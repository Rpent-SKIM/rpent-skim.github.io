import { modalities, records, requests, rho, selectNC } from './request-selection';

export const requestDemoMarkup = `<div class="panel request-demo">
  <header class="request-demo-head"><h3>Memory over time</h3><button class="button" type="button" data-request-play>▶ Play requests</button></header>
  <div class="request-controls"><label>Model request <output data-request-number></output><input aria-label="Model request" data-request type="range" min="1" max="${requests.length}" value="1"></label><label>Sliding Window size <output data-request-window-label></output><input aria-label="Sliding Window size" data-request-window type="range" min="1" max="8" value="4"></label></div>
  <p data-request-goal class="request-goal"></p>
  <div class="request-lanes">${['Sliding Window', 'NC · Score coverage'].map((name, i) => `<section class="request-lane" aria-label="${name}"><h4>${name}</h4><p class="request-shared">Stable prefix · Intact current observation</p><p class="request-coverage" data-request-coverage></p><ol>${records.map(record => `<li data-record="${record.id}" hidden><small>${record.modality}</small><strong>${record.title}</strong><span>${record.value.toFixed(2)} · <b></b></span></li>`).join('')}</ol><details><summary>Coverage by modality</summary><dl data-request-channels></dl></details><span class="request-lane-hint">${i ? 'Ranked within each modality; rendered in original order.' : 'Keeps the latest eligible records, regardless of score.'}</span></section>`).join('')}</div>
  <details><summary>How the scores are calculated</summary><p>Vision: (relevance + novelty) / 2. Plans: (relevance + critical event + relevance × novelty) / 3. Actions: (state transition + critical event) / 2. Experience: relevance. NC ranks within each modality and retains the smallest subset meeting its target.</p></details>
  <p class="motion-note">Illustrative normalized inputs, scored using the paper’s equations. NC targets ${rho * 100}% of eligible score mass per modality, not a fixed number of records. Omitted records stay in history and can be selected again. The axis is model requests, not robot actions.</p>
</div>`;

export function mountRequestDemo(root: HTMLElement) {
  const host = root.querySelector<HTMLElement>('.request-demo')!;
  const slider = host.querySelector<HTMLInputElement>('[data-request]')!;
  const windowSize = host.querySelector<HTMLInputElement>('[data-request-window]')!;
  const play = host.querySelector<HTMLButtonElement>('[data-request-play]')!;
  const lanes = [...host.querySelectorAll<HTMLElement>('.request-lane')];
  const goal = host.querySelector('[data-request-goal]')!;
  const number = host.querySelector('[data-request-number]')!;
  const windowLabel = host.querySelector('[data-request-window-label]')!;
  let timer: number | undefined;
  function render() {
    const index = slider.valueAsNumber - 1;
    const request = requests[index];
    const history = records.slice(0, request.end);
    const selection = [new Set(history.slice(-windowSize.valueAsNumber).map(item => item.id)), selectNC(history)];
    goal.textContent = request.label;
    number.textContent = `${index + 1} / ${requests.length}`;
    windowLabel.textContent = `${windowSize.value} records`;
    lanes.forEach((lane, i) => {
      const retained = selection[i];
      lane.querySelector('[data-request-coverage]')!.textContent = `${retained.size} of ${history.length} history records included`;
      lane.querySelectorAll<HTMLElement>('[data-record]').forEach((card, id) => {
        card.hidden = id >= history.length;
        const next = retained.has(id) ? 'included' : 'omitted';
        if (card.dataset.status !== next) { card.dataset.status = next; card.querySelector('b')!.textContent = next; }
      });
      lane.querySelector('[data-request-channels]')!.innerHTML = modalities.map(modality => {
        const channel = history.filter(item => item.modality === modality);
        const total = channel.reduce((sum, item) => sum + item.value, 0);
        const kept = channel.filter(item => retained.has(item.id)).reduce((sum, item) => sum + item.value, 0);
        return `<div><dt>${modality}</dt><dd>${total ? `${Math.round(100 * kept / total)}%` : '—'}</dd></div>`;
      }).join('');
    });
  }
  function stop() { if (timer !== undefined) window.clearInterval(timer); timer = undefined; play.textContent = slider.value === slider.max ? '↻ Replay requests' : '▶ Play requests'; }
  slider.addEventListener('input', () => { stop(); render(); });
  windowSize.addEventListener('input', render);
  play.addEventListener('click', () => {
    if (timer !== undefined) { stop(); return; }
    if (slider.value === slider.max) { slider.value = slider.min; render(); }
    play.textContent = 'Ⅱ Pause requests';
    timer = window.setInterval(() => { slider.value = String(slider.valueAsNumber + 1); render(); if (slider.value === slider.max) stop(); }, 1400);
  });
  root.querySelector('#motion-toggle')?.addEventListener('click', () => { if (root.dataset.motion === 'paused') stop(); });
  document.addEventListener('visibilitychange', () => { if (document.hidden) stop(); });
  render();
}
