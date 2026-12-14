const at = ["Vision", "Plan", "Action", "Experience"], st = [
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
], U = [
  { end: 6, label: "Navigate to the dock" },
  { end: 8, label: "Recover from misalignment" },
  { end: 11, label: "Verify the equipment state" },
  { end: 14, label: "Confirm the latch" },
  { end: 16, label: "Decide what to do next" }
];
function ot([t, , e, s = 0, o = 0]) {
  return t === "Vision" || t === "Action" ? (e + s) / 2 : t === "Plan" ? (e + s + e * o) / 3 : e;
}
const ne = st.map((t, e) => ({ id: e, modality: t[0], title: t[1], value: ot(t) })), nt = 0.6;
function Oe(t, e = nt) {
  const s = /* @__PURE__ */ new Set();
  for (const o of at) {
    const a = t.filter((i) => i.modality === o).sort((i, v) => v.value - i.value || v.id - i.id), n = a.reduce((i, v) => i + v.value, 0);
    let r = 0;
    for (const i of a)
      if (s.add(i.id), r += i.value, e < 1 && n > 0 && r >= n * e) break;
  }
  return s;
}
const je = 4, rt = 0.85, qe = 0.9, it = 1.6, oe = 3.4, lt = 2.6, Be = [
  { name: "Full", pick: (t) => new Set(t.map((e) => e.id)) },
  { name: "Sliding window", pick: (t) => new Set(t.slice(-je).map((e) => e.id)) },
  { name: "SKIM", pick: (t) => Oe(t) }
], ct = ne.length, dt = `<div class="panel request-demo" data-playing="false">
  <div class="glance-steps" aria-hidden="true">${U.map((t, e) => `<i data-step="${e}"></i>`).join("")}<button class="glance-replay" type="button" data-request-replay aria-label="Replay">↻</button></div>
  <div class="glance-rows">${Be.map((t, e) => `
    <div class="glance-row" data-row="${e}">
      <span class="glance-name">${t.name}</span>
      <ol class="glance-track" aria-label="${t.name}: records in original order">${ne.map((s) => `<li data-id="${s.id}" data-state="none"${s.value >= rt ? ' data-key="true"' : ""} title="${s.id + 1} · ${s.modality} · ${s.title}"></li>`).join("")}</ol>
      <span class="glance-size"><i style="--k:0"></i><b data-count>0</b></span>
    </div>`).join("")}
  </div>
  <div class="glance-legend" aria-hidden="true"><span><i class="kept"></i>sent</span><span><i class="dropped"></i>left out</span><span><i class="key"></i>high score</span></div>
  <p class="glance-status" data-request-status role="status" aria-live="polite" aria-atomic="true"></p>
</div>`;
function pt(t, e) {
  const s = t.querySelector(".request-demo"), o = [...s.querySelectorAll(".glance-row")], a = o.map((h) => [...h.querySelectorAll("li")]), n = [...s.querySelectorAll("[data-step]")], r = s.querySelector("[data-request-status]");
  let i = 0, v = 0, g = "";
  function l() {
    var R;
    const h = U[i].end, b = ((R = U[i - 1]) == null ? void 0 : R.end) ?? 0, m = v >= qe ? h : b + Math.min(h - b, Math.floor(v / qe * (h - b + 1))), $ = v >= it, q = `${i}-${m}-${$}`;
    if (q === g) return;
    g = q;
    const S = ne.slice(0, h);
    n.forEach((c, f) => c.dataset.on = String(f <= i)), Be.forEach((c, f) => {
      const u = c.pick($ ? S : ne.slice(0, b));
      a[f].forEach((w, x) => {
        const M = x >= m ? "none" : !$ && x >= b ? "new" : u.has(x) ? "kept" : "dropped";
        w.dataset.state !== M && (w.style.setProperty("--d", `${$ && x < h ? x * 28 : 0}ms`), w.dataset.state = M);
      });
      const p = u.size;
      o[f].querySelector(".glance-size i").style.setProperty("--k", String(p / ct)), o[f].querySelector("[data-count]").textContent = String(p);
    }), $ && (r.textContent = `Request ${i + 1} of ${U.length}: Full sends ${S.length} records, sliding window ${Math.min(je, S.length)}, SKIM ${Oe(S).size}.`);
  }
  const y = () => {
    i = U.length - 1, v = oe, l();
  };
  s.querySelector("[data-request-replay]").addEventListener("click", () => {
    i = 0, v = 0, g = "", l(), e.refresh();
  }), e.reduced ? y() : l(), e.watch(s, (h, b) => {
    if (e.reduced) {
      (v < oe || i < U.length - 1) && y();
      return;
    }
    if (!b) return;
    v += b;
    const m = i === U.length - 1;
    v >= (m ? oe + lt : oe) && (i = m ? 0 : i + 1, v = 0), s.dataset.playing = "true", l();
  });
}
const ae = (t) => {
  const e = Math.floor(t * 10 + 1e-3);
  return `${Math.floor(e / 600)}:${(e % 600 / 10).toFixed(1).padStart(4, "0")}`;
};
function He(t, e, s, o) {
  var v;
  if (typeof IntersectionObserver > "u") return;
  let a = !1, n = !1;
  const r = new IntersectionObserver((g) => {
    a = g.some((l) => l.isIntersecting && l.intersectionRatio >= 0.35), i();
  }, { threshold: 0.35, rootMargin: "-70px 0px 0px" });
  function i() {
    var g;
    n || !a || document.hidden || t.closest("[hidden]") || s.disabled || s.getAttribute("aria-pressed") === "true" || e.some((l) => l.readyState < 1 || l.error) || ((g = document.querySelector("#motion-toggle")) == null ? void 0 : g.getAttribute("aria-pressed")) !== "true" && (n = !0, r.disconnect(), o());
  }
  e.forEach((g) => {
    g.addEventListener("loadedmetadata", i), g.addEventListener("play", () => {
      n = !0, r.disconnect();
    }, { once: !0 });
  }), document.addEventListener("visibilitychange", i), (v = document.querySelector("#motion-toggle")) == null || v.addEventListener("click", () => queueMicrotask(i)), r.observe(e[0]);
}
const Ne = `
  <div class="replay-video-retry" data-video-retry hidden>
    <p class="replay-note" role="status">A recording could not load.</p>
    <button class="button" type="button">Reload video</button>
  </div>`;
function ze(t, e, s) {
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
    for (const r of e.filter((i) => i.error)) {
      const i = new URL(r.src);
      i.searchParams.set("reload", n), r.preload = "metadata", r.src = i.href;
    }
    a();
  }), a();
}
const he = 208, me = 122, ut = 65, ht = 48, _ = 8, mt = Array.from(
  { length: Math.ceil(me / _) },
  (t, e) => Array.from({ length: he / _ }, (s, o) => {
    const a = o * _, n = e * _, r = (e * 37 + o * 17) % 43 / 42;
    return {
      x: a,
      y: n,
      height: Math.min(_, me - n),
      delay: (1 - a / he) * 0.26 + r * 0.18,
      driftX: 12 + r * 51,
      driftY: -14 - (e * 19 + o * 29) % 34,
      spark: (e * 3 + o * 7) % 13 === 0
    };
  })
).flat();
function Ee(t, e, s) {
  const o = t.getContext("2d");
  o.clearRect(0, 0, t.width, t.height), o.fillStyle = "#7fe9d6";
  const a = (e instanceof HTMLImageElement ? e.naturalWidth : e.width) / he, n = (e instanceof HTMLImageElement ? e.naturalHeight : e.height) / me;
  for (const r of mt) {
    const i = Math.max(0, (s - r.delay) / (1 - r.delay)), v = i * (0.55 + i * 0.45), g = Math.round(ut + r.x + r.driftX * v), l = Math.round(ht + r.y + r.driftY * v), y = 1 - 0.7 * i;
    o.globalAlpha = 1 - i, o.drawImage(e, r.x * a, r.y * n, _ * a, r.height * n, g, l, Math.ceil(_ * y), Math.ceil(r.height * y)), r.spark && i > 0.06 && (o.globalAlpha = (1 - i) * 0.55, o.fillRect(g, l, Math.ceil(4 * y), Math.ceil(4 * y)));
  }
  o.globalAlpha = 1;
}
const Ae = { pending: "Not yet observed", kept: "Included in model input", dropped: "Not included in model input", current: "Latest action, included in model input" };
function gt(t, e, s, o) {
  return `<section class="memory-flow-method" aria-labelledby="replay-memory-${s}">
    <header><h4 id="replay-memory-${s}">${e}</h4><span class="memory-flow-budget"></span><span class="memory-flow-count"></span></header>
    <div class="memory-flow-board" data-phase="timeline">
      <ol class="memory-flow-grid" aria-label="Sampled visual observations in action order">${t.steps.map((a) => `<li class="memory-flow-record" data-state="pending">
        <div class="memory-flow-slot"><img src="${o(a)}" width="208" height="122" alt=""><canvas width="338" height="218" aria-hidden="true" hidden></canvas></div>
        <span class="replay-memory-label">Step ${a}</span></li>`).join("")}</ol>
      <div class="memory-flow-stack" aria-hidden="true" hidden><div class="memory-flow-deck"></div></div>
    </div></section>`;
}
function ft(t, e) {
  const s = t.querySelector(".memory-flow-board"), o = t.querySelector(".memory-flow-stack"), a = t.querySelector(".memory-flow-deck"), n = t.querySelector(".memory-flow-count"), r = t.querySelector(".memory-flow-budget"), i = [...t.querySelectorAll(".memory-flow-record")].map((h) => ({ element: h, image: h.querySelector("img"), canvas: h.querySelector("canvas"), state: "pending" }));
  let v = -1, g = !1, l = 0;
  function y() {
    cancelAnimationFrame(l), i.forEach(({ element: h, canvas: b }) => {
      b.hidden = !0, h.classList.remove("is-dissolving");
    });
  }
  return (h, b, m, $, q, S) => {
    if (v === h && g === $ && !S) return;
    y();
    const R = s.getBoundingClientRect();
    q && (q = R.bottom > 0 && R.top < innerHeight);
    const c = e.requests[h - 1], f = [], u = [];
    if (i.forEach((p, w) => {
      const x = e.steps[w], M = (c == null ? void 0 : c.states[w]) ?? "pending", A = M === "kept" && x === b && !$ ? "current" : M;
      A === "dropped" && (p.state === "kept" || p.state === "current") && p.image.naturalWidth && f.push(p), (A === "kept" || A === "current") && u.push(p), p.state = A, p.element.dataset.state = A, p.element.setAttribute("aria-label", `Action ${x} · ${Ae[A]}`), p.element.title = Ae[A];
    }), r.textContent = m === void 0 ? "—" : `${m.toLocaleString("en-US")} input tokens`, n.textContent = c ? `${c.images} / ${c.candidates} images sent · ${u.length} / ${i.length} sample cards included` : "Waiting for first request", o.hidden = !$ || !u.length, $ && u.length && !g) {
      const p = a.getBoundingClientRect();
      a.replaceChildren(...u.map(({ image: w }, x) => {
        const M = document.createElement("img");
        M.className = "memory-flow-layer", M.src = w.src, M.alt = "";
        const A = x - (u.length - 1) / 2;
        if (M.style.setProperty("--pile-layer", String(u.length - x)), M.style.setProperty("--pile-rest", `translate(${A * 7}px, ${A * 3}px) rotate(${A * 2}deg)`), q && p.width) {
          const F = w.getBoundingClientRect();
          M.style.setProperty("--pile-start", `translate(${F.left - p.left}px, ${F.top - p.top}px) scale(${F.width / p.width})`), M.style.setProperty("--pile-delay", `${x * 35}ms`), M.classList.add("memory-flow-layer-in");
        }
        return M;
      }));
    } else $ || a.replaceChildren();
    if (s.dataset.phase = o.hidden ? "timeline" : "stack", q && !$ && h > v && f.length) {
      const p = performance.now();
      for (const { element: x, canvas: M, image: A } of f)
        x.classList.add("is-dissolving"), Ee(M, A, 0), M.hidden = !1;
      const w = (x) => {
        const M = (x - p) / 520;
        if (M >= 1) {
          y();
          return;
        }
        for (const { canvas: A, image: F } of f) Ee(A, F, M);
        l = requestAnimationFrame(w);
      };
      l = requestAnimationFrame(w);
    }
    v = h, g = $;
  };
}
const yt = {
  input: "Input tokens",
  cached: "Cached tokens",
  latency: "Request latency"
}, bt = new Intl.NumberFormat("en", { notation: "compact", maximumFractionDigits: 1 }), vt = new Intl.NumberFormat("en"), De = { time: 0, requests: 0, input: 0, cached: 0, latency: 0 };
function Re(t, e = !1) {
  const s = e ? Math.floor(t * 10 + 1e-3) / 10 : Math.floor(t);
  return `${Math.floor(s / 60)}:${(s % 60).toFixed(e ? 1 : 0).padStart(e ? 4 : 2, "0")}`;
}
function $t(t, e) {
  let s = De;
  return t.map((o, a) => s = {
    time: e[a],
    requests: a + 1,
    input: s.input + (o.input ?? 0),
    cached: s.cached + (o.cached ?? 0),
    latency: s.latency + (o.latency ?? 0)
  });
}
const Ke = `
  <section class="replay-log-chart" aria-label="Synchronized request log">
    <div class="replay-log-plot">
      <canvas height="180" role="img" aria-label="Cumulative request metrics up to the current video time"></canvas>
      <div class="replay-log-legend"></div>
    </div>
    <div class="replay-log-head">
      <h4>Request log over time</h4>
      <div class="controls" role="group" aria-label="Chart metric">
        ${Object.entries(yt).map(([t, e]) => `<button type="button" data-log-metric="${t}">${e}</button>`).join("")}
      </div>
    </div>
  </section>`;
function We(t, e, s = "input") {
  const o = t.querySelector("canvas"), a = o.getContext("2d"), n = [...t.querySelectorAll("[data-log-metric]")], r = t.querySelector(".replay-log-plot"), i = t.querySelector(".replay-log-legend"), v = matchMedia("(prefers-reduced-motion: reduce)");
  i.innerHTML = e.map((c) => `<div style="--run-color:${c.color}"><span>${c.name}</span><strong></strong><small></small></div>`).join("");
  const g = [...i.querySelectorAll("div")].map((c) => ({
    element: c,
    value: c.querySelector("strong"),
    caption: c.querySelector("small")
  }));
  let l = s, y = s, h = 0, b, m = e.map(() => 0), $ = e.map(() => !0);
  const q = Math.max(...e.map((c) => c.duration));
  function S() {
    const c = e.map((E, T) => kt(E.points, m[T]));
    if (g.forEach(({ element: E, value: T, caption: C }, P) => {
      E.hidden = !$[P];
      const z = c[P];
      E.dataset.requests = String(z.requests), E.dataset.time = m[P].toFixed(2), T.textContent = l === "latency" ? `${z.latency.toFixed(2)} s` : `${vt.format(z[l])} tokens`, C.textContent = `${z.requests} requests · ${Re(m[P], !0)}`;
    }), !a || o.clientWidth === 0) return;
    const f = o.clientWidth, u = o.clientHeight, p = window.devicePixelRatio || 1, w = [Math.round(f * p), Math.round(u * p)];
    (o.width !== w[0] || o.height !== w[1]) && (o.width = w[0], o.height = w[1]), a.setTransform(p, 0, 0, p, 0, 0), a.clearRect(0, 0, f, u);
    const x = getComputedStyle(t), M = x.getPropertyValue("--muted").trim() || "#a5a6ba", A = x.getPropertyValue("--line-strong").trim() || "#4a4d62", F = 16, O = u - 45, H = 52, X = f - 15, N = Math.max(1, ...e.map((E) => {
      var T;
      return ((T = E.points.at(-1)) == null ? void 0 : T[l]) ?? 0;
    })), D = (E) => H + (X - H) * E / q, K = (E) => O - (O - F) * E / N;
    a.font = "11px ui-monospace, monospace", a.textBaseline = "middle", a.fillStyle = M, a.strokeStyle = A, a.lineWidth = 1, a.textAlign = "right";
    for (let E = 0; E <= 4; E++) {
      const T = N * E / 4, C = K(T);
      a.beginPath(), a.moveTo(H, C), a.lineTo(X, C), a.stroke(), a.fillText(bt.format(T), H - 8, C);
    }
    a.textAlign = "center";
    const se = f < 420 ? 2 : 4;
    for (let E = 0; E <= se; E++) {
      const T = q * E / se;
      a.fillText(Re(T), D(T), O + 14);
    }
    a.fillText("Video time", (H + X) / 2, O + 32);
    function L(E) {
      a.beginPath(), a.moveTo(D(E), F), a.lineTo(D(E), O), a.stroke();
    }
    e.forEach((E, T) => {
      if (!$[T]) return;
      const C = Math.max(0, Math.min(m[T], E.duration));
      a.strokeStyle = E.color, a.fillStyle = E.color, a.globalAlpha = 0.33, a.lineWidth = 1, a.setLineDash([3, 4]);
      for (const P of E.cuts ?? []) P <= C && L(P);
      a.setLineDash([]), a.globalAlpha = 0.65, L(C), a.globalAlpha = 1, j(E, C), a.beginPath(), a.arc(D(C), K(c[T][l]), 4, 0, 2 * Math.PI), a.fill();
    });
    function j(E, T) {
      var P, z;
      let C = 0;
      a.lineWidth = 2, a.beginPath(), a.moveTo(H, K(((P = E.points[0]) == null ? void 0 : P.time) === 0 ? E.points[0][l] : 0)), ((z = E.points[0]) == null ? void 0 : z.time) === 0 && (C = E.points[0][l]);
      for (const Y of E.points) {
        if (Y.time > T + 1e-3) break;
        a.lineTo(D(Math.min(Y.time, T)), K(C)), C = Y[l], a.lineTo(D(Math.min(Y.time, T)), K(C));
      }
      a.lineTo(D(T), K(C)), a.stroke();
    }
  }
  async function R(c, f = !0) {
    var p;
    const u = ++h;
    if (y = c, b == null || b.cancel(), b = void 0, n.forEach((w) => w.setAttribute("aria-pressed", String(w.dataset.logMetric === c))), c === l || !f || v.matches || typeof r.animate != "function" || ((p = document.querySelector("#motion-toggle")) == null ? void 0 : p.getAttribute("aria-pressed")) === "true") {
      l = c, S();
      return;
    }
    try {
      if (b = r.animate([
        { opacity: 1, transform: "translateY(0)" },
        { opacity: 0, transform: "translateY(-8px)" }
      ], { duration: 120, easing: "ease-in", fill: "forwards" }), await b.finished, u !== h) return;
      l = c, S(), b.cancel(), b = r.animate([
        { opacity: 0, transform: "translateY(10px)" },
        { opacity: 1, transform: "translateY(0)" }
      ], { duration: 220, easing: "cubic-bezier(.16,1,.3,1)" }), await b.finished;
    } catch {
      if (u !== h) return;
      l = c, S();
    }
    u === h && (b == null || b.cancel(), b = void 0);
  }
  return n.forEach((c) => c.addEventListener("click", () => {
    R(c.dataset.logMetric);
  })), v.addEventListener("change", () => {
    R(y, !1);
  }), typeof ResizeObserver < "u" && new ResizeObserver(S).observe(o), R(l, !1), (c, f = $) => {
    m = c, $ = f, S();
  };
}
function kt(t, e) {
  for (let s = t.length - 1; s >= 0; s--)
    if (t[s].time <= e + 1e-3) return t[s];
  return De;
}
const G = ["Full History", "SKIM"], ge = new Intl.NumberFormat("en-US"), Te = (t) => `${t.toFixed(2)} s`, le = (t) => t === null ? "Not reported" : ge.format(t), ce = (t, e) => t.requests.reduce((s, o) => s + (o[e] ?? 0), 0), fe = {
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
}, St = (t) => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, "0")}`;
async function wt(t, e) {
  const { title: s, eyebrow: o, chapters: a } = fe[e], n = e.startsWith("robocasa") ? "latency" : "input", r = `./assets/replays/${e}/`, [i, v, g] = await Promise.all([fetch(`${r}episode.json`), fetch(`${r}frame-map.json`), fetch(`${r}memory.json`)]);
  if (!i.ok || !v.ok || !g.ok) throw new Error("Could not load the local replay data.");
  const l = await i.json(), y = await v.json(), h = await g.json(), b = l.runs.map((d) => y[d.mode]), m = b.map(({ fps: d, endFrames: k }) => k[k.length - 1] / d), $ = Math.max(...m), q = l.runs.reduce((d, k) => d + k.requests.length, 0), S = l.runs.map((d) => d.requests.filter((k) => k.input !== null).length), R = l.runs.some((d, k) => S[k] < d.requests.length), c = b.some((d) => d.alignment === "estimated");
  t.innerHTML = `
    <div class="replay-panel">
      <header class="experiment-case-heading"><p class="eyebrow">${o}</p>
      <h3 id="${e}-title">${s}</h3><p data-instruction></p>${l.model ? `<p class="replay-note">Model · ${l.model}</p>` : ""}</header>
      <div class="experiment-layout">
      <div class="experiment-media">
      <div class="pixel-vessels replay-sim-pair">${l.runs.map((d, k) => `<figure class="pixel-vessel pixel-vessel-${k}">
        <figcaption><span class="pixel-key" aria-hidden="true"></span><strong>${G[k]}</strong></figcaption>
        <video muted playsinline preload="metadata" aria-label="${G[k]} simulation recording" poster="${r}${k === 0 ? "cover" : "nc-cover"}.webp" src="${r}${d.mode}.mp4"></video>
      </figure>`).join("")}</div>
      </div>
      <div class="experiment-log">
      ${Ke}
      </div>
      <div class="experiment-playback">
      <div class="replay-scrub"><button class="button replay-play" id="${e}-stats-play" type="button" aria-label="播放" aria-pressed="false" disabled></button><label for="${e}-time"><output id="${e}-clock">0:00.0 / ${ae($)}</output></label><input id="${e}-time" type="range" min="0" max="${$}" step="0.05" value="0" aria-label="播放进度" disabled></div>
      <p class="replay-note" data-sync-error role="status" hidden></p>
      ${Ne}
      <p class="replay-note">${c ? "Estimated video alignment. Unreported internal action frames are fitted to each recording’s length. " : ""}Requests are grouped at the end of their logged action. Setup requests appear at 0:00. Token counts and summed model request latency come from the request logs. The recordings omit model waiting time.</p>
      ${R ? `<p class="replay-note">Token usage reported: ${l.runs.map((d, k) => `${G[k]} ${S[k]}/${d.requests.length}`).join(" · ")}. Latency includes all requests.</p>` : ""}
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
        <div class="memory-flow-methods">${l.runs.map((d, k) => gt(h[d.mode], G[k], `${e}-${k}`, (I) => `${r}${d.mode}-obs-${I}.jpg`)).join("")}</div>
        <p class="replay-note">The token badge shows the current request. The main chart shows cumulative usage.</p>
      </section>
      <div class="replay-head replay-history"><div><p class="eyebrow">Task History</p><h3>Jump to a recorded moment</h3></div><span class="replay-tag">Full History thumbnails · shared video clock</span></div>
      <div class="replay-frames">${a.map((d, k) => `<button type="button" data-chapter="${d}" aria-pressed="${k === 0}" disabled><img width="256" height="256" src="${r}frame-${d}.jpg" alt="" loading="lazy"><span>${d === 0 ? "Initial scene" : k === a.length - 1 ? "Final scene" : `Checkpoint ${String(k).padStart(2, "0")}`} <b>${St(d)}</b></span></button>`).join("")}</div>
      </div>
      <section aria-labelledby="${e}-request-log"><h3 id="${e}-request-log">Request data (${q} rows)</h3><div class="cost-scroll" role="region" aria-label="Request data" tabindex="0">
      <table class="cost-table"><thead><tr>${["Run", "Request", "Latest action", c ? "Estimated video time" : "Video time", "Input tokens", "Cached input", "Output tokens", "Latency"].map((d) => `<th scope="col">${d}</th>`).join("")}</tr></thead><tbody>${l.runs.map((d, k) => d.requests.map((I, W) => `<tr><th scope="row">${G[k]}</th><td>${W + 1}</td><td>${I.step ?? "—"}</td><td>${I.step === null ? "Setup" : `${(b[k].endFrames[I.step] / b[k].fps).toFixed(2)} s`}</td><td>${le(I.input)}</td><td>${le(I.cached)}</td><td>${le(I.output)}</td><td>${Te(I.latency)}</td></tr>`).join("")).join("")}</tbody></table></div></section>
      <section aria-labelledby="${e}-totals-title"><h3 id="${e}-totals-title">Episode totals</h3>
      <div class="cost-scroll" role="region" aria-label="Episode totals" tabindex="0"><table class="cost-table"><thead><tr><th scope="col">Metric</th>${G.map((d) => `<th scope="col">${d}</th>`).join("")}</tr></thead><tbody>${[
    ["Task outcome", ...l.runs.map((d) => d.success ? "Success" : "Failure")],
    ["Robot actions", ...l.runs.map((d) => d.steps)],
    ["Model requests", ...l.runs.map((d) => d.requests.length)],
    ["Total input tokens (incl. cached)", ...l.runs.map((d) => ge.format(ce(d, "input")))],
    ["Total cached input tokens", ...l.runs.map((d) => ge.format(ce(d, "cached")))],
    ["Summed model request latency", ...l.runs.map((d) => Te(ce(d, "latency")))],
    ...l.runs.every((d) => d.elapsed !== void 0) ? [["Total run elapsed", ...l.runs.map((d) => `${d.elapsed.toFixed(1)} s`)]] : [],
    ["Task wall-clock duration", ...l.runs.map((d) => `${d.duration.toFixed(2)} s`)]
  ].map(([d, k, I]) => `<tr><th scope="row">${d}</th><td>${k}</td><td>${I}</td></tr>`).join("")}</tbody></table></div>
      <p class="replay-note">Both runs start with the same task and seed. Totals reflect each run’s request count and usage per request.</p>
      </section>
      </div>
      </dialog>
      </div>
    </div>`, t.querySelector("[data-instruction]").textContent = l.task;
  const f = [...t.querySelectorAll("video")], u = f[m.indexOf($)], p = [...t.querySelectorAll("[data-chapter]")], w = t.querySelector(`#${e}-time`), x = t.querySelector(`#${e}-clock`), M = t.querySelector(`#${e}-stats-play`), A = t.querySelector(".replay-information-dialog"), F = t.querySelector("[data-information-open]"), O = t.querySelector("[data-sync-error]"), H = [...t.querySelectorAll(".replay-memory .memory-flow-method")].map((d, k) => ft(d, h[l.runs[k].mode])), X = window.matchMedia("(prefers-reduced-motion: reduce)"), N = document.querySelector("#motion-toggle"), D = b.map((d) => d.endFrames.map((k) => k / d.fps)), K = l.runs.map((d, k) => d.requests.map((I) => I.step === null ? 0 : D[k][I.step])), se = We(t.querySelector(".replay-log-chart"), l.runs.map((d, k) => ({
    name: G[k],
    color: k === 0 ? "#646158" : "#346b59",
    duration: m[k],
    points: $t(d.requests, K[k])
  })), n);
  let L = 0, j = !1, E = 0;
  function T(d = !1, k = !1) {
    w.value = String(L), x.value = `${ae(L)} / ${ae($)}`, M.setAttribute("aria-pressed", String(j)), M.setAttribute("aria-label", j ? "暂停" : L >= $ ? "重新播放" : "播放");
    const I = a.filter((W) => W <= L + 1e-3).length - 1;
    p.forEach((W, ee) => W.setAttribute("aria-pressed", String(ee === I))), se(m.map((W) => Math.min(L, W))), l.runs.forEach((W, ee) => {
      const Me = K[ee].filter((tt) => tt <= L + 1e-3).length, et = L >= m[ee], Z = W.requests[Me - 1];
      H[ee](Me, (Z == null ? void 0 : Z.step) ?? null, (Z == null ? void 0 : Z.input) ?? void 0, et, d && !X.matches && (N == null ? void 0 : N.getAttribute("aria-pressed")) !== "true", k || !d);
    });
  }
  function C() {
    E++, j = !1, f.forEach((d) => d.pause());
  }
  function P(d) {
    C(), L = Math.max(0, Math.min(d, $)), f.forEach((k, I) => {
      k.currentTime = Math.min(L, m[I]);
    }), T(!1, !0);
  }
  function z(d) {
    O.hidden = !1, O.textContent = d;
  }
  function Y(d) {
    M.disabled = w.disabled = !d, p.forEach((k) => {
      k.disabled = !d;
    });
  }
  async function we() {
    if (j) {
      L = u.currentTime, P(L);
      return;
    }
    L >= $ ? P(0) : P(L), O.hidden = !0;
    const d = E;
    j = !0, T();
    try {
      await Promise.all(f.map((k, I) => L < m[I] ? k.play() : Promise.resolve()));
    } catch {
      d === E && (C(), T(), z("Playback could not start. Try playing again."));
    }
  }
  M.addEventListener("click", () => {
    we();
  }), u.addEventListener("timeupdate", () => {
    j && (L = u.currentTime, f.forEach((d, k) => {
      d !== u && (L >= m[k] ? (d.paused || d.pause(), d.currentTime !== m[k] && (d.currentTime = m[k])) : !d.seeking && Math.abs(d.currentTime - L) > 0.15 && (d.currentTime = L));
    }), T(!0));
  }), u.addEventListener("ended", () => {
    j && (C(), L = $, T(!0, !0));
  });
  function xe() {
    if (!f.some((d) => d.readyState < 1)) {
      if (f.some((d, k) => Math.abs(d.duration - m[k]) >= 0.05)) {
        z("The recording lengths do not match the local action frame map.");
        return;
      }
      O.hidden = !0, Y(!0), L > 0 && P(L);
    }
  }
  return f.forEach((d) => d.addEventListener("loadedmetadata", xe)), ze(t, f, () => {
    C(), Y(!1), O.hidden = !0, T();
  }), w.addEventListener("input", () => P(w.valueAsNumber)), p.forEach((d) => d.addEventListener("click", () => P(Number(d.dataset.chapter)))), F.addEventListener("click", () => {
    A.open || (A.showModal(), T(!1, !0));
  }), A.querySelector("[data-information-close]").addEventListener("click", () => A.close()), A.addEventListener("click", (d) => {
    if (d.target !== A) return;
    const k = A.getBoundingClientRect();
    (d.clientX < k.left || d.clientX > k.right || d.clientY < k.top || d.clientY > k.bottom) && A.close();
  }), X.addEventListener("change", () => T()), N == null || N.addEventListener("click", () => {
    N.getAttribute("aria-pressed") === "true" && j && P(u.currentTime);
  }), document.addEventListener("visibilitychange", () => {
    document.hidden && j && P(u.currentTime);
  }), T(), xe(), He(t, f, M, we), {
    stop: () => {
      j && P(u.currentTime), A.close();
    }
  };
}
const re = [
  {
    trial: 2,
    cuts: [
      0,
      219.866667,
      463.8,
      593.533333
    ],
    run: {
      seconds: 585.3313,
      requests: 29,
      total: 773524,
      uncachedPlusOutput: 110356,
      cached: 663168,
      output: 2630,
      idle: 265.2,
      input: 770894
    },
    median: {
      seconds: 586.6337,
      requests: 29,
      total: 771108,
      uncachedPlusOutput: 116752,
      cached: 652288,
      output: 2790,
      idle: 254.53,
      input: 768293
    },
    gaps: [
      {
        end: 100.2,
        seconds: 37.183,
        still: 37.18,
        from: "open",
        to: "over"
      },
      {
        end: 150.8,
        seconds: 25.1532,
        still: 25.16,
        from: "trial",
        to: "up"
      },
      {
        end: 218.3,
        seconds: 28.0791,
        still: 28.08,
        from: "drop",
        to: "release"
      },
      {
        end: 249.1,
        seconds: 29.0466,
        still: 29.04,
        from: "release",
        to: "backclear"
      },
      {
        end: 340,
        seconds: 41.7542,
        still: 41.76,
        from: "observe",
        to: "over"
      },
      {
        end: 394.5,
        seconds: 27.5449,
        still: 27.54,
        from: "trial",
        to: "up"
      },
      {
        end: 462.1,
        seconds: 28.9026,
        still: 28.9,
        from: "drop",
        to: "release"
      },
      {
        end: 511.1,
        seconds: 47.5514,
        still: 47.54,
        from: "release",
        to: "backclear"
      }
    ]
  },
  {
    trial: 6,
    cuts: [
      0,
      354,
      664.466667,
      800.2
    ],
    run: {
      seconds: 790.8828,
      requests: 49,
      total: 2203330,
      uncachedPlusOutput: 105666,
      cached: 2097664,
      output: 5134,
      idle: 460.02,
      input: 2198196
    },
    median: {
      seconds: 806.2901,
      requests: 47,
      total: 20162555e-1,
      uncachedPlusOutput: 105739.5,
      cached: 1910528,
      output: 5003.5,
      idle: 478.74,
      input: 2011252
    },
    gaps: [
      {
        end: 156.1,
        seconds: 65.8013,
        still: 65.8,
        from: "open",
        to: "over"
      },
      {
        end: 196.8,
        seconds: 28.676,
        still: 28.66,
        from: "over",
        to: "near"
      },
      {
        end: 230.4,
        seconds: 21.4471,
        still: 21.44,
        from: "trial",
        to: "up"
      },
      {
        end: 264.1,
        seconds: 20.876,
        still: 20.88,
        from: "high",
        to: "rotate"
      },
      {
        end: 307.3,
        seconds: 23.5322,
        still: 23.52,
        from: "align",
        to: "clear"
      },
      {
        end: 344,
        seconds: 28.3532,
        still: 28.36,
        from: "drop",
        to: "release"
      },
      {
        end: 363.3,
        seconds: 17.852,
        still: 17.86,
        from: "release",
        to: "clear"
      },
      {
        end: 399,
        seconds: 18.4922,
        still: 18.5,
        from: "rotate",
        to: "high"
      },
      {
        end: 476.5,
        seconds: 50.1481,
        still: 50.14,
        from: "view",
        to: "over"
      },
      {
        end: 520.3,
        seconds: 31.1022,
        still: 31.1,
        from: "over",
        to: "near"
      },
      {
        end: 555.4,
        seconds: 22.89,
        still: 22.88,
        from: "trial",
        to: "up"
      },
      {
        end: 587.2,
        seconds: 19.4517,
        still: 19.46,
        from: "high",
        to: "rotate"
      },
      {
        end: 627.7,
        seconds: 20.2883,
        still: 20.3,
        from: "align",
        to: "clear"
      },
      {
        end: 662.2,
        seconds: 26.8592,
        still: 26.86,
        from: "drop",
        to: "release"
      },
      {
        end: 689.6,
        seconds: 25.6237,
        still: 25.62,
        from: "release",
        to: "clear"
      },
      {
        end: 725.4,
        seconds: 19.2876,
        still: 19.12,
        from: "rotate",
        to: "high"
      },
      {
        end: 771.2,
        seconds: 19.5157,
        still: 19.52,
        from: "view",
        to: "close_empty"
      }
    ]
  }
], ye = ["SKIM", "Full History"], xt = (t) => t.toLocaleString("en-US"), Ve = (t) => {
  const e = Math.round(t);
  return `${Math.floor(e / 60)}:${String(e % 60).padStart(2, "0")}`;
}, Ye = {
  "robot-yam-double-bottle": {
    label: "YAM · Pepsi",
    title: "Pepsi to the left bag",
    stage: "Stage 1 of 3",
    chapter: 0,
    description: "The right arm picks up the blue-label bottle and releases it at the opening of the left bag.",
    durations: ["3:39.9", "5:54"]
  },
  "robot-yam-coca-cola": {
    label: "YAM · Coca-Cola",
    title: "Coca-Cola to the right bag",
    stage: "Stage 2 of 3",
    chapter: 1,
    description: "The arm withdraws from the left bag, grasps the red-label bottle and releases it at the right bag.",
    durations: ["4:03.9", "5:10.5"]
  },
  "robot-yam-home": {
    label: "YAM · Return home",
    title: "Return to the home position",
    stage: "Stage 3 of 3",
    chapter: 2,
    description: "The empty gripper clears the right bag and the controller checks the arm’s final position.",
    durations: ["2:09.7", "2:15.7"]
  }
};
function Mt(t) {
  const e = re.map((a) => a.cuts[t + 1] - a.cuts[t]), s = Math.max(...e), o = (a) => (a / s * 100).toFixed(4) + "%";
  return `<section class="yam-log" aria-label="Batch timing for this stage" data-yam-duration="${s}">
    <h4>Time between action batches</h4>
    ${re.map((a, n) => {
    const r = a.cuts[t], i = a.cuts[t + 1], v = a.gaps.map(({ end: g, seconds: l, still: y, from: h, to: b }, m) => {
      const $ = Math.max(r, g - l), q = Math.min(i, g);
      if (q <= $) return "";
      const S = $ > g - l || q < g, R = `${ye[n]} · gap ${m + 1} · ${h} → ${b} · ${l.toFixed(2)} s gap · ${y.toFixed(2)} s stationary${S ? " (partial view)" : ""}`;
      return `<i role="img" aria-label="${R}" title="${R}" style="left:${o($ - r)};width:${o(q - $)}"></i>`;
    }).join("");
    return `<div class="yam-lane">
        <span>${ye[n]}</span>
        <div class="yam-timeline">
          <div class="yam-track" style="width:${o(e[n])}"></div>
          ${v}<b data-yam-marker aria-hidden="true"></b>
        </div>
        <output aria-live="off">0:00</output>
      </div>`;
  }).join("")}
    <p class="replay-note">Colored bars show the time between action batches. The controller logged each gap’s duration. Its position in the video is approximate.</p>
  </section>`;
}
function qt(t, e) {
  const s = Number(t.querySelector("[data-yam-duration]").dataset.yamDuration), o = [...t.querySelectorAll(".yam-lane")].map((a) => ({
    marker: a.querySelector("[data-yam-marker]"),
    time: a.querySelector("output")
  }));
  return () => o.forEach(({ marker: a, time: n }, r) => {
    const i = e[r].currentTime;
    a.style.left = `${100 * Math.min(1, i / s)}%`, n.value = Ve(i);
  });
}
const Et = [
  ["Task duration (mm:ss)", "seconds"],
  ["Stationary time between batches", "idle"],
  ["Model requests", "requests"],
  ["Input tokens", "input"],
  ["Cached input tokens", "cached"],
  ["Output tokens", "output"],
  ["Total tokens", "total"],
  ["Uncached input + output", "uncachedPlusOutput"]
];
function Le(t) {
  const e = t === "run";
  return `<table class="desk-results">
    <caption>${e ? "Recorded trials · all three stages" : "Full-task medians · 10 trials per method"}</caption>
    <thead><tr><th scope="col">Metric</th>${ye.map((s, o) => `<th scope="col">${s}${e ? " · " + String(re[o].trial).padStart(2, "0") : ""}</th>`).join("")}</tr></thead>
    <tbody>${Et.map(([s, o]) => `<tr><th scope="row">${s}</th>${re.map((a) => {
    const n = a[t][o];
    return `<td>${o === "seconds" ? Ve(n) : o === "idle" ? n.toFixed(2) + " s" : xt(n)}</td>`;
  }).join("")}</tr>`).join("")}</tbody>
  </table>`;
}
const At = `
  <p class="replay-note">Both recordings play at original speed. Gaps in camera capture can leave a frame on screen for about six seconds.</p>
  ${Le("median")}
  <p class="replay-note">Task time runs from the first home-position reading to the last. Stationary time counts only the pauses within batch gaps. Total tokens include all input (including cached tokens) and output. All 20 trials passed the 40 mm endpoint check. The team did not verify where the bottles landed.</p>
  <details class="yam-details">
    <summary>View the two recorded trials</summary>
    ${Le("run")}
    <p class="replay-note">Both trials used GPT-6 Astra. SKIM grouped the actions into 9 batches and Full History used 18. The logs give token counts for each trial as a whole.</p>
  </details>`, Ge = {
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
}, ie = {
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
  ...Ge,
  ...Ye
}, Ue = [
  { name: "SKIM", file: "nc", color: "#346b59" },
  { name: "Full History", file: "full", color: "#646158" }
], be = [
  { name: "Grasp", image: "grasp.jpg", times: [0, 0] },
  { name: "Handoff", image: "nc.jpg", times: [14, 17] },
  { name: "Place in tray", image: "place.jpg", times: [32, 35] }
], Rt = `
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
function Tt(t) {
  const e = ie[t], s = `./assets/replays/${t}/`, o = Ue.slice(0, e.durations.length), a = t === "real-robot", n = t in Ge, r = "chapter" in e, i = r ? At : n ? Rt : "", v = `<div class="replay-scrub"><button class="button replay-play" type="button" data-play-both aria-label="播放" aria-pressed="false" disabled></button><label for="${t}-time"><output data-replay-clock>0:00.0</output></label><input id="${t}-time" type="range" min="0" max="0" step="0.05" value="0" aria-label="播放进度" disabled></div>`;
  return `
  <div class="robot-replay-panel">
    <header class="experiment-case-heading">
      <p class="eyebrow">Real-robot replay · ${r ? "YAM · Two-bottle sorting" : n ? "Desk organization" : "Task 7"} · ${e.stage}</p>
      <h3 id="${t}-title">${e.title}</h3>
      <p>${e.description}</p>
    </header>
    <div class="experiment-layout">
    <div class="real-replay experiment-media">
      <div class="real-replay-videos${r ? " yam-videos" : ""}">
        ${o.map((l, y) => `<figure data-run-panel="${y}" ${y ? `id="${t}-full"` : ""}>
          <figcaption><strong>${l.name}${r ? y === 0 ? " v7.5.1 · Trial 02" : " · Trial 06" : ""}</strong><span>${e.durations[y]}</span></figcaption>
          <video muted playsinline preload="metadata" poster="${s}${l.file === "nc" ? "cover" : "full-cover"}.webp" aria-label="${l.name} · ${e.label}${a ? " excerpt" : " continuous recording"}" src="${s}${(n || r) && l.file === "nc" ? "skim" : l.file}.mp4"></video>
        </figure>`).join("")}
      </div>
    </div>
    ${r ? Mt(e.chapter) : n ? "" : `<div class="experiment-log">
      <div data-robot-log><p role="status">Loading request log…</p></div>
    </div>`}
    <div class="experiment-playback">
      ${r ? "" : v}
      <p class="replay-note" data-playback-error role="status" hidden>播放失败，请重试。</p>
      ${Ne}
      ${i || `<p class="replay-note">${a ? "Log times are approximately aligned to the original recording. Dashed lines mark cuts. The totals include recorded requests before and between the excerpts." : "Log times are approximately aligned to the recording. Cumulative totals include requests before this chapter. Each comparison starts at the same subtask in its own run."}</p>
      <p class="replay-note" data-usage-note hidden></p>`}
      ${r ? v : ""}
      ${r ? "" : `<p class="real-replay-note">${a ? "Edited excerpts at original speed. Cuts skip intervening portions of each recording." : "Continuous chapter at original speed."}</p>`}
      ${a ? `<div class="replay-frames real-replay-cues" role="group" aria-label="Jump to an action">
        ${be.map((l, y) => `<button type="button" aria-pressed="${y === 0}"><img src="${s}${l.image}" width="320" height="180" loading="lazy" alt=""><span>${l.name}</span></button>`).join("")}
      </div>` : ""}
    </div>
    </div>
  </div>`;
}
function Lt(t, e = "real-robot") {
  t.innerHTML = Tt(e);
  const s = `./assets/replays/${e}/`, o = Ue.slice(0, ie[e].durations.length), a = [...t.querySelectorAll("video")], n = t.querySelector("[data-play-both]"), r = t.querySelector(".replay-scrub input"), i = t.querySelector("[data-replay-clock]"), v = t.querySelector("[data-playback-error]"), g = [...t.querySelectorAll(".real-replay-cues button")], l = e in Ye ? qt(t, a) : void 0;
  let y = 0, h = 0, b;
  function m() {
    b == null || b(a.map((x) => x.currentTime));
    const u = Math.max(...a.map((x) => Number.isFinite(x.duration) ? x.duration : 0)), p = Math.max(...a.map((x) => x.currentTime));
    l == null || l(), r.max = String(u), r.value = String(p), i.value = `${ae(p)} / ${ae(u)}`;
    const w = a.every((x) => x.readyState >= 1 && !x.error);
    n.disabled = r.disabled = !w, g.forEach((x) => {
      x.disabled = !w;
    });
  }
  function $(u) {
    h = u, g.forEach((p, w) => p.setAttribute("aria-pressed", String(w === u)));
  }
  function q(u) {
    const p = a[u];
    p.preload = "metadata", p.currentTime = e === "real-robot" ? be[h].times[u] : 0, m();
  }
  function S() {
    y++, a.forEach((u) => u.pause()), R();
  }
  g.forEach((u, p) => u.addEventListener("click", () => {
    S(), $(p), a.forEach((w, x) => q(x));
  }));
  function R() {
    const u = a.some((p) => !p.paused && !p.ended);
    n.setAttribute("aria-pressed", String(u)), n.setAttribute("aria-label", u ? "暂停" : a.every((p) => p.ended) ? "重新播放" : "播放");
  }
  async function c() {
    if (n.getAttribute("aria-pressed") === "true") {
      S();
      return;
    }
    a.every((p) => p.ended) && a.forEach((p, w) => q(w)), v.hidden = !0, n.setAttribute("aria-pressed", "true"), n.setAttribute("aria-label", "暂停");
    const u = ++y;
    try {
      await Promise.all(a.filter((p) => !p.ended).map((p) => p.play()));
    } catch {
      u === y && (S(), v.hidden = !1);
    }
    u === y && R();
  }
  n.addEventListener("click", () => {
    c();
  }), r.addEventListener("input", () => {
    const u = r.valueAsNumber;
    S(), a.forEach((p) => {
      p.currentTime = Math.min(u, p.duration);
    }), m();
  }), a.forEach((u, p) => {
    for (const w of ["play", "pause", "ended"]) u.addEventListener(w, R);
    for (const w of ["loadedmetadata", "seeking", "seeked", "ended", "error"]) u.addEventListener(w, m);
    u.addEventListener("timeupdate", () => {
      if (m(), e !== "real-robot" || p !== 0 || u.seeking) return;
      const w = be.reduce((x, M, A) => M.times[p] <= u.currentTime ? A : x, 0);
      w !== h && $(w);
    });
  }), ze(t, a, S);
  const f = t.querySelector("[data-robot-log]");
  return f && fetch(`${s}request-log.json`).then(async (u) => {
    if (!u.ok) throw new Error("Could not load robot request log");
    const p = await u.json();
    f.innerHTML = Ke, b = We(f.querySelector(".replay-log-chart"), o.map((M) => ({
      name: M.name,
      color: M.color,
      ...p.runs[M.file]
    })));
    const w = o.filter((M) => p.runs[M.file].missingUsageRequests), x = t.querySelector("[data-usage-note]");
    x.hidden = w.length === 0, x.textContent = w.map((M) => `${M.name} has ${p.runs[M.file].missingUsageRequests} earlier requests with unreported token usage.`).join(" ") + " Token totals sum reported usage. Latency includes every request.", m();
  }).catch(() => {
    f.innerHTML = '<p role="status">The request log could not load. Refresh the page to retry.</p>';
  }), document.addEventListener("visibilitychange", () => {
    document.hidden && S();
  }), m(), He(t, a, n, c), S;
}
const V = [
  ...Object.keys(fe).map((t) => ({
    id: t,
    kind: "Simulation",
    label: fe[t].label,
    coverSize: [256, 256]
  })),
  ...Object.keys(ie).map((t) => ({
    id: t,
    kind: "Real robot",
    label: ie[t].label,
    coverSize: t.startsWith("robot-yam-") ? [620, 440] : [640, 360]
  }))
];
function de(t) {
  var e;
  return ((e = V.map(({ id: s }, o) => ({ id: s, index: o })).sort((s, o) => o.id.length - s.id.length).find(({ id: s }) => t === s || t.startsWith(`${s}-`))) == null ? void 0 : e.index) ?? -1;
}
const Ct = `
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
function Pt(t, e) {
  const s = t.querySelector(".experiment-tabs"), o = V.map(({ id: c }) => t.querySelector(`#${c}-tab`)), a = V.map(({ id: c }) => t.querySelector(`#${c}`)), n = a.map(() => {
  }), r = a.map(() => !1), i = t.querySelector("[data-playlist-position]"), v = [...t.querySelectorAll("[data-playlist-scroll]")], g = matchMedia("(min-width: 820px)"), l = matchMedia("(prefers-reduced-motion: reduce)");
  let y = 0;
  function h() {
    const c = g.matches ? s.scrollTop : s.scrollLeft, f = g.matches ? s.scrollHeight - s.clientHeight : s.scrollWidth - s.clientWidth;
    v[0].disabled = c <= 1, v[1].disabled = c >= f - 1;
  }
  function b() {
    const c = s.getBoundingClientRect(), f = o[y].getBoundingClientRect(), u = g.matches ? f.top - c.top : f.left - c.left, p = g.matches ? f.bottom - c.bottom : f.right - c.right;
    if (u >= 2 && p <= -2) return;
    if (g.matches) {
      const x = parseFloat(getComputedStyle(s).rowGap) || 0, M = f.height + x, A = Math.max(1, Math.floor((s.clientHeight - 6 + x) / M)), F = u < 3 ? y : y - A + 1;
      s.scrollTo({ top: Math.max(0, F * M), behavior: "instant" });
      return;
    }
    const w = u < 3 ? u - 3 : p + 3;
    s.scrollBy({
      left: w,
      behavior: "instant"
    });
  }
  function m() {
    const c = parseFloat(getComputedStyle(s).rowGap) || 0;
    s.style.setProperty("--playlist-height", `${o[0].getBoundingClientRect().height * 4 + c * 3 + 6}px`), s.setAttribute("aria-orientation", g.matches ? "vertical" : "horizontal"), h(), b();
  }
  g.addEventListener("change", m), new ResizeObserver(m).observe(o[0]), s.addEventListener("scroll", h, { passive: !0 }), v.forEach((c) => c.addEventListener("click", () => {
    const f = Number(c.dataset.playlistScroll), u = parseFloat(getComputedStyle(s).rowGap) || 0, p = o[0].getBoundingClientRect().height + u, w = Math.max(1, Math.floor((s.clientHeight - 6 + u) / p));
    s.scrollBy({
      top: g.matches ? f * p * w : 0,
      left: g.matches ? 0 : f * s.clientWidth,
      behavior: l.matches ? "instant" : "smooth"
    });
  }));
  function $(c) {
    if (r[c]) return;
    r[c] = !0;
    const f = V[c], u = a[c];
    if (f.kind === "Real robot") {
      n[c] = Lt(u, f.id);
      return;
    }
    wt(u, f.id).then(({ stop: p }) => {
      n[c] = p, y !== c && p(), de(location.hash.slice(1)) === c && e();
    }).catch(() => {
      r[c] = !1, u.innerHTML = `<p role="status">The ${f.label} recording could not load.</p><button class="button" type="button">Retry loading</button>`, u.querySelector("button").addEventListener("click", () => $(c));
    });
  }
  function q(c) {
    var f;
    c !== y && ((f = n[y]) == null || f.call(n)), y = c, a.forEach((u, p) => {
      u.hidden = p !== c;
    }), o.forEach((u, p) => {
      u.setAttribute("aria-selected", String(p === c)), u.tabIndex = p === c ? 0 : -1;
    }), i.value = `${c + 1} / ${V.length}`, $(c), requestAnimationFrame(b);
  }
  o.forEach((c, f) => {
    function u(p) {
      q(p), history.replaceState(null, "", `#${V[p].id}`);
    }
    c.addEventListener("click", () => u(f)), c.addEventListener("keydown", (p) => {
      const w = p.key, x = g.matches ? "ArrowDown" : "ArrowRight", M = g.matches ? "ArrowUp" : "ArrowLeft";
      if (![x, M, "Home", "End"].includes(w)) return;
      p.preventDefault();
      const A = w === "Home" ? 0 : w === "End" ? o.length - 1 : (f + (w === x ? 1 : -1) + o.length) % o.length;
      u(A), o[A].focus({ preventScroll: !0 });
    });
  });
  function S(c) {
    const f = de(c);
    f >= 0 && q(f);
  }
  const R = de(location.hash.slice(1));
  return q(Math.max(0, R)), m(), S;
}
const _e = [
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
], ve = _e.flatMap((t) => t.results), It = new Intl.NumberFormat("en-US", {
  signDisplay: "always",
  minimumFractionDigits: 1,
  maximumFractionDigits: 1
});
function pe(t) {
  const e = ve.reduce((s, o) => {
    const [a, n] = o[t], r = Number(n) - Number(a);
    return s + (t === 1 ? r : r / Number(a) * 100);
  }, 0) / ve.length;
  return `${It.format(e).replace("-", "−")}${t === 1 ? " pp" : "%"}`;
}
const Ft = {
  title: "Simulation",
  numbers: [
    [pe(2), "Input tokens"],
    [pe(3), "Latency"],
    [pe(1), "Success rate"]
  ],
  note: `Equal-weight averages of per-setting changes for SKIM-Zero vs. Full History across all ${ve.length} settings in Table 1.`
}, ue = ["Success rate (%)", "Input tokens (k)", "Wall-clock latency (s)"];
function Ot([t, e, s], o) {
  const a = o === 0 ? Number(e) - Number(t) : Number(t) - Number(e);
  return `<td>${a <= 0 ? `<strong>${t}</strong>` : t}</td>
    <td class="simulation-skim">${a >= 0 ? `<strong>${e}</strong>` : e}${s ? `<small class="simulation-change${a < 0 ? " is-decrease" : ""}">${s}</small>` : ""}</td>`;
}
const jt = `
  <section id="table-1" class="simulation-results" aria-labelledby="table-1-title">
    <h3 id="table-1-title">Table 1. Simulation results</h3>
    <p id="table-1-note">Success rates use all valid episodes. Input tokens and wall-clock latency are averaged over matched successful episodes. Success differences are in percentage points (pp).</p>
    <a class="simulation-replay-link" href="#libero">Watch replays with synchronized logs ↑</a>
    <p class="simulation-scroll-hint">Scroll horizontally to see all metrics.</p>
    <div class="simulation-table-scroll" role="region" aria-labelledby="table-1-title" tabindex="0">
      <table class="simulation-table" aria-labelledby="table-1-title" aria-describedby="table-1-note">
        <colgroup></colgroup>
        ${ue.map(() => '<colgroup span="2"></colgroup>').join("")}
        <thead>
          <tr><th scope="col" rowspan="2">Paradigm</th>${ue.map((t) => `<th scope="colgroup" colspan="2">${t}</th>`).join("")}</tr>
          <tr>${ue.map(() => '<th scope="col">Full History</th><th scope="col" class="simulation-skim">SKIM-Zero</th>').join("")}</tr>
        </thead>
        ${_e.map(({ benchmark: t, name: e, results: s }) => `<tbody>
          <tr class="simulation-suite"><th scope="rowgroup" colspan="7"><span class="simulation-suite-label"><strong>${t}</strong> · ${e}</span></th></tr>
          ${s.map(([o, ...a]) => `<tr><th scope="row">${o}</th>${a.map(Ot).join("")}</tr>`).join("")}
        </tbody>`).join("")}
      </table>
    </div>
  </section>`, Xe = ["#ad73ff", "#ff55c8", "#43eaff"], Bt = [0, 3, 5, 7, 9, 12, 14, 16, 19], Ht = [0, 3, 19], Nt = "./assets/replays/libero/selection-frames.jpg", Ce = Array.from({ length: 40 }, (t, e) => ({
  column: e % 8,
  row: Math.floor(e / 8)
})), Ze = (t) => Math.max(0, Math.min(1, t)), te = (t) => {
  const e = Ze(t);
  return e * e * (3 - 2 * e);
}, J = (t) => {
  const e = Math.sin(t * 127.1 + 311.7) * 43758.5453;
  return e - Math.floor(e);
}, Q = (t, e, s) => t + (e - t) * s;
function Je({ x: t, y: e, width: s, height: o }, a) {
  return Array.from({ length: a }, (n, r) => {
    const i = r / a * (s + o) * 2;
    return i < s ? { x: t + i, y: e } : i < s + o ? { x: t + s, y: e + i - s } : i < s * 2 + o ? { x: t + s * 2 + o - i, y: e + o } : { x: t, y: e + (s + o) * 2 - i };
  });
}
const $e = Xe.map((t, e) => ({ x: 92 + e * 254, y: 480 - e * 146, width: 224, height: 140 })), zt = $e.map((t) => Je(t, 180)), Pe = Array.from({ length: 20 }, (t, e) => {
  const s = Bt.indexOf(e), o = s % 3, a = { x: 76 + e % 4 * 216, y: 86 + Math.floor(e / 4) * 116, width: 144, height: 90 }, n = Je(a, 60);
  return {
    index: e,
    frame: a,
    group: o,
    delay: J(e + 8) * 0.12,
    pixels: n.map((r, i) => ({
      ...r,
      target: s < 0 ? r : zt[o][Math.floor(s / 3) * n.length + i],
      driftX: (J(e * n.length + i + 1) - 0.4) * 180,
      driftY: 36 + J(e * n.length + i + 2) * 180,
      delay: J(e * n.length + i + 3) * 0.08
    }))
  };
});
function Dt(t, e, s, o, a) {
  const { index: n, frame: r, group: i } = s, v = n % 5 * 160, g = Math.floor(n / 5) * 100, l = te((o - 0.4 - s.delay * 0.4) / 0.4), y = i >= 0, h = Ht[i] === n;
  if (a === 1 || l === 1 && !h) return;
  const b = y ? l : a;
  if (b === 0 || l === 1 && h) {
    const { x: q, y: S, width: R, height: c } = b === 0 ? r : $e[i];
    t.globalAlpha = 1, t.drawImage(e, v, g, 160, 100, q, S, R, c);
    return;
  }
  const m = $e[i] ?? r, $ = Math.sin(l * Math.PI);
  t.globalAlpha = y ? h ? 1 : 1 - l : 1 - a, Ce.forEach(({ column: q, row: S }, R) => {
    const c = n * Ce.length + R, f = r.x + q * r.width / 8, u = r.y + S * r.height / 5, p = m.x + (h ? q * m.width / 8 : m.width / 2), w = m.y + (h ? S * m.height / 5 : m.height / 2), x = y ? $ : a, M = (J(c + 1) - 0.5) * 160 * x, A = (40 + J(c + 2) * 140) * x, F = 1 - (y && h ? $ * 0.5 : b * 0.85), O = Q(r.width, m.width, l) / 8 * F, H = Q(r.height, m.height, l) / 5 * F;
    t.drawImage(
      e,
      v + q * 20,
      g + S * 20,
      20,
      20,
      Math.round(Q(f, p, l) + M),
      Math.round(Q(u, w, l) - A),
      O,
      H
    );
  });
}
function Kt(t, e) {
  const s = t.querySelector(".method-scroll"), o = s.querySelector(".method-sticky"), a = s.querySelector(".record-selection canvas"), n = a.getContext("2d");
  if (!n) return;
  const r = new Image();
  let i = -1;
  const v = (g) => {
    n.clearRect(0, 0, a.width, a.height);
    const l = te((g - 0.08) / 0.2);
    if (r.naturalWidth)
      for (const y of Pe) {
        const h = y.group < 0 ? te((g - 0.14 - y.delay) / 0.24) : 0;
        Dt(n, r, y, g, h);
      }
    for (const y of Pe) {
      const h = y.group >= 0, b = h ? 0 : te((g - 0.14 - y.delay) / 0.24);
      if (b !== 1) {
        n.fillStyle = h ? Xe[y.group] : "#7a739f";
        for (const m of y.pixels) {
          const $ = te((g - 0.4 - m.delay) / 0.42), q = Math.sin($ * Math.PI), S = Q(m.x, m.target.x, $) + m.driftX * (h ? q * 0.6 : b), R = Q(m.y, m.target.y, $) - m.driftY * (h ? q : b), c = h ? 0.6 + l * 0.4 : (1 - b) * 0.65, f = h ? 2.8 + $ * 0.6 : 3.4 * (1 - b * 0.7);
          n.globalAlpha = c * 0.12, n.fillRect(Math.round(S) - 2, Math.round(R) - 2, f + 4, f + 4), n.globalAlpha = c, n.fillRect(Math.round(S), Math.round(R), f, f);
        }
      }
    }
    n.globalAlpha = 1, a.dataset.progress = g.toFixed(3);
  };
  r.addEventListener("load", () => {
    i >= 0 && v(i);
  }, { once: !0 }), r.src = Nt, e.watch(s, () => {
    if (e.paused && !e.reduced && i >= 0) return;
    const g = Number.parseFloat(getComputedStyle(o).top) || 0, l = Math.max(1, s.offsetHeight - o.offsetHeight), y = e.reduced ? 1 : Ze((g - s.getBoundingClientRect().top) / l);
    y !== i && v(y), i = y;
  });
}
const ke = (t, e = 0, s = 1) => Math.max(e, Math.min(s, t)), Wt = (t) => {
  const e = ke(t);
  return e * e * (3 - 2 * e);
};
function Vt(t) {
  var b;
  const e = matchMedia("(prefers-reduced-motion: reduce)"), s = t.querySelector("#motion-toggle"), o = /* @__PURE__ */ new Map();
  let a = !1, n = 0, r = 0, i = 0;
  function v(m) {
    n = 0;
    const $ = r ? Math.min(0.08, (m - r) / 1e3) : 0;
    if (r && m - r < 32 && !g()) {
      n = requestAnimationFrame(v);
      return;
    }
    r = m, g() || (i += $), o.forEach((q) => {
      q.visible && q.draw(i, g() ? 0 : $);
    }), !g() && [...o.values()].some((q) => q.visible) && (n = requestAnimationFrame(v));
  }
  function g() {
    return a || e.matches || document.hidden || !h;
  }
  function l() {
    n || (r = 0, n = requestAnimationFrame(v));
  }
  function y() {
    t.dataset.motion = g() ? "paused" : "running", s.textContent = a ? "Resume motion" : e.matches || !h ? "Motion reduced" : "Pause motion", s.setAttribute("aria-pressed", String(a || e.matches || !h)), s.disabled = e.matches || !h, l();
  }
  const h = typeof IntersectionObserver > "u" ? null : new IntersectionObserver((m) => {
    m.forEach(($) => {
      const q = o.get($.target);
      q && (q.visible = $.isIntersecting);
    }), l();
  }, { rootMargin: "60px 0px" });
  return s.addEventListener("click", () => {
    a = !a, y();
  }), (b = e.addEventListener) == null || b.call(e, "change", y), document.addEventListener("visibilitychange", y), y(), {
    get reduced() {
      return e.matches || !h;
    },
    get paused() {
      return g();
    },
    refresh: l,
    watch(m, $) {
      o.set(m, { draw: $, visible: !h }), h == null || h.observe(m), $(i, 0);
    }
  };
}
function Yt(t, e) {
  const s = (o) => {
    const a = Math.sin(o * 127.1 + 311.7) * 43758.5453;
    return a - Math.floor(a);
  };
  ["context", "results"].forEach((o) => {
    const a = t.querySelector(`#${o} .section-head`), n = document.createElement("canvas");
    n.width = 360, n.height = 240, n.className = "particle-glyph", n.setAttribute("aria-hidden", "true"), a.append(n), a.classList.add("has-glyph");
    const r = document.createElement("canvas");
    r.width = 60, r.height = 40;
    const i = r.getContext("2d");
    i.strokeStyle = "#fff", i.fillStyle = "#fff", i.lineWidth = 2, [10, 23, 36, 49].forEach((b, m) => i.fillRect(b, 32 - (m + 1) * 6, 6, (m + 1) * 6)), i.fillRect(7, 34, 50, 1);
    const v = i.getImageData(0, 0, 60, 40).data, g = [];
    for (let b = 0; b < 40; b++) for (let m = 0; m < 60; m++) {
      if (v[(b * 60 + m) * 4 + 3] < 100) continue;
      const $ = b * 60 + m, q = Math.sqrt(-2 * Math.log(Math.max(1e-4, s($ + 1)))) * 90, S = s($ + 2) * Math.PI * 2;
      g.push({ x: m * 6, y: b * 6, x0: 180 + Math.cos(S) * q, y0: 120 + Math.sin(S) * q, delay: s($ + 3) * 0.24 });
    }
    const l = n.getContext("2d"), y = getComputedStyle(a).getPropertyValue("--ink").trim() || "#eef0ff";
    let h = 0;
    e.watch(a, (b, m) => {
      const $ = n.getBoundingClientRect().top, q = e.reduced ? 1 : ke((innerHeight * 0.95 - $) / Math.max(1, innerHeight * 0.6));
      h += (q - h) * (m ? 1 - Math.exp(-m / 0.14) : 1), l.clearRect(0, 0, 360, 240), l.fillStyle = y;
      for (let S = 0; S < 180; S++) {
        const R = s(S + Math.floor(b * 2) * 53);
        R < 0.65 || (l.globalAlpha = (0.08 + R * 0.1) * (1 - h * 0.6), l.fillRect(Math.floor(s(S) * 60) * 6, Math.floor(s(S + 9) * 40) * 6, 3, 3));
      }
      g.forEach((S, R) => {
        const c = Wt((h - S.delay) / (1 - S.delay)), f = S.x0 + (S.x - S.x0) * c, u = S.y0 + (S.y - S.y0) * c;
        l.fillStyle = R % 11 === 0 ? "#0f9d87" : y, l.globalAlpha = 0.35 + c * 0.6, l.fillRect(f, u, 1.5 + c * 2, 1.5 + c * 2), c > 0 && c < 0.95 && (l.strokeStyle = "#0f9d87", l.globalAlpha = 0.1 * Math.sin(c * Math.PI), l.beginPath(), l.moveTo(S.x0, S.y0), l.lineTo(f, u), l.stroke());
      }), l.globalAlpha = 1, n.dataset.progress = h.toFixed(2);
    });
  });
}
function Gt(t, e) {
  if (typeof IntersectionObserver > "u") return;
  const s = new IntersectionObserver((o) => o.forEach((a) => {
    a.isIntersecting && (a.target.classList.add("is-revealed"), s.unobserve(a.target), a.target.matches(".results") && a.target.querySelectorAll("dd").forEach((n) => {
      const r = n.textContent, i = r.match(/^([−+]?)(\d+(?:\.\d+)?)(.*)$/);
      if (!i || r.includes("→") || e.reduced || e.paused) return;
      const v = performance.now(), g = i[2].includes(".") ? 1 : 0;
      function l(y) {
        const h = e.paused ? 1 : ke((y - v) / 1100);
        n.textContent = i[1] + (Number(i[2]) * (1 - Math.pow(1 - h, 3))).toFixed(g) + i[3], h < 1 ? requestAnimationFrame(l) : n.textContent = r;
      }
      requestAnimationFrame(l);
    }));
  }), { threshold: 0.16 });
  t.querySelectorAll(".section-head h2, .results").forEach((o) => {
    if (o.matches("h2")) {
      const a = o.textContent.match(/[^.]+\.?/g) ?? [];
      o.textContent = "", a.forEach((n, r) => {
        const i = document.createElement("span");
        i.className = "reveal-line";
        const v = document.createElement("span");
        v.textContent = n.trim() + " ", v.style.setProperty("--line-index", String(r)), i.append(v), o.append(i);
      });
    }
    o.classList.add("scroll-reveal"), s.observe(o);
  });
}
function Ut(t) {
  const e = Vt(t);
  pt(t, e), Yt(t, e), Kt(t, e), Gt(t, e);
}
const Ie = (t) => t.replace(/[&<>]/g, (e) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" })[e]);
function _t(t) {
  t.classList.add("openers-c");
  const e = [];
  t.querySelectorAll(".section-head").forEach((n) => {
    const r = n.closest("section"), i = n.querySelector(".eyebrow"), v = n.querySelector("h2");
    if (!r || !v) return;
    const g = v.textContent.replace(/\s+/g, " ").trim(), [l, y = ""] = i ? i.textContent.split("·").map((b) => b.trim()) : [g], h = document.createElement("div");
    h.className = "opener-side", h.innerHTML = `<b>${Ie(l)}</b>${y ? `<small>${Ie(y)}</small>` : ""}<i class="opener-track" aria-hidden="true"><i></i></i>`, i ? i.replaceWith(h) : (n.prepend(h), v.classList.add("opener-hidden")), n.parentElement === r && r.classList.add("opener-grid"), e.push({ section: r, line: h.querySelector(".opener-track > i") });
  });
  let s = 0;
  const o = () => {
    s = 0;
    for (const { section: n, line: r } of e) {
      const i = n.getBoundingClientRect(), v = Math.min(1, Math.max(0, (innerHeight * 0.35 - i.top) / Math.max(1, i.height - innerHeight * 0.5)));
      r.style.transform = `scaleY(${v.toFixed(4)})`;
    }
  }, a = () => {
    s || (s = requestAnimationFrame(o));
  };
  addEventListener("scroll", a, { passive: !0 }), addEventListener("resize", a), o();
}
function Xt(t) {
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
    t.querySelectorAll(o).forEach((n, r) => {
      var i;
      n.getBoundingClientRect().top < innerHeight || (n.classList.add("enter", `enter-${a}`), (i = n.parentElement) != null && i.classList.contains("grid") && n.style.setProperty("--enter-delay", `${r * 90}ms`), s.observe(n));
    });
}
const B = document.querySelector("#app");
if (!B) throw new Error("Missing #app root element.");
const Zt = [
  Ft,
  { title: "Real world", numbers: [["−71.9%", "Input tokens"], ["−52.5%", "Latency"], ["69.7% → 85.0%", "Success rate"]] }
], Jt = {
  tokens: { label: "Input tokens", values: [20.1, 4.3], unit: "M", reduction: "78.6%" },
  latency: { label: "Latency", values: [81.7, 20.2], unit: " min", reduction: "75.3%" }
};
B.innerHTML = `
  <header class="content-nav"><div class="shell header">
    <a class="wordmark" href="#top">SKIM<span>.</span></a>
    <nav aria-label="Project sections">
      <a href="#glance">Abstraction</a><a href="#method">Method</a><a href="#experiments">Experiments</a><a href="#results">Results</a>
    </nav>
    <button class="motion-toggle" id="motion-toggle" type="button" aria-pressed="false">Pause motion</button>
  </div></header>
  <section class="shell section" id="glance" aria-labelledby="glance-title">
    <header class="section-head"><p class="eyebrow">Abstraction · Request by request</p><h2 id="glance-title">What belongs in the next request?</h2><p class="section-intro">One growing history, three ways to build the next request.</p></header>
    ${dt}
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
  ${Ct}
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
    <div class="grid two">${Zt.map((t) => `
      <article class="panel results"><h3>${t.title}</h3>
        <dl>${t.numbers.map(([e, s]) => `<div><dt>${s}</dt><dd>${e}</dd></div>`).join("")}</dl>
        ${t.note ? `<p>${t.note}</p>` : ""}
      </article>`).join("")}
    </div>
    ${jt}
    <details class="paper-results"><summary>Adaptive retention · Paper Table II</summary>
      <p>On in-distribution LIBERO-10 tasks, SKIM-Adapt matches the high-coverage preset’s 100% success (331.57k → 277.54k input tokens; 234.13 → 174.34 s). Out of distribution, the corresponding comparison is 66.67% → 62.96% success, 287.96k → 255.54k input tokens, and 250.25 → 241.91 s.</p>
    </details>
  </section>
  <div class="shell citation" id="citation"><h3>BibTeX</h3><p>Camera-ready citation pending.</p></div>
  <footer class="shell footer"><a class="wordmark" href="#top">SKIM<span>.</span></a><a href="#top">Back to top ↑</a></footer>
`;
Ut(B);
_t(B);
Xt(B);
const Qt = B.querySelector("#comparison");
function Qe(t) {
  const { label: e, values: s, unit: o, reduction: a } = Jt[t];
  Qt.innerHTML = `
    <p class="chart-summary"><strong>${a} lower</strong> <span>${e.toLowerCase()} with SKIM</span></p>
    ${s.map((n, r) => `
      <div class="bar-row">
        <span>${r === 0 ? "Full History" : "SKIM"}</span><strong>${n.toFixed(1)}${o}</strong>
        <div class="track" aria-hidden="true"><div class="bar ${r === 1 ? "skim-bar" : ""}" style="width:${n / Math.max(...s) * 100}%"></div></div>
      </div>`).join("")}`;
}
const Fe = B.querySelectorAll("[data-metric]");
Fe.forEach((t) => t.addEventListener("click", () => {
  Fe.forEach((e) => e.setAttribute("aria-pressed", String(e === t))), Qe(t.dataset.metric === "latency" ? "latency" : "tokens");
}));
const ea = Pt(B, Se);
Qe("tokens");
function Se() {
  var o, a;
  const t = location.hash.slice(1);
  ea(t);
  const e = document.getElementById(t);
  if (!e || !(B != null && B.contains(e))) return;
  const s = e.closest(".replay-information-dialog");
  s && !s.open && ((a = (o = s.parentElement) == null ? void 0 : o.querySelector("[data-information-open]")) == null || a.click());
  for (let n = e.parentElement; n && n !== B; n = n.parentElement)
    n instanceof HTMLDetailsElement && (n.open = !0);
  requestAnimationFrame(() => e.scrollIntoView({ behavior: "instant" }));
}
Se();
window.addEventListener("hashchange", Se);
