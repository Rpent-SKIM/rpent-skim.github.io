import { mountRequestDemo, requestDemoMarkup } from './request-demo';
import { createPixelStack } from './pixel-stack';
import './styles.css';
import { createSiteMotion } from './site-motion';
import { createTabletopScene } from './tabletop';
import { keyframes, memoryState, recallStep, strategies } from './tabletop-memory';
import { placedCount, tabletopBeats, tabletopHeight, tabletopWidth } from './tabletop-beats';

const root = document.querySelector<HTMLDivElement>('#app');
if (!root) throw new Error('Missing #app root element.');

const lastStage = tabletopBeats.length - 1;
const stageUnits = 100;
const endOfTimeline = tabletopBeats.length * stageUnits;
const stageDuration = 3600;
const phaseTime = (step: number) => (step * stageDuration / 1000).toFixed(1);
const labels = { pending: 'Pending', current: 'Current', kept: 'Available', dropped: 'Dropped' };

const groups = [
  { title: 'Long-horizon LIBERO-10', numbers: [['−52.4%', 'Input tokens'], ['−24.4%', 'Latency'], ['+8.3 pp', 'Success rate']] },
  { title: 'Real world', numbers: [['−71.9%', 'Input tokens'], ['−52.5%', 'Latency'], ['69.7% → 85.0%', 'Success rate']] },
];
const comparisons = {
  tokens: { label: 'Input tokens', values: [20.1, 4.3], unit: 'M', reduction: '78.6%' },
  latency: { label: 'Latency', values: [81.7, 20.2], unit: ' min', reduction: '75.3%' },
};
type Metric = keyof typeof comparisons;

root.innerHTML = `
  <header class="content-nav"><div class="shell header">
    <nav aria-label="Project sections">
      <a href="#glance">At a Glance</a><a href="#method">Method</a><a href="#experiments">Performance</a><a href="#results">Results</a>
    </nav>
    <button class="motion-toggle" id="motion-toggle" type="button" aria-pressed="false">Pause motion</button>
  </div></header>
  <section class="observation-strip" aria-label="Live scene and remembered observation">
    <div class="shell strip-labels"><span>Live scene</span><p>The task moves on. An observation stays in the past.</p><span>Remembered frame</span></div>
    <div class="strip-track"><div class="observation-line"><span>Observe</span></div></div>
    <p class="shell motion-note">Illustrative scenes from the tabletop replay.</p>
  </section>
  <section class="shell section" id="glance" aria-labelledby="glance-title">
    <header class="section-head"><p class="eyebrow">At a Glance · Request by request</p><h2 id="glance-title">What belongs in the next request?</h2><p class="section-intro">Recent does not always mean useful. Follow the same history as a fixed window and a score-based selector decide what to send.</p></header>
    ${requestDemoMarkup}
    <details class="glance-details"><summary>Optional: tabletop action walkthrough</summary>
    <div class="timeline panel">
      <div class="tabletop-player" aria-label="Illustrative tabletop replay">
        <div class="timeline-row">
          <button id="play-stage" class="button primary play" type="button" data-play-timeline aria-label="Play timeline">▶ Play</button>
          <label class="timeline-scrubber" for="stage-range">
            <span>Replay position</span>
            <span class="counter" id="replay-time" aria-hidden="true"></span>
            <input id="stage-range" type="range" data-timeline-position min="0" max="${endOfTimeline}" value="0" aria-label="Replay position">
          </label>
          <button id="full-replay" class="button replay-full" type="button" aria-label="Full screen" hidden>⛶</button>
        </div>
        <div class="tabletop-screen">
          <canvas id="tabletop-canvas" width="${tabletopWidth}" height="${tabletopHeight}" aria-hidden="true"></canvas>
          <p class="tabletop-overlay tabletop-task"><span>Task</span>Sort the ring, cube and cylinder into A, B and C.</p>
          <p class="tabletop-overlay tabletop-action"><span>Action</span><strong id="robot-action"></strong></p>
          <p class="tabletop-overlay tabletop-count" id="sort-count">0 / 3 sorted</p>
          <p class="tabletop-overlay tabletop-memory"><span>SKIM context</span><strong id="robot-memory"></strong></p>
        </div>
      </div>
      <section class="memory-flow" id="memory-flow" aria-labelledby="memory-flow-title">
        <header class="memory-flow-header">
          <h3 id="memory-flow-title">Memory over time</h3>
          <button class="button" type="button" data-play-timeline aria-label="Play timeline">▶ Play</button>
        </header>
        <div class="memory-flow-toolbar">
          <label class="timeline-scrubber memory-flow-scrubber" for="flow-position">
            <span>Replay position</span><span class="counter" data-replay-clock aria-hidden="true"></span>
            <input id="flow-position" type="range" data-timeline-position min="0" max="${endOfTimeline}" value="0" aria-label="Memory replay position">
          </label>
          <label class="window-control" for="window-size"><span>Sliding Window retention</span><output id="window-value">3 records</output><input id="window-size" type="range" min="1" max="6" value="3"></label>
        </div>
        <div class="memory-flow-methods">
          ${strategies.map((method, strategy) => `<section class="memory-flow-method" data-flow-method="${strategy}" aria-labelledby="flow-method-${strategy}">
            <header><h4 id="flow-method-${strategy}">${method}</h4><span class="memory-flow-count" role="status"></span></header>
            <div class="memory-flow-board" data-phase="timeline">
              <ol class="memory-flow-grid" aria-label="${method} keyframes in chronological order">
                ${keyframes.map((_, index) => `<li class="memory-flow-record" data-flow-record="${index}">
                  <div class="memory-flow-slot"><img width="208" height="122" alt=""><canvas width="338" height="218" aria-hidden="true" hidden></canvas></div>
                </li>`).join('')}
              </ol>
              <div class="memory-flow-stack" aria-hidden="true" hidden><div class="memory-flow-deck"></div></div>
            </div>
          </section>`).join('')}
        </div>
      </section>
      <details class="glance-details"><summary>Inspect individual memory records</summary>
      <section class="memory-inspector" aria-labelledby="memory-title">
        <h3 id="memory-title">Which records are in context?</h3>
        <p id="memory-stage" aria-live="polite"></p>
        <p>Select a keyframe to inspect it. The current observation is included in all three strategies.</p>
        <div class="memory-scroll" role="region" aria-label="Keyframe comparison, scroll horizontally on small screens" tabindex="0">
          <table class="memory-matrix">
            <thead><tr><th scope="col">Strategy</th>
              ${keyframes.map(({ title }, index) => `
                <th scope="col"><button type="button" class="frame-button" data-frame="${index}" aria-pressed="false">
                  <img data-thumb="${index}" alt="" width="104" height="61">
                  <span>${title}</span>
                </button></th>
              `).join('')}
            </tr></thead>
            <tbody>${strategies.map((method, index) => `
              <tr data-lane="${index}">
                <th scope="row">${method}</th>
                ${keyframes.map(() => '<td class="memory-cell"></td>').join('')}
              </tr>`).join('')}</tbody>
          </table>
        </div>
        <figure class="frame-preview">
          <div class="frame-screen"><img id="memory-image" alt="" width="${tabletopWidth}" height="${tabletopHeight}">
            <canvas id="memory-glitch" width="820" height="420" aria-hidden="true"></canvas>
            <span id="frame-focus" aria-hidden="true"></span>
          </div>
          <figcaption>
            <span class="counter" id="frame-time"></span>
            <strong id="frame-title"></strong>
            <p id="frame-detail"></p>
            <ul id="memory-status"></ul>
          </figcaption>
        </figure>
      </section>
      </details>
      <p class="timeline-note">One animated action sequence illustrates how the three policies retain history; it is not three recorded runs.</p>
      <section class="demo-metrics" hidden aria-labelledby="demo-metrics-title">
        <div class="replay-head"><div><p class="eyebrow">Qualitative comparison · not measured</p><h3 id="demo-metrics-title">How much context stays in play?</h3></div></div>
        <div class="pixel-vessels demo-vessels">${strategies.map((label, i) => `<figure class="pixel-vessel demo-vessel-${i}"><figcaption><strong>${label}</strong></figcaption><div class="pixel-tank" aria-hidden="true"><div class="pixel-grid"></div></div><p class="pixel-state"></p></figure>`).join('')}</div>
        <p class="motion-note">The stacks illustrate relative input-token load at each task stage. They do not count or align model requests. The same task can take different actions and a different number of requests under each policy.</p>
      </section>
    </div>
    </details>
  </section>
  <section class="shell section" id="method">
    <header class="section-head">
      <p class="eyebrow">Method</p><h2>Select the useful records. Keep the prefix stable.</h2>
      <p class="section-intro">SKIM scores a mixed history, preserves the order of the selected records, and adjusts how much to keep as the task changes.</p>
    </header>
    <figure class="panel context-figure">
      <figcaption>How SKIM builds the next context</figcaption>
      <div class="context-compose">
        <div class="compose-input compose-prefix"><img data-motion-image="0" alt=""><small>Fixed</small><strong>Static prefix</strong></div>
        <div class="compose-input compose-history"><img data-motion-image="3" alt=""><small>Selected</small><strong>Key history</strong></div>
        <div class="compose-plus" aria-hidden="true">+</div>
        <div class="compose-output"><img data-motion-image="6" alt=""><div><small>Next model context</small><strong>Static prefix + key history + current observation</strong><p>Selected records retain their chronological order.</p></div></div>
        <div class="compose-flash" aria-hidden="true"></div>
        <div class="compose-ring" aria-hidden="true"></div>
      </div>
      <button class="text-control" id="compose-replay" type="button">↻ Replay composition</button>
    </figure>
    <div class="grid four">
      <article class="panel"><h3>Mixed History</h3><p>Collect visual history, plans, action feedback and experience as the task progresses.</p></article>
      <article class="panel"><h3>Select</h3><p>Score records within each modality and retain the smallest ranked subset that reaches the relevance coverage threshold.</p></article>
      <article class="panel"><h3>Render</h3><p>Keep the prefix stable for KV cache reuse, preserve the order of selected records and keep tool calls paired with their results.</p></article>
      <article class="panel"><h3>Retention Policy</h3><p>SKIM-Zero uses a preset coverage threshold. SKIM-Adapt adjusts the threshold to the task stage.</p></article>
    </div>
  </section>
  <section class="shell section" id="task-library">
    <header class="section-head"><p class="eyebrow">Task history</p><h2>One task. Every stage.</h2><p class="section-intro">Open a sequence or spin the stage library to inspect the nine-stage illustrative replay.</p></header>
    <div class="controls library-controls" role="group" aria-label="Browse task stages"><button type="button" data-library-view="stacks" aria-pressed="true">Sequences</button><button type="button" data-library-view="ring" aria-pressed="false">3D stage library</button></div>
    <div id="stage-stacks"></div>
    <div id="stage-ring" hidden><div class="stage-ring-camera"><div class="stage-ring"></div></div><div class="ring-tools"><button type="button" class="button" data-ring-turn="-1" aria-label="Turn stage library left">←</button><p>Drag to spin · select a stage to play</p><button type="button" class="button" data-ring-turn="1" aria-label="Turn stage library right">→</button></div></div>
  </section>
  <section class="shell section" id="experiments">
    <header class="section-head"><p class="eyebrow">Policy Performance</p><h2>Fewer tokens. Lower latency.</h2></header>
    <div class="grid two">
      <article class="panel"><h3>Real-world policy</h3><p>Organize Tabletop is a long-horizon task that requires the robot to arrange 12 objects. The paper reports the task-level token and latency comparison below.</p><p class="status">Task recordings and synchronized camera views pending.</p><a href="#context">See the tabletop totals ↓</a></article>
      <article class="panel"><h3>Simulation baselines</h3><p>The Sliding Window comparison above illustrates how a fixed window selects history.</p><a href="#results">See the reported simulation results ↓</a></article>
    </div>
  </section>
  <section class="shell section" id="context">
    <header class="section-head">
      <p class="eyebrow">Context Consumption</p><h2>Real-robot context consumption</h2>
      <p class="section-intro">Organize Tabletop / 12-Object Arrangement. Approximate totals for a single example reported in the paper (§IV-C). Real-robot rollout footage is pending.</p>
    </header>
    <div class="panel chart-panel">
      <div class="controls metric-controls" role="group" aria-label="Comparison metric">
        <button type="button" data-metric="tokens" aria-pressed="true">Input tokens</button>
        <button type="button" data-metric="latency" aria-pressed="false">Latency</button>
      </div>
      <div id="comparison" aria-live="polite"></div>
    </div>
  </section>
  <section class="shell section" id="results">
    <header class="section-head">
      <p class="eyebrow">Results</p><h2>Less context, higher task success.</h2>
      <p class="section-intro">Paper §IV: long-horizon LIBERO-10 simulation and the real-world evaluation. Simulation success rates use all valid episodes; efficiency uses matched successful episodes (Table I).</p>
    </header>
    <div class="grid two">${groups.map(group => `
      <article class="panel results"><h3>${group.title}</h3>
        <dl>${group.numbers.map(([value, label]) => `<div><dt>${label}</dt><dd>${value}</dd></div>`).join('')}</dl>
      </article>`).join('')}
    </div>
    <details class="paper-results"><summary>Simulation breakdown · Paper Table I</summary>
      <div class="cost-scroll" role="region" aria-label="Simulation results" tabindex="0"><table class="cost-table">
        <thead><tr><th scope="col">Suite / paradigm</th><th scope="col">Success (%)</th><th scope="col">Input tokens (k)</th><th scope="col">Latency (s)</th></tr></thead><tbody>
          ${[
            ['LIBERO Object · Policy Orch.', '100 → 98.33', '398.28 → 229.90', '164.63 → 139.66'],
            ['LIBERO Object · Agent-as-Policy', '100 → 100', '389.67 → 234.01', '115.77 → 99.94'],
            ['LIBERO Object · Code-as-Policy', '100 → 100', '182.67 → 137.14', '153.86 → 135.40'],
            ['LIBERO-10 · Policy Orch.', '61.67 → 73.33', '820.41 → 369.21', '299.06 → 218.07'],
            ['LIBERO-10 · Agent-as-Policy', '80 → 80', '1257.68 → 467.32', '252.34 → 178.16'],
            ['LIBERO-10 · Code-as-Policy', '51.67 → 65', '407.09 → 247.14', '271.01 → 225.51'],
            ['RoboCasa Atomic · Policy Orch.', '73.89 → 72.22', '128.56 → 108.81', '103.82 → 95.90'],
            ['RoboCasa Atomic · Agent-as-Policy', '20 → 22.22', '586.86 → 416.86', '210.45 → 185.08'],
            ['RoboCasa Composite-Seen · Policy Orch.', '21.25 → 21.25', '299.48 → 226.22', '226.17 → 189.11'],
            ['RoboCasa Composite-Seen · Agent-as-Policy', '6.25 → 6.25', '1058.19 → 721.64', '371.42 → 353.58'],
          ].map(([task, ...values]) => `<tr><th scope="row">${task}</th>${values.map(value => `<td>${value}</td>`).join('')}</tr>`).join('')}
        </tbody></table></div><p>Each cell reads Full History → SKIM-Zero.</p>
    </details>
    <details class="paper-results"><summary>Adaptive retention · Paper Table II</summary>
      <p>On in-distribution LIBERO-10 tasks, SKIM-Adapt matches the high-coverage preset’s 100% success (331.57k → 277.54k input tokens; 234.13 → 174.34 s). Out of distribution, the corresponding comparison is 66.67% → 62.96% success, 287.96k → 255.54k input tokens, and 250.25 → 241.91 s.</p>
    </details>
  </section>
  <section class="shell section" id="conclusion">
    <header class="section-head">
      <h2>Conclusion</h2>
      <p class="section-intro">SKIM selects key context while retaining a stable prefix for cache reuse. Adaptive retention lets the amount of history change with the task stage. The reported evaluation covers fixed goals and tabletop settings. Future work includes goals that change during execution and a wider range of embodied platforms.</p>
    </header>
    <div class="citation" id="citation"><h3>BibTeX</h3><p>Camera-ready citation pending.</p></div>
  </section>
  <footer class="shell footer"><a class="wordmark" href="#top">SKIM<span>.</span></a><a href="#top">Back to top ↑</a></footer>
`;

const tabletopCanvas = root.querySelector<HTMLCanvasElement>('#tabletop-canvas')!;
const drawTabletop = createTabletopScene(tabletopCanvas);
const robotAction = root.querySelector<HTMLElement>('#robot-action')!;
const robotMemory = root.querySelector<HTMLElement>('#robot-memory')!;
const sortCount = root.querySelector<HTMLElement>('#sort-count')!;
const memoryStage = root.querySelector<HTMLElement>('#memory-stage')!;
const memoryImage = root.querySelector<HTMLImageElement>('#memory-image')!;
const frameFocus = root.querySelector<HTMLElement>('#frame-focus')!;
const frameTime = root.querySelector<HTMLElement>('#frame-time')!;
const frameTitle = root.querySelector<HTMLElement>('#frame-title')!;
const frameDetail = root.querySelector<HTMLElement>('#frame-detail')!;
const memoryStatus = root.querySelector<HTMLUListElement>('#memory-status')!;
const frameButtons = root.querySelectorAll<HTMLButtonElement>('[data-frame]');
const lanes = root.querySelectorAll<HTMLTableRowElement>('[data-lane]');

const snapshot = document.createElement('canvas');
const renderSnapshot = createTabletopScene(snapshot, 1);
const snapshotContext = snapshot.getContext('2d');
const images = keyframes.map((frame, index) => {
  renderSnapshot(index);
  if (index === 0 && snapshotContext) {
    snapshotContext.fillStyle = '#111113';
    snapshotContext.fillRect(42, 36, 327, 56);
    snapshotContext.font = '600 15px monospace';
    snapshotContext.fillStyle = '#3fd6c4';
    snapshotContext.fillText('Ring → A · Cube → B · Cylinder → C', 54, 70);
  }
  const full = snapshot.toDataURL();
  const thumbnail = document.createElement('canvas');
  thumbnail.width = 208;
  thumbnail.height = 122;
  const cropWidth = Math.round(snapshot.width * .46);
  const cropHeight = Math.round(cropWidth * thumbnail.height / thumbnail.width);
  const x = Math.max(0, Math.min(snapshot.width - cropWidth, snapshot.width * frame.focus[0] / 100 - cropWidth / 2));
  const y = Math.max(0, Math.min(snapshot.height - cropHeight, snapshot.height * frame.focus[1] / 100 - cropHeight / 2));
  thumbnail.getContext('2d')?.drawImage(snapshot, x, y, cropWidth, cropHeight, 0, 0, thumbnail.width, thumbnail.height);
  return { full, thumbnail: thumbnail.toDataURL() };
});

const siteMotion = createSiteMotion(root, images);



let retentionWindow = 3;
function selectFrame(record: number, step: number) {
  const frame = keyframes[record];
  if (memoryImage.src !== images[record].full) memoryImage.src = images[record].full;
  memoryImage.alt = frame.detail;
  frameFocus.style.left = `${frame.focus[0]}%`;
  frameFocus.style.top = `${frame.focus[1]}%`;
  frameFocus.classList.toggle('rule-focus', record === 0);
  frameTime.textContent = `${phaseTime(record)} s`;
  frameTitle.textContent = frame.title;
  frameDetail.textContent = frame.detail;
  memoryStatus.innerHTML = strategies.map((method, index) => {
    const state = memoryState(index, step, record, retentionWindow);
    return `<li data-state="${state}">${method} <strong>${labels[state]}</strong></li>`;
  }).join('');
  frameButtons.forEach((button, index) => button.setAttribute('aria-pressed', String(index === record)));
  siteMotion.memoryChanged(record);
}

function renderMemory(step: number) {
  memoryStage.textContent = `At ${phaseTime(step)} s · ${tabletopBeats[step].name}`
    + (step >= recallStep ? ' · The routing rule remains available to Full History and SKIM.' : '');
  frameButtons.forEach((button, index) => {
    const pending = index > step;
    const thumbnail = button.querySelector('img')!;
    button.disabled = pending;
    thumbnail.hidden = pending;
    if (!pending && !thumbnail.hasAttribute('src')) thumbnail.src = images[index].thumbnail;
  });
  lanes.forEach((lane, method) => {
    lane.querySelectorAll<HTMLTableCellElement>('td').forEach((cell, record) => {
      const state = memoryState(method, step, record, retentionWindow);
      cell.dataset.state = state;
      cell.textContent = labels[state];
    });
  });
  selectFrame(step >= recallStep ? 0 : step, step);
}

const demoMetrics = root.querySelector<HTMLElement>('.demo-metrics')!;
const demoVessels = [...demoMetrics.querySelectorAll<HTMLElement>('.pixel-vessel')];
const demoPainters = demoVessels.map(createPixelStack);
const demoDescriptions = ['Keeps the full history', 'Keeps only recent records', 'Keeps selected records'];
let demoKey = '';
function renderDemoMetrics(step: number, animate: boolean) {
  if (demoMetrics.hidden) return;
  const key = `${step}:${retentionWindow}`;
  if (key === demoKey) return;
  demoKey = key;
  demoVessels.forEach((vessel, strategy) => {
    // Equal visual weights show retained context, not token counts or completed API calls.
    const shown = keyframes.filter((_, record) => {
      const state = memoryState(strategy, step, record, retentionWindow);
      return state === 'kept' || state === 'current';
    }).length;
    demoPainters[strategy](16 + 20 * shown, 1, animate && root!.querySelector('#motion-toggle')?.getAttribute('aria-pressed') !== 'true');
    vessel.querySelector('.pixel-state')!.textContent = demoDescriptions[strategy];
  });
}

const comparison = root.querySelector<HTMLDivElement>('#comparison')!;
function renderComparison(metric: Metric) {
  const { label, values, unit, reduction } = comparisons[metric];
  comparison.innerHTML = `
    <p class="chart-summary"><strong>${reduction} lower</strong> <span>${label.toLowerCase()} with SKIM</span></p>
    ${values.map((value, index) => `
      <div class="bar-row">
        <span>${index === 0 ? 'Full History' : 'SKIM'}</span><strong>${value.toFixed(1)}${unit}</strong>
        <div class="track" aria-hidden="true"><div class="bar ${index === 1 ? 'skim-bar' : ''}" style="width:${value / Math.max(...values) * 100}%"></div></div>
      </div>`).join('')}`;
}

const timelineRanges = root.querySelectorAll<HTMLInputElement>('[data-timeline-position]');
const playButtons = root.querySelectorAll<HTMLButtonElement>('[data-play-timeline]');
const replayClocks = root.querySelectorAll<HTMLSpanElement>('#replay-time, [data-replay-clock]');
const fullReplay = root.querySelector<HTMLButtonElement>('#full-replay')!;
const player = root.querySelector<HTMLDivElement>('.tabletop-player')!;
if (document.fullscreenEnabled && player.requestFullscreen) {
  fullReplay.hidden = false;
  fullReplay.addEventListener('click', () => {
    const change = document.fullscreenElement === player ? document.exitFullscreen() : player.requestFullscreen();
    void change.catch(() => {});
  });
  document.addEventListener('fullscreenchange', () => {
    fullReplay.setAttribute('aria-label', document.fullscreenElement === player ? 'Exit full screen' : 'Full screen');
  });
}

const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');
let currentStage = -1;
let position = 0;
let playback: number | undefined;

function showPosition(next: number) {
  position = next;
  const index = Math.min(lastStage, Math.floor(next / stageUnits));
  const sliderPosition = String(Math.round(next));
  timelineRanges.forEach(range => { if (range.value !== sliderPosition) range.value = sliderPosition; });
  const seconds = Math.floor(next / stageUnits * stageDuration / 1000);
  const total = Math.floor(tabletopBeats.length * stageDuration / 1000);
  const clock = `0:${String(seconds).padStart(2, '0')} / 0:${total}`;
  const count = `${placedCount(next / stageUnits)} / 3 sorted`;
  if (sortCount.textContent !== count) sortCount.textContent = count;
  replayClocks.forEach(display => { if (display.textContent !== clock) display.textContent = clock; });
  const sceneTime = motionPreference.matches && next < endOfTimeline ? index : next / stageUnits;
  drawTabletop(sceneTime);
  siteMotion.syncReplay(index, retentionWindow, next === endOfTimeline);
  const memory = tabletopBeats[index].memory;
  if (robotMemory.textContent !== memory) robotMemory.textContent = memory;
  const action = next === endOfTimeline ? 'Complete · all three objects sorted' : tabletopBeats[index].action;
  renderDemoMetrics(index, playback !== undefined);
  if (robotAction.textContent !== action) robotAction.textContent = action;
  if (index === currentStage) return;

  currentStage = index;
  timelineRanges.forEach(range => range.setAttribute('aria-valuetext', tabletopBeats[index].name));
  renderMemory(index);
}

function stopPlayback() {
  if (playback !== undefined) window.cancelAnimationFrame(playback);
  playback = undefined;
  const finished = position === endOfTimeline;
  playButtons.forEach(button => {
    button.textContent = finished ? '↻ Replay' : '▶ Play';
    button.setAttribute('aria-label', finished ? 'Replay timeline' : 'Play timeline');
  });
}

function seekPosition(next: number) {
  stopPlayback();
  showPosition(next);
}

function togglePlayback() {
  if (playback !== undefined) {
    stopPlayback();
    return;
  }
  if (position === endOfTimeline) showPosition(0);
  playButtons.forEach(button => {
    button.textContent = 'Ⅱ Pause';
    button.setAttribute('aria-label', 'Pause timeline');
  });
  const start = performance.now();
  const initialPosition = position;
  function advance(now: number) {
    const next = Math.min(endOfTimeline, initialPosition + (now - start) * stageUnits / stageDuration);
    showPosition(motionPreference.matches && next < endOfTimeline ? Math.floor(next / stageUnits) * stageUnits : next);
    if (next === endOfTimeline) stopPlayback();
    else playback = window.requestAnimationFrame(advance);
  }
  playback = window.requestAnimationFrame(advance);
}

playButtons.forEach(button => button.addEventListener('click', togglePlayback));

timelineRanges.forEach(range => range.addEventListener('input', () => seekPosition(range.valueAsNumber)));

frameButtons.forEach((button, index) => button.addEventListener('click', () => {
  stopPlayback();
  selectFrame(index, currentStage);
}));
const metricButtons = root.querySelectorAll<HTMLButtonElement>('[data-metric]');
metricButtons.forEach(button => button.addEventListener('click', () => {
  metricButtons.forEach(item => item.setAttribute('aria-pressed', String(item === button)));
  renderComparison(button.dataset.metric === 'latency' ? 'latency' : 'tokens');
}));

root.querySelector<HTMLInputElement>('#window-size')!.addEventListener('input', event => {
  retentionWindow = (event.target as HTMLInputElement).valueAsNumber;
  root.querySelector<HTMLOutputElement>('#window-value')!.textContent = `${retentionWindow} records`;
  renderMemory(currentStage);
  renderDemoMetrics(currentStage, false);
  siteMotion.syncReplay(currentStage, retentionWindow, position === endOfTimeline);
});

mountRequestDemo(root);
showPosition(0);
renderComparison('tokens');

// The static page can receive a fragment before the interactive sections mount.
function revealContentFragment() {
  const target = document.getElementById(location.hash.slice(1));
  if (!target || !root?.contains(target)) return;
  for (let parent = target.parentElement; parent && parent !== root; parent = parent.parentElement) {
    if (parent instanceof HTMLDetailsElement) parent.open = true;
  }
  requestAnimationFrame(() => target.scrollIntoView({ behavior: 'instant' }));
}
revealContentFragment();
window.addEventListener('hashchange', revealContentFragment);
