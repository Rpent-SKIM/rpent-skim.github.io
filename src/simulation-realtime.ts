import './simulation-realtime.css';
import { mountReplayAutoplay, preciseClock, reducedMotion } from './replay-media';
import { formatReplaySummary } from './replay-log-chart';
import casesData from '../assets/realtime/cases.json';

// Both recordings use a single linear clock. The shorter run holds its final frame.
const replaySeconds = 10;
type Pair = [fullHistory: number, skimZero: number];
export type RealtimeCase = { id: string; benchmark: string; paradigm: string; label: string; instruction: string; speed: number; requests: Pair; tokens: Pair; time: Pair };
type Request = [returnedAt: number, inputTokens: number, latency: number];
type Side = { time: number; requests: number; tokens: number; reqs: Request[]; acts: [number, number][] };
type Timeline = { full: Side; nc: Side };

export const realtimeCases = casesData as RealtimeCase[];
const runs = [{ key: 'full', name: 'Full History', color: 'var(--full)' }, { key: 'nc', name: 'SKIM-Zero', color: 'var(--skim)' }] as const;

const version = new URL(import.meta.url).searchParams.get('v');
const asset = (id: string, file: string) => `./assets/realtime/${id}/${file}${version ? '?v=' + encodeURIComponent(version) : ''}`;
const tokens = (n: number) => n === 0 ? '0' : n >= 1e6 ? `${(n / 1e6).toFixed(2)}M` : `${Math.round(n / 1e3)}k`;
const clock = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

export const realtimePanelMarkup = `
    <div class="realtime-stage">
      <div class="real-replay-videos experiment-media realtime-pair">
        ${runs.map(run => `
          <figure class="replay-frame" style="--run-color:${run.color}">
            <div class="robot-flags">
              <strong>${run.name}</strong>
              <span class="realtime-state" data-state></span>
              <span class="recording-speed" data-speed></span>
              <span class="clip-end" hidden>✓ Done</span>
            </div>
            <div class="realtime-screen">
              <canvas width="32" height="18" aria-hidden="true"></canvas>
              <video muted playsinline preload="metadata" aria-label="${run.name} simulation recording"></video>
            </div>
            <figcaption>
              <small>Requests</small><b data-request-now>0</b>
              <span class="robot-progress" aria-hidden="true" data-progress-bar></span>
              <small>Time</small><output data-clock>0:00</output>
            </figcaption>
          </figure>`).join('')}
      </div>
      <div class="replay-scrub">
        <button class="button replay-play" type="button" aria-label="Play" aria-pressed="false" disabled></button>
        <input id="simulation-time" type="range" min="0" max="${replaySeconds}" step="0.05" value="0" aria-label="Playback progress" disabled>
        <label for="simulation-time"><output data-progress>0:00.0 / 0:00.0</output></label>
      </div>
      <div class="realtime-meter">
        <div class="realtime-heading">
          <strong>Input tokens</strong>
          <span data-final hidden></span>
        </div>
        ${runs.map(run => `
          <div class="realtime-bar" style="--run-color:${run.color}">
            <span>${run.name}</span>
            <div class="realtime-track"><i data-bar></i></div>
            <output data-value>0</output>
          </div>`).join('')}
      </div>
    </div>`;

export function mountRealtime(host: HTMLElement) {
  const videos = [...host.querySelectorAll<HTMLVideoElement>('.realtime-pair video')];
  const figures = [...host.querySelectorAll<HTMLElement>('.realtime-pair figure')];
  // Sample the existing video at timeupdate cadence. The poster fills the edges before playback.
  const backdrops = figures.map((figure, i) => {
    const canvas = figure.querySelector('canvas')!;
    const context = canvas.getContext('2d');
    const video = videos[i];
    video.addEventListener('timeupdate', () => {
      if (!reducedMotion.matches && video.readyState >= HTMLMediaElement.HAVE_CURRENT_DATA) {
        context?.drawImage(video, 0, 0, canvas.width, canvas.height);
      }
    });
    return (poster: string) => {
      context?.clearRect(0, 0, canvas.width, canvas.height);
      canvas.style.backgroundImage = `url("${poster}")`;
    };
  });
  const play = host.querySelector<HTMLButtonElement>('.replay-play')!;
  const range = host.querySelector<HTMLInputElement>('.replay-scrub input')!;
  const progress = host.querySelector<HTMLOutputElement>('[data-progress]')!;
  const speeds = [...host.querySelectorAll<HTMLElement>('[data-speed]')];
  const states = [...host.querySelectorAll<HTMLElement>('[data-state]')];
  const bars = host.querySelectorAll<HTMLElement>('[data-bar]');
  const values = host.querySelectorAll<HTMLOutputElement>('[data-value]');
  const finalDelta = host.querySelector<HTMLElement>('[data-final]')!;
  const timelines = new Map<string, Promise<Timeline>>();
  let current: RealtimeCase | undefined;
  let data: Timeline | undefined;
  let time = 0;
  let playing = false;
  let frame = 0;
  let generation = 0;

  const load = (id: string) => {
    if (!timelines.has(id)) {
      timelines.set(id, fetch(asset(id, 'timeline.json')).then(r => {
        if (!r.ok) throw new Error('Could not load the episode timing.');
        return r.json();
      }));
    }
    return timelines.get(id)!;
  };

  function renderTokens(counts: Pair, total: number) {
    counts.forEach((count, i) => {
      bars[i].style.width = `${Math.min(100, count / total * 100)}%`;
      values[i].value = tokens(count);
    });
  }

  function render() {
    range.value = String(time);
    progress.value = `${preciseClock(time)} / ${preciseClock(replaySeconds)}`;
    play.setAttribute('aria-pressed', String(playing));
    play.setAttribute('aria-label', playing ? 'Pause' : time >= replaySeconds ? 'Replay' : 'Play');
    if (!data) return;
    const finish = Math.max(data.full.time, data.nc.time);
    const wall = time / replaySeconds * finish;
    finalDelta.hidden = time < replaySeconds;
    const sides = runs.map(run => data![run.key]);
    const now = sides.map(side => {
      // Once a run is done, show its logged totals (the last request can return a moment after the task ends).
      if (wall >= side.time) return { tokens: side.tokens, time: side.time, requests: side.requests };
      const returned = side.reqs.filter(r => r[0] <= wall);
      return { tokens: returned.reduce((sum, r) => sum + r[1], 0), time: wall, requests: returned.length };
    });
    const acting = sides.map(side => wall < side.time && side.acts.some(([a, b]) => wall >= a && wall <= b));
    sides.forEach((side, i) => {
      const done = wall >= side.time;
      // Top right: what this robot is doing now (thinking = waiting on a model request, acting = executing),
      // the shared fast-forward, and a Done pill at the end.
      states[i].textContent = acting[i] ? 'Acting' : 'Thinking';
      states[i].classList.toggle('is-acting', acting[i]);
      states[i].hidden = done;
      speeds[i].hidden = done;
      figures[i].querySelector<HTMLElement>('.clip-end')!.hidden = !done;
      figures[i].querySelector('[data-clock]')!.textContent = clock(now[i].time);
      const inProgress = done ? side.requests : Math.min(side.requests, now[i].requests + 1);
      figures[i].querySelector('[data-request-now]')!.textContent = `${inProgress} / ${side.requests}`;
      const cells = figures[i].querySelectorAll('[data-progress-bar] i');
      cells.forEach((cell, c) => cell.classList.toggle('filled', (c + 1) / cells.length <= now[i].requests / side.requests + 1e-9));
      figures[i].classList.toggle('is-done', done);
    });
    renderTokens([now[0].tokens, now[1].tokens], data.full.tokens);
  }

  function tick() {
    if (!playing) return;
    time = videos[0].currentTime;
    // Correct buffering drift without changing either recording's speed.
    const other = videos[1];
    if (!other.seeking && Math.abs(time - other.currentTime) > .08) other.currentTime = time;
    render();
    frame = requestAnimationFrame(tick);
  }
  function pause() {
    generation++;
    playing = false;
    cancelAnimationFrame(frame);
    videos.forEach(video => video.pause());
  }
  function seek(position: number) {
    pause();
    time = Math.max(0, Math.min(position, replaySeconds));
    videos.forEach(video => { if (video.readyState) video.currentTime = time; });
    render();
  }
  async function toggle() {
    if (playing) { seek(videos[0].currentTime); return; }
    if (!data) return;
    seek(time >= replaySeconds ? 0 : time);
    const mine = generation;
    playing = true;
    render();
    try {
      await Promise.all(videos.map(video => video.play()));
      if (mine === generation) frame = requestAnimationFrame(tick);
    } catch {
      if (mine === generation) { pause(); render(); }
    }
  }

  async function select(next: RealtimeCase, autoplay: boolean) {
    pause();
    current = next;
    finalDelta.hidden = true;
    finalDelta.textContent = formatReplaySummary(...next.tokens, ...next.time);
    renderTokens([0, 0], next.tokens[0]);
    play.disabled = range.disabled = true;
    data = undefined;
    time = 0;
    render();
    videos.forEach((video, i) => {
      video.poster = asset(next.id, i ? 'nc-cover.webp' : 'cover.webp');
      backdrops[i](video.poster);
      video.src = asset(next.id, runs[i].key + '-uniform.mp4');
    });
    const timeline = await load(next.id);
    if (current !== next) return;
    data = timeline;
    const speed = Math.max(timeline.full.time, timeline.nc.time) / replaySeconds;
    runs.forEach((run, i) => {
      speeds[i].textContent = `${speed.toFixed(1)}×`;
      const cells = Math.min(timeline[run.key].requests, 40);
      figures[i].querySelector('[data-progress-bar]')!.innerHTML = '<i></i>'.repeat(cells);
    });
    render();
    await Promise.all(videos.map(video => video.readyState ? null : new Promise(done => video.addEventListener('loadedmetadata', done, { once: true }))));
    if (current !== next) return;
    play.disabled = range.disabled = false;
    render();
    if (autoplay && !reducedMotion.matches) void toggle();
  }

  play.addEventListener('click', () => { void toggle(); });
  range.addEventListener('input', () => seek(range.valueAsNumber));
  videos[0].addEventListener('ended', () => { if (playing && videos[0].ended) seek(replaySeconds); });
  document.addEventListener('visibilitychange', () => { if (document.hidden && playing) seek(videos[0].currentTime); });

  mountReplayAutoplay(host, videos, play, toggle);
  return {
    select: (next: RealtimeCase, autoplay: boolean) => { if (next !== current) void select(next, autoplay); },
    stop: () => { if (playing) seek(videos[0].currentTime); },
  };
}
