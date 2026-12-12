import './libero-replay.css';
import { mountReplayVideoRetry, replayVideoRetryMarkup } from './replay-media';
import { createReplayMemory, memoryLaneMarkup, type ReplayMemory } from './replay-memory';
import { cumulativeLog, mountReplayLogChart, replayLogChartMarkup, type LogMetric } from './replay-log-chart';

type Request = { step: number | null; input: number | null; cached: number | null; output: number | null; latency: number };
type Run = { mode: string; success: boolean; steps: number; duration: number; elapsed?: number; requests: Request[] };
type FrameMap = { fps: number; endFrames: number[]; alignment?: 'action-frames' | 'estimated'; method?: string };
type Episode = { task: string; model?: string; runs: Run[] };
const names = ['Full History', 'NC'];
const number = new Intl.NumberFormat('en-US');
const latencySeconds = (v: number) => `${v.toFixed(2)} s`;
const tokenValue = (v: number | null) => v === null ? 'Not reported' : number.format(v);
const sum = (run: Run, key: LogMetric) => run.requests.reduce((total, row) => total + (row[key] ?? 0), 0);
export const replayCases = {
  libero: { label: 'LIBERO · Bottle & drawer', title: 'Bottle in. Drawer closed.', eyebrow: 'LIBERO-PRO · 10-Task · Task 03 · Agent-as-Policy · Seed 2', chapters: [0, 11.02, 22.03, 33.05, 44.07, 55.08, 66.05] },
  'libero-mug': { label: 'LIBERO · Mug & pudding', title: 'A mug, a plate, and a pudding.', eyebrow: 'LIBERO-PRO · 10-Swap · Task 06 · Agent-as-Policy · Seed 1', chapters: [0, 5.45, 10.9, 16.35, 21.8, 27.25, 32.65] },
  'libero-bowl': { label: 'LIBERO · Bowl on plate', title: 'Move the bowl onto the plate.', eyebrow: 'LIBERO-PRO · Spatial-Task · Task 02 · Agent-as-Policy · Seed 2', chapters: [0, 4.44, 8.88, 13.32, 17.77, 22.21, 26.6] },
  'libero-stove': { label: 'LIBERO · Stove & pan', title: 'Turn on the stove. Place the pan.', eyebrow: 'LIBERO-PRO · 10-Task · Task 02 · Agent-as-Policy · Seed 0', chapters: [0, 2.95, 5.9, 8.85, 11.8, 14.75, 17.65] },
  'libero-basket': { label: 'LIBERO · Fill the basket', title: 'Cream cheese and butter. Into the basket.', eyebrow: 'LIBERO-10 · Task 01 · Policy Orchestration · Seed 0', chapters: [0, 4.24, 8.48, 12.72, 16.97, 21.21, 25.4] },
  'robocasa-fridge': { label: 'RoboCasa · Find the fridge', title: 'Navigate to the fridge.', eyebrow: 'RoboCasa · Atomic · Agent-as-Policy · Seed 7', chapters: [0, 8.81, 17.62, 26.43, 35.23, 44.04, 52.8] },
  'robocasa-egg': { label: 'RoboCasa · Egg from sink', title: 'From the sink to the counter.', eyebrow: 'RoboCasa · Atomic · Agent-as-Policy · Seed 9', chapters: [0, 6.21, 12.42, 18.62, 24.83, 31.04, 37.2] },
  'robocasa-scrub': { label: 'RoboCasa · Scrub the board', title: 'Scrub the cutting board.', eyebrow: 'RoboCasa · Composite-Seen · Agent-as-Policy · Seed 4', chapters: [0, 18.03, 36.07, 54.1, 72.13, 90.17, 108.15] },
  'robocasa-toast': { label: 'RoboCasa · Toast & serve', title: 'Toast the bread. Bring it to the table.', eyebrow: 'RoboCasa · Composite-Seen · Agent-as-Policy · Seed 3', chapters: [0, 17.43, 34.87, 52.3, 69.73, 87.17, 104.55] },
  robocasa: { label: 'RoboCasa · Cutting station', title: 'Set up the cutting station.', eyebrow: 'RoboCasa · Composite-Seen · Policy Orchestration · Seed 2', chapters: [0, 39.06, 78.12, 117.17, 156.23, 195.29, 234.3] },
} as const;
const preciseClock = (t: number) => {
  const tenths = Math.floor(t * 10 + .001);
  return `${Math.floor(tenths / 600)}:${((tenths % 600) / 10).toFixed(1).padStart(4, '0')}`;
};
const clock = (t: number) => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`;
export async function mountRecordedReplay(host: HTMLElement, id: keyof typeof replayCases) {
  const { title, eyebrow, chapters: chapterTimes } = replayCases[id];
  const initialMetric = id.startsWith('robocasa') ? 'latency' : 'input';
  const base = `./assets/replays/${id}/`;
  const [response, frameResponse, memoryResponse] = await Promise.all([fetch(`${base}episode.json`), fetch(`${base}frame-map.json`), fetch(`${base}memory.json`)]);
  if (!response.ok || !frameResponse.ok || !memoryResponse.ok) throw new Error('Could not load the local replay data.');
  const data: Episode = await response.json();
  const frameMaps: Record<string, FrameMap> = await frameResponse.json();
  const memory: Record<string, ReplayMemory> = await memoryResponse.json();
  const maps = data.runs.map(run => frameMaps[run.mode]);
  const durations = maps.map(({ fps, endFrames }) => endFrames[endFrames.length - 1] / fps);
  const duration = Math.max(...durations);
  const requestCount = data.runs.reduce((total, run) => total + run.requests.length, 0);
  const usageCoverage = data.runs.map(run => run.requests.filter(row => row.input !== null).length);
  const hasMissingUsage = data.runs.some((run, i) => usageCoverage[i] < run.requests.length);
  const estimatedAlignment = maps.some(map => map.alignment === 'estimated');
  host.innerHTML = `
    <div class="panel replay-panel">
      <header class="experiment-case-heading"><p class="eyebrow">${eyebrow}</p>
      <h3 id="${id}-title">${title}</h3><p data-instruction></p>${data.model ? `<p class="replay-note">Model · ${data.model}</p>` : ''}</header>
      <div class="experiment-layout">
      <div class="experiment-media">
      <div class="pixel-vessels replay-sim-pair">${data.runs.map((run, i) => `<figure class="pixel-vessel pixel-vessel-${i}">
        <figcaption><span class="pixel-key" aria-hidden="true"></span><strong>${names[i]}</strong></figcaption>
        <video muted playsinline preload="metadata" aria-label="${names[i]} simulation recording" poster="${base}${i === 0 ? 'cover' : 'nc-cover'}.webp" src="${base}${run.mode}.mp4"></video>
        <p class="pixel-state" data-video-state></p>
      </figure>`).join('')}</div>
      <div class="replay-scrub"><button class="button replay-play" id="${id}-stats-play" type="button" aria-label="播放" aria-pressed="false" disabled></button><label for="${id}-time"><output id="${id}-clock">0:00.0 / ${preciseClock(duration)}</output></label><input id="${id}-time" type="range" min="0" max="${duration}" step="0.05" value="0" aria-label="播放进度" disabled></div>
      <p class="replay-note" data-sync-error role="status" hidden></p>
      ${replayVideoRetryMarkup}
      </div>
      <div class="experiment-log">
      ${replayLogChartMarkup}
      <p class="replay-note">${estimatedAlignment ? 'Estimated video alignment. Unreported internal action frames are fitted to each recording’s length. ' : ''}Requests are grouped at the end of their logged action. Setup requests appear at 0:00. Token counts and summed model request latency come from the request logs. The recordings omit model waiting time.</p>
      ${hasMissingUsage ? `<p class="replay-note">Token usage reported: ${data.runs.map((run, i) => `${names[i]} ${usageCoverage[i]}/${run.requests.length}`).join(' · ')}. Latency includes all requests.</p>` : ''}
      </div>
      </div>
      <div class="replay-options">
      <button class="button" type="button" data-information-open aria-haspopup="dialog" aria-controls="${id}-information">More information</button>
      <dialog class="replay-information-dialog" id="${id}-information" aria-labelledby="${id}-information-title">
      <header class="replay-information-header"><h3 id="${id}-information-title">More information</h3><button class="button replay-information-close" type="button" data-information-close aria-label="关闭" autofocus><span aria-hidden="true">×</span></button></header>
      <div class="replay-information-content">
      <div>
      <section class="memory-flow replay-memory" aria-labelledby="${id}-memory-title">
        <header class="memory-flow-header"><h3 id="${id}-memory-title">Memory over time</h3><span class="replay-tag">Synced to playback</span></header>
        <p class="replay-note">Up to 12 sampled image groups per run, labeled by the action where they first appear in the request log. A card stays visible when the current request includes an image from that group. Omitted cards dissolve, and the final request’s retained groups form a stack. Thumbnails use corresponding video stills.</p>
        <ul class="replay-memory-key"><li>◇ Not yet observed</li><li>▣ Included</li><li>▧ Not included</li></ul>
        <div class="memory-flow-methods">${data.runs.map((run, i) => memoryLaneMarkup(memory[run.mode], names[i], `${id}-${i}`, step => `${base}${run.mode}-obs-${step}.jpg`)).join('')}</div>
        <p class="replay-note">The token badge shows the current request. The main chart shows cumulative usage.</p>
      </section>
      <div class="replay-head replay-history"><div><p class="eyebrow">Task History</p><h3>Jump to a recorded moment</h3></div><span class="replay-tag">Full History thumbnails · shared video clock</span></div>
      <div class="replay-frames">${chapterTimes.map((t, i) => `<button type="button" data-chapter="${t}" aria-pressed="${i === 0}" disabled><img width="256" height="256" src="${base}frame-${t}.jpg" alt="" loading="lazy"><span>${t === 0 ? 'Initial scene' : i === chapterTimes.length - 1 ? 'Final scene' : `Checkpoint ${String(i).padStart(2, '0')}`} <b>${clock(t)}</b></span></button>`).join('')}</div>
      </div>
      <section aria-labelledby="${id}-request-log"><h3 id="${id}-request-log">Request data (${requestCount} rows)</h3><div class="cost-scroll" role="region" aria-label="Request data" tabindex="0">
      <table class="cost-table"><thead><tr>${['Run', 'Request', 'Latest action', estimatedAlignment ? 'Estimated video time' : 'Video time', 'Input tokens', 'Cached input', 'Output tokens', 'Latency'].map(x => `<th scope="col">${x}</th>`).join('')}</tr></thead><tbody>${data.runs.map((run, r) => run.requests.map((row, i) => `<tr><th scope="row">${names[r]}</th><td>${i + 1}</td><td>${row.step ?? '—'}</td><td>${row.step === null ? 'Setup' : `${(maps[r].endFrames[row.step] / maps[r].fps).toFixed(2)} s`}</td><td>${tokenValue(row.input)}</td><td>${tokenValue(row.cached)}</td><td>${tokenValue(row.output)}</td><td>${latencySeconds(row.latency)}</td></tr>`).join('')).join('')}</tbody></table></div></section>
      <section aria-labelledby="${id}-totals-title"><h3 id="${id}-totals-title">Episode totals</h3>
      <div class="cost-scroll" role="region" aria-label="Episode totals" tabindex="0"><table class="cost-table"><thead><tr><th scope="col">Metric</th>${names.map(name => `<th scope="col">${name}</th>`).join('')}</tr></thead><tbody>${[
        ['Task outcome', ...data.runs.map(r => r.success ? 'Success' : 'Failure')],
        ['Robot actions', ...data.runs.map(r => r.steps)], ['Model requests', ...data.runs.map(r => r.requests.length)],
        ['Total input tokens (incl. cached)', ...data.runs.map(r => number.format(sum(r, 'input')))],
        ['Total cached input tokens', ...data.runs.map(r => number.format(sum(r, 'cached')))],
        ['Summed model request latency', ...data.runs.map(r => latencySeconds(sum(r, 'latency')))],
        ...(data.runs.every(r => r.elapsed !== undefined) ? [['Total run elapsed', ...data.runs.map(r => `${r.elapsed!.toFixed(1)} s`)]] : []),
        ['Task wall-clock duration', ...data.runs.map(r => `${r.duration.toFixed(2)} s`)],
      ].map(([label, a, b]) => `<tr><th scope="row">${label}</th><td>${a}</td><td>${b}</td></tr>`).join('')}</tbody></table></div>
      <p class="replay-note">Both runs start with the same task and seed. Totals reflect each run’s request count and usage per request.</p>
      </section>
      </div>
      </dialog>
      </div>
    </div>`;
  host.querySelector('[data-instruction]')!.textContent = data.task;
  const videos = [...host.querySelectorAll<HTMLVideoElement>('video')];
  const leader = videos[durations.indexOf(duration)];
  const chapterButtons = [...host.querySelectorAll<HTMLButtonElement>('[data-chapter]')];
  const range = host.querySelector<HTMLInputElement>(`#${id}-time`)!;
  const clockOutput = host.querySelector<HTMLOutputElement>(`#${id}-clock`)!;
  const play = host.querySelector<HTMLButtonElement>(`#${id}-stats-play`)!;
  const information = host.querySelector<HTMLDialogElement>('.replay-information-dialog')!;
  const informationOpen = host.querySelector<HTMLButtonElement>('[data-information-open]')!;
  const error = host.querySelector<HTMLElement>('[data-sync-error]')!;
  const videoStates = [...host.querySelectorAll<HTMLElement>('[data-video-state]')];
  const memoryPainters = [...host.querySelectorAll<HTMLElement>('.replay-memory .memory-flow-method')].map((lane, i) => createReplayMemory(lane, memory[data.runs[i].mode]));
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const pageMotion = document.querySelector<HTMLButtonElement>('#motion-toggle');
  const actionTimes = maps.map(map => map.endFrames.map(frame => frame / map.fps));
  const requestTimes = data.runs.map((run, i) => run.requests.map(row => row.step === null ? 0 : actionTimes[i][row.step]));
  const updateChart = mountReplayLogChart(host.querySelector<HTMLElement>('.replay-log-chart')!, data.runs.map((run, i) => ({
    name: names[i],
    color: i === 0 ? '#646158' : '#346b59',
    duration: durations[i],
    points: cumulativeLog(run.requests, requestTimes[i]),
  })), initialMetric);
  let time = 0;
  let playing = false;
  let playGeneration = 0;

  function render(animate = false, force = false) {
    range.value = String(time);
    clockOutput.value = `${preciseClock(time)} / ${preciseClock(duration)}`;
    play.setAttribute('aria-pressed', String(playing));
    play.setAttribute('aria-label', playing ? '暂停' : time >= duration ? '重新播放' : '播放');
    const chapter = chapterTimes.filter(t => t <= time + .001).length - 1;
    chapterButtons.forEach((button, i) => button.setAttribute('aria-pressed', String(i === chapter)));
    updateChart(durations.map(end => Math.min(time, end)));
    data.runs.forEach((run, i) => {
      const done = requestTimes[i].filter(t => t <= time + .001).length;
      const actions = actionTimes[i].filter(t => t <= time + .001).length - 1;
      const finished = time >= durations[i];
      const row = run.requests[done - 1];
      memoryPainters[i](done, row?.step ?? null, row?.input ?? undefined, finished, animate && !motion.matches && pageMotion?.getAttribute('aria-pressed') !== 'true', force || !animate);
      videoStates[i].textContent = finished ? `Final frame · ${preciseClock(durations[i])}` : `${actions} / ${run.steps} actions completed`;
    });
  }

  function pause() {
    playGeneration++;
    playing = false;
    videos.forEach(video => video.pause());
  }
  function seek(position: number) {
    pause();
    time = Math.max(0, Math.min(position, duration));
    videos.forEach((video, i) => { video.currentTime = Math.min(time, durations[i]); });
    render(false, true);
  }
  function reportFailure(message: string) { error.hidden = false; error.textContent = message; }
  function setControls(enabled: boolean) {
    play.disabled = range.disabled = !enabled;
    chapterButtons.forEach(button => { button.disabled = !enabled; });
  }
  play.addEventListener('click', async () => {
    if (playing) { time = leader.currentTime; seek(time); return; }
    if (time >= duration) seek(0);
    else seek(time);
    error.hidden = true;
    const generation = playGeneration;
    playing = true;
    render();
    try {
      await Promise.all(videos.map((video, i) => time < durations[i] ? video.play() : Promise.resolve()));
    } catch {
      if (generation === playGeneration) { pause(); render(); reportFailure('Playback could not start. Try playing again.'); }
    }
  });
  leader.addEventListener('timeupdate', () => {
    if (!playing) return;
    time = leader.currentTime;
    videos.forEach((video, i) => {
      if (video === leader) return;
      if (time >= durations[i]) {
        if (!video.paused) video.pause();
        if (video.currentTime !== durations[i]) video.currentTime = durations[i];
      } else if (!video.seeking && Math.abs(video.currentTime - time) > .15) video.currentTime = time;
    });
    render(true);
  });
  leader.addEventListener('ended', () => {
    if (!playing) return;
    pause(); time = duration; render(true, true);
  });
  function ready() {
    if (videos.some(video => video.readyState < 1)) return;
    if (videos.some((video, i) => Math.abs(video.duration - durations[i]) >= .05)) {
      reportFailure('The recording lengths do not match the local action frame map.');
      return;
    }
    error.hidden = true;
    setControls(true);
    if (time > 0) seek(time);
  }
  videos.forEach(video => video.addEventListener('loadedmetadata', ready));
  mountReplayVideoRetry(host, videos, () => {
    pause();
    setControls(false);
    error.hidden = true;
    render();
  });
  range.addEventListener('input', () => seek(range.valueAsNumber));
  chapterButtons.forEach(button => button.addEventListener('click', () => seek(Number(button.dataset.chapter))));
  informationOpen.addEventListener('click', () => {
    if (information.open) return;
    information.showModal();
    render(false, true);
  });
  information.querySelector('[data-information-close]')!.addEventListener('click', () => information.close());
  information.addEventListener('click', event => {
    if (event.target !== information) return;
    const bounds = information.getBoundingClientRect();
    if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) information.close();
  });
  motion.addEventListener('change', () => render());
  pageMotion?.addEventListener('click', () => {
    if (pageMotion.getAttribute('aria-pressed') === 'true' && playing) seek(leader.currentTime);
  });
  document.addEventListener('visibilitychange', () => { if (document.hidden && playing) seek(leader.currentTime); });
  render(); ready();
  return {
    stop: () => {
      if (playing) seek(leader.currentTime);
      information.close();
    },
  };
}
