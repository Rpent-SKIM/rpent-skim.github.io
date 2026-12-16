import './method-process.css';

const stages = [
  ['History', 'Multimodal History', 'Example history'],
  ['Score', 'Visual Observation Scoring', 'Illustrative scores'],
  ['Select', 'Coverage Selection', 'Illustrative threshold'],
  ['Render', 'Cache-aware Prefix Layout', 'Next request'],
] as const;

// The stills are numbered by rank in the film. Keep the original recording order here.
const history = [
  { rank: 3, score: 43 }, { rank: 0, score: 88 }, { rank: 1, score: 80 },
  { rank: 4, score: 17 }, { rank: 2, score: 78 },
];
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
    <p class="method-context">Try scoring Frame 03. SKIM scores and selects images, text, actions and memories within each modality.</p>
    <div class="frames" data-method-frames>
      ${history.map(({ rank }, index) => `
        <figure>
          <div class="snapshot">
            <img src="${asset('rank-' + rank + '.jpg')}" width="258" height="142" loading="lazy"
              alt="Frame ${two(index + 1)} from the Dual-Franka recording">
            <b>${two(index + 1)}</b>
          </div>
          <div class="image-meter" aria-hidden="true"><i></i></div>
          <figcaption><span></span><small></small></figcaption>
        </figure>`).join('')}
    </div>
    <div class="footrow history-notes" id="method-panel-0" data-method-visual="0" hidden>
      <p><b>Textual Plan</b>Place the remaining items in the bin.</p>
      <p><b>Action Feedback</b>The package slipped during the grasp.</p>
      <p><b>Experience Memory</b>Grip thin packages near the center.</p>
    </div>
    <div class="footrow signals" id="method-panel-1" data-method-visual="1">
      <img class="score-focus" src="${asset('focus.jpg')}" alt="Frame 03. The right gripper is above the snack bar in the bin." loading="lazy">
      <div class="signal-pair">
        ${signal('method-relevance', 'Task relevance', 90, 'Execution command ↔ Goal')}
        ${signal('method-novelty', 'Visual Novelty', 70, 'Earlier frames ↔ This frame')}
      </div>
      <div class="score-box" aria-live="polite">
        <span>Frame 03 · Image Score</span>
        <div class="formula">(<b data-rel></b> + <b data-nov></b>) / 2</div>
        <output for="method-relevance method-novelty"></output>
        <b data-method-keep></b>
      </div>
    </div>
    <div id="method-panel-2" data-method-visual="2" hidden>
      <div class="footrow">
        <div class="method-row">
          <div class="chart-key">
            <span>Score share</span><span>Cumulative Score Coverage</span><span>Threshold ρ</span>
          </div>
          <strong data-selection-result aria-live="polite"></strong>
        </div>
        <div class="rank-strip" role="img" data-score-chart>
          ${history.map(() => `
            <div class="rank-column">
              <i class="share-bar"></i><small></small>
              <span class="coverage-point"></span>
            </div>`).join('')}
          <i class="threshold-line"></i>
          <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
            <polyline class="coverage-rest" vector-effect="non-scaling-stroke"/>
            <polyline class="coverage-kept" vector-effect="non-scaling-stroke" pathLength="1"/>
          </svg>
        </div>
        <p class="selection-rule">Keep the highest-scoring frames until their combined share reaches ρ.</p>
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
        <div class="part">Stable Prefix<div>Instructions · Tools · Goal</div><div>KV cache reused</div></div>
        <span>+</span>
        <div class="part">Selected History
          <div class="request-images" aria-hidden="true">
            ${history.map(({ rank }) => `<img alt="" src="${asset('rank-' + rank + '.jpg')}" loading="lazy">`).join('')}
          </div>
          <div data-request-frame-order></div><div>Text · Action · Memory</div>
        </div>
        <span>+</span>
        <div class="part">Current Observation<img alt="Current observation of the Dual-Franka task" src="${asset('now.jpg')}" loading="lazy"></div>
      </div>
    </div>
  </div>`;

// Work in hundredths so a threshold exactly on a cumulative boundary keeps the minimal prefix.
function selectFrames(sample: number, threshold: number) {
  const frames = history.map(({ score }, i) => ({ id: i + 1, score: i === 2 ? sample : score }));
  const ranked = [...frames].sort((a, b) => b.score - a.score || b.id - a.id);
  let total = 0;
  const cumulative = ranked.map(({ score }) => total += score);
  const count = cumulative.findIndex(value => value * 100 >= threshold * total) + 1;
  const kept = new Set(ranked.slice(0, count).map(frame => frame.id));
  const ordered = frames.filter(frame => kept.has(frame.id)).map(frame => two(frame.id));
  const shares = ranked.map(frame => frame.score / total * 100);
  const coverage = cumulative.map(value => value / total * 100);
  return { frames, ranked, kept, ordered, shares, coverage };
}

function drawCoverage(chart: HTMLElement, result: ReturnType<typeof selectFrames>, threshold: number) {
  const { ranked, kept, shares, coverage } = result;
  const percent = (n: number) => n.toFixed(1) + '%';
  const labels: string[] = [];
  chart.style.setProperty('--threshold', threshold + '%');
  chart.querySelectorAll<HTMLElement>('.rank-column').forEach((column, i) => {
    const selected = kept.has(ranked[i].id);
    column.classList.toggle('in', selected);
    column.classList.toggle('last', i === kept.size - 1);
    column.style.setProperty('--share', shares[i] + '%');
    column.style.setProperty('--coverage', coverage[i] + '%');
    column.querySelector('small')!.textContent = percent(shares[i]);
    column.querySelector('span')!.textContent = percent(coverage[i]);
    labels.push(`Frame ${two(ranked[i].id)}, ${percent(shares[i])} share, ${percent(coverage[i])} cumulative, ${selected ? 'kept' : 'skipped'}.`);
  });
  chart.setAttribute('aria-label', `Coverage threshold ${threshold}%. ` + labels.join(' '));
  // The five CSS grid columns and SVG points share the same normalized coordinate system.
  const points = coverage.map((y, i) => `${(i + .5) * 100 / coverage.length},${100 - y}`);
  chart.querySelector('.coverage-kept')!.setAttribute('points', ['0,100', ...points.slice(0, kept.size)].join(' '));
  chart.querySelector('.coverage-rest')!.setAttribute('points', points.slice(kept.size - 1).join(' '));
}

function reorderCards(gallery: HTMLElement, order: HTMLElement[], animate: boolean) {
  if (order.every((card, i) => gallery.children[i] === card)) return;
  const starts = animate && gallery.offsetWidth ? order.map(card => card.getBoundingClientRect().left) : [];
  order.forEach((card, i) => {
    card.getAnimations().forEach(animation => animation.cancel());
    if (gallery.children[i] !== card) gallery.insertBefore(card, gallery.children[i]);
  });
  const offsets = starts.map((x, i) => x - order[i].getBoundingClientRect().left);
  offsets.forEach((dx, i) => {
    if (Math.abs(dx) < 1) return;
    const arc = dx > 0 ? -9 : 9;
    order[i].animate([
      { transform: `translateX(${dx}px)` },
      { transform: `translate(${dx / 2}px, ${arc}px) scale(.92)` },
      { transform: 'none' },
    ], { duration: 520, easing: 'cubic-bezier(.33, 0, .16, 1)' });
  });
}

export function mountMethodProcess(root: HTMLElement) {
  const host = root.querySelector<HTMLElement>('[data-method-process]')!;
  const get = <T extends HTMLElement = HTMLElement>(selector: string) => host.querySelector<T>(selector)!;
  const buttons = host.querySelectorAll<HTMLButtonElement>('[data-method-step]');
  const panels = host.querySelectorAll<HTMLElement>('[data-method-visual]');
  const gallery = get('[data-method-frames]');
  const cards = [...gallery.querySelectorAll('figure')];
  const chart = get('[data-score-chart]');
  const thumbs = host.querySelectorAll<HTMLImageElement>('.request-images img');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const relevance = get<HTMLInputElement>('#method-relevance');
  const novelty = get<HTMLInputElement>('#method-novelty');
  const coverage = get<HTMLInputElement>('#method-coverage');
  const format = (n: number) => (n / 100).toFixed(2);
  let stage = 1;

  function update() {
    const sample = (relevance.valueAsNumber + novelty.valueAsNumber) / 2;
    const result = selectFrames(sample, coverage.valueAsNumber);
    const { frames, ranked, kept, ordered } = result;
    const threshold = coverage.value + '%';
    for (const input of [relevance, novelty, coverage]) {
      const value = input === coverage ? threshold : format(input.valueAsNumber);
      get(`output[for="${input.id}"]`).textContent = value;
      input.setAttribute('aria-valuetext', value);
    }
    get('.score-box output').textContent = format(sample);
    get('[data-rel]').textContent = format(relevance.valueAsNumber);
    get('[data-nov]').textContent = format(novelty.valueAsNumber);
    get('.score-box').dataset.kept = String(kept.has(3));
    get('[data-method-keep]').textContent = (kept.has(3) ? 'Kept' : 'Skipped') + ' at ρ = ' + threshold;

    const shown = stage === 2 ? ranked : frames;
    reorderCards(gallery, shown.map(frame => cards[frame.id - 1]), !reduced.matches && root.dataset.motion !== 'paused');
    shown.forEach(({ id, score }) => {
      const card = cards[id - 1];
      card.style.setProperty('--score', score + '%');
      if (id === 3) card.style.setProperty('--relevance', relevance.valueAsNumber / 2 + '%');
      thumbs[id - 1].hidden = !kept.has(id);
      card.classList.toggle('focus-frame', stage === 1 && id === 3);
      card.classList.toggle('keep', stage === 1 && id === 3 || stage >= 2 && kept.has(id));
      card.classList.toggle('omit', stage >= 2 && !kept.has(id));
      const caption = card.querySelector('figcaption')!;
      caption.hidden = stage === 0;
      caption.querySelector('span')!.textContent = stage === 1 || stage === 2 ? format(score) : '';
      caption.querySelector('small')!.textContent = stage >= 2 ? (kept.has(id) ? 'Kept' : 'Skipped') : '';
    });
    drawCoverage(chart, result, coverage.valueAsNumber);
    get('[data-selection-result]').textContent = `${kept.size} of ${frames.length} kept · ${result.coverage[kept.size - 1].toFixed(1)}%`;
    get('[data-request-frame-order]').textContent = (ordered.length === 1 ? 'Frame ' : 'Frames ') + ordered.join(' → ');
  }

  function show(index: number) {
    stage = index;
    host.dataset.stage = stages[index][0];
    get('[data-method-title]').textContent = stages[index][1];
    get('[data-method-example]').textContent = 'Dual-Franka · ' + stages[index][2];
    buttons.forEach((button, i) => button.setAttribute('aria-pressed', String(i === index)));
    panels.forEach((panel, i) => panel.hidden = i !== index);
    update();
  }

  buttons.forEach((button, i) => button.addEventListener('click', () => show(i)));
  [relevance, novelty, coverage].forEach(input => input.addEventListener('input', update));
  show(stage);
}
