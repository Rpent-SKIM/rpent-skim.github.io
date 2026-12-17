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

export const methodFilmMarkup = `
  <div class="method-film" data-method-film>
    <div class="mf-chapters" role="group" aria-label="Animation chapters">
      ${chapters.map(({ at, label }, i) => `<button type="button" data-film-chapter="${i}" title="${label} · ${clock(frameAt(at) / fps)}"><span>0${i+1}</span>${label}</button>`).join('')}
    </div>
    <div class="mf-player" role="region" aria-label="SKIM Method animation">
      <div class="mf-stage">
        <div class="mf-window">
          <video data-film-video playsinline muted preload="none" width="1920" height="1080"
            poster="./assets/method-robot/method-poster.jpg" src="./assets/method-robot/method-animation.mp4"></video>
        </div>
        <div class="mf-error" role="alert" hidden>Video unavailable.</div>
      </div>
    </div>
  </div>`;

export function mountMethodFilm(root: HTMLElement) {
  const host = root.querySelector<HTMLElement>('[data-method-film]')!;
  const get = <T extends HTMLElement = HTMLElement>(s: string) => host.querySelector<T>(s)!;
  const screen = get('.mf-window');
  const video = get<HTMLVideoElement>('video');
  const tabs = [...host.querySelectorAll<HTMLButtonElement>('[data-film-chapter]')];
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const saveData = (navigator as Navigator & {connection?: {saveData: boolean}}).connection?.saveData;
  let chapter = -1, raf = 0, pending: number | null = null;
  let visible = false, resume = !motion.matches && !saveData;
  const clamp = (n: number, min: number, max: number) => Math.max(min, Math.min(n, max));
  const frame = () => pending ?? clamp(Math.floor(video.currentTime * fps + .001), 0, last);
  function sync() {
    const f = frame();
    const next = chapters.reduce((n, c, i) => f >= frameAt(c.at) ? i : n, 0);
    if (chapter !== next) {
      chapter = next;
      tabs.forEach((tab, i) => i === chapter ? tab.setAttribute('aria-current', 'step') : tab.removeAttribute('aria-current'));
    }
  }
  function trackPlayback() {
    cancelAnimationFrame(raf);
    const tick = () => { sync(); if (!video.paused) raf = requestAnimationFrame(tick); };
    tick();
  }
  function seek(n: number) {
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
    try { await video.play(); } catch { trackPlayback(); }
  }
  video.addEventListener('loadedmetadata', () => {
    if (pending !== null) seek(pending);
    get('.mf-error').hidden = true;
  });
  video.addEventListener('error', () => { get('.mf-error').hidden = false; });
  for (const event of ['play', 'pause', 'ended']) video.addEventListener(event, trackPlayback);
  video.addEventListener('seeked', sync);
  tabs.forEach((tab, i) => tab.onclick = () => { seek(frameAt(chapters[i].at)); void start(); });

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
  trackPlayback();
}
