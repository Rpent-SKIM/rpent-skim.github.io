const pt = ["Vision", "Plan", "Action", "Experience"], ta = [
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
], me = [
  { end: 6, label: "Navigate to the dock" },
  { end: 8, label: "Recover from misalignment" },
  { end: 11, label: "Verify the equipment state" },
  { end: 14, label: "Confirm the latch" },
  { end: 16, label: "Decide what to do next" }
];
function aa([e, , t, a = 0, n = 0]) {
  return e === "Vision" || e === "Action" ? (t + a) / 2 : e === "Plan" ? (t + a + t * n) / 3 : t;
}
const fe = ta.map((e, t) => ({ id: t, modality: e[0], title: e[1], value: aa(e) })), It = 0.6;
function oa(e, t = It) {
  const a = /* @__PURE__ */ new Set();
  for (const n of pt) {
    const o = e.filter((p) => p.modality === n).sort((p, k) => k.value - p.value || k.id - p.id), i = o.reduce((p, k) => p + k.value, 0);
    let c = 0;
    for (const p of o)
      if (a.add(p.id), c += p.value, t < 1 && i > 0 && c >= i * t) break;
  }
  return a;
}
const xe = 2, Se = 5.6, sa = 2.25, gt = 0.85, bt = 0.22, qe = '<span class="observation-icon" aria-hidden="true"><i></i><i></i><i></i></span>', Ee = { Vision: "image", Plan: "text", Action: "action", Experience: "experience" }, na = [
  { name: "Full", policy: "Keep every block" },
  { name: "Sliding Window", policy: "Keep the latest blocks" },
  { name: "NC", policy: "Select by score coverage" }
], ra = `<div class="panel request-demo" data-playing="false">
  <header class="request-demo-head">
    <h3>Memory over time</h3>
    <div class="request-playback"><span data-request-pass></span><button class="button" type="button" data-request-play>Pause</button><button class="button" type="button" data-request-replay aria-label="Replay memory comparison">↻ Replay</button></div>
  </header>
  <div class="request-controls">
    <label>Model request <output data-request-number aria-live="off"></output><input aria-label="Model request" data-request type="range" min="1" max="${me.length}" value="1"></label>
    <label>Sliding Window size <output data-request-window-label aria-live="off"></output><input aria-label="Sliding Window size" data-request-window type="range" min="1" max="8" value="4"></label>
  </div>
  <p class="request-goal" data-request-goal></p>
  <div class="request-viewport">
    <div class="request-camera">
      <div class="request-collection">
        <div class="request-source"><span class="request-source-title">Incoming blocks</span><div class="request-emitter" aria-hidden="true">${qe}</div><span data-request-incoming></span></div>
        <section class="request-archive" aria-label="Accumulated memory pool">
          <header><h4>Memory pool</h4><span data-request-stored></span></header>
          <ol>${fe.map((e) => `<li data-archive-record="${e.id}" data-kind="${Ee[e.modality]}" data-stored="false" title="${e.id + 1} · ${e.modality} · ${e.title}">${qe}<span>${e.id + 1}</span></li>`).join("")}</ol>
        </section>
        <div class="request-transfers" aria-hidden="true">${fe.map((e) => `<span class="request-transfer" data-transfer="${e.id}" data-kind="${Ee[e.modality]}" hidden>${qe}<span>${e.id + 1}</span></span>`).join("")}</div>
      </div>
      <div class="request-routing"><span data-request-phase></span><span data-request-context></span></div>
      <div class="request-lanes">${na.map((e, t) => `<section class="request-lane" data-method="${t}" aria-labelledby="request-method-${t}">
        <header><h4 id="request-method-${t}">${e.name}</h4><span data-request-coverage></span></header>
        <p class="request-policy">${e.policy}</p>
        <ol class="request-memory-pool" aria-label="${e.name} memory blocks in original order">${fe.map((a) => `<li data-record="${a.id}" data-block-number="${a.id + 1}" data-kind="${Ee[a.modality]}" data-status="pending"><div class="request-memory-block"><span class="request-block-head">${qe}<span>${a.id + 1}</span></span><strong>${a.title}</strong></div></li>`).join("")}</ol>
        <details><summary>Score coverage</summary><dl data-request-channels></dl></details>
      </section>`).join("")}</div>
    </div>
  </div>
  <div class="request-legend" aria-label="Memory block types">${pt.map((e) => `<span data-kind="${Ee[e]}">${qe}${e}</span>`).join("")}<span class="request-empty-key">Empty slot · outside this request</span></div>
  <p class="request-status" data-request-status role="status" aria-live="polite" aria-atomic="true"></p>
  <details class="request-explanation"><summary>How NC selects memory</summary><p>Vision uses (relevance + novelty) / 2. Plans use (relevance + critical event + relevance × novelty) / 3. Actions use (state transition + critical event) / 2. Experience uses relevance. NC ranks within each modality and retains the smallest subset meeting ${It * 100}% of eligible score mass, then renders the original blocks in chronological order. Blocks remain in the memory pool and are eligible for selection in later requests.</p></details>
  <p class="motion-note">Illustrative normalized scores. Each pass shows ${me.length} model requests. Plays ${xe} times, then holds the final comparison.</p>
</div>`, vt = (e) => Math.max(0, Math.min(1, e));
function ia(e, t) {
  const a = e.querySelector(".request-demo"), n = a.querySelector("[data-request]"), o = a.querySelector("[data-request-window]"), i = a.querySelector("[data-request-play]"), c = a.querySelector("[data-request-replay]"), p = [...a.querySelectorAll(".request-lane")], k = [...a.querySelectorAll("[data-archive-record]")], v = [...a.querySelectorAll("[data-transfer]")], d = a.querySelector(".request-collection"), h = a.querySelector(".request-viewport"), g = a.querySelector(".request-emitter"), S = a.querySelector(".request-camera"), b = a.querySelector("[data-request-status]"), $ = a.querySelector("[data-request-phase]"), q = a.querySelector("[data-request-pass]");
  let l = 0, y = 1, s = 0, r = !t.reduced, u = !1, m = "", w = "", M = t.paused, C = t.reduced;
  function E() {
    var te;
    const B = me[l].end, F = ((te = me[l - 1]) == null ? void 0 : te.end) ?? 0, W = s >= sa, H = Math.min(B - F, Math.max(0, 1 + Math.floor((s - gt) / bt))), T = F + H, N = W ? "all" : "pool", U = r && !M, _ = `${N}-${U}-${y}-${u}-${C}-${r}`;
    _ !== w && (w = _, S.dataset.focus = U ? N : "all", a.dataset.playing = String(U), i.disabled = C || u, c.disabled = C, i.textContent = r ? "Pause" : "Play", q.textContent = C ? "Reduced motion" : u ? `Complete · ${xe} passes` : `Pass ${y} / ${xe}`);
    const P = `${l}-${T}-${W}-${o.value}-${u}`;
    if (P !== m) {
      m = P, n.value = String(l + 1), a.querySelector("[data-request-number]").textContent = `${l + 1} / ${me.length}`, a.querySelector("[data-request-window-label]").textContent = `${o.value} blocks`, a.querySelector("[data-request-goal]").textContent = me[l].label, a.querySelector("[data-request-incoming]").textContent = `+${B - F} this round`, a.querySelector("[data-request-stored]").textContent = `${T} stored`, $.textContent = W ? `Context for request ${l + 1}` : `Collecting for request ${l + 1}`;
      const Z = a.querySelector("[data-request-context]");
      Z.textContent = !W && l > 0 ? `Pools show request ${l} until collection ends` : "Stable prefix + current observation in every request", k.forEach((x, j) => {
        x.dataset.stored = String(j < T), x.setAttribute("aria-label", `${j + 1}. ${fe[j].modality}. ${fe[j].title}. ${j < T ? "Stored in memory pool" : "Awaiting arrival"}`);
      });
      const J = fe.slice(0, W ? B : F), f = [new Set(J.map((x) => x.id)), new Set(J.slice(-o.valueAsNumber).map((x) => x.id)), oa(J)];
      p.forEach((x, j) => {
        const X = f[j];
        x.querySelector("[data-request-coverage]").textContent = `${X.size} / ${J.length} blocks`, x.querySelectorAll("[data-record]").forEach((V, ae) => {
          const re = ae >= J.length ? "pending" : X.has(ae) ? "included" : "omitted";
          V.dataset.status = re;
          const ie = fe[ae], Y = `${ae + 1}. ${ie.modality}. ${ie.title}. Score ${ie.value.toFixed(2)}. ${re === "included" ? "Included in context" : re === "omitted" ? "Outside the current context" : "Awaiting selection"}`;
          V.setAttribute("aria-label", Y), V.title = Y;
        }), x.querySelector("[data-request-channels]").innerHTML = pt.map((V) => {
          const ae = J.filter((Y) => Y.modality === V), re = ae.reduce((Y, de) => Y + de.value, 0), ie = ae.filter((Y) => X.has(Y.id)).reduce((Y, de) => Y + de.value, 0);
          return `<div><dt>${V}</dt><dd>${re ? `${Math.round(100 * ie / re)}%` : "—"}</dd></div>`;
        }).join("");
      }), W && (b.textContent = `Request ${l + 1}. Full keeps ${f[0].size} blocks. Sliding Window keeps ${f[1].size}. NC selects ${f[2].size}.${u ? ` ${xe} passes complete.` : ""}`);
    }
    if (C || T === B) {
      v.forEach((Z) => {
        Z.hidden || (Z.hidden = !0);
      });
      return;
    }
    const A = d.getBoundingClientRect(), L = A.width / d.offsetWidth || 1, R = g.getBoundingClientRect(), D = R.left + R.width / 2, K = R.top + R.height / 2;
    v.forEach((Z, J) => {
      const f = (s - (J - F) * bt) / gt;
      if (Z.hidden = J < F || J >= B || f < 0 || f >= 1, Z.hidden) return;
      const x = k[J].getBoundingClientRect(), j = 1 - Math.pow(1 - vt(f), 3), X = (D - A.left + (x.left + x.width / 2 - D) * j) / L, V = (K - A.top + (x.top + x.height / 2 - K) * j) / L - Math.sin(f * Math.PI) * 22;
      Z.style.transform = `translate(${X}px, ${V}px) translate(-50%, -50%) scale(${1 - f * 0.25})`, Z.style.opacity = String(vt(f * 8));
    });
  }
  function O() {
    l = 0, y = 1, s = 0, u = !1, r = !0, E(), t.refresh();
  }
  n.addEventListener("input", () => {
    l = n.valueAsNumber - 1, s = Se, r = !1, u = !1, E();
  }), o.addEventListener("input", E), c.addEventListener("click", O), i.addEventListener("click", () => {
    r = !r, E(), t.refresh();
  }), C && (s = Se), E(), t.watch(h, (B, F) => {
    (!r || !F) && t.paused === M && t.reduced === C || (t.reduced && !C && (r = !1, s = Se), M = t.paused, C = t.reduced, r && F && (s += F, s >= Se && (l < me.length - 1 ? (l++, s = 0) : y < xe ? (y++, l = 0, s = 0) : (s = Se, r = !1, u = !0))), E());
  });
}
const Ft = `
  <div class="replay-video-retry" data-video-retry hidden>
    <p class="replay-note" role="status">A recording could not load.</p>
    <button class="button" type="button">Reload video</button>
  </div>`;
function jt(e, t, a) {
  const n = e.querySelector("[data-video-retry]");
  function o() {
    n.hidden = !t.some((i) => i.error);
  }
  t.forEach((i) => {
    i.addEventListener("error", () => {
      a(), o();
    }), i.addEventListener("loadedmetadata", o);
  }), n.querySelector("button").addEventListener("click", () => {
    a();
    const i = String(Date.now());
    for (const c of t.filter((p) => p.error)) {
      const p = new URL(c.src);
      p.searchParams.set("reload", i), c.preload = "metadata", c.src = p.href;
    }
    o();
  }), o();
}
const st = 208, nt = 122, la = 65, ca = 48, he = 8, da = Array.from(
  { length: Math.ceil(nt / he) },
  (e, t) => Array.from({ length: st / he }, (a, n) => {
    const o = n * he, i = t * he, c = (t * 37 + n * 17) % 43 / 42;
    return {
      x: o,
      y: i,
      height: Math.min(he, nt - i),
      delay: (1 - o / st) * 0.26 + c * 0.18,
      driftX: 12 + c * 51,
      driftY: -14 - (t * 19 + n * 29) % 34,
      spark: (t * 3 + n * 7) % 13 === 0
    };
  })
).flat();
function je(e, t, a) {
  const n = e.getContext("2d");
  n.clearRect(0, 0, e.width, e.height), n.fillStyle = "#7fe9d6";
  const o = (t instanceof HTMLImageElement ? t.naturalWidth : t.width) / st, i = (t instanceof HTMLImageElement ? t.naturalHeight : t.height) / nt;
  for (const c of da) {
    const p = Math.max(0, (a - c.delay) / (1 - c.delay)), k = p * (0.55 + p * 0.45), v = Math.round(la + c.x + c.driftX * k), d = Math.round(ca + c.y + c.driftY * k), h = 1 - 0.7 * p;
    n.globalAlpha = 1 - p, n.drawImage(t, c.x * o, c.y * i, he * o, c.height * i, v, d, Math.ceil(he * h), Math.ceil(c.height * h)), c.spark && p > 0.06 && (n.globalAlpha = (1 - p) * 0.55, n.fillRect(v, d, Math.ceil(4 * h), Math.ceil(4 * h)));
  }
  n.globalAlpha = 1;
}
const $t = { pending: "Not yet observed", kept: "Included in model input", dropped: "Not included in model input", current: "Latest action, included in model input" };
function ua(e, t, a, n) {
  return `<section class="memory-flow-method" aria-labelledby="replay-memory-${a}">
    <header><h4 id="replay-memory-${a}">${t}</h4><span class="memory-flow-budget"></span><span class="memory-flow-count"></span></header>
    <div class="memory-flow-board" data-phase="timeline">
      <ol class="memory-flow-grid" aria-label="Sampled visual observations in action order">${e.steps.map((o) => `<li class="memory-flow-record" data-state="pending">
        <div class="memory-flow-slot"><img src="${n(o)}" width="208" height="122" alt=""><canvas width="338" height="218" aria-hidden="true" hidden></canvas></div>
        <span class="replay-memory-label">Step ${o}</span></li>`).join("")}</ol>
      <div class="memory-flow-stack" aria-hidden="true" hidden><div class="memory-flow-deck"></div></div>
    </div></section>`;
}
function pa(e, t) {
  const a = e.querySelector(".memory-flow-board"), n = e.querySelector(".memory-flow-stack"), o = e.querySelector(".memory-flow-deck"), i = e.querySelector(".memory-flow-count"), c = e.querySelector(".memory-flow-budget"), p = [...e.querySelectorAll(".memory-flow-record")].map((g) => ({ element: g, image: g.querySelector("img"), canvas: g.querySelector("canvas"), state: "pending" }));
  let k = -1, v = !1, d = 0;
  function h() {
    cancelAnimationFrame(d), p.forEach(({ element: g, canvas: S }) => {
      S.hidden = !0, g.classList.remove("is-dissolving");
    });
  }
  return (g, S, b, $, q, l) => {
    if (k === g && v === $ && !l) return;
    h();
    const y = a.getBoundingClientRect();
    q && (q = y.bottom > 0 && y.top < innerHeight);
    const s = t.requests[g - 1], r = [], u = [];
    if (p.forEach((m, w) => {
      const M = t.steps[w], C = (s == null ? void 0 : s.states[w]) ?? "pending", E = C === "kept" && M === S && !$ ? "current" : C;
      E === "dropped" && (m.state === "kept" || m.state === "current") && m.image.naturalWidth && r.push(m), (E === "kept" || E === "current") && u.push(m), m.state = E, m.element.dataset.state = E, m.element.setAttribute("aria-label", `Action ${M} · ${$t[E]}`), m.element.title = $t[E];
    }), c.textContent = b === void 0 ? "—" : `${b.toLocaleString("en-US")} input tokens`, i.textContent = s ? `${s.images} / ${s.candidates} images sent · ${u.length} / ${p.length} sample cards included` : "Waiting for first request", n.hidden = !$ || !u.length, $ && u.length && !v) {
      const m = o.getBoundingClientRect();
      o.replaceChildren(...u.map(({ image: w }, M) => {
        const C = document.createElement("img");
        C.className = "memory-flow-layer", C.src = w.src, C.alt = "";
        const E = M - (u.length - 1) / 2;
        if (C.style.setProperty("--pile-layer", String(u.length - M)), C.style.setProperty("--pile-rest", `translate(${E * 7}px, ${E * 3}px) rotate(${E * 2}deg)`), q && m.width) {
          const O = w.getBoundingClientRect();
          C.style.setProperty("--pile-start", `translate(${O.left - m.left}px, ${O.top - m.top}px) scale(${O.width / m.width})`), C.style.setProperty("--pile-delay", `${M * 35}ms`), C.classList.add("memory-flow-layer-in");
        }
        return C;
      }));
    } else $ || o.replaceChildren();
    if (a.dataset.phase = n.hidden ? "timeline" : "stack", q && !$ && g > k && r.length) {
      const m = performance.now();
      for (const { element: M, canvas: C, image: E } of r)
        M.classList.add("is-dissolving"), je(C, E, 0), C.hidden = !1;
      const w = (M) => {
        const C = (M - m) / 520;
        if (C >= 1) {
          h();
          return;
        }
        for (const { canvas: E, image: O } of r) je(E, O, C);
        d = requestAnimationFrame(w);
      };
      d = requestAnimationFrame(w);
    }
    k = g, v = $;
  };
}
const ma = {
  input: "Input tokens",
  cached: "Cached tokens",
  latency: "Request latency"
}, ha = new Intl.NumberFormat("en", { notation: "compact", maximumFractionDigits: 1 }), fa = new Intl.NumberFormat("en"), Bt = { time: 0, requests: 0, input: 0, cached: 0, latency: 0 };
function wt(e, t = !1) {
  const a = t ? Math.floor(e * 10 + 1e-3) / 10 : Math.floor(e);
  return `${Math.floor(a / 60)}:${(a % 60).toFixed(t ? 1 : 0).padStart(t ? 4 : 2, "0")}`;
}
function ya(e, t) {
  let a = Bt;
  return e.map((n, o) => a = {
    time: t[o],
    requests: o + 1,
    input: a.input + (n.input ?? 0),
    cached: a.cached + (n.cached ?? 0),
    latency: a.latency + (n.latency ?? 0)
  });
}
const Ot = `
  <section class="replay-log-chart" aria-label="Synchronized request log">
    <div class="replay-log-head">
      <h4>Request log over time</h4>
      <div class="controls" role="group" aria-label="Chart metric">
        ${Object.entries(ma).map(([e, t]) => `<button type="button" data-log-metric="${e}">${t}</button>`).join("")}
      </div>
    </div>
    <div class="replay-log-plot">
      <div class="replay-log-legend"></div>
      <canvas height="232" role="img" aria-label="Cumulative request metrics up to the current video time"></canvas>
    </div>
  </section>`;
function Ht(e, t, a = "input") {
  const n = e.querySelector("canvas"), o = n.getContext("2d"), i = [...e.querySelectorAll("[data-log-metric]")], c = e.querySelector(".replay-log-plot"), p = e.querySelector(".replay-log-legend"), k = matchMedia("(prefers-reduced-motion: reduce)");
  p.innerHTML = t.map((s) => `<div style="--run-color:${s.color}"><span>${s.name}</span><strong></strong><small></small></div>`).join("");
  const v = [...p.querySelectorAll("div")].map((s) => ({
    element: s,
    value: s.querySelector("strong"),
    caption: s.querySelector("small")
  }));
  let d = a, h = a, g = 0, S, b = t.map(() => 0), $ = t.map(() => !0);
  const q = Math.max(...t.map((s) => s.duration));
  function l() {
    const s = t.map((A, L) => ga(A.points, b[L]));
    if (v.forEach(({ element: A, value: L, caption: R }, D) => {
      A.hidden = !$[D];
      const K = s[D];
      A.dataset.requests = String(K.requests), A.dataset.time = b[D].toFixed(2), L.textContent = d === "latency" ? `${K.latency.toFixed(2)} s` : `${fa.format(K[d])} tokens`, R.textContent = `${K.requests} requests · ${wt(b[D], !0)}`;
    }), !o || n.clientWidth === 0) return;
    const r = n.clientWidth, u = n.clientHeight, m = window.devicePixelRatio || 1, w = [Math.round(r * m), Math.round(u * m)];
    (n.width !== w[0] || n.height !== w[1]) && (n.width = w[0], n.height = w[1]), o.setTransform(m, 0, 0, m, 0, 0), o.clearRect(0, 0, r, u);
    const M = getComputedStyle(e), C = M.getPropertyValue("--muted").trim() || "#a5a6ba", E = M.getPropertyValue("--line-strong").trim() || "#4a4d62", O = 16, B = u - 45, F = 52, W = r - 15, H = Math.max(1, ...t.map((A) => {
      var L;
      return ((L = A.points.at(-1)) == null ? void 0 : L[d]) ?? 0;
    })), T = (A) => F + (W - F) * A / q, N = (A) => B - (B - O) * A / H;
    o.font = "11px ui-monospace, monospace", o.textBaseline = "middle", o.fillStyle = C, o.strokeStyle = E, o.lineWidth = 1, o.textAlign = "right";
    for (let A = 0; A <= 4; A++) {
      const L = H * A / 4, R = N(L);
      o.beginPath(), o.moveTo(F, R), o.lineTo(W, R), o.stroke(), o.fillText(ha.format(L), F - 8, R);
    }
    o.textAlign = "center";
    const U = r < 420 ? 2 : 4;
    for (let A = 0; A <= U; A++) {
      const L = q * A / U;
      o.fillText(wt(L), T(L), B + 14);
    }
    o.fillText("Video time", (F + W) / 2, B + 32);
    function _(A) {
      o.beginPath(), o.moveTo(T(A), O), o.lineTo(T(A), B), o.stroke();
    }
    t.forEach((A, L) => {
      if (!$[L]) return;
      const R = Math.max(0, Math.min(b[L], A.duration));
      o.strokeStyle = A.color, o.fillStyle = A.color, o.globalAlpha = 0.33, o.lineWidth = 1, o.setLineDash([3, 4]);
      for (const D of A.cuts ?? []) D <= R && _(D);
      o.setLineDash([]), o.globalAlpha = 0.65, _(R), o.globalAlpha = 1, P(A, R), o.beginPath(), o.arc(T(R), N(s[L][d]), 4, 0, 2 * Math.PI), o.fill();
    });
    function P(A, L) {
      var D, K;
      let R = 0;
      o.lineWidth = 2, o.beginPath(), o.moveTo(F, N(((D = A.points[0]) == null ? void 0 : D.time) === 0 ? A.points[0][d] : 0)), ((K = A.points[0]) == null ? void 0 : K.time) === 0 && (R = A.points[0][d]);
      for (const te of A.points) {
        if (te.time > L + 1e-3) break;
        o.lineTo(T(Math.min(te.time, L)), N(R)), R = te[d], o.lineTo(T(Math.min(te.time, L)), N(R));
      }
      o.lineTo(T(L), N(R)), o.stroke();
    }
  }
  async function y(s, r = !0) {
    var m;
    const u = ++g;
    if (h = s, S == null || S.cancel(), S = void 0, i.forEach((w) => w.setAttribute("aria-pressed", String(w.dataset.logMetric === s))), s === d || !r || k.matches || typeof c.animate != "function" || ((m = document.querySelector("#motion-toggle")) == null ? void 0 : m.getAttribute("aria-pressed")) === "true") {
      d = s, l();
      return;
    }
    try {
      if (S = c.animate([
        { opacity: 1, transform: "translateY(0)" },
        { opacity: 0, transform: "translateY(-8px)" }
      ], { duration: 120, easing: "ease-in", fill: "forwards" }), await S.finished, u !== g) return;
      d = s, l(), S.cancel(), S = c.animate([
        { opacity: 0, transform: "translateY(10px)" },
        { opacity: 1, transform: "translateY(0)" }
      ], { duration: 220, easing: "cubic-bezier(.16,1,.3,1)" }), await S.finished;
    } catch {
      if (u !== g) return;
      d = s, l();
    }
    u === g && (S == null || S.cancel(), S = void 0);
  }
  return i.forEach((s) => s.addEventListener("click", () => {
    y(s.dataset.logMetric);
  })), k.addEventListener("change", () => {
    y(h, !1);
  }), typeof ResizeObserver < "u" && new ResizeObserver(l).observe(n), y(d, !1), (s, r = $) => {
    b = s, $ = r, l();
  };
}
function ga(e, t) {
  for (let a = e.length - 1; a >= 0; a--)
    if (e[a].time <= t + 1e-3) return e[a];
  return Bt;
}
const ue = ["Full History", "NC"], rt = new Intl.NumberFormat("en-US"), kt = (e) => `${e.toFixed(2)} s`, Ye = (e) => e === null ? "Not reported" : rt.format(e), Ge = (e, t) => e.requests.reduce((a, n) => a + (n[t] ?? 0), 0), it = {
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
}, Re = (e) => {
  const t = Math.floor(e * 10 + 1e-3);
  return `${Math.floor(t / 600)}:${(t % 600 / 10).toFixed(1).padStart(4, "0")}`;
}, ba = (e) => `${Math.floor(e / 60)}:${String(Math.floor(e % 60)).padStart(2, "0")}`;
async function va(e, t) {
  const { title: a, eyebrow: n, chapters: o } = it[t], i = t.startsWith("robocasa") ? "latency" : "input", c = `./assets/replays/${t}/`, [p, k, v] = await Promise.all([fetch(`${c}episode.json`), fetch(`${c}frame-map.json`), fetch(`${c}memory.json`)]);
  if (!p.ok || !k.ok || !v.ok) throw new Error("Could not load the local replay data.");
  const d = await p.json(), h = await k.json(), g = await v.json(), S = d.runs.map((f) => h[f.mode]), b = S.map(({ fps: f, endFrames: x }) => x[x.length - 1] / f), $ = Math.max(...b), q = d.runs.reduce((f, x) => f + x.requests.length, 0), l = d.runs.map((f) => f.requests.filter((x) => x.input !== null).length), y = d.runs.some((f, x) => l[x] < f.requests.length), s = S.some((f) => f.alignment === "estimated");
  e.innerHTML = `
    <div class="panel replay-panel">
      <header class="experiment-case-heading"><p class="eyebrow">${n}</p>
      <h3 id="${t}-title">${a}</h3><p data-instruction></p>${d.model ? `<p class="replay-note">Model · ${d.model}</p>` : ""}</header>
      <div class="experiment-layout">
      <div class="experiment-media">
      <div class="pixel-vessels replay-sim-pair">${d.runs.map((f, x) => `<figure class="pixel-vessel pixel-vessel-${x}">
        <figcaption><span class="pixel-key" aria-hidden="true"></span><strong>${ue[x]}</strong></figcaption>
        <video muted playsinline preload="metadata" aria-label="${ue[x]} simulation recording" poster="${c}${x === 0 ? "cover" : "nc-cover"}.webp" src="${c}${f.mode}.mp4"></video>
        <p class="pixel-state" data-video-state></p>
      </figure>`).join("")}</div>
      <div class="replay-scrub"><button class="button replay-play" id="${t}-stats-play" type="button" aria-label="播放" aria-pressed="false" disabled></button><label for="${t}-time"><output id="${t}-clock">0:00.0 / ${Re($)}</output></label><input id="${t}-time" type="range" min="0" max="${$}" step="0.05" value="0" aria-label="播放进度" disabled></div>
      <p class="replay-note" data-sync-error role="status" hidden></p>
      ${Ft}
      </div>
      <div class="experiment-log">
      ${Ot}
      <p class="replay-note">${s ? "Estimated video alignment. Unreported internal action frames are fitted to each recording’s length. " : ""}Requests are grouped at the end of their logged action. Setup requests appear at 0:00. Token counts and summed model request latency come from the request logs. The recordings omit model waiting time.</p>
      ${y ? `<p class="replay-note">Token usage reported: ${d.runs.map((f, x) => `${ue[x]} ${l[x]}/${f.requests.length}`).join(" · ")}. Latency includes all requests.</p>` : ""}
      </div>
      </div>
      <div class="replay-options">
      <button class="button" type="button" data-information-open aria-haspopup="dialog" aria-controls="${t}-information">More information</button>
      <dialog class="replay-information-dialog" id="${t}-information" aria-labelledby="${t}-information-title">
      <header class="replay-information-header"><h3 id="${t}-information-title">More information</h3><button class="button replay-information-close" type="button" data-information-close aria-label="关闭" autofocus><span aria-hidden="true">×</span></button></header>
      <div class="replay-information-content">
      <div>
      <section class="memory-flow replay-memory" aria-labelledby="${t}-memory-title">
        <header class="memory-flow-header"><h3 id="${t}-memory-title">Memory over time</h3><span class="replay-tag">Synced to playback</span></header>
        <p class="replay-note">Up to 12 sampled image groups per run, labeled by the action where they first appear in the request log. A card stays visible when the current request includes an image from that group. Omitted cards dissolve, and the final request’s retained groups form a stack. Thumbnails use corresponding video stills.</p>
        <ul class="replay-memory-key"><li>◇ Not yet observed</li><li>▣ Included</li><li>▧ Not included</li></ul>
        <div class="memory-flow-methods">${d.runs.map((f, x) => ua(g[f.mode], ue[x], `${t}-${x}`, (j) => `${c}${f.mode}-obs-${j}.jpg`)).join("")}</div>
        <p class="replay-note">The token badge shows the current request. The main chart shows cumulative usage.</p>
      </section>
      <div class="replay-head replay-history"><div><p class="eyebrow">Task History</p><h3>Jump to a recorded moment</h3></div><span class="replay-tag">Full History thumbnails · shared video clock</span></div>
      <div class="replay-frames">${o.map((f, x) => `<button type="button" data-chapter="${f}" aria-pressed="${x === 0}" disabled><img width="256" height="256" src="${c}frame-${f}.jpg" alt="" loading="lazy"><span>${f === 0 ? "Initial scene" : x === o.length - 1 ? "Final scene" : `Checkpoint ${String(x).padStart(2, "0")}`} <b>${ba(f)}</b></span></button>`).join("")}</div>
      </div>
      <section aria-labelledby="${t}-request-log"><h3 id="${t}-request-log">Request data (${q} rows)</h3><div class="cost-scroll" role="region" aria-label="Request data" tabindex="0">
      <table class="cost-table"><thead><tr>${["Run", "Request", "Latest action", s ? "Estimated video time" : "Video time", "Input tokens", "Cached input", "Output tokens", "Latency"].map((f) => `<th scope="col">${f}</th>`).join("")}</tr></thead><tbody>${d.runs.map((f, x) => f.requests.map((j, X) => `<tr><th scope="row">${ue[x]}</th><td>${X + 1}</td><td>${j.step ?? "—"}</td><td>${j.step === null ? "Setup" : `${(S[x].endFrames[j.step] / S[x].fps).toFixed(2)} s`}</td><td>${Ye(j.input)}</td><td>${Ye(j.cached)}</td><td>${Ye(j.output)}</td><td>${kt(j.latency)}</td></tr>`).join("")).join("")}</tbody></table></div></section>
      <section aria-labelledby="${t}-totals-title"><h3 id="${t}-totals-title">Episode totals</h3>
      <div class="cost-scroll" role="region" aria-label="Episode totals" tabindex="0"><table class="cost-table"><thead><tr><th scope="col">Metric</th>${ue.map((f) => `<th scope="col">${f}</th>`).join("")}</tr></thead><tbody>${[
    ["Task outcome", ...d.runs.map((f) => f.success ? "Success" : "Failure")],
    ["Robot actions", ...d.runs.map((f) => f.steps)],
    ["Model requests", ...d.runs.map((f) => f.requests.length)],
    ["Total input tokens (incl. cached)", ...d.runs.map((f) => rt.format(Ge(f, "input")))],
    ["Total cached input tokens", ...d.runs.map((f) => rt.format(Ge(f, "cached")))],
    ["Summed model request latency", ...d.runs.map((f) => kt(Ge(f, "latency")))],
    ...d.runs.every((f) => f.elapsed !== void 0) ? [["Total run elapsed", ...d.runs.map((f) => `${f.elapsed.toFixed(1)} s`)]] : [],
    ["Task wall-clock duration", ...d.runs.map((f) => `${f.duration.toFixed(2)} s`)]
  ].map(([f, x, j]) => `<tr><th scope="row">${f}</th><td>${x}</td><td>${j}</td></tr>`).join("")}</tbody></table></div>
      <p class="replay-note">Both runs start with the same task and seed. Totals reflect each run’s request count and usage per request.</p>
      </section>
      </div>
      </dialog>
      </div>
    </div>`, e.querySelector("[data-instruction]").textContent = d.task;
  const r = [...e.querySelectorAll("video")], u = r[b.indexOf($)], m = [...e.querySelectorAll("[data-chapter]")], w = e.querySelector(`#${t}-time`), M = e.querySelector(`#${t}-clock`), C = e.querySelector(`#${t}-stats-play`), E = e.querySelector(".replay-information-dialog"), O = e.querySelector("[data-information-open]"), B = e.querySelector("[data-sync-error]"), F = [...e.querySelectorAll("[data-video-state]")], W = [...e.querySelectorAll(".replay-memory .memory-flow-method")].map((f, x) => pa(f, g[d.runs[x].mode])), H = window.matchMedia("(prefers-reduced-motion: reduce)"), T = document.querySelector("#motion-toggle"), N = S.map((f) => f.endFrames.map((x) => x / f.fps)), U = d.runs.map((f, x) => f.requests.map((j) => j.step === null ? 0 : N[x][j.step])), _ = Ht(e.querySelector(".replay-log-chart"), d.runs.map((f, x) => ({
    name: ue[x],
    color: x === 0 ? "#646158" : "#346b59",
    duration: b[x],
    points: ya(f.requests, U[x])
  })), i);
  let P = 0, A = !1, L = 0;
  function R(f = !1, x = !1) {
    w.value = String(P), M.value = `${Re(P)} / ${Re($)}`, C.setAttribute("aria-pressed", String(A)), C.setAttribute("aria-label", A ? "暂停" : P >= $ ? "重新播放" : "播放");
    const j = o.filter((X) => X <= P + 1e-3).length - 1;
    m.forEach((X, V) => X.setAttribute("aria-pressed", String(V === j))), _(b.map((X) => Math.min(P, X))), d.runs.forEach((X, V) => {
      const ae = U[V].filter((de) => de <= P + 1e-3).length, re = N[V].filter((de) => de <= P + 1e-3).length - 1, ie = P >= b[V], Y = X.requests[ae - 1];
      W[V](ae, (Y == null ? void 0 : Y.step) ?? null, (Y == null ? void 0 : Y.input) ?? void 0, ie, f && !H.matches && (T == null ? void 0 : T.getAttribute("aria-pressed")) !== "true", x || !f), F[V].textContent = ie ? `Final frame · ${Re(b[V])}` : `${re} / ${X.steps} actions completed`;
    });
  }
  function D() {
    L++, A = !1, r.forEach((f) => f.pause());
  }
  function K(f) {
    D(), P = Math.max(0, Math.min(f, $)), r.forEach((x, j) => {
      x.currentTime = Math.min(P, b[j]);
    }), R(!1, !0);
  }
  function te(f) {
    B.hidden = !1, B.textContent = f;
  }
  function Z(f) {
    C.disabled = w.disabled = !f, m.forEach((x) => {
      x.disabled = !f;
    });
  }
  C.addEventListener("click", async () => {
    if (A) {
      P = u.currentTime, K(P);
      return;
    }
    P >= $ ? K(0) : K(P), B.hidden = !0;
    const f = L;
    A = !0, R();
    try {
      await Promise.all(r.map((x, j) => P < b[j] ? x.play() : Promise.resolve()));
    } catch {
      f === L && (D(), R(), te("Playback could not start. Try playing again."));
    }
  }), u.addEventListener("timeupdate", () => {
    A && (P = u.currentTime, r.forEach((f, x) => {
      f !== u && (P >= b[x] ? (f.paused || f.pause(), f.currentTime !== b[x] && (f.currentTime = b[x])) : !f.seeking && Math.abs(f.currentTime - P) > 0.15 && (f.currentTime = P));
    }), R(!0));
  }), u.addEventListener("ended", () => {
    A && (D(), P = $, R(!0, !0));
  });
  function J() {
    if (!r.some((f) => f.readyState < 1)) {
      if (r.some((f, x) => Math.abs(f.duration - b[x]) >= 0.05)) {
        te("The recording lengths do not match the local action frame map.");
        return;
      }
      B.hidden = !0, Z(!0), P > 0 && K(P);
    }
  }
  return r.forEach((f) => f.addEventListener("loadedmetadata", J)), jt(e, r, () => {
    D(), Z(!1), B.hidden = !0, R();
  }), w.addEventListener("input", () => K(w.valueAsNumber)), m.forEach((f) => f.addEventListener("click", () => K(Number(f.dataset.chapter)))), O.addEventListener("click", () => {
    E.open || (E.showModal(), R(!1, !0));
  }), E.querySelector("[data-information-close]").addEventListener("click", () => E.close()), E.addEventListener("click", (f) => {
    if (f.target !== E) return;
    const x = E.getBoundingClientRect();
    (f.clientX < x.left || f.clientX > x.right || f.clientY < x.top || f.clientY > x.bottom) && E.close();
  }), H.addEventListener("change", () => R()), T == null || T.addEventListener("click", () => {
    T.getAttribute("aria-pressed") === "true" && A && K(u.currentTime);
  }), document.addEventListener("visibilitychange", () => {
    document.hidden && A && K(u.currentTime);
  }), R(), J(), {
    stop: () => {
      A && K(u.currentTime), E.close();
    }
  };
}
const Be = {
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
}, zt = [
  { name: "NC", file: "nc", color: "#346b59" },
  { name: "Full History", file: "full", color: "#646158" }
], lt = [
  { name: "Grasp", image: "grasp.jpg", times: [0, 0] },
  { name: "Handoff", image: "nc.jpg", times: [14, 17] },
  { name: "Place in tray", image: "place.jpg", times: [32, 35] }
];
function $a(e) {
  const t = Be[e], a = `./assets/replays/${e}/`, n = zt.slice(0, t.durations.length), o = e === "real-robot";
  return `
  <div class="panel robot-replay-panel">
    <header class="experiment-case-heading">
      <p class="eyebrow">Real-robot replay · Task 7 · ${t.stage}</p>
      <h3 id="${e}-title">${t.title}</h3>
      <p>${t.description}</p>
    </header>
    <div class="experiment-layout">
    <div class="real-replay">
      <div class="real-replay-videos">
        ${n.map((i, c) => `<figure data-run-panel="${c}" ${c ? `id="${e}-full"` : ""}>
          <figcaption><strong>${i.name}</strong><span>${t.durations[c]}</span></figcaption>
          <video controls muted playsinline preload="metadata" poster="${a}${i.file === "nc" ? "cover" : "full-cover"}.webp" aria-label="${i.name} · ${t.label}${o ? " excerpt" : " continuous recording"}" src="${a}${i.file}.mp4"></video>
        </figure>`).join("")}
      </div>
      <div class="replay-scrub"><button class="button replay-play" type="button" data-play-both aria-label="播放" aria-pressed="false"></button></div>
      <p class="replay-note" data-playback-error role="status" hidden>播放失败，请重试。</p>
      ${Ft}
      ${o ? `<div class="replay-frames real-replay-cues" role="group" aria-label="Jump to an action">
        ${lt.map((i, c) => `<button type="button" aria-pressed="${c === 0}"><img src="${a}${i.image}" width="320" height="180" loading="lazy" alt=""><span>${i.name}</span></button>`).join("")}
      </div>` : ""}
      <p class="real-replay-note">${o ? "Edited excerpts at original speed. Cuts skip intervening portions of each recording." : "Continuous chapter at original speed."}</p>
    </div>
    <div class="experiment-log">
      <div data-robot-log><p role="status">Loading request log…</p></div>
      <p class="replay-note">${o ? "Log times are approximately aligned to the original recording. Dashed lines mark cuts. The totals include recorded requests before and between the excerpts." : "Log times are approximately aligned to the recording. Cumulative totals include requests before this chapter. Each comparison starts at the same subtask in its own run."}</p>
      <p class="replay-note" data-usage-note hidden></p>
    </div>
    </div>
  </div>`;
}
function wa(e, t = "real-robot") {
  e.innerHTML = $a(t);
  const a = `./assets/replays/${t}/`, n = zt.slice(0, Be[t].durations.length), o = e.querySelector(".real-replay"), i = [...o.querySelectorAll("video")], c = o.querySelector("[data-play-both]"), p = o.querySelector("[data-playback-error]"), k = [...o.querySelectorAll(".real-replay-cues button")];
  let v = 0, d = 0, h;
  function g() {
    h == null || h(i.map((y) => y.currentTime));
  }
  function S(y) {
    d = y, k.forEach((s, r) => s.setAttribute("aria-pressed", String(r === y)));
  }
  function b(y) {
    const s = i[y];
    s.preload = "metadata", s.currentTime = t === "real-robot" ? lt[d].times[y] : 0, g();
  }
  function $() {
    v++, i.forEach((y) => y.pause()), q();
  }
  k.forEach((y, s) => y.addEventListener("click", () => {
    $(), S(s), i.forEach((r, u) => b(u));
  }));
  function q() {
    const y = i.some((s) => !s.paused && !s.ended);
    c.setAttribute("aria-pressed", String(y)), c.setAttribute("aria-label", y ? "暂停" : i.every((s) => s.ended) ? "重新播放" : "播放");
  }
  c.addEventListener("click", async () => {
    if (c.getAttribute("aria-pressed") === "true") {
      $();
      return;
    }
    i.every((s) => s.ended) && i.forEach((s, r) => b(r)), p.hidden = !0, c.setAttribute("aria-pressed", "true"), c.setAttribute("aria-label", "暂停");
    const y = ++v;
    try {
      await Promise.all(i.filter((s) => !s.ended).map((s) => s.play()));
    } catch {
      y === v && ($(), p.hidden = !1);
    }
    y === v && q();
  }), i.forEach((y, s) => {
    for (const r of ["play", "pause", "ended"]) y.addEventListener(r, q);
    for (const r of ["loadedmetadata", "seeking", "seeked", "ended"]) y.addEventListener(r, g);
    y.addEventListener("timeupdate", () => {
      if (g(), t !== "real-robot" || s !== 0 || y.seeking) return;
      const r = lt.reduce((u, m, w) => m.times[s] <= y.currentTime ? w : u, 0);
      r !== d && S(r);
    });
  }), jt(e, i, $);
  const l = e.querySelector("[data-robot-log]");
  return fetch(`${a}request-log.json`).then(async (y) => {
    if (!y.ok) throw new Error("Could not load robot request log");
    const s = await y.json();
    l.innerHTML = Ot, h = Ht(l.querySelector(".replay-log-chart"), n.map((m) => ({
      name: m.name,
      color: m.color,
      ...s.runs[m.file]
    })));
    const r = n.filter((m) => s.runs[m.file].missingUsageRequests), u = e.querySelector("[data-usage-note]");
    u.hidden = r.length === 0, u.textContent = r.map((m) => `${m.name} has ${s.runs[m.file].missingUsageRequests} earlier requests with unreported token usage.`).join(" ") + " Token totals sum reported usage. Latency includes every request.", g();
  }).catch(() => {
    l.innerHTML = '<p role="status">The request log could not load. Refresh the page to retry.</p>';
  }), document.addEventListener("visibilitychange", () => {
    document.hidden && $();
  }), $;
}
const ne = [
  ...Object.keys(it).map((e) => ({
    id: e,
    kind: "Simulation",
    label: it[e].label,
    coverSize: [256, 256]
  })),
  ...Object.keys(Be).map((e) => ({
    id: e,
    kind: "Real robot",
    label: Be[e].label,
    coverSize: [640, 360]
  }))
];
function Ue(e) {
  var t;
  return ((t = ne.map(({ id: a }, n) => ({ id: a, index: n })).sort((a, n) => n.id.length - a.id.length).find(({ id: a }) => e === a || e.startsWith(`${a}-`))) == null ? void 0 : t.index) ?? -1;
}
const ka = `
  <section class="shell section" id="experiments" aria-labelledby="experiments-title">
    <header class="section-head">
      <p class="eyebrow">Experiments</p>
      <h2 id="experiments-title">Watch the runs</h2>
      <p class="section-intro">Compare the recordings and follow the model’s request log as each task unfolds.</p>
    </header>
    <div class="experiment-workspace">
      <aside class="experiment-playlist" aria-label="Recording playlist">
        <div class="experiment-playlist-tools">
          <output data-playlist-position aria-live="polite">1 / ${ne.length}</output>
          <div class="experiment-scroll-controls" role="group" aria-label="Scroll recordings">
            <button type="button" data-playlist-scroll="-1" aria-label="Scroll to earlier recordings" aria-controls="experiment-tabs"><span aria-hidden="true">↑</span></button>
            <button type="button" data-playlist-scroll="1" aria-label="Scroll to later recordings" aria-controls="experiment-tabs"><span aria-hidden="true">↓</span></button>
          </div>
        </div>
        <div class="experiment-tabs" id="experiment-tabs" role="tablist" aria-label="Experiment recordings">
          ${ne.map(({ id: e, kind: t, label: a, coverSize: [n, o] }, i) => `
            <button class="experiment-tab" id="${e}-tab" type="button" role="tab" aria-controls="${e}" aria-selected="${i === 0}" tabindex="${i === 0 ? 0 : -1}">
              <img src="./assets/replays/${e}/cover.webp" alt="" width="${n}" height="${o}" loading="lazy" decoding="async">
              <span class="experiment-tab-copy"><small>${t}</small><strong>${a}</strong></span>
              <span class="experiment-tab-icon" aria-hidden="true"></span>
            </button>`).join("")}
        </div>
      </aside>
      <div class="experiment-stage">
        ${ne.map(({ id: e, label: t, kind: a }, n) => `<div class="experiment-panel${a === "Simulation" ? " recorded-replay" : ""}" id="${e}" role="tabpanel" aria-labelledby="${e}-tab"${n ? " hidden" : ""} tabindex="0">
          <p data-replay-loading role="status">Loading ${t} recording…</p>
        </div>`).join("")}
      </div>
    </div>
  </section>`;
function Sa(e, t) {
  const a = e.querySelector(".experiment-tabs"), n = ne.map(({ id: s }) => e.querySelector(`#${s}-tab`)), o = ne.map(({ id: s }) => e.querySelector(`#${s}`)), i = o.map(() => {
  }), c = o.map(() => !1), p = e.querySelector("[data-playlist-position]"), k = [...e.querySelectorAll("[data-playlist-scroll]")], v = matchMedia("(min-width: 820px)"), d = matchMedia("(prefers-reduced-motion: reduce)");
  let h = 0;
  function g() {
    const s = v.matches ? a.scrollTop : a.scrollLeft, r = v.matches ? a.scrollHeight - a.clientHeight : a.scrollWidth - a.clientWidth;
    k[0].disabled = s <= 1, k[1].disabled = s >= r - 1;
  }
  function S() {
    const s = a.getBoundingClientRect(), r = n[h].getBoundingClientRect(), u = v.matches ? r.top - s.top : r.left - s.left, m = v.matches ? r.bottom - s.bottom : r.right - s.right;
    if (u >= 2 && m <= -2) return;
    if (v.matches) {
      const M = parseFloat(getComputedStyle(a).rowGap) || 0, C = r.height + M, E = Math.max(1, Math.floor((a.clientHeight - 6 + M) / C)), O = u < 3 ? h : h - E + 1;
      a.scrollTo({ top: Math.max(0, O * C), behavior: "instant" });
      return;
    }
    const w = u < 3 ? u - 3 : m + 3;
    a.scrollBy({
      left: w,
      behavior: "instant"
    });
  }
  function b() {
    const s = parseFloat(getComputedStyle(a).rowGap) || 0;
    a.style.setProperty("--playlist-height", `${n[0].getBoundingClientRect().height * 4 + s * 3 + 6}px`), a.setAttribute("aria-orientation", v.matches ? "vertical" : "horizontal"), g(), S();
  }
  v.addEventListener("change", b), new ResizeObserver(b).observe(n[0]), a.addEventListener("scroll", g, { passive: !0 }), k.forEach((s) => s.addEventListener("click", () => {
    const r = Number(s.dataset.playlistScroll), u = parseFloat(getComputedStyle(a).rowGap) || 0, m = n[0].getBoundingClientRect().height + u, w = Math.max(1, Math.floor((a.clientHeight - 6 + u) / m));
    a.scrollBy({
      top: v.matches ? r * m * w : 0,
      left: v.matches ? 0 : r * a.clientWidth,
      behavior: d.matches ? "instant" : "smooth"
    });
  }));
  function $(s) {
    if (c[s]) return;
    c[s] = !0;
    const r = ne[s], u = o[s];
    if (r.kind === "Real robot") {
      i[s] = wa(u, r.id);
      return;
    }
    va(u, r.id).then(({ stop: m }) => {
      i[s] = m, h !== s && m(), Ue(location.hash.slice(1)) === s && t();
    }).catch(() => {
      c[s] = !1, u.innerHTML = `<p role="status">The ${r.label} recording could not load.</p><button class="button" type="button">Retry loading</button>`, u.querySelector("button").addEventListener("click", () => $(s));
    });
  }
  function q(s) {
    var r;
    s !== h && ((r = i[h]) == null || r.call(i)), h = s, o.forEach((u, m) => {
      u.hidden = m !== s;
    }), n.forEach((u, m) => {
      u.setAttribute("aria-selected", String(m === s)), u.tabIndex = m === s ? 0 : -1;
    }), p.value = `${s + 1} / ${ne.length}`, $(s), requestAnimationFrame(S);
  }
  n.forEach((s, r) => {
    function u(m) {
      q(m), history.replaceState(null, "", `#${ne[m].id}`);
    }
    s.addEventListener("click", () => u(r)), s.addEventListener("keydown", (m) => {
      const w = m.key, M = v.matches ? "ArrowDown" : "ArrowRight", C = v.matches ? "ArrowUp" : "ArrowLeft";
      if (![M, C, "Home", "End"].includes(w)) return;
      m.preventDefault();
      const E = w === "Home" ? 0 : w === "End" ? n.length - 1 : (r + (w === M ? 1 : -1) + n.length) % n.length;
      u(E), n[E].focus({ preventScroll: !0 });
    });
  });
  function l(s) {
    const r = Ue(s);
    r >= 0 && q(r);
  }
  const y = Ue(location.hash.slice(1));
  return q(Math.max(0, y)), b(), l;
}
const qa = [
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
], Xe = ["Success rate (%)", "Input tokens (k)", "Wall-clock latency (s)"];
function xa([e, t, a], n) {
  const o = n === 0 ? Number(t) - Number(e) : Number(e) - Number(t);
  return `<td>${o <= 0 ? `<strong>${e}</strong>` : e}</td>
    <td class="simulation-skim">${o >= 0 ? `<strong>${t}</strong>` : t}${a ? `<small class="simulation-change${o < 0 ? " is-decrease" : ""}">${a}</small>` : ""}</td>`;
}
const Ma = `
  <section id="table-1" class="simulation-results" aria-labelledby="table-1-title">
    <h3 id="table-1-title">Table 1. Simulation results</h3>
    <p id="table-1-note">Success rates use all valid episodes. Input tokens and wall-clock latency are averaged over matched successful episodes. Success differences are in percentage points (pp).</p>
    <a class="simulation-replay-link" href="#libero">Watch replays with synchronized logs ↑</a>
    <p class="simulation-scroll-hint">Scroll horizontally to see all metrics.</p>
    <div class="simulation-table-scroll" role="region" aria-labelledby="table-1-title" tabindex="0">
      <table class="simulation-table" aria-labelledby="table-1-title" aria-describedby="table-1-note">
        <colgroup></colgroup>
        ${Xe.map(() => '<colgroup span="2"></colgroup>').join("")}
        <thead>
          <tr><th scope="col" rowspan="2">Paradigm</th>${Xe.map((e) => `<th scope="colgroup" colspan="2">${e}</th>`).join("")}</tr>
          <tr>${Xe.map(() => '<th scope="col">Full History</th><th scope="col" class="simulation-skim">SKIM-Zero</th>').join("")}</tr>
        </thead>
        ${qa.map(({ benchmark: e, name: t, results: a }) => `<tbody>
          <tr class="simulation-suite"><th scope="rowgroup" colspan="7"><span class="simulation-suite-label"><strong>${e}</strong> · ${t}</span></th></tr>
          ${a.map(([n, ...o]) => `<tr><th scope="row">${n}</th>${o.map(xa).join("")}</tr>`).join("")}
        </tbody>`).join("")}
      </table>
    </div>
  </section>`, Te = 16, Ie = 14, Ca = Te * Ie;
function Aa(e) {
  const t = /* @__PURE__ */ new Map(), a = window.matchMedia("(prefers-reduced-motion: reduce)"), n = e.querySelector(".pixel-grid");
  let o = 0;
  return (i, c, p) => {
    var d;
    const k = Math.min(Ca, Math.floor(i / c));
    e.dataset.blocks = String(k), (!p || a.matches) && n.getAnimations({ subtree: !0 }).forEach((h) => h.cancel());
    for (let h = o - 1; h >= k; h--)
      (d = t.get(h)) == null || d.remove(), t.delete(h);
    const v = n.clientHeight;
    for (let h = o; h < k; h++) {
      const g = document.createElement("span"), S = Math.floor(h / Te), b = h % Te, $ = (S % 2 ? Te - 1 - b : b) + 1;
      g.className = "pixel-grain", g.style.gridArea = `${Ie - S} / ${$}`, n.append(g), t.set(h, g), p && !a.matches && g.animate([
        { translate: `0 ${-v * (Ie - S) / Ie}px`, opacity: 0 },
        { opacity: 1, offset: 0.25 },
        { translate: "0 0", opacity: 1 }
      ], { duration: 300 + h % 3 * 24, delay: Math.min(110, (h - o) * 12), easing: "cubic-bezier(.56,.16,.85,.55)", fill: "backwards" });
    }
    o = k;
  };
}
const oe = [
  { name: "Read task", action: "Read the three destinations", memory: "Ring → A · Cube → B · Cylinder → C", key: !0 },
  { name: "Pick ring", action: "Grip and lift the ring", memory: "Ring grasped", key: !1 },
  { name: "Place ring", action: "Carry the ring to A and release", memory: "Ring in A · placement recorded", key: !1 },
  { name: "Pick cube", action: "Grip and lift the cube", memory: "Ring in A · cube grasped", key: !0 },
  { name: "Place cube", action: "Carry the cube to B and release", memory: "Cube in B · placement recorded", key: !1 },
  { name: "Pick cylinder", action: "Grip and lift the cylinder", memory: "Cube in B · cylinder grasped", key: !0 },
  { name: "Place cylinder", action: "Carry the cylinder to C and release", memory: "Cylinder in C · placement recorded", key: !1 },
  { name: "Verify placements", action: "Check all three destinations", memory: "Ring in A · Cube in B · Cylinder in C", key: !0 },
  { name: "Finish", action: "Return the gripper to rest", memory: "All three placements verified", key: !1 }
], Me = 0.8, Oe = 820, He = 420;
function Ea(e) {
  return [2, 4, 6].filter((t) => e >= t + Me).length;
}
const Fe = ["Full History", "Sliding Window", "SKIM"], St = 7, ge = oe.map((e, t) => ({
  title: e.name,
  detail: e.memory,
  focus: [[25, 16], [40, 70], [68, 48], [49, 77], [75, 61], [57, 44], [79, 75], [72, 61], [63, 58]][t]
}));
function Ke(e, t, a, n = 3) {
  return a > t ? "pending" : a === t ? "current" : e === 0 || e === 1 && a > t - n || e === 2 && oe[a].key ? "kept" : "dropped";
}
const Ra = { pending: "Upcoming", current: "Current", kept: "Retained", dropped: "Dropped" };
function La(e, t, a) {
  const o = [...e.querySelector("#memory-flow").querySelectorAll("[data-flow-method]")].map((h) => ({
    strategy: Number(h.dataset.flowMethod),
    board: h.querySelector(".memory-flow-board"),
    count: h.querySelector(".memory-flow-count"),
    stack: h.querySelector(".memory-flow-stack"),
    deck: h.querySelector(".memory-flow-deck"),
    states: [],
    records: [...h.querySelectorAll("[data-flow-record]")].map((g, S) => {
      const b = g.querySelector("img");
      return b.src = t[S].thumbnail, { element: g, image: b, canvas: g.querySelector("canvas") };
    })
  }));
  let i = -1, c = 3, p = !1, k = 0;
  function v(h) {
    if (!h.length) return;
    function g() {
      h.forEach(({ element: $, canvas: q }) => {
        q.hidden = !0, $.classList.remove("is-dissolving");
      });
    }
    const S = performance.now();
    h.forEach(({ element: $, image: q, canvas: l }) => {
      $.classList.add("is-dissolving"), je(l, q, 0), l.hidden = !1;
    });
    function b($) {
      const q = ($ - S) / 920;
      if (q >= 1 || a.paused) {
        g();
        return;
      }
      h.forEach(({ image: l, canvas: y }) => je(y, l, q)), k = requestAnimationFrame(b);
    }
    k = requestAnimationFrame(b);
  }
  function d(h, g, S) {
    h.stack.hidden = !1;
    const b = h.deck.getBoundingClientRect();
    h.deck.replaceChildren(...g.map(($, q) => {
      const l = document.createElement("img");
      l.className = "memory-flow-layer", l.src = t[$].thumbnail, l.alt = "", l.dataset.stackRecord = String($);
      const y = q - (g.length - 1) / 2, s = q === 0 ? 0 : (q % 2 === 0 ? -1 : 1) * (2 + q * 0.45);
      if (l.style.setProperty("--pile-rest", `translate(${y * 8}px, ${y * 4}px) rotate(${s}deg)`), l.style.setProperty("--pile-layer", String(g.length - q)), S && b.width > 0) {
        const r = h.records[$].image.getBoundingClientRect();
        l.style.setProperty("--pile-start", `translate(${r.left - b.left}px, ${r.top - b.top}px) scale(${r.width / b.width})`), l.style.setProperty("--pile-delay", `${q * 65}ms`), l.classList.add("memory-flow-layer-in");
      }
      return l;
    }));
  }
  return (h, g, S) => {
    if (i === h && c === g && p === S) return;
    cancelAnimationFrame(k);
    const b = !S && h === i + 1 && g === c, $ = S && !p;
    i = h, c = g, p = S;
    const q = [];
    o.forEach((l) => {
      const y = l.board.getBoundingClientRect(), s = !a.paused && y.bottom > 0 && y.top < innerHeight, r = l.records.map((m, w) => Ke(l.strategy, i, w, c)), u = r.flatMap((m, w) => m === "kept" || m === "current" ? [w] : []);
      s && b && q.push(...l.records.filter(({ image: m }, w) => r[w] === "dropped" && (l.states[w] === "kept" || l.states[w] === "current") && m.complete && m.naturalWidth > 0)), l.records.forEach(({ element: m, canvas: w }, M) => {
        const C = r[M];
        m.dataset.state = C, m.setAttribute("aria-label", `${ge[M].title} · ${(M * 3.6).toFixed(1)} s · ${Ra[C]}`), m.classList.remove("is-dissolving"), w.hidden = !0;
      }), l.states = r, l.count.textContent = p ? `${u.length} / ${l.records.length} in final stack` : `${u.length} / ${i + 1} in context`, p ? d(l, u, s && $) : (l.stack.hidden = !0, l.deck.replaceChildren()), l.board.dataset.phase = p ? "stack" : "timeline";
    }), v(q);
  };
}
const Nt = ["#ad73ff", "#ff55c8", "#43eaff"], Pa = [0, 3, 5, 7, 9, 12, 14, 16, 19], Ta = [0, 3, 19], Ia = "./assets/replays/libero/selection-frames.jpg", qt = Array.from({ length: 40 }, (e, t) => ({
  column: t % 8,
  row: Math.floor(t / 8)
})), Wt = (e) => Math.max(0, Math.min(1, e)), Ce = (e) => {
  const t = Wt(e);
  return t * t * (3 - 2 * t);
}, $e = (e) => {
  const t = Math.sin(e * 127.1 + 311.7) * 43758.5453;
  return t - Math.floor(t);
}, we = (e, t, a) => e + (t - e) * a;
function Dt({ x: e, y: t, width: a, height: n }, o) {
  return Array.from({ length: o }, (i, c) => {
    const p = c / o * (a + n) * 2;
    return p < a ? { x: e + p, y: t } : p < a + n ? { x: e + a, y: t + p - a } : p < a * 2 + n ? { x: e + a * 2 + n - p, y: t + n } : { x: e, y: t + (a + n) * 2 - p };
  });
}
const ct = Nt.map((e, t) => ({ x: 92 + t * 254, y: 480 - t * 146, width: 224, height: 140 })), Fa = ct.map((e) => Dt(e, 180)), xt = Array.from({ length: 20 }, (e, t) => {
  const a = Pa.indexOf(t), n = a % 3, o = { x: 76 + t % 4 * 216, y: 86 + Math.floor(t / 4) * 116, width: 144, height: 90 }, i = Dt(o, 60);
  return {
    index: t,
    frame: o,
    group: n,
    delay: $e(t + 8) * 0.12,
    pixels: i.map((c, p) => ({
      ...c,
      target: a < 0 ? c : Fa[n][Math.floor(a / 3) * i.length + p],
      driftX: ($e(t * i.length + p + 1) - 0.4) * 180,
      driftY: 36 + $e(t * i.length + p + 2) * 180,
      delay: $e(t * i.length + p + 3) * 0.08
    }))
  };
});
function ja(e, t, a, n, o) {
  const { index: i, frame: c, group: p } = a, k = i % 5 * 160, v = Math.floor(i / 5) * 100, d = Ce((n - 0.4 - a.delay * 0.4) / 0.4), h = p >= 0, g = Ta[p] === i;
  if (o === 1 || d === 1 && !g) return;
  const S = h ? d : o;
  if (S === 0 || d === 1 && g) {
    const { x: q, y: l, width: y, height: s } = S === 0 ? c : ct[p];
    e.globalAlpha = 1, e.drawImage(t, k, v, 160, 100, q, l, y, s);
    return;
  }
  const b = ct[p] ?? c, $ = Math.sin(d * Math.PI);
  e.globalAlpha = h ? g ? 1 : 1 - d : 1 - o, qt.forEach(({ column: q, row: l }, y) => {
    const s = i * qt.length + y, r = c.x + q * c.width / 8, u = c.y + l * c.height / 5, m = b.x + (g ? q * b.width / 8 : b.width / 2), w = b.y + (g ? l * b.height / 5 : b.height / 2), M = h ? $ : o, C = ($e(s + 1) - 0.5) * 160 * M, E = (40 + $e(s + 2) * 140) * M, O = 1 - (h && g ? $ * 0.5 : S * 0.85), B = we(c.width, b.width, d) / 8 * O, F = we(c.height, b.height, d) / 5 * O;
    e.drawImage(
      t,
      k + q * 20,
      v + l * 20,
      20,
      20,
      Math.round(we(r, m, d) + C),
      Math.round(we(u, w, d) - E),
      B,
      F
    );
  });
}
function Ba(e, t) {
  const a = e.querySelector(".method-scroll"), n = a.querySelector(".method-sticky"), o = a.querySelector(".record-selection canvas"), i = o.getContext("2d");
  if (!i) return;
  const c = new Image();
  let p = -1;
  const k = (v) => {
    i.clearRect(0, 0, o.width, o.height);
    const d = Ce((v - 0.08) / 0.2);
    if (c.naturalWidth)
      for (const h of xt) {
        const g = h.group < 0 ? Ce((v - 0.14 - h.delay) / 0.24) : 0;
        ja(i, c, h, v, g);
      }
    for (const h of xt) {
      const g = h.group >= 0, S = g ? 0 : Ce((v - 0.14 - h.delay) / 0.24);
      if (S !== 1) {
        i.fillStyle = g ? Nt[h.group] : "#7a739f";
        for (const b of h.pixels) {
          const $ = Ce((v - 0.4 - b.delay) / 0.42), q = Math.sin($ * Math.PI), l = we(b.x, b.target.x, $) + b.driftX * (g ? q * 0.6 : S), y = we(b.y, b.target.y, $) - b.driftY * (g ? q : S), s = g ? 0.6 + d * 0.4 : (1 - S) * 0.65, r = g ? 2.8 + $ * 0.6 : 3.4 * (1 - S * 0.7);
          i.globalAlpha = s * 0.12, i.fillRect(Math.round(l) - 2, Math.round(y) - 2, r + 4, r + 4), i.globalAlpha = s, i.fillRect(Math.round(l), Math.round(y), r, r);
        }
      }
    }
    i.globalAlpha = 1, o.dataset.progress = v.toFixed(3);
  };
  c.addEventListener("load", () => {
    p >= 0 && k(p);
  }, { once: !0 }), c.src = Ia, t.watch(a, () => {
    if (t.paused && !t.reduced && p >= 0) return;
    const v = Number.parseFloat(getComputedStyle(n).top) || 0, d = Math.max(1, a.offsetHeight - n.offsetHeight), h = t.reduced ? 1 : Wt((v - a.getBoundingClientRect().top) / d);
    h !== p && k(h), p = h;
  });
}
const Ve = (e, t = 0, a = 1) => Math.max(t, Math.min(a, e)), Oa = (e) => {
  const t = Ve(e);
  return t * t * (3 - 2 * t);
};
function Ha(e) {
  var S;
  const t = matchMedia("(prefers-reduced-motion: reduce)"), a = e.querySelector("#motion-toggle"), n = /* @__PURE__ */ new Map();
  let o = !1, i = 0, c = 0, p = 0;
  function k(b) {
    i = 0;
    const $ = c ? Math.min(0.08, (b - c) / 1e3) : 0;
    if (c && b - c < 32 && !v()) {
      i = requestAnimationFrame(k);
      return;
    }
    c = b, v() || (p += $), n.forEach((q) => {
      q.visible && q.draw(p, v() ? 0 : $);
    }), !v() && [...n.values()].some((q) => q.visible) && (i = requestAnimationFrame(k));
  }
  function v() {
    return o || t.matches || document.hidden || !g;
  }
  function d() {
    i || (c = 0, i = requestAnimationFrame(k));
  }
  function h() {
    e.dataset.motion = v() ? "paused" : "running", a.textContent = o ? "Resume motion" : t.matches || !g ? "Motion reduced" : "Pause motion", a.setAttribute("aria-pressed", String(o || t.matches || !g)), a.disabled = t.matches || !g, d();
  }
  const g = typeof IntersectionObserver > "u" ? null : new IntersectionObserver((b) => {
    b.forEach(($) => {
      const q = n.get($.target);
      q && (q.visible = $.isIntersecting);
    }), d();
  }, { rootMargin: "60px 0px" });
  return a.addEventListener("click", () => {
    o = !o, h();
  }), (S = t.addEventListener) == null || S.call(t, "change", h), document.addEventListener("visibilitychange", h), h(), {
    get reduced() {
      return t.matches || !g;
    },
    get paused() {
      return v();
    },
    refresh: d,
    watch(b, $) {
      n.set(b, { draw: $, visible: !g }), g == null || g.observe(b), $(p, 0);
    }
  };
}
function za(e, t) {
  const a = (n) => {
    const o = Math.sin(n * 127.1 + 311.7) * 43758.5453;
    return o - Math.floor(o);
  };
  ["context", "results"].forEach((n) => {
    const o = e.querySelector(`#${n} .section-head`), i = document.createElement("canvas");
    i.width = 360, i.height = 240, i.className = "particle-glyph", i.setAttribute("aria-hidden", "true"), o.append(i), o.classList.add("has-glyph");
    const c = document.createElement("canvas");
    c.width = 60, c.height = 40;
    const p = c.getContext("2d");
    p.strokeStyle = "#fff", p.fillStyle = "#fff", p.lineWidth = 2, [10, 23, 36, 49].forEach((S, b) => p.fillRect(S, 32 - (b + 1) * 6, 6, (b + 1) * 6)), p.fillRect(7, 34, 50, 1);
    const k = p.getImageData(0, 0, 60, 40).data, v = [];
    for (let S = 0; S < 40; S++) for (let b = 0; b < 60; b++) {
      if (k[(S * 60 + b) * 4 + 3] < 100) continue;
      const $ = S * 60 + b, q = Math.sqrt(-2 * Math.log(Math.max(1e-4, a($ + 1)))) * 90, l = a($ + 2) * Math.PI * 2;
      v.push({ x: b * 6, y: S * 6, x0: 180 + Math.cos(l) * q, y0: 120 + Math.sin(l) * q, delay: a($ + 3) * 0.24 });
    }
    const d = i.getContext("2d"), h = getComputedStyle(o).getPropertyValue("--ink").trim() || "#eef0ff";
    let g = 0;
    t.watch(o, (S, b) => {
      const $ = i.getBoundingClientRect().top, q = t.reduced ? 1 : Ve((innerHeight * 0.95 - $) / Math.max(1, innerHeight * 0.6));
      g += (q - g) * (b ? 1 - Math.exp(-b / 0.14) : 1), d.clearRect(0, 0, 360, 240), d.fillStyle = h;
      for (let l = 0; l < 180; l++) {
        const y = a(l + Math.floor(S * 2) * 53);
        y < 0.65 || (d.globalAlpha = (0.08 + y * 0.1) * (1 - g * 0.6), d.fillRect(Math.floor(a(l) * 60) * 6, Math.floor(a(l + 9) * 40) * 6, 3, 3));
      }
      v.forEach((l, y) => {
        const s = Oa((g - l.delay) / (1 - l.delay)), r = l.x0 + (l.x - l.x0) * s, u = l.y0 + (l.y - l.y0) * s;
        d.fillStyle = y % 11 === 0 ? "#0f9d87" : h, d.globalAlpha = 0.35 + s * 0.6, d.fillRect(r, u, 1.5 + s * 2, 1.5 + s * 2), s > 0 && s < 0.95 && (d.strokeStyle = "#0f9d87", d.globalAlpha = 0.1 * Math.sin(s * Math.PI), d.beginPath(), d.moveTo(l.x0, l.y0), d.lineTo(r, u), d.stroke());
      }), d.globalAlpha = 1, i.dataset.progress = g.toFixed(2);
    });
  });
}
function Na(e, t) {
  if (typeof IntersectionObserver > "u") return;
  const a = new IntersectionObserver((n) => n.forEach((o) => {
    o.isIntersecting && (o.target.classList.add("is-revealed"), a.unobserve(o.target), o.target.matches(".results") && o.target.querySelectorAll("dd").forEach((i) => {
      const c = i.textContent, p = c.match(/^([−+]?)(\d+(?:\.\d+)?)(.*)$/);
      if (!p || c.includes("→") || t.reduced || t.paused) return;
      const k = performance.now(), v = p[2].includes(".") ? 1 : 0;
      function d(h) {
        const g = t.paused ? 1 : Ve((h - k) / 1100);
        i.textContent = p[1] + (Number(p[2]) * (1 - Math.pow(1 - g, 3))).toFixed(v) + p[3], g < 1 ? requestAnimationFrame(d) : i.textContent = c;
      }
      requestAnimationFrame(d);
    }));
  }), { threshold: 0.16 });
  e.querySelectorAll(".section-head h2, .results").forEach((n) => {
    if (n.matches("h2")) {
      const o = n.textContent.match(/[^.]+\.?/g) ?? [];
      n.textContent = "", o.forEach((i, c) => {
        const p = document.createElement("span");
        p.className = "reveal-line";
        const k = document.createElement("span");
        k.textContent = i.trim() + " ", k.style.setProperty("--line-index", String(c)), p.append(k), n.append(p);
      });
    }
    n.classList.add("scroll-reveal"), a.observe(n);
  });
}
function Wa(e, t) {
  const a = Ha(e);
  ia(e, a), za(e, a), Ba(e, a), Na(e, a);
  const n = La(e, t, a), o = e.querySelector("#memory-image"), i = e.querySelector("#memory-glitch"), c = i.getContext("2d");
  let p = 0, k = -1;
  return o.addEventListener("load", () => {
    if (cancelAnimationFrame(p), a.reduced || a.paused) {
      i.hidden = !0;
      return;
    }
    const v = document.createElement("canvas");
    v.width = 820, v.height = 420;
    const d = v.getContext("2d");
    d.filter = "grayscale(.85) contrast(1.3) brightness(1.2)", d.drawImage(o, 0, 0, 820, 420);
    const h = d.getImageData(0, 0, 820, 420), g = new Uint8ClampedArray(h.data);
    for (let $ = 0; $ < 420; $++) for (let q = 0; q < 820; q++) {
      const l = ($ * 820 + q) * 4, y = ($ * 820 + Math.min(819, q + 4)) * 4, s = ($ * 820 + Math.max(0, q - 4)) * 4;
      h.data[l] = g[y], h.data[l + 2] = g[s + 2];
    }
    d.putImageData(h, 0, 0);
    const S = performance.now();
    i.hidden = !1;
    function b($) {
      const q = Ve(($ - S) / 650);
      c.clearRect(0, 0, 820, 420), c.globalAlpha = 1 - q;
      for (let l = 0; l < 420; l += 14) {
        const y = Math.sin(l * 3.1 + $ * 0.07) * 22 * (1 - q);
        c.drawImage(v, 0, l, 820, Math.min(14, 420 - l), y, l, 820, Math.min(14, 420 - l)), c.fillStyle = l % 28 === 0 ? "#7fe9d622" : "#14c9a822", c.fillRect(y, l, 820, 1);
      }
      q < 1 && !a.paused ? p = requestAnimationFrame(b) : (i.hidden = !0, c.globalAlpha = 1);
    }
    p = requestAnimationFrame(b);
  }), {
    memoryChanged(v) {
      if (v === k) return;
      k = v;
      const d = o.parentElement;
      d.classList.remove("memory-pop"), d.offsetWidth, d.classList.add("memory-pop");
    },
    syncReplay(v, d, h) {
      n(v, d, h);
    }
  };
}
function Le([e, t, a]) {
  return [412 + 118 * e + 63 * a, 291 + 15 * e + 48 * a - 109 * t, a];
}
function Da(e, t, a, n) {
  const o = Math.round(t * n), i = Math.round(a * n), c = e.createImageData(o, i), p = new Uint32Array(c.data.buffer), k = new Float32Array(p.length), v = [], d = [], h = /* @__PURE__ */ new Map();
  function g() {
    k.fill(-1 / 0), p.fill(4278912261), v.length = 0, d.length = 0;
  }
  function S(r, u, m, w) {
    const M = Math.max(0, Math.floor(Math.min(r[0], u[0], m[0]))), C = Math.max(0, Math.floor(Math.min(r[1], u[1], m[1]))), E = Math.min(o - 1, Math.ceil(Math.max(r[0], u[0], m[0]))), O = Math.min(i - 1, Math.ceil(Math.max(r[1], u[1], m[1]))), B = u[0] - r[0], F = u[1] - r[1], W = m[0] - r[0], H = m[1] - r[1], T = B * H - F * W;
    if (!(Math.abs(T) < 1e-3))
      for (let N = C; N <= O; N++) {
        const U = N + 0.5 - r[1];
        let _ = N * o + M;
        for (let P = M; P <= E; P++, _++) {
          const A = P + 0.5 - r[0], L = (A * H - U * W) / T, R = (U * B - A * F) / T;
          if (L < 0 || R < 0 || L + R > 1) continue;
          const D = r[2] + L * (u[2] - r[2]) + R * (m[2] - r[2]);
          D > k[_] && (k[_] = D, p[_] = w);
        }
      }
  }
  function b(r, u) {
    let m = h.get(u);
    if (m === void 0) {
      const M = Number.parseInt(u.slice(1), 16);
      m = 4278190080 | (M & 255) << 16 | M & 65280 | M >> 16, h.set(u, m);
    }
    const w = r.map((M) => {
      const [C, E, O] = Le(M);
      return [C * n, E * n, O];
    });
    for (let M = 1; M < w.length - 1; M++)
      S(w[0], w[M], w[M + 1], m);
  }
  function $(r, u, m) {
    const w = Math.floor(r * n), M = Math.floor(u * n);
    return w >= 0 && w < o && M >= 0 && M < i && m + 0.028 >= k[M * o + w];
  }
  function q(r, u, m = 1, w = !1) {
    v.push({ points: r, tone: u, thickness: m, dashed: w });
  }
  function l(r, u, m) {
    d.push({ text: r, position: u, tone: m });
  }
  function y() {
    e.putImageData(c, 0, 0), e.lineCap = "round", e.lineJoin = "round";
    for (const { points: r, tone: u, thickness: m, dashed: w } of v) {
      const M = r.map(Le);
      e.beginPath();
      let C = !1, E = 0;
      for (let O = 1; O < M.length; O++) {
        const [B, F, W] = M[O - 1], [H, T, N] = M[O], U = Math.hypot(H - B, T - F), _ = Math.max(1, Math.ceil(U * 1.35));
        for (let P = 0; P <= _; P++) {
          const A = P / _, L = B + (H - B) * A, R = F + (T - F) * A;
          (!w || (E + A * U) % 9 < 4) && $(L, R, W + (N - W) * A) ? (C ? e.lineTo(L, R) : e.moveTo(L, R), C = !0) : C = !1;
        }
        E += U;
      }
      e.strokeStyle = u, e.lineWidth = m, e.stroke();
    }
    e.font = '600 13px "IBM Plex Mono", monospace';
    for (const { text: r, position: u, tone: m } of d) {
      const [w, M, C] = Le(u);
      $(w, M, C) && (e.fillStyle = m, e.fillText(r, w, M));
    }
  }
  function s(r) {
    return $(...Le(r));
  }
  return { begin: g, surface: b, stroke: q, label: l, finish: y, pointVisible: s };
}
const Q = [-1.84, 0.56, -0.41], _e = [-1.14, 0.7, 0.39], pe = {
  A: [1.5, 0, -0.98],
  B: [1.74, 0, 0.08],
  C: [1.45, 0, 1.18]
}, Je = { w: 0.34, d: 0.32, h: 0.055 }, Ze = 0.028, Mt = 0.072, Qe = 0.212, Ka = 0.249, Ct = {
  ring: [-0.78, 0, 0.92],
  cube: [0.12, 0, 1.18],
  cylinder: [0.5, 0, -0.55]
}, et = {
  ring: [pe.A[0], Ze, pe.A[2]],
  cube: [pe.B[0], Ze, pe.B[2]],
  cylinder: [pe.C[0], Ze, pe.C[2]]
}, z = {
  line: "#bbc0df",
  dim: "#787d9d",
  grid: "#232438",
  accent: "#7fe9d6",
  dimAccent: "#2f7f73",
  pale: "#eef0ff",
  panel: "#10101e"
}, ye = (e) => {
  const t = Math.max(0, Math.min(1, e));
  return t * t * (3 - 2 * t);
}, Kt = (e, t, a) => [
  e[0] + (t[0] - e[0]) * a,
  e[1] + (t[1] - e[1]) * a,
  e[2] + (t[2] - e[2]) * a
], G = ([e, t, a], n) => [e, t + n, a];
function At(e, t, a, n) {
  const o = ye((a - 0.18) / 0.64), i = Math.min(ye(a / 0.22), ye((1 - a) / 0.22));
  return G(Kt(e, t, o), n * i);
}
const dt = [
  { part: "ring", handle: 0.16 },
  { part: "cube", handle: 0.27 },
  { part: "cylinder", handle: 0.3 }
];
function Va(e) {
  const t = Math.min(oe.length - 1, Math.floor(e)), a = Math.min(1, e - t), n = { ...Ct };
  let o = _e, i, c = !1;
  const p = 0.55, k = 0.46;
  dt.forEach(({ part: d, handle: h }, g) => {
    const S = g * 2 + 1, b = S + 1, $ = Ct[d], q = et[d], l = dt[g - 1], y = l ? G(et[l.part], l.handle + 0.24) : _e;
    if (t === S)
      i = d, a < p ? o = At(y, G($, h), a / p, 0.14) : (n[d] = G($, k * ye((a - p) / (1 - p))), o = G(n[d], h), c = !0);
    else if (t === b) {
      i = d;
      const s = Math.min(1, a / Me), [r, , u] = Kt($, q, ye(s / 0.72));
      n[d] = [r, k + (q[1] - k) * ye((s - 0.65) / 0.35), u], c = a < Me, o = G(n[d], h + (c ? 0 : 0.24 * ye((a - Me) / (1 - Me))));
    } else t > b && (n[d] = q);
  });
  const v = G(et.cylinder, 0.54);
  return t === 7 && (o = v), t === 8 && (o = At(v, _e, a, 0.16)), { tip: o, objects: n, activePart: i, closed: c };
}
function Vt(e, t = window.devicePixelRatio) {
  const a = Math.min(2, Math.max(1, t));
  e.width = Math.round(Oe * a), e.height = Math.round(He * a);
  const n = e.getContext("2d");
  if (!n) return (l) => !1;
  const o = n;
  o.scale(a, a);
  const i = Da(o, Oe, He, a), { stroke: c, label: p } = i;
  function k(l, y, s = z.panel) {
    i.surface(l, s), c([...l, l[0]], y, 1.15);
  }
  function v([l, y, s], r) {
    return Array.from({ length: 24 }, (u, m) => {
      const w = m * Math.PI / 12;
      return [l + r * Math.cos(w), y, s + r * Math.sin(w)];
    });
  }
  function d(l, y, s) {
    const r = v(l, y);
    c([...r, r[0]], s, 1.25);
  }
  function h([l, y, s], r, u) {
    return [[l - r, y, s - u], [l + r, y, s - u], [l + r, y, s + u], [l - r, y, s + u]];
  }
  function g(l, y, s, r, u, m = !1) {
    const w = h(l, y, s), M = w.map((C) => G(C, r));
    m ? k(w, u, "#0b0b16") : k(M, u);
    for (let C = 0; C < 4; C++) {
      const E = (C + 1) % 4;
      k([w[C], w[E], M[E], M[C]], u);
    }
  }
  function S(l, y) {
    const s = v(l, 0.145), r = v(G(l, Mt), 0.145), u = v(G(l, Mt), 0.078), m = v(l, 0.078);
    for (let w = 0; w < r.length; w++) {
      const M = (w + 1) % r.length;
      i.surface([r[w], r[M], u[M], u[w]], "#1d1934"), i.surface([s[w], s[M], r[M], r[w]], z.panel), i.surface([m[w], m[M], u[M], u[w]], z.panel);
    }
    for (const w of [s, r, u]) c([...w, w[0]], y, 1.3);
  }
  function b(l, y) {
    const s = v(l, 0.106), r = v(G(l, Ka), 0.106);
    k(r, y, "#1d1934");
    for (let u = 0; u < r.length; u++) {
      const m = (u + 1) % r.length;
      i.surface([s[u], s[m], r[m], r[u]], z.panel);
    }
    c([...s, s[0]], y, 1.25);
    for (const u of [0, 12]) c([s[u], r[u]], y);
  }
  function $(l, y, s) {
    k([
      G(l, s),
      G(y, s),
      G(y, -s),
      G(l, -s)
    ], z.line);
  }
  function q(l, y) {
    const s = v(l, y);
    k(s, z.line, "#11111f");
  }
  return (l) => {
    var W;
    const { tip: y, objects: s, activePart: r, closed: u } = Va(l);
    i.begin();
    for (let H = -6; H <= 5; H++) c([[H * 0.38, 0, -1.68], [H * 0.38, 0, 1.56]], z.grid);
    for (let H = -4; H <= 3; H++) c([[-2.28, 0, H * 0.4], [2.08, 0, H * 0.4]], z.grid);
    const m = h([-0.1, 0, -0.06], 2.18, 1.62);
    c([...m, m[0]], z.dim);
    for (const [H, T] of Object.entries(pe)) {
      const N = r !== void 0 && r === ((W = dt[["A", "B", "C"].indexOf(H)]) == null ? void 0 : W.part);
      g(T, Je.w, Je.d, Je.h, N ? z.dimAccent : z.dim, !0), p(H, [T[0] + 0.4, 0.16, T[2]], N ? z.accent : z.line);
    }
    S(s.ring, r === "ring" ? z.accent : z.pale), g(s.cube, Qe / 2, Qe / 2, Qe, r === "cube" ? z.accent : z.pale), b(s.cylinder, r === "cylinder" ? z.accent : z.pale);
    const w = [Q[0] + (y[0] - Q[0]) * 0.47, 1.46 - 0.09 * y[0], -0.47], M = G(y, 0.16);
    g([Q[0], 0, Q[2]], 0.3, 0.22, 0.15, z.dim), d([Q[0], 0.16, Q[2]], 0.21, z.line), $([Q[0], 0.16, Q[2]], Q, 0.08), $(Q, w, 0.085), $(w, M, 0.057), q(Q, 0.082), q(w, 0.069), q(M, 0.049), c([M, y], z.line, 1.4);
    const C = u ? r === "ring" ? 0.15 : 0.112 : 0.205, [E, O, B] = y, F = [[E - C, O, B], [E + C, O, B]];
    c(F, z.pale, 1.4);
    for (const H of F)
      c([H, G(H, -0.12)], u ? z.accent : z.line, 1.65);
    i.finish();
  };
}
const I = document.querySelector("#app");
if (!I) throw new Error("Missing #app root element.");
const Ya = oe.length - 1, le = 100, ee = oe.length * le, ze = 3600, Yt = (e) => (e * ze / 1e3).toFixed(1), Gt = { pending: "Pending", current: "Current", kept: "Available", dropped: "Dropped" }, Ga = [
  { title: "Long-horizon LIBERO-10", numbers: [["−52.4%", "Input tokens"], ["−24.4%", "Latency"], ["+8.3 pp", "Success rate"]] },
  { title: "Real world", numbers: [["−71.9%", "Input tokens"], ["−52.5%", "Latency"], ["69.7% → 85.0%", "Success rate"]] }
], Ua = {
  tokens: { label: "Input tokens", values: [20.1, 4.3], unit: "M", reduction: "78.6%" },
  latency: { label: "Latency", values: [81.7, 20.2], unit: " min", reduction: "75.3%" }
};
I.innerHTML = `
  <header class="content-nav"><div class="shell header">
    <a class="wordmark" href="#top">SKIM<span>.</span></a>
    <nav aria-label="Project sections">
      <a href="#glance">At a Glance</a><a href="#method">Method</a><a href="#experiments">Experiments</a><a href="#results">Results</a>
    </nav>
    <button class="motion-toggle" id="motion-toggle" type="button" aria-pressed="false">Pause motion</button>
  </div></header>
  <section class="shell section" id="glance" aria-labelledby="glance-title">
    <header class="section-head"><p class="eyebrow">At a Glance · Request by request</p><h2 id="glance-title">What belongs in the next request?</h2><p class="section-intro">Watch memory blocks collect, then follow the same history through Full, Sliding Window and NC as each request takes shape.</p></header>
    ${ra}
    <details class="glance-details"><summary>Optional: tabletop action walkthrough</summary>
    <div class="timeline panel">
      <div class="tabletop-player" aria-label="Illustrative tabletop replay">
        <div class="timeline-row">
          <button id="play-stage" class="button primary play" type="button" data-play-timeline aria-label="Play timeline">▶ Play</button>
          <label class="timeline-scrubber" for="stage-range">
            <span>Replay position</span>
            <span class="counter" id="replay-time" aria-hidden="true"></span>
            <input id="stage-range" type="range" data-timeline-position min="0" max="${ee}" value="0" aria-label="Replay position">
          </label>
          <button id="full-replay" class="button replay-full" type="button" aria-label="Full screen" hidden>⛶</button>
        </div>
        <div class="tabletop-screen">
          <canvas id="tabletop-canvas" width="${Oe}" height="${He}" aria-hidden="true"></canvas>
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
            <input id="flow-position" type="range" data-timeline-position min="0" max="${ee}" value="0" aria-label="Memory replay position">
          </label>
          <label class="window-control" for="window-size"><span>Sliding Window retention</span><output id="window-value">3 records</output><input id="window-size" type="range" min="1" max="6" value="3"></label>
        </div>
        <div class="memory-flow-methods">
          ${Fe.map((e, t) => `<section class="memory-flow-method" data-flow-method="${t}" aria-labelledby="flow-method-${t}">
            <header><h4 id="flow-method-${t}">${e}</h4><span class="memory-flow-count" role="status"></span></header>
            <div class="memory-flow-board" data-phase="timeline">
              <ol class="memory-flow-grid" aria-label="${e} keyframes in chronological order">
                ${ge.map((a, n) => `<li class="memory-flow-record" data-flow-record="${n}">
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
              ${ge.map(({ title: e }, t) => `
                <th scope="col"><button type="button" class="frame-button" data-frame="${t}" aria-pressed="false">
                  <img data-thumb="${t}" alt="" width="104" height="61">
                  <span>${e}</span>
                </button></th>
              `).join("")}
            </tr></thead>
            <tbody>${Fe.map((e, t) => `
              <tr data-lane="${t}">
                <th scope="row">${e}</th>
                ${ge.map(() => '<td class="memory-cell"></td>').join("")}
              </tr>`).join("")}</tbody>
          </table>
        </div>
        <figure class="frame-preview">
          <div class="frame-screen"><img id="memory-image" alt="" width="${Oe}" height="${He}">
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
        <div class="pixel-vessels demo-vessels">${Fe.map((e, t) => `<figure class="pixel-vessel demo-vessel-${t}"><figcaption><strong>${e}</strong></figcaption><div class="pixel-tank" aria-hidden="true"><div class="pixel-grid"></div></div><p class="pixel-state"></p></figure>`).join("")}</div>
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
  ${ka}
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
      <p class="section-intro">Long-horizon LIBERO-10 simulation and real-world evaluation from Section IV of the paper.</p>
    </header>
    <div class="grid two">${Ga.map((e) => `
      <article class="panel results"><h3>${e.title}</h3>
        <dl>${e.numbers.map(([t, a]) => `<div><dt>${a}</dt><dd>${t}</dd></div>`).join("")}</dl>
      </article>`).join("")}
    </div>
    ${Ma}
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
const Xa = I.querySelector("#tabletop-canvas"), _a = Vt(Xa), Et = I.querySelector("#robot-action"), Rt = I.querySelector("#robot-memory"), Lt = I.querySelector("#sort-count"), Ja = I.querySelector("#memory-stage"), tt = I.querySelector("#memory-image"), at = I.querySelector("#frame-focus"), Za = I.querySelector("#frame-time"), Qa = I.querySelector("#frame-title"), eo = I.querySelector("#frame-detail"), to = I.querySelector("#memory-status"), mt = I.querySelectorAll("[data-frame]"), ao = I.querySelectorAll("[data-lane]"), se = document.createElement("canvas"), oo = Vt(se, 1), ve = se.getContext("2d"), Ne = ge.map((e, t) => {
  var k;
  oo(t), t === 0 && ve && (ve.fillStyle = "#10101e", ve.fillRect(42, 36, 327, 56), ve.font = "600 15px monospace", ve.fillStyle = "#7fe9d6", ve.fillText("Ring → A · Cube → B · Cylinder → C", 54, 70));
  const a = se.toDataURL(), n = document.createElement("canvas");
  n.width = 208, n.height = 122;
  const o = Math.round(se.width * 0.46), i = Math.round(o * n.height / n.width), c = Math.max(0, Math.min(se.width - o, se.width * e.focus[0] / 100 - o / 2)), p = Math.max(0, Math.min(se.height - i, se.height * e.focus[1] / 100 - i / 2));
  return (k = n.getContext("2d")) == null || k.drawImage(se, c, p, o, i, 0, 0, n.width, n.height), { full: a, thumbnail: n.toDataURL() };
}), ht = Wa(I, Ne);
let ce = 3;
function Ut(e, t) {
  const a = ge[e];
  tt.src !== Ne[e].full && (tt.src = Ne[e].full), tt.alt = a.detail, at.style.left = `${a.focus[0]}%`, at.style.top = `${a.focus[1]}%`, at.classList.toggle("rule-focus", e === 0), Za.textContent = `${Yt(e)} s`, Qa.textContent = a.title, eo.textContent = a.detail, to.innerHTML = Fe.map((n, o) => {
    const i = Ke(o, t, e, ce);
    return `<li data-state="${i}">${n} <strong>${Gt[i]}</strong></li>`;
  }).join(""), mt.forEach((n, o) => n.setAttribute("aria-pressed", String(o === e))), ht.memoryChanged(e);
}
function Xt(e) {
  Ja.textContent = `At ${Yt(e)} s · ${oe[e].name}` + (e >= St ? " · The routing rule remains available to Full History and SKIM." : ""), mt.forEach((t, a) => {
    const n = a > e, o = t.querySelector("img");
    t.disabled = n, o.hidden = n, !n && !o.hasAttribute("src") && (o.src = Ne[a].thumbnail);
  }), ao.forEach((t, a) => {
    t.querySelectorAll("td").forEach((n, o) => {
      const i = Ke(a, e, o, ce);
      n.dataset.state = i, n.textContent = Gt[i];
    });
  }), Ut(e >= St ? 0 : e, e);
}
const _t = I.querySelector(".demo-metrics"), Jt = [..._t.querySelectorAll(".pixel-vessel")], so = Jt.map(Aa), no = ["Keeps the full history", "Keeps only recent records", "Keeps selected records"];
let Pt = "";
function Zt(e, t) {
  if (_t.hidden) return;
  const a = `${e}:${ce}`;
  a !== Pt && (Pt = a, Jt.forEach((n, o) => {
    var c;
    const i = ge.filter((p, k) => {
      const v = Ke(o, e, k, ce);
      return v === "kept" || v === "current";
    }).length;
    so[o](16 + 20 * i, 1, t && ((c = I.querySelector("#motion-toggle")) == null ? void 0 : c.getAttribute("aria-pressed")) !== "true"), n.querySelector(".pixel-state").textContent = no[o];
  }));
}
const ro = I.querySelector("#comparison");
function Qt(e) {
  const { label: t, values: a, unit: n, reduction: o } = Ua[e];
  ro.innerHTML = `
    <p class="chart-summary"><strong>${o} lower</strong> <span>${t.toLowerCase()} with SKIM</span></p>
    ${a.map((i, c) => `
      <div class="bar-row">
        <span>${c === 0 ? "Full History" : "SKIM"}</span><strong>${i.toFixed(1)}${n}</strong>
        <div class="track" aria-hidden="true"><div class="bar ${c === 1 ? "skim-bar" : ""}" style="width:${i / Math.max(...a) * 100}%"></div></div>
      </div>`).join("")}`;
}
const ut = I.querySelectorAll("[data-timeline-position]"), ft = I.querySelectorAll("[data-play-timeline]"), io = I.querySelectorAll("#replay-time, [data-replay-clock]"), ot = I.querySelector("#full-replay"), Pe = I.querySelector(".tabletop-player");
document.fullscreenEnabled && Pe.requestFullscreen && (ot.hidden = !1, ot.addEventListener("click", () => {
  (document.fullscreenElement === Pe ? document.exitFullscreen() : Pe.requestFullscreen()).catch(() => {
  });
}), document.addEventListener("fullscreenchange", () => {
  ot.setAttribute("aria-label", document.fullscreenElement === Pe ? "Exit full screen" : "Full screen");
}));
const ea = window.matchMedia("(prefers-reduced-motion: reduce)");
let ke = -1, Ae = 0, be;
function We(e) {
  Ae = e;
  const t = Math.min(Ya, Math.floor(e / le)), a = String(Math.round(e));
  ut.forEach((d) => {
    d.value !== a && (d.value = a);
  });
  const n = Math.floor(e / le * ze / 1e3), o = Math.floor(oe.length * ze / 1e3), i = `0:${String(n).padStart(2, "0")} / 0:${o}`, c = `${Ea(e / le)} / 3 sorted`;
  Lt.textContent !== c && (Lt.textContent = c), io.forEach((d) => {
    d.textContent !== i && (d.textContent = i);
  });
  const p = ea.matches && e < ee ? t : e / le;
  _a(p), ht.syncReplay(t, ce, e === ee);
  const k = oe[t].memory;
  Rt.textContent !== k && (Rt.textContent = k);
  const v = e === ee ? "Complete · all three objects sorted" : oe[t].action;
  Zt(t, be !== void 0), Et.textContent !== v && (Et.textContent = v), t !== ke && (ke = t, ut.forEach((d) => d.setAttribute("aria-valuetext", oe[t].name)), Xt(t));
}
function De() {
  be !== void 0 && window.cancelAnimationFrame(be), be = void 0;
  const e = Ae === ee;
  ft.forEach((t) => {
    t.textContent = e ? "↻ Replay" : "▶ Play", t.setAttribute("aria-label", e ? "Replay timeline" : "Play timeline");
  });
}
function lo(e) {
  De(), We(e);
}
function co() {
  if (be !== void 0) {
    De();
    return;
  }
  Ae === ee && We(0), ft.forEach((n) => {
    n.textContent = "Ⅱ Pause", n.setAttribute("aria-label", "Pause timeline");
  });
  const e = performance.now(), t = Ae;
  function a(n) {
    const o = Math.min(ee, t + (n - e) * le / ze);
    We(ea.matches && o < ee ? Math.floor(o / le) * le : o), o === ee ? De() : be = window.requestAnimationFrame(a);
  }
  be = window.requestAnimationFrame(a);
}
ft.forEach((e) => e.addEventListener("click", co));
ut.forEach((e) => e.addEventListener("input", () => lo(e.valueAsNumber)));
mt.forEach((e, t) => e.addEventListener("click", () => {
  De(), Ut(t, ke);
}));
const Tt = I.querySelectorAll("[data-metric]");
Tt.forEach((e) => e.addEventListener("click", () => {
  Tt.forEach((t) => t.setAttribute("aria-pressed", String(t === e))), Qt(e.dataset.metric === "latency" ? "latency" : "tokens");
}));
I.querySelector("#window-size").addEventListener("input", (e) => {
  ce = e.target.valueAsNumber, I.querySelector("#window-value").textContent = `${ce} records`, Xt(ke), Zt(ke, !1), ht.syncReplay(ke, ce, Ae === ee);
});
const uo = Sa(I, yt);
We(0);
Qt("tokens");
function yt() {
  var n, o;
  const e = location.hash.slice(1);
  uo(e);
  const t = document.getElementById(e);
  if (!t || !(I != null && I.contains(t))) return;
  const a = t.closest(".replay-information-dialog");
  a && !a.open && ((o = (n = a.parentElement) == null ? void 0 : n.querySelector("[data-information-open]")) == null || o.click());
  for (let i = t.parentElement; i && i !== I; i = i.parentElement)
    i instanceof HTMLDetailsElement && (i.open = !0);
  requestAnimationFrame(() => t.scrollIntoView({ behavior: "instant" }));
}
yt();
window.addEventListener("hashchange", yt);
