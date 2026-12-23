// Night-theme previews: ?theme=a paints a still star field behind the whole page; ?theme=b needs no script.
(function sky() {
  if (!document.documentElement.classList.contains('theme-a')) return;
  if (!document.body) { document.addEventListener('DOMContentLoaded', sky, { once: true }); return; }
  const cv = document.createElement('canvas');
  cv.id = 'night-sky';
  cv.setAttribute('aria-hidden', 'true');
  document.body.prepend(cv);
  const g = cv.getContext('2d');
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  // fixed seed so the sky is the same on every visit
  let seed = 7;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const tints = ['232,238,251', '200,221,245', '178,166,238', '136,165,224'];
  const stars = [...Array(420)].map(() => ({
    x: rnd(), y: rnd(), r: rnd() < .06 ? 1.3 : .45 + rnd() * .55,
    a: .25 + Math.pow(rnd(), 2) * .65, depth: .015 + rnd() * .05, c: tints[Math.floor(rnd() * tints.length)],
  }));
  let w = 0, h = 0, dpr = 1, queued = false;
  function draw() {
    queued = false;
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.clearRect(0, 0, w, h);
    const s = still ? 0 : scrollY;
    for (const st of stars) {
      const y = ((st.y * h - s * st.depth) % h + h) % h;
      g.fillStyle = `rgba(${st.c},${st.a})`;
      g.beginPath(); g.arc(st.x * w, y, st.r, 0, Math.PI * 2); g.fill();
    }
  }
  function size() {
    dpr = Math.min(2, devicePixelRatio || 1); w = innerWidth; h = innerHeight;
    cv.width = w * dpr; cv.height = h * dpr; draw();
  }
  addEventListener('resize', size);
  if (!still) addEventListener('scroll', () => { if (!queued) { queued = true; requestAnimationFrame(draw); } }, { passive: true });
  size();
})();
