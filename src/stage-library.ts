import { intervals } from './tabletop-memory';
import { tabletopBeats } from './tabletop-beats';
import { clamp, type MotionRuntime, type SceneImage } from './site-motion';

export function createStageLibrary(root: HTMLElement, images: SceneImage[], motion: MotionRuntime) {
  const stacks = root.querySelector<HTMLElement>('#stage-stacks')!;
  const ringHost = root.querySelector<HTMLElement>('#stage-ring')!;
  const ring = ringHost.querySelector<HTMLElement>('.stage-ring')!;
  const preview = document.createElement('canvas');
  preview.width = 410; preview.height = 210;
  preview.className = 'ring-live-preview';
  const previewContext = preview.getContext('2d')!;

  const dialog = document.createElement('dialog');
  dialog.className = 'stage-viewer';
  dialog.setAttribute('aria-labelledby', 'viewer-title');
  dialog.innerHTML = `<div class="viewer-content">
    <header><div><span class="eyebrow">Illustrative task replay</span><h3 id="viewer-title"></h3></div><button type="button" class="button" data-viewer-close aria-label="Close stage player">✕</button></header>
    <canvas class="viewer-scene" width="820" height="420" aria-label="Animated tabletop stage"></canvas>
    <p class="viewer-detail"></p>
    <div class="viewer-controls"><button type="button" class="button" data-viewer-prev aria-label="Previous stage">←</button><button type="button" class="button primary" data-viewer-play>Ⅱ Pause</button><span class="counter viewer-time"></span><button type="button" class="button" data-viewer-next aria-label="Next stage">→</button></div>
    </div><canvas class="viewer-genie" aria-hidden="true"></canvas>`;
  root.append(dialog);
  const screen = dialog.querySelector<HTMLCanvasElement>('.viewer-scene')!;
  const screenContext = screen.getContext('2d')!;
  const genie = dialog.querySelector<HTMLCanvasElement>('.viewer-genie')!;
  const genieContext = genie.getContext('2d')!;
  const playButton = dialog.querySelector<HTMLButtonElement>('[data-viewer-play]')!;
  const timeLabel = dialog.querySelector<HTMLElement>('.viewer-time')!;
  let origin: HTMLElement | null = null;
  let stage = 0;
  let fraction = 0;
  let playing = false;
  let playerRequest = 0;
  let genieRequest = 0;
  let previous = 0;
  let lastPlayerPaint = -1;
  let savedOverflow = '';
  let transitioning = false;

  function paint() {
    screenContext.drawImage(motion.frame(stage + fraction), 0, 0);
    timeLabel.textContent = `${(fraction * 3.6).toFixed(1)} / 3.6 s`;
    playButton.textContent = playing ? 'Ⅱ Pause' : fraction >= 1 ? '↻ Replay' : '▶ Play';
    playButton.setAttribute('aria-label', playing ? 'Pause stage replay' : 'Play stage replay');
  }
  function advance(now: number) {
    playerRequest = 0;
    if (!dialog.open || !playing || document.hidden) { previous = 0; return; }
    if (previous) fraction = Math.min(1, fraction + Math.min(80, now - previous) / 3600);
    previous = now;
    if (Math.floor(now / 80) !== lastPlayerPaint || fraction >= 1) {
      lastPlayerPaint = Math.floor(now / 80);
      if (fraction >= 1) playing = false;
      paint();
    }
    if (playing) playerRequest = requestAnimationFrame(advance);
  }
  function runPlayer() { previous = 0; if (!playerRequest && playing) playerRequest = requestAnimationFrame(advance); }
  function select(index: number) {
    stage = (index + tabletopBeats.length) % tabletopBeats.length;
    fraction = 0;
    dialog.dataset.stage = String(stage);
    dialog.querySelector('#viewer-title')!.textContent = tabletopBeats[stage].name;
    dialog.querySelector('.viewer-detail')!.textContent = tabletopBeats[stage].action;
    paint(); runPlayer();
  }

  function morph(closing: boolean, done: () => void) {
    cancelAnimationFrame(genieRequest);
    const tile = origin?.getBoundingClientRect();
    const player = screen.getBoundingClientRect();
    if (motion.reduced || !tile || tile.width < 1 || player.width < 1 || tile.bottom < 0 || tile.top > innerHeight) { done(); return; }
    const snapshot = document.createElement('canvas');
    snapshot.width = screen.width; snapshot.height = screen.height;
    snapshot.getContext('2d')!.drawImage(screen, 0, 0);
    const ratio = Math.min(2, devicePixelRatio || 1);
    genie.width = Math.round(innerWidth * ratio); genie.height = Math.round(innerHeight * ratio);
    genieContext.setTransform(ratio, 0, 0, ratio, 0, 0);
    dialog.classList.add('viewer-morphing');
    transitioning = true;
    const start = performance.now();
    const duration = closing ? 560 : 520;
    function frame(now: number) {
      const progress = clamp((now - start) / duration);
      const t = closing ? progress : 1 - progress;
      genieContext.clearRect(0, 0, innerWidth, innerHeight);
      let previousY = player.top;
      for (let index = 0; index <= 200; index++) {
        const strip = index / 200;
        const near = tile!.top > player.top ? strip : 1 - strip;
        const p = clamp(t * 1.85 - .85 * (1 - near));
        const easing = p * p * (3 - 2 * p);
        const y = player.top + strip * player.height + (tile!.top + strip * tile!.height - player.top - strip * player.height) * easing;
        const x = player.left + (tile!.left - player.left) * easing;
        const width = player.width + (tile!.width - player.width) * easing;
        if (index > 0) genieContext.drawImage(snapshot, 0, (index - 1) / 200 * 420, 820, 420 / 200, x, Math.min(y, previousY), width, Math.abs(y - previousY) + .75);
        previousY = y;
      }
      if (progress < 1) genieRequest = requestAnimationFrame(frame);
      else {
        genieRequest = 0;
        transitioning = false;
        dialog.classList.remove('viewer-morphing');
        done();
      }
    }
    genieRequest = requestAnimationFrame(frame);
  }
  function open(index: number, from: HTMLElement) {
    origin = from;
    savedOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    if (typeof dialog.showModal === 'function') dialog.showModal();
    else dialog.setAttribute('open', '');
    playing = !motion.reduced && !motion.paused;
    select(index);
    morph(false, () => dialog.querySelector<HTMLButtonElement>('[data-viewer-close]')!.focus({ preventScroll: true }));
  }
  function close() {
    if (!dialog.open || transitioning) return;
    playing = false;
    cancelAnimationFrame(playerRequest); playerRequest = 0;
    morph(true, () => {
      if (typeof dialog.close === 'function') dialog.close();
      else dialog.removeAttribute('open');
      document.body.style.overflow = savedOverflow;
      origin?.focus({ preventScroll: true });
    });
  }
  dialog.querySelector('[data-viewer-close]')!.addEventListener('click', close);
  dialog.addEventListener('cancel', event => { event.preventDefault(); close(); });
  dialog.addEventListener('click', event => { if (event.target === dialog) close(); });
  dialog.addEventListener('keydown', event => {
    if (event.key === 'ArrowLeft') { event.preventDefault(); select(stage - 1); }
    if (event.key === 'ArrowRight') { event.preventDefault(); select(stage + 1); }
  });
  dialog.querySelector('[data-viewer-prev]')!.addEventListener('click', () => select(stage - 1));
  dialog.querySelector('[data-viewer-next]')!.addEventListener('click', () => select(stage + 1));
  playButton.addEventListener('click', () => {
    playing = !playing;
    if (fraction >= 1) fraction = 0;
    paint(); runPlayer();
  });
  document.addEventListener('visibilitychange', () => { if (!document.hidden) runPlayer(); });

  stacks.innerHTML = `<div class="stage-piles">${intervals.map((interval, sequence) => `
    <button class="stage-pile" type="button" data-sequence="${sequence}" aria-expanded="false">
      <span class="pile-cards">${Array.from({ length: Math.min(4, interval.end - interval.first) }, (_, index) => `<img src="${images[interval.first + index].full}" alt="" style="--pile-index:${index};--pile-angle:${[-7, 4, -2, 1][index]}deg">`).join('')}</span>
      <strong>${interval.name}</strong><span>${interval.end - interval.first} stages</span>
    </button>`).join('')}</div>
    <div class="stage-deal" hidden><div class="deal-header"><button class="button" type="button" data-deal-back>← All sequences</button><h3></h3></div><div class="stage-deal-grid"></div></div>`;
  const deal = stacks.querySelector<HTMLElement>('.stage-deal')!;
  const piles = stacks.querySelector<HTMLElement>('.stage-piles')!;
  const grid = stacks.querySelector<HTMLElement>('.stage-deal-grid')!;
  const back = stacks.querySelector<HTMLButtonElement>('[data-deal-back]')!;
  let currentPile: HTMLButtonElement | null = null;
  let dealBusy = false;
  function onPile(rect: DOMRect, pile: DOMRect, index: number) {
    return `translate(${pile.left + pile.width / 2 - rect.left - rect.width / 2}px,${pile.top + pile.height / 2 - rect.top - rect.height / 2}px) scale(${pile.width / Math.max(1, rect.width)}) rotate(${[-7, 4, -2, 1][index % 4]}deg)`;
  }
  stacks.querySelectorAll<HTMLButtonElement>('[data-sequence]').forEach(button => button.addEventListener('click', () => {
    if (dealBusy || currentPile) return;
    dealBusy = true; currentPile = button;
    const interval = intervals[Number(button.dataset.sequence)];
    const pile = button.querySelector('.pile-cards')!.getBoundingClientRect();
    grid.innerHTML = '';
    deal.querySelector('h3')!.textContent = interval.name;
    for (let index = interval.first; index < interval.end; index++) {
      const tile = document.createElement('button');
      tile.type = 'button'; tile.className = 'stage-card'; tile.dataset.libraryStage = String(index);
      tile.innerHTML = `<img src="${images[index].full}" alt=""><strong>${tabletopBeats[index].name}</strong><span>${(index * 3.6).toFixed(1)} s</span>`;
      tile.addEventListener('click', () => open(index, tile));
      grid.append(tile);
    }
    deal.hidden = false;
    stacks.classList.add('deal-open');
    piles.inert = true;
    button.setAttribute('aria-expanded', 'true');
    const cards = [...grid.querySelectorAll<HTMLElement>('.stage-card')];
    cards.forEach((card, index) => { card.style.transform = onPile(card.getBoundingClientRect(), pile, index); card.style.opacity = '0'; });
    void grid.offsetWidth;
    cards.forEach((card, index) => {
      card.style.transition = motion.reduced ? 'none' : `transform .78s cubic-bezier(.25,1.18,.4,1) ${index * 18}ms, opacity .3s ease ${index * 18}ms`;
      card.style.transform = ''; card.style.opacity = '1';
    });
    setTimeout(() => { dealBusy = false; back.focus({ preventScroll: true }); }, motion.reduced ? 0 : 900);
  }));
  back.addEventListener('click', () => {
    if (dealBusy || !currentPile) return;
    dealBusy = true;
    const source = currentPile;
    const pile = source.querySelector('.pile-cards')!.getBoundingClientRect();
    grid.querySelectorAll<HTMLElement>('.stage-card').forEach((card, index) => {
      card.style.transition = motion.reduced ? 'none' : `transform .52s cubic-bezier(.45,0,.15,1) ${index * 35}ms, opacity .4s ease`;
      card.style.transform = onPile(card.getBoundingClientRect(), pile, index); card.style.opacity = '0';
    });
    setTimeout(() => {
      deal.hidden = true; grid.innerHTML = ''; stacks.classList.remove('deal-open');
      piles.inert = false;
      source.setAttribute('aria-expanded', 'false'); source.focus({ preventScroll: true });
      currentPile = null; dealBusy = false;
    }, motion.reduced ? 0 : 700);
  });

  const tiles = tabletopBeats.map((beat, index) => {
    const tile = document.createElement('button');
    tile.type = 'button'; tile.className = 'stage-ring-tile'; tile.dataset.ringStage = String(index);
    tile.innerHTML = `<img src="${images[index].full}" alt="" draggable="false"><strong>${beat.name}</strong><span class="ring-shade"></span>`;
    ring.append(tile);
    tile.addEventListener('click', event => { if (dragMoved && event.detail > 0) { event.preventDefault(); return; } open(index, tile); });
    return tile;
  });
  let rotation = 0;
  let velocity = 0;
  let target: number | null = null;
  let dragging = false;
  let dragMoved = false;
  let lastX = 0;
  let startX = 0;
  let lastPointerTime = 0;
  let lastRingPaint = -1;
  let front = -1;
  let hovered = false;
  let view = 'stacks';
  function turn(direction: number) {
    target = Math.round(rotation / 40) * 40 + direction * 40;
    if (motion.paused) { rotation = target; target = null; }
    motion.refresh();
  }
  root.querySelectorAll<HTMLButtonElement>('[data-ring-turn]').forEach(button => button.addEventListener('click', () => turn(Number(button.dataset.ringTurn))));
  ringHost.addEventListener('pointerdown', event => {
    if (event.button !== 0 || (event.target as HTMLElement).closest('.ring-tools')) return;
    dragging = true; dragMoved = false; lastX = startX = event.clientX; lastPointerTime = performance.now(); target = null; velocity = 0;
  });
  ringHost.addEventListener('pointermove', event => {
    if (!dragging) return;
    const now = performance.now();
    const movement = event.clientX - lastX;
    if (Math.abs(event.clientX - startX) > 6) {
      dragMoved = true;
      if (!ringHost.hasPointerCapture(event.pointerId)) ringHost.setPointerCapture(event.pointerId);
    }
    rotation += movement * .25;
    velocity = movement / Math.max(1, now - lastPointerTime) * 250;
    lastX = event.clientX; lastPointerTime = now;
    ringHost.classList.toggle('is-dragging', dragMoved);
    motion.refresh();
  });
  const release = () => { dragging = false; ringHost.classList.remove('is-dragging'); };
  ringHost.addEventListener('pointerup', release);
  addEventListener('pointerup', release);
  ringHost.addEventListener('lostpointercapture', release);
  ringHost.addEventListener('pointercancel', () => { release(); velocity = 0; });
  ringHost.addEventListener('pointerenter', () => { hovered = true; });
  ringHost.addEventListener('pointerleave', () => { hovered = false; });
  ringHost.addEventListener('keydown', event => {
    if ((event.key === 'ArrowLeft' || event.key === 'ArrowRight') && !(event.target as HTMLElement).closest('.ring-tools')) {
      event.preventDefault(); turn(event.key === 'ArrowLeft' ? -1 : 1);
    }
  });
  root.querySelectorAll<HTMLButtonElement>('[data-library-view]').forEach(button => button.addEventListener('click', () => {
    if (dealBusy) return;
    view = button.dataset.libraryView!;
    root.querySelectorAll('[data-library-view]').forEach(control => control.setAttribute('aria-pressed', String(control === button)));
    stacks.hidden = view !== 'stacks'; ringHost.hidden = view !== 'ring';
    motion.refresh();
  }));
  motion.watch(ringHost, (time, delta) => {
    if (view !== 'ring') return;
    const width = Math.max(320, ringHost.clientWidth);
    const cardWidth = clamp(width * .22, 145, 260);
    const radius = (cardWidth + 20) * tiles.length / (Math.PI * 2);
    if (!dialog.open && !dragging) {
      if (target !== null) {
        rotation += (target - rotation) * (1 - Math.exp(-delta / .14));
        if (Math.abs(target - rotation) < .1) { rotation = target; target = null; }
      } else if (Math.abs(velocity) > .5) { rotation += velocity * delta; velocity *= Math.exp(-delta / .42); }
      else if (!hovered && !ringHost.contains(document.activeElement)) rotation += delta * 8;
    }
    ring.style.transform = `translateZ(${-radius}px) rotateX(-5deg) rotateY(${rotation}deg)`;
    let nearest = 180;
    const previousFront = front;
    tiles.forEach((tile, index) => {
      const angle = index * 40;
      tile.style.width = `${cardWidth}px`;
      tile.style.transform = `translate(-50%,-50%) rotateY(${angle}deg) translateZ(${radius}px)`;
      const facing = ((angle + rotation) % 360 + 540) % 360 - 180;
      tile.style.setProperty('--ring-shade', String((1 - Math.max(0, Math.cos(facing / 180 * Math.PI))) * .8));
      tile.tabIndex = Math.abs(facing) < 95 ? 0 : -1;
      tile.classList.toggle('is-front', Math.abs(facing) < 20);
      if (Math.abs(facing) < nearest) { nearest = Math.abs(facing); front = index; }
    });
    if (front >= 0 && (front !== previousFront || Math.floor(time * 6) !== lastRingPaint) && !dialog.open) {
      tiles[front].append(preview);
      previewContext.drawImage(motion.frame(front + (time % 3.6) / 3.6), 0, 0, 410, 210);
      lastRingPaint = Math.floor(time * 6);
    }
    ringHost.dataset.rotation = rotation.toFixed(1);
  });
}
