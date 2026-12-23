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
