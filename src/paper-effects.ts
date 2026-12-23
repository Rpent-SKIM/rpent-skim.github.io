import { clamp } from './site-motion';
import './paper-effects.css';

const quiet = matchMedia('(prefers-reduced-motion: reduce)');
const smooth = (value: number) => {
  const t = clamp(value);
  return t * t * (3 - 2 * t);
};

// A small, soft noise stamp shared by the four chapter rules.
function makeMist() {
  const stamp = document.createElement('canvas');
  const width = stamp.width = 192, height = stamp.height = 90;
  const context = stamp.getContext('2d')!;
  const field = context.createImageData(width, height);
  const grid = Float32Array.from({ length: 128 * 128 }, Math.random);
  const at = (x: number, y: number) => grid[(x & 127) + ((y & 127) << 7)];
  function noise(x: number, y: number) {
    const left = Math.floor(x), top = Math.floor(y), u = smooth(x - left), v = smooth(y - top);
    return (at(left, top) * (1 - u) + at(left + 1, top) * u) * (1 - v)
      + (at(left, top + 1) * (1 - u) + at(left + 1, top + 1) * u) * v;
  }
  for (let j = 0; j < height; j++) for (let i = 0; i < width; i++) {
    const x = i / width, y = j / height, k = 4 * (j * width + i);
    const u = x * 7, v = y * 6 + 1.8 * noise(x * 4, y * 2) + .6 * Math.sin(x * 8);
    const amount = noise(u, v) * .56 + noise(u * 2.4, v * 2.4) * .26 + noise(u * 6, v * 6) * .13 + noise(u * 14, v * 14) * .05;
    const falloff = Math.pow(Math.sin(x * Math.PI) * Math.sin(y * Math.PI), 1.55);
    field.data[k] = 38 + amount * 38;
    field.data[k + 1] = 76 + amount * 44;
    field.data[k + 2] = 134 + amount * 68;
    field.data[k + 3] = 255 * falloff * smooth((amount - .29) / .46);
  }
  context.putImageData(field, 0, 0);
  return stamp;
}

let mist: HTMLCanvasElement | undefined;

// The temporary flex item uses the original rule's dimensions. Restore the
// CSS gradient as soon as the particles settle, including on an early exit.
function gather(title: HTMLElement) {
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const rule = document.createElement('span');
  rule.className = 'chapter-rule';
  rule.setAttribute('aria-hidden', 'true');
  rule.append(canvas);
  title.classList.add('forming-rule');
  title.append(rule);
  let frame = 0, start: number | undefined;
  function finish() {
    cancelAnimationFrame(frame);
    rule.remove();
    title.classList.remove('forming-rule');
  }

  const { width, height } = rule.getBoundingClientRect();
  if (width < 2) { finish(); return; }
  const dpr = Math.min(2, devicePixelRatio || 1);
  canvas.width = Math.ceil(width * dpr);
  canvas.height = Math.ceil(108 * dpr);
  ctx.scale(dpr, dpr);
  const colors = getComputedStyle(title);
  const ink = colors.getPropertyValue('--lagoon').trim();
  const palette = [ink, colors.getPropertyValue('--ocean'), colors.getPropertyValue('--jade'), '#679fc9', '#696eae'];
  const fog = mist ??= makeMist();
  const edge = ctx.createLinearGradient(0, 0, width, 0);
  const rim = Math.min(.14, 52 / width);
  edge.addColorStop(0, 'transparent');
  edge.addColorStop(rim, 'black');
  edge.addColorStop(1 - rim, 'black');
  edge.addColorStop(1, 'transparent');
  const factor = Math.min(1, .46 + width / 950);
  const random = Math.random, tau = Math.PI * 2;
  const count = Math.round(1.5 * width);
  const seeds = Array.from({ length: count }, (_, i) => {
    const dest = i / count, t = dest * tau;
    const curve = Math.sin(t * 1.7 + 1.4) * 10 + Math.sin(t * 3.2) * 4;
    return {
      dest, color: palette[i % palette.length], drift: (random() - .5) * 106 * factor,
      high: (curve + (random() + random() + random() - 1.5) * 33) * factor,
      angle: random() * tau, radius: .35 + random() ** 3 * 1.04, alpha: .4 + .6 * random(),
      wait: .07 * random() + .16 * Math.abs(dest - .5), speed: .51 + .26 * random(),
    };
  });
  const streams = Array.from({ length: Math.max(6, Math.ceil(width / 48)) }, (_, i) => ({
    x: (i + .4) / Math.max(6, Math.ceil(width / 48)), phase: random() * tau,
    length: (130 + random() * 164) * factor, dir: random() > .5 ? 1 : -1,
  }));

  const paint = (now: number) => {
    start ??= now;
    const t = clamp((now - start) / 1390);
    if (t >= 1 || quiet.matches || document.hidden) { finish(); return; }
    ctx.clearRect(0, 0, width, 108);
    const appear = smooth(t / .17), spread = 1 - smooth((t - .09) / .8);
    ctx.globalAlpha = appear * (1 - smooth((t - .66) / .32)) * .27;
    for (const f of streams) {
      const x = f.x * width + Math.sin(f.phase + t * 3.9) * 29 * spread;
      const y = 54 + (13 * Math.sin(f.x * 10 + t * 3.6) + 10 * f.dir) * spread * factor;
      const h = factor * (60 * spread + 3);
      ctx.drawImage(fog, x - f.length / 2, y - h / 2, f.length, h);
    }
    for (const p of seeds) {
      const u = smooth((t - p.wait) / p.speed), s = 1 - u;
      if (s < .001) continue;
      const theta = p.angle + t * 5;
      const x = p.dest * width + s * (p.drift + Math.cos(theta) * 12);
      const y = 54 + s * (p.high + Math.sin(theta + p.dest * 12) * 6 * factor);
      ctx.fillStyle = p.color;
      ctx.globalAlpha = appear * p.alpha * (.76 + .24 * Math.sin(theta * 2)) * (1 - smooth((u - .88) / .12));
      ctx.beginPath();
      ctx.arc(x, y, p.radius * (.62 + .38 * s), 0, tau);
      ctx.fill();
    }
    ctx.globalCompositeOperation = 'destination-in';
    ctx.globalAlpha = 1;
    ctx.fillStyle = edge;
    ctx.fillRect(0, 0, width, 108);
    ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = ink;
    for (let x = 0; x < width; x += 2) {
      const ratio = x / width;
      const wave = .48 + .13 * Math.abs(ratio - .5) + .045 * Math.sin(ratio * 12);
      const fade = ratio < .45 ? 1 - .65 * ratio / .45 : .35 * (1 - ratio) / .55;
      ctx.globalAlpha = smooth((t - wave) / .34) * fade;
      ctx.fillRect(x, 54 - height / 2, 2, height);
    }
    frame = requestAnimationFrame(paint);
  };
  frame = requestAnimationFrame(paint);
  return finish;
}

function watchRules(root: HTMLElement) {
  const visible = new Map<Element, (() => void) | undefined>();
  const observer = new IntersectionObserver(entries => {
    for (const { target, isIntersecting, intersectionRatio } of entries) {
      if (!isIntersecting) {
        visible.get(target)?.();
        visible.delete(target);
      } else if (intersectionRatio >= .48 && !visible.has(target) && !quiet.matches) {
        target.closest('.enter')?.classList.add('is-in');
        visible.set(target, gather(target as HTMLElement));
      }
    }
  }, { threshold: [0, .48] });
  root.querySelectorAll('#overview-title, #method-title, #experiments-title, #citation-title')
    .forEach(title => observer.observe(title));
  quiet.addEventListener('change', () => visible.forEach(stop => stop?.()));
}

// Only split glyphs during the flip, preserving the font's normal kerning at rest.
function watchTitles(root: HTMLElement) {
  const launch = new Map<Element, () => void>();
  const observer = new IntersectionObserver(entries => {
    for (const { target, isIntersecting, intersectionRatio } of entries) {
      if (!isIntersecting || intersectionRatio < .68) continue;
      observer.unobserve(target);
      const parent = target.closest('.enter');
      const delay = parent && !parent.classList.contains('is-in') ? 260 : 150;
      parent?.classList.add('is-in');
      setTimeout(launch.get(target)!, delay);
    }
  }, { threshold: .68, rootMargin: '0px 0px -4% 0px' });

  for (const title of root.querySelectorAll<HTMLElement>('#overview .part > h3, #experiments .experiment-group-title')) {
    const label = title.textContent!.trim();
    const text = document.createElement('span');
    text.className = 'turn-type';
    text.textContent = label;
    title.replaceChildren(text);
    const count = label.replace(/\s/g, '').length;
    const step = Math.min(39, 470 / Math.max(1, count - 1));
    const faces = document.createElement('span');
    faces.className = 'turn-faces';
    faces.setAttribute('aria-hidden', 'true');
    let index = 0;
    for (const part of label.split(/(\s+)/)) {
      if (!part.trim()) { faces.append(part); continue; }
      const word = document.createElement('span');
      word.className = 'turn-word';
      for (const ch of part) {
        const letter = document.createElement('span');
        const face = document.createElement('span');
        face.textContent = ch;
        letter.className = 'turn-letter';
        letter.dataset.face = ch;
        letter.style.setProperty('--phase', Math.round(step * index++) + 'ms');
        letter.append(face);
        word.append(letter);
      }
      faces.append(word);
    }
    function roll() {
      if (faces.isConnected || quiet.matches || document.hidden) return;
      text.append(faces);
      text.classList.add('rolling');
      setTimeout(() => {
        text.classList.remove('rolling');
        faces.remove();
      }, Math.ceil(step * (count - 1)) + 365);
    }
    let lastX = 0, lastY = 0;
    function hover(event: PointerEvent) {
      if (event.pointerType === 'touch') return;
      if (event.type === 'pointermove' && Math.hypot(event.clientX - lastX, event.clientY - lastY) <= 3) return;
      lastX = event.clientX;
      lastY = event.clientY;
      roll();
    }
    text.addEventListener('pointerenter', hover);
    text.addEventListener('pointermove', hover);
    text.addEventListener('pointerdown', event => { if (event.pointerType === 'touch') roll(); });
    launch.set(title, roll);
    observer.observe(title);
  }
}

function focusPassages(root: HTMLElement) {
  const passages = '#paper-abstract-text, .glance-intro p, .method-intro, .evaluation .section-intro';
  for (const paragraph of root.querySelectorAll<HTMLElement>(passages)) {
    const phrases = paragraph.querySelectorAll<HTMLElement>('strong, [data-film-jump], [data-figure-selection]');
    if (!phrases.length) continue;
    // Keep the original links and buttons, including their activation handlers.
    for (const node of [...paragraph.childNodes]) {
      if (node.nodeType !== Node.TEXT_NODE || !node.textContent?.trim()) continue;
      const span = document.createElement('span');
      node.replaceWith(span);
      span.append(node);
    }
    paragraph.classList.add('focus-copy');
    let active: HTMLElement | undefined, timeout: number | undefined;
    function focus(item?: HTMLElement) {
      clearTimeout(timeout);
      if (active === item) return;
      active?.classList.remove('lit');
      item?.classList.add('lit');
      active = item;
      paragraph.classList.toggle('has-focus', !!item);
    }
    for (const item of phrases) {
      item.addEventListener('pointerenter', e => { if (e.pointerType !== 'touch') focus(item); });
      item.addEventListener('pointerleave', e => { if (e.pointerType !== 'touch' && active === item) focus(); });
      item.addEventListener('focus', () => { if (item.matches(':focus-visible')) focus(item); });
      item.addEventListener('blur', () => focus());
      item.addEventListener('pointerdown', e => {
        if (e.pointerType !== 'touch') return;
        focus(item);
        timeout = window.setTimeout(() => focus(), 1200);
      });
      item.addEventListener('pointercancel', () => focus());
    }
  }
}

function trackCards(root: HTMLElement) {
  for (const card of root.querySelectorAll<HTMLButtonElement>('.robot-tabs [role=tab]')) {
    // Measure a stationary grid cell so the moving face can't feed back into the tilt.
    const slot = document.createElement('div');
    slot.className = 'task-slot';
    slot.setAttribute('role', 'presentation');
    card.replaceWith(slot);
    slot.append(card);
    let frame = 0, tip: PointerEvent;
    const reset = () => {
      cancelAnimationFrame(frame);
      frame = 0;
      card.classList.remove('tracking');
      for (const key of ['--rx', '--ry', '--mx', '--my', '--foil-x']) card.style.removeProperty(key);
    };
    const update = () => {
      frame = 0;
      if (quiet.matches) return;
      const box = slot.getBoundingClientRect();
      const x = clamp((tip.clientX - box.left) / box.width), y = clamp((tip.clientY - box.top) / box.height);
      card.style.setProperty('--rx', (0.5 - y) * 15 + 'deg');
      card.style.setProperty('--ry', (x - .5) * 20 + 'deg');
      card.style.setProperty('--mx', x * 100 + '%');
      card.style.setProperty('--my', y * 100 + '%');
      card.style.setProperty('--foil-x', (91 - 82 * x) + '%');
      card.classList.add('tracking');
    };
    function track(event: PointerEvent) {
      tip = event;
      if (!frame) frame = requestAnimationFrame(update);
    }
    slot.addEventListener('pointerenter', track);
    slot.addEventListener('pointermove', track);
    slot.addEventListener('pointerleave', reset);
    slot.addEventListener('pointercancel', reset);
    slot.addEventListener('pointerup', e => { if (e.pointerType === 'touch') reset(); });
    quiet.addEventListener('change', reset);
  }
}

export function mountPaperEffects(root: HTMLElement) {
  if ('IntersectionObserver' in window) {
    watchRules(root);
    watchTitles(root);
  }
  focusPassages(root);
  trackCards(root);
}
