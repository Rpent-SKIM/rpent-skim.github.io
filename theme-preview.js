// Night-theme preview (?theme=night): a still star field behind the page body, with a meteor every so often.
(function sky() {
  if (!document.documentElement.classList.contains('theme-night')) return;
  if (!document.body) { document.addEventListener('DOMContentLoaded', sky, { once: true }); return; }
  const cv = document.createElement('canvas');
  cv.id = 'night-sky';
  cv.setAttribute('aria-hidden', 'true');
  document.body.prepend(cv);
  const g = cv.getContext('2d');
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // fixed seed so the sky is the same on every visit; mostly white stars, some blue, a few red
  let seed = 7;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const tint = () => { const u = rnd(); return u < .62 ? '236,240,250' : u < .86 ? '143,190,255' : '255,128,150'; };
  const stars = [...Array(460)].map(() => ({
    x: rnd(), y: rnd(), r: rnd() < .05 ? 1.35 : .4 + rnd() * .6,
    a: .22 + Math.pow(rnd(), 2) * .7, depth: .015 + rnd() * .05, c: tint(),
  }));

  let w = 0, h = 0, dpr = 1, queued = false, meteor = null;
  function drawStars() {
    const s = still ? 0 : scrollY;
    for (const st of stars) {
      const y = ((st.y * h - s * st.depth) % h + h) % h;
      g.fillStyle = `rgba(${st.c},${st.a})`;
      g.beginPath(); g.arc(st.x * w, y, st.r, 0, Math.PI * 2); g.fill();
    }
  }
  function drawMeteor(now) {
    const m = meteor, t = (now - m.t0) / m.dur;
    if (t >= 1) { meteor = null; return; }
    const head = Math.min(1, t * 1.25), fade = t < .75 ? 1 : 1 - (t - .75) / .25;
    const hx = m.x + m.dx * head, hy = m.y + m.dy * head;
    const tx = hx - m.dx * .28, ty = hy - m.dy * .28;
    const grad = g.createLinearGradient(tx, ty, hx, hy);
    grad.addColorStop(0, `rgba(${m.c},0)`);
    grad.addColorStop(1, `rgba(${m.c},${.85 * fade})`);
    g.save(); g.shadowColor = `rgba(${m.c},${.8 * fade})`; g.shadowBlur = 8;
    g.strokeStyle = grad; g.lineWidth = 1.6; g.lineCap = 'round';
    g.beginPath(); g.moveTo(tx, ty); g.lineTo(hx, hy); g.stroke();
    g.fillStyle = `rgba(255,255,255,${.95 * fade})`;
    g.beginPath(); g.arc(hx, hy, 1.6, 0, Math.PI * 2); g.fill(); g.restore();
  }
  function frame(now) {
    queued = false;
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.clearRect(0, 0, w, h);
    drawStars();
    if (meteor) { drawMeteor(now); if (meteor) request(); }
  }
  function request() { if (!queued) { queued = true; requestAnimationFrame(frame); } }
  function size() {
    dpr = Math.min(2, devicePixelRatio || 1); w = innerWidth; h = innerHeight;
    cv.width = w * dpr; cv.height = h * dpr; request();
  }
  // a meteor every 5-12 s, from the upper part of the screen, falling down and to one side
  function launch() {
    if (!document.hidden) {
      const left = Math.random() < .5, len = Math.min(w, h) * (.28 + Math.random() * .22), ang = (18 + Math.random() * 22) * Math.PI / 180;
      meteor = {
        x: w * (left ? .15 + Math.random() * .45 : .4 + Math.random() * .45), y: h * Math.random() * .4,
        dx: (left ? 1 : -1) * Math.cos(ang) * len, dy: Math.sin(ang) * len,
        dur: 900 + Math.random() * 500, t0: performance.now(), c: Math.random() < .7 ? '190,215,255' : '255,170,185',
      };
      request();
    }
    setTimeout(launch, 5000 + Math.random() * 7000);
  }
  addEventListener('resize', size);
  if (!still) {
    addEventListener('scroll', request, { passive: true });
    setTimeout(launch, 2500);
  }
  size();
})();
