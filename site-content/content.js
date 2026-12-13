const Ze = ["Vision", "Plan", "Action", "Experience"], Je = [
  ["Vision", "Dock marker", 0.96, 0.88],
  ["Plan", "Use the east aisle", 0.91, 0.64, 0.7],
  ["Action", "Alignment failed", 0.9, 0.98],
  ["Experience", "Retry from the side", 0.84],
  ["Vision", "Repeated aisle view", 0.4, 0.08],
  ["Action", "Small pose correction", 0.19, 0.12],
  ["Plan", "Continue forward", 0.45, 0.09, 0.12],
  ["Experience", "Generic approach", 0.22],
  ["Vision", "Gauge state changed", 0.93, 0.95],
  ["Action", "Latch confirmed", 0.87, 0.94],
  ["Plan", "Verify the latch", 0.87, 0.53, 0.74],
  ["Vision", "Repeated gauge view", 0.55, 0.06],
  ["Experience", "Check before moving", 0.72],
  ["Action", "Hold position", 0.18, 0.09],
  ["Plan", "Read the current state", 0.68, 0.15, 0.11],
  ["Vision", "Final confirmation", 0.73, 0.66]
], _ = [
  { end: 6, label: "Navigate to the dock" },
  { end: 8, label: "Recover from misalignment" },
  { end: 11, label: "Verify the equipment state" },
  { end: 14, label: "Confirm the latch" },
  { end: 16, label: "Decide what to do next" }
];
function Qe([t, , e, s = 0, o = 0]) {
  return t === "Vision" || t === "Action" ? (e + s) / 2 : t === "Plan" ? (e + s + e * o) / 3 : e;
}
const ne = Je.map((t, e) => ({ id: e, modality: t[0], title: t[1], value: Qe(t) })), et = 0.6;
function Ie(t, e = et) {
  const s = /* @__PURE__ */ new Set();
  for (const o of Ze) {
    const a = t.filter((r) => r.modality === o).sort((r, b) => b.value - r.value || b.id - r.id), n = a.reduce((r, b) => r + b.value, 0);
    let i = 0;
    for (const r of a)
      if (s.add(r.id), i += r.value, e < 1 && n > 0 && i >= n * e) break;
  }
  return s;
}
const Pe = 4, tt = 0.85, xe = 0.9, at = 1.6, oe = 3.4, st = 2.6, Fe = [
  { name: "Full", pick: (t) => new Set(t.map((e) => e.id)) },
  { name: "Sliding window", pick: (t) => new Set(t.slice(-Pe).map((e) => e.id)) },
  { name: "SKIM", pick: (t) => Ie(t) }
], ot = ne.length, nt = `<div class="panel request-demo" data-playing="false">
  <div class="glance-steps" aria-hidden="true">${_.map((t, e) => `<i data-step="${e}"></i>`).join("")}<button class="glance-replay" type="button" data-request-replay aria-label="Replay">↻</button></div>
  <div class="glance-rows">${Fe.map((t, e) => `
    <div class="glance-row" data-row="${e}">
      <span class="glance-name">${t.name}</span>
      <ol class="glance-track" aria-label="${t.name}: records in original order">${ne.map((s) => `<li data-id="${s.id}" data-state="none"${s.value >= tt ? ' data-key="true"' : ""} title="${s.id + 1} · ${s.modality} · ${s.title}"></li>`).join("")}</ol>
      <span class="glance-size"><i style="--k:0"></i><b data-count>0</b></span>
    </div>`).join("")}
  </div>
  <div class="glance-legend" aria-hidden="true"><span><i class="kept"></i>sent</span><span><i class="dropped"></i>left out</span><span><i class="key"></i>high score</span></div>
  <p class="glance-status" data-request-status role="status" aria-live="polite" aria-atomic="true"></p>
</div>`;
function rt(t, e) {
  const s = t.querySelector(".request-demo"), o = [...s.querySelectorAll(".glance-row")], a = o.map((h) => [...h.querySelectorAll("li")]), n = [...s.querySelectorAll("[data-step]")], i = s.querySelector("[data-request-status]");
  let r = 0, b = 0, y = "";
  function l() {
    var L;
    const h = _[r].end, f = ((L = _[r - 1]) == null ? void 0 : L.end) ?? 0, m = b >= xe ? h : f + Math.min(h - f, Math.floor(b / xe * (h - f + 1))), $ = b >= at, x = `${r}-${m}-${$}`;
    if (x === y) return;
    y = x;
    const w = ne.slice(0, h);
    n.forEach((c, p) => c.dataset.on = String(p <= r)), Fe.forEach((c, p) => {
      const u = c.pick($ ? w : ne.slice(0, f));
      a[p].forEach((S, M) => {
        const q = M >= m ? "none" : !$ && M >= f ? "new" : u.has(M) ? "kept" : "dropped";
        S.dataset.state !== q && (S.style.setProperty("--d", `${$ && M < h ? M * 28 : 0}ms`), S.dataset.state = q);
      });
      const g = u.size;
      o[p].querySelector(".glance-size i").style.setProperty("--k", String(g / ot)), o[p].querySelector("[data-count]").textContent = String(g);
    }), $ && (i.textContent = `Request ${r + 1} of ${_.length}: Full sends ${w.length} records, sliding window ${Math.min(Pe, w.length)}, SKIM ${Ie(w).size}.`);
  }
  const k = () => {
    r = _.length - 1, b = oe, l();
  };
  s.querySelector("[data-request-replay]").addEventListener("click", () => {
    r = 0, b = 0, y = "", l(), e.refresh();
  }), e.reduced ? k() : l(), e.watch(s, (h, f) => {
    if (e.reduced) {
      (b < oe || r < _.length - 1) && k();
      return;
    }
    if (!f) return;
    b += f;
    const m = r === _.length - 1;
    b >= (m ? oe + st : oe) && (r = m ? 0 : r + 1, b = 0), s.dataset.playing = "true", l();
  });
}
const ae = (t) => {
  const e = Math.floor(t * 10 + 1e-3);
  return `${Math.floor(e / 600)}:${(e % 600 / 10).toFixed(1).padStart(4, "0")}`;
};
function Oe(t, e, s, o) {
  var b;
  if (typeof IntersectionObserver > "u") return;
  let a = !1, n = !1;
  const i = new IntersectionObserver((y) => {
    a = y.some((l) => l.isIntersecting && l.intersectionRatio >= 0.35), r();
  }, { threshold: 0.35, rootMargin: "-70px 0px 0px" });
  function r() {
    var y;
    n || !a || document.hidden || t.closest("[hidden]") || s.disabled || s.getAttribute("aria-pressed") === "true" || e.some((l) => l.readyState < 1 || l.error) || ((y = document.querySelector("#motion-toggle")) == null ? void 0 : y.getAttribute("aria-pressed")) !== "true" && (n = !0, i.disconnect(), o());
  }
  e.forEach((y) => {
    y.addEventListener("loadedmetadata", r), y.addEventListener("play", () => {
      n = !0, i.disconnect();
    }, { once: !0 });
  }), document.addEventListener("visibilitychange", r), (b = document.querySelector("#motion-toggle")) == null || b.addEventListener("click", () => queueMicrotask(r)), i.observe(e[0]);
}
const je = `
  <div class="replay-video-retry" data-video-retry hidden>
    <p class="replay-note" role="status">A recording could not load.</p>
    <button class="button" type="button">Reload video</button>
  </div>`;
function Be(t, e, s) {
  const o = t.querySelector("[data-video-retry]");
  function a() {
    o.hidden = !e.some((n) => n.error);
  }
  e.forEach((n) => {
    n.addEventListener("error", () => {
      s(), a();
    }), n.addEventListener("loadedmetadata", a);
  }), o.querySelector("button").addEventListener("click", () => {
    s();
    const n = String(Date.now());
    for (const i of e.filter((r) => r.error)) {
      const r = new URL(i.src);
      r.searchParams.set("reload", n), i.preload = "metadata", i.src = r.href;
    }
    a();
  }), a();
}
const ue = 208, he = 122, it = 65, lt = 48, U = 8, ct = Array.from(
  { length: Math.ceil(he / U) },
  (t, e) => Array.from({ length: ue / U }, (s, o) => {
    const a = o * U, n = e * U, i = (e * 37 + o * 17) % 43 / 42;
    return {
      x: a,
      y: n,
      height: Math.min(U, he - n),
      delay: (1 - a / ue) * 0.26 + i * 0.18,
      driftX: 12 + i * 51,
      driftY: -14 - (e * 19 + o * 29) % 34,
      spark: (e * 3 + o * 7) % 13 === 0
    };
  })
).flat();
function Me(t, e, s) {
  const o = t.getContext("2d");
  o.clearRect(0, 0, t.width, t.height), o.fillStyle = "#7fe9d6";
  const a = (e instanceof HTMLImageElement ? e.naturalWidth : e.width) / ue, n = (e instanceof HTMLImageElement ? e.naturalHeight : e.height) / he;
  for (const i of ct) {
    const r = Math.max(0, (s - i.delay) / (1 - i.delay)), b = r * (0.55 + r * 0.45), y = Math.round(it + i.x + i.driftX * b), l = Math.round(lt + i.y + i.driftY * b), k = 1 - 0.7 * r;
    o.globalAlpha = 1 - r, o.drawImage(e, i.x * a, i.y * n, U * a, i.height * n, y, l, Math.ceil(U * k), Math.ceil(i.height * k)), i.spark && r > 0.06 && (o.globalAlpha = (1 - r) * 0.55, o.fillRect(y, l, Math.ceil(4 * k), Math.ceil(4 * k)));
  }
  o.globalAlpha = 1;
}
const qe = { pending: "Not yet observed", kept: "Included in model input", dropped: "Not included in model input", current: "Latest action, included in model input" };
function dt(t, e, s, o) {
  return `<section class="memory-flow-method" aria-labelledby="replay-memory-${s}">
    <header><h4 id="replay-memory-${s}">${e}</h4><span class="memory-flow-budget"></span><span class="memory-flow-count"></span></header>
    <div class="memory-flow-board" data-phase="timeline">
      <ol class="memory-flow-grid" aria-label="Sampled visual observations in action order">${t.steps.map((a) => `<li class="memory-flow-record" data-state="pending">
        <div class="memory-flow-slot"><img src="${o(a)}" width="208" height="122" alt=""><canvas width="338" height="218" aria-hidden="true" hidden></canvas></div>
        <span class="replay-memory-label">Step ${a}</span></li>`).join("")}</ol>
      <div class="memory-flow-stack" aria-hidden="true" hidden><div class="memory-flow-deck"></div></div>
    </div></section>`;
}
function pt(t, e) {
  const s = t.querySelector(".memory-flow-board"), o = t.querySelector(".memory-flow-stack"), a = t.querySelector(".memory-flow-deck"), n = t.querySelector(".memory-flow-count"), i = t.querySelector(".memory-flow-budget"), r = [...t.querySelectorAll(".memory-flow-record")].map((h) => ({ element: h, image: h.querySelector("img"), canvas: h.querySelector("canvas"), state: "pending" }));
  let b = -1, y = !1, l = 0;
  function k() {
    cancelAnimationFrame(l), r.forEach(({ element: h, canvas: f }) => {
      f.hidden = !0, h.classList.remove("is-dissolving");
    });
  }
  return (h, f, m, $, x, w) => {
    if (b === h && y === $ && !w) return;
    k();
    const L = s.getBoundingClientRect();
    x && (x = L.bottom > 0 && L.top < innerHeight);
    const c = e.requests[h - 1], p = [], u = [];
    if (r.forEach((g, S) => {
      const M = e.steps[S], q = (c == null ? void 0 : c.states[S]) ?? "pending", A = q === "kept" && M === f && !$ ? "current" : q;
      A === "dropped" && (g.state === "kept" || g.state === "current") && g.image.naturalWidth && p.push(g), (A === "kept" || A === "current") && u.push(g), g.state = A, g.element.dataset.state = A, g.element.setAttribute("aria-label", `Action ${M} · ${qe[A]}`), g.element.title = qe[A];
    }), i.textContent = m === void 0 ? "—" : `${m.toLocaleString("en-US")} input tokens`, n.textContent = c ? `${c.images} / ${c.candidates} images sent · ${u.length} / ${r.length} sample cards included` : "Waiting for first request", o.hidden = !$ || !u.length, $ && u.length && !y) {
      const g = a.getBoundingClientRect();
      a.replaceChildren(...u.map(({ image: S }, M) => {
        const q = document.createElement("img");
        q.className = "memory-flow-layer", q.src = S.src, q.alt = "";
        const A = M - (u.length - 1) / 2;
        if (q.style.setProperty("--pile-layer", String(u.length - M)), q.style.setProperty("--pile-rest", `translate(${A * 7}px, ${A * 3}px) rotate(${A * 2}deg)`), x && g.width) {
          const F = S.getBoundingClientRect();
          q.style.setProperty("--pile-start", `translate(${F.left - g.left}px, ${F.top - g.top}px) scale(${F.width / g.width})`), q.style.setProperty("--pile-delay", `${M * 35}ms`), q.classList.add("memory-flow-layer-in");
        }
        return q;
      }));
    } else $ || a.replaceChildren();
    if (s.dataset.phase = o.hidden ? "timeline" : "stack", x && !$ && h > b && p.length) {
      const g = performance.now();
      for (const { element: M, canvas: q, image: A } of p)
        M.classList.add("is-dissolving"), Me(q, A, 0), q.hidden = !1;
      const S = (M) => {
        const q = (M - g) / 520;
        if (q >= 1) {
          k();
          return;
        }
        for (const { canvas: A, image: F } of p) Me(A, F, q);
        l = requestAnimationFrame(S);
      };
      l = requestAnimationFrame(S);
    }
    b = h, y = $;
  };
}
const ut = {
  input: "Input tokens",
  cached: "Cached tokens",
  latency: "Request latency"
}, ht = new Intl.NumberFormat("en", { notation: "compact", maximumFractionDigits: 1 }), mt = new Intl.NumberFormat("en"), He = { time: 0, requests: 0, input: 0, cached: 0, latency: 0 };
function Ee(t, e = !1) {
  const s = e ? Math.floor(t * 10 + 1e-3) / 10 : Math.floor(t);
  return `${Math.floor(s / 60)}:${(s % 60).toFixed(e ? 1 : 0).padStart(e ? 4 : 2, "0")}`;
}
function gt(t, e) {
  let s = He;
  return t.map((o, a) => s = {
    time: e[a],
    requests: a + 1,
    input: s.input + (o.input ?? 0),
    cached: s.cached + (o.cached ?? 0),
    latency: s.latency + (o.latency ?? 0)
  });
}
const Ne = `
  <section class="replay-log-chart" aria-label="Synchronized request log">
    <div class="replay-log-plot">
      <canvas height="180" role="img" aria-label="Cumulative request metrics up to the current video time"></canvas>
      <div class="replay-log-legend"></div>
    </div>
    <div class="replay-log-head">
      <h4>Request log over time</h4>
      <div class="controls" role="group" aria-label="Chart metric">
        ${Object.entries(ut).map(([t, e]) => `<button type="button" data-log-metric="${t}">${e}</button>`).join("")}
      </div>
    </div>
  </section>`;
function ze(t, e, s = "input") {
  const o = t.querySelector("canvas"), a = o.getContext("2d"), n = [...t.querySelectorAll("[data-log-metric]")], i = t.querySelector(".replay-log-plot"), r = t.querySelector(".replay-log-legend"), b = matchMedia("(prefers-reduced-motion: reduce)");
  r.innerHTML = e.map((c) => `<div style="--run-color:${c.color}"><span>${c.name}</span><strong></strong><small></small></div>`).join("");
  const y = [...r.querySelectorAll("div")].map((c) => ({
    element: c,
    value: c.querySelector("strong"),
    caption: c.querySelector("small")
  }));
  let l = s, k = s, h = 0, f, m = e.map(() => 0), $ = e.map(() => !0);
  const x = Math.max(...e.map((c) => c.duration));
  function w() {
    const c = e.map((E, R) => ft(E.points, m[R]));
    if (y.forEach(({ element: E, value: R, caption: T }, I) => {
      E.hidden = !$[I];
      const z = c[I];
      E.dataset.requests = String(z.requests), E.dataset.time = m[I].toFixed(2), R.textContent = l === "latency" ? `${z.latency.toFixed(2)} s` : `${mt.format(z[l])} tokens`, T.textContent = `${z.requests} requests · ${Ee(m[I], !0)}`;
    }), !a || o.clientWidth === 0) return;
    const p = o.clientWidth, u = o.clientHeight, g = window.devicePixelRatio || 1, S = [Math.round(p * g), Math.round(u * g)];
    (o.width !== S[0] || o.height !== S[1]) && (o.width = S[0], o.height = S[1]), a.setTransform(g, 0, 0, g, 0, 0), a.clearRect(0, 0, p, u);
    const M = getComputedStyle(t), q = M.getPropertyValue("--muted").trim() || "#a5a6ba", A = M.getPropertyValue("--line-strong").trim() || "#4a4d62", F = 16, O = u - 45, H = 52, X = p - 15, N = Math.max(1, ...e.map((E) => {
      var R;
      return ((R = E.points.at(-1)) == null ? void 0 : R[l]) ?? 0;
    })), D = (E) => H + (X - H) * E / x, K = (E) => O - (O - F) * E / N;
    a.font = "11px ui-monospace, monospace", a.textBaseline = "middle", a.fillStyle = q, a.strokeStyle = A, a.lineWidth = 1, a.textAlign = "right";
    for (let E = 0; E <= 4; E++) {
      const R = N * E / 4, T = K(R);
      a.beginPath(), a.moveTo(H, T), a.lineTo(X, T), a.stroke(), a.fillText(ht.format(R), H - 8, T);
    }
    a.textAlign = "center";
    const se = p < 420 ? 2 : 4;
    for (let E = 0; E <= se; E++) {
      const R = x * E / se;
      a.fillText(Ee(R), D(R), O + 14);
    }
    a.fillText("Video time", (H + X) / 2, O + 32);
    function C(E) {
      a.beginPath(), a.moveTo(D(E), F), a.lineTo(D(E), O), a.stroke();
    }
    e.forEach((E, R) => {
      if (!$[R]) return;
      const T = Math.max(0, Math.min(m[R], E.duration));
      a.strokeStyle = E.color, a.fillStyle = E.color, a.globalAlpha = 0.33, a.lineWidth = 1, a.setLineDash([3, 4]);
      for (const I of E.cuts ?? []) I <= T && C(I);
      a.setLineDash([]), a.globalAlpha = 0.65, C(T), a.globalAlpha = 1, j(E, T), a.beginPath(), a.arc(D(T), K(c[R][l]), 4, 0, 2 * Math.PI), a.fill();
    });
    function j(E, R) {
      var I, z;
      let T = 0;
      a.lineWidth = 2, a.beginPath(), a.moveTo(H, K(((I = E.points[0]) == null ? void 0 : I.time) === 0 ? E.points[0][l] : 0)), ((z = E.points[0]) == null ? void 0 : z.time) === 0 && (T = E.points[0][l]);
      for (const G of E.points) {
        if (G.time > R + 1e-3) break;
        a.lineTo(D(Math.min(G.time, R)), K(T)), T = G[l], a.lineTo(D(Math.min(G.time, R)), K(T));
      }
      a.lineTo(D(R), K(T)), a.stroke();
    }
  }
  async function L(c, p = !0) {
    var g;
    const u = ++h;
    if (k = c, f == null || f.cancel(), f = void 0, n.forEach((S) => S.setAttribute("aria-pressed", String(S.dataset.logMetric === c))), c === l || !p || b.matches || typeof i.animate != "function" || ((g = document.querySelector("#motion-toggle")) == null ? void 0 : g.getAttribute("aria-pressed")) === "true") {
      l = c, w();
      return;
    }
    try {
      if (f = i.animate([
        { opacity: 1, transform: "translateY(0)" },
        { opacity: 0, transform: "translateY(-8px)" }
      ], { duration: 120, easing: "ease-in", fill: "forwards" }), await f.finished, u !== h) return;
      l = c, w(), f.cancel(), f = i.animate([
        { opacity: 0, transform: "translateY(10px)" },
        { opacity: 1, transform: "translateY(0)" }
      ], { duration: 220, easing: "cubic-bezier(.16,1,.3,1)" }), await f.finished;
    } catch {
      if (u !== h) return;
      l = c, w();
    }
    u === h && (f == null || f.cancel(), f = void 0);
  }
  return n.forEach((c) => c.addEventListener("click", () => {
    L(c.dataset.logMetric);
  })), b.addEventListener("change", () => {
    L(k, !1);
  }), typeof ResizeObserver < "u" && new ResizeObserver(w).observe(o), L(l, !1), (c, p = $) => {
    m = c, $ = p, w();
  };
}
function ft(t, e) {
  for (let s = t.length - 1; s >= 0; s--)
    if (t[s].time <= e + 1e-3) return t[s];
  return He;
}
const Y = ["Full History", "SKIM"], me = new Intl.NumberFormat("en-US"), Ae = (t) => `${t.toFixed(2)} s`, ie = (t) => t === null ? "Not reported" : me.format(t), le = (t, e) => t.requests.reduce((s, o) => s + (o[e] ?? 0), 0), ge = {
  libero: { label: "LIBERO · Bottle & drawer", title: "Bottle in. Drawer closed.", eyebrow: "LIBERO-PRO · 10-Task · Task 03 · Agent-as-Policy · Seed 2", chapters: [0, 11.02, 22.03, 33.05, 44.07, 55.08, 66.05] },
  "libero-mug": { label: "LIBERO · Mug & pudding", title: "A mug, a plate, and a pudding.", eyebrow: "LIBERO-PRO · 10-Swap · Task 06 · Agent-as-Policy · Seed 1", chapters: [0, 5.45, 10.9, 16.35, 21.8, 27.25, 32.65] },
  "libero-bowl": { label: "LIBERO · Bowl on plate", title: "Move the bowl onto the plate.", eyebrow: "LIBERO-PRO · Spatial-Task · Task 02 · Agent-as-Policy · Seed 2", chapters: [0, 4.44, 8.88, 13.32, 17.77, 22.21, 26.6] },
  "libero-stove": { label: "LIBERO · Stove & pan", title: "Turn on the stove. Place the pan.", eyebrow: "LIBERO-PRO · 10-Task · Task 02 · Agent-as-Policy · Seed 0", chapters: [0, 2.95, 5.9, 8.85, 11.8, 14.75, 17.65] },
  "libero-basket": { label: "LIBERO · Fill the basket", title: "Cream cheese and butter. Into the basket.", eyebrow: "LIBERO-10 · Task 01 · Policy Orchestration · Seed 0", chapters: [0, 4.24, 8.48, 12.72, 16.97, 21.21, 25.4] },
  "robocasa-fridge": { label: "RoboCasa · Find the fridge", title: "Navigate to the fridge.", eyebrow: "RoboCasa · Atomic · Agent-as-Policy · Seed 7", chapters: [0, 8.81, 17.62, 26.43, 35.23, 44.04, 52.8] },
  "robocasa-egg": { label: "RoboCasa · Egg from sink", title: "From the sink to the counter.", eyebrow: "RoboCasa · Atomic · Agent-as-Policy · Seed 9", chapters: [0, 6.21, 12.42, 18.62, 24.83, 31.04, 37.2] },
  "robocasa-scrub": { label: "RoboCasa · Scrub the board", title: "Scrub the cutting board.", eyebrow: "RoboCasa · Composite-Seen · Agent-as-Policy · Seed 4", chapters: [0, 18.03, 36.07, 54.1, 72.13, 90.17, 108.15] },
  "robocasa-toast": { label: "RoboCasa · Toast & serve", title: "Toast the bread. Bring it to the table.", eyebrow: "RoboCasa · Composite-Seen · Agent-as-Policy · Seed 3", chapters: [0, 17.43, 34.87, 52.3, 69.73, 87.17, 104.55] },
  robocasa: { label: "RoboCasa · Cutting station", title: "Set up the cutting station.", eyebrow: "RoboCasa · Composite-Seen · Policy Orchestration · Seed 2", chapters: [0, 39.06, 78.12, 117.17, 156.23, 195.29, 234.3] }
}, yt = (t) => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, "0")}`;
async function bt(t, e) {
  const { title: s, eyebrow: o, chapters: a } = ge[e], n = e.startsWith("robocasa") ? "latency" : "input", i = `./assets/replays/${e}/`, [r, b, y] = await Promise.all([fetch(`${i}episode.json`), fetch(`${i}frame-map.json`), fetch(`${i}memory.json`)]);
  if (!r.ok || !b.ok || !y.ok) throw new Error("Could not load the local replay data.");
  const l = await r.json(), k = await b.json(), h = await y.json(), f = l.runs.map((d) => k[d.mode]), m = f.map(({ fps: d, endFrames: v }) => v[v.length - 1] / d), $ = Math.max(...m), x = l.runs.reduce((d, v) => d + v.requests.length, 0), w = l.runs.map((d) => d.requests.filter((v) => v.input !== null).length), L = l.runs.some((d, v) => w[v] < d.requests.length), c = f.some((d) => d.alignment === "estimated");
  t.innerHTML = `
    <div class="replay-panel">
      <header class="experiment-case-heading"><p class="eyebrow">${o}</p>
      <h3 id="${e}-title">${s}</h3><p data-instruction></p>${l.model ? `<p class="replay-note">Model · ${l.model}</p>` : ""}</header>
      <div class="experiment-layout">
      <div class="experiment-media">
      <div class="pixel-vessels replay-sim-pair">${l.runs.map((d, v) => `<figure class="pixel-vessel pixel-vessel-${v}">
        <figcaption><span class="pixel-key" aria-hidden="true"></span><strong>${Y[v]}</strong></figcaption>
        <video muted playsinline preload="metadata" aria-label="${Y[v]} simulation recording" poster="${i}${v === 0 ? "cover" : "nc-cover"}.webp" src="${i}${d.mode}.mp4"></video>
      </figure>`).join("")}</div>
      </div>
      <div class="experiment-log">
      ${Ne}
      </div>
      <div class="experiment-playback">
      <div class="replay-scrub"><button class="button replay-play" id="${e}-stats-play" type="button" aria-label="播放" aria-pressed="false" disabled></button><label for="${e}-time"><output id="${e}-clock">0:00.0 / ${ae($)}</output></label><input id="${e}-time" type="range" min="0" max="${$}" step="0.05" value="0" aria-label="播放进度" disabled></div>
      <p class="replay-note" data-sync-error role="status" hidden></p>
      ${je}
      <p class="replay-note">${c ? "Estimated video alignment. Unreported internal action frames are fitted to each recording’s length. " : ""}Requests are grouped at the end of their logged action. Setup requests appear at 0:00. Token counts and summed model request latency come from the request logs. The recordings omit model waiting time.</p>
      ${L ? `<p class="replay-note">Token usage reported: ${l.runs.map((d, v) => `${Y[v]} ${w[v]}/${d.requests.length}`).join(" · ")}. Latency includes all requests.</p>` : ""}
      </div>
      </div>
      <div class="replay-options">
      <button class="button" type="button" data-information-open aria-haspopup="dialog" aria-controls="${e}-information">More information</button>
      <dialog class="replay-information-dialog" id="${e}-information" aria-labelledby="${e}-information-title">
      <header class="replay-information-header"><h3 id="${e}-information-title">More information</h3><button class="button replay-information-close" type="button" data-information-close aria-label="关闭" autofocus><span aria-hidden="true">×</span></button></header>
      <div class="replay-information-content">
      <div>
      <section class="memory-flow replay-memory" aria-labelledby="${e}-memory-title">
        <header class="memory-flow-header"><h3 id="${e}-memory-title">Memory over time</h3><span class="replay-tag">Synced to playback</span></header>
        <p class="replay-note">Up to 12 sampled image groups per run, labeled by the action where they first appear in the request log. A card stays visible when the current request includes an image from that group. Omitted cards dissolve, and the final request’s retained groups form a stack. Thumbnails use corresponding video stills.</p>
        <ul class="replay-memory-key"><li>◇ Not yet observed</li><li>▣ Included</li><li>▧ Not included</li></ul>
        <div class="memory-flow-methods">${l.runs.map((d, v) => dt(h[d.mode], Y[v], `${e}-${v}`, (P) => `${i}${d.mode}-obs-${P}.jpg`)).join("")}</div>
        <p class="replay-note">The token badge shows the current request. The main chart shows cumulative usage.</p>
      </section>
      <div class="replay-head replay-history"><div><p class="eyebrow">Task History</p><h3>Jump to a recorded moment</h3></div><span class="replay-tag">Full History thumbnails · shared video clock</span></div>
      <div class="replay-frames">${a.map((d, v) => `<button type="button" data-chapter="${d}" aria-pressed="${v === 0}" disabled><img width="256" height="256" src="${i}frame-${d}.jpg" alt="" loading="lazy"><span>${d === 0 ? "Initial scene" : v === a.length - 1 ? "Final scene" : `Checkpoint ${String(v).padStart(2, "0")}`} <b>${yt(d)}</b></span></button>`).join("")}</div>
      </div>
      <section aria-labelledby="${e}-request-log"><h3 id="${e}-request-log">Request data (${x} rows)</h3><div class="cost-scroll" role="region" aria-label="Request data" tabindex="0">
      <table class="cost-table"><thead><tr>${["Run", "Request", "Latest action", c ? "Estimated video time" : "Video time", "Input tokens", "Cached input", "Output tokens", "Latency"].map((d) => `<th scope="col">${d}</th>`).join("")}</tr></thead><tbody>${l.runs.map((d, v) => d.requests.map((P, W) => `<tr><th scope="row">${Y[v]}</th><td>${W + 1}</td><td>${P.step ?? "—"}</td><td>${P.step === null ? "Setup" : `${(f[v].endFrames[P.step] / f[v].fps).toFixed(2)} s`}</td><td>${ie(P.input)}</td><td>${ie(P.cached)}</td><td>${ie(P.output)}</td><td>${Ae(P.latency)}</td></tr>`).join("")).join("")}</tbody></table></div></section>
      <section aria-labelledby="${e}-totals-title"><h3 id="${e}-totals-title">Episode totals</h3>
      <div class="cost-scroll" role="region" aria-label="Episode totals" tabindex="0"><table class="cost-table"><thead><tr><th scope="col">Metric</th>${Y.map((d) => `<th scope="col">${d}</th>`).join("")}</tr></thead><tbody>${[
    ["Task outcome", ...l.runs.map((d) => d.success ? "Success" : "Failure")],
    ["Robot actions", ...l.runs.map((d) => d.steps)],
    ["Model requests", ...l.runs.map((d) => d.requests.length)],
    ["Total input tokens (incl. cached)", ...l.runs.map((d) => me.format(le(d, "input")))],
    ["Total cached input tokens", ...l.runs.map((d) => me.format(le(d, "cached")))],
    ["Summed model request latency", ...l.runs.map((d) => Ae(le(d, "latency")))],
    ...l.runs.every((d) => d.elapsed !== void 0) ? [["Total run elapsed", ...l.runs.map((d) => `${d.elapsed.toFixed(1)} s`)]] : [],
    ["Task wall-clock duration", ...l.runs.map((d) => `${d.duration.toFixed(2)} s`)]
  ].map(([d, v, P]) => `<tr><th scope="row">${d}</th><td>${v}</td><td>${P}</td></tr>`).join("")}</tbody></table></div>
      <p class="replay-note">Both runs start with the same task and seed. Totals reflect each run’s request count and usage per request.</p>
      </section>
      </div>
      </dialog>
      </div>
    </div>`, t.querySelector("[data-instruction]").textContent = l.task;
  const p = [...t.querySelectorAll("video")], u = p[m.indexOf($)], g = [...t.querySelectorAll("[data-chapter]")], S = t.querySelector(`#${e}-time`), M = t.querySelector(`#${e}-clock`), q = t.querySelector(`#${e}-stats-play`), A = t.querySelector(".replay-information-dialog"), F = t.querySelector("[data-information-open]"), O = t.querySelector("[data-sync-error]"), H = [...t.querySelectorAll(".replay-memory .memory-flow-method")].map((d, v) => pt(d, h[l.runs[v].mode])), X = window.matchMedia("(prefers-reduced-motion: reduce)"), N = document.querySelector("#motion-toggle"), D = f.map((d) => d.endFrames.map((v) => v / d.fps)), K = l.runs.map((d, v) => d.requests.map((P) => P.step === null ? 0 : D[v][P.step])), se = ze(t.querySelector(".replay-log-chart"), l.runs.map((d, v) => ({
    name: Y[v],
    color: v === 0 ? "#646158" : "#346b59",
    duration: m[v],
    points: gt(d.requests, K[v])
  })), n);
  let C = 0, j = !1, E = 0;
  function R(d = !1, v = !1) {
    S.value = String(C), M.value = `${ae(C)} / ${ae($)}`, q.setAttribute("aria-pressed", String(j)), q.setAttribute("aria-label", j ? "暂停" : C >= $ ? "重新播放" : "播放");
    const P = a.filter((W) => W <= C + 1e-3).length - 1;
    g.forEach((W, ee) => W.setAttribute("aria-pressed", String(ee === P))), se(m.map((W) => Math.min(C, W))), l.runs.forEach((W, ee) => {
      const we = K[ee].filter((Xe) => Xe <= C + 1e-3).length, Ue = C >= m[ee], Z = W.requests[we - 1];
      H[ee](we, (Z == null ? void 0 : Z.step) ?? null, (Z == null ? void 0 : Z.input) ?? void 0, Ue, d && !X.matches && (N == null ? void 0 : N.getAttribute("aria-pressed")) !== "true", v || !d);
    });
  }
  function T() {
    E++, j = !1, p.forEach((d) => d.pause());
  }
  function I(d) {
    T(), C = Math.max(0, Math.min(d, $)), p.forEach((v, P) => {
      v.currentTime = Math.min(C, m[P]);
    }), R(!1, !0);
  }
  function z(d) {
    O.hidden = !1, O.textContent = d;
  }
  function G(d) {
    q.disabled = S.disabled = !d, g.forEach((v) => {
      v.disabled = !d;
    });
  }
  async function $e() {
    if (j) {
      C = u.currentTime, I(C);
      return;
    }
    C >= $ ? I(0) : I(C), O.hidden = !0;
    const d = E;
    j = !0, R();
    try {
      await Promise.all(p.map((v, P) => C < m[P] ? v.play() : Promise.resolve()));
    } catch {
      d === E && (T(), R(), z("Playback could not start. Try playing again."));
    }
  }
  q.addEventListener("click", () => {
    $e();
  }), u.addEventListener("timeupdate", () => {
    j && (C = u.currentTime, p.forEach((d, v) => {
      d !== u && (C >= m[v] ? (d.paused || d.pause(), d.currentTime !== m[v] && (d.currentTime = m[v])) : !d.seeking && Math.abs(d.currentTime - C) > 0.15 && (d.currentTime = C));
    }), R(!0));
  }), u.addEventListener("ended", () => {
    j && (T(), C = $, R(!0, !0));
  });
  function Se() {
    if (!p.some((d) => d.readyState < 1)) {
      if (p.some((d, v) => Math.abs(d.duration - m[v]) >= 0.05)) {
        z("The recording lengths do not match the local action frame map.");
        return;
      }
      O.hidden = !0, G(!0), C > 0 && I(C);
    }
  }
  return p.forEach((d) => d.addEventListener("loadedmetadata", Se)), Be(t, p, () => {
    T(), G(!1), O.hidden = !0, R();
  }), S.addEventListener("input", () => I(S.valueAsNumber)), g.forEach((d) => d.addEventListener("click", () => I(Number(d.dataset.chapter)))), F.addEventListener("click", () => {
    A.open || (A.showModal(), R(!1, !0));
  }), A.querySelector("[data-information-close]").addEventListener("click", () => A.close()), A.addEventListener("click", (d) => {
    if (d.target !== A) return;
    const v = A.getBoundingClientRect();
    (d.clientX < v.left || d.clientX > v.right || d.clientY < v.top || d.clientY > v.bottom) && A.close();
  }), X.addEventListener("change", () => R()), N == null || N.addEventListener("click", () => {
    N.getAttribute("aria-pressed") === "true" && j && I(u.currentTime);
  }), document.addEventListener("visibilitychange", () => {
    document.hidden && j && I(u.currentTime);
  }), R(), Se(), Oe(t, p, q, $e), {
    stop: () => {
      j && I(u.currentTime), A.close();
    }
  };
}
const De = {
  "robot-desk-marker": {
    label: "Desk · Marker",
    title: "Put the marker away",
    stage: "Stage 1 of 4",
    description: "The robot picks up the whiteboard marker and drops it into the mesh holder beside the laptop.",
    durations: ["5:58.3", "8:20"]
  },
  "robot-desk-tissue": {
    label: "Desk · Tissue",
    title: "Discard the tissue",
    stage: "Stage 2 of 4",
    description: "The robot lifts the tissue from the desk and releases it into the yellow bin.",
    durations: ["3:45", "8:36.7"]
  },
  "robot-desk-laptop": {
    label: "Desk · Laptop",
    title: "Close the laptop",
    stage: "Stage 3 of 4",
    description: "The gripper presses the lid down until the laptop is closed, then lifts away.",
    durations: ["5:16.7", "10:33.3"]
  },
  "robot-desk-pens": {
    label: "Desk · Pen case",
    title: "Stand the pen case upright",
    stage: "Stage 4 of 4",
    description: "The robot lifts the pink case of colored pens, rotates it and sets it upright on the desk.",
    durations: ["6:32.1", "22:40"]
  }
}, re = {
  "real-robot": {
    label: "Green bowl handoff",
    title: "A two-arm handoff",
    stage: "Stage 1",
    description: "The robot grasps a green bowl, passes it between arms, and places it in the tray.",
    durations: ["5:49", "25:23"]
  },
  "robot-blue-bowl": {
    label: "Blue bowl",
    title: "From tray to box",
    stage: "Stage 2 · 1 / 6",
    description: "The stage changes. After resetting its joints, the robot packs the blue bowl.",
    durations: ["1:24.1", "1:30"]
  },
  "robot-blue-package": {
    label: "Blue package",
    title: "Pack the blue package",
    stage: "Stage 2 · 2 / 6",
    description: "The robot picks up the blue package and places it in the box.",
    durations: ["0:36.7", "0:40"]
  },
  "robot-biscuit": {
    label: "Biscuit package",
    title: "Next, the biscuits",
    stage: "Stage 2 · 3 / 6",
    description: "The robot continues the packing task with the biscuit package.",
    durations: ["0:24.2", "0:50"]
  },
  "robot-bottle": {
    label: "Bottle",
    title: "Pack the bottle",
    stage: "Stage 2 · 4 / 6",
    description: "The robot transfers the bottle from the work surface into the box.",
    durations: ["0:23.2", "0:59"]
  },
  "robot-sponge": {
    label: "Sponge",
    title: "A quick sponge transfer",
    stage: "Stage 2 · 5 / 6",
    description: "The SKIM run continues with the sponge, from pickup to placement.",
    durations: ["0:11.6"]
  },
  "robot-pink-plate": {
    label: "Pink plate",
    title: "The final plate",
    stage: "Stage 2 · 6 / 6",
    description: "The robot packs the pink plate and completes the second stage.",
    durations: ["0:27.6", "1:39.9"]
  },
  ...De
}, Ke = [
  { name: "SKIM", file: "nc", color: "#346b59" },
  { name: "Full History", file: "full", color: "#646158" }
], fe = [
  { name: "Grasp", image: "grasp.jpg", times: [0, 0] },
  { name: "Handoff", image: "nc.jpg", times: [14, 17] },
  { name: "Place in tray", image: "place.jpg", times: [32, 35] }
], vt = `
  <table class="desk-results">
    <caption>Full four-stage task · 10 trials per method</caption>
    <thead><tr><th scope="col">Metric</th><th scope="col">SKIM</th><th scope="col">Full History</th></tr></thead>
    <tbody>
      <tr><th scope="row">Success rate</th><td>50% (5/10)</td><td>40% (4/10)</td></tr>
      <tr><th scope="row">Mean input tokens</th><td>3.76M</td><td>8.87M</td></tr>
      <tr><th scope="row">Mean runtime</th><td>22m 52s</td><td>54m 02s</td></tr>
    </tbody>
  </table>
  <p class="replay-note">Input tokens and runtime are averaged over successful trials for each method.</p>`;
function kt(t) {
  const e = re[t], s = `./assets/replays/${t}/`, o = Ke.slice(0, e.durations.length), a = t === "real-robot", n = t in De;
  return `
  <div class="robot-replay-panel">
    <header class="experiment-case-heading">
      <p class="eyebrow">Real-robot replay · ${n ? "Desk organization" : "Task 7"} · ${e.stage}</p>
      <h3 id="${t}-title">${e.title}</h3>
      <p>${e.description}</p>
    </header>
    <div class="experiment-layout">
    <div class="real-replay experiment-media">
      <div class="real-replay-videos">
        ${o.map((i, r) => `<figure data-run-panel="${r}" ${r ? `id="${t}-full"` : ""}>
          <figcaption><strong>${i.name}</strong><span>${e.durations[r]}</span></figcaption>
          <video muted playsinline preload="metadata" poster="${s}${i.file === "nc" ? "cover" : "full-cover"}.webp" aria-label="${i.name} · ${e.label}${a ? " excerpt" : " continuous recording"}" src="${s}${n && i.file === "nc" ? "skim" : i.file}.mp4"></video>
        </figure>`).join("")}
      </div>
    </div>
    ${n ? "" : `<div class="experiment-log">
      <div data-robot-log><p role="status">Loading request log…</p></div>
    </div>`}
    <div class="experiment-playback">
      <div class="replay-scrub"><button class="button replay-play" type="button" data-play-both aria-label="播放" aria-pressed="false" disabled></button><label for="${t}-time"><output data-replay-clock>0:00.0</output></label><input id="${t}-time" type="range" min="0" max="0" step="0.05" value="0" aria-label="播放进度" disabled></div>
      <p class="replay-note" data-playback-error role="status" hidden>播放失败，请重试。</p>
      ${je}
      ${n ? vt : `<p class="replay-note">${a ? "Log times are approximately aligned to the original recording. Dashed lines mark cuts. The totals include recorded requests before and between the excerpts." : "Log times are approximately aligned to the recording. Cumulative totals include requests before this chapter. Each comparison starts at the same subtask in its own run."}</p>
      <p class="replay-note" data-usage-note hidden></p>`}
      <p class="real-replay-note">${a ? "Edited excerpts at original speed. Cuts skip intervening portions of each recording." : "Continuous chapter at original speed."}</p>
      ${a ? `<div class="replay-frames real-replay-cues" role="group" aria-label="Jump to an action">
        ${fe.map((i, r) => `<button type="button" aria-pressed="${r === 0}"><img src="${s}${i.image}" width="320" height="180" loading="lazy" alt=""><span>${i.name}</span></button>`).join("")}
      </div>` : ""}
    </div>
    </div>
  </div>`;
}
function $t(t, e = "real-robot") {
  t.innerHTML = kt(e);
  const s = `./assets/replays/${e}/`, o = Ke.slice(0, re[e].durations.length), a = [...t.querySelectorAll("video")], n = t.querySelector("[data-play-both]"), i = t.querySelector(".replay-scrub input"), r = t.querySelector("[data-replay-clock]"), b = t.querySelector("[data-playback-error]"), y = [...t.querySelectorAll(".real-replay-cues button")];
  let l = 0, k = 0, h;
  function f() {
    h == null || h(a.map((S) => S.currentTime));
    const p = Math.max(...a.map((S) => Number.isFinite(S.duration) ? S.duration : 0)), u = Math.max(...a.map((S) => S.currentTime));
    i.max = String(p), i.value = String(u), r.value = `${ae(u)} / ${ae(p)}`;
    const g = a.every((S) => S.readyState >= 1 && !S.error);
    n.disabled = i.disabled = !g, y.forEach((S) => {
      S.disabled = !g;
    });
  }
  function m(p) {
    k = p, y.forEach((u, g) => u.setAttribute("aria-pressed", String(g === p)));
  }
  function $(p) {
    const u = a[p];
    u.preload = "metadata", u.currentTime = e === "real-robot" ? fe[k].times[p] : 0, f();
  }
  function x() {
    l++, a.forEach((p) => p.pause()), w();
  }
  y.forEach((p, u) => p.addEventListener("click", () => {
    x(), m(u), a.forEach((g, S) => $(S));
  }));
  function w() {
    const p = a.some((u) => !u.paused && !u.ended);
    n.setAttribute("aria-pressed", String(p)), n.setAttribute("aria-label", p ? "暂停" : a.every((u) => u.ended) ? "重新播放" : "播放");
  }
  async function L() {
    if (n.getAttribute("aria-pressed") === "true") {
      x();
      return;
    }
    a.every((u) => u.ended) && a.forEach((u, g) => $(g)), b.hidden = !0, n.setAttribute("aria-pressed", "true"), n.setAttribute("aria-label", "暂停");
    const p = ++l;
    try {
      await Promise.all(a.filter((u) => !u.ended).map((u) => u.play()));
    } catch {
      p === l && (x(), b.hidden = !1);
    }
    p === l && w();
  }
  n.addEventListener("click", () => {
    L();
  }), i.addEventListener("input", () => {
    const p = i.valueAsNumber;
    x(), a.forEach((u) => {
      u.currentTime = Math.min(p, u.duration);
    }), f();
  }), a.forEach((p, u) => {
    for (const g of ["play", "pause", "ended"]) p.addEventListener(g, w);
    for (const g of ["loadedmetadata", "seeking", "seeked", "ended", "error"]) p.addEventListener(g, f);
    p.addEventListener("timeupdate", () => {
      if (f(), e !== "real-robot" || u !== 0 || p.seeking) return;
      const g = fe.reduce((S, M, q) => M.times[u] <= p.currentTime ? q : S, 0);
      g !== k && m(g);
    });
  }), Be(t, a, x);
  const c = t.querySelector("[data-robot-log]");
  return c && fetch(`${s}request-log.json`).then(async (p) => {
    if (!p.ok) throw new Error("Could not load robot request log");
    const u = await p.json();
    c.innerHTML = Ne, h = ze(c.querySelector(".replay-log-chart"), o.map((M) => ({
      name: M.name,
      color: M.color,
      ...u.runs[M.file]
    })));
    const g = o.filter((M) => u.runs[M.file].missingUsageRequests), S = t.querySelector("[data-usage-note]");
    S.hidden = g.length === 0, S.textContent = g.map((M) => `${M.name} has ${u.runs[M.file].missingUsageRequests} earlier requests with unreported token usage.`).join(" ") + " Token totals sum reported usage. Latency includes every request.", f();
  }).catch(() => {
    c.innerHTML = '<p role="status">The request log could not load. Refresh the page to retry.</p>';
  }), document.addEventListener("visibilitychange", () => {
    document.hidden && x();
  }), f(), Oe(t, a, n, L), x;
}
const V = [
  ...Object.keys(ge).map((t) => ({
    id: t,
    kind: "Simulation",
    label: ge[t].label,
    coverSize: [256, 256]
  })),
  ...Object.keys(re).map((t) => ({
    id: t,
    kind: "Real robot",
    label: re[t].label,
    coverSize: [640, 360]
  }))
];
function ce(t) {
  var e;
  return ((e = V.map(({ id: s }, o) => ({ id: s, index: o })).sort((s, o) => o.id.length - s.id.length).find(({ id: s }) => t === s || t.startsWith(`${s}-`))) == null ? void 0 : e.index) ?? -1;
}
const St = `
  <section class="shell section" id="experiments" aria-labelledby="experiments-title">
    <header class="section-head">
      <p class="eyebrow">Experiments</p>
      <h2 id="experiments-title">Watch the runs</h2>
      <p class="section-intro">Compare SKIM and Full History side by side. Follow the request log where available.</p>
    </header>
    <div class="experiment-workspace">
      <aside class="experiment-playlist" aria-label="Recording playlist">
        <div class="experiment-playlist-tools">
          <output data-playlist-position aria-live="polite">1 / ${V.length}</output>
          <div class="experiment-scroll-controls" role="group" aria-label="Scroll recordings">
            <button type="button" data-playlist-scroll="-1" aria-label="Scroll to earlier recordings" aria-controls="experiment-tabs"><span aria-hidden="true">↑</span></button>
            <button type="button" data-playlist-scroll="1" aria-label="Scroll to later recordings" aria-controls="experiment-tabs"><span aria-hidden="true">↓</span></button>
          </div>
        </div>
        <div class="experiment-tabs" id="experiment-tabs" role="tablist" aria-label="Experiment recordings">
          ${V.map(({ id: t, kind: e, label: s, coverSize: [o, a] }, n) => `
            <button class="experiment-tab" id="${t}-tab" type="button" role="tab" aria-controls="${t}" aria-selected="${n === 0}" tabindex="${n === 0 ? 0 : -1}">
              <img src="./assets/replays/${t}/cover.webp" alt="" width="${o}" height="${a}" loading="lazy" decoding="async">
              <span class="experiment-tab-copy"><small>${e}</small><strong>${s}</strong></span>
              <span class="experiment-tab-icon" aria-hidden="true"></span>
            </button>`).join("")}
        </div>
      </aside>
      <div class="experiment-stage">
        ${V.map(({ id: t, label: e, kind: s }, o) => `<div class="experiment-panel${s === "Simulation" ? " recorded-replay" : ""}" id="${t}" role="tabpanel" aria-labelledby="${t}-tab"${o ? " hidden" : ""} tabindex="0">
          <p data-replay-loading role="status">Loading ${e} recording…</p>
        </div>`).join("")}
      </div>
    </div>
  </section>`;
function wt(t, e) {
  const s = t.querySelector(".experiment-tabs"), o = V.map(({ id: c }) => t.querySelector(`#${c}-tab`)), a = V.map(({ id: c }) => t.querySelector(`#${c}`)), n = a.map(() => {
  }), i = a.map(() => !1), r = t.querySelector("[data-playlist-position]"), b = [...t.querySelectorAll("[data-playlist-scroll]")], y = matchMedia("(min-width: 820px)"), l = matchMedia("(prefers-reduced-motion: reduce)");
  let k = 0;
  function h() {
    const c = y.matches ? s.scrollTop : s.scrollLeft, p = y.matches ? s.scrollHeight - s.clientHeight : s.scrollWidth - s.clientWidth;
    b[0].disabled = c <= 1, b[1].disabled = c >= p - 1;
  }
  function f() {
    const c = s.getBoundingClientRect(), p = o[k].getBoundingClientRect(), u = y.matches ? p.top - c.top : p.left - c.left, g = y.matches ? p.bottom - c.bottom : p.right - c.right;
    if (u >= 2 && g <= -2) return;
    if (y.matches) {
      const M = parseFloat(getComputedStyle(s).rowGap) || 0, q = p.height + M, A = Math.max(1, Math.floor((s.clientHeight - 6 + M) / q)), F = u < 3 ? k : k - A + 1;
      s.scrollTo({ top: Math.max(0, F * q), behavior: "instant" });
      return;
    }
    const S = u < 3 ? u - 3 : g + 3;
    s.scrollBy({
      left: S,
      behavior: "instant"
    });
  }
  function m() {
    const c = parseFloat(getComputedStyle(s).rowGap) || 0;
    s.style.setProperty("--playlist-height", `${o[0].getBoundingClientRect().height * 4 + c * 3 + 6}px`), s.setAttribute("aria-orientation", y.matches ? "vertical" : "horizontal"), h(), f();
  }
  y.addEventListener("change", m), new ResizeObserver(m).observe(o[0]), s.addEventListener("scroll", h, { passive: !0 }), b.forEach((c) => c.addEventListener("click", () => {
    const p = Number(c.dataset.playlistScroll), u = parseFloat(getComputedStyle(s).rowGap) || 0, g = o[0].getBoundingClientRect().height + u, S = Math.max(1, Math.floor((s.clientHeight - 6 + u) / g));
    s.scrollBy({
      top: y.matches ? p * g * S : 0,
      left: y.matches ? 0 : p * s.clientWidth,
      behavior: l.matches ? "instant" : "smooth"
    });
  }));
  function $(c) {
    if (i[c]) return;
    i[c] = !0;
    const p = V[c], u = a[c];
    if (p.kind === "Real robot") {
      n[c] = $t(u, p.id);
      return;
    }
    bt(u, p.id).then(({ stop: g }) => {
      n[c] = g, k !== c && g(), ce(location.hash.slice(1)) === c && e();
    }).catch(() => {
      i[c] = !1, u.innerHTML = `<p role="status">The ${p.label} recording could not load.</p><button class="button" type="button">Retry loading</button>`, u.querySelector("button").addEventListener("click", () => $(c));
    });
  }
  function x(c) {
    var p;
    c !== k && ((p = n[k]) == null || p.call(n)), k = c, a.forEach((u, g) => {
      u.hidden = g !== c;
    }), o.forEach((u, g) => {
      u.setAttribute("aria-selected", String(g === c)), u.tabIndex = g === c ? 0 : -1;
    }), r.value = `${c + 1} / ${V.length}`, $(c), requestAnimationFrame(f);
  }
  o.forEach((c, p) => {
    function u(g) {
      x(g), history.replaceState(null, "", `#${V[g].id}`);
    }
    c.addEventListener("click", () => u(p)), c.addEventListener("keydown", (g) => {
      const S = g.key, M = y.matches ? "ArrowDown" : "ArrowRight", q = y.matches ? "ArrowUp" : "ArrowLeft";
      if (![M, q, "Home", "End"].includes(S)) return;
      g.preventDefault();
      const A = S === "Home" ? 0 : S === "End" ? o.length - 1 : (p + (S === M ? 1 : -1) + o.length) % o.length;
      u(A), o[A].focus({ preventScroll: !0 });
    });
  });
  function w(c) {
    const p = ce(c);
    p >= 0 && x(p);
  }
  const L = ce(location.hash.slice(1));
  return x(Math.max(0, L)), m(), w;
}
const We = [
  {
    benchmark: "LIBERO-PRO",
    name: "Object",
    results: [
      ["Policy Orchestration", ["100.00", "98.33", "−1.67 pp"], ["398.28", "229.90", "−42.28%"], ["164.63", "139.66", "−15.17%"]],
      ["Agent-as-Policy", ["100.00", "100.00"], ["389.67", "234.01", "−39.95%"], ["115.77", "99.94", "−13.67%"]],
      ["Code-as-Policy", ["100.00", "100.00"], ["182.67", "137.14", "−24.92%"], ["153.86", "135.40", "−12.00%"]]
    ]
  },
  {
    benchmark: "LIBERO-PRO",
    name: "LIBERO-10",
    results: [
      ["Policy Orchestration", ["61.67", "73.33", "+11.67 pp"], ["820.41", "369.21", "−55.00%"], ["299.06", "218.07", "−27.08%"]],
      ["Agent-as-Policy", ["80.00", "80.00"], ["1257.68", "467.32", "−62.84%"], ["252.34", "178.16", "−29.40%"]],
      ["Code-as-Policy", ["51.67", "65.00", "+13.33 pp"], ["407.09", "247.14", "−39.29%"], ["271.01", "225.51", "−16.79%"]]
    ]
  },
  {
    benchmark: "RoboCasa365",
    name: "Atomic",
    results: [
      ["Policy Orchestration", ["73.89", "72.22", "−1.67 pp"], ["128.56", "108.81", "−15.36%"], ["103.82", "95.90", "−7.63%"]],
      ["Agent-as-Policy", ["20.00", "22.22", "+2.22 pp"], ["586.86", "416.86", "−28.97%"], ["210.45", "185.08", "−12.06%"]]
    ]
  },
  {
    benchmark: "RoboCasa365",
    name: "Composite-seen",
    results: [
      ["Policy Orchestration", ["21.25", "21.25"], ["299.48", "226.22", "−24.46%"], ["226.17", "189.11", "−16.39%"]],
      ["Agent-as-Policy", ["6.25", "6.25"], ["1058.19", "721.64", "−31.80%"], ["371.42", "353.58", "−4.80%"]]
    ]
  }
], ye = We.flatMap((t) => t.results), xt = new Intl.NumberFormat("en-US", {
  signDisplay: "always",
  minimumFractionDigits: 1,
  maximumFractionDigits: 1
});
function de(t) {
  const e = ye.reduce((s, o) => {
    const [a, n] = o[t], i = Number(n) - Number(a);
    return s + (t === 1 ? i : i / Number(a) * 100);
  }, 0) / ye.length;
  return `${xt.format(e).replace("-", "−")}${t === 1 ? " pp" : "%"}`;
}
const Mt = {
  title: "Simulation",
  numbers: [
    [de(2), "Input tokens"],
    [de(3), "Latency"],
    [de(1), "Success rate"]
  ],
  note: `Equal-weight averages of per-setting changes for SKIM-Zero vs. Full History across all ${ye.length} settings in Table 1.`
}, pe = ["Success rate (%)", "Input tokens (k)", "Wall-clock latency (s)"];
function qt([t, e, s], o) {
  const a = o === 0 ? Number(e) - Number(t) : Number(t) - Number(e);
  return `<td>${a <= 0 ? `<strong>${t}</strong>` : t}</td>
    <td class="simulation-skim">${a >= 0 ? `<strong>${e}</strong>` : e}${s ? `<small class="simulation-change${a < 0 ? " is-decrease" : ""}">${s}</small>` : ""}</td>`;
}
const Et = `
  <section id="table-1" class="simulation-results" aria-labelledby="table-1-title">
    <h3 id="table-1-title">Table 1. Simulation results</h3>
    <p id="table-1-note">Success rates use all valid episodes. Input tokens and wall-clock latency are averaged over matched successful episodes. Success differences are in percentage points (pp).</p>
    <a class="simulation-replay-link" href="#libero">Watch replays with synchronized logs ↑</a>
    <p class="simulation-scroll-hint">Scroll horizontally to see all metrics.</p>
    <div class="simulation-table-scroll" role="region" aria-labelledby="table-1-title" tabindex="0">
      <table class="simulation-table" aria-labelledby="table-1-title" aria-describedby="table-1-note">
        <colgroup></colgroup>
        ${pe.map(() => '<colgroup span="2"></colgroup>').join("")}
        <thead>
          <tr><th scope="col" rowspan="2">Paradigm</th>${pe.map((t) => `<th scope="colgroup" colspan="2">${t}</th>`).join("")}</tr>
          <tr>${pe.map(() => '<th scope="col">Full History</th><th scope="col" class="simulation-skim">SKIM-Zero</th>').join("")}</tr>
        </thead>
        ${We.map(({ benchmark: t, name: e, results: s }) => `<tbody>
          <tr class="simulation-suite"><th scope="rowgroup" colspan="7"><span class="simulation-suite-label"><strong>${t}</strong> · ${e}</span></th></tr>
          ${s.map(([o, ...a]) => `<tr><th scope="row">${o}</th>${a.map(qt).join("")}</tr>`).join("")}
        </tbody>`).join("")}
      </table>
    </div>
  </section>`, Ve = ["#ad73ff", "#ff55c8", "#43eaff"], At = [0, 3, 5, 7, 9, 12, 14, 16, 19], Rt = [0, 3, 19], Lt = "./assets/replays/libero/selection-frames.jpg", Re = Array.from({ length: 40 }, (t, e) => ({
  column: e % 8,
  row: Math.floor(e / 8)
})), Ge = (t) => Math.max(0, Math.min(1, t)), te = (t) => {
  const e = Ge(t);
  return e * e * (3 - 2 * e);
}, J = (t) => {
  const e = Math.sin(t * 127.1 + 311.7) * 43758.5453;
  return e - Math.floor(e);
}, Q = (t, e, s) => t + (e - t) * s;
function Ye({ x: t, y: e, width: s, height: o }, a) {
  return Array.from({ length: a }, (n, i) => {
    const r = i / a * (s + o) * 2;
    return r < s ? { x: t + r, y: e } : r < s + o ? { x: t + s, y: e + r - s } : r < s * 2 + o ? { x: t + s * 2 + o - r, y: e + o } : { x: t, y: e + (s + o) * 2 - r };
  });
}
const be = Ve.map((t, e) => ({ x: 92 + e * 254, y: 480 - e * 146, width: 224, height: 140 })), Ct = be.map((t) => Ye(t, 180)), Le = Array.from({ length: 20 }, (t, e) => {
  const s = At.indexOf(e), o = s % 3, a = { x: 76 + e % 4 * 216, y: 86 + Math.floor(e / 4) * 116, width: 144, height: 90 }, n = Ye(a, 60);
  return {
    index: e,
    frame: a,
    group: o,
    delay: J(e + 8) * 0.12,
    pixels: n.map((i, r) => ({
      ...i,
      target: s < 0 ? i : Ct[o][Math.floor(s / 3) * n.length + r],
      driftX: (J(e * n.length + r + 1) - 0.4) * 180,
      driftY: 36 + J(e * n.length + r + 2) * 180,
      delay: J(e * n.length + r + 3) * 0.08
    }))
  };
});
function Tt(t, e, s, o, a) {
  const { index: n, frame: i, group: r } = s, b = n % 5 * 160, y = Math.floor(n / 5) * 100, l = te((o - 0.4 - s.delay * 0.4) / 0.4), k = r >= 0, h = Rt[r] === n;
  if (a === 1 || l === 1 && !h) return;
  const f = k ? l : a;
  if (f === 0 || l === 1 && h) {
    const { x, y: w, width: L, height: c } = f === 0 ? i : be[r];
    t.globalAlpha = 1, t.drawImage(e, b, y, 160, 100, x, w, L, c);
    return;
  }
  const m = be[r] ?? i, $ = Math.sin(l * Math.PI);
  t.globalAlpha = k ? h ? 1 : 1 - l : 1 - a, Re.forEach(({ column: x, row: w }, L) => {
    const c = n * Re.length + L, p = i.x + x * i.width / 8, u = i.y + w * i.height / 5, g = m.x + (h ? x * m.width / 8 : m.width / 2), S = m.y + (h ? w * m.height / 5 : m.height / 2), M = k ? $ : a, q = (J(c + 1) - 0.5) * 160 * M, A = (40 + J(c + 2) * 140) * M, F = 1 - (k && h ? $ * 0.5 : f * 0.85), O = Q(i.width, m.width, l) / 8 * F, H = Q(i.height, m.height, l) / 5 * F;
    t.drawImage(
      e,
      b + x * 20,
      y + w * 20,
      20,
      20,
      Math.round(Q(p, g, l) + q),
      Math.round(Q(u, S, l) - A),
      O,
      H
    );
  });
}
function It(t, e) {
  const s = t.querySelector(".method-scroll"), o = s.querySelector(".method-sticky"), a = s.querySelector(".record-selection canvas"), n = a.getContext("2d");
  if (!n) return;
  const i = new Image();
  let r = -1;
  const b = (y) => {
    n.clearRect(0, 0, a.width, a.height);
    const l = te((y - 0.08) / 0.2);
    if (i.naturalWidth)
      for (const k of Le) {
        const h = k.group < 0 ? te((y - 0.14 - k.delay) / 0.24) : 0;
        Tt(n, i, k, y, h);
      }
    for (const k of Le) {
      const h = k.group >= 0, f = h ? 0 : te((y - 0.14 - k.delay) / 0.24);
      if (f !== 1) {
        n.fillStyle = h ? Ve[k.group] : "#7a739f";
        for (const m of k.pixels) {
          const $ = te((y - 0.4 - m.delay) / 0.42), x = Math.sin($ * Math.PI), w = Q(m.x, m.target.x, $) + m.driftX * (h ? x * 0.6 : f), L = Q(m.y, m.target.y, $) - m.driftY * (h ? x : f), c = h ? 0.6 + l * 0.4 : (1 - f) * 0.65, p = h ? 2.8 + $ * 0.6 : 3.4 * (1 - f * 0.7);
          n.globalAlpha = c * 0.12, n.fillRect(Math.round(w) - 2, Math.round(L) - 2, p + 4, p + 4), n.globalAlpha = c, n.fillRect(Math.round(w), Math.round(L), p, p);
        }
      }
    }
    n.globalAlpha = 1, a.dataset.progress = y.toFixed(3);
  };
  i.addEventListener("load", () => {
    r >= 0 && b(r);
  }, { once: !0 }), i.src = Lt, e.watch(s, () => {
    if (e.paused && !e.reduced && r >= 0) return;
    const y = Number.parseFloat(getComputedStyle(o).top) || 0, l = Math.max(1, s.offsetHeight - o.offsetHeight), k = e.reduced ? 1 : Ge((y - s.getBoundingClientRect().top) / l);
    k !== r && b(k), r = k;
  });
}
const ve = (t, e = 0, s = 1) => Math.max(e, Math.min(s, t)), Pt = (t) => {
  const e = ve(t);
  return e * e * (3 - 2 * e);
};
function Ft(t) {
  var f;
  const e = matchMedia("(prefers-reduced-motion: reduce)"), s = t.querySelector("#motion-toggle"), o = /* @__PURE__ */ new Map();
  let a = !1, n = 0, i = 0, r = 0;
  function b(m) {
    n = 0;
    const $ = i ? Math.min(0.08, (m - i) / 1e3) : 0;
    if (i && m - i < 32 && !y()) {
      n = requestAnimationFrame(b);
      return;
    }
    i = m, y() || (r += $), o.forEach((x) => {
      x.visible && x.draw(r, y() ? 0 : $);
    }), !y() && [...o.values()].some((x) => x.visible) && (n = requestAnimationFrame(b));
  }
  function y() {
    return a || e.matches || document.hidden || !h;
  }
  function l() {
    n || (i = 0, n = requestAnimationFrame(b));
  }
  function k() {
    t.dataset.motion = y() ? "paused" : "running", s.textContent = a ? "Resume motion" : e.matches || !h ? "Motion reduced" : "Pause motion", s.setAttribute("aria-pressed", String(a || e.matches || !h)), s.disabled = e.matches || !h, l();
  }
  const h = typeof IntersectionObserver > "u" ? null : new IntersectionObserver((m) => {
    m.forEach(($) => {
      const x = o.get($.target);
      x && (x.visible = $.isIntersecting);
    }), l();
  }, { rootMargin: "60px 0px" });
  return s.addEventListener("click", () => {
    a = !a, k();
  }), (f = e.addEventListener) == null || f.call(e, "change", k), document.addEventListener("visibilitychange", k), k(), {
    get reduced() {
      return e.matches || !h;
    },
    get paused() {
      return y();
    },
    refresh: l,
    watch(m, $) {
      o.set(m, { draw: $, visible: !h }), h == null || h.observe(m), $(r, 0);
    }
  };
}
function Ot(t, e) {
  const s = (o) => {
    const a = Math.sin(o * 127.1 + 311.7) * 43758.5453;
    return a - Math.floor(a);
  };
  ["context", "results"].forEach((o) => {
    const a = t.querySelector(`#${o} .section-head`), n = document.createElement("canvas");
    n.width = 360, n.height = 240, n.className = "particle-glyph", n.setAttribute("aria-hidden", "true"), a.append(n), a.classList.add("has-glyph");
    const i = document.createElement("canvas");
    i.width = 60, i.height = 40;
    const r = i.getContext("2d");
    r.strokeStyle = "#fff", r.fillStyle = "#fff", r.lineWidth = 2, [10, 23, 36, 49].forEach((f, m) => r.fillRect(f, 32 - (m + 1) * 6, 6, (m + 1) * 6)), r.fillRect(7, 34, 50, 1);
    const b = r.getImageData(0, 0, 60, 40).data, y = [];
    for (let f = 0; f < 40; f++) for (let m = 0; m < 60; m++) {
      if (b[(f * 60 + m) * 4 + 3] < 100) continue;
      const $ = f * 60 + m, x = Math.sqrt(-2 * Math.log(Math.max(1e-4, s($ + 1)))) * 90, w = s($ + 2) * Math.PI * 2;
      y.push({ x: m * 6, y: f * 6, x0: 180 + Math.cos(w) * x, y0: 120 + Math.sin(w) * x, delay: s($ + 3) * 0.24 });
    }
    const l = n.getContext("2d"), k = getComputedStyle(a).getPropertyValue("--ink").trim() || "#eef0ff";
    let h = 0;
    e.watch(a, (f, m) => {
      const $ = n.getBoundingClientRect().top, x = e.reduced ? 1 : ve((innerHeight * 0.95 - $) / Math.max(1, innerHeight * 0.6));
      h += (x - h) * (m ? 1 - Math.exp(-m / 0.14) : 1), l.clearRect(0, 0, 360, 240), l.fillStyle = k;
      for (let w = 0; w < 180; w++) {
        const L = s(w + Math.floor(f * 2) * 53);
        L < 0.65 || (l.globalAlpha = (0.08 + L * 0.1) * (1 - h * 0.6), l.fillRect(Math.floor(s(w) * 60) * 6, Math.floor(s(w + 9) * 40) * 6, 3, 3));
      }
      y.forEach((w, L) => {
        const c = Pt((h - w.delay) / (1 - w.delay)), p = w.x0 + (w.x - w.x0) * c, u = w.y0 + (w.y - w.y0) * c;
        l.fillStyle = L % 11 === 0 ? "#0f9d87" : k, l.globalAlpha = 0.35 + c * 0.6, l.fillRect(p, u, 1.5 + c * 2, 1.5 + c * 2), c > 0 && c < 0.95 && (l.strokeStyle = "#0f9d87", l.globalAlpha = 0.1 * Math.sin(c * Math.PI), l.beginPath(), l.moveTo(w.x0, w.y0), l.lineTo(p, u), l.stroke());
      }), l.globalAlpha = 1, n.dataset.progress = h.toFixed(2);
    });
  });
}
function jt(t, e) {
  if (typeof IntersectionObserver > "u") return;
  const s = new IntersectionObserver((o) => o.forEach((a) => {
    a.isIntersecting && (a.target.classList.add("is-revealed"), s.unobserve(a.target), a.target.matches(".results") && a.target.querySelectorAll("dd").forEach((n) => {
      const i = n.textContent, r = i.match(/^([−+]?)(\d+(?:\.\d+)?)(.*)$/);
      if (!r || i.includes("→") || e.reduced || e.paused) return;
      const b = performance.now(), y = r[2].includes(".") ? 1 : 0;
      function l(k) {
        const h = e.paused ? 1 : ve((k - b) / 1100);
        n.textContent = r[1] + (Number(r[2]) * (1 - Math.pow(1 - h, 3))).toFixed(y) + r[3], h < 1 ? requestAnimationFrame(l) : n.textContent = i;
      }
      requestAnimationFrame(l);
    }));
  }), { threshold: 0.16 });
  t.querySelectorAll(".section-head h2, .results").forEach((o) => {
    if (o.matches("h2")) {
      const a = o.textContent.match(/[^.]+\.?/g) ?? [];
      o.textContent = "", a.forEach((n, i) => {
        const r = document.createElement("span");
        r.className = "reveal-line";
        const b = document.createElement("span");
        b.textContent = n.trim() + " ", b.style.setProperty("--line-index", String(i)), r.append(b), o.append(r);
      });
    }
    o.classList.add("scroll-reveal"), s.observe(o);
  });
}
function Bt(t) {
  const e = Ft(t);
  rt(t, e), Ot(t, e), It(t, e), jt(t, e);
}
const Ce = (t) => t.replace(/[&<>]/g, (e) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" })[e]);
function Ht(t) {
  t.classList.add("openers-c");
  const e = [];
  t.querySelectorAll(".section-head").forEach((n) => {
    const i = n.closest("section"), r = n.querySelector(".eyebrow"), b = n.querySelector("h2");
    if (!i || !b) return;
    const y = b.textContent.replace(/\s+/g, " ").trim(), [l, k = ""] = r ? r.textContent.split("·").map((f) => f.trim()) : [y], h = document.createElement("div");
    h.className = "opener-side", h.innerHTML = `<b>${Ce(l)}</b>${k ? `<small>${Ce(k)}</small>` : ""}<i class="opener-track" aria-hidden="true"><i></i></i>`, r ? r.replaceWith(h) : (n.prepend(h), b.classList.add("opener-hidden")), n.parentElement === i && i.classList.add("opener-grid"), e.push({ section: i, line: h.querySelector(".opener-track > i") });
  });
  let s = 0;
  const o = () => {
    s = 0;
    for (const { section: n, line: i } of e) {
      const r = n.getBoundingClientRect(), b = Math.min(1, Math.max(0, (innerHeight * 0.35 - r.top) / Math.max(1, r.height - innerHeight * 0.5)));
      i.style.transform = `scaleY(${b.toFixed(4)})`;
    }
  }, a = () => {
    s || (s = requestAnimationFrame(o));
  };
  addEventListener("scroll", a, { passive: !0 }), addEventListener("resize", a), o();
}
function Nt(t) {
  if (typeof IntersectionObserver > "u" || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const e = [
    [".request-demo", "rise"],
    [".paper-teaser", "wipe"],
    ["#method .grid > .panel", "rise"],
    [".experiment-workspace", "rise"],
    [".simulation-results", "rise"],
    [".paper-results", "rise"],
    [".citation", "rise"],
    [".footer", "rise"]
  ], s = new IntersectionObserver((o) => o.forEach((a) => {
    a.isIntersecting && (a.target.classList.add("is-in"), s.unobserve(a.target));
  }), { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });
  for (const [o, a] of e)
    t.querySelectorAll(o).forEach((n, i) => {
      var r;
      n.getBoundingClientRect().top < innerHeight || (n.classList.add("enter", `enter-${a}`), (r = n.parentElement) != null && r.classList.contains("grid") && n.style.setProperty("--enter-delay", `${i * 90}ms`), s.observe(n));
    });
}
const B = document.querySelector("#app");
if (!B) throw new Error("Missing #app root element.");
const zt = [
  Mt,
  { title: "Real world", numbers: [["−71.9%", "Input tokens"], ["−52.5%", "Latency"], ["69.7% → 85.0%", "Success rate"]] }
], Dt = {
  tokens: { label: "Input tokens", values: [20.1, 4.3], unit: "M", reduction: "78.6%" },
  latency: { label: "Latency", values: [81.7, 20.2], unit: " min", reduction: "75.3%" }
};
B.innerHTML = `
  <header class="content-nav"><div class="shell header">
    <a class="wordmark" href="#top">SKIM<span>.</span></a>
    <nav aria-label="Project sections">
      <a href="#glance">At a Glance</a><a href="#method">Method</a><a href="#experiments">Experiments</a><a href="#results">Results</a>
    </nav>
    <button class="motion-toggle" id="motion-toggle" type="button" aria-pressed="false">Pause motion</button>
  </div></header>
  <section class="shell section" id="glance" aria-labelledby="glance-title">
    <header class="section-head"><p class="eyebrow">At a Glance · Request by request</p><h2 id="glance-title">What belongs in the next request?</h2><p class="section-intro">One growing history, three ways to build the next request.</p></header>
    ${nt}
  </section>
  <section class="shell section" id="method">
    <div class="method-scroll">
      <div class="method-sticky">
        <header class="section-head method-heading">
          <p class="eyebrow">Method</p><h2>Select the useful records. Keep the prefix stable.</h2>
          <p class="section-intro">SKIM scores a mixed history, preserves the order of the selected records, and adjusts how much to keep as the task changes.</p>
        </header>
        <figure class="record-selection" role="img" aria-label="Twenty screenshots from one LIBERO task appear in pixel frames. As you scroll, some dissolve and the retained pixels regroup around three larger screenshots.">
          <canvas width="960" height="720" aria-hidden="true"></canvas>
        </figure>
      </div>
    </div>
    <figure class="paper-teaser">
      <a href="./assets/figure1-overview.png" target="_blank" rel="noopener noreferrer" aria-label="Open the full-size paper teaser">
        <img src="./assets/figure1-overview.png" width="1320" height="707" loading="lazy" decoding="async" alt="SKIM overview. As a tabletop task progresses, selective key information management retains relevant images, text, actions and memories. A stable prefix, selected history and current observation form the next agent context. The example uses 20.1M versus 4.3M input tokens and 81.7 versus 20.2 minutes.">
      </a>
      <figcaption>Figure 1. Selective Key Information Management across a long-horizon tabletop task.</figcaption>
    </figure>
    <div class="grid four">
      <article class="panel"><h3>Mixed History</h3><p>Collect visual history, plans, action feedback and experience as the task progresses.</p></article>
      <article class="panel"><h3>Select</h3><p>Score records within each modality and retain the smallest ranked subset that reaches the relevance coverage threshold.</p></article>
      <article class="panel"><h3>Render</h3><p>Keep the prefix stable for KV cache reuse, preserve the order of selected records and keep tool calls paired with their results.</p></article>
      <article class="panel"><h3>Retention Policy</h3><p>SKIM-Zero uses a preset coverage threshold. SKIM-Adapt adjusts the threshold to the task stage.</p></article>
    </div>
  </section>
  ${St}
  <section class="shell section" id="context" hidden>
    <header class="section-head">
      <p class="eyebrow">Context Consumption</p><h2>Real-robot context consumption</h2>
      <p class="section-intro">Organize Tabletop / 12-Object Arrangement. Approximate totals for a single example reported in the paper (§IV-C).</p>
    </header>
    <div class="panel chart-panel">
      <div class="controls metric-controls" role="group" aria-label="Comparison metric">
        <button type="button" data-metric="tokens" aria-pressed="true">Input tokens</button>
        <button type="button" data-metric="latency" aria-pressed="false">Latency</button>
      </div>
      <div id="comparison" aria-live="polite"></div>
    </div>
  </section>
  <section class="shell section" id="results">
    <header class="section-head">
      <p class="eyebrow">Results</p><h2>Less context, higher task success.</h2>
      <p class="section-intro">Simulation across LIBERO-PRO and RoboCasa365, plus real-world evaluation from Section IV of the paper.</p>
    </header>
    <div class="grid two">${zt.map((t) => `
      <article class="panel results"><h3>${t.title}</h3>
        <dl>${t.numbers.map(([e, s]) => `<div><dt>${s}</dt><dd>${e}</dd></div>`).join("")}</dl>
        ${t.note ? `<p>${t.note}</p>` : ""}
      </article>`).join("")}
    </div>
    ${Et}
    <details class="paper-results"><summary>Adaptive retention · Paper Table II</summary>
      <p>On in-distribution LIBERO-10 tasks, SKIM-Adapt matches the high-coverage preset’s 100% success (331.57k → 277.54k input tokens; 234.13 → 174.34 s). Out of distribution, the corresponding comparison is 66.67% → 62.96% success, 287.96k → 255.54k input tokens, and 250.25 → 241.91 s.</p>
    </details>
  </section>
  <section class="shell section" id="conclusion">
    <header class="section-head">
      <h2>Conclusion</h2>
      <p class="section-intro">SKIM selects key context while retaining a stable prefix for cache reuse. Adaptive retention lets the amount of history change with the task stage. The reported evaluation covers fixed goals and tabletop settings. Future work includes goals that change during execution and a wider range of embodied platforms.</p>
    </header>
    <div class="citation" id="citation"><h3>BibTeX</h3><p>Camera-ready citation pending.</p></div>
  </section>
  <footer class="shell footer"><a class="wordmark" href="#top">SKIM<span>.</span></a><a href="#top">Back to top ↑</a></footer>
`;
Bt(B);
Ht(B);
Nt(B);
const Kt = B.querySelector("#comparison");
function _e(t) {
  const { label: e, values: s, unit: o, reduction: a } = Dt[t];
  Kt.innerHTML = `
    <p class="chart-summary"><strong>${a} lower</strong> <span>${e.toLowerCase()} with SKIM</span></p>
    ${s.map((n, i) => `
      <div class="bar-row">
        <span>${i === 0 ? "Full History" : "SKIM"}</span><strong>${n.toFixed(1)}${o}</strong>
        <div class="track" aria-hidden="true"><div class="bar ${i === 1 ? "skim-bar" : ""}" style="width:${n / Math.max(...s) * 100}%"></div></div>
      </div>`).join("")}`;
}
const Te = B.querySelectorAll("[data-metric]");
Te.forEach((t) => t.addEventListener("click", () => {
  Te.forEach((e) => e.setAttribute("aria-pressed", String(e === t))), _e(t.dataset.metric === "latency" ? "latency" : "tokens");
}));
const Wt = wt(B, ke);
_e("tokens");
function ke() {
  var o, a;
  const t = location.hash.slice(1);
  Wt(t);
  const e = document.getElementById(t);
  if (!e || !(B != null && B.contains(e))) return;
  const s = e.closest(".replay-information-dialog");
  s && !s.open && ((a = (o = s.parentElement) == null ? void 0 : o.querySelector("[data-information-open]")) == null || a.click());
  for (let n = e.parentElement; n && n !== B; n = n.parentElement)
    n instanceof HTMLDetailsElement && (n.open = !0);
  requestAnimationFrame(() => e.scrollIntoView({ behavior: "instant" }));
}
ke();
window.addEventListener("hashchange", ke);
