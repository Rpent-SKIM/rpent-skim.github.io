import './method-film.css';

// The extract starts on the source keyframe at 43.900 s, before the title draws.
const fps = 60;
const last = 4136 - 1;
const frameAt = (sourceTime: number) => Math.round((sourceTime - 43.9) * fps);
const clock = (seconds: number) => Math.floor(seconds / 60) + ':' + String(Math.floor(seconds % 60)).padStart(2, '0');
const chapters = [
  { at: 43.9, label: 'History' },
  { at: 61.2, label: 'Score' },
  { at: 74.0, label: 'Select' },
  { at: 84.8, label: 'Render' },
  { at: 96.7, label: 'Retention' },
  { at: 104.4, label: 'Feedback' },
];

const icon = (d: string) => `<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path d="${d}"/></svg>`;
const playIcon = icon('M6 4L19 12 6 20Z');
const pauseIcon = icon('M8 5V19M16 5V19');
const replayIcon = icon('M4 10a8 8 0 1 1 2 8M4 4v6h6');
const expandIcon = icon('M3 9V4h6m6 0h6v5m0 6v5h-6M9 20H3v-5');
const closeIcon = icon('M9 4v5H3m12-5v5h6m0 6h-6v5M9 20v-5H3');
const control = (action: string, label: string, content: string) =>
  `<button type="button" data-mf-${action} aria-label="${label}" title="${label}">${content}</button>`;

export const methodFilmMarkup = `
  <div class="method-film" data-method-film>
    <div class="mf-player" role="region" aria-label="SKIM Method animation">
      <div class="mf-chapters" role="group" aria-label="Play from a chapter">
        ${chapters.map(({ at, label }, i) => `<button type="button" data-film-chapter="${i}" title="${label} · ${clock(frameAt(at) / fps)}"><span>0${i+1}</span>${label}</button>`).join('')}
      </div>
      <div class="mf-stage">
        <div class="mf-window" tabindex="0" role="button" aria-label="Play animation">
          <video data-film-video playsinline muted preload="none" width="1920" height="1080"
            poster="./assets/method-robot/method-poster.jpg" src="./assets/method-robot/method-animation.mp4"></video>
          <span class="mf-start">${playIcon} Play walkthrough · 1:09</span>
        </div>
        <div class="mf-error" role="alert" hidden>Video unavailable. <button type="button" data-mf-retry>Retry</button></div>
      </div>
      <div class="mf-tools">
        <div class="mf-buttons">
          ${control('toggle', 'Play', playIcon)}
          ${control('prev', 'Previous frame (,)', icon('M5 5v14M19 5L9 12l10 7Z'))}
          ${control('next', 'Next frame (.)', icon('M19 5v14M5 5l10 7L5 19Z'))}
          <span class="mf-time">1:09</span>
          <select aria-label="Playback speed" title="Playback speed" data-mf-speed>
            ${[.5, .75, 1, 1.25, 1.5, 2].map(rate => `<option value="${rate}" ${rate === 1 ? 'selected' : ''}>${rate}×</option>`).join('')}
          </select>
          ${control('zoom', 'Zoom in 2× and drag to pan', icon('M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0ZM15 15l6 6M7 10h6M10 7v6'))}
          ${control('full', 'Full screen', expandIcon)}
        </div>
      </div>
    </div>
  </div>`;

export function mountMethodFilm(root: HTMLElement) {
  const host = root.querySelector<HTMLElement>('[data-method-film]')!;
  const get = <T extends HTMLElement = HTMLElement>(s: string) => host.querySelector<T>(s)!;
  const player = get('.mf-player');
  const screen = get('.mf-window');
  const video = get<HTMLVideoElement>('video');
  const play = get('[data-mf-toggle]');
  const zoom = get('[data-mf-zoom]');
  const full = get('[data-mf-full]');
  const tabs = [...host.querySelectorAll<HTMLButtonElement>('[data-film-chapter]')];
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const saveData = (navigator as Navigator & {connection?: {saveData: boolean}}).connection?.saveData;
  let chapter = -1, raf = 0, pending: number | null = null;
  let visible = false, resume = !motion.matches && !saveData;
  let enlarged = false, x = 0, y = 0;
  const clamp = (n: number, min: number, max: number) => Math.max(min, Math.min(n, max));
  const frame = () => pending ?? clamp(Math.floor(video.currentTime * fps + .001), 0, last);
  const label = (el: HTMLElement, value: string) => {
    el.title = value;
    el.setAttribute('aria-label', value);
  };
  function pan(left: number, top: number) {
    x = clamp(left, -50, 50);
    y = clamp(top, -50, 50);
    video.style.transform = enlarged ? `translate(${x}%, ${y}%) scale(2)` : '';
  }
  function sync() {
    const f = frame();
    const next = chapters.reduce((n, c, i) => f >= frameAt(c.at) ? i : n, 0);
    if (chapter !== next) {
      chapter = next;
      tabs.forEach((tab, i) => i === chapter ? tab.setAttribute('aria-current', 'step') : tab.removeAttribute('aria-current'));
    }
  }
  function playback() {
    const action = video.ended ? 'Replay' : video.paused ? 'Play' : 'Pause';
    label(play, action);
    screen.setAttribute('aria-label', action + ' animation');
    play.innerHTML = video.ended ? replayIcon : video.paused ? playIcon : pauseIcon;
    cancelAnimationFrame(raf);
    const tick = () => { sync(); if (!video.paused) raf = requestAnimationFrame(tick); };
    tick();
  }
  function seek(n: number) {
    screen.classList.add('mf-started');
    pending = clamp(Math.round(n), 0, last);
    if (video.readyState >= 1) {
      video.currentTime = pending / fps;
      pending = null;
    } else if (video.preload === 'none') {
      video.preload = 'auto';
      video.load();
    }
    sync();
  }
  async function start() {
    if (video.ended) seek(0);
    resume = false;
    try { await video.play(); } catch { playback(); }
  }
  function pause() {
    resume = false;
    video.pause();
  }
  function toggle() { if (video.paused) void start(); else pause(); }
  function step(delta: number) {
    pause();
    seek(frame() + delta);
  }
  video.addEventListener('loadedmetadata', () => {
    if (pending !== null) seek(pending);
    get('.mf-error').hidden = true;
  });
  video.addEventListener('playing', () => screen.classList.add('mf-started'));
  video.addEventListener('error', () => { get('.mf-error').hidden = false; });
  get('[data-mf-retry]').onclick = () => { video.load(); void start(); };
  for (const event of ['play', 'pause', 'ended']) video.addEventListener(event, playback);
  video.addEventListener('seeked', sync);
  play.onclick = toggle;
  get('[data-mf-prev]').onclick = () => step(-1);
  get('[data-mf-next]').onclick = () => step(1);
  const speed = get<HTMLSelectElement>('[data-mf-speed]');
  speed.onchange = () => { video.defaultPlaybackRate = video.playbackRate = Number(speed.value); };
  tabs.forEach((tab, i) => tab.onclick = () => { seek(frameAt(chapters[i].at)); void start(); });
  zoom.onclick = () => {
    enlarged = !enlarged;
    screen.classList.toggle('mf-zoom', enlarged);
    zoom.setAttribute('aria-pressed', String(enlarged));
    label(zoom, enlarged ? 'Restore full view' : 'Zoom in 2× and drag to pan');
  };
  let drag: { id: number, left: number, top: number, x: number, y: number } | null = null;
  let moved = false;
  screen.onpointerdown = e => {
    moved = false;
    if (!enlarged || !e.isPrimary) return;
    drag = { id: e.pointerId, left: e.clientX, top: e.clientY, x, y };
    screen.setPointerCapture(e.pointerId);
  };
  screen.onpointermove = e => {
    if (!drag || drag.id !== e.pointerId) return;
    const dx = e.clientX - drag.left, dy = e.clientY - drag.top;
    if (Math.abs(dx) + Math.abs(dy) > 4) moved = true;
    if (moved) pan(drag.x + dx * 100 / screen.clientWidth, drag.y + dy * 100 / screen.clientHeight);
  };
  screen.onlostpointercapture = () => { drag = null; };
  screen.onclick = () => { if (!moved) toggle(); };
  player.onkeydown = e => {
    if (e.altKey || e.ctrlKey || e.metaKey || e.target === speed) return;
    if (e.key === ',' || e.key === '.') step(e.key === ',' ? -1 : 1);
    else if (e.target === screen && [' ', 'Enter'].includes(e.key)) toggle();
    else if (e.target === screen && e.key.startsWith('Arrow')) {
      if (enlarged) pan(x + (e.key === 'ArrowLeft' ? 10 : e.key === 'ArrowRight' ? -10 : 0),
        y + (e.key === 'ArrowUp' ? 10 : e.key === 'ArrowDown' ? -10 : 0));
      else if (['ArrowLeft', 'ArrowRight'].includes(e.key)) seek(frame() + (e.key === 'ArrowLeft' ? -5 : 5) * fps);
      else return;
    } else return;
    e.preventDefault();
  };
  const fullscreen = () => {
    const active = document.fullscreenElement === player || player.classList.contains('mf-expanded');
    label(full, active ? 'Exit full screen' : 'Full screen');
    full.innerHTML = active ? closeIcon : expandIcon;
  };
  document.addEventListener('fullscreenchange', fullscreen);
  full.onclick = async () => {
    if (document.fullscreenElement === player) await document.exitFullscreen();
    else if (player.classList.contains('mf-expanded')) player.classList.remove('mf-expanded');
    else {
      try { await player.requestFullscreen(); }
      catch { player.classList.add('mf-expanded'); }
    }
    fullscreen();
  };
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && player.classList.contains('mf-expanded')) full.click();
  });

  function visibility() {
    if (document.hidden || !visible) {
      if (!video.paused) { resume = true; video.pause(); }
    } else if (resume) void start();
  }
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
      visible = entry.intersectionRatio >= .5 || entry.intersectionRect.height >= innerHeight * .65;
      visibility();
    }, {threshold: [0, .25, .5, .75, 1]}).observe(screen);
    document.addEventListener('visibilitychange', visibility);
  }
  playback();
}
