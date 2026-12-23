// Layout preview (?preview=next): scroll-driven Method, a reading rail in the contents, the headline numbers' pick, and the hero's star dust.
document.addEventListener('DOMContentLoaded', () => {
  if (!document.documentElement.classList.contains('preview-next')) return;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  heroDust();
  contentsRail();
  if (!reduce) { headlinePick(); methodScrolly(); }

  // ── a faint trace of the opening's stars behind the paper title ──
  function heroDust() {
    const hero = document.getElementById('paper');
    if (!hero) return;
    const cv = document.createElement('canvas');
    cv.className = 'hero-dust'; cv.setAttribute('aria-hidden', 'true');
    hero.prepend(cv);
    const g = cv.getContext('2d');
    let seed = 11;
    const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const dots = [...Array(170)].map(() => {
      const u = rnd();
      return { x: rnd(), y: rnd(), r: .6 + Math.pow(rnd(), 3) * 1.4, a: .1 + rnd() * .28, c: u < .8 ? '47,85,132' : u < .93 ? '68,111,163' : '198,46,71', d: .04 + rnd() * .1 };
    });
    let w = 0, h = 0, dpr = 1, queued = false;
    function draw() {
      queued = false;
      const top = hero.getBoundingClientRect().top;
      if (top > innerHeight || -top > h) return;
      const fade = Math.max(0, Math.min(1, 1 + top / (h * .8)));
      g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, w, h);
      for (const s of dots) {
        g.fillStyle = `rgba(${s.c},${s.a * fade})`;
        g.beginPath(); g.arc(s.x * w, s.y * h + top * s.d, s.r, 0, Math.PI * 2); g.fill();
      }
    }
    function size() { dpr = Math.min(2, devicePixelRatio || 1); w = hero.clientWidth; h = hero.clientHeight; cv.width = w * dpr; cv.height = h * dpr; draw(); }
    addEventListener('scroll', () => { if (!queued) { queued = true; requestAnimationFrame(draw); } }, { passive: true });
    new ResizeObserver(size).observe(hero);
  }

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

  // ── headline numbers: a row of records, one kept in red, then the number ──
  function headlinePick() {
    const cards = [...document.querySelectorAll('#app .evaluation-metrics > div')];
    if (!cards.length || typeof IntersectionObserver === 'undefined') return;
    cards.forEach((card, n) => {
      const pick = document.createElement('span');
      pick.className = 'pick'; pick.setAttribute('aria-hidden', 'true');
      const kept = [3, 1, 4, 0, 2, 3][n % 6];
      for (let k = 0; k < 6; k++) {
        const i = document.createElement('i');
        i.style.setProperty('--k', String(k));
        if (k === kept) i.className = 'kept';
        pick.append(i);
      }
      card.append(pick);
      card.classList.add('pick-ready');
    });
    const io = new IntersectionObserver(entries => entries.forEach(e => {
      if (!e.isIntersecting) return;
      const n = cards.indexOf(e.target) % 3;
      setTimeout(() => e.target.classList.add('pick-run'), n * 140);
      io.unobserve(e.target);
    }), { threshold: .6 });
    cards.forEach(c => io.observe(c));
  }

  // ── Method: the four chapters advance as you scroll ──
  function methodScrolly() {
    const film = document.querySelector('#app [data-method-film]');
    const video = film && film.querySelector('video');
    const tabs = film ? [...film.querySelectorAll('[data-film-chapter]')] : [];
    if (!film || !video || tabs.length !== 4) return;
    const at = [0, 17.3, 30.1, 40.9, 53];
    const steps = [
      ['History', 'At every step the history grows across four modalities: visual observations, textual plans, action feedback, and experience memory.'],
      ['Score', 'SKIM scores every historical record independently, within its own modality.'],
      ['Select', 'Records are ranked by score, and SKIM keeps the smallest subset that reaches the target cumulative score coverage.'],
      ['Render', 'The selected history is arranged behind a stable prefix and joined with the intact current observation.'],
    ];
    const scrolly = document.createElement('div'), pin = document.createElement('div'), step = document.createElement('p');
    scrolly.className = 'scrolly'; pin.className = 'scrolly-pin'; step.className = 'scrolly-step';
    step.innerHTML = '<span class="scrolly-count"></span><span class="scrolly-text"></span>';
    step.setAttribute('aria-live', 'polite');
    const count = step.firstElementChild, text = step.lastElementChild;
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
        count.textContent = `${k + 1} / 4`;
        text.innerHTML = `<b>${steps[k][0]}.</b> ${steps[k][1]}`;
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
      if (r.top > pinTop + 2 && chapter < 0) { if (count.textContent === '') show(0); return; }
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
