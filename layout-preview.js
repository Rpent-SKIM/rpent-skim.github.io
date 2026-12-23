// Layout preview (?preview=next): scroll-driven Method chapters and a reading rail in the contents.
document.addEventListener('DOMContentLoaded', () => {
  if (!document.documentElement.classList.contains('preview-next')) return;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  contentsRail();
  if (!reduce) methodScrolly();

  // ── contents rail: fills in blue as you read; the red dot marks where you are ──
  function contentsRail() {
    const list = document.getElementById('section-links');
    if (!list) return;
    const rail = document.createElement('span'), fill = document.createElement('span'), dot = document.createElement('span');
    rail.className = 'nav-rail'; fill.className = 'nav-rail-fill'; dot.className = 'nav-rail-dot';
    rail.setAttribute('aria-hidden', 'true'); rail.append(fill, dot); list.prepend(rail);
    const items = [...list.querySelectorAll('a')].map(link => ({ link, target: document.getElementById(link.hash.slice(1)) })).filter(i => i.target);
    let queued = false;
    function update() {
      queued = false;
      if (!list.offsetParent) return;
      const box = list.getBoundingClientRect();
      const ys = items.map(i => { const r = i.link.getBoundingClientRect(); return r.top + r.height / 2 - box.top; });
      const first = ys[0], last = ys[ys.length - 1];
      rail.style.top = first + 'px'; rail.style.height = (last - first) + 'px';
      // reading line a third of the way down the screen
      const line = innerHeight / 3, tops = items.map(i => i.target.getBoundingClientRect().top);
      let y = first;
      if (scrollY + innerHeight >= document.documentElement.scrollHeight - 2) y = last;
      else for (let k = 0; k < items.length; k++) {
        if (tops[k] > line) break;
        const next = k + 1 < items.length ? tops[k + 1] : null;
        const f = next === null ? 0 : Math.min(1, (line - tops[k]) / Math.max(1, next - tops[k]));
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

  // ── Method: the four chapters advance as you scroll ──
  function methodScrolly() {
    const film = document.querySelector('#app [data-method-film]');
    const video = film && film.querySelector('video');
    const tabs = film ? [...film.querySelectorAll('[data-film-chapter]')] : [];
    if (!film || !video || tabs.length !== 4) return;
    const at = [0, 17.3, 30.1, 40.9, 53];
    const steps = ['History', 'Score', 'Select', 'Render'];
    const scrolly = document.createElement('div'), pin = document.createElement('div'), step = document.createElement('p');
    scrolly.className = 'scrolly'; pin.className = 'scrolly-pin'; step.className = 'scrolly-step';
    step.innerHTML = '<span class="scrolly-text"></span>';
    step.setAttribute('aria-live', 'polite');
    const text = step.firstElementChild;
    film.before(scrolly); scrolly.append(pin); pin.append(step, film);

    let active = false, chapter = -1, holdAt = null;
    const wide = matchMedia('(min-width: 901px) and (min-height: 600px)');
    function layout() {
      film.style.removeProperty('--film-w'); pin.style.removeProperty('--film-w'); step.hidden = false;
      const full = film.getBoundingClientRect(), stepH = step.offsetHeight + 16;
      const ratio = full.width / full.height, room = innerHeight - 48 - stepH;
      const w = Math.min(full.width, room * ratio);
      active = wide.matches && w >= 620;
      step.hidden = !active;
      if (!active) {
        scrolly.style.height = ''; pin.style.top = ''; pin.style.position = 'static';
        return;
      }
      pin.style.position = ''; pin.style.setProperty('--film-w', w + 'px');
      const pinH = pin.offsetHeight;
      pin.style.top = Math.max(24, (innerHeight - pinH) / 2) + 'px';
      scrolly.style.height = (pinH + innerHeight * 2.6) + 'px';
      onScroll();
    }
    function show(k) {
      text.classList.add('is-out');
      setTimeout(() => {
        text.textContent = steps[k];
        text.classList.remove('is-out');
      }, chapter < 0 ? 0 : 200);
    }
    function onScroll() {
      if (!active) return;
      const r = scrolly.getBoundingClientRect(), pinTop = parseFloat(pin.style.top) || 0;
      const span = scrolly.offsetHeight - pin.offsetHeight;
      const p = Math.max(0, Math.min(.999, (pinTop - r.top) / span));
      const k = Math.floor(p * 4);
      // start only once the figure has settled in place
      if (r.top > pinTop + 2 && chapter < 0) { if (text.textContent === '') show(0); return; }
      if (k === chapter) return;
      show(k); chapter = k; holdAt = at[k + 1];
      tabs[k].click();
    }
    // stop at the end of the chapter the scroll asked for; the controls can carry on from there
    video.addEventListener('timeupdate', () => {
      if (holdAt !== null && holdAt < 53 && video.currentTime >= holdAt - .12) { video.pause(); holdAt = null; }
    });
    tabs.forEach((tab, k) => tab.addEventListener('click', event => { if (event.isTrusted) { holdAt = null; chapter = k; show(k); } }));
    addEventListener('scroll', onScroll, { passive: true });
    addEventListener('resize', layout);
    wide.addEventListener('change', layout);
    layout();
  }
});
