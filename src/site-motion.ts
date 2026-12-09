import './motion.css';
import { createTabletopScene } from './tabletop';
import { tabletopBeats } from './tabletop-beats';
import { createStageLibrary } from './stage-library';
import { createMemoryFlow } from './memory-flow';

export type SceneImage = { full: string; thumbnail: string };
type Draw = (time: number, delta: number) => void;
export type MotionRuntime = ReturnType<typeof createMotionRuntime>;

export const clamp = (value: number, low = 0, high = 1) => Math.max(low, Math.min(high, value));
const smooth = (value: number) => { const t = clamp(value); return t * t * (3 - 2 * t); };

function createMotionRuntime(root: HTMLElement) {
  const preference = matchMedia('(prefers-reduced-motion: reduce)');
  const button = root.querySelector<HTMLButtonElement>('#motion-toggle')!;
  const source = document.createElement('canvas');
  const render = createTabletopScene(source, 1);
  const frames = new Map<number, HTMLCanvasElement>();
  const watched = new Map<Element, { draw: Draw; visible: boolean }>();
  let userPaused = false;
  let request = 0;
  let previous = 0;
  let time = 0;

  function tick(now: number) {
    request = 0;
    const delta = previous ? Math.min(.08, (now - previous) / 1000) : 0;
    if (previous && now - previous < 32 && !paused()) { request = requestAnimationFrame(tick); return; }
    previous = now;
    if (!paused()) time += delta;
    watched.forEach(item => { if (item.visible) item.draw(time, paused() ? 0 : delta); });
    if (!paused() && [...watched.values()].some(item => item.visible)) request = requestAnimationFrame(tick);
  }
  function paused() { return userPaused || preference.matches || document.hidden || !observer; }
  function refresh() { if (!request) { previous = 0; request = requestAnimationFrame(tick); } }
  function updatePreference() {
    root.dataset.motion = paused() ? 'paused' : 'running';
    button.textContent = userPaused ? 'Resume motion' : preference.matches || !observer ? 'Motion reduced' : 'Pause motion';
    button.setAttribute('aria-pressed', String(userPaused || preference.matches || !observer));
    button.disabled = preference.matches || !observer;
    refresh();
  }
  const observer = typeof IntersectionObserver === 'undefined' ? null : new IntersectionObserver(entries => {
    entries.forEach(entry => {
      const item = watched.get(entry.target);
      if (item) item.visible = entry.isIntersecting;
    });
    refresh();
  }, { rootMargin: '60px 0px' });
  button.addEventListener('click', () => { userPaused = !userPaused; updatePreference(); });
  preference.addEventListener?.('change', updatePreference);
  document.addEventListener('visibilitychange', updatePreference);
  updatePreference();

  return {
    get reduced() { return preference.matches || !observer; },
    get paused() { return paused(); },
    refresh,
    watch(element: Element, draw: Draw) {
      watched.set(element, { draw, visible: !observer });
      observer?.observe(element);
      // The initial frame also provides a complete static view when observers are unavailable.
      draw(time, 0);
    },
    frame(position: number) {
      const key = Math.round(clamp(position, 0, 9) * 30);
      let frame = frames.get(key);
      if (!frame) {
        render(key / 30);
        frame = document.createElement('canvas');
        frame.width = 820;
        frame.height = 420;
        frame.getContext('2d')!.drawImage(source, 0, 0);
        frames.set(key, frame);
        if (frames.size > 16) frames.delete(frames.keys().next().value!);
      }
      return frame;
    },
  };
}

function createObservationStrip(root: HTMLElement, motion: MotionRuntime) {
  const host = root.querySelector<HTMLElement>('.observation-strip')!;
  const track = host.querySelector<HTMLElement>('.strip-track')!;
  const cards = [2, 4, 5, 6, 7, 8].map(stage => {
    const element = document.createElement('div');
    element.className = 'observation-card';
    element.innerHTML = `<canvas class="strip-live" width="410" height="210" aria-hidden="true"></canvas><canvas class="strip-snapshot" width="410" height="210" aria-hidden="true"></canvas><span class="observation-age"></span><strong>${tabletopBeats[stage].name}</strong>`;
    track.append(element);
    return {
      element, stage, captured: -1, lastFrame: -1,
      live: element.querySelector<HTMLCanvasElement>('.strip-live')!.getContext('2d')!,
      snapshot: element.querySelector<HTMLCanvasElement>('.strip-snapshot')!.getContext('2d')!,
      age: element.querySelector<HTMLElement>('.observation-age')!,
    };
  });
  let offset = 0;
  let lastScroll = scrollY;
  let velocity = 0;
  motion.watch(host, (time, delta) => {
    const width = clamp(host.clientWidth * .27, 240, 420);
    const gap = width * .055;
    const length = cards.length * (width + gap);
    velocity += (Math.min(80, Math.abs(scrollY - lastScroll)) * 5 - velocity) * (1 - Math.exp(-delta / .25));
    lastScroll = scrollY;
    offset = (offset + (34 + velocity) * delta) % length;
    track.style.height = `${width * 420 / 820}px`;
    cards.forEach((card, index) => {
      const x = ((index * (width + gap) + offset) % length) - width - gap;
      card.element.style.width = `${width}px`;
      card.element.style.transform = `translate3d(${x}px,0,0)`;
      if (x + width < 0 || x > host.clientWidth) return;
      if (Math.floor(time * 8) !== card.lastFrame) {
        card.live.drawImage(motion.frame(card.stage + (time % 3.6) / 3.6), 0, 0, 410, 210);
        card.lastFrame = Math.floor(time * 8);
      }
      const crossed = x + width > host.clientWidth / 2;
      if (!crossed) {
        card.captured = -1;
        card.age.textContent = '';
        card.element.style.setProperty('--cut', '100%');
        return;
      }
      if (card.captured < 0) {
        card.captured = time;
        card.snapshot.drawImage(card.live.canvas, 0, 0);
      }
      card.element.style.setProperty('--cut', `${clamp((host.clientWidth / 2 - x) / width) * 100}%`);
      card.age.textContent = `observed ${(time - card.captured).toFixed(1)} s ago`;
    });
  });
}

function createGlyphs(root: HTMLElement, motion: MotionRuntime) {
  const hash = (value: number) => { const wave = Math.sin(value * 127.1 + 311.7) * 43758.5453; return wave - Math.floor(wave); };
  ['method', 'context', 'results'].forEach((id, index) => {
    const icon = index + 1;
    const header = root.querySelector<HTMLElement>(`#${id} .section-head`)!;
    const canvas = document.createElement('canvas');
    canvas.width = 360; canvas.height = 240;
    canvas.className = 'particle-glyph';
    canvas.setAttribute('aria-hidden', 'true');
    header.append(canvas);
    header.classList.add('has-glyph');
    const template = document.createElement('canvas');
    template.width = 60; template.height = 40;
    const ink = template.getContext('2d')!;
    ink.strokeStyle = '#fff'; ink.fillStyle = '#fff'; ink.lineWidth = 2;
    if (icon === 0) {
      ink.beginPath(); ink.arc(30, 22, 13, 0, Math.PI * 2); ink.stroke();
      ink.fillRect(26, 3, 8, 3); ink.fillRect(29, 6, 2, 4);
    } else if (icon === 1) {
      [[10, 15], [26, 8], [42, 18]].forEach(([x, y]) => { ink.strokeRect(x, y, 9, 12); });
      ink.beginPath(); ink.moveTo(19, 21); ink.lineTo(26, 14); ink.moveTo(35, 14); ink.lineTo(42, 24); ink.stroke();
    } else {
      [10, 23, 36, 49].forEach((x, index) => ink.fillRect(x, 32 - (index + 1) * 6, 6, (index + 1) * 6));
      ink.fillRect(7, 34, 50, 1);
    }
    const pixels = ink.getImageData(0, 0, 60, 40).data;
    const cells: { x: number; y: number; x0: number; y0: number; delay: number }[] = [];
    for (let y = 0; y < 40; y++) for (let x = 0; x < 60; x++) {
      if (pixels[(y * 60 + x) * 4 + 3] < 100) continue;
      const index = y * 60 + x;
      const radius = Math.sqrt(-2 * Math.log(Math.max(.0001, hash(index + 1)))) * 90;
      const angle = hash(index + 2) * Math.PI * 2;
      cells.push({ x: x * 6, y: y * 6, x0: 180 + Math.cos(angle) * radius, y0: 120 + Math.sin(angle) * radius, delay: hash(index + 3) * .24 });
    }
    const context = canvas.getContext('2d')!;
    let progress = 0;
    motion.watch(header, (time, delta) => {
      const top = canvas.getBoundingClientRect().top;
      const goal = motion.reduced ? 1 : clamp((innerHeight * .95 - top) / Math.max(1, innerHeight * .6));
      progress += (goal - progress) * (delta ? 1 - Math.exp(-delta / .14) : 1);
      context.clearRect(0, 0, 360, 240);
      context.fillStyle = '#f5f5f7';
      for (let index = 0; index < 180; index++) {
        const flicker = hash(index + Math.floor(time * 2) * 53);
        if (flicker < .65) continue;
        context.globalAlpha = (.08 + flicker * .1) * (1 - progress * .6);
        context.fillRect(Math.floor(hash(index) * 60) * 6, Math.floor(hash(index + 9) * 40) * 6, 3, 3);
      }
      cells.forEach((cell, index) => {
        const p = smooth((progress - cell.delay) / (1 - cell.delay));
        const x = cell.x0 + (cell.x - cell.x0) * p;
        const y = cell.y0 + (cell.y - cell.y0) * p;
        context.fillStyle = index % 11 === 0 ? '#ffb3a1' : '#f5f5f7';
        context.globalAlpha = .35 + p * .6;
        context.fillRect(x, y, 1.5 + p * 2, 1.5 + p * 2);
        if (p > 0 && p < .95) {
          context.strokeStyle = '#3fd6c4'; context.globalAlpha = .1 * Math.sin(p * Math.PI);
          context.beginPath(); context.moveTo(cell.x0, cell.y0); context.lineTo(x, y); context.stroke();
        }
      });
      if (icon === 0 && progress > .9) {
        const angle = time / 6 * Math.PI * 2 - Math.PI / 2;
        context.globalAlpha = progress;
        context.strokeStyle = '#ffb3a1'; context.lineWidth = 3;
        context.beginPath(); context.moveTo(180, 132); context.lineTo(180 + Math.cos(angle) * 55, 132 + Math.sin(angle) * 55); context.stroke();
      }
      context.globalAlpha = 1;
      canvas.dataset.progress = progress.toFixed(2);
    });
  });
}

function createComposition(root: HTMLElement, motion: MotionRuntime) {
  const host = root.querySelector<HTMLElement>('.context-compose')!;
  const first = host.querySelector<HTMLElement>('.compose-prefix')!;
  const second = host.querySelector<HTMLElement>('.compose-history')!;
  const output = host.querySelector<HTMLElement>('.compose-output')!;
  const plus = host.querySelector<HTMLElement>('.compose-plus')!;
  let elapsed = 0;
  let started = false;
  function replay() {
    elapsed = motion.paused ? 2.6 : 0; started = true;
    host.classList.remove('compose-hit');
    motion.refresh();
  }
  root.querySelector('#compose-replay')!.addEventListener('click', replay);
  motion.watch(host, (_time, delta) => {
    if (!started && delta) { started = true; elapsed = 0; }
    if (started) elapsed += delta;
    const progress = motion.reduced || !started ? 1 : clamp(elapsed / 2.6);
    const approach = Math.pow(clamp(progress / .4), 1.5);
    const opening = smooth((progress - .4) / .2);
    const vertical = host.clientWidth < 600;
    const distance = (vertical ? host.clientHeight : host.clientWidth) * (.44 - approach * .22 + opening * .08);
    [first, second].forEach((element, index) => {
      const direction = index === 0 ? -1 : 1;
      element.style.transform = `translate(-50%,-50%) translate${vertical ? 'Y' : 'X'}(${distance * direction}px) rotate(${direction * (1 - approach) * 6}deg) scale(${.8 + approach * .2})`;
      element.style.opacity = String(1 - opening);
    });
    output.style.clipPath = vertical ? `inset(${(1 - opening) * 50}% 0 round 12px)` : `inset(0 ${(1 - opening) * 50}% round 12px)`;
    output.style.visibility = opening ? 'visible' : 'hidden';
    output.classList.toggle('is-composed', opening > .8);
    plus.style.opacity = String((1 - approach) * .8);
    if (progress >= .4 && progress < 1) host.classList.add('compose-hit');
    host.dataset.phase = progress >= 1 ? 'complete' : progress < .4 ? 'approaching' : 'merging';
  });
}

function createReveals(root: HTMLElement, motion: MotionRuntime) {
  if (typeof IntersectionObserver === 'undefined') return;
  const observer = new IntersectionObserver(entries => entries.forEach(entry => {
    if (!entry.isIntersecting) return;
    entry.target.classList.add('is-revealed');
    observer.unobserve(entry.target);
    if (entry.target.matches('.results')) {
      entry.target.querySelectorAll<HTMLElement>('dd').forEach(number => {
        const final = number.textContent!;
        const match = final.match(/^([−+]?)(\d+(?:\.\d+)?)(.*)$/);
        if (!match || final.includes('→') || motion.reduced || motion.paused) return;
        const initial = performance.now();
        const precision = match[2].includes('.') ? 1 : 0;
        function frame(now: number) {
          const progress = motion.paused ? 1 : clamp((now - initial) / 1100);
          number.textContent = match![1] + (Number(match![2]) * (1 - Math.pow(1 - progress, 3))).toFixed(precision) + match![3];
          if (progress < 1) requestAnimationFrame(frame);
          else number.textContent = final;
        }
        requestAnimationFrame(frame);
      });
    }
  }), { threshold: .16 });
  root.querySelectorAll<HTMLElement>('.section-head h2, .results').forEach(element => {
    if (element.matches('h2')) {
      const sentences = element.textContent!.match(/[^.]+\.?/g) ?? [];
      element.textContent = '';
      sentences.forEach((sentence, index) => {
        const line = document.createElement('span');
        line.className = 'reveal-line';
        const text = document.createElement('span');
        text.textContent = sentence.trim() + ' ';
        text.style.setProperty('--line-index', String(index));
        line.append(text); element.append(line);
      });
    }
    element.classList.add('scroll-reveal');
    observer.observe(element);
  });
}

export function createSiteMotion(root: HTMLElement, images: SceneImage[]) {
  root.querySelectorAll<HTMLImageElement>('[data-motion-image]').forEach(image => { image.src = images[Number(image.dataset.motionImage)].full; });
  const motion = createMotionRuntime(root);
  createObservationStrip(root, motion);
  createGlyphs(root, motion);
  createComposition(root, motion);
  createReveals(root, motion);
  createStageLibrary(root, images, motion);
  const updateMemoryFlow = createMemoryFlow(root, images, motion);

  const preview = root.querySelector<HTMLImageElement>('#memory-image')!;
  const glitch = root.querySelector<HTMLCanvasElement>('#memory-glitch')!;
  const context = glitch.getContext('2d')!;
  let glitchRequest = 0;
  let selectedRecord = -1;
  preview.addEventListener('load', () => {
    cancelAnimationFrame(glitchRequest);
    if (motion.reduced || motion.paused) { glitch.hidden = true; return; }
    const snapshot = document.createElement('canvas');
    snapshot.width = 820; snapshot.height = 420;
    const copy = snapshot.getContext('2d')!;
    copy.filter = 'grayscale(.85) contrast(1.3) brightness(1.2)';
    copy.drawImage(preview, 0, 0, 820, 420);
    const pixels = copy.getImageData(0, 0, 820, 420);
    const original = new Uint8ClampedArray(pixels.data);
    for (let y = 0; y < 420; y++) for (let x = 0; x < 820; x++) {
      const index = (y * 820 + x) * 4;
      const red = (y * 820 + Math.min(819, x + 4)) * 4;
      const blue = (y * 820 + Math.max(0, x - 4)) * 4;
      pixels.data[index] = original[red];
      pixels.data[index + 2] = original[blue + 2];
    }
    copy.putImageData(pixels, 0, 0);
    const start = performance.now();
    glitch.hidden = false;
    function frame(now: number) {
      const progress = clamp((now - start) / 650);
      context.clearRect(0, 0, 820, 420);
      context.globalAlpha = 1 - progress;
      for (let y = 0; y < 420; y += 14) {
        const shift = Math.sin(y * 3.1 + now * .07) * 22 * (1 - progress);
        context.drawImage(snapshot, 0, y, 820, Math.min(14, 420 - y), shift, y, 820, Math.min(14, 420 - y));
        context.fillStyle = y % 28 === 0 ? '#ffb3a122' : '#3fd6c422';
        context.fillRect(shift, y, 820, 1);
      }
      if (progress < 1 && !motion.paused) glitchRequest = requestAnimationFrame(frame);
      else { glitch.hidden = true; context.globalAlpha = 1; }
    }
    glitchRequest = requestAnimationFrame(frame);
  });
  return {
    memoryChanged(record: number) {
      if (record === selectedRecord) return;
      selectedRecord = record;
      const screen = preview.parentElement!;
      screen.classList.remove('memory-pop');
      void screen.offsetWidth;
      screen.classList.add('memory-pop');
    },
    syncReplay(step: number, windowSize: number, complete: boolean) {
      updateMemoryFlow(step, windowSize, complete);
    },
  };
}
