const _t = ["Vision", "Plan", "Action", "Experience"], $a = [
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
], bt = [
  { end: 6, label: "Navigate to the dock" },
  { end: 8, label: "Recover from misalignment" },
  { end: 11, label: "Verify the equipment state" },
  { end: 14, label: "Confirm the latch" },
  { end: 16, label: "Decide what to do next" }
];
function Sa([e, , t, a = 0, s = 0]) {
  return e === "Vision" || e === "Action" ? (t + a) / 2 : e === "Plan" ? (t + a + t * s) / 3 : t;
}
const Gt = $a.map((e, t) => ({ id: t, modality: e[0], title: e[1], value: Sa(e) })), Yt = 0.6;
function ka(e, t = Yt) {
  const a = /* @__PURE__ */ new Set();
  for (const s of _t) {
    const n = e.filter((p) => p.modality === s).sort((p, u) => u.value - p.value || u.id - p.id), o = n.reduce((p, u) => p + u.value, 0);
    let c = 0;
    for (const p of n)
      if (a.add(p.id), c += p.value, t < 1 && o > 0 && c >= o * t) break;
  }
  return a;
}
const xa = `<div class="panel request-demo">
  <header class="request-demo-head"><h3>Memory over time</h3><button class="button" type="button" data-request-play>▶ Play requests</button></header>
  <div class="request-controls"><label>Model request <output data-request-number></output><input aria-label="Model request" data-request type="range" min="1" max="${bt.length}" value="1"></label><label>Sliding Window size <output data-request-window-label></output><input aria-label="Sliding Window size" data-request-window type="range" min="1" max="8" value="4"></label></div>
  <p data-request-goal class="request-goal"></p>
  <div class="request-lanes">${["Sliding Window", "NC · Score coverage"].map((e, t) => `<section class="request-lane" aria-label="${e}"><h4>${e}</h4><p class="request-shared">Stable prefix · Intact current observation</p><p class="request-coverage" data-request-coverage></p><ol>${Gt.map((a) => `<li data-record="${a.id}" hidden><small>${a.modality}</small><strong>${a.title}</strong><span>${a.value.toFixed(2)} · <b></b></span></li>`).join("")}</ol><details><summary>Coverage by modality</summary><dl data-request-channels></dl></details><span class="request-lane-hint">${t ? "Ranked within each modality; rendered in original order." : "Keeps the latest eligible records, regardless of score."}</span></section>`).join("")}</div>
  <details><summary>How the scores are calculated</summary><p>Vision: (relevance + novelty) / 2. Plans: (relevance + critical event + relevance × novelty) / 3. Actions: (state transition + critical event) / 2. Experience: relevance. NC ranks within each modality and retains the smallest subset meeting its target.</p></details>
  <p class="motion-note">Illustrative normalized inputs, scored using the paper’s equations. NC targets ${Yt * 100}% of eligible score mass per modality, not a fixed number of records. Omitted records stay in history and can be selected again. The axis is model requests, not robot actions.</p>
</div>`;
function qa(e) {
  var w;
  const t = e.querySelector(".request-demo"), a = t.querySelector("[data-request]"), s = t.querySelector("[data-request-window]"), n = t.querySelector("[data-request-play]"), o = [...t.querySelectorAll(".request-lane")], c = t.querySelector("[data-request-goal]"), p = t.querySelector("[data-request-number]"), u = t.querySelector("[data-request-window-label]");
  let $;
  function d() {
    const M = a.valueAsNumber - 1, b = bt[M], g = Gt.slice(0, b.end), S = [new Set(g.slice(-s.valueAsNumber).map((l) => l.id)), ka(g)];
    c.textContent = b.label, p.textContent = `${M + 1} / ${bt.length}`, u.textContent = `${s.value} records`, o.forEach((l, v) => {
      const r = S[v];
      l.querySelector("[data-request-coverage]").textContent = `${r.size} of ${g.length} history records included`, l.querySelectorAll("[data-record]").forEach((i, f) => {
        i.hidden = f >= g.length;
        const y = r.has(f) ? "included" : "omitted";
        i.dataset.status !== y && (i.dataset.status = y, i.querySelector("b").textContent = y);
      }), l.querySelector("[data-request-channels]").innerHTML = _t.map((i) => {
        const f = g.filter((m) => m.modality === i), y = f.reduce((m, k) => m + k.value, 0), q = f.filter((m) => r.has(m.id)).reduce((m, k) => m + k.value, 0);
        return `<div><dt>${i}</dt><dd>${y ? `${Math.round(100 * q / y)}%` : "—"}</dd></div>`;
      }).join("");
    });
  }
  function h() {
    $ !== void 0 && window.clearInterval($), $ = void 0, n.textContent = a.value === a.max ? "↻ Replay requests" : "▶ Play requests";
  }
  a.addEventListener("input", () => {
    h(), d();
  }), s.addEventListener("input", d), n.addEventListener("click", () => {
    if ($ !== void 0) {
      h();
      return;
    }
    a.value === a.max && (a.value = a.min, d()), n.textContent = "Ⅱ Pause requests", $ = window.setInterval(() => {
      a.value = String(a.valueAsNumber + 1), d(), a.value === a.max && h();
    }, 1400);
  }), (w = e.querySelector("#motion-toggle")) == null || w.addEventListener("click", () => {
    e.dataset.motion === "paused" && h();
  }), document.addEventListener("visibilitychange", () => {
    document.hidden && h();
  }), d();
}
const Zt = `
  <div class="replay-video-retry" data-video-retry hidden>
    <p class="replay-note" role="status">A recording could not load.</p>
    <button class="button" type="button">Reload video</button>
  </div>`;
function Jt(e, t, a) {
  const s = e.querySelector("[data-video-retry]");
  function n() {
    s.hidden = !t.some((o) => o.error);
  }
  t.forEach((o) => {
    o.addEventListener("error", () => {
      a(), n();
    }), o.addEventListener("loadedmetadata", n);
  }), s.querySelector("button").addEventListener("click", () => {
    a();
    const o = String(Date.now());
    for (const c of t.filter((p) => p.error)) {
      const p = new URL(c.src);
      p.searchParams.set("reload", o), c.preload = "metadata", c.src = p.href;
    }
    n();
  }), n();
}
const vt = 208, wt = 122, Ma = 65, Ca = 48, ye = 8, Ea = Array.from(
  { length: Math.ceil(wt / ye) },
  (e, t) => Array.from({ length: vt / ye }, (a, s) => {
    const n = s * ye, o = t * ye, c = (t * 37 + s * 17) % 43 / 42;
    return {
      x: n,
      y: o,
      height: Math.min(ye, wt - o),
      delay: (1 - n / vt) * 0.26 + c * 0.18,
      driftX: 12 + c * 51,
      driftY: -14 - (t * 19 + s * 29) % 34,
      spark: (t * 3 + s * 7) % 13 === 0
    };
  })
).flat();
function Ve(e, t, a) {
  const s = e.getContext("2d");
  s.clearRect(0, 0, e.width, e.height), s.fillStyle = "#a59bff";
  const n = (t instanceof HTMLImageElement ? t.naturalWidth : t.width) / vt, o = (t instanceof HTMLImageElement ? t.naturalHeight : t.height) / wt;
  for (const c of Ea) {
    const p = Math.max(0, (a - c.delay) / (1 - c.delay)), u = p * (0.55 + p * 0.45), $ = Math.round(Ma + c.x + c.driftX * u), d = Math.round(Ca + c.y + c.driftY * u), h = 1 - 0.7 * p;
    s.globalAlpha = 1 - p, s.drawImage(t, c.x * n, c.y * o, ye * n, c.height * o, $, d, Math.ceil(ye * h), Math.ceil(c.height * h)), c.spark && p > 0.06 && (s.globalAlpha = (1 - p) * 0.55, s.fillRect($, d, Math.ceil(4 * h), Math.ceil(4 * h)));
  }
  s.globalAlpha = 1;
}
const Pt = { pending: "Not yet observed", kept: "Included in model input", dropped: "Not included in model input", current: "Latest action, included in model input" };
function Aa(e, t, a, s) {
  return `<section class="memory-flow-method" aria-labelledby="replay-memory-${a}">
    <header><h4 id="replay-memory-${a}">${t}</h4><span class="memory-flow-budget"></span><span class="memory-flow-count"></span></header>
    <div class="memory-flow-board" data-phase="timeline">
      <ol class="memory-flow-grid" aria-label="Sampled visual observations in action order">${e.steps.map((n) => `<li class="memory-flow-record" data-state="pending">
        <div class="memory-flow-slot"><img src="${s(n)}" width="208" height="122" alt=""><canvas width="338" height="218" aria-hidden="true" hidden></canvas></div>
        <span class="replay-memory-label">Step ${n}</span></li>`).join("")}</ol>
      <div class="memory-flow-stack" aria-hidden="true" hidden><div class="memory-flow-deck"></div></div>
    </div></section>`;
}
function Ra(e, t) {
  const a = e.querySelector(".memory-flow-board"), s = e.querySelector(".memory-flow-stack"), n = e.querySelector(".memory-flow-deck"), o = e.querySelector(".memory-flow-count"), c = e.querySelector(".memory-flow-budget"), p = [...e.querySelectorAll(".memory-flow-record")].map((w) => ({ element: w, image: w.querySelector("img"), canvas: w.querySelector("canvas"), state: "pending" }));
  let u = -1, $ = !1, d = 0;
  function h() {
    cancelAnimationFrame(d), p.forEach(({ element: w, canvas: M }) => {
      M.hidden = !0, w.classList.remove("is-dissolving");
    });
  }
  return (w, M, b, g, S, l) => {
    if (u === w && $ === g && !l) return;
    h();
    const v = a.getBoundingClientRect();
    S && (S = v.bottom > 0 && v.top < innerHeight);
    const r = t.requests[w - 1], i = [], f = [];
    if (p.forEach((y, q) => {
      const m = t.steps[q], k = (r == null ? void 0 : r.states[q]) ?? "pending", E = k === "kept" && m === M && !g ? "current" : k;
      E === "dropped" && (y.state === "kept" || y.state === "current") && y.image.naturalWidth && i.push(y), (E === "kept" || E === "current") && f.push(y), y.state = E, y.element.dataset.state = E, y.element.setAttribute("aria-label", `Action ${m} · ${Pt[E]}`), y.element.title = Pt[E];
    }), c.textContent = b === void 0 ? "—" : `${b.toLocaleString("en-US")} input tokens`, o.textContent = r ? `${r.images} / ${r.candidates} images sent · ${f.length} / ${p.length} sample cards included` : "Waiting for first request", s.hidden = !g || !f.length, g && f.length && !$) {
      const y = n.getBoundingClientRect();
      n.replaceChildren(...f.map(({ image: q }, m) => {
        const k = document.createElement("img");
        k.className = "memory-flow-layer", k.src = q.src, k.alt = "";
        const E = m - (f.length - 1) / 2;
        if (k.style.setProperty("--pile-layer", String(f.length - m)), k.style.setProperty("--pile-rest", `translate(${E * 7}px, ${E * 3}px) rotate(${E * 2}deg)`), S && y.width) {
          const P = q.getBoundingClientRect();
          k.style.setProperty("--pile-start", `translate(${P.left - y.left}px, ${P.top - y.top}px) scale(${P.width / y.width})`), k.style.setProperty("--pile-delay", `${m * 35}ms`), k.classList.add("memory-flow-layer-in");
        }
        return k;
      }));
    } else g || n.replaceChildren();
    if (a.dataset.phase = s.hidden ? "timeline" : "stack", S && !g && w > u && i.length) {
      const y = performance.now();
      for (const { element: m, canvas: k, image: E } of i)
        m.classList.add("is-dissolving"), Ve(k, E, 0), k.hidden = !1;
      const q = (m) => {
        const k = (m - y) / 520;
        if (k >= 1) {
          h();
          return;
        }
        for (const { canvas: E, image: P } of i) Ve(E, P, k);
        d = requestAnimationFrame(q);
      };
      d = requestAnimationFrame(q);
    }
    u = w, $ = g;
  };
}
const La = {
  input: "Input tokens",
  cached: "Cached tokens",
  latency: "Request latency"
}, Pa = new Intl.NumberFormat("en", { notation: "compact", maximumFractionDigits: 1 }), Ta = new Intl.NumberFormat("en"), Qt = { time: 0, requests: 0, input: 0, cached: 0, latency: 0 };
function Tt(e, t = !1) {
  const a = t ? Math.floor(e * 10 + 1e-3) / 10 : Math.floor(e);
  return `${Math.floor(a / 60)}:${(a % 60).toFixed(t ? 1 : 0).padStart(t ? 4 : 2, "0")}`;
}
function Ia(e, t) {
  let a = Qt;
  return e.map((s, n) => a = {
    time: t[n],
    requests: n + 1,
    input: a.input + (s.input ?? 0),
    cached: a.cached + (s.cached ?? 0),
    latency: a.latency + (s.latency ?? 0)
  });
}
const ea = `
  <section class="replay-log-chart" aria-label="Synchronized request log">
    <div class="replay-log-head">
      <h4>Request log over time</h4>
      <div class="controls" role="group" aria-label="Chart metric">
        ${Object.entries(La).map(([e, t]) => `<button type="button" data-log-metric="${e}">${t}</button>`).join("")}
      </div>
    </div>
    <div class="replay-log-legend"></div>
    <canvas height="232" role="img" aria-label="Cumulative request metrics up to the current video time"></canvas>
  </section>`;
function ta(e, t, a = "input") {
  const s = e.querySelector("canvas"), n = s.getContext("2d"), o = [...e.querySelectorAll("[data-log-metric]")], c = e.querySelector(".replay-log-legend");
  c.innerHTML = t.map((b) => `<div style="--run-color:${b.color}"><span>${b.name}</span><strong></strong><small></small></div>`).join("");
  const p = [...c.querySelectorAll("div")].map((b) => ({
    element: b,
    value: b.querySelector("strong"),
    caption: b.querySelector("small")
  }));
  let u = a, $ = t.map(() => 0), d = t.map(() => !0);
  const h = Math.max(...t.map((b) => b.duration));
  function w() {
    const b = t.map((L, I) => Fa(L.points, $[I]));
    if (p.forEach(({ element: L, value: I, caption: R }, H) => {
      L.hidden = !d[H];
      const V = b[H];
      L.dataset.requests = String(V.requests), L.dataset.time = $[H].toFixed(2), I.textContent = u === "latency" ? `${V.latency.toFixed(2)} s` : `${Ta.format(V[u])} tokens`, R.textContent = `${V.requests} requests · ${Tt($[H], !0)}`;
    }), !n || s.clientWidth === 0) return;
    const g = s.clientWidth, S = s.clientHeight, l = window.devicePixelRatio || 1, v = [Math.round(g * l), Math.round(S * l)];
    (s.width !== v[0] || s.height !== v[1]) && (s.width = v[0], s.height = v[1]), n.setTransform(l, 0, 0, l, 0, 0), n.clearRect(0, 0, g, S);
    const r = getComputedStyle(e), i = r.getPropertyValue("--muted").trim() || "#a5a6ba", f = r.getPropertyValue("--line-strong").trim() || "#4a4d62", y = 16, q = S - 45, m = 52, k = g - 15, E = Math.max(1, ...t.map((L) => {
      var I;
      return ((I = L.points.at(-1)) == null ? void 0 : I[u]) ?? 0;
    })), P = (L) => m + (k - m) * L / h, T = (L) => q - (q - y) * L / E;
    n.font = "11px ui-monospace, monospace", n.textBaseline = "middle", n.fillStyle = i, n.strokeStyle = f, n.lineWidth = 1, n.textAlign = "right";
    for (let L = 0; L <= 4; L++) {
      const I = E * L / 4, R = T(I);
      n.beginPath(), n.moveTo(m, R), n.lineTo(k, R), n.stroke(), n.fillText(Pa.format(I), m - 8, R);
    }
    n.textAlign = "center";
    const D = g < 420 ? 2 : 4;
    for (let L = 0; L <= D; L++) {
      const I = h * L / D;
      n.fillText(Tt(I), P(I), q + 14);
    }
    n.fillText("Video time", (m + k) / 2, q + 32);
    function z(L) {
      n.beginPath(), n.moveTo(P(L), y), n.lineTo(P(L), q), n.stroke();
    }
    t.forEach((L, I) => {
      if (!d[I]) return;
      const R = Math.max(0, Math.min($[I], L.duration));
      n.strokeStyle = L.color, n.fillStyle = L.color, n.globalAlpha = 0.33, n.lineWidth = 1, n.setLineDash([3, 4]);
      for (const H of L.cuts ?? []) H <= R && z(H);
      n.setLineDash([]), n.globalAlpha = 0.65, z(R), n.globalAlpha = 1, F(L, R), n.beginPath(), n.arc(P(R), T(b[I][u]), 4, 0, 2 * Math.PI), n.fill();
    });
    function F(L, I) {
      var H, V;
      let R = 0;
      n.lineWidth = 2, n.beginPath(), n.moveTo(m, T(((H = L.points[0]) == null ? void 0 : H.time) === 0 ? L.points[0][u] : 0)), ((V = L.points[0]) == null ? void 0 : V.time) === 0 && (R = L.points[0][u]);
      for (const N of L.points) {
        if (N.time > I + 1e-3) break;
        n.lineTo(P(Math.min(N.time, I)), T(R)), R = N[u], n.lineTo(P(Math.min(N.time, I)), T(R));
      }
      n.lineTo(P(I), T(R)), n.stroke();
    }
  }
  function M(b) {
    u = b, o.forEach((g) => g.setAttribute("aria-pressed", String(g.dataset.logMetric === u))), w();
  }
  return o.forEach((b) => b.addEventListener("click", () => M(b.dataset.logMetric))), typeof ResizeObserver < "u" && new ResizeObserver(w).observe(s), M(u), (b, g = d) => {
    $ = b, d = g, w();
  };
}
function Fa(e, t) {
  for (let a = e.length - 1; a >= 0; a--)
    if (e[a].time <= t + 1e-3) return e[a];
  return Qt;
}
const fe = ["Full History", "NC"], $t = new Intl.NumberFormat("en-US"), It = (e) => `${e.toFixed(2)} s`, st = (e) => e === null ? "Not reported" : $t.format(e), ot = (e, t) => e.requests.reduce((a, s) => a + (s[t] ?? 0), 0), St = {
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
}, je = (e) => {
  const t = Math.floor(e * 10 + 1e-3);
  return `${Math.floor(t / 600)}:${(t % 600 / 10).toFixed(1).padStart(4, "0")}`;
}, Ba = (e) => `${Math.floor(e / 60)}:${String(Math.floor(e % 60)).padStart(2, "0")}`;
async function ja(e, t) {
  const { title: a, eyebrow: s, chapters: n } = St[t], o = t.startsWith("robocasa") ? "latency" : "input", c = `./assets/replays/${t}/`, [p, u, $] = await Promise.all([fetch(`${c}episode.json`), fetch(`${c}frame-map.json`), fetch(`${c}memory.json`)]);
  if (!p.ok || !u.ok || !$.ok) throw new Error("Could not load the local replay data.");
  const d = await p.json(), h = await u.json(), w = await $.json(), M = d.runs.map((x) => h[x.mode]), b = M.map(({ fps: x, endFrames: A }) => A[A.length - 1] / x), g = Math.max(...b), S = d.runs.reduce((x, A) => x + A.requests.length, 0), l = d.runs.map((x) => x.requests.filter((A) => A.input !== null).length), v = d.runs.some((x, A) => l[A] < x.requests.length), r = M.some((x) => x.alignment === "estimated");
  e.innerHTML = `
    <div class="panel replay-panel">
      <header class="experiment-case-heading"><p class="eyebrow">${s}</p>
      <h3 id="${t}-title">${a}</h3><p data-instruction></p>${d.model ? `<p class="replay-note">Model · ${d.model}</p>` : ""}</header>
      <div class="experiment-layout">
      <div class="experiment-media">
      <div class="pixel-vessels replay-sim-pair">${d.runs.map((x, A) => `<figure class="pixel-vessel pixel-vessel-${A}">
        <figcaption><span class="pixel-key" aria-hidden="true"></span><strong>${fe[A]}</strong></figcaption>
        <video muted playsinline preload="metadata" aria-label="${fe[A]} simulation recording" poster="${c}${A === 0 ? "cover" : "nc-cover"}.webp" src="${c}${x.mode}.mp4"></video>
        <p class="pixel-state" data-video-state></p>
      </figure>`).join("")}</div>
      <div class="replay-scrub"><button class="button" id="${t}-stats-play" type="button" disabled>Play both runs</button><label for="${t}-time">Video time <output id="${t}-clock">0:00.0 / ${je(g)}</output></label><input id="${t}-time" type="range" min="0" max="${g}" step="0.05" value="0" disabled></div>
      <p class="replay-note" data-sync-error role="status" hidden></p>
      ${Zt}
      </div>
      <div class="experiment-log">
      ${ea}
      <p class="replay-note">${r ? "Estimated video alignment. Unreported internal action frames are fitted to each recording’s length. " : ""}Requests are grouped at the end of their logged action. Setup requests appear at 0:00. Token counts and summed model request latency come from the request logs. The recordings omit model waiting time.</p>
      ${v ? `<p class="replay-note">Token usage reported: ${d.runs.map((x, A) => `${fe[A]} ${l[A]}/${x.requests.length}`).join(" · ")}. Latency includes all requests.</p>` : ""}
      </div>
      </div>
      <div class="replay-options">
      <details class="replay-more"><summary>Explore memory over time and replay checkpoints</summary>
      <section class="memory-flow replay-memory" aria-labelledby="${t}-memory-title">
        <header class="memory-flow-header"><h3 id="${t}-memory-title">Memory over time</h3><span class="replay-tag">Synced to the video above</span></header>
        <p class="replay-note">Up to 12 sampled image groups per run, labeled by the action where they first appear in the request log. A card stays visible when the current request includes an image from that group. Omitted cards dissolve, and the final request’s retained groups form a stack. Thumbnails use corresponding video stills.</p>
        <ul class="replay-memory-key"><li>◇ Not yet observed</li><li>▣ Included</li><li>▧ Not included</li></ul>
        <div class="memory-flow-methods">${d.runs.map((x, A) => Aa(w[x.mode], fe[A], `${t}-${A}`, (X) => `${c}${x.mode}-obs-${X}.jpg`)).join("")}</div>
        <p class="replay-note">The token badge shows the current request. The chart above shows cumulative usage.</p>
      </section>
      <div class="replay-head replay-history"><div><p class="eyebrow">Task History</p><h3>Jump to a recorded moment</h3></div><span class="replay-tag">Full History thumbnails · shared video clock</span></div>
      <div class="replay-frames">${n.map((x, A) => `<button type="button" data-chapter="${x}" aria-pressed="${A === 0}" disabled><img width="256" height="256" src="${c}frame-${x}.jpg" alt="" loading="lazy"><span>${x === 0 ? "Initial scene" : A === n.length - 1 ? "Final scene" : `Checkpoint ${String(A).padStart(2, "0")}`} <b>${Ba(x)}</b></span></button>`).join("")}</div>
      </details>
      <details><summary id="${t}-request-log">View request data (${S} rows)</summary><div class="cost-scroll" role="region" aria-label="Request data" tabindex="0">
      <table class="cost-table"><thead><tr>${["Run", "Request", "Latest action", r ? "Estimated video time" : "Video time", "Input tokens", "Cached input", "Output tokens", "Latency"].map((x) => `<th scope="col">${x}</th>`).join("")}</tr></thead><tbody>${d.runs.map((x, A) => x.requests.map((X, ee) => `<tr><th scope="row">${fe[A]}</th><td>${ee + 1}</td><td>${X.step ?? "—"}</td><td>${X.step === null ? "Setup" : `${(M[A].endFrames[X.step] / M[A].fps).toFixed(2)} s`}</td><td>${st(X.input)}</td><td>${st(X.cached)}</td><td>${st(X.output)}</td><td>${It(X.latency)}</td></tr>`).join("")).join("")}</tbody></table></div></details>
      <details><summary>Episode totals</summary>
      <div class="cost-scroll" role="region" aria-label="Episode totals" tabindex="0"><table class="cost-table"><thead><tr><th scope="col">Metric</th>${fe.map((x) => `<th scope="col">${x}</th>`).join("")}</tr></thead><tbody>${[
    ["Task outcome", ...d.runs.map((x) => x.success ? "Success" : "Failure")],
    ["Robot actions", ...d.runs.map((x) => x.steps)],
    ["Model requests", ...d.runs.map((x) => x.requests.length)],
    ["Total input tokens (incl. cached)", ...d.runs.map((x) => $t.format(ot(x, "input")))],
    ["Total cached input tokens", ...d.runs.map((x) => $t.format(ot(x, "cached")))],
    ["Summed model request latency", ...d.runs.map((x) => It(ot(x, "latency")))],
    ...d.runs.every((x) => x.elapsed !== void 0) ? [["Total run elapsed", ...d.runs.map((x) => `${x.elapsed.toFixed(1)} s`)]] : [],
    ["Task wall-clock duration", ...d.runs.map((x) => `${x.duration.toFixed(2)} s`)]
  ].map(([x, A, X]) => `<tr><th scope="row">${x}</th><td>${A}</td><td>${X}</td></tr>`).join("")}</tbody></table></div>
      <p class="replay-note">Both runs start with the same task and seed. Totals reflect each run’s request count and usage per request.</p>
      </details>
      </div>
    </div>`, e.querySelector("[data-instruction]").textContent = d.task;
  const i = [...e.querySelectorAll("video")], f = i[b.indexOf(g)], y = [...e.querySelectorAll("[data-chapter]")], q = e.querySelector(`#${t}-time`), m = e.querySelector(`#${t}-clock`), k = e.querySelector(`#${t}-stats-play`), E = e.querySelector("[data-sync-error]"), P = [...e.querySelectorAll("[data-video-state]")], T = [...e.querySelectorAll(".replay-memory .memory-flow-method")].map((x, A) => Ra(x, w[d.runs[A].mode])), D = window.matchMedia("(prefers-reduced-motion: reduce)"), z = document.querySelector("#motion-toggle"), F = M.map((x) => x.endFrames.map((A) => A / x.fps)), L = d.runs.map((x, A) => x.requests.map((X) => X.step === null ? 0 : F[A][X.step])), I = ta(e.querySelector(".replay-log-chart"), d.runs.map((x, A) => ({
    name: fe[A],
    color: A === 0 ? "#90c4e6" : "#b395ff",
    duration: b[A],
    points: Ia(x.requests, L[A])
  })), o);
  let R = 0, H = !1, V = 0;
  function N(x = !1, A = !1) {
    q.value = String(R), m.value = `${je(R)} / ${je(g)}`, k.textContent = H ? "Pause both runs" : R >= g ? "Replay both runs" : "Play both runs";
    const X = n.filter((ee) => ee <= R + 1e-3).length - 1;
    y.forEach((ee, ae) => ee.setAttribute("aria-pressed", String(ae === X))), I(b.map((ee) => Math.min(R, ee))), d.runs.forEach((ee, ae) => {
      const Ce = L[ae].filter((Se) => Se <= R + 1e-3).length, de = F[ae].filter((Se) => Se <= R + 1e-3).length - 1, $e = R >= b[ae], ne = ee.requests[Ce - 1];
      T[ae](Ce, (ne == null ? void 0 : ne.step) ?? null, (ne == null ? void 0 : ne.input) ?? void 0, $e, x && !D.matches && (z == null ? void 0 : z.getAttribute("aria-pressed")) !== "true", A || !x), P[ae].textContent = $e ? `Final frame · ${je(b[ae])}` : `${de} / ${ee.steps} actions completed`;
    });
  }
  function Q() {
    V++, H = !1, i.forEach((x) => x.pause());
  }
  function _(x) {
    Q(), R = Math.max(0, Math.min(x, g)), i.forEach((A, X) => {
      A.currentTime = Math.min(R, b[X]);
    }), N(!1, !0);
  }
  function Y(x) {
    E.hidden = !1, E.textContent = x;
  }
  function re(x) {
    k.disabled = q.disabled = !x, y.forEach((A) => {
      A.disabled = !x;
    });
  }
  k.addEventListener("click", async () => {
    if (H) {
      R = f.currentTime, _(R);
      return;
    }
    R >= g ? _(0) : _(R), E.hidden = !0;
    const x = V;
    H = !0, N();
    try {
      await Promise.all(i.map((A, X) => R < b[X] ? A.play() : Promise.resolve()));
    } catch {
      x === V && (Q(), N(), Y("Playback could not start. Try playing again."));
    }
  }), f.addEventListener("timeupdate", () => {
    H && (R = f.currentTime, i.forEach((x, A) => {
      x !== f && (R >= b[A] ? (x.paused || x.pause(), x.currentTime !== b[A] && (x.currentTime = b[A])) : !x.seeking && Math.abs(x.currentTime - R) > 0.15 && (x.currentTime = R));
    }), N(!0));
  }), f.addEventListener("ended", () => {
    H && (Q(), R = g, N(!0, !0));
  });
  function te() {
    if (!i.some((x) => x.readyState < 1)) {
      if (i.some((x, A) => Math.abs(x.duration - b[A]) >= 0.05)) {
        Y("The recording lengths do not match the local action frame map.");
        return;
      }
      E.hidden = !0, re(!0), R > 0 && _(R);
    }
  }
  return i.forEach((x) => x.addEventListener("loadedmetadata", te)), Jt(e, i, () => {
    Q(), re(!1), E.hidden = !0, N();
  }), q.addEventListener("input", () => _(q.valueAsNumber)), y.forEach((x) => x.addEventListener("click", () => _(Number(x.dataset.chapter)))), D.addEventListener("change", () => N()), z == null || z.addEventListener("click", () => {
    z.getAttribute("aria-pressed") === "true" && H && _(f.currentTime);
  }), document.addEventListener("visibilitychange", () => {
    document.hidden && H && _(f.currentTime);
  }), N(), te(), {
    stop: () => {
      H && _(f.currentTime);
    }
  };
}
const Ke = {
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
    description: "The NC run continues with the sponge, from pickup to placement.",
    durations: ["0:11.6"]
  },
  "robot-pink-plate": {
    label: "Pink plate",
    title: "The final plate",
    stage: "Stage 2 · 6 / 6",
    description: "The robot packs the pink plate and completes the second stage.",
    durations: ["0:27.6", "1:39.9"]
  }
}, aa = [
  { name: "NC", file: "nc", color: "#b395ff" },
  { name: "Full History", file: "full", color: "#90c4e6" }
], kt = [
  { name: "Grasp", image: "grasp.jpg", times: [0, 0] },
  { name: "Handoff", image: "nc.jpg", times: [14, 17] },
  { name: "Place in tray", image: "place.jpg", times: [32, 35] }
];
function Oa(e) {
  const t = Ke[e], a = `./assets/replays/${e}/`, s = aa.slice(0, t.durations.length), n = e === "real-robot";
  return `
  <div class="panel robot-replay-panel">
    <header class="experiment-case-heading">
      <p class="eyebrow">Real-robot replay · Task 7 · ${t.stage}</p>
      <h3 id="${e}-title">${t.title}</h3>
      <p>${t.description}</p>
    </header>
    <div class="experiment-layout">
    <div class="real-replay" data-run="0">
      ${s.length > 1 ? `<div class="real-replay-tools">
        <button class="button" type="button" data-compare aria-expanded="false" aria-controls="${e}-full">Compare with Full History</button>
        <button class="button" type="button" data-play-both hidden>${n ? "Play both from cue" : "Play both from start"}</button>
        <div class="controls real-replay-runs" role="group" aria-label="Recording" hidden>
          ${s.map((o, c) => `<button type="button" data-run-choice="${c}" aria-pressed="${c === 0}">${o.name}</button>`).join("")}
        </div>
      </div>` : ""}
      <div class="real-replay-videos">
        ${s.map((o, c) => `<figure data-run-panel="${c}" ${c ? `id="${e}-full" hidden` : ""}>
          <figcaption><strong>${o.name}</strong><span>${n ? "Original chapter" : "Continuous chapter"} · ${t.durations[c]}</span></figcaption>
          <video controls muted playsinline preload="${c ? "none" : "metadata"}" poster="${a}${o.file === "nc" ? "cover" : "full-cover"}.webp" aria-label="${o.name} · ${t.label}${n ? " excerpt" : " continuous recording"}" src="${a}${o.file}.mp4"></video>
        </figure>`).join("")}
      </div>
      ${Zt}
      ${n ? `<div class="replay-frames real-replay-cues" role="group" aria-label="Jump to an action">
        ${kt.map((o, c) => `<button type="button" aria-pressed="${c === 0}"><img src="${a}${o.image}" width="320" height="180" loading="lazy" alt=""><span>${o.name}</span></button>`).join("")}
      </div>` : ""}
      <p class="real-replay-note">${n ? "Edited excerpts at original speed. Cuts skip intervening portions of each recording." : "Continuous chapter at original speed."}</p>
    </div>
    <div class="experiment-log">
      <div data-robot-log><p role="status">Loading request log…</p></div>
      <p class="replay-note">${n ? "Log times are approximately aligned to the original recording. Dashed lines mark cuts. The totals include recorded requests before and between the excerpts." : "Log times are approximately aligned to the recording. Cumulative totals include requests before this chapter. Each comparison starts at the same subtask in its own run."}</p>
      <p class="replay-note" data-usage-note hidden></p>
    </div>
    </div>
  </div>`;
}
function Ha(e, t = "real-robot") {
  var q;
  e.innerHTML = Oa(t);
  const a = `./assets/replays/${t}/`, s = aa.slice(0, Ke[t].durations.length), n = e.querySelector(".real-replay"), o = [...n.querySelectorAll("video")], c = n.querySelector("[data-compare]"), p = n.querySelector("[data-play-both]"), u = n.querySelector('[data-run-panel="1"]'), $ = n.querySelector(".real-replay-runs"), d = [...n.querySelectorAll("[data-run-choice]")], h = [...n.querySelectorAll(".real-replay-cues button")], w = matchMedia("(max-width: 680px)");
  let M = !1, b = 0, g = 0, S;
  function l() {
    S == null || S(o.map((m) => m.currentTime), o.map((m, k) => M && !w.matches || k === b));
  }
  function v(m) {
    g = m, h.forEach((k, E) => k.setAttribute("aria-pressed", String(E === m)));
  }
  function r(m) {
    const k = o[m];
    k.preload = "metadata", k.currentTime = t === "real-robot" ? kt[g].times[m] : 0, l();
  }
  function i() {
    o.forEach((m) => m.pause());
  }
  c == null || c.addEventListener("click", () => {
    i(), M = !M, b = 0, n.dataset.run = "0", n.toggleAttribute("data-comparing", M), c.setAttribute("aria-expanded", String(M)), c.textContent = M ? "Close comparison" : "Compare with Full History", u.hidden = !M, p.hidden = !M, $.hidden = !M, d.forEach((m, k) => m.setAttribute("aria-pressed", String(k === 0))), r(0), M && !w.matches && r(1);
  }), d.forEach((m, k) => m.addEventListener("click", () => {
    k !== b && (i(), b = k, n.dataset.run = String(k), d.forEach((E, P) => E.setAttribute("aria-pressed", String(P === k))), r(k));
  })), h.forEach((m, k) => m.addEventListener("click", () => {
    i(), v(k), M && !w.matches ? (r(0), r(1)) : r(b);
  }));
  function f() {
    p && (p.textContent = o.some((m) => !m.paused && !m.ended) ? "Pause both" : t === "real-robot" ? "Play both from cue" : "Play both from start");
  }
  p == null || p.addEventListener("click", () => {
    if (o.some((m) => !m.paused && !m.ended)) {
      i();
      return;
    }
    o.forEach((m, k) => {
      r(k), m.play().catch(f);
    });
  }), o.forEach((m, k) => {
    for (const E of ["play", "pause", "ended"]) m.addEventListener(E, f);
    for (const E of ["loadedmetadata", "seeking", "seeked", "ended"]) m.addEventListener(E, l);
    m.addEventListener("timeupdate", () => {
      if (l(), t !== "real-robot" || k !== (w.matches ? b : 0) || m.seeking) return;
      const E = kt.reduce((P, T, D) => T.times[k] <= m.currentTime ? D : P, 0);
      E !== g && v(E);
    });
  }), Jt(e, o, i), (q = w.addEventListener) == null || q.call(w, "change", () => {
    i(), l();
  });
  const y = e.querySelector("[data-robot-log]");
  return fetch(`${a}request-log.json`).then(async (m) => {
    if (!m.ok) throw new Error("Could not load robot request log");
    const k = await m.json();
    y.innerHTML = ea, S = ta(y.querySelector(".replay-log-chart"), s.map((T) => ({
      name: T.name,
      color: T.color,
      ...k.runs[T.file]
    })));
    const E = s.filter((T) => k.runs[T.file].missingUsageRequests), P = e.querySelector("[data-usage-note]");
    P.hidden = E.length === 0, P.textContent = E.map((T) => `${T.name} has ${k.runs[T.file].missingUsageRequests} earlier requests with unreported token usage.`).join(" ") + " Token totals sum reported usage. Latency includes every request.", l();
  }).catch(() => {
    y.innerHTML = '<p role="status">The request log could not load. Refresh the page to retry.</p>';
  }), document.addEventListener("visibilitychange", () => {
    document.hidden && i();
  }), i;
}
const ce = [
  ...Object.keys(St).map((e) => ({
    id: e,
    kind: "Simulation",
    label: St[e].label,
    coverSize: [256, 256]
  })),
  ...Object.keys(Ke).map((e) => ({
    id: e,
    kind: "Real robot",
    label: Ke[e].label,
    coverSize: [640, 360]
  }))
];
function rt(e) {
  var t;
  return ((t = ce.map(({ id: a }, s) => ({ id: a, index: s })).sort((a, s) => s.id.length - a.id.length).find(({ id: a }) => e === a || e.startsWith(`${a}-`))) == null ? void 0 : t.index) ?? -1;
}
const Na = `
  <section class="shell section" id="experiments" aria-labelledby="experiments-title">
    <header class="section-head">
      <p class="eyebrow">Experiments</p>
      <h2 id="experiments-title">Watch the runs</h2>
      <p class="section-intro">Compare the recordings and follow the model’s request log as each task unfolds.</p>
    </header>
    <div class="experiment-workspace">
      <aside class="experiment-playlist" aria-label="Recording playlist">
        <div class="experiment-playlist-tools">
          <output data-playlist-position aria-live="polite">1 / ${ce.length}</output>
          <div class="experiment-scroll-controls" role="group" aria-label="Scroll recordings">
            <button type="button" data-playlist-scroll="-1" aria-label="Scroll to earlier recordings" aria-controls="experiment-tabs"><span aria-hidden="true">↑</span></button>
            <button type="button" data-playlist-scroll="1" aria-label="Scroll to later recordings" aria-controls="experiment-tabs"><span aria-hidden="true">↓</span></button>
          </div>
        </div>
        <div class="experiment-tabs" id="experiment-tabs" role="tablist" aria-label="Experiment recordings">
          ${ce.map(({ id: e, kind: t, label: a, coverSize: [s, n] }, o) => `
            <button class="experiment-tab" id="${e}-tab" type="button" role="tab" aria-controls="${e}" aria-selected="${o === 0}" tabindex="${o === 0 ? 0 : -1}">
              <img src="./assets/replays/${e}/cover.webp" alt="" width="${s}" height="${n}" loading="lazy" decoding="async">
              <span class="experiment-tab-copy"><small>${t}</small><strong>${a}</strong></span>
              <span class="experiment-tab-icon" aria-hidden="true"></span>
            </button>`).join("")}
        </div>
      </aside>
      <div class="experiment-stage">
        ${ce.map(({ id: e, label: t, kind: a }, s) => `<div class="experiment-panel${a === "Simulation" ? " recorded-replay" : ""}" id="${e}" role="tabpanel" aria-labelledby="${e}-tab"${s ? " hidden" : ""} tabindex="0">
          <p data-replay-loading role="status">Loading ${t} recording…</p>
        </div>`).join("")}
      </div>
    </div>
  </section>`;
function za(e, t) {
  const a = e.querySelector(".experiment-tabs"), s = ce.map(({ id: r }) => e.querySelector(`#${r}-tab`)), n = ce.map(({ id: r }) => e.querySelector(`#${r}`)), o = n.map(() => {
  }), c = n.map(() => !1), p = e.querySelector("[data-playlist-position]"), u = [...e.querySelectorAll("[data-playlist-scroll]")], $ = matchMedia("(min-width: 820px)"), d = matchMedia("(prefers-reduced-motion: reduce)");
  let h = 0;
  function w() {
    const r = $.matches ? a.scrollTop : a.scrollLeft, i = $.matches ? a.scrollHeight - a.clientHeight : a.scrollWidth - a.clientWidth;
    u[0].disabled = r <= 1, u[1].disabled = r >= i - 1;
  }
  function M() {
    const r = a.getBoundingClientRect(), i = s[h].getBoundingClientRect(), f = $.matches ? i.top - r.top : i.left - r.left, y = $.matches ? i.bottom - r.bottom : i.right - r.right;
    if (f >= 2 && y <= -2) return;
    if ($.matches) {
      const m = parseFloat(getComputedStyle(a).rowGap) || 0, k = i.height + m, E = Math.max(1, Math.floor((a.clientHeight - 6 + m) / k)), P = f < 3 ? h : h - E + 1;
      a.scrollTo({ top: Math.max(0, P * k), behavior: "instant" });
      return;
    }
    const q = f < 3 ? f - 3 : y + 3;
    a.scrollBy({
      left: q,
      behavior: "instant"
    });
  }
  function b() {
    const r = parseFloat(getComputedStyle(a).rowGap) || 0;
    a.style.setProperty("--playlist-height", `${s[0].getBoundingClientRect().height * 4 + r * 3 + 6}px`), a.setAttribute("aria-orientation", $.matches ? "vertical" : "horizontal"), w(), M();
  }
  $.addEventListener("change", b), new ResizeObserver(b).observe(s[0]), a.addEventListener("scroll", w, { passive: !0 }), u.forEach((r) => r.addEventListener("click", () => {
    const i = Number(r.dataset.playlistScroll), f = parseFloat(getComputedStyle(a).rowGap) || 0, y = s[0].getBoundingClientRect().height + f, q = Math.max(1, Math.floor((a.clientHeight - 6 + f) / y));
    a.scrollBy({
      top: $.matches ? i * y * q : 0,
      left: $.matches ? 0 : i * a.clientWidth,
      behavior: d.matches ? "instant" : "smooth"
    });
  }));
  function g(r) {
    if (c[r]) return;
    c[r] = !0;
    const i = ce[r], f = n[r];
    if (i.kind === "Real robot") {
      o[r] = Ha(f, i.id);
      return;
    }
    ja(f, i.id).then(({ stop: y }) => {
      o[r] = y, h !== r && y(), rt(location.hash.slice(1)) === r && t();
    }).catch(() => {
      c[r] = !1, f.innerHTML = `<p role="status">The ${i.label} recording could not load.</p><button class="button" type="button">Retry loading</button>`, f.querySelector("button").addEventListener("click", () => g(r));
    });
  }
  function S(r) {
    var i;
    r !== h && ((i = o[h]) == null || i.call(o)), h = r, n.forEach((f, y) => {
      f.hidden = y !== r;
    }), s.forEach((f, y) => {
      f.setAttribute("aria-selected", String(y === r)), f.tabIndex = y === r ? 0 : -1;
    }), p.value = `${r + 1} / ${ce.length}`, g(r), requestAnimationFrame(M);
  }
  s.forEach((r, i) => {
    function f(y) {
      S(y), history.replaceState(null, "", `#${ce[y].id}`);
    }
    r.addEventListener("click", () => f(i)), r.addEventListener("keydown", (y) => {
      const q = y.key, m = $.matches ? "ArrowDown" : "ArrowRight", k = $.matches ? "ArrowUp" : "ArrowLeft";
      if (![m, k, "Home", "End"].includes(q)) return;
      y.preventDefault();
      const E = q === "Home" ? 0 : q === "End" ? s.length - 1 : (i + (q === m ? 1 : -1) + s.length) % s.length;
      f(E), s[E].focus({ preventScroll: !0 });
    });
  });
  function l(r) {
    const i = rt(r);
    i >= 0 && S(i);
  }
  const v = rt(location.hash.slice(1));
  return S(Math.max(0, v)), b(), l;
}
const Wa = [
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
], it = ["Success rate (%)", "Input tokens (k)", "Wall-clock latency (s)"];
function Da([e, t, a], s) {
  const n = s === 0 ? Number(t) - Number(e) : Number(e) - Number(t);
  return `<td>${n <= 0 ? `<strong>${e}</strong>` : e}</td>
    <td class="simulation-skim">${n >= 0 ? `<strong>${t}</strong>` : t}${a ? `<small class="simulation-change${n < 0 ? " is-decrease" : ""}">${a}</small>` : ""}</td>`;
}
const Va = `
  <section id="table-1" class="simulation-results" aria-labelledby="table-1-title">
    <h3 id="table-1-title">Table 1. Simulation results</h3>
    <p id="table-1-note">Success rates use all valid episodes. Input tokens and wall-clock latency are averaged over matched successful episodes. Success differences are in percentage points (pp).</p>
    <a class="simulation-replay-link" href="#libero">Watch replays with synchronized logs ↑</a>
    <p class="simulation-scroll-hint">Scroll horizontally to see all metrics.</p>
    <div class="simulation-table-scroll" role="region" aria-labelledby="table-1-title" tabindex="0">
      <table class="simulation-table" aria-labelledby="table-1-title" aria-describedby="table-1-note">
        <colgroup></colgroup>
        ${it.map(() => '<colgroup span="2"></colgroup>').join("")}
        <thead>
          <tr><th scope="col" rowspan="2">Paradigm</th>${it.map((e) => `<th scope="colgroup" colspan="2">${e}</th>`).join("")}</tr>
          <tr>${it.map(() => '<th scope="col">Full History</th><th scope="col" class="simulation-skim">SKIM-Zero</th>').join("")}</tr>
        </thead>
        ${Wa.map(({ benchmark: e, name: t, results: a }) => `<tbody>
          <tr class="simulation-suite"><th scope="rowgroup" colspan="7"><span class="simulation-suite-label"><strong>${e}</strong> · ${t}</span></th></tr>
          ${a.map(([s, ...n]) => `<tr><th scope="row">${s}</th>${n.map(Da).join("")}</tr>`).join("")}
        </tbody>`).join("")}
      </table>
    </div>
  </section>`, ze = 16, We = 14, Ka = ze * We;
function Xa(e) {
  const t = /* @__PURE__ */ new Map(), a = window.matchMedia("(prefers-reduced-motion: reduce)"), s = e.querySelector(".pixel-grid");
  let n = 0;
  return (o, c, p) => {
    var d;
    const u = Math.min(Ka, Math.floor(o / c));
    e.dataset.blocks = String(u), (!p || a.matches) && s.getAnimations({ subtree: !0 }).forEach((h) => h.cancel());
    for (let h = n - 1; h >= u; h--)
      (d = t.get(h)) == null || d.remove(), t.delete(h);
    const $ = s.clientHeight;
    for (let h = n; h < u; h++) {
      const w = document.createElement("span"), M = Math.floor(h / ze), b = h % ze, g = (M % 2 ? ze - 1 - b : b) + 1;
      w.className = "pixel-grain", w.style.gridArea = `${We - M} / ${g}`, s.append(w), t.set(h, w), p && !a.matches && w.animate([
        { translate: `0 ${-$ * (We - M) / We}px`, opacity: 0 },
        { opacity: 1, offset: 0.25 },
        { translate: "0 0", opacity: 1 }
      ], { duration: 300 + h % 3 * 24, delay: Math.min(110, (h - n) * 12), easing: "cubic-bezier(.56,.16,.85,.55)", fill: "backwards" });
    }
    n = u;
  };
}
const J = [
  { name: "Read task", action: "Read the three destinations", memory: "Ring → A · Cube → B · Cylinder → C", key: !0 },
  { name: "Pick ring", action: "Grip and lift the ring", memory: "Ring grasped", key: !1 },
  { name: "Place ring", action: "Carry the ring to A and release", memory: "Ring in A · placement recorded", key: !1 },
  { name: "Pick cube", action: "Grip and lift the cube", memory: "Ring in A · cube grasped", key: !0 },
  { name: "Place cube", action: "Carry the cube to B and release", memory: "Cube in B · placement recorded", key: !1 },
  { name: "Pick cylinder", action: "Grip and lift the cylinder", memory: "Cube in B · cylinder grasped", key: !0 },
  { name: "Place cylinder", action: "Carry the cylinder to C and release", memory: "Cylinder in C · placement recorded", key: !1 },
  { name: "Verify placements", action: "Check all three destinations", memory: "Ring in A · Cube in B · Cylinder in C", key: !0 },
  { name: "Finish", action: "Return the gripper to rest", memory: "All three placements verified", key: !1 }
], Le = 0.8, Xe = 820, Ue = 420;
function Ua(e) {
  return [2, 4, 6].filter((t) => e >= t + Le).length;
}
function Oe([e, t, a]) {
  return [412 + 118 * e + 63 * a, 291 + 15 * e + 48 * a - 109 * t, a];
}
function _a(e, t, a, s) {
  const n = Math.round(t * s), o = Math.round(a * s), c = e.createImageData(n, o), p = new Uint32Array(c.data.buffer), u = new Float32Array(p.length), $ = [], d = [], h = /* @__PURE__ */ new Map();
  function w() {
    u.fill(-1 / 0), p.fill(4278912261), $.length = 0, d.length = 0;
  }
  function M(i, f, y, q) {
    const m = Math.max(0, Math.floor(Math.min(i[0], f[0], y[0]))), k = Math.max(0, Math.floor(Math.min(i[1], f[1], y[1]))), E = Math.min(n - 1, Math.ceil(Math.max(i[0], f[0], y[0]))), P = Math.min(o - 1, Math.ceil(Math.max(i[1], f[1], y[1]))), T = f[0] - i[0], D = f[1] - i[1], z = y[0] - i[0], F = y[1] - i[1], L = T * F - D * z;
    if (!(Math.abs(L) < 1e-3))
      for (let I = k; I <= P; I++) {
        const R = I + 0.5 - i[1];
        let H = I * n + m;
        for (let V = m; V <= E; V++, H++) {
          const N = V + 0.5 - i[0], Q = (N * F - R * z) / L, _ = (R * T - N * D) / L;
          if (Q < 0 || _ < 0 || Q + _ > 1) continue;
          const Y = i[2] + Q * (f[2] - i[2]) + _ * (y[2] - i[2]);
          Y > u[H] && (u[H] = Y, p[H] = q);
        }
      }
  }
  function b(i, f) {
    let y = h.get(f);
    if (y === void 0) {
      const m = Number.parseInt(f.slice(1), 16);
      y = 4278190080 | (m & 255) << 16 | m & 65280 | m >> 16, h.set(f, y);
    }
    const q = i.map((m) => {
      const [k, E, P] = Oe(m);
      return [k * s, E * s, P];
    });
    for (let m = 1; m < q.length - 1; m++)
      M(q[0], q[m], q[m + 1], y);
  }
  function g(i, f, y) {
    const q = Math.floor(i * s), m = Math.floor(f * s);
    return q >= 0 && q < n && m >= 0 && m < o && y + 0.028 >= u[m * n + q];
  }
  function S(i, f, y = 1, q = !1) {
    $.push({ points: i, tone: f, thickness: y, dashed: q });
  }
  function l(i, f, y) {
    d.push({ text: i, position: f, tone: y });
  }
  function v() {
    e.putImageData(c, 0, 0), e.lineCap = "round", e.lineJoin = "round";
    for (const { points: i, tone: f, thickness: y, dashed: q } of $) {
      const m = i.map(Oe);
      e.beginPath();
      let k = !1, E = 0;
      for (let P = 1; P < m.length; P++) {
        const [T, D, z] = m[P - 1], [F, L, I] = m[P], R = Math.hypot(F - T, L - D), H = Math.max(1, Math.ceil(R * 1.35));
        for (let V = 0; V <= H; V++) {
          const N = V / H, Q = T + (F - T) * N, _ = D + (L - D) * N;
          (!q || (E + N * R) % 9 < 4) && g(Q, _, z + (I - z) * N) ? (k ? e.lineTo(Q, _) : e.moveTo(Q, _), k = !0) : k = !1;
        }
        E += R;
      }
      e.strokeStyle = f, e.lineWidth = y, e.stroke();
    }
    e.font = '600 13px "IBM Plex Mono", monospace';
    for (const { text: i, position: f, tone: y } of d) {
      const [q, m, k] = Oe(f);
      g(q, m, k) && (e.fillStyle = y, e.fillText(i, q, m));
    }
  }
  function r(i) {
    return g(...Oe(i));
  }
  return { begin: w, surface: b, stroke: S, label: l, finish: v, pointVisible: r };
}
const se = [-1.84, 0.56, -0.41], lt = [-1.14, 0.7, 0.39], ge = {
  A: [1.5, 0, -0.98],
  B: [1.74, 0, 0.08],
  C: [1.45, 0, 1.18]
}, ct = { w: 0.34, d: 0.32, h: 0.055 }, dt = 0.028, Ft = 0.072, ut = 0.212, Ga = 0.249, Bt = {
  ring: [-0.78, 0, 0.92],
  cube: [0.12, 0, 1.18],
  cylinder: [0.5, 0, -0.55]
}, pt = {
  ring: [ge.A[0], dt, ge.A[2]],
  cube: [ge.B[0], dt, ge.B[2]],
  cylinder: [ge.C[0], dt, ge.C[2]]
}, K = {
  line: "#bbc0df",
  dim: "#787d9d",
  grid: "#232438",
  accent: "#a59bff",
  dimAccent: "#5e54a0",
  pale: "#eef0ff",
  panel: "#10101e"
}, be = (e) => {
  const t = Math.max(0, Math.min(1, e));
  return t * t * (3 - 2 * t);
}, na = (e, t, a) => [
  e[0] + (t[0] - e[0]) * a,
  e[1] + (t[1] - e[1]) * a,
  e[2] + (t[2] - e[2]) * a
], Z = ([e, t, a], s) => [e, t + s, a];
function jt(e, t, a, s) {
  const n = be((a - 0.18) / 0.64), o = Math.min(be(a / 0.22), be((1 - a) / 0.22));
  return Z(na(e, t, n), s * o);
}
const xt = [
  { part: "ring", handle: 0.16 },
  { part: "cube", handle: 0.27 },
  { part: "cylinder", handle: 0.3 }
];
function Ya(e) {
  const t = Math.min(J.length - 1, Math.floor(e)), a = Math.min(1, e - t), s = { ...Bt };
  let n = lt, o, c = !1;
  const p = 0.55, u = 0.46;
  xt.forEach(({ part: d, handle: h }, w) => {
    const M = w * 2 + 1, b = M + 1, g = Bt[d], S = pt[d], l = xt[w - 1], v = l ? Z(pt[l.part], l.handle + 0.24) : lt;
    if (t === M)
      o = d, a < p ? n = jt(v, Z(g, h), a / p, 0.14) : (s[d] = Z(g, u * be((a - p) / (1 - p))), n = Z(s[d], h), c = !0);
    else if (t === b) {
      o = d;
      const r = Math.min(1, a / Le), [i, , f] = na(g, S, be(r / 0.72));
      s[d] = [i, u + (S[1] - u) * be((r - 0.65) / 0.35), f], c = a < Le, n = Z(s[d], h + (c ? 0 : 0.24 * be((a - Le) / (1 - Le))));
    } else t > b && (s[d] = S);
  });
  const $ = Z(pt.cylinder, 0.54);
  return t === 7 && (n = $), t === 8 && (n = jt($, lt, a, 0.16)), { tip: n, objects: s, activePart: o, closed: c };
}
function Ct(e, t = window.devicePixelRatio) {
  const a = Math.min(2, Math.max(1, t));
  e.width = Math.round(Xe * a), e.height = Math.round(Ue * a);
  const s = e.getContext("2d");
  if (!s) return (l) => !1;
  const n = s;
  n.scale(a, a);
  const o = _a(n, Xe, Ue, a), { stroke: c, label: p } = o;
  function u(l, v, r = K.panel) {
    o.surface(l, r), c([...l, l[0]], v, 1.15);
  }
  function $([l, v, r], i) {
    return Array.from({ length: 24 }, (f, y) => {
      const q = y * Math.PI / 12;
      return [l + i * Math.cos(q), v, r + i * Math.sin(q)];
    });
  }
  function d(l, v, r) {
    const i = $(l, v);
    c([...i, i[0]], r, 1.25);
  }
  function h([l, v, r], i, f) {
    return [[l - i, v, r - f], [l + i, v, r - f], [l + i, v, r + f], [l - i, v, r + f]];
  }
  function w(l, v, r, i, f, y = !1) {
    const q = h(l, v, r), m = q.map((k) => Z(k, i));
    y ? u(q, f, "#0b0b16") : u(m, f);
    for (let k = 0; k < 4; k++) {
      const E = (k + 1) % 4;
      u([q[k], q[E], m[E], m[k]], f);
    }
  }
  function M(l, v) {
    const r = $(l, 0.145), i = $(Z(l, Ft), 0.145), f = $(Z(l, Ft), 0.078), y = $(l, 0.078);
    for (let q = 0; q < i.length; q++) {
      const m = (q + 1) % i.length;
      o.surface([i[q], i[m], f[m], f[q]], "#1d1934"), o.surface([r[q], r[m], i[m], i[q]], K.panel), o.surface([y[q], y[m], f[m], f[q]], K.panel);
    }
    for (const q of [r, i, f]) c([...q, q[0]], v, 1.3);
  }
  function b(l, v) {
    const r = $(l, 0.106), i = $(Z(l, Ga), 0.106);
    u(i, v, "#1d1934");
    for (let f = 0; f < i.length; f++) {
      const y = (f + 1) % i.length;
      o.surface([r[f], r[y], i[y], i[f]], K.panel);
    }
    c([...r, r[0]], v, 1.25);
    for (const f of [0, 12]) c([r[f], i[f]], v);
  }
  function g(l, v, r) {
    u([
      Z(l, r),
      Z(v, r),
      Z(v, -r),
      Z(l, -r)
    ], K.line);
  }
  function S(l, v) {
    const r = $(l, v);
    u(r, K.line, "#11111f");
  }
  return (l) => {
    var z;
    const { tip: v, objects: r, activePart: i, closed: f } = Ya(l);
    o.begin();
    for (let F = -6; F <= 5; F++) c([[F * 0.38, 0, -1.68], [F * 0.38, 0, 1.56]], K.grid);
    for (let F = -4; F <= 3; F++) c([[-2.28, 0, F * 0.4], [2.08, 0, F * 0.4]], K.grid);
    const y = h([-0.1, 0, -0.06], 2.18, 1.62);
    c([...y, y[0]], K.dim);
    for (const [F, L] of Object.entries(ge)) {
      const I = i !== void 0 && i === ((z = xt[["A", "B", "C"].indexOf(F)]) == null ? void 0 : z.part);
      w(L, ct.w, ct.d, ct.h, I ? K.dimAccent : K.dim, !0), p(F, [L[0] + 0.4, 0.16, L[2]], I ? K.accent : K.line);
    }
    M(r.ring, i === "ring" ? K.accent : K.pale), w(r.cube, ut / 2, ut / 2, ut, i === "cube" ? K.accent : K.pale), b(r.cylinder, i === "cylinder" ? K.accent : K.pale);
    const q = [se[0] + (v[0] - se[0]) * 0.47, 1.46 - 0.09 * v[0], -0.47], m = Z(v, 0.16);
    w([se[0], 0, se[2]], 0.3, 0.22, 0.15, K.dim), d([se[0], 0.16, se[2]], 0.21, K.line), g([se[0], 0.16, se[2]], se, 0.08), g(se, q, 0.085), g(q, m, 0.057), S(se, 0.082), S(q, 0.069), S(m, 0.049), c([m, v], K.line, 1.4);
    const k = f ? i === "ring" ? 0.15 : 0.112 : 0.205, [E, P, T] = v, D = [[E - k, P, T], [E + k, P, T]];
    c(D, K.pale, 1.4);
    for (const F of D)
      c([F, Z(F, -0.12)], f ? K.accent : K.line, 1.65);
    o.finish();
  };
}
const De = ["Full History", "Sliding Window", "SKIM"], Ot = 7, ve = J.map((e, t) => ({
  title: e.name,
  detail: e.memory,
  focus: [[25, 16], [40, 70], [68, 48], [49, 77], [75, 61], [57, 44], [79, 75], [72, 61], [63, 58]][t]
})), Ht = [
  { name: "Ring to A", first: 0, end: 3 },
  { name: "Cube to B", first: 3, end: 5 },
  { name: "Cylinder to C and verify", first: 5, end: J.length }
];
function Je(e, t, a, s = 3) {
  return a > t ? "pending" : a === t ? "current" : e === 0 || e === 1 && a > t - s || e === 2 && J[a].key ? "kept" : "dropped";
}
function Za(e, t, a) {
  const s = e.querySelector("#stage-stacks"), n = e.querySelector("#stage-ring"), o = n.querySelector(".stage-ring"), c = document.createElement("canvas");
  c.width = 410, c.height = 210, c.className = "ring-live-preview";
  const p = c.getContext("2d"), u = document.createElement("dialog");
  u.className = "stage-viewer", u.setAttribute("aria-labelledby", "viewer-title"), u.innerHTML = `<div class="viewer-content">
    <header><div><span class="eyebrow">Illustrative task replay</span><h3 id="viewer-title"></h3></div><button type="button" class="button" data-viewer-close aria-label="Close stage player">✕</button></header>
    <canvas class="viewer-scene" width="820" height="420" aria-label="Animated tabletop stage"></canvas>
    <p class="viewer-detail"></p>
    <div class="viewer-controls"><button type="button" class="button" data-viewer-prev aria-label="Previous stage">←</button><button type="button" class="button primary" data-viewer-play>Ⅱ Pause</button><span class="counter viewer-time"></span><button type="button" class="button" data-viewer-next aria-label="Next stage">→</button></div>
    </div><canvas class="viewer-genie" aria-hidden="true"></canvas>`, e.append(u);
  const $ = u.querySelector(".viewer-scene"), d = $.getContext("2d"), h = u.querySelector(".viewer-genie"), w = h.getContext("2d"), M = u.querySelector("[data-viewer-play]"), b = u.querySelector(".viewer-time");
  let g = null, S = 0, l = 0, v = !1, r = 0, i = 0, f = 0, y = -1, q = "", m = !1;
  function k() {
    d.drawImage(a.frame(S + l), 0, 0), b.textContent = `${(l * 3.6).toFixed(1)} / 3.6 s`, M.textContent = v ? "Ⅱ Pause" : l >= 1 ? "↻ Replay" : "▶ Play", M.setAttribute("aria-label", v ? "Pause stage replay" : "Play stage replay");
  }
  function E(C) {
    if (r = 0, !u.open || !v || document.hidden) {
      f = 0;
      return;
    }
    f && (l = Math.min(1, l + Math.min(80, C - f) / 3600)), f = C, (Math.floor(C / 80) !== y || l >= 1) && (y = Math.floor(C / 80), l >= 1 && (v = !1), k()), v && (r = requestAnimationFrame(E));
  }
  function P() {
    f = 0, !r && v && (r = requestAnimationFrame(E));
  }
  function T(C) {
    S = (C + J.length) % J.length, l = 0, u.dataset.stage = String(S), u.querySelector("#viewer-title").textContent = J[S].name, u.querySelector(".viewer-detail").textContent = J[S].action, k(), P();
  }
  function D(C, B) {
    cancelAnimationFrame(i);
    const j = g == null ? void 0 : g.getBoundingClientRect(), W = $.getBoundingClientRect();
    if (a.reduced || !j || j.width < 1 || W.width < 1 || j.bottom < 0 || j.top > innerHeight) {
      B();
      return;
    }
    const U = document.createElement("canvas");
    U.width = $.width, U.height = $.height, U.getContext("2d").drawImage($, 0, 0);
    const G = Math.min(2, devicePixelRatio || 1);
    h.width = Math.round(innerWidth * G), h.height = Math.round(innerHeight * G), w.setTransform(G, 0, 0, G, 0, 0), u.classList.add("viewer-morphing"), m = !0;
    const Qe = performance.now(), me = C ? 560 : 520;
    function Ee(Be) {
      const ie = pe((Be - Qe) / me), ya = C ? ie : 1 - ie;
      w.clearRect(0, 0, innerWidth, innerHeight);
      let et = W.top;
      for (let Ae = 0; Ae <= 200; Ae++) {
        const Re = Ae / 200, ba = j.top > W.top ? Re : 1 - Re, tt = pe(ya * 1.85 - 0.85 * (1 - ba)), at = tt * tt * (3 - 2 * tt), nt = W.top + Re * W.height + (j.top + Re * j.height - W.top - Re * W.height) * at, va = W.left + (j.left - W.left) * at, wa = W.width + (j.width - W.width) * at;
        Ae > 0 && w.drawImage(U, 0, (Ae - 1) / 200 * 420, 820, 420 / 200, va, Math.min(nt, et), wa, Math.abs(nt - et) + 0.75), et = nt;
      }
      ie < 1 ? i = requestAnimationFrame(Ee) : (i = 0, m = !1, u.classList.remove("viewer-morphing"), B());
    }
    i = requestAnimationFrame(Ee);
  }
  function z(C, B) {
    g = B, q = document.body.style.overflow, document.body.style.overflow = "hidden", typeof u.showModal == "function" ? u.showModal() : u.setAttribute("open", ""), v = !a.reduced && !a.paused, T(C), D(!1, () => u.querySelector("[data-viewer-close]").focus({ preventScroll: !0 }));
  }
  function F() {
    !u.open || m || (v = !1, cancelAnimationFrame(r), r = 0, D(!0, () => {
      typeof u.close == "function" ? u.close() : u.removeAttribute("open"), document.body.style.overflow = q, g == null || g.focus({ preventScroll: !0 });
    }));
  }
  u.querySelector("[data-viewer-close]").addEventListener("click", F), u.addEventListener("cancel", (C) => {
    C.preventDefault(), F();
  }), u.addEventListener("click", (C) => {
    C.target === u && F();
  }), u.addEventListener("keydown", (C) => {
    C.key === "ArrowLeft" && (C.preventDefault(), T(S - 1)), C.key === "ArrowRight" && (C.preventDefault(), T(S + 1));
  }), u.querySelector("[data-viewer-prev]").addEventListener("click", () => T(S - 1)), u.querySelector("[data-viewer-next]").addEventListener("click", () => T(S + 1)), M.addEventListener("click", () => {
    v = !v, l >= 1 && (l = 0), k(), P();
  }), document.addEventListener("visibilitychange", () => {
    document.hidden || P();
  }), s.innerHTML = `<div class="stage-piles">${Ht.map((C, B) => `
    <button class="stage-pile" type="button" data-sequence="${B}" aria-expanded="false">
      <span class="pile-cards">${Array.from({ length: Math.min(4, C.end - C.first) }, (j, W) => `<img src="${t[C.first + W].full}" alt="" style="--pile-index:${W};--pile-angle:${[-7, 4, -2, 1][W]}deg">`).join("")}</span>
      <strong>${C.name}</strong><span>${C.end - C.first} stages</span>
    </button>`).join("")}</div>
    <div class="stage-deal" hidden><div class="deal-header"><button class="button" type="button" data-deal-back>← All sequences</button><h3></h3></div><div class="stage-deal-grid"></div></div>`;
  const L = s.querySelector(".stage-deal"), I = s.querySelector(".stage-piles"), R = s.querySelector(".stage-deal-grid"), H = s.querySelector("[data-deal-back]");
  let V = null, N = !1;
  function Q(C, B, j) {
    return `translate(${B.left + B.width / 2 - C.left - C.width / 2}px,${B.top + B.height / 2 - C.top - C.height / 2}px) scale(${B.width / Math.max(1, C.width)}) rotate(${[-7, 4, -2, 1][j % 4]}deg)`;
  }
  s.querySelectorAll("[data-sequence]").forEach((C) => C.addEventListener("click", () => {
    if (N || V) return;
    N = !0, V = C;
    const B = Ht[Number(C.dataset.sequence)], j = C.querySelector(".pile-cards").getBoundingClientRect();
    R.innerHTML = "", L.querySelector("h3").textContent = B.name;
    for (let U = B.first; U < B.end; U++) {
      const G = document.createElement("button");
      G.type = "button", G.className = "stage-card", G.dataset.libraryStage = String(U), G.innerHTML = `<img src="${t[U].full}" alt=""><strong>${J[U].name}</strong><span>${(U * 3.6).toFixed(1)} s</span>`, G.addEventListener("click", () => z(U, G)), R.append(G);
    }
    L.hidden = !1, s.classList.add("deal-open"), I.inert = !0, C.setAttribute("aria-expanded", "true");
    const W = [...R.querySelectorAll(".stage-card")];
    W.forEach((U, G) => {
      U.style.transform = Q(U.getBoundingClientRect(), j, G), U.style.opacity = "0";
    }), R.offsetWidth, W.forEach((U, G) => {
      U.style.transition = a.reduced ? "none" : `transform .78s cubic-bezier(.25,1.18,.4,1) ${G * 18}ms, opacity .3s ease ${G * 18}ms`, U.style.transform = "", U.style.opacity = "1";
    }), setTimeout(() => {
      N = !1, H.focus({ preventScroll: !0 });
    }, a.reduced ? 0 : 900);
  })), H.addEventListener("click", () => {
    if (N || !V) return;
    N = !0;
    const C = V, B = C.querySelector(".pile-cards").getBoundingClientRect();
    R.querySelectorAll(".stage-card").forEach((j, W) => {
      j.style.transition = a.reduced ? "none" : `transform .52s cubic-bezier(.45,0,.15,1) ${W * 35}ms, opacity .4s ease`, j.style.transform = Q(j.getBoundingClientRect(), B, W), j.style.opacity = "0";
    }), setTimeout(() => {
      L.hidden = !0, R.innerHTML = "", s.classList.remove("deal-open"), I.inert = !1, C.setAttribute("aria-expanded", "false"), C.focus({ preventScroll: !0 }), V = null, N = !1;
    }, a.reduced ? 0 : 700);
  });
  const _ = J.map((C, B) => {
    const j = document.createElement("button");
    return j.type = "button", j.className = "stage-ring-tile", j.dataset.ringStage = String(B), j.innerHTML = `<img src="${t[B].full}" alt="" draggable="false"><strong>${C.name}</strong><span class="ring-shade"></span>`, o.append(j), j.addEventListener("click", (W) => {
      if (A && W.detail > 0) {
        W.preventDefault();
        return;
      }
      z(B, j);
    }), j;
  });
  let Y = 0, re = 0, te = null, x = !1, A = !1, X = 0, ee = 0, ae = 0, Ce = -1, de = -1, $e = !1, ne = "stacks";
  function Se(C) {
    te = Math.round(Y / 40) * 40 + C * 40, a.paused && (Y = te, te = null), a.refresh();
  }
  e.querySelectorAll("[data-ring-turn]").forEach((C) => C.addEventListener("click", () => Se(Number(C.dataset.ringTurn)))), n.addEventListener("pointerdown", (C) => {
    C.button !== 0 || C.target.closest(".ring-tools") || (x = !0, A = !1, X = ee = C.clientX, ae = performance.now(), te = null, re = 0);
  }), n.addEventListener("pointermove", (C) => {
    if (!x) return;
    const B = performance.now(), j = C.clientX - X;
    Math.abs(C.clientX - ee) > 6 && (A = !0, n.hasPointerCapture(C.pointerId) || n.setPointerCapture(C.pointerId)), Y += j * 0.25, re = j / Math.max(1, B - ae) * 250, X = C.clientX, ae = B, n.classList.toggle("is-dragging", A), a.refresh();
  });
  const Fe = () => {
    x = !1, n.classList.remove("is-dragging");
  };
  n.addEventListener("pointerup", Fe), addEventListener("pointerup", Fe), n.addEventListener("lostpointercapture", Fe), n.addEventListener("pointercancel", () => {
    Fe(), re = 0;
  }), n.addEventListener("pointerenter", () => {
    $e = !0;
  }), n.addEventListener("pointerleave", () => {
    $e = !1;
  }), n.addEventListener("keydown", (C) => {
    (C.key === "ArrowLeft" || C.key === "ArrowRight") && !C.target.closest(".ring-tools") && (C.preventDefault(), Se(C.key === "ArrowLeft" ? -1 : 1));
  }), e.querySelectorAll("[data-library-view]").forEach((C) => C.addEventListener("click", () => {
    N || (ne = C.dataset.libraryView, e.querySelectorAll("[data-library-view]").forEach((B) => B.setAttribute("aria-pressed", String(B === C))), s.hidden = ne !== "stacks", n.hidden = ne !== "ring", a.refresh());
  })), a.watch(n, (C, B) => {
    if (ne !== "ring") return;
    const j = Math.max(320, n.clientWidth), W = pe(j * 0.22, 145, 260), U = (W + 20) * _.length / (Math.PI * 2);
    !u.open && !x && (te !== null ? (Y += (te - Y) * (1 - Math.exp(-B / 0.14)), Math.abs(te - Y) < 0.1 && (Y = te, te = null)) : Math.abs(re) > 0.5 ? (Y += re * B, re *= Math.exp(-B / 0.42)) : !$e && !n.contains(document.activeElement) && (Y += B * 8)), o.style.transform = `translateZ(${-U}px) rotateX(-5deg) rotateY(${Y}deg)`;
    let G = 180;
    const Qe = de;
    _.forEach((me, Ee) => {
      const Be = Ee * 40;
      me.style.width = `${W}px`, me.style.transform = `translate(-50%,-50%) rotateY(${Be}deg) translateZ(${U}px)`;
      const ie = ((Be + Y) % 360 + 540) % 360 - 180;
      me.style.setProperty("--ring-shade", String((1 - Math.max(0, Math.cos(ie / 180 * Math.PI))) * 0.8)), me.tabIndex = Math.abs(ie) < 95 ? 0 : -1, me.classList.toggle("is-front", Math.abs(ie) < 20), Math.abs(ie) < G && (G = Math.abs(ie), de = Ee);
    }), de >= 0 && (de !== Qe || Math.floor(C * 6) !== Ce) && !u.open && (_[de].append(c), p.drawImage(a.frame(de + C % 3.6 / 3.6), 0, 0, 410, 210), Ce = Math.floor(C * 6)), n.dataset.rotation = Y.toFixed(1);
  });
}
const Ja = { pending: "Upcoming", current: "Current", kept: "Retained", dropped: "Dropped" };
function Qa(e, t, a) {
  const n = [...e.querySelector("#memory-flow").querySelectorAll("[data-flow-method]")].map((h) => ({
    strategy: Number(h.dataset.flowMethod),
    board: h.querySelector(".memory-flow-board"),
    count: h.querySelector(".memory-flow-count"),
    stack: h.querySelector(".memory-flow-stack"),
    deck: h.querySelector(".memory-flow-deck"),
    states: [],
    records: [...h.querySelectorAll("[data-flow-record]")].map((w, M) => {
      const b = w.querySelector("img");
      return b.src = t[M].thumbnail, { element: w, image: b, canvas: w.querySelector("canvas") };
    })
  }));
  let o = -1, c = 3, p = !1, u = 0;
  function $(h) {
    if (!h.length) return;
    function w() {
      h.forEach(({ element: g, canvas: S }) => {
        S.hidden = !0, g.classList.remove("is-dissolving");
      });
    }
    const M = performance.now();
    h.forEach(({ element: g, image: S, canvas: l }) => {
      g.classList.add("is-dissolving"), Ve(l, S, 0), l.hidden = !1;
    });
    function b(g) {
      const S = (g - M) / 920;
      if (S >= 1 || a.paused) {
        w();
        return;
      }
      h.forEach(({ image: l, canvas: v }) => Ve(v, l, S)), u = requestAnimationFrame(b);
    }
    u = requestAnimationFrame(b);
  }
  function d(h, w, M) {
    h.stack.hidden = !1;
    const b = h.deck.getBoundingClientRect();
    h.deck.replaceChildren(...w.map((g, S) => {
      const l = document.createElement("img");
      l.className = "memory-flow-layer", l.src = t[g].thumbnail, l.alt = "", l.dataset.stackRecord = String(g);
      const v = S - (w.length - 1) / 2, r = S === 0 ? 0 : (S % 2 === 0 ? -1 : 1) * (2 + S * 0.45);
      if (l.style.setProperty("--pile-rest", `translate(${v * 8}px, ${v * 4}px) rotate(${r}deg)`), l.style.setProperty("--pile-layer", String(w.length - S)), M && b.width > 0) {
        const i = h.records[g].image.getBoundingClientRect();
        l.style.setProperty("--pile-start", `translate(${i.left - b.left}px, ${i.top - b.top}px) scale(${i.width / b.width})`), l.style.setProperty("--pile-delay", `${S * 65}ms`), l.classList.add("memory-flow-layer-in");
      }
      return l;
    }));
  }
  return (h, w, M) => {
    if (o === h && c === w && p === M) return;
    cancelAnimationFrame(u);
    const b = !M && h === o + 1 && w === c, g = M && !p;
    o = h, c = w, p = M;
    const S = [];
    n.forEach((l) => {
      const v = l.board.getBoundingClientRect(), r = !a.paused && v.bottom > 0 && v.top < innerHeight, i = l.records.map((y, q) => Je(l.strategy, o, q, c)), f = i.flatMap((y, q) => y === "kept" || y === "current" ? [q] : []);
      r && b && S.push(...l.records.filter(({ image: y }, q) => i[q] === "dropped" && (l.states[q] === "kept" || l.states[q] === "current") && y.complete && y.naturalWidth > 0)), l.records.forEach(({ element: y, canvas: q }, m) => {
        const k = i[m];
        y.dataset.state = k, y.setAttribute("aria-label", `${ve[m].title} · ${(m * 3.6).toFixed(1)} s · ${Ja[k]}`), y.classList.remove("is-dissolving"), q.hidden = !0;
      }), l.states = i, l.count.textContent = p ? `${f.length} / ${l.records.length} in final stack` : `${f.length} / ${o + 1} in context`, p ? d(l, f, r && g) : (l.stack.hidden = !0, l.deck.replaceChildren()), l.board.dataset.phase = p ? "stack" : "timeline";
    }), $(S);
  };
}
const sa = ["#ad73ff", "#ff55c8", "#43eaff"], en = [0, 3, 5, 7, 9, 12, 14, 16, 19], tn = [0, 3, 19], an = "./assets/replays/libero/selection-frames.jpg", Nt = Array.from({ length: 40 }, (e, t) => ({
  column: t % 8,
  row: Math.floor(t / 8)
})), oa = (e) => Math.max(0, Math.min(1, e)), Pe = (e) => {
  const t = oa(e);
  return t * t * (3 - 2 * t);
}, xe = (e) => {
  const t = Math.sin(e * 127.1 + 311.7) * 43758.5453;
  return t - Math.floor(t);
}, qe = (e, t, a) => e + (t - e) * a;
function ra({ x: e, y: t, width: a, height: s }, n) {
  return Array.from({ length: n }, (o, c) => {
    const p = c / n * (a + s) * 2;
    return p < a ? { x: e + p, y: t } : p < a + s ? { x: e + a, y: t + p - a } : p < a * 2 + s ? { x: e + a * 2 + s - p, y: t + s } : { x: e, y: t + (a + s) * 2 - p };
  });
}
const qt = sa.map((e, t) => ({ x: 92 + t * 254, y: 480 - t * 146, width: 224, height: 140 })), nn = qt.map((e) => ra(e, 180)), zt = Array.from({ length: 20 }, (e, t) => {
  const a = en.indexOf(t), s = a % 3, n = { x: 76 + t % 4 * 216, y: 86 + Math.floor(t / 4) * 116, width: 144, height: 90 }, o = ra(n, 60);
  return {
    index: t,
    frame: n,
    group: s,
    delay: xe(t + 8) * 0.12,
    pixels: o.map((c, p) => ({
      ...c,
      target: a < 0 ? c : nn[s][Math.floor(a / 3) * o.length + p],
      driftX: (xe(t * o.length + p + 1) - 0.4) * 180,
      driftY: 36 + xe(t * o.length + p + 2) * 180,
      delay: xe(t * o.length + p + 3) * 0.08
    }))
  };
});
function sn(e, t, a, s, n) {
  const { index: o, frame: c, group: p } = a, u = o % 5 * 160, $ = Math.floor(o / 5) * 100, d = Pe((s - 0.4 - a.delay * 0.4) / 0.4), h = p >= 0, w = tn[p] === o;
  if (n === 1 || d === 1 && !w) return;
  const M = h ? d : n;
  if (M === 0 || d === 1 && w) {
    const { x: S, y: l, width: v, height: r } = M === 0 ? c : qt[p];
    e.globalAlpha = 1, e.drawImage(t, u, $, 160, 100, S, l, v, r);
    return;
  }
  const b = qt[p] ?? c, g = Math.sin(d * Math.PI);
  e.globalAlpha = h ? w ? 1 : 1 - d : 1 - n, Nt.forEach(({ column: S, row: l }, v) => {
    const r = o * Nt.length + v, i = c.x + S * c.width / 8, f = c.y + l * c.height / 5, y = b.x + (w ? S * b.width / 8 : b.width / 2), q = b.y + (w ? l * b.height / 5 : b.height / 2), m = h ? g : n, k = (xe(r + 1) - 0.5) * 160 * m, E = (40 + xe(r + 2) * 140) * m, P = 1 - (h && w ? g * 0.5 : M * 0.85), T = qe(c.width, b.width, d) / 8 * P, D = qe(c.height, b.height, d) / 5 * P;
    e.drawImage(
      t,
      u + S * 20,
      $ + l * 20,
      20,
      20,
      Math.round(qe(i, y, d) + k),
      Math.round(qe(f, q, d) - E),
      T,
      D
    );
  });
}
function on(e, t) {
  const a = e.querySelector(".method-scroll"), s = a.querySelector(".method-sticky"), n = a.querySelector(".record-selection canvas"), o = n.getContext("2d");
  if (!o) return;
  const c = new Image();
  let p = -1;
  const u = ($) => {
    o.clearRect(0, 0, n.width, n.height);
    const d = Pe(($ - 0.08) / 0.2);
    if (c.naturalWidth)
      for (const h of zt) {
        const w = h.group < 0 ? Pe(($ - 0.14 - h.delay) / 0.24) : 0;
        sn(o, c, h, $, w);
      }
    for (const h of zt) {
      const w = h.group >= 0, M = w ? 0 : Pe(($ - 0.14 - h.delay) / 0.24);
      if (M !== 1) {
        o.fillStyle = w ? sa[h.group] : "#7a739f";
        for (const b of h.pixels) {
          const g = Pe(($ - 0.4 - b.delay) / 0.42), S = Math.sin(g * Math.PI), l = qe(b.x, b.target.x, g) + b.driftX * (w ? S * 0.6 : M), v = qe(b.y, b.target.y, g) - b.driftY * (w ? S : M), r = w ? 0.6 + d * 0.4 : (1 - M) * 0.65, i = w ? 2.8 + g * 0.6 : 3.4 * (1 - M * 0.7);
          o.globalAlpha = r * 0.12, o.fillRect(Math.round(l) - 2, Math.round(v) - 2, i + 4, i + 4), o.globalAlpha = r, o.fillRect(Math.round(l), Math.round(v), i, i);
        }
      }
    }
    o.globalAlpha = 1, n.dataset.progress = $.toFixed(3);
  };
  c.addEventListener("load", () => {
    p >= 0 && u(p);
  }, { once: !0 }), c.src = an, t.watch(a, () => {
    if (t.paused && !t.reduced && p >= 0) return;
    const $ = Number.parseFloat(getComputedStyle(s).top) || 0, d = Math.max(1, a.offsetHeight - s.offsetHeight), h = t.reduced ? 1 : oa(($ - a.getBoundingClientRect().top) / d);
    h !== p && u(h), p = h;
  });
}
const Te = ["Image", "Text", "Action"], ia = '<span class="observation-icon" aria-hidden="true"><i></i><i></i><i></i></span>', rn = `
  <section class="shell observation-strip" id="live-scene" aria-labelledby="observation-title">
    <div class="observation-flow">
      <div class="observation-source">
        <h2 id="observation-title">Live scene</h2>
        <div class="observation-lane" aria-hidden="true"><span class="observation-emitter"></span></div>
      </div>
      <div class="observation-pool">
        <header><h3>Memory pool</h3><span class="observation-count" aria-hidden="true">3 stored</span></header>
        <div class="observation-slots" aria-hidden="true"><span></span><span></span><span></span></div>
      </div>
      <div class="observation-blocks" role="img" aria-label="Image, text and action blocks travel from left to right and accumulate in the memory pool. The pool shows the most recent arrivals."></div>
    </div>
    <ul class="observation-legend" aria-label="Observation types">
      ${Te.map((e) => `<li data-kind="${e.toLowerCase()}">${ia}${e}</li>`).join("")}
    </ul>
  </section>`, He = 0.95, ht = 2.4, Wt = 3, mt = (e) => Math.min(1, Math.max(0, e));
function ln(e, t) {
  const a = e.querySelector("#live-scene"), s = a.querySelector(".observation-flow"), n = a.querySelector(".observation-emitter"), o = a.querySelectorAll(".observation-slots > span"), c = a.querySelector(".observation-count"), p = a.querySelector(".observation-blocks"), u = Array.from({ length: o.length + 1 + Math.ceil(ht / He) }, () => {
    const h = document.createElement("span");
    return h.className = "observation-block", h.innerHTML = ia, p.append(h), h;
  });
  let $ = 0, d = Wt;
  t.watch(a, (h, w) => {
    const M = t.reduced;
    M || ($ += w);
    const b = M ? 0 : $ + 0.45, g = Math.floor(b / He), S = b / He - g, l = s.getBoundingClientRect(), v = n.getBoundingClientRect(), r = o[0].getBoundingClientRect(), i = o[1].getBoundingClientRect(), f = v.left + v.width / 2 - l.left, y = r.left + r.width / 2 - l.left, q = r.top + r.height / 2 - l.top, m = i.left - r.left;
    u.forEach((E, P) => {
      const T = g - o.length - 1 + P, D = b - (T + 1) * He, z = T >= g, F = g - 1 - T + S, L = z ? mt((D + ht) * 7) : 1 - mt(F - (o.length - 1));
      if (E.hidden = L === 0 || M && z, E.hidden) return;
      const I = z ? f + (y - f) * mt(1 + D / ht) : y + m * Math.min(o.length - 1, F), R = Te[(T % Te.length + Te.length) % Te.length].toLowerCase();
      E.dataset.kind !== R && (E.dataset.kind = R), E.dataset.record = String(T), E.dataset.phase = z ? "streaming" : "stored", E.style.transform = `translate3d(${I}px, ${q}px, 0) translate(-50%, -50%)`, E.style.opacity = String(L);
    });
    const k = Wt + g;
    d !== k && (c.textContent = `${k} stored`, d = k);
  });
}
const pe = (e, t = 0, a = 1) => Math.max(t, Math.min(a, e)), cn = (e) => {
  const t = pe(e);
  return t * t * (3 - 2 * t);
};
function dn(e) {
  var S;
  const t = matchMedia("(prefers-reduced-motion: reduce)"), a = e.querySelector("#motion-toggle"), s = document.createElement("canvas"), n = Ct(s, 1), o = /* @__PURE__ */ new Map(), c = /* @__PURE__ */ new Map();
  let p = !1, u = 0, $ = 0, d = 0;
  function h(l) {
    u = 0;
    const v = $ ? Math.min(0.08, (l - $) / 1e3) : 0;
    if ($ && l - $ < 32 && !w()) {
      u = requestAnimationFrame(h);
      return;
    }
    $ = l, w() || (d += v), c.forEach((r) => {
      r.visible && r.draw(d, w() ? 0 : v);
    }), !w() && [...c.values()].some((r) => r.visible) && (u = requestAnimationFrame(h));
  }
  function w() {
    return p || t.matches || document.hidden || !g;
  }
  function M() {
    u || ($ = 0, u = requestAnimationFrame(h));
  }
  function b() {
    e.dataset.motion = w() ? "paused" : "running", a.textContent = p ? "Resume motion" : t.matches || !g ? "Motion reduced" : "Pause motion", a.setAttribute("aria-pressed", String(p || t.matches || !g)), a.disabled = t.matches || !g, M();
  }
  const g = typeof IntersectionObserver > "u" ? null : new IntersectionObserver((l) => {
    l.forEach((v) => {
      const r = c.get(v.target);
      r && (r.visible = v.isIntersecting);
    }), M();
  }, { rootMargin: "60px 0px" });
  return a.addEventListener("click", () => {
    p = !p, b();
  }), (S = t.addEventListener) == null || S.call(t, "change", b), document.addEventListener("visibilitychange", b), b(), {
    get reduced() {
      return t.matches || !g;
    },
    get paused() {
      return w();
    },
    refresh: M,
    watch(l, v) {
      c.set(l, { draw: v, visible: !g }), g == null || g.observe(l), v(d, 0);
    },
    frame(l) {
      const v = Math.round(pe(l, 0, 9) * 30);
      let r = o.get(v);
      return r || (n(v / 30), r = document.createElement("canvas"), r.width = 820, r.height = 420, r.getContext("2d").drawImage(s, 0, 0), o.set(v, r), o.size > 16 && o.delete(o.keys().next().value)), r;
    }
  };
}
function un(e, t) {
  const a = (s) => {
    const n = Math.sin(s * 127.1 + 311.7) * 43758.5453;
    return n - Math.floor(n);
  };
  ["context", "results"].forEach((s) => {
    const n = e.querySelector(`#${s} .section-head`), o = document.createElement("canvas");
    o.width = 360, o.height = 240, o.className = "particle-glyph", o.setAttribute("aria-hidden", "true"), n.append(o), n.classList.add("has-glyph");
    const c = document.createElement("canvas");
    c.width = 60, c.height = 40;
    const p = c.getContext("2d");
    p.strokeStyle = "#fff", p.fillStyle = "#fff", p.lineWidth = 2, [10, 23, 36, 49].forEach((w, M) => p.fillRect(w, 32 - (M + 1) * 6, 6, (M + 1) * 6)), p.fillRect(7, 34, 50, 1);
    const u = p.getImageData(0, 0, 60, 40).data, $ = [];
    for (let w = 0; w < 40; w++) for (let M = 0; M < 60; M++) {
      if (u[(w * 60 + M) * 4 + 3] < 100) continue;
      const b = w * 60 + M, g = Math.sqrt(-2 * Math.log(Math.max(1e-4, a(b + 1)))) * 90, S = a(b + 2) * Math.PI * 2;
      $.push({ x: M * 6, y: w * 6, x0: 180 + Math.cos(S) * g, y0: 120 + Math.sin(S) * g, delay: a(b + 3) * 0.24 });
    }
    const d = o.getContext("2d");
    let h = 0;
    t.watch(n, (w, M) => {
      const b = o.getBoundingClientRect().top, g = t.reduced ? 1 : pe((innerHeight * 0.95 - b) / Math.max(1, innerHeight * 0.6));
      h += (g - h) * (M ? 1 - Math.exp(-M / 0.14) : 1), d.clearRect(0, 0, 360, 240), d.fillStyle = "#eef0ff";
      for (let S = 0; S < 180; S++) {
        const l = a(S + Math.floor(w * 2) * 53);
        l < 0.65 || (d.globalAlpha = (0.08 + l * 0.1) * (1 - h * 0.6), d.fillRect(Math.floor(a(S) * 60) * 6, Math.floor(a(S + 9) * 40) * 6, 3, 3));
      }
      $.forEach((S, l) => {
        const v = cn((h - S.delay) / (1 - S.delay)), r = S.x0 + (S.x - S.x0) * v, i = S.y0 + (S.y - S.y0) * v;
        d.fillStyle = l % 11 === 0 ? "#a59bff" : "#eef0ff", d.globalAlpha = 0.35 + v * 0.6, d.fillRect(r, i, 1.5 + v * 2, 1.5 + v * 2), v > 0 && v < 0.95 && (d.strokeStyle = "#5a46ff", d.globalAlpha = 0.1 * Math.sin(v * Math.PI), d.beginPath(), d.moveTo(S.x0, S.y0), d.lineTo(r, i), d.stroke());
      }), d.globalAlpha = 1, o.dataset.progress = h.toFixed(2);
    });
  });
}
function pn(e, t) {
  if (typeof IntersectionObserver > "u") return;
  const a = new IntersectionObserver((s) => s.forEach((n) => {
    n.isIntersecting && (n.target.classList.add("is-revealed"), a.unobserve(n.target), n.target.matches(".results") && n.target.querySelectorAll("dd").forEach((o) => {
      const c = o.textContent, p = c.match(/^([−+]?)(\d+(?:\.\d+)?)(.*)$/);
      if (!p || c.includes("→") || t.reduced || t.paused) return;
      const u = performance.now(), $ = p[2].includes(".") ? 1 : 0;
      function d(h) {
        const w = t.paused ? 1 : pe((h - u) / 1100);
        o.textContent = p[1] + (Number(p[2]) * (1 - Math.pow(1 - w, 3))).toFixed($) + p[3], w < 1 ? requestAnimationFrame(d) : o.textContent = c;
      }
      requestAnimationFrame(d);
    }));
  }), { threshold: 0.16 });
  e.querySelectorAll(".section-head h2, .results").forEach((s) => {
    if (s.matches("h2")) {
      const n = s.textContent.match(/[^.]+\.?/g) ?? [];
      s.textContent = "", n.forEach((o, c) => {
        const p = document.createElement("span");
        p.className = "reveal-line";
        const u = document.createElement("span");
        u.textContent = o.trim() + " ", u.style.setProperty("--line-index", String(c)), p.append(u), s.append(p);
      });
    }
    s.classList.add("scroll-reveal"), a.observe(s);
  });
}
function hn(e, t) {
  const a = dn(e);
  ln(e, a), un(e, a), on(e, a), pn(e, a), Za(e, t, a);
  const s = Qa(e, t, a), n = e.querySelector("#memory-image"), o = e.querySelector("#memory-glitch"), c = o.getContext("2d");
  let p = 0, u = -1;
  return n.addEventListener("load", () => {
    if (cancelAnimationFrame(p), a.reduced || a.paused) {
      o.hidden = !0;
      return;
    }
    const $ = document.createElement("canvas");
    $.width = 820, $.height = 420;
    const d = $.getContext("2d");
    d.filter = "grayscale(.85) contrast(1.3) brightness(1.2)", d.drawImage(n, 0, 0, 820, 420);
    const h = d.getImageData(0, 0, 820, 420), w = new Uint8ClampedArray(h.data);
    for (let g = 0; g < 420; g++) for (let S = 0; S < 820; S++) {
      const l = (g * 820 + S) * 4, v = (g * 820 + Math.min(819, S + 4)) * 4, r = (g * 820 + Math.max(0, S - 4)) * 4;
      h.data[l] = w[v], h.data[l + 2] = w[r + 2];
    }
    d.putImageData(h, 0, 0);
    const M = performance.now();
    o.hidden = !1;
    function b(g) {
      const S = pe((g - M) / 650);
      c.clearRect(0, 0, 820, 420), c.globalAlpha = 1 - S;
      for (let l = 0; l < 420; l += 14) {
        const v = Math.sin(l * 3.1 + g * 0.07) * 22 * (1 - S);
        c.drawImage($, 0, l, 820, Math.min(14, 420 - l), v, l, 820, Math.min(14, 420 - l)), c.fillStyle = l % 28 === 0 ? "#a59bff22" : "#5a46ff22", c.fillRect(v, l, 820, 1);
      }
      S < 1 && !a.paused ? p = requestAnimationFrame(b) : (o.hidden = !0, c.globalAlpha = 1);
    }
    p = requestAnimationFrame(b);
  }), {
    memoryChanged($) {
      if ($ === u) return;
      u = $;
      const d = n.parentElement;
      d.classList.remove("memory-pop"), d.offsetWidth, d.classList.add("memory-pop");
    },
    syncReplay($, d, h) {
      s($, d, h);
    }
  };
}
const O = document.querySelector("#app");
if (!O) throw new Error("Missing #app root element.");
const mn = J.length - 1, ue = 100, oe = J.length * ue, _e = 3600, la = (e) => (e * _e / 1e3).toFixed(1), ca = { pending: "Pending", current: "Current", kept: "Available", dropped: "Dropped" }, fn = [
  { title: "Long-horizon LIBERO-10", numbers: [["−52.4%", "Input tokens"], ["−24.4%", "Latency"], ["+8.3 pp", "Success rate"]] },
  { title: "Real world", numbers: [["−71.9%", "Input tokens"], ["−52.5%", "Latency"], ["69.7% → 85.0%", "Success rate"]] }
], gn = {
  tokens: { label: "Input tokens", values: [20.1, 4.3], unit: "M", reduction: "78.6%" },
  latency: { label: "Latency", values: [81.7, 20.2], unit: " min", reduction: "75.3%" }
};
O.innerHTML = `
  <header class="content-nav"><div class="shell header">
    <nav aria-label="Project sections">
      <a href="#glance">At a Glance</a><a href="#method">Method</a><a href="#experiments">Experiments</a><a href="#results">Results</a>
    </nav>
    <button class="motion-toggle" id="motion-toggle" type="button" aria-pressed="false">Pause motion</button>
  </div></header>
  ${rn}
  <section class="shell section" id="glance" aria-labelledby="glance-title">
    <header class="section-head"><p class="eyebrow">At a Glance · Request by request</p><h2 id="glance-title">What belongs in the next request?</h2><p class="section-intro">Recent does not always mean useful. Follow the same history as a fixed window and a score-based selector decide what to send.</p></header>
    ${xa}
    <details class="glance-details"><summary>Optional: tabletop action walkthrough</summary>
    <div class="timeline panel">
      <div class="tabletop-player" aria-label="Illustrative tabletop replay">
        <div class="timeline-row">
          <button id="play-stage" class="button primary play" type="button" data-play-timeline aria-label="Play timeline">▶ Play</button>
          <label class="timeline-scrubber" for="stage-range">
            <span>Replay position</span>
            <span class="counter" id="replay-time" aria-hidden="true"></span>
            <input id="stage-range" type="range" data-timeline-position min="0" max="${oe}" value="0" aria-label="Replay position">
          </label>
          <button id="full-replay" class="button replay-full" type="button" aria-label="Full screen" hidden>⛶</button>
        </div>
        <div class="tabletop-screen">
          <canvas id="tabletop-canvas" width="${Xe}" height="${Ue}" aria-hidden="true"></canvas>
          <p class="tabletop-overlay tabletop-task"><span>Task</span>Sort the ring, cube and cylinder into A, B and C.</p>
          <p class="tabletop-overlay tabletop-action"><span>Action</span><strong id="robot-action"></strong></p>
          <p class="tabletop-overlay tabletop-count" id="sort-count">0 / 3 sorted</p>
          <p class="tabletop-overlay tabletop-memory"><span>SKIM context</span><strong id="robot-memory"></strong></p>
        </div>
      </div>
      <section class="memory-flow" id="memory-flow" aria-labelledby="memory-flow-title">
        <header class="memory-flow-header">
          <h3 id="memory-flow-title">Memory over time</h3>
          <button class="button" type="button" data-play-timeline aria-label="Play timeline">▶ Play</button>
        </header>
        <div class="memory-flow-toolbar">
          <label class="timeline-scrubber memory-flow-scrubber" for="flow-position">
            <span>Replay position</span><span class="counter" data-replay-clock aria-hidden="true"></span>
            <input id="flow-position" type="range" data-timeline-position min="0" max="${oe}" value="0" aria-label="Memory replay position">
          </label>
          <label class="window-control" for="window-size"><span>Sliding Window retention</span><output id="window-value">3 records</output><input id="window-size" type="range" min="1" max="6" value="3"></label>
        </div>
        <div class="memory-flow-methods">
          ${De.map((e, t) => `<section class="memory-flow-method" data-flow-method="${t}" aria-labelledby="flow-method-${t}">
            <header><h4 id="flow-method-${t}">${e}</h4><span class="memory-flow-count" role="status"></span></header>
            <div class="memory-flow-board" data-phase="timeline">
              <ol class="memory-flow-grid" aria-label="${e} keyframes in chronological order">
                ${ve.map((a, s) => `<li class="memory-flow-record" data-flow-record="${s}">
                  <div class="memory-flow-slot"><img width="208" height="122" alt=""><canvas width="338" height="218" aria-hidden="true" hidden></canvas></div>
                </li>`).join("")}
              </ol>
              <div class="memory-flow-stack" aria-hidden="true" hidden><div class="memory-flow-deck"></div></div>
            </div>
          </section>`).join("")}
        </div>
      </section>
      <details class="glance-details"><summary>Inspect individual memory records</summary>
      <section class="memory-inspector" aria-labelledby="memory-title">
        <h3 id="memory-title">Which records are in context?</h3>
        <p id="memory-stage" aria-live="polite"></p>
        <p>Select a keyframe to inspect it. The current observation is included in all three strategies.</p>
        <div class="memory-scroll" role="region" aria-label="Keyframe comparison, scroll horizontally on small screens" tabindex="0">
          <table class="memory-matrix">
            <thead><tr><th scope="col">Strategy</th>
              ${ve.map(({ title: e }, t) => `
                <th scope="col"><button type="button" class="frame-button" data-frame="${t}" aria-pressed="false">
                  <img data-thumb="${t}" alt="" width="104" height="61">
                  <span>${e}</span>
                </button></th>
              `).join("")}
            </tr></thead>
            <tbody>${De.map((e, t) => `
              <tr data-lane="${t}">
                <th scope="row">${e}</th>
                ${ve.map(() => '<td class="memory-cell"></td>').join("")}
              </tr>`).join("")}</tbody>
          </table>
        </div>
        <figure class="frame-preview">
          <div class="frame-screen"><img id="memory-image" alt="" width="${Xe}" height="${Ue}">
            <canvas id="memory-glitch" width="820" height="420" aria-hidden="true"></canvas>
            <span id="frame-focus" aria-hidden="true"></span>
          </div>
          <figcaption>
            <span class="counter" id="frame-time"></span>
            <strong id="frame-title"></strong>
            <p id="frame-detail"></p>
            <ul id="memory-status"></ul>
          </figcaption>
        </figure>
      </section>
      </details>
      <p class="timeline-note">One animated action sequence illustrates how the three policies retain history; it is not three recorded runs.</p>
      <section class="demo-metrics" hidden aria-labelledby="demo-metrics-title">
        <div class="replay-head"><div><p class="eyebrow">Qualitative comparison · not measured</p><h3 id="demo-metrics-title">How much context stays in play?</h3></div></div>
        <div class="pixel-vessels demo-vessels">${De.map((e, t) => `<figure class="pixel-vessel demo-vessel-${t}"><figcaption><strong>${e}</strong></figcaption><div class="pixel-tank" aria-hidden="true"><div class="pixel-grid"></div></div><p class="pixel-state"></p></figure>`).join("")}</div>
        <p class="motion-note">The stacks illustrate relative input-token load at each task stage. They do not count or align model requests. The same task can take different actions and a different number of requests under each policy.</p>
      </section>
    </div>
    </details>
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
  <section class="shell section" id="task-library">
    <header class="section-head"><p class="eyebrow">Task history</p><h2>One task. Every stage.</h2><p class="section-intro">Open a sequence or spin the stage library to inspect the nine-stage illustrative replay.</p></header>
    <div class="controls library-controls" role="group" aria-label="Browse task stages"><button type="button" data-library-view="stacks" aria-pressed="true">Sequences</button><button type="button" data-library-view="ring" aria-pressed="false">3D stage library</button></div>
    <div id="stage-stacks"></div>
    <div id="stage-ring" hidden><div class="stage-ring-camera"><div class="stage-ring"></div></div><div class="ring-tools"><button type="button" class="button" data-ring-turn="-1" aria-label="Turn stage library left">←</button><p>Drag to spin · select a stage to play</p><button type="button" class="button" data-ring-turn="1" aria-label="Turn stage library right">→</button></div></div>
  </section>
  ${Na}
  <section class="shell section" id="context">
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
      <p class="section-intro">Long-horizon LIBERO-10 simulation and real-world evaluation from Section IV of the paper.</p>
    </header>
    <div class="grid two">${fn.map((e) => `
      <article class="panel results"><h3>${e.title}</h3>
        <dl>${e.numbers.map(([t, a]) => `<div><dt>${a}</dt><dd>${t}</dd></div>`).join("")}</dl>
      </article>`).join("")}
    </div>
    ${Va}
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
const yn = O.querySelector("#tabletop-canvas"), bn = Ct(yn), Dt = O.querySelector("#robot-action"), Vt = O.querySelector("#robot-memory"), Kt = O.querySelector("#sort-count"), vn = O.querySelector("#memory-stage"), ft = O.querySelector("#memory-image"), gt = O.querySelector("#frame-focus"), wn = O.querySelector("#frame-time"), $n = O.querySelector("#frame-title"), Sn = O.querySelector("#frame-detail"), kn = O.querySelector("#memory-status"), Et = O.querySelectorAll("[data-frame]"), xn = O.querySelectorAll("[data-lane]"), le = document.createElement("canvas"), qn = Ct(le, 1), ke = le.getContext("2d"), Ge = ve.map((e, t) => {
  var u;
  qn(t), t === 0 && ke && (ke.fillStyle = "#10101e", ke.fillRect(42, 36, 327, 56), ke.font = "600 15px monospace", ke.fillStyle = "#a59bff", ke.fillText("Ring → A · Cube → B · Cylinder → C", 54, 70));
  const a = le.toDataURL(), s = document.createElement("canvas");
  s.width = 208, s.height = 122;
  const n = Math.round(le.width * 0.46), o = Math.round(n * s.height / s.width), c = Math.max(0, Math.min(le.width - n, le.width * e.focus[0] / 100 - n / 2)), p = Math.max(0, Math.min(le.height - o, le.height * e.focus[1] / 100 - o / 2));
  return (u = s.getContext("2d")) == null || u.drawImage(le, c, p, n, o, 0, 0, s.width, s.height), { full: a, thumbnail: s.toDataURL() };
}), At = hn(O, Ge);
let he = 3;
function da(e, t) {
  const a = ve[e];
  ft.src !== Ge[e].full && (ft.src = Ge[e].full), ft.alt = a.detail, gt.style.left = `${a.focus[0]}%`, gt.style.top = `${a.focus[1]}%`, gt.classList.toggle("rule-focus", e === 0), wn.textContent = `${la(e)} s`, $n.textContent = a.title, Sn.textContent = a.detail, kn.innerHTML = De.map((s, n) => {
    const o = Je(n, t, e, he);
    return `<li data-state="${o}">${s} <strong>${ca[o]}</strong></li>`;
  }).join(""), Et.forEach((s, n) => s.setAttribute("aria-pressed", String(n === e))), At.memoryChanged(e);
}
function ua(e) {
  vn.textContent = `At ${la(e)} s · ${J[e].name}` + (e >= Ot ? " · The routing rule remains available to Full History and SKIM." : ""), Et.forEach((t, a) => {
    const s = a > e, n = t.querySelector("img");
    t.disabled = s, n.hidden = s, !s && !n.hasAttribute("src") && (n.src = Ge[a].thumbnail);
  }), xn.forEach((t, a) => {
    t.querySelectorAll("td").forEach((s, n) => {
      const o = Je(a, e, n, he);
      s.dataset.state = o, s.textContent = ca[o];
    });
  }), da(e >= Ot ? 0 : e, e);
}
const pa = O.querySelector(".demo-metrics"), ha = [...pa.querySelectorAll(".pixel-vessel")], Mn = ha.map(Xa), Cn = ["Keeps the full history", "Keeps only recent records", "Keeps selected records"];
let Xt = "";
function ma(e, t) {
  if (pa.hidden) return;
  const a = `${e}:${he}`;
  a !== Xt && (Xt = a, ha.forEach((s, n) => {
    var c;
    const o = ve.filter((p, u) => {
      const $ = Je(n, e, u, he);
      return $ === "kept" || $ === "current";
    }).length;
    Mn[n](16 + 20 * o, 1, t && ((c = O.querySelector("#motion-toggle")) == null ? void 0 : c.getAttribute("aria-pressed")) !== "true"), s.querySelector(".pixel-state").textContent = Cn[n];
  }));
}
const En = O.querySelector("#comparison");
function fa(e) {
  const { label: t, values: a, unit: s, reduction: n } = gn[e];
  En.innerHTML = `
    <p class="chart-summary"><strong>${n} lower</strong> <span>${t.toLowerCase()} with SKIM</span></p>
    ${a.map((o, c) => `
      <div class="bar-row">
        <span>${c === 0 ? "Full History" : "SKIM"}</span><strong>${o.toFixed(1)}${s}</strong>
        <div class="track" aria-hidden="true"><div class="bar ${c === 1 ? "skim-bar" : ""}" style="width:${o / Math.max(...a) * 100}%"></div></div>
      </div>`).join("")}`;
}
const Mt = O.querySelectorAll("[data-timeline-position]"), Rt = O.querySelectorAll("[data-play-timeline]"), An = O.querySelectorAll("#replay-time, [data-replay-clock]"), yt = O.querySelector("#full-replay"), Ne = O.querySelector(".tabletop-player");
document.fullscreenEnabled && Ne.requestFullscreen && (yt.hidden = !1, yt.addEventListener("click", () => {
  (document.fullscreenElement === Ne ? document.exitFullscreen() : Ne.requestFullscreen()).catch(() => {
  });
}), document.addEventListener("fullscreenchange", () => {
  yt.setAttribute("aria-label", document.fullscreenElement === Ne ? "Exit full screen" : "Full screen");
}));
const ga = window.matchMedia("(prefers-reduced-motion: reduce)");
let Me = -1, Ie = 0, we;
function Ye(e) {
  Ie = e;
  const t = Math.min(mn, Math.floor(e / ue)), a = String(Math.round(e));
  Mt.forEach((d) => {
    d.value !== a && (d.value = a);
  });
  const s = Math.floor(e / ue * _e / 1e3), n = Math.floor(J.length * _e / 1e3), o = `0:${String(s).padStart(2, "0")} / 0:${n}`, c = `${Ua(e / ue)} / 3 sorted`;
  Kt.textContent !== c && (Kt.textContent = c), An.forEach((d) => {
    d.textContent !== o && (d.textContent = o);
  });
  const p = ga.matches && e < oe ? t : e / ue;
  bn(p), At.syncReplay(t, he, e === oe);
  const u = J[t].memory;
  Vt.textContent !== u && (Vt.textContent = u);
  const $ = e === oe ? "Complete · all three objects sorted" : J[t].action;
  ma(t, we !== void 0), Dt.textContent !== $ && (Dt.textContent = $), t !== Me && (Me = t, Mt.forEach((d) => d.setAttribute("aria-valuetext", J[t].name)), ua(t));
}
function Ze() {
  we !== void 0 && window.cancelAnimationFrame(we), we = void 0;
  const e = Ie === oe;
  Rt.forEach((t) => {
    t.textContent = e ? "↻ Replay" : "▶ Play", t.setAttribute("aria-label", e ? "Replay timeline" : "Play timeline");
  });
}
function Rn(e) {
  Ze(), Ye(e);
}
function Ln() {
  if (we !== void 0) {
    Ze();
    return;
  }
  Ie === oe && Ye(0), Rt.forEach((s) => {
    s.textContent = "Ⅱ Pause", s.setAttribute("aria-label", "Pause timeline");
  });
  const e = performance.now(), t = Ie;
  function a(s) {
    const n = Math.min(oe, t + (s - e) * ue / _e);
    Ye(ga.matches && n < oe ? Math.floor(n / ue) * ue : n), n === oe ? Ze() : we = window.requestAnimationFrame(a);
  }
  we = window.requestAnimationFrame(a);
}
Rt.forEach((e) => e.addEventListener("click", Ln));
Mt.forEach((e) => e.addEventListener("input", () => Rn(e.valueAsNumber)));
Et.forEach((e, t) => e.addEventListener("click", () => {
  Ze(), da(t, Me);
}));
const Ut = O.querySelectorAll("[data-metric]");
Ut.forEach((e) => e.addEventListener("click", () => {
  Ut.forEach((t) => t.setAttribute("aria-pressed", String(t === e))), fa(e.dataset.metric === "latency" ? "latency" : "tokens");
}));
O.querySelector("#window-size").addEventListener("input", (e) => {
  he = e.target.valueAsNumber, O.querySelector("#window-value").textContent = `${he} records`, ua(Me), ma(Me, !1), At.syncReplay(Me, he, Ie === oe);
});
qa(O);
const Pn = za(O, Lt);
Ye(0);
fa("tokens");
function Lt() {
  const e = location.hash.slice(1);
  Pn(e);
  const t = document.getElementById(e);
  if (!(!t || !(O != null && O.contains(t)))) {
    for (let a = t.parentElement; a && a !== O; a = a.parentElement)
      a instanceof HTMLDetailsElement && (a.open = !0);
    requestAnimationFrame(() => t.scrollIntoView({ behavior: "instant" }));
  }
}
Lt();
window.addEventListener("hashchange", Lt);
