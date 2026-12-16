import './method-process.css';

const stages = [
  ['History', 'Multimodal History', 'Example history'],
  ['Score', 'Visual Observation Scoring', 'Illustrative scores'],
  ['Select', 'Coverage Selection', 'Illustrative threshold'],
  ['Render', 'Cache-aware Prefix Layout', 'Next request'],
] as const;

const scores = [43, 88, 80, 17, 78];
const two = (n: number) => String(n).padStart(2, '0');
const asset = (name: string) => './assets/method-robot/' + name;

function signal(id: string, name: string, value: number, question: string) {
  return `<div class="signal">
    <div class="method-row"><label for="${id}">${name}</label><output for="${id}"></output></div>
    <input id="${id}" type="range" min="0" max="100" step="2" value="${value}">
    <p>${question}</p>
  </div>`;
}

export const methodProcessMarkup = `
  <div class="method-process" data-method-process>
    <div class="stagebar" role="group" aria-label="SKIM selection stages">
      ${stages.map(([name], i) => `
        <button type="button" data-method-step="${i}" aria-pressed="${i === 1}" aria-controls="method-panel-${i}">
          <span>${two(i + 1)}</span>${name}
        </button>`).join('')}
    </div>
    <div class="method-row">
      <h3 data-method-title></h3>
      <span class="example" data-method-example></span>
    </div>
    <div class="frames" data-method-frames>
      ${scores.map((_, index) => `
        <figure>
          <div class="snapshot">
            <img src="${asset('rank-' + index + '.jpg')}" width="258" height="142" loading="lazy"
              alt="Frame ${two(index + 1)} from the Dual-Franka recording">
            <b>${two(index + 1)}</b>
          </div>
          <figcaption><span></span><small></small></figcaption>
        </figure>`).join('')}
    </div>
    <div class="footrow history-notes" id="method-panel-0" data-method-visual="0" hidden>
      <p><b>Textual Plan</b>Place the remaining items in the bin.</p>
      <p><b>Action Feedback</b>The package slipped during the grasp.</p>
      <p><b>Experience Memory</b>Grip thin packages near the center.</p>
    </div>
    <div class="footrow signals" id="method-panel-1" data-method-visual="1">
      ${signal('method-relevance', 'Task relevance', 90, 'Does the frame help with the goal?')}
      ${signal('method-novelty', 'Visual Novelty', 70, 'What changed from earlier views?')}
      <div class="score-box" aria-live="polite">
        <span>Frame 03 · Image Score</span>
        <output for="method-relevance method-novelty"></output>
        <b data-method-keep></b>
      </div>
    </div>
    <div id="method-panel-2" data-method-visual="2" hidden>
      <div class="footrow">
        <div class="method-row">
          <span class="kept-share">Cumulative Score Coverage</span>
          <strong data-selection-result aria-live="polite"></strong>
        </div>
        <div class="rank-strip">${scores.map(() => '<span></span>').join('')}</div>
      </div>
      <div class="footrow threshold">
        <label for="method-coverage">Coverage threshold ρ</label>
        <input type="range" min="10" max="100" step="1" id="method-coverage" data-method-coverage value="75">
        <output for="method-coverage"></output>
      </div>
      <div class="policy">
        <span><b>SKIM-Zero</b>Preset Thresholds</span>
        <span><b>SKIM-Adapt</b>Learned Per-step Thresholds</span>
      </div>
    </div>
    <div id="method-panel-3" data-method-visual="3" aria-label="Next request composition" hidden>
      <div class="footrow build">
        <div class="part">Stable Prefix<div>System · Tools · Goal</div></div>
        <span>+</span>
        <div class="part">Selected History<div data-request-frame-order></div><div>Text · Action · Memory</div></div>
        <span>+</span>
        <div class="part">Current Observation<img alt="Current observation of the Dual-Franka task" src="${asset('now.jpg')}" loading="lazy"></div>
      </div>
    </div>
  </div>`;

// Work in hundredths so a threshold exactly on a cumulative boundary keeps the minimal prefix.
function selectFrames(sample: number, threshold: number) {
  const frames = scores.map((score, i) => ({ id: i + 1, score: i === 2 ? sample : score }));
  const ranked = [...frames].sort((a, b) => b.score - a.score || b.id - a.id);
  let total = 0;
  const cumulative = ranked.map(({ score }) => total += score);
  const count = cumulative.findIndex(value => value * 100 >= threshold * total) + 1;
  const kept = new Set(ranked.slice(0, count).map(frame => frame.id));
  const ordered = frames.filter(frame => kept.has(frame.id)).map(frame => two(frame.id));
  const percentages = cumulative.map(value => (value / total * 100).toFixed(1) + '%');
  return { frames, ranked, kept, ordered, percentages };
}

export function mountMethodProcess(root: HTMLElement) {
  const host = root.querySelector<HTMLElement>('[data-method-process]')!;
  const get = <T extends HTMLElement = HTMLElement>(selector: string) => host.querySelector<T>(selector)!;
  const buttons = host.querySelectorAll<HTMLButtonElement>('[data-method-step]');
  const panels = host.querySelectorAll<HTMLElement>('[data-method-visual]');
  const gallery = get('[data-method-frames]');
  const cards = [...gallery.querySelectorAll('figure')];
  const strip = host.querySelectorAll<HTMLElement>('.rank-strip span');
  const relevance = get<HTMLInputElement>('#method-relevance');
  const novelty = get<HTMLInputElement>('#method-novelty');
  const coverage = get<HTMLInputElement>('#method-coverage');
  const format = (n: number) => (n / 100).toFixed(2);
  let stage = 1;

  function update() {
    const sample = (relevance.valueAsNumber + novelty.valueAsNumber) / 2;
    const { frames, ranked, kept, ordered, percentages } = selectFrames(sample, coverage.valueAsNumber);
    const threshold = coverage.value + '%';
    for (const input of [relevance, novelty, coverage]) {
      const value = input === coverage ? threshold : format(input.valueAsNumber);
      get(`output[for="${input.id}"]`).textContent = value;
      input.setAttribute('aria-valuetext', value);
    }
    get('.score-box output').textContent = format(sample);
    get('.score-box').dataset.kept = String(kept.has(3));
    get('[data-method-keep]').textContent = (kept.has(3) ? 'Kept' : 'Skipped') + ' at ρ = ' + threshold;

    const shown = stage === 2 ? ranked : frames;
    shown.forEach(({ id, score }, index) => {
      const card = cards[id - 1];
      if (gallery.children[index] !== card) gallery.insertBefore(card, gallery.children[index]);
      card.classList.toggle('focus-frame', stage === 1 && id === 3);
      card.classList.toggle('keep', stage === 1 && id === 3 || stage >= 2 && kept.has(id));
      card.classList.toggle('omit', stage >= 2 && !kept.has(id));
      const caption = card.querySelector('figcaption')!;
      caption.hidden = stage === 0;
      caption.querySelector('span')!.textContent = stage === 1 || stage === 2 ? format(score) : '';
      caption.querySelector('small')!.textContent = stage >= 2 ? (kept.has(id) ? 'Kept' : 'Skipped') : '';
    });
    strip.forEach((item, index) => {
      item.classList.toggle('in', index < kept.size);
      item.classList.toggle('last', index === kept.size - 1);
      item.textContent = percentages[index];
    });
    get('[data-selection-result]').textContent = `${kept.size} of ${frames.length} kept · ${percentages[kept.size - 1]}`;
    get('[data-request-frame-order]').textContent = (ordered.length === 1 ? 'Frame ' : 'Frames ') + ordered.join(' → ');
  }

  function show(index: number) {
    stage = index;
    get('[data-method-title]').textContent = stages[index][1];
    get('[data-method-example]').textContent = 'Dual-Franka · ' + stages[index][2];
    buttons.forEach((button, i) => button.setAttribute('aria-pressed', String(i === index)));
    panels.forEach((panel, i) => panel.hidden = i !== index);
    update();
  }

  buttons.forEach((button, i) => button.addEventListener('click', () => show(i)));
  host.addEventListener('input', update);
  show(stage);
}
