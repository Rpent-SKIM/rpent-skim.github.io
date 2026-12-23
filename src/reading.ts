import { chapters, end } from './method-film';
import './reading.css';

/* The contents rail fills in blue as you read; the red dot marks where you are. */
export function mountReadingRail() {
  const list = document.getElementById('section-links');
  if (!list) return;
  const rail = document.createElement('span'), fill = document.createElement('span'), dot = document.createElement('span');
  rail.className = 'nav-rail'; fill.className = 'nav-rail-fill'; dot.className = 'nav-rail-dot';
  rail.setAttribute('aria-hidden', 'true');
  rail.append(fill, dot);
  list.prepend(rail);
  const items = [...list.querySelectorAll<HTMLAnchorElement>('a')]
    .map(link => ({ link, target: document.getElementById(link.hash.slice(1)) }))
    .filter((item): item is { link: HTMLAnchorElement; target: HTMLElement } => item.target !== null);
  if (!items.length) return;
  let queued = false;

  function update() {
    queued = false;
    if (!list!.offsetParent) return;
    const box = list!.getBoundingClientRect();
    const ys = items.map(({ link }) => { const r = link.getBoundingClientRect(); return r.top + r.height / 2 - box.top; });
    const first = ys[0], last = ys[ys.length - 1];
    rail.style.top = first + 'px';
    rail.style.height = (last - first) + 'px';
    // the reading line sits a third of the way down the screen
    const line = innerHeight / 3, tops = items.map(({ target }) => target.getBoundingClientRect().top);
    let y = first;
    if (scrollY + innerHeight >= document.documentElement.scrollHeight - 2) y = last;
    else for (let k = 0; k < items.length; k++) {
      if (tops[k] > line) break;
      const f = k + 1 < items.length ? Math.min(1, (line - tops[k]) / Math.max(1, tops[k + 1] - tops[k])) : 0;
      y = ys[k] + f * ((k + 1 < ys.length ? ys[k + 1] : ys[k]) - ys[k]);
    }
    fill.style.height = (y - first) + 'px';
    dot.style.top = (y - first) + 'px';
  }
  const request = () => { if (!queued) { queued = true; requestAnimationFrame(update); } };
  addEventListener('scroll', request, { passive: true });
  addEventListener('resize', request);
  new ResizeObserver(request).observe(document.body);
  update();
}

/* Method: the figure stays in place and each chapter plays as the page scrolls past it. */
export function mountMethodScroll(root: HTMLElement) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const film = root.querySelector<HTMLElement>('[data-method-film]');
  const video = film?.querySelector('video');
  const tabs = film ? [...film.querySelectorAll<HTMLButtonElement>('[data-film-chapter]')] : [];
  if (!film || !video || tabs.length !== chapters.length) return;
  const stops = [...chapters.map(c => c.at), end];

  const scrolly = document.createElement('div'), pin = document.createElement('div'), step = document.createElement('p');
  const text = document.createElement('span');
  scrolly.className = 'scrolly'; pin.className = 'scrolly-pin'; step.className = 'scrolly-step'; text.className = 'scrolly-text';
  step.setAttribute('aria-live', 'polite');
  step.append(text);
  film.before(scrolly);
  scrolly.append(pin);
  pin.append(step, film);

  let active = false, chapter = -1, holdAt: number | null = null;
  const wide = matchMedia('(min-width: 901px) and (min-height: 600px)');

  function layout() {
    pin.style.removeProperty('--film-w');
    step.hidden = false;
    const full = film!.getBoundingClientRect(), stepH = step.offsetHeight + 12;
    const w = Math.min(full.width, (innerHeight - 48 - stepH) * full.width / full.height);
    active = wide.matches && w >= 620;
    step.hidden = !active;
    if (!active) {
      scrolly.style.height = ''; pin.style.top = ''; pin.style.position = 'static';
      return;
    }
    pin.style.position = '';
    pin.style.setProperty('--film-w', w + 'px');
    const pinH = pin.offsetHeight;
    pin.style.top = Math.max(24, (innerHeight - pinH) / 2) + 'px';
    scrolly.style.height = (pinH + innerHeight * 2.6) + 'px';
    onScroll();
  }
  function show(k: number) {
    text.classList.add('is-out');
    setTimeout(() => {
      text.textContent = chapters[k].label;
      text.classList.remove('is-out');
    }, chapter < 0 ? 0 : 200);
  }
  function onScroll() {
    if (!active) return;
    const r = scrolly.getBoundingClientRect(), pinTop = parseFloat(pin.style.top) || 0;
    // nothing plays until the figure has settled in place
    if (r.top > pinTop + 2 && chapter < 0) { if (!text.textContent) show(0); return; }
    const p = Math.max(0, Math.min(.999, (pinTop - r.top) / (scrolly.offsetHeight - pin.offsetHeight)));
    const k = Math.floor(p * chapters.length);
    if (k === chapter) return;
    show(k);
    chapter = k;
    holdAt = stops[k + 1];
    tabs[k].click();
  }
  // stop at the end of the chapter the scroll asked for; the controls can carry on from there
  video.addEventListener('timeupdate', () => {
    if (holdAt !== null && holdAt < end && video.currentTime >= holdAt - .12) { video.pause(); holdAt = null; }
  });
  tabs.forEach((tab, k) => tab.addEventListener('click', event => {
    if (event.isTrusted) { holdAt = null; chapter = k; show(k); }
  }));
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', layout);
  wide.addEventListener('change', layout);
  layout();
}
