import './simulation-realtime.css';
import { mountReplayAutoplay, preciseClock, reducedMotion } from './replay-media';
import casesData from '../assets/realtime/cases.json';

// Same-seed episode pairs from LIBERO-PRO and RoboCasa365 in which both runs succeed. Both recordings play real
// time at the same speed, so the two clocks always agree and SKIM-Zero finishes first. The bars below grow with
// playback: cumulative input tokens and elapsed time, each tagged with the model request it has reached (n / total).
type Pair = [fullHistory: number, skimZero: number];
export type RealtimeCase = { id: string; benchmark: string; paradigm: string; label: string; instruction: string; speed: number; requests: Pair; tokens: Pair; time: Pair };
type Request = [returnedAt: number, inputTokens: number, latency: number];
type Side = { time: number; requests: number; tokens: number; reqs: Request[]; acts: [number, number][] };
type Timeline = { speed: number; duration: number; full: Side; nc: Side };

export const realtimeCases = casesData as RealtimeCase[];
const runs = [{ key: 'full', name: 'Full History', color: 'var(--full)' }, { key: 'nc', name: 'SKIM-Zero', color: 'var(--skim)' }] as const;

const version = new URL(import.meta.url).searchParams.get('v');
const asset = (id: string, file: string) => `./assets/realtime/${id}/${file}${version ? '?v=' + encodeURIComponent(version) : ''}`;
export const cut = ([full, skim]: Pair) => (1 - skim / full) * 100;
export const percent = (value: number) => `−${value.toFixed(1)}%`;
const tokens = (n: number) => n >= 1e6 ? `${(n / 1e6).toFixed(2)}M` : `${Math.round(n / 1e3)}k`;
const clock = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

const meters = [
  { key: 'tokens', label: 'Input tokens', total: (c: RealtimeCase) => c.tokens },
  { key: 'time', label: 'Wall-clock time', total: (c: RealtimeCase) => c.time },
] as const;

export const realtimePanelMarkup = `
    <div class="realtime-stage">
      <header class="experiment-case-heading"><h3 data-instruction></h3><span class="replay-tag" data-speed></span></header>
      <div class="experiment-media replay-sim-pair realtime-pair">
        ${runs.map(run => `
          <figure style="--run-color:${run.color}">
            <figcaption><strong>${run.name}</strong><small data-state>Thinking</small></figcaption>
            <div class="replay-frame">
              <video muted playsinline preload="metadata" aria-label="${run.name} simulation recording"></video>
              <span class="realtime-clock" data-clock>0:00</span>
            </div>
          </figure>`).join('')}
      </div>
      <div class="replay-scrub">
        <button class="button replay-play" type="button" aria-label="播放" aria-pressed="false" disabled></button>
        <input type="range" min="0" max="1" step="0.05" value="0" aria-label="播放进度" disabled>
        <output data-progress>0:00.0</output>
      </div>
      <div class="realtime-meters">
        ${meters.map(meter => `
          <div class="realtime-meter" data-meter="${meter.key}">
            <p><span>${meter.label}</span><b data-cut></b></p>
            ${runs.map(run => `
              <div class="realtime-bar" style="--run-color:${run.color}">
                <span>${run.name}</span>
                <div class="realtime-track"><i data-bar></i></div>
                <output data-value>0</output>
                <small data-request></small>
              </div>`).join('')}
          </div>`).join('')}
      </div>
      <p class="replay-note realtime-note">Same task and seed; both runs succeed. Both recordings play in real time at the same speed, so the clocks always match. Each bar grows with playback; its full width is the Full History total. The tag beside each value names the model request it has reached: tokens are counted once a request returns, and time belongs to the request in progress.</p>
    </div>`;

export function mountRealtime(host: HTMLElement) {
  const videos = [...host.querySelectorAll<HTMLVideoElement>('.realtime-pair video')];
  const figures = [...host.querySelectorAll<HTMLElement>('.realtime-pair figure')];
  const play = host.querySelector<HTMLButtonElement>('.replay-play')!;
  const range = host.querySelector<HTMLInputElement>('.replay-scrub input')!;
  const progress = host.querySelector<HTMLOutputElement>('[data-progress]')!;
  const instruction = host.querySelector<HTMLElement>('[data-instruction]')!;
  const speed = host.querySelector<HTMLElement>('[data-speed]')!;
  const meterRows = meters.map(meter => host.querySelector<HTMLElement>(`[data-meter="${meter.key}"]`)!);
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

  function render() {
    range.value = String(time);
    progress.value = `${preciseClock(time)} / ${preciseClock(data?.duration ?? 0)}`;
    play.setAttribute('aria-pressed', String(playing));
    play.setAttribute('aria-label', playing ? '暂停' : data && time >= data.duration - .05 ? '重新播放' : '播放');
    if (!data) return;
    const wall = time * data.speed + .001;
    const sides = runs.map(run => data![run.key]);
    const now = sides.map(side => {
      const returned = side.reqs.filter(r => r[0] <= wall);
      return { tokens: returned.reduce((sum, r) => sum + r[1], 0), time: Math.min(wall, side.time), requests: returned.length };
    });
    sides.forEach((side, i) => {
      const done = wall >= side.time;
      const acting = side.acts.some(([a, b]) => wall >= a && wall <= b);
      figures[i].querySelector('[data-state]')!.textContent = done ? 'Done' : acting ? 'Acting' : 'Thinking';
      figures[i].querySelector('[data-clock]')!.textContent = clock(now[i].time);
      figures[i].classList.toggle('is-done', done);
    });
    meters.forEach((meter, m) => {
      const full = sides[0][meter.key];
      const bars = meterRows[m].querySelectorAll<HTMLElement>('[data-bar]');
      const values = meterRows[m].querySelectorAll<HTMLOutputElement>('[data-value]');
      const requests = meterRows[m].querySelectorAll<HTMLElement>('[data-request]');
      now.forEach((value, i) => {
        bars[i].style.width = `${Math.min(100, value[meter.key] / full * 100)}%`;
        values[i].value = meter.key === 'tokens' ? tokens(value.tokens) : clock(value.time);
        // Tokens count requests that have returned; time is spent on the request in progress (or the last one when done).
        const at = meter.key === 'tokens' || value.requests === sides[i].requests ? value.requests : value.requests + 1;
        requests[i].innerHTML = at ? `<span>Request </span>${at}/${sides[i].requests}` : '';
      });
    });
  }

  function tick() {
    if (!playing) return;
    time = videos[0].currentTime;
    const other = videos[1];
    if (!other.seeking && Math.abs(other.currentTime - time) > .12) other.currentTime = time;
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
    time = Math.max(0, Math.min(position, data?.duration ?? 0));
    videos.forEach(video => { if (video.readyState) video.currentTime = time; });
    render();
  }
  async function toggle() {
    if (playing) { seek(videos[0].currentTime); return; }
    if (!data) return;
    seek(time >= data.duration - .05 ? 0 : time);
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
    instruction.textContent = next.instruction.endsWith('.') ? next.instruction : next.instruction + '.';
    speed.textContent = `Real time ×${next.speed}`;
    meters.forEach((meter, m) => { meterRows[m].querySelector('[data-cut]')!.textContent = percent(cut(meter.total(next))); });
    play.disabled = range.disabled = true;
    data = undefined;
    time = 0;
    render();
    videos.forEach((video, i) => {
      video.poster = asset(next.id, i ? 'nc-cover.webp' : 'cover.webp');
      video.src = asset(next.id, runs[i].key + '.mp4');
    });
    const timeline = await load(next.id);
    if (current !== next) return;
    data = timeline;
    range.max = String(timeline.duration);
    render();
    await Promise.all(videos.map(video => video.readyState ? null : new Promise(done => video.addEventListener('loadedmetadata', done, { once: true }))));
    if (current !== next) return;
    play.disabled = range.disabled = false;
    render();
    if (autoplay && !reducedMotion.matches) void toggle();
  }

  play.addEventListener('click', () => { void toggle(); });
  range.addEventListener('input', () => seek(range.valueAsNumber));
  videos[0].addEventListener('ended', () => { if (playing) { pause(); time = data?.duration ?? time; render(); } });
  document.addEventListener('visibilitychange', () => { if (document.hidden && playing) seek(videos[0].currentTime); });

  mountReplayAutoplay(host, videos, play, toggle);
  return {
    select: (next: RealtimeCase, autoplay: boolean) => { if (next !== current) void select(next, autoplay); },
    stop: () => { if (playing) seek(videos[0].currentTime); },
  };
}
