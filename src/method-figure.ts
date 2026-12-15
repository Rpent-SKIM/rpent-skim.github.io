import { drawSourceScene, svgElement, type FigureScene } from './method-slide';

const steps = [
  { id: 'task', label: 'Task', title: 'Task progress', duration: 3800, box: [74, 85, 316, 771],
    copy: 'As the robot fills the tray, each observation and action becomes part of its history.' },
  { id: 'early-history', label: 'Early', title: 'Early history', duration: 3600, box: [389, 88, 368, 317],
    copy: 'The early history already holds 33 images, 36 texts, 10 actions and 3 memories.' },
  { id: 'early-selection', label: 'Select', title: 'Early selection', duration: 4700, box: [389, 88, 368, 645],
    copy: 'SKIM keeps two images, the rim clearance note, a correction and one memory.' },
  { id: 'late-history', label: 'Late', title: 'Late history', duration: 3800, box: [764, 88, 700, 317],
    copy: 'Later, the history has grown to 123 images, 102 texts, 39 actions and 3 memories.' },
  { id: 'late-selection', label: 'Select', title: 'Late selection', duration: 5300, box: [764, 88, 700, 645],
    copy: 'Four images, two texts, two actions and one memory now describe what matters for the next move.' },
  { id: 'request', label: 'Request', title: 'Build the request', duration: 4200, box: [384, 720, 1087, 136],
    copy: 'The selected records stay in order, between a stable prefix and the current observation.' },
  { id: 'agent', label: 'Action', title: 'Next action', duration: 3000, box: [1452, 733, 285, 123],
    copy: 'The agent reads the assembled request and chooses the next action. The cycle repeats.' },
  { id: 'cost', label: 'Cost', title: 'Cost per task', duration: 4800, box: [1468, 85, 314, 652],
    copy: 'In this example, input falls from 18.54M to 4.33M tokens and latency from 51.7 to 22.8 minutes.' },
];
const overview = 'SKIM selects the records needed for the next action. Play the sequence or select a region to explore it.';
const icon = (path: string) => `<svg aria-hidden="true" viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"><path d="${path}"/></svg>`;
const startIcon = icon('M7 4L20 12L7 20Z');
const pauseIcon = icon('M8 5V19M16 5V19');
const expandIcon = icon('M9 4H4V9M15 4H20V9M4 15V20H9M20 15V20H15');
const closeIcon = icon('M5 5L19 19M5 19L19 5');
const fitIcon = icon('M8 10H16M21 21L16.7 16.7M19 10.5A8.5 8.5 0 1 1 2 10.5A8.5 8.5 0 1 1 19 10.5');
const zoomIcon = icon('M7 10.5H14M10.5 7V14M21 21L16.7 16.7M19 10.5A8.5 8.5 0 1 1 2 10.5A8.5 8.5 0 1 1 19 10.5');

export const methodFigureMarkup = `
  <div class="method-figure" id="method-figure">
    <figure class="method-reader" aria-labelledby="method-figure-heading">
      <header class="method-toolbar">
        <h3 id="method-figure-heading">Framework overview</h3>
        <div class="method-buttons" role="group" aria-label="Figure playback">
          <button type="button" data-figure-play aria-label="Play sequence" disabled>${startIcon} Play</button>
          <button type="button" data-figure-previous title="Previous step" aria-label="Previous step" disabled>${icon('M15 5L8 12L15 19')}</button>
          <button type="button" data-figure-next title="Next step" aria-label="Next step" disabled>${icon('M9 5L16 12L9 19')}</button>
        </div>
        <div class="method-index" role="group" aria-label="Figure steps">
          <button type="button" data-step="-1" aria-pressed="true" disabled>All</button>
          ${steps.map((step, i) => `<button type="button" data-step="${i}" title="${step.title}" aria-label="${i + 1}. ${step.title}" aria-pressed="false" disabled><span>${i + 1}</span><b>${step.label}</b><i></i></button>`).join('')}
        </div>
        <div class="method-actions">
          <button type="button" data-figure-zoom aria-label="Zoom in" title="Zoom in" disabled>${zoomIcon}</button>
          <button type="button" data-figure-expand aria-label="Expand figure" title="Expand figure" disabled>${expandIcon}</button>
        </div>
      </header>
      <div class="method-paper">
        <p class="method-loading" role="status">Loading figure…</p>
        <svg class="method-scene" role="img" aria-label="SKIM selects records from early and late history and uses them to build the agent’s next request." focusable="false"></svg>
      </div>
      <figcaption class="method-caption" aria-live="polite" aria-atomic="true">
        <strong data-figure-title>Fig. 1</strong>
        <span data-figure-copy>${overview}</span>
      </figcaption>
    </figure>
    <dialog class="method-dialog" aria-label="Interactive method figure"></dialog>
  </div>`;

const clamp = (x: number) => Math.min(1, Math.max(0, x));
const ease = (x: number) => x * x * (3 - 2 * x);
const mix = (a: number, b: number, t: number) => a + (b - a) * t;

function animateStep(scene: FigureScene, index: number) {
  const { layer, pictures } = scene;
  const overlay = svgElement('g', { class: 'method-ink', 'aria-hidden': 'true', 'pointer-events': 'none' });
  layer.after(overlay);
  const get = (id: number) => layer.querySelector<SVGGraphicsElement>(`[data-source-id="${id}"]`)!;
  const frames: ((t: number) => void)[] = [];
  const restore: (() => void)[] = [];
  const during = (start: number, end: number, draw: (p: number) => void) => {
    frames.push(t => draw(clamp((t - start) / (end - start))));
  };
  const set = (el: Element, prop: string, value: number | string) => el.setAttribute(prop, String(value));
  function pulse(id: number, start: number, end: number, color = '#147c72', weight = 3) {
    const src = get(id);
    const shape = src.querySelector('rect,ellipse,path') ?? src.querySelector('image');
    if (!shape) return;
    const projected = src.querySelector('[data-projection]');
    const outer = svgElement('g', { transform: src.getAttribute('transform')! });
    const mark = svgElement('g', { transform: projected?.getAttribute('transform') ?? '' });
    const outline = shape.tagName === 'image'
      ? svgElement('rect', { width: pictures.get(String(id))!.width, height: pictures.get(String(id))!.height })
      : shape.cloneNode(false) as SVGElement;
    for (const key of ['filter', 'stroke-dasharray', 'class', 'stroke-opacity']) outline.removeAttribute(key);
    set(outline, 'fill', 'none');
    set(outline, 'stroke', color);
    set(outline, 'stroke-width', weight);
    set(outline, 'stroke-linejoin', 'round');
    mark.append(outline);
    outer.append(mark);
    overlay.append(outer);
    during(start, end, p => set(outer, 'opacity', .86 * Math.sin(Math.PI * p)));
  }
  function underline(id: number, start: number, end: number, color = '#11796c') {
    const source = get(id);
    const text = source.querySelector<SVGGraphicsElement>('.method-source-text');
    if (!text) return;
    const box = text.getBBox();
    const group = svgElement('g', { transform: source.getAttribute('transform')! });
    const line = svgElement('path', {
      d: `M${box.x} ${box.y + box.height - 1}q${box.width * .5} -2 ${box.width} 0`,
      'stroke-width': 2.75, 'stroke-linecap': 'round', stroke: color, fill: 'none', pathLength: 1, 'stroke-dasharray': 1,
    });
    group.append(line);
    overlay.append(group);
    during(start, end, p => {
      set(line, 'stroke-dashoffset', 1 - ease(clamp(p * 2.4)));
      set(line, 'opacity', .86 * clamp((1 - p) * 5));
    });
  }
  function trace(x: number, y: number, endX: number, endY: number, start: number, end: number, color = '#147c72') {
    const dot = svgElement('circle', { r: 4.5, fill: color, stroke: '#fff', 'stroke-width': 1.2 });
    const line = svgElement('line', { x1: x, y1: y, stroke: color, 'stroke-width': 2.25, 'stroke-linecap': 'round' });
    const group = svgElement('g');
    group.append(line, dot);
    overlay.append(group);
    during(start, end, p => {
      const progress = ease(p);
      const cx = mix(x, endX, progress), cy = mix(y, endY, progress);
      set(dot, 'cx', cx);
      set(dot, 'cy', cy);
      set(line, 'x2', cx);
      set(line, 'y2', cy);
      set(group, 'opacity', clamp(p * 7) * clamp((1 - p) * 4));
    });
  }
  function transfer(from: number, to: number, start: number, end: number) {
    const a = pictures.get(String(from))!, b = pictures.get(String(to))!;
    const ghost = svgElement('g', { 'data-from': from, 'data-to': to });
    const card = a.projection.cloneNode(true) as SVGElement;
    card.removeAttribute('data-projection');
    card.querySelector('rect:last-child')?.setAttribute('stroke', '#147c72');
    ghost.append(card);
    overlay.append(ghost);
    pulse(from, start - .08, start + .1);
    pulse(to, end - .06, end + .16);
    restore.push(() => b.group.style.removeProperty('opacity'));
    during(start, end, p => {
      const f = ease(p);
      const w = mix(a.width, b.width, f), h = mix(a.height, b.height, f);
      const shrink = 1 - .34 * Math.sin(Math.PI * p);
      const x = mix(a.x, b.x, f) + w * (1 - shrink) / 2;
      const y = mix(a.y, b.y, f) + h * (1 - shrink) / 2;
      set(ghost, 'transform', `translate(${x} ${y}) scale(${w * shrink / a.width} ${h * shrink / a.height})`);
      set(ghost, 'opacity', .92 * clamp(p * 9) * clamp((1 - p) * 7));
      b.group.style.opacity = String(.32 + .68 * ease(clamp((p - .78) * 4.55)));
    });
  }
  switch (index) {
    case 0:
      pulse(71, 0, .36); pulse(150, .08, .31);
      trace(230, 340, 230, 382, .19, .39, '#b84455');
      pulse(278, .3, .68); pulse(489, .37, .64);
      trace(230, 595, 230, 637, .51, .71, '#b84455');
      pulse(318, .61, 1); pulse(545, .7, .98);
      break;
    case 1:
      underline(132, 0, .6);
      [8, 9, 10, 27].forEach((id, i) => pulse(id, .02 + i * .08, .3 + i * .08));
      underline(96, .38, .93);
      [2, 47, 50].forEach((id, i) => pulse(id, .4 + i * .14, .72 + i * .14));
      break;
    case 2:
      pulse(230, 0, .47, '#b8202d');
      transfer(8, 467, .11, .41); transfer(10, 468, .25, .55);
      underline(140, .43, .63); pulse(307, .51, .73);
      underline(151, .55, .77); pulse(311, .63, .86);
      pulse(56, .68, .86); pulse(526, .76, 1);
      underline(465, .49, .95);
      break;
    case 3:
      trace(748, 115, 772, 115, 0, .17);
      underline(64, .1, .95);
      for (const [id, pic] of pictures) {
        if (pic.group.dataset.region === 'late-history') {
          const start = .09 + (pic.x - 777) / 650 + (pic.y > 300 ? .23 : 0);
          pulse(Number(id), start, start + .15, '#226e86', 2);
        }
      }
      pulse(119, .51, .8); pulse(122, .61, .9); pulse(481, .71, 1);
      break;
    case 4:
      pulse(234, 0, .52, '#b8202d');
      [[80, 512], [81, 16], [85, 19], [93, 20]].forEach(([from, to], i) =>
        transfer(from, to, .09 + i * .108, .34 + i * .108));
      underline(75, .59, .99);
      underline(45, .52, .7); underline(46, .55, .73); pulse(472, .59, .8);
      underline(138, .65, .82); underline(139, .68, .85); pulse(475, .71, .93);
      pulse(505, .76, .94); pulse(555, .83, 1);
      break;
    case 5:
      pulse(17, 0, .38);
      if (!layer.classList.contains('is-stack')) trace(902, 728, 902, 762, .2, .43);
      pulse(13, .29, .68); pulse(22, .58, 1);
      break;
    case 6:
      trace(1466, 765, 1538, 765, 0, .4, '#9a398b');
      pulse(74, .25, .63, '#9a398b');
      trace(1626, 785, 1626, 806, .48, .73, '#9a398b');
      pulse(78, .61, 1, '#9a398b');
      break;
    case 7:
      [5, 454].forEach((id, i) => {
        const start = i * .45;
        const bars = get(id).querySelectorAll<SVGRectElement>('.method-bar');
        bars.forEach((bar, j) => {
          // Spotlight each result without changing the data encoded by bar height.
          const begin = start + j * .08;
          during(begin, begin + .33, p => {
            set(bar, 'stroke', j ? '#bc2a4c' : '#4683b0');
            set(bar, 'stroke-width', 2.5 * Math.sin(Math.PI * p));
          });
          restore.push(() => {
            bar.removeAttribute('stroke');
            bar.removeAttribute('stroke-width');
          });
        });
        underline(i ? 466 : 453, start + .23, start + .55, '#c31342');
      });
  }
  return {
    draw(progress: number) { frames.forEach(draw => draw(progress)); },
    remove() { overlay.remove(); restore.forEach(fn => fn()); },
  };
}

export function mountMethodFigure(root: HTMLElement) {
  const host = root.querySelector<HTMLElement>('#method-figure')!;
  const reader = host.querySelector<HTMLElement>('.method-reader')!;
  const paper = host.querySelector<HTMLElement>('.method-paper')!;
  const svg = host.querySelector<SVGSVGElement>('.method-scene')!;
  const loading = host.querySelector<HTMLElement>('.method-loading')!;
  const dialog = host.querySelector<HTMLDialogElement>('.method-dialog')!;
  const title = host.querySelector<HTMLElement>('[data-figure-title]')!;
  const copy = host.querySelector<HTMLElement>('[data-figure-copy]')!;
  const getButton = (key: string) => host.querySelector<HTMLButtonElement>('[data-figure-' + key + ']')!;
  const play = getButton('play'), prev = getButton('previous'), next = getButton('next');
  const zoom = getButton('zoom'), expand = getButton('expand');
  const controls = [...host.querySelectorAll<HTMLButtonElement>('[data-step]')];
  const mobile = matchMedia('(max-width: 680px)');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let scene: FigureScene;
  let active: ReturnType<typeof animateStep> | undefined;
  let index = -1, elapsed = 0, frame = 0, previous = 0;
  let continuous = false, started = false, zoomed = false, done = false;
  let visible = true;
  let interactedBeforeReady = false;
  const noteInteraction = () => { interactedBeforeReady = true; };
  for (const name of ['pointerdown', 'wheel', 'touchstart', 'keydown'] as const) {
    window.addEventListener(name, noteInteraction, { capture: true, once: true, passive: name !== 'keydown' });
  }
  const bookmarked = ['#method', '#method-figure'].includes(location.hash);
  function alignFigure() {
    if (dialog.open) return;
    const top = reader.getBoundingClientRect().top;
    const navHeight = root.querySelector('.content-nav')?.getBoundingClientRect().height ?? 0;
    const bottom = reader.getBoundingClientRect().bottom;
    if (top < navHeight + 4 || top > navHeight + 30 || (bottom > innerHeight && top > navHeight + 16)) {
      window.scrollBy({ top: top - navHeight - 11, behavior: 'instant' });
    }
  }
  const blocked = () => reduced.matches || root.dataset.motion === 'paused';
  const label = (button: HTMLButtonElement, value: string, html: string) => {
    button.title = value;
    button.setAttribute('aria-label', value);
    button.innerHTML = html;
  };
  function syncButtons() {
    const playing = Boolean(continuous || frame);
    const name = blocked() ? 'Next' : playing ? 'Pause' : done ? 'Replay' : 'Play';
    label(play, name + (blocked() ? ' stage' : ' sequence'), (playing ? pauseIcon : startIcon) + name);
    play.setAttribute('aria-pressed', String(playing));
    prev.disabled = index === -1;
    controls.forEach(button => button.setAttribute('aria-pressed', String(Number(button.dataset.step) === index)));
    label(zoom, zoomed ? 'Fit figure' : 'Zoom in', zoomed ? fitIcon : zoomIcon);
    label(expand, dialog.open ? 'Close expanded figure' : 'Expand figure', dialog.open ? closeIcon : expandIcon);
  }
  // For the phone detail view, reflow the same three groups and two plus signs.
  // Returning to the overview restores their unmodified DrawingML transforms.
  const stackLayout = [
    [17, 551.9, 795, 48], [566, 735.85, 793.85, 101],
    [13, 918, 795, 154], [567, 1097.75, 793.95, 207],
    [22, 1293.1, 795, 260],
  ];
  function fit() {
    if (!scene) return;
    const detail = mobile.matches && index >= 0;
    const stack = detail && steps[index].id === 'request';
    const box = stack ? [0, 0, 350, 308] : detail ? steps[index].box : [0, 0, scene.width, scene.height];
    if (stack !== scene.layer.classList.contains('is-stack')) {
      for (const [id, cx, cy, y] of stackLayout) {
        const piece = scene.layer.querySelector<SVGElement>(`[data-source-id="${id}"]`)!;
        const original = piece.dataset.originalTransform ?? piece.getAttribute('transform')!;
        const scale = id > 500 ? .6 : 1;
        piece.dataset.originalTransform = original;
        piece.setAttribute('transform', stack
          ? `translate(175 ${y}) scale(${scale}) translate(${-cx} ${-cy}) ${original}`
          : original);
      }
      scene.layer.classList.toggle('is-stack', stack);
    }
    ['x', 'y', 'width', 'height'].forEach((key, i) => scene.crop.setAttribute(key, String(box[i])));
    svg.setAttribute('viewBox', box.join(' '));
    svg.setAttribute('width', String(box[2]));
    svg.setAttribute('height', String(box[3]));
    paper.classList.toggle('is-detail', detail);
    paper.classList.toggle('is-zoomed', zoomed);
    paper.style.setProperty('--detail-ratio', String(box[2] / box[3]));
    if (zoomed) {
      const focus = detail ? box : steps[index]?.box ?? [0, 0, 0, 0];
      const factor = svg.clientWidth / box[2];
      paper.scrollLeft = (focus[0] + focus[2] / 2 - box[0]) * factor - paper.clientWidth / 2;
      paper.scrollTop = (focus[1] + focus[3] / 2 - box[1]) * factor - paper.clientHeight / 2;
    } else paper.scrollTop = paper.scrollLeft = 0;
  }
  function pause() {
    cancelAnimationFrame(frame);
    previous = frame = 0;
    continuous = false;
    syncButtons();
  }
  function tick(time: number) {
    if (document.hidden || blocked() || (!visible && !dialog.open)) { pause(); return; }
    if (previous) elapsed += Math.min(100, time - previous);
    previous = time;
    const progress = clamp(elapsed / steps[index].duration);
    active?.draw(progress);
    controls[index + 1].style.setProperty('--read', String(progress));
    if (progress < 1) frame = requestAnimationFrame(tick);
    else if (continuous && index < steps.length - 1) show(index + 1, true);
    else if (continuous) { done = true; show(-1); }
    else { pause(); active?.remove(); active = undefined; }
  }
  function show(target: number, sequence = false) {
    if (!scene) return;
    started = true;
    pause();
    active?.remove();
    active = undefined;
    index = target >= steps.length || target < 0 ? -1 : target;
    const step = steps[index];
    elapsed = 0;
    reader.dataset.stage = step?.id ?? 'all';
    title.textContent = step ? step.title : 'Fig. 1';
    copy.textContent = step?.copy ?? overview;
    controls.forEach(button => button.style.removeProperty('--read'));
    const related = step?.id.replace('selection', 'history');
    for (const group of Array.from(scene.layer.children)) {
      const region = group.getAttribute('data-region');
      group.classList.toggle('is-muted', Boolean(step && region !== 'paper' && region !== related && region !== step.id));
    }
    fit();
    if (step) {
      done = false;
      if (!blocked()) {
        active = animateStep(scene, index);
        active.draw(0);
        continuous = sequence;
        frame = requestAnimationFrame(tick);
      }
    }
    syncButtons();
  }
  function toggle() {
    if (frame) { pause(); return; }
    if (blocked()) { show(index + 1); return; }
    if (!active) { show(index < 0 ? 0 : index, true); return; }
    continuous = true;
    frame = requestAnimationFrame(tick);
    syncButtons();
  }
  reader.addEventListener('click', () => alignFigure());
  controls.forEach(button => button.addEventListener('click', () => show(Number(button.dataset.step))));
  play.addEventListener('click', toggle);
  next.addEventListener('click', () => show(index + 1));
  prev.addEventListener('click', () => show(index - 1));
  zoom.addEventListener('click', () => { zoomed = !zoomed; fit(); syncButtons(); });
  expand.addEventListener('click', () => {
    if (dialog.open) { dialog.close(); return; }
    host.style.minHeight = host.offsetHeight + 'px';
    dialog.append(reader);
    dialog.showModal();
    expand.focus({ preventScroll: true });
    fit();
    syncButtons();
  });
  dialog.addEventListener('close', () => {
    host.prepend(reader);
    host.style.removeProperty('min-height');
    zoomed = false;
    fit();
    syncButtons();
    expand.focus({ preventScroll: true });
  });
  reader.addEventListener('keydown', event => {
    if (!scene || event.altKey || event.ctrlKey || event.metaKey) return;
    if (event.key === 'ArrowLeft') show(index - 1);
    else if (event.key === 'ArrowRight') show(index + 1);
    else if (event.key === 'Home') show(-1);
    else if (event.key === 'End') show(steps.length - 1);
    else return;
    event.preventDefault();
  });
  svg.addEventListener('click', event => {
    const id = (event.target as Element).closest('[data-region]')?.getAttribute('data-region');
    if (id) show(steps.findIndex(step => step.id === id));
  });
  let atFigure = false;
  let windowWidth = innerWidth;
  let windowHeight = innerHeight;
  function markPosition() {
    if (dialog.open || innerWidth !== windowWidth || innerHeight !== windowHeight) return;
    const top = reader.getBoundingClientRect().top;
    atFigure = top > -30 && top < 165;
  }
  window.addEventListener('scroll', markPosition, { passive: true });
  window.addEventListener('resize', () => {
    const preserve = atFigure && (Math.abs(windowWidth - innerWidth) > 20 || Math.abs(windowHeight - innerHeight) > 100);
    windowWidth = innerWidth;
    windowHeight = innerHeight;
    fit();
    if (scene && active && steps[index]?.id === 'request') {
      active.remove();
      active = animateStep(scene, index);
      active.draw(elapsed / steps[index].duration);
    }
    if (preserve && !dialog.open) requestAnimationFrame(alignFigure);
    else markPosition();
  });
  const stopIfNeeded = () => {
    if (scene && (blocked() || document.hidden)) {
      pause();
      if (reduced.matches) { active?.remove(); active = undefined; }
    }
    if (scene) syncButtons();
  };
  reduced.addEventListener('change', stopIfNeeded);
  new MutationObserver(stopIfNeeded).observe(root, { attributes: true, attributeFilter: ['data-motion'] });
  document.addEventListener('visibilitychange', stopIfNeeded);
  drawSourceScene(svg).then(result => {
    scene = result;
    markPosition();
    loading.hidden = true;
    reader.querySelectorAll('button').forEach(button => button.disabled = false);
    fit();
    syncButtons();
    if (bookmarked) {
      const settle = () => {
        if (!interactedBeforeReady && ['#method', '#method-figure'].includes(location.hash)) alignFigure();
      };
      requestAnimationFrame(settle);
      document.fonts.ready.then(settle);
    }
    if (!('IntersectionObserver' in window)) return;
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (!visible && !dialog.open) pause();
      if (!started && entry.intersectionRatio >= .65 && !mobile.matches && !blocked() && !document.hidden) show(0, true);
    }, { threshold: [0, .65] });
    observer.observe(paper);
  }).catch(error => {
    loading.textContent = 'The figure could not load. Reload the page to try again.';
    console.error(error);
  });
}
