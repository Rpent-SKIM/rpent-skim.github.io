import { drawSourceScene, svgElement, swooshPath, type FigureScene } from './method-slide';

const early = .55, mid = 8.85, late = 10.25, cost = 18.55, latency = cost + 1.76, end = 23;
const chapters = [['Overview', 0], ['Early', early + .35], ['Late', late + .35], ['Cost', cost + .38]] as const;
const playIcon = 'M3 1.5 14 8 3 14.5Z';
const pauseIcon = 'M3 2h3.5v12H3zM9.5 2H13v12H9.5z';
const expandIcon = 'M9 4H4V9M15 4H20V9M4 15V20H9M20 15V20H15';
const closeIcon = 'M5 5L19 19M5 19L19 5';

export const methodFigureMarkup = `
  <div class="method-figure" id="method-figure">
    <figure class="method-reader" aria-label="SKIM framework">
      <p class="method-loading" role="status">Loading figure…</p>
      <svg class="method-scene" role="img" aria-label="Early and late in the task, SKIM selects images, text, actions and memories. A stable prefix, selected history and the current observation go to the agent for its next action. The charts compare input tokens and latency." focusable="false"></svg>
      <figcaption class="method-toolbar">
        <button type="button" data-figure-play disabled>
          <svg aria-hidden="true" viewBox="0 0 16 16"><path d="${playIcon}"/></svg><span>Play</span>
        </button>
        <div class="chapters" role="group" aria-label="Task stage">
          ${chapters.map(([title], i) => `<button type="button" aria-pressed="${i === 0}" disabled>${title}</button>`).join('')}
        </div>
        <label class="scrub">
          <input type="range" min="0" max="${end}" step="0.01" value="0" aria-label="Playback position in seconds" disabled>
          <span>0:00 / 0:${end}</span>
        </label>
        <div class="figure-stage" role="status" aria-atomic="true"><b>SKIM</b><span> · Overview</span></div>
        <button type="button" data-figure-expand aria-label="Expand figure" disabled>
          <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="${expandIcon}"/></svg>
        </button>
      </figcaption>
      <svg class="method-focus" aria-hidden="true">
        <defs><clipPath id="sc-window"><rect/></clipPath></defs>
        <use href="#sc-figure" clip-path="url(#sc-window)"/>
      </svg>
    </figure>
    <dialog class="method-dialog" aria-label="Expanded SKIM figure"></dialog>
  </div>`;

type Curve = (time: number) => number;
type SelectedLine = { from: number[]; to: number[]; at: number[]; dest: number[] };

// Every effect is evaluated from a single time, including when seeking backwards.
function createSequence(scene: FigureScene, focus: SVGSVGElement, reduced: MediaQueryList) {
  const viewport = scene.layer.parentElement!;
  viewport.id = 'sc-figure';
  const focusCrop = focus.querySelector('rect')!;
  const clamp = (n: number) => Math.min(1, Math.max(0, n));
  const ramp = (t: number, a: number, b: number) => { const p = clamp((t - a) / (b - a)); return p * p * (3 - 2 * p) };
  const span = (t: number, a: number, b: number, c: number, d: number) => ramp(t, a, b) * (1 - ramp(t, c, d));
  const mix = (a: number, b: number, f: number) => a + (b - a) * f;
  const tracks: Array<(time: number) => void> = [];
  const put = <K extends keyof SVGElementTagNameMap>(parent: Element, tag: K, attributes: Record<string, string | number>) => {
    const el = svgElement(tag, attributes) as SVGElementTagNameMap[K];
    parent.append(el);
    return el;
  };
  const masks = put(viewport, 'g', { 'aria-hidden': 'true', 'pointer-events': 'none' });
  const ink = put(viewport, 'g', { 'aria-hidden': 'true', 'pointer-events': 'none' });
  const opacity = (el: Element, v: number) => {
    const value = clamp(v).toFixed(3);
    if (el.getAttribute('opacity') !== value) el.setAttribute('opacity', value);
  };
  const pine = '#b72e3a', red = '#c02943', blue = '#226b9d', purple = '#983b88';
  const dim = (t: number) => .81 * span(t, early, early + .38, end - .65, end - .05);
  const source = (id: number) => scene.layer.querySelector<SVGElement>('[data-source-id="' + id + '"]')!;
  const box = ([x, y, width, height]: number[], pad = 0) => ({ x: x - pad, y: y - pad, width: width + pad * 2, height: height + pad * 2 });

  function shade(bounds: number[], light: Curve) {
    const veil = put(masks, 'rect', { ...box(bounds), fill: 'white' });
    tracks.push(t => opacity(veil, dim(t) * (1 - light(t))));
  }

  function ring(bounds: number[], light: Curve, tint = pine, pad = 3, weight = 5, rx = 12) {
    const line = put(ink, 'rect', { ...box(bounds, pad), rx, fill: 'none', stroke: tint, 'stroke-width': weight });
    tracks.push(t => opacity(line, light(t)));
  }

  function trace(d: string, start: number, finish: number, tint: string) {
    const group = put(ink, 'g', { fill: tint });
    const path = put(group, 'path', { d, fill: 'none', stroke: tint, 'stroke-width': 5.5, 'stroke-linecap': 'round', pathLength: 1, 'stroke-dasharray': '1 1' });
    const dot = put(group, 'circle', { r: 8.5, stroke: 'white', 'stroke-width': 2.5 });
    const length = path.getTotalLength();
    tracks.push(t => {
      const a = span(t, start - .04, start + .10, finish, finish + .32);
      opacity(group, reduced.matches ? 0 : a);
      if (!a || reduced.matches) return;
      const p = ramp(t, start, finish);
      path.setAttribute('stroke-dashoffset', String(1 - p));
      const pos = path.getPointAtLength(length * p);
      dot.setAttribute('cx', String(pos.x));
      dot.setAttribute('cy', String(pos.y));
    });
  }

  function moveRecord(from: number, to: number, start: number, finish: number) {
    const a = scene.pictures.get(String(from))!, b = scene.pictures.get(String(to))!;
    const ghost = put(ink, 'g', {}), card = a.projection.cloneNode(true) as SVGElement;
    card.querySelector('image')!.setAttribute('opacity', String(1));
    const edge = card.querySelector('.method-photo-edge') || put(card, 'rect', { fill: 'none', width: a.width, height: a.height });
    edge.setAttribute('stroke', pine);
    edge.setAttribute('stroke-width', String(4));
    ghost.append(card);
    tracks.push(t => {
      opacity(b.group, 1 - .92 * span(t, early, early + .4, finish - .24, finish));
      const a1 = span(t, start - .22, start + .04, finish - .10, finish + .08);
      opacity(ghost, reduced.matches ? 0 : a1);
      if (!a1 || reduced.matches) return;
      const f = ramp(t, start, finish);
      const w = mix(a.width, b.width, f), h = mix(a.height, b.height, f);
      const k = 1 - .36 * Math.sin(Math.PI * f);
      const x = mix(a.x, b.x, f) + w * (1 - k) / 2, y = mix(a.y, b.y, f) + h * (1 - k) / 2;
      ghost.setAttribute('transform', 'translate(' + x + ' ' + y + ') scale(' + w * k / a.width + ' ' + h * k / a.height + ')');
    });
  }

  // Selected lines keep their source typography in flight, then open into the longer context entries.

  function selectLine({ from, to, at, dest }: SelectedLine, start: number) {
    const [x, y, w, h] = at, [dx, dy, dw, dh] = dest;
    const rows = from.map(source), outputs = to.map(source);
    const card = put(ink, 'g', {});
    const border = put(card, 'rect', { rx: 5, fill: '#eedfc8', stroke: pine, 'stroke-width': 3 });
    const preview = put(card, 'g', {});
    rows.forEach(row => preview.append(row.cloneNode(true)));
    const bounds = preview.getBBox();
    const fit = Math.min(1, (w - 9) / bounds.width, (h - 5) / bounds.height);
    const left = (w - bounds.width * fit) / 2 - bounds.x * fit, top = (h - bounds.height * fit) / 2 - bounds.y * fit;
    preview.setAttribute('transform', 'translate(' + left + ' ' + top + ') scale(' + fit + ')');
    const finish = start + .95;
    tracks.push(t => {
      const selected = span(t, start - .42, start - .17, finish + .07, finish + .39);
      const reveal = ramp(t, finish - .20, finish + .03);
      const lift = span(t, start - .42, start - .17, start + .20, start + .53);
      rows.forEach(node => opacity(node, 1 - lift));
      outputs.forEach(node => opacity(node, 1 - span(t, early, early + .38, finish - .20, finish + .03)));
      opacity(card, selected);
      if (!selected) return;
      const p = reduced.matches ? Number(t > finish - .16) : ramp(t, start, finish);
      const scale = 1 - .19 * Math.sin(p * Math.PI);
      const open = reduced.matches ? p : ramp(t, finish - .31, finish);
      const width = mix(w, dw, open), height = mix(h, dh, open);
      const cx = mix(x + w / 2, dx + dw / 2, p), cy = mix(y + h / 2, dy + dh / 2, p);
      card.setAttribute('transform', 'translate(' + (cx - scale * width / 2) + ' ' + (cy - scale * height / 2) + ') scale(' + scale + ')');
      border.setAttribute('width', String(width));
      border.setAttribute('height', String(height));
      border.setAttribute('fill-opacity', String(1 - .9 * reveal));
      opacity(preview, 1 - ramp(t, finish - .32, finish - .10));
    });
  }

  // Coordinates and shape IDs refer to the original slide. Both rounds feed the same request.

  const rounds = [
    {
      start: early, taskY: 137, x: 399, w: 348, center: 573, images: [[8, 467], [10, 468]],
      records: [
        { from: [140], to: [310], at: [411, 329, 104, 41], dest: [409, 660, 104, 48], delay: 1.67 },
        { from: [151], to: [314], at: [534, 329, 104, 41], dest: [533, 660, 104, 48], delay: 1.91 },
        { from: [56, 470], to: [526, 534], at: [655, 234, 83, 43], dest: [655, 564, 83, 145], delay: 2.22 }
      ],
      skipped: [6, 14, 448, 469, 471, 480],
      route: 'M573 721 V727 Q573 736 583 736 H890 Q902 736 902 747 V761'
    },
    {
      start: late, taskY: 645, x: 774, w: 678, center: 1113, images: [[80, 512], [81, 16], [85, 19], [93, 20]],
      records: [
        { from: [45], to: [488], at: [1080, 290, 127, 20], dest: [1081, 561, 125, 56], delay: 1.94 },
        { from: [46], to: [493], at: [1080, 332, 127, 20], dest: [1081, 623, 125, 78], delay: 1.94 },
        { from: [138], to: [495], at: [1218, 288, 127, 20], dest: [1219, 561, 125, 56], delay: 2.13 },
        { from: [139], to: [496], at: [1218, 330, 127, 20], dest: [1219, 623, 125, 78], delay: 2.13 },
        { from: [505, 508], to: [555, 558], at: [1357, 335, 83, 44], dest: [1358, 562, 83, 147], delay: 2.33 }
      ],
      skipped: [40, 48, 37, 38, 39, 125, 57, 137, 58, 59, 60, 254, 503, 504, 506, 507],
      route: 'M1113 722 V727 Q1113 736 1103 736 H914 Q902 736 902 747 V761'
    }
  ];
  const both = (fn: Curve): Curve => t => Math.max(fn(t - early), fn(t - late));
  const on = (u: number, begin: number) => span(u, begin, begin + .36, 8.08, 8.48);
  shade([85, 90, 291, 43], t => 1 - ramp(t, cost - .3, cost + .2));
  shade([747, 94, 27, 44], t => span(t, mid, mid + .35, late, late + .35));
  shade([747, 138, 26, 584], t => .12);
  shade([88, 336, 286, 51], t => span(t, mid - .15, mid + .16, mid + .56, mid + .95));
  shade([88, 387, 286, 203], t => span(t, mid + .05, mid + .47, late - .1, late + .28));
  ring([91, 391, 279, 195], t => span(t, mid + .05, mid + .47, late - .1, late + .28));
  shade([88, 590, 286, 51], t => span(t, mid + .61, mid + .98, late, late + .32));
  trace('M230 340 V382', mid - .13, mid + .39, red);
  trace('M230 595 V637', mid + .87, late + .11, red);
  for (const { start: s, taskY, x, w, center, images, records, skipped, route } of rounds) {
    const local = (fn: Curve): Curve => t => fn(t - s);
    const active = local(u => on(u, 0));
    shade([88, taskY - 4, 286, 203], active);
    ring([91, taskY, 279, 195], active);
    shade([x - 1, 91, w + 1, 45], active);
    shade([x - 1, 136, w + 1, 259], local(u => on(u, 0) * (1 - .7 * ramp(u, 2.2, 3.72))));
    ring([x, 100, w, 294], local(u => span(u, 0, .36, 1.34, 1.94)));
    shade([x - 1, 395, w + 1, 60], local(u => span(u, 1, 1.35, 3.46, 4.1)));
    ring([center - 97, 408, 194, 34], local(u => span(u, 1.1, 1.43, 2.98, 3.54)), red, 2, 4, 10);
    shade([x - 1, 455, w + 1, 269], local(u => on(u, 1.99) * (1 - .36 * ramp(u, 5.32, 6.16))));
    ring([x, 457, w, 264], local(u => span(u, 3.19, 3.57, 4.19, 4.68)));
    images.forEach(([from, to], i) => {
      const begin = s + 1.68 + i * .185;
      moveRecord(from, to, begin, begin + 1.05);
    });
    const otherRows = skipped.map(source);
    tracks.push(t => {
      const alpha = 1 - .84 * span(t - s, 1.24, 1.69, 3.27, 3.9);
      otherRows.forEach(row => opacity(row, alpha));
    });
    records.forEach(row => selectLine(row, s + row.delay));
    trace(route, s + 4.08, s + 4.95, blue);
    trace('M1466 765 H1535', s + 5.92, s + 6.42, purple);
    trace('M1626 786 V805', s + 6.6, s + 7.06, purple);
  }

  // Both decisions use the same input and output path.
  shade([390, 724, 1075, 34], both(u => on(u, 4.03)));
  shade([390, 758, 326, 95], both(u => on(u, 3.78)));
  shade([716, 758, 49, 95], both(u => on(u, 4.28)));
  shade([765, 758, 308, 95], both(u => on(u, 4.57)));
  shade([1073, 758, 50, 95], both(u => on(u, 4.99)));
  shade([1123, 758, 342, 95], both(u => on(u, 5.17)));
  for (const [x, w, begin] of [[400, 305, 3.78], [774, 289, 4.57], [1134, 317, 5.17]]) {
    ring([x, 764, w, 62], both(u => span(u, begin, begin + .31, begin + .64, begin + 1)), blue, 2, 5, 10);
  }
  ring([391, 742, 1071, 107], both(u => span(u, 5.56, 5.91, 6.22, 6.62)), blue, 1, 4);
  shade([1465, 736, 70, 57], both(u => on(u, 5.84)));
  shade([1535, 736, 189, 52], both(u => on(u, 6.15)));
  shade([1535, 788, 189, 15], both(u => on(u, 6.53)));
  shade([1535, 803, 189, 55], both(u => on(u, 6.85)));
  ring([1538, 744, 175, 41], both(u => span(u, 6.12, 6.44, 6.72, 7)), purple);
  ring([1538, 806, 174, 40], both(u => span(u, 6.86, 7.17, 8.08, 8.42)), pine);
  shade([1476, 90, 303, 81], t => ramp(t, cost, cost + .34));
  shade([1476, 443, 303, 9], t => ramp(t, cost, cost + .34));
  for (const [y, begin, arrowId, percentId] of [[175, cost, 63, 453], [456, latency, 459, 466]]) {
    shade([1476, y - 4, 303, 272], t => ramp(t, begin, begin + .42));
    ring([1484, y, 283, 262], t => span(t, begin, begin + .41, begin + 1.53, begin + 1.9), pine, 3, 4);
    const arrow = source(arrowId).querySelector('[data-swoosh]')!, percent = source(percentId);
    const [width, height, body, tip] = arrow.getAttribute('data-swoosh')!.split(' ').map(Number);
    let previous = 1;
    tracks.push(t => {
      const intro = 1 - ramp(t, early, early + .38);
      const p = t < begin ? 1 : ramp(t, begin + .30, begin + 1.23);
      const shown = Math.max(intro, ramp(t, begin + .32, begin + .52));
      opacity(arrow, shown);
      opacity(percent, Math.max(intro, ramp(t, begin + 1.23, begin + 1.43)));
      const fraction = reduced.matches ? 1 : p;
      if (previous === fraction) return;
      arrow.setAttribute('d', swooshPath(width, height, body, tip, fraction));
      previous = fraction;
    });
  }

  function current(t: number): [string, string, number] {
    if (t < early || t >= end - .35) return ['SKIM', 'Overview', 0];
    if (t >= cost) return ['Task cost', t < latency ? 'Input Tokens' : 'Wall-Clock Latency', 3];
    if (t >= mid && t < late) return ['Mid', 'Task progress', -1];
    const second = t >= late, u = t - (second ? late : early);
    const name = u < 1.10 ? 'Full History' : u < 3.22 ? 'SKIM Select' : u < 3.78 ? 'SKIM Context' :
      u < 4.57 ? 'Stable Prefix' : u < 5.17 ? 'Selected History' : u < 6.12 ? 'Current Observation' :
        u < 6.86 ? 'Agent' : 'Next Action';
    return [second ? 'Late' : 'Early', name, second ? 2 : 1];
  }

  // The overview remains in place on small screens while the lower window follows the active step.
  function magnify(t: number, compact: boolean) {
    const active = t >= early && t < end - .35;
    if (focus.hasAttribute('data-active') !== active) focus.toggleAttribute('data-active', active);
    if (!active || !compact) return;
    let bounds;
    if (t >= cost) bounds = [1473, t < latency ? 162 : 444, 308, 286];
    else if (t >= mid && t < late) bounds = [75, 378, 312, 223];
    else {
      const { x, w, start } = rounds[t >= late ? 1 : 0], u = t - start;
      if (u < 3.86) {
        const p = reduced.matches ? Number(u >= 2.5) : ramp(u, 1.55, 3.25);
        bounds = [x - 10, 90 + p * 324, w + 20, 322];
      } else if (u < 6.09) {
        const p = reduced.matches ? Number(u >= 5.16) : ramp(u, 4.15, 5.69);
        bounds = [379 + 378 * p, 717, 712, 142];
      } else bounds = [1464, 729, 266, 134];
    }
    const value = bounds.join(' ');
    if (focus.getAttribute('viewBox') === value) return;
    focus.setAttribute('viewBox', value);
    for (const [key, v] of Object.entries(box(bounds))) focusCrop.setAttribute(key, String(v));
  }

  return {
    magnify,
    draw(time: number, compact: boolean) {
      tracks.forEach(track => track(time));
      magnify(time, compact);
      return current(time);
    },
  };
}

const displayTime = (t: number) => '0:' + String(Math.floor(t)).padStart(2, '0');

export function mountMethodFigure(root: HTMLElement) {
  const host = root.querySelector<HTMLElement>('#method-figure')!;
  const reader = host.querySelector<HTMLElement>('figure')!;
  const svg = reader.querySelector<SVGSVGElement>('.method-scene')!;
  const loading = reader.querySelector<HTMLElement>('.method-loading')!;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  drawSourceScene(svg).then(scene => {
    const sequence = createSequence(scene, reader.querySelector<SVGSVGElement>('.method-focus')!, reduced);
    const play = reader.querySelector<HTMLButtonElement>('[data-figure-play]')!;
    const buttons = reader.querySelectorAll<HTMLButtonElement>('.chapters button');
    const seek = reader.querySelector<HTMLInputElement>('.scrub input')!;
    const clock = reader.querySelector('.scrub span')!;
    const stage = reader.querySelector('.figure-stage b')!;
    const detail = reader.querySelector('.figure-stage span')!;
    const expand = reader.querySelector<HTMLButtonElement>('[data-figure-expand]')!;
    const dialog = host.querySelector<HTMLDialogElement>('dialog')!;
    let time = 0, last = 0, frame = 0;
    let running = false, visible = false, compact = reader.clientWidth <= 710;
    let playWhenVisible = true;
    let activeIndex = 0;

    function render() {
      const [round, name, index] = sequence.draw(time, compact);
      seek.value = time.toFixed(2);
      const stamp = displayTime(time) + ' / ' + displayTime(end);
      if (clock.textContent !== stamp) clock.textContent = stamp;
      if (stage.textContent !== round) stage.textContent = round;
      if (detail.textContent !== ' · ' + name) detail.textContent = ' · ' + name;
      if (activeIndex !== index) {
        buttons.forEach((button, i) => button.setAttribute('aria-pressed', String(i === index)));
        activeIndex = index;
      }
    }

    function tick(now: number) {
      if (!running || !reader.isConnected) return;
      if (last) time = Math.min(end, time + (now - last) / 1000);
      last = now;
      render();
      if (time >= end) {
        playWhenVisible = false;
        run(false);
      } else frame = requestAnimationFrame(tick);
    }

    function run(on: boolean) {
      cancelAnimationFrame(frame);
      last = 0;
      running = on;
      play.querySelector('span')!.textContent = on ? 'Pause' : time >= end ? 'Replay' : 'Play';
      play.querySelector('path')!.setAttribute('d', on ? pauseIcon : playIcon);
      if (on && !document.hidden) frame = requestAnimationFrame(tick);
    }

    function seekTo(position: number, playAfter: boolean) {
      playWhenVisible = playAfter;
      time = position;
      render();
      run(playAfter);
    }

    function syncPlayback() {
      const allowed = visible && !document.hidden && !reduced.matches && root.dataset.motion !== 'paused';
      run(playWhenVisible && allowed);
    }

    play.addEventListener('click', () => seekTo(time >= end ? 0 : time, !running));
    buttons.forEach((button, i) => button.addEventListener('click', () => seekTo(chapters[i][1], i !== 0)));
    seek.addEventListener('input', () => seekTo(seek.valueAsNumber, false));
    expand.addEventListener('click', () => {
      if (dialog.open) { dialog.close(); return; }
      host.style.minHeight = host.offsetHeight + 'px';
      dialog.append(reader);
      dialog.showModal();
      expand.setAttribute('aria-label', 'Close expanded figure');
      expand.querySelector('path')!.setAttribute('d', closeIcon);
      expand.focus({ preventScroll: true });
    });
    dialog.addEventListener('close', () => {
      host.prepend(reader);
      host.style.removeProperty('min-height');
      expand.setAttribute('aria-label', 'Expand figure');
      expand.querySelector('path')!.setAttribute('d', expandIcon);
      expand.focus({ preventScroll: true });
    });

    new ResizeObserver(([entry]) => {
      compact = entry.contentRect.width <= 710;
      sequence.magnify(time, compact);
    }).observe(reader);
    if ('IntersectionObserver' in window) {
      // Wait for a clear view, then tolerate small scrolls and the mobile detail window opening.
      const startRatio = .6, pauseRatio = .1;
      new IntersectionObserver(([entry]) => {
        if (entry.intersectionRatio >= startRatio) visible = true;
        else if (entry.intersectionRatio < pauseRatio) visible = false;
        else return;
        syncPlayback();
      }, { threshold: [0, pauseRatio, startRatio], rootMargin: '-70px 0px 0px' }).observe(reader);
    }
    document.addEventListener('visibilitychange', syncPlayback);
    new MutationObserver(syncPlayback).observe(root, { attributes: true, attributeFilter: ['data-motion'] });
    loading.hidden = true;
    reader.querySelectorAll('button,input').forEach(control => control.removeAttribute('disabled'));
    render();
  }).catch(error => {
    loading.textContent = 'The figure could not load. Reload the page to try again.';
    console.error(error);
  });
}
