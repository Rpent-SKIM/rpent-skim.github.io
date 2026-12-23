import { displayTime, methodToolbar, mountMethodControls } from './method-controls';
import './method-film.css';

// Seconds in the web cut, from the opening title through the completed context.
export const end = 53;
export const chapters = [
  { at: 0, label: 'History' },
  { at: 17.3, label: 'Score' },
  { at: 30.1, label: 'Select' },
  { at: 40.9, label: 'Render' },
] as const;

const chapterIcons = {
  History: `<g fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round">
    <path d="M5 15H3V5h13"/>
    <path d="M8 12H6V2h13" opacity=".52"/>
    <rect x="9" y="8" width="14" height="10" rx="1.5"/></g>`,
  Score: `<rect x="1" y="10" width="3.5" height="8" rx=".85"/>
    <rect x="6.2" y="3" width="3.5" height="15" rx=".85"/>
    <rect x="11.4" y="7" width="3.5" height="11" rx=".85"/>
    <rect x="16.6" y="12" width="3.5" height="6" rx=".85"/>
    <rect x="21.8" y="5" width="3.5" height="13" rx=".85"/>`,
  Select: `<rect x="1" y="3" width="3.5" height="15" rx=".85"/>
    <rect x="6.2" y="5" width="3.5" height="13" rx=".85"/>
    <rect x="11.4" y="7" width="3.5" height="11" rx=".85"/>
    <g class="faded"><rect x="16.6" y="10" width="3.5" height="8" rx=".85"/>
    <rect x="21.8" y="12" width="3.5" height="6" rx=".85"/></g>`,
  Render: `<rect x="3" y="2" width="16" height="3" rx="1"/>
    <rect x="3" y="6.5" width="16" height="3" rx="1" opacity=".55"/>
    <rect x="8" y="11" width="16" height="3" rx="1"/>
    <rect x="3" y="15.5" width="16" height="3" rx="1" opacity=".55"/>`,
};

export const methodFilmMarkup = `
  <div class="method-film" data-method-film>
    <figure class="method-reader" aria-label="SKIM Method animation">
      <div class="mf-chapters" role="group" aria-label="Animation chapters">
        ${chapters.map(({ at, label }) => `
          <button type="button" data-film-chapter="${label}" aria-controls="method-video" title="${label} · ${displayTime(at)}">
            <svg aria-hidden="true" viewBox="0 0 26 20" fill="currentColor">${chapterIcons[label]}</svg>
            ${label}
          </button>`).join('')}
      </div>
      <div class="mf-stage">
        <video id="method-video" data-film-video playsinline muted preload="none" width="1920" height="1080"
          aria-label="Scoring and selecting multimodal history, then assembling the agent's decision context"
          poster="./assets/method-robot/method-poster.jpg?v=48ea86c6f345" src="./assets/method-robot/method-animation.mp4?v=54b077a63229"></video>
        <div class="mf-error" role="alert" hidden>
          <span>The video couldn’t load.</span>
          <button type="button">Retry</button>
        </div>
      </div>
      ${methodToolbar(end)}
    </figure>
    <dialog class="method-dialog" aria-label="Expanded SKIM video"></dialog>
  </div>`;

export function mountMethodFilm(root: HTMLElement) {
  const host = root.querySelector<HTMLElement>('[data-method-film]')!;
  const reader = host.querySelector<HTMLElement>('figure')!;
  const video = reader.querySelector('video')!;
  const error = reader.querySelector<HTMLElement>('.mf-error')!;
  const retry = error.querySelector('button')!;
  const tabs = reader.querySelectorAll<HTMLButtonElement>('[data-film-chapter]');
  const jumps = root.querySelectorAll<HTMLAnchorElement>('[data-film-jump]');
  const { play, seek, toolbar, showPosition, showPlayback } = mountMethodControls(host);
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const saveData = (navigator as Navigator & {connection?: {saveData: boolean}}).connection?.saveData;
  let resume = !motion.matches && !saveData;
  let pending: number | null = null;
  let active = -1;

  // Keep the timeline separators aligned with the actual chapter start times.
  const marks = chapters.slice(1).map(({ at }) => {
    const point = at / end * 100 + '%';
    const left = `calc(${point} - 1px)`;
    const right = `calc(${point} + 1px)`;
    return `transparent ${left}, white ${left} ${right}, transparent ${right}`;
  });
  seek.style.setProperty('--marks', `linear-gradient(to right, ${marks.join(', ')})`);

  function sync() {
    const time = pending ?? video.currentTime;
    showPosition(time);
    seek.style.setProperty('--position', time / end * 100 + '%');
    const next = chapters.reduce((index, c, i) => time >= c.at ? i : index, 0);
    if (active !== next) {
      active = next;
      tabs.forEach((tab, i) => i === active ? tab.setAttribute('aria-current', 'step') : tab.removeAttribute('aria-current'));
      jumps.forEach(button => button.toggleAttribute('data-active', button.dataset.filmJump === chapters[active].label));
    }
    showPlayback(!video.paused, time >= end);
  }

  function seekTo(time: number) {
    if (video.readyState >= 1) {
      video.currentTime = time;
      pending = null;
    } else {
      pending = time;
      if (video.preload === 'none') {
        video.preload = 'auto';
        video.load();
      }
    }
    sync();
  }

  async function start() {
    resume = false;
    try { await video.play(); } catch { sync(); }
  }

  function toggle() {
    resume = false;
    if (!video.paused) { video.pause(); return; }
    if ((pending ?? video.currentTime) >= end) seekTo(0);
    void start();
  }

  function jump(at: number) {
    if (!error.hidden) {
      error.hidden = true;
      play.disabled = seek.disabled = false;
      video.preload = 'auto';
      video.load();
    }
    seekTo(at);
    const bounds = reader.getBoundingClientRect();
    if (bounds.bottom > innerHeight + 1 || bounds.top < 0) {
      const section = host.closest('section');
      if (section && section.offsetHeight + parseFloat(getComputedStyle(section).scrollMarginTop) <= innerHeight) {
        section.scrollIntoView({ block: 'start', behavior: 'instant' });
      } else {
        reader.scrollIntoView({ block: 'end', behavior: 'instant' });
      }
    }
    void start();
  }

  tabs.forEach((tab, i) => tab.addEventListener('click', () => jump(chapters[i].at)));
  jumps.forEach(button => {
    const chapter = chapters.find(c => c.label === button.dataset.filmJump)!;
    // Inline links can wrap between words. Keep the button's Space and Enter shortcuts.
    button.addEventListener('click', event => {
      event.preventDefault();
      jump(chapter.at);
    });
    button.addEventListener('keydown', event => {
      if (event.key !== ' ') return;
      event.preventDefault();
      if (!event.repeat) button.click();
    });
  });
  play.addEventListener('click', toggle);
  video.addEventListener('click', toggle);
  seek.addEventListener('input', () => {
    resume = false;
    seekTo(seek.valueAsNumber);
  });
  video.addEventListener('loadedmetadata', () => {
    if (pending !== null) seekTo(pending);
  });
  video.addEventListener('error', () => {
    resume = false;
    pending ??= seek.valueAsNumber;
    error.hidden = false;
    play.disabled = seek.disabled = true;
    showPlayback(false, false);
  });
  retry.addEventListener('click', () => {
    jump(pending !== null && pending < end ? pending : 0);
    play.focus({ preventScroll: true });
  });
  for (const event of ['play', 'pause', 'ended', 'timeupdate', 'seeked']) video.addEventListener(event, sync);

  // Start only once the controls are visible. Small scrolls should not stop the film.
  let ratio = 0, toolbarVisible = false;
  function visibility() {
    if (document.hidden || ratio < .1) {
      if (!video.paused && !video.ended) { resume = true; video.pause(); }
    } else if (resume && ratio >= .6 && toolbarVisible && !motion.matches && !saveData) {
      void start();
    }
  }
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (entry.target === toolbar) toolbarVisible = entry.intersectionRatio >= .99;
        else ratio = entry.intersectionRatio;
      }
      visibility();
    }, { threshold: [0, .1, .6, .99] });
    observer.observe(reader);
    observer.observe(toolbar);
    document.addEventListener('visibilitychange', visibility);
  }
  sync();
}
