import './libero-replay.css';
import { mountReplayAutoplay, mountReplayVideoRetry, preciseClock, reducedMotion, replayVideoRetryMarkup } from './replay-media';
import { createReplayMemory, memoryLaneMarkup, type ReplayMemory } from './replay-memory';
import { clock, cumulativeLog, logMetrics, replayMethods, type LogMetric } from './replay-log-chart';
import { mountRobotLogChart } from './robot-log-chart';
import replayCasesData from '../assets/replays/cases.json';

type Request = { step: number | null; input: number | null; cached: number | null; output: number | null; latency: number };
type Run = { mode: string; success: boolean; steps: number; duration: number; elapsed?: number; requests: Request[] };
type FrameMap = { fps: number; endFrames: number[]; alignment?: 'action-frames' | 'estimated'; method?: string };
type Episode = { task: string; model?: string; runs: Run[] };
const names = replayMethods.map(method => method.name);
const number = new Intl.NumberFormat('en-US');
const latencySeconds = (v: number) => `${v.toFixed(2)} s`;
const tokenValue = (v: number | null) => v === null ? 'Not reported' : number.format(v);
const sum = (run: Run, key: LogMetric) => run.requests.reduce((total, row) => total + (row[key] ?? 0), 0);
export const replayCases = replayCasesData;
type SimulationId = keyof typeof replayCases;

// Keep the recordings, covers and timing data on the same version as the page bundle.
const version = new URL(import.meta.url).searchParams.get('v');
const query = version ? '?v=' + encodeURIComponent(version) : '';
export function simulationAsset(id: SimulationId, file: string) {
  return `./assets/replays/${id}/${file}${query}`;
}

export async function mountRecordedReplay(host: HTMLElement, id: SimulationId) {
  const { eyebrow, chapters: chapterTimes } = replayCases[id];
  const asset = (file: string) => simulationAsset(id, file);
  const [response, frameResponse, memoryResponse] = await Promise.all(
    ['episode.json', 'frame-map.json', 'memory.json'].map(file => fetch(asset(file)))
  );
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
    <div class="replay-panel">
      <header class="experiment-case-heading">
        <h3 id="${id}-title" data-instruction></h3>
        <button type="button" data-information-open aria-haspopup="dialog" aria-controls="${id}-information">Run details</button>
      </header>
      <div class="experiment-media replay-sim-pair">
        ${data.runs.map((run, i) => `
          <figure style="--run-color:${replayMethods[i].color}">
            <figcaption><strong>${names[i]}</strong><small><span data-step-count>0</span> / ${run.steps} steps</small></figcaption>
            <div class="replay-frame">
              <video muted playsinline preload="metadata" aria-label="${names[i]} simulation recording" poster="${asset(i === 0 ? 'cover.webp' : 'nc-cover.webp')}" src="${asset(run.mode + '.mp4')}"></video>
              <span class="clip-end" hidden>✓<span> Done</span></span>
            </div>
          </figure>`).join('')}
      </div>
      <div class="replay-scrub">
        <button class="button replay-play" id="${id}-stats-play" type="button" aria-label="播放" aria-pressed="false" disabled></button>
        <input id="${id}-time" type="range" min="0" max="${duration}" step="0.05" value="0" aria-label="播放进度" disabled>
        <label for="${id}-time"><output id="${id}-clock">0:00.0 / ${preciseClock(duration)}</output></label>
      </div>
      <p class="replay-note" data-sync-error role="status" hidden></p>
      ${replayVideoRetryMarkup}
      <div class="robot-log"></div>
      <dialog class="replay-information-dialog" id="${id}-information" aria-labelledby="${id}-information-title">
      <header class="replay-information-header"><h3 id="${id}-information-title">Run details</h3><button class="button replay-information-close" type="button" data-information-close aria-label="关闭" autofocus><span aria-hidden="true">×</span></button></header>
      <div class="replay-information-content">
      <div>
        <p class="eyebrow">${eyebrow}</p>
        ${data.model ? `<p class="replay-note">Model · ${data.model}</p>` : ''}
        <p class="replay-note">${estimatedAlignment ? 'Video alignment is estimated from the logged motion counts and recording length. ' : ''}The chart starts at zero. Step 1 includes setup and step 0 requests. The percentage compares cumulative SKIM usage with Full History at the latest step both runs have completed. Episode totals include every step. Request latency is the sum of model request times. The recordings omit model waiting time.</p>
        ${hasMissingUsage ? `<p class="replay-note">Token usage reported: ${data.runs.map((run, i) => `${names[i]} ${usageCoverage[i]}/${run.requests.length}`).join(' · ')}. Request latency includes all requests.</p>` : ''}
      </div>
      <div>
      <section class="memory-flow replay-memory" aria-labelledby="${id}-memory-title">
        <header class="memory-flow-header"><h3 id="${id}-memory-title">Memory over time</h3><span class="replay-tag">Synced to playback</span></header>
        <p class="replay-note">Up to 12 sampled image groups per run, labeled by the step where they first appear in the request log. A card stays visible when the current request includes an image from that group. Omitted cards dissolve, and the final request’s retained groups form a stack. Thumbnails use corresponding video stills.</p>
        <ul class="replay-memory-key"><li>◇ Not yet observed</li><li>▣ Included</li><li>▧ Not included</li></ul>
        <div class="memory-flow-methods">${data.runs.map((run, i) => memoryLaneMarkup(memory[run.mode], names[i], `${id}-${i}`, step => asset(`${run.mode}-obs-${step}.jpg`))).join('')}</div>
        <p class="replay-note">The token badge shows the current request. The main chart shows cumulative usage.</p>
      </section>
      <div class="replay-head replay-history"><div><p class="eyebrow">Task History</p><h3>Jump to a recorded moment</h3></div><span class="replay-tag">Full History thumbnails · shared video clock</span></div>
      <div class="replay-frames">${chapterTimes.map((t, i) => `<button type="button" data-chapter="${t}" aria-pressed="${i === 0}" disabled><img width="256" height="256" src="${asset('frame-' + t + '.jpg')}" alt="" loading="lazy"><span>${t === 0 ? 'Initial scene' : i === chapterTimes.length - 1 ? 'Final scene' : `Checkpoint ${String(i).padStart(2, '0')}`} <b>${clock(t)}</b></span></button>`).join('')}</div>
      </div>
      <section aria-labelledby="${id}-request-log"><h3 id="${id}-request-log">Request data (${requestCount} rows)</h3><div class="cost-scroll" role="region" aria-label="Request data" tabindex="0">
      <table class="cost-table"><thead><tr>${['Run', 'Request', 'Latest step', estimatedAlignment ? 'Estimated video time' : 'Video time', 'Input tokens', 'Cached input', 'Output tokens', logMetrics.latency].map(x => `<th scope="col">${x}</th>`).join('')}</tr></thead><tbody>${data.runs.map((run, r) => run.requests.map((row, i) => `<tr><th scope="row">${names[r]}</th><td>${i + 1}</td><td>${row.step ?? '—'}</td><td>${row.step === null ? 'Setup' : `${(maps[r].endFrames[row.step] / maps[r].fps).toFixed(2)} s`}</td><td>${tokenValue(row.input)}</td><td>${tokenValue(row.cached)}</td><td>${tokenValue(row.output)}</td><td>${latencySeconds(row.latency)}</td></tr>`).join('')).join('')}</tbody></table></div></section>
      <section aria-labelledby="${id}-totals-title"><h3 id="${id}-totals-title">Episode totals</h3>
      <div class="cost-scroll" role="region" aria-label="Episode totals" tabindex="0"><table class="cost-table"><thead><tr><th scope="col">Metric</th>${names.map(name => `<th scope="col">${name}</th>`).join('')}</tr></thead><tbody>${[
        ['Task outcome', ...data.runs.map(r => r.success ? 'Success' : 'Failure')],
        ['Steps completed', ...data.runs.map(r => r.steps)], ['Model requests', ...data.runs.map(r => r.requests.length)],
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
    </div>`;
  host.querySelector('[data-instruction]')!.textContent = data.task.endsWith('.') ? data.task : data.task + '.';
  const videos = [...host.querySelectorAll<HTMLVideoElement>('video')];
  const leader = videos[durations.indexOf(duration)];
  const chapterButtons = [...host.querySelectorAll<HTMLButtonElement>('[data-chapter]')];
  const range = host.querySelector<HTMLInputElement>(`#${id}-time`)!;
  const clockOutput = host.querySelector<HTMLOutputElement>(`#${id}-clock`)!;
  const play = host.querySelector<HTMLButtonElement>(`#${id}-stats-play`)!;
  const information = host.querySelector<HTMLDialogElement>('.replay-information-dialog')!;
  const informationOpen = host.querySelector<HTMLButtonElement>('[data-information-open]')!;
  const error = host.querySelector<HTMLElement>('[data-sync-error]')!;
  const memoryPainters = [...host.querySelectorAll<HTMLElement>('.replay-memory .memory-flow-method')].map((lane, i) => createReplayMemory(lane, memory[data.runs[i].mode]));
  const stepTimes = maps.map(map => map.endFrames.map(frame => frame / map.fps));
  const requestTimes = data.runs.map((run, i) => run.requests.map(row => row.step === null ? 0 : stepTimes[i][row.step]));
  const counts = [...host.querySelectorAll<HTMLElement>('[data-step-count]')];
  const badges = [...host.querySelectorAll<HTMLElement>('.clip-end')];
  const updateChart = mountRobotLogChart(host.querySelector<HTMLElement>('.robot-log')!, data.runs.map((run, i) => ({
    color: replayMethods[i].color,
    cuts: stepTimes[i].slice(1),
    points: cumulativeLog(run.requests, requestTimes[i]),
  })), 'Steps', 'simulation');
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
    const progress = stepTimes.map(times => times.filter(end => end <= time + .001).length - 1);
    updateChart(progress);
    data.runs.forEach((run, i) => {
      const done = requestTimes[i].filter(t => t <= time + .001).length;
      const finished = time >= durations[i];
      counts[i].textContent = String(progress[i]);
      badges[i].hidden = !finished || !run.success;
      const row = run.requests[done - 1];
      memoryPainters[i](done, row?.step ?? null, row?.input ?? undefined, finished, animate && !reducedMotion.matches, force || !animate);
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
  async function togglePlayback() {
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
  }
  play.addEventListener('click', () => { void togglePlayback(); });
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
      reportFailure('The recording lengths do not match the local step timings.');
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
  reducedMotion.addEventListener('change', () => {
    if (reducedMotion.matches && playing) seek(leader.currentTime);
    else render();
  });
  document.addEventListener('visibilitychange', () => { if (document.hidden && playing) seek(leader.currentTime); });
  render(); ready();
  mountReplayAutoplay(host, videos, play, togglePlayback);
  return {
    stop: () => {
      if (playing) seek(leader.currentTime);
      information.close();
    },
  };
}
