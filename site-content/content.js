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
], pe = [
  { end: 6, label: "Navigate to the dock" },
  { end: 8, label: "Recover from misalignment" },
  { end: 11, label: "Verify the equipment state" },
  { end: 14, label: "Confirm the latch" },
  { end: 16, label: "Decide what to do next" }
];
function aa([e, , t, a = 0, n = 0]) {
  return e === "Vision" || e === "Action" ? (t + a) / 2 : e === "Plan" ? (t + a + t * n) / 3 : t;
}
const he = ta.map((e, t) => ({ id: t, modality: e[0], title: e[1], value: aa(e) })), It = 0.6;
function sa(e, t = It) {
  const a = /* @__PURE__ */ new Set();
  for (const n of pt) {
    const s = e.filter((p) => p.modality === n).sort((p, k) => k.value - p.value || k.id - p.id), i = s.reduce((p, k) => p + k.value, 0);
    let c = 0;
    for (const p of s)
      if (a.add(p.id), c += p.value, t < 1 && i > 0 && c >= i * t) break;
  }
  return a;
}
const qe = 2, ke = 5.6, oa = 2.25, gt = 0.85, bt = 0.22, Se = '<span class="observation-icon" aria-hidden="true"><i></i><i></i><i></i></span>', Ae = { Vision: "image", Plan: "text", Action: "action", Experience: "experience" }, na = [
  { name: "Full", policy: "Keep every block" },
  { name: "Sliding Window", policy: "Keep the latest blocks" },
  { name: "NC", policy: "Select by score coverage" }
], ra = `<div class="panel request-demo" data-playing="false">
  <header class="request-demo-head">
    <h3>Memory over time</h3>
    <div class="request-playback"><span data-request-pass></span><button class="button" type="button" data-request-play>Pause</button><button class="button" type="button" data-request-replay aria-label="Replay memory comparison">↻ Replay</button></div>
  </header>
  <div class="request-controls">
    <label>Model request <output data-request-number aria-live="off"></output><input aria-label="Model request" data-request type="range" min="1" max="${pe.length}" value="1"></label>
    <label>Sliding Window size <output data-request-window-label aria-live="off"></output><input aria-label="Sliding Window size" data-request-window type="range" min="1" max="8" value="4"></label>
  </div>
  <p class="request-goal" data-request-goal></p>
  <div class="request-viewport">
    <div class="request-camera">
      <div class="request-collection">
        <div class="request-source"><span class="request-source-title">Incoming blocks</span><div class="request-emitter" aria-hidden="true">${Se}</div><span data-request-incoming></span></div>
        <section class="request-archive" aria-label="Accumulated memory pool">
          <header><h4>Memory pool</h4><span data-request-stored></span></header>
          <ol>${he.map((e) => `<li data-archive-record="${e.id}" data-kind="${Ae[e.modality]}" data-stored="false" title="${e.id + 1} · ${e.modality} · ${e.title}">${Se}<span>${e.id + 1}</span></li>`).join("")}</ol>
        </section>
        <div class="request-transfers" aria-hidden="true">${he.map((e) => `<span class="request-transfer" data-transfer="${e.id}" data-kind="${Ae[e.modality]}" hidden>${Se}<span>${e.id + 1}</span></span>`).join("")}</div>
      </div>
      <div class="request-routing"><span data-request-phase></span><span data-request-context></span></div>
      <div class="request-lanes">${na.map((e, t) => `<section class="request-lane" data-method="${t}" aria-labelledby="request-method-${t}">
        <header><h4 id="request-method-${t}">${e.name}</h4><span data-request-coverage></span></header>
        <p class="request-policy">${e.policy}</p>
        <ol class="request-memory-pool" aria-label="${e.name} memory blocks in original order">${he.map((a) => `<li data-record="${a.id}" data-block-number="${a.id + 1}" data-kind="${Ae[a.modality]}" data-status="pending"><div class="request-memory-block"><span class="request-block-head">${Se}<span>${a.id + 1}</span></span><strong>${a.title}</strong></div></li>`).join("")}</ol>
        <details><summary>Score coverage</summary><dl data-request-channels></dl></details>
      </section>`).join("")}</div>
    </div>
  </div>
  <div class="request-legend" aria-label="Memory block types">${pt.map((e) => `<span data-kind="${Ae[e]}">${Se}${e}</span>`).join("")}<span class="request-empty-key">Empty slot · outside this request</span></div>
  <p class="request-status" data-request-status role="status" aria-live="polite" aria-atomic="true"></p>
  <details class="request-explanation"><summary>How NC selects memory</summary><p>Vision uses (relevance + novelty) / 2. Plans use (relevance + critical event + relevance × novelty) / 3. Actions use (state transition + critical event) / 2. Experience uses relevance. NC ranks within each modality and retains the smallest subset meeting ${It * 100}% of eligible score mass, then renders the original blocks in chronological order. Blocks remain in the memory pool and are eligible for selection in later requests.</p></details>
  <p class="motion-note">Illustrative normalized scores. Each pass shows ${pe.length} model requests. Plays ${qe} times, then holds the final comparison.</p>
</div>`, vt = (e) => Math.max(0, Math.min(1, e));
function ia(e, t) {
  const a = e.querySelector(".request-demo"), n = a.querySelector("[data-request]"), s = a.querySelector("[data-request-window]"), i = a.querySelector("[data-request-play]"), c = a.querySelector("[data-request-replay]"), p = [...a.querySelectorAll(".request-lane")], k = [...a.querySelectorAll("[data-archive-record]")], v = [...a.querySelectorAll("[data-transfer]")], d = a.querySelector(".request-collection"), h = a.querySelector(".request-viewport"), g = a.querySelector(".request-emitter"), S = a.querySelector(".request-camera"), b = a.querySelector("[data-request-status]"), $ = a.querySelector("[data-request-phase]"), q = a.querySelector("[data-request-pass]");
  let l = 0, f = 1, o = 0, r = !t.reduced, u = !1, m = "", w = "", x = t.paused, M = t.reduced;
  function E() {
    var Q;
    const z = pe[l].end, T = ((Q = pe[l - 1]) == null ? void 0 : Q.end) ?? 0, O = o >= oa, B = Math.min(z - T, Math.max(0, 1 + Math.floor((o - gt) / bt))), H = T + B, D = O ? "all" : "pool", P = r && !x, V = `${D}-${P}-${f}-${u}-${M}-${r}`;
    V !== w && (w = V, S.dataset.focus = P ? D : "all", a.dataset.playing = String(P), i.disabled = M || u, c.disabled = M, i.textContent = r ? "Pause" : "Play", q.textContent = M ? "Reduced motion" : u ? `Complete · ${qe} passes` : `Pass ${f} / ${qe}`);
    const Y = `${l}-${H}-${O}-${s.value}-${u}`;
    if (Y !== m) {
      m = Y, n.value = String(l + 1), a.querySelector("[data-request-number]").textContent = `${l + 1} / ${pe.length}`, a.querySelector("[data-request-window-label]").textContent = `${s.value} blocks`, a.querySelector("[data-request-goal]").textContent = pe[l].label, a.querySelector("[data-request-incoming]").textContent = `+${z - T} this round`, a.querySelector("[data-request-stored]").textContent = `${H} stored`, $.textContent = O ? `Context for request ${l + 1}` : `Collecting for request ${l + 1}`;
      const y = a.querySelector("[data-request-context]");
      y.textContent = !O && l > 0 ? `Pools show request ${l} until collection ends` : "Stable prefix + current observation in every request", k.forEach((N, G) => {
        N.dataset.stored = String(G < H), N.setAttribute("aria-label", `${G + 1}. ${he[G].modality}. ${he[G].title}. ${G < H ? "Stored in memory pool" : "Awaiting arrival"}`);
      });
      const C = he.slice(0, O ? z : T), I = [new Set(C.map((N) => N.id)), new Set(C.slice(-s.valueAsNumber).map((N) => N.id)), sa(C)];
      p.forEach((N, G) => {
        const ie = I[G];
        N.querySelector("[data-request-coverage]").textContent = `${ie.size} / ${C.length} blocks`, N.querySelectorAll("[data-record]").forEach((ee, te) => {
          const X = te >= C.length ? "pending" : ie.has(te) ? "included" : "omitted";
          ee.dataset.status = X;
          const oe = he[te], ae = `${te + 1}. ${oe.modality}. ${oe.title}. Score ${oe.value.toFixed(2)}. ${X === "included" ? "Included in context" : X === "omitted" ? "Outside the current context" : "Awaiting selection"}`;
          ee.setAttribute("aria-label", ae), ee.title = ae;
        }), N.querySelector("[data-request-channels]").innerHTML = pt.map((ee) => {
          const te = C.filter((ae) => ae.modality === ee), X = te.reduce((ae, Ke) => ae + Ke.value, 0), oe = te.filter((ae) => ie.has(ae.id)).reduce((ae, Ke) => ae + Ke.value, 0);
          return `<div><dt>${ee}</dt><dd>${X ? `${Math.round(100 * oe / X)}%` : "—"}</dd></div>`;
        }).join("");
      }), O && (b.textContent = `Request ${l + 1}. Full keeps ${I[0].size} blocks. Sliding Window keeps ${I[1].size}. NC selects ${I[2].size}.${u ? ` ${qe} passes complete.` : ""}`);
    }
    if (M || H === z) {
      v.forEach((y) => {
        y.hidden || (y.hidden = !0);
      });
      return;
    }
    const A = d.getBoundingClientRect(), L = A.width / d.offsetWidth || 1, R = g.getBoundingClientRect(), K = R.left + R.width / 2, _ = R.top + R.height / 2;
    v.forEach((y, C) => {
      const I = (o - (C - T) * bt) / gt;
      if (y.hidden = C < T || C >= z || I < 0 || I >= 1, y.hidden) return;
      const N = k[C].getBoundingClientRect(), G = 1 - Math.pow(1 - vt(I), 3), ie = (K - A.left + (N.left + N.width / 2 - K) * G) / L, ee = (_ - A.top + (N.top + N.height / 2 - _) * G) / L - Math.sin(I * Math.PI) * 22;
      y.style.transform = `translate(${ie}px, ${ee}px) translate(-50%, -50%) scale(${1 - I * 0.25})`, y.style.opacity = String(vt(I * 8));
    });
  }
  function j() {
    l = 0, f = 1, o = 0, u = !1, r = !0, E(), t.refresh();
  }
  n.addEventListener("input", () => {
    l = n.valueAsNumber - 1, o = ke, r = !1, u = !1, E();
  }), s.addEventListener("input", E), c.addEventListener("click", j), i.addEventListener("click", () => {
    r = !r, E(), t.refresh();
  }), M && (o = ke), E(), t.watch(h, (z, T) => {
    (!r || !T) && t.paused === x && t.reduced === M || (t.reduced && !M && (r = !1, o = ke), x = t.paused, M = t.reduced, r && T && (o += T, o >= ke && (l < pe.length - 1 ? (l++, o = 0) : f < qe ? (f++, l = 0, o = 0) : (o = ke, r = !1, u = !0))), E());
  });
}
const Ft = `
  <div class="replay-video-retry" data-video-retry hidden>
    <p class="replay-note" role="status">A recording could not load.</p>
    <button class="button" type="button">Reload video</button>
  </div>`;
function jt(e, t, a) {
  const n = e.querySelector("[data-video-retry]");
  function s() {
    n.hidden = !t.some((i) => i.error);
  }
  t.forEach((i) => {
    i.addEventListener("error", () => {
      a(), s();
    }), i.addEventListener("loadedmetadata", s);
  }), n.querySelector("button").addEventListener("click", () => {
    a();
    const i = String(Date.now());
    for (const c of t.filter((p) => p.error)) {
      const p = new URL(c.src);
      p.searchParams.set("reload", i), c.preload = "metadata", c.src = p.href;
    }
    s();
  }), s();
}
const ot = 208, nt = 122, la = 65, ca = 48, me = 8, da = Array.from(
  { length: Math.ceil(nt / me) },
  (e, t) => Array.from({ length: ot / me }, (a, n) => {
    const s = n * me, i = t * me, c = (t * 37 + n * 17) % 43 / 42;
    return {
      x: s,
      y: i,
      height: Math.min(me, nt - i),
      delay: (1 - s / ot) * 0.26 + c * 0.18,
      driftX: 12 + c * 51,
      driftY: -14 - (t * 19 + n * 29) % 34,
      spark: (t * 3 + n * 7) % 13 === 0
    };
  })
).flat();
function Fe(e, t, a) {
  const n = e.getContext("2d");
  n.clearRect(0, 0, e.width, e.height), n.fillStyle = "#7fe9d6";
  const s = (t instanceof HTMLImageElement ? t.naturalWidth : t.width) / ot, i = (t instanceof HTMLImageElement ? t.naturalHeight : t.height) / nt;
  for (const c of da) {
    const p = Math.max(0, (a - c.delay) / (1 - c.delay)), k = p * (0.55 + p * 0.45), v = Math.round(la + c.x + c.driftX * k), d = Math.round(ca + c.y + c.driftY * k), h = 1 - 0.7 * p;
    n.globalAlpha = 1 - p, n.drawImage(t, c.x * s, c.y * i, me * s, c.height * i, v, d, Math.ceil(me * h), Math.ceil(c.height * h)), c.spark && p > 0.06 && (n.globalAlpha = (1 - p) * 0.55, n.fillRect(v, d, Math.ceil(4 * h), Math.ceil(4 * h)));
  }
  n.globalAlpha = 1;
}
const $t = { pending: "Not yet observed", kept: "Included in model input", dropped: "Not included in model input", current: "Latest action, included in model input" };
function ua(e, t, a, n) {
  return `<section class="memory-flow-method" aria-labelledby="replay-memory-${a}">
    <header><h4 id="replay-memory-${a}">${t}</h4><span class="memory-flow-budget"></span><span class="memory-flow-count"></span></header>
    <div class="memory-flow-board" data-phase="timeline">
      <ol class="memory-flow-grid" aria-label="Sampled visual observations in action order">${e.steps.map((s) => `<li class="memory-flow-record" data-state="pending">
        <div class="memory-flow-slot"><img src="${n(s)}" width="208" height="122" alt=""><canvas width="338" height="218" aria-hidden="true" hidden></canvas></div>
        <span class="replay-memory-label">Step ${s}</span></li>`).join("")}</ol>
      <div class="memory-flow-stack" aria-hidden="true" hidden><div class="memory-flow-deck"></div></div>
    </div></section>`;
}
function pa(e, t) {
  const a = e.querySelector(".memory-flow-board"), n = e.querySelector(".memory-flow-stack"), s = e.querySelector(".memory-flow-deck"), i = e.querySelector(".memory-flow-count"), c = e.querySelector(".memory-flow-budget"), p = [...e.querySelectorAll(".memory-flow-record")].map((g) => ({ element: g, image: g.querySelector("img"), canvas: g.querySelector("canvas"), state: "pending" }));
  let k = -1, v = !1, d = 0;
  function h() {
    cancelAnimationFrame(d), p.forEach(({ element: g, canvas: S }) => {
      S.hidden = !0, g.classList.remove("is-dissolving");
    });
  }
  return (g, S, b, $, q, l) => {
    if (k === g && v === $ && !l) return;
    h();
    const f = a.getBoundingClientRect();
    q && (q = f.bottom > 0 && f.top < innerHeight);
    const o = t.requests[g - 1], r = [], u = [];
    if (p.forEach((m, w) => {
      const x = t.steps[w], M = (o == null ? void 0 : o.states[w]) ?? "pending", E = M === "kept" && x === S && !$ ? "current" : M;
      E === "dropped" && (m.state === "kept" || m.state === "current") && m.image.naturalWidth && r.push(m), (E === "kept" || E === "current") && u.push(m), m.state = E, m.element.dataset.state = E, m.element.setAttribute("aria-label", `Action ${x} · ${$t[E]}`), m.element.title = $t[E];
    }), c.textContent = b === void 0 ? "—" : `${b.toLocaleString("en-US")} input tokens`, i.textContent = o ? `${o.images} / ${o.candidates} images sent · ${u.length} / ${p.length} sample cards included` : "Waiting for first request", n.hidden = !$ || !u.length, $ && u.length && !v) {
      const m = s.getBoundingClientRect();
      s.replaceChildren(...u.map(({ image: w }, x) => {
        const M = document.createElement("img");
        M.className = "memory-flow-layer", M.src = w.src, M.alt = "";
        const E = x - (u.length - 1) / 2;
        if (M.style.setProperty("--pile-layer", String(u.length - x)), M.style.setProperty("--pile-rest", `translate(${E * 7}px, ${E * 3}px) rotate(${E * 2}deg)`), q && m.width) {
          const j = w.getBoundingClientRect();
          M.style.setProperty("--pile-start", `translate(${j.left - m.left}px, ${j.top - m.top}px) scale(${j.width / m.width})`), M.style.setProperty("--pile-delay", `${x * 35}ms`), M.classList.add("memory-flow-layer-in");
        }
        return M;
      }));
    } else $ || s.replaceChildren();
    if (a.dataset.phase = n.hidden ? "timeline" : "stack", q && !$ && g > k && r.length) {
      const m = performance.now();
      for (const { element: x, canvas: M, image: E } of r)
        x.classList.add("is-dissolving"), Fe(M, E, 0), M.hidden = !1;
      const w = (x) => {
        const M = (x - m) / 520;
        if (M >= 1) {
          h();
          return;
        }
        for (const { canvas: E, image: j } of r) Fe(E, j, M);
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
  return e.map((n, s) => a = {
    time: t[s],
    requests: s + 1,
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
  const n = e.querySelector("canvas"), s = n.getContext("2d"), i = [...e.querySelectorAll("[data-log-metric]")], c = e.querySelector(".replay-log-plot"), p = e.querySelector(".replay-log-legend"), k = matchMedia("(prefers-reduced-motion: reduce)");
  p.innerHTML = t.map((o) => `<div style="--run-color:${o.color}"><span>${o.name}</span><strong></strong><small></small></div>`).join("");
  const v = [...p.querySelectorAll("div")].map((o) => ({
    element: o,
    value: o.querySelector("strong"),
    caption: o.querySelector("small")
  }));
  let d = a, h = a, g = 0, S, b = t.map(() => 0), $ = t.map(() => !0);
  const q = Math.max(...t.map((o) => o.duration));
  function l() {
    const o = t.map((A, L) => ga(A.points, b[L]));
    if (v.forEach(({ element: A, value: L, caption: R }, K) => {
      A.hidden = !$[K];
      const _ = o[K];
      A.dataset.requests = String(_.requests), A.dataset.time = b[K].toFixed(2), L.textContent = d === "latency" ? `${_.latency.toFixed(2)} s` : `${fa.format(_[d])} tokens`, R.textContent = `${_.requests} requests · ${wt(b[K], !0)}`;
    }), !s || n.clientWidth === 0) return;
    const r = n.clientWidth, u = n.clientHeight, m = window.devicePixelRatio || 1, w = [Math.round(r * m), Math.round(u * m)];
    (n.width !== w[0] || n.height !== w[1]) && (n.width = w[0], n.height = w[1]), s.setTransform(m, 0, 0, m, 0, 0), s.clearRect(0, 0, r, u);
    const x = getComputedStyle(e), M = x.getPropertyValue("--muted").trim() || "#a5a6ba", E = x.getPropertyValue("--line-strong").trim() || "#4a4d62", j = 16, z = u - 45, T = 52, O = r - 15, B = Math.max(1, ...t.map((A) => {
      var L;
      return ((L = A.points.at(-1)) == null ? void 0 : L[d]) ?? 0;
    })), H = (A) => T + (O - T) * A / q, D = (A) => z - (z - j) * A / B;
    s.font = "11px ui-monospace, monospace", s.textBaseline = "middle", s.fillStyle = M, s.strokeStyle = E, s.lineWidth = 1, s.textAlign = "right";
    for (let A = 0; A <= 4; A++) {
      const L = B * A / 4, R = D(L);
      s.beginPath(), s.moveTo(T, R), s.lineTo(O, R), s.stroke(), s.fillText(ha.format(L), T - 8, R);
    }
    s.textAlign = "center";
    const P = r < 420 ? 2 : 4;
    for (let A = 0; A <= P; A++) {
      const L = q * A / P;
      s.fillText(wt(L), H(L), z + 14);
    }
    s.fillText("Video time", (T + O) / 2, z + 32);
    function V(A) {
      s.beginPath(), s.moveTo(H(A), j), s.lineTo(H(A), z), s.stroke();
    }
    t.forEach((A, L) => {
      if (!$[L]) return;
      const R = Math.max(0, Math.min(b[L], A.duration));
      s.strokeStyle = A.color, s.fillStyle = A.color, s.globalAlpha = 0.33, s.lineWidth = 1, s.setLineDash([3, 4]);
      for (const K of A.cuts ?? []) K <= R && V(K);
      s.setLineDash([]), s.globalAlpha = 0.65, V(R), s.globalAlpha = 1, Y(A, R), s.beginPath(), s.arc(H(R), D(o[L][d]), 4, 0, 2 * Math.PI), s.fill();
    });
    function Y(A, L) {
      var K, _;
      let R = 0;
      s.lineWidth = 2, s.beginPath(), s.moveTo(T, D(((K = A.points[0]) == null ? void 0 : K.time) === 0 ? A.points[0][d] : 0)), ((_ = A.points[0]) == null ? void 0 : _.time) === 0 && (R = A.points[0][d]);
      for (const Q of A.points) {
        if (Q.time > L + 1e-3) break;
        s.lineTo(H(Math.min(Q.time, L)), D(R)), R = Q[d], s.lineTo(H(Math.min(Q.time, L)), D(R));
      }
      s.lineTo(H(L), D(R)), s.stroke();
    }
  }
  async function f(o, r = !0) {
    var m;
    const u = ++g;
    if (h = o, S == null || S.cancel(), S = void 0, i.forEach((w) => w.setAttribute("aria-pressed", String(w.dataset.logMetric === o))), o === d || !r || k.matches || typeof c.animate != "function" || ((m = document.querySelector("#motion-toggle")) == null ? void 0 : m.getAttribute("aria-pressed")) === "true") {
      d = o, l();
      return;
    }
    try {
      if (S = c.animate([
        { opacity: 1, transform: "translateY(0)" },
        { opacity: 0, transform: "translateY(-8px)" }
      ], { duration: 120, easing: "ease-in", fill: "forwards" }), await S.finished, u !== g) return;
      d = o, l(), S.cancel(), S = c.animate([
        { opacity: 0, transform: "translateY(10px)" },
        { opacity: 1, transform: "translateY(0)" }
      ], { duration: 220, easing: "cubic-bezier(.16,1,.3,1)" }), await S.finished;
    } catch {
      if (u !== g) return;
      d = o, l();
    }
    u === g && (S == null || S.cancel(), S = void 0);
  }
  return i.forEach((o) => o.addEventListener("click", () => {
    f(o.dataset.logMetric);
  })), k.addEventListener("change", () => {
    f(h, !1);
  }), typeof ResizeObserver < "u" && new ResizeObserver(l).observe(n), f(d, !1), (o, r = $) => {
    b = o, $ = r, l();
  };
}
function ga(e, t) {
  for (let a = e.length - 1; a >= 0; a--)
    if (e[a].time <= t + 1e-3) return e[a];
  return Bt;
}
const de = ["Full History", "NC"], rt = new Intl.NumberFormat("en-US"), kt = (e) => `${e.toFixed(2)} s`, Ge = (e) => e === null ? "Not reported" : rt.format(e), Ue = (e, t) => e.requests.reduce((a, n) => a + (n[t] ?? 0), 0), it = {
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
}, Ee = (e) => {
  const t = Math.floor(e * 10 + 1e-3);
  return `${Math.floor(t / 600)}:${(t % 600 / 10).toFixed(1).padStart(4, "0")}`;
}, ba = (e) => `${Math.floor(e / 60)}:${String(Math.floor(e % 60)).padStart(2, "0")}`;
async function va(e, t) {
  const { title: a, eyebrow: n, chapters: s } = it[t], i = t.startsWith("robocasa") ? "latency" : "input", c = `./assets/replays/${t}/`, [p, k, v] = await Promise.all([fetch(`${c}episode.json`), fetch(`${c}frame-map.json`), fetch(`${c}memory.json`)]);
  if (!p.ok || !k.ok || !v.ok) throw new Error("Could not load the local replay data.");
  const d = await p.json(), h = await k.json(), g = await v.json(), S = d.runs.map((y) => h[y.mode]), b = S.map(({ fps: y, endFrames: C }) => C[C.length - 1] / y), $ = Math.max(...b), q = d.runs.reduce((y, C) => y + C.requests.length, 0), l = d.runs.map((y) => y.requests.filter((C) => C.input !== null).length), f = d.runs.some((y, C) => l[C] < y.requests.length), o = S.some((y) => y.alignment === "estimated");
  e.innerHTML = `
    <div class="panel replay-panel">
      <header class="experiment-case-heading"><p class="eyebrow">${n}</p>
      <h3 id="${t}-title">${a}</h3><p data-instruction></p>${d.model ? `<p class="replay-note">Model · ${d.model}</p>` : ""}</header>
      <div class="experiment-layout">
      <div class="experiment-media">
      <div class="pixel-vessels replay-sim-pair">${d.runs.map((y, C) => `<figure class="pixel-vessel pixel-vessel-${C}">
        <figcaption><span class="pixel-key" aria-hidden="true"></span><strong>${de[C]}</strong></figcaption>
        <video muted playsinline preload="metadata" aria-label="${de[C]} simulation recording" poster="${c}${C === 0 ? "cover" : "nc-cover"}.webp" src="${c}${y.mode}.mp4"></video>
        <p class="pixel-state" data-video-state></p>
      </figure>`).join("")}</div>
      <div class="replay-scrub"><button class="button replay-play" id="${t}-stats-play" type="button" aria-label="播放" aria-pressed="false" disabled></button><label for="${t}-time"><output id="${t}-clock">0:00.0 / ${Ee($)}</output></label><input id="${t}-time" type="range" min="0" max="${$}" step="0.05" value="0" aria-label="播放进度" disabled></div>
      <p class="replay-note" data-sync-error role="status" hidden></p>
      ${Ft}
      </div>
      <div class="experiment-log">
      ${Ot}
      <p class="replay-note">${o ? "Estimated video alignment. Unreported internal action frames are fitted to each recording’s length. " : ""}Requests are grouped at the end of their logged action. Setup requests appear at 0:00. Token counts and summed model request latency come from the request logs. The recordings omit model waiting time.</p>
      ${f ? `<p class="replay-note">Token usage reported: ${d.runs.map((y, C) => `${de[C]} ${l[C]}/${y.requests.length}`).join(" · ")}. Latency includes all requests.</p>` : ""}
      </div>
      </div>
      <div class="replay-options">
      <details class="replay-more"><summary>Explore memory over time and replay checkpoints</summary>
      <section class="memory-flow replay-memory" aria-labelledby="${t}-memory-title">
        <header class="memory-flow-header"><h3 id="${t}-memory-title">Memory over time</h3><span class="replay-tag">Synced to the video above</span></header>
        <p class="replay-note">Up to 12 sampled image groups per run, labeled by the action where they first appear in the request log. A card stays visible when the current request includes an image from that group. Omitted cards dissolve, and the final request’s retained groups form a stack. Thumbnails use corresponding video stills.</p>
        <ul class="replay-memory-key"><li>◇ Not yet observed</li><li>▣ Included</li><li>▧ Not included</li></ul>
        <div class="memory-flow-methods">${d.runs.map((y, C) => ua(g[y.mode], de[C], `${t}-${C}`, (I) => `${c}${y.mode}-obs-${I}.jpg`)).join("")}</div>
        <p class="replay-note">The token badge shows the current request. The chart above shows cumulative usage.</p>
      </section>
      <div class="replay-head replay-history"><div><p class="eyebrow">Task History</p><h3>Jump to a recorded moment</h3></div><span class="replay-tag">Full History thumbnails · shared video clock</span></div>
      <div class="replay-frames">${s.map((y, C) => `<button type="button" data-chapter="${y}" aria-pressed="${C === 0}" disabled><img width="256" height="256" src="${c}frame-${y}.jpg" alt="" loading="lazy"><span>${y === 0 ? "Initial scene" : C === s.length - 1 ? "Final scene" : `Checkpoint ${String(C).padStart(2, "0")}`} <b>${ba(y)}</b></span></button>`).join("")}</div>
      </details>
      <details><summary id="${t}-request-log">View request data (${q} rows)</summary><div class="cost-scroll" role="region" aria-label="Request data" tabindex="0">
      <table class="cost-table"><thead><tr>${["Run", "Request", "Latest action", o ? "Estimated video time" : "Video time", "Input tokens", "Cached input", "Output tokens", "Latency"].map((y) => `<th scope="col">${y}</th>`).join("")}</tr></thead><tbody>${d.runs.map((y, C) => y.requests.map((I, N) => `<tr><th scope="row">${de[C]}</th><td>${N + 1}</td><td>${I.step ?? "—"}</td><td>${I.step === null ? "Setup" : `${(S[C].endFrames[I.step] / S[C].fps).toFixed(2)} s`}</td><td>${Ge(I.input)}</td><td>${Ge(I.cached)}</td><td>${Ge(I.output)}</td><td>${kt(I.latency)}</td></tr>`).join("")).join("")}</tbody></table></div></details>
      <details><summary>Episode totals</summary>
      <div class="cost-scroll" role="region" aria-label="Episode totals" tabindex="0"><table class="cost-table"><thead><tr><th scope="col">Metric</th>${de.map((y) => `<th scope="col">${y}</th>`).join("")}</tr></thead><tbody>${[
    ["Task outcome", ...d.runs.map((y) => y.success ? "Success" : "Failure")],
    ["Robot actions", ...d.runs.map((y) => y.steps)],
    ["Model requests", ...d.runs.map((y) => y.requests.length)],
    ["Total input tokens (incl. cached)", ...d.runs.map((y) => rt.format(Ue(y, "input")))],
    ["Total cached input tokens", ...d.runs.map((y) => rt.format(Ue(y, "cached")))],
    ["Summed model request latency", ...d.runs.map((y) => kt(Ue(y, "latency")))],
    ...d.runs.every((y) => y.elapsed !== void 0) ? [["Total run elapsed", ...d.runs.map((y) => `${y.elapsed.toFixed(1)} s`)]] : [],
    ["Task wall-clock duration", ...d.runs.map((y) => `${y.duration.toFixed(2)} s`)]
  ].map(([y, C, I]) => `<tr><th scope="row">${y}</th><td>${C}</td><td>${I}</td></tr>`).join("")}</tbody></table></div>
      <p class="replay-note">Both runs start with the same task and seed. Totals reflect each run’s request count and usage per request.</p>
      </details>
      </div>
    </div>`, e.querySelector("[data-instruction]").textContent = d.task;
  const r = [...e.querySelectorAll("video")], u = r[b.indexOf($)], m = [...e.querySelectorAll("[data-chapter]")], w = e.querySelector(`#${t}-time`), x = e.querySelector(`#${t}-clock`), M = e.querySelector(`#${t}-stats-play`), E = e.querySelector("[data-sync-error]"), j = [...e.querySelectorAll("[data-video-state]")], z = [...e.querySelectorAll(".replay-memory .memory-flow-method")].map((y, C) => pa(y, g[d.runs[C].mode])), T = window.matchMedia("(prefers-reduced-motion: reduce)"), O = document.querySelector("#motion-toggle"), B = S.map((y) => y.endFrames.map((C) => C / y.fps)), H = d.runs.map((y, C) => y.requests.map((I) => I.step === null ? 0 : B[C][I.step])), D = Ht(e.querySelector(".replay-log-chart"), d.runs.map((y, C) => ({
    name: de[C],
    color: C === 0 ? "#646158" : "#346b59",
    duration: b[C],
    points: ya(y.requests, H[C])
  })), i);
  let P = 0, V = !1, Y = 0;
  function A(y = !1, C = !1) {
    w.value = String(P), x.value = `${Ee(P)} / ${Ee($)}`, M.setAttribute("aria-pressed", String(V)), M.setAttribute("aria-label", V ? "暂停" : P >= $ ? "重新播放" : "播放");
    const I = s.filter((N) => N <= P + 1e-3).length - 1;
    m.forEach((N, G) => N.setAttribute("aria-pressed", String(G === I))), D(b.map((N) => Math.min(P, N))), d.runs.forEach((N, G) => {
      const ie = H[G].filter((oe) => oe <= P + 1e-3).length, ee = B[G].filter((oe) => oe <= P + 1e-3).length - 1, te = P >= b[G], X = N.requests[ie - 1];
      z[G](ie, (X == null ? void 0 : X.step) ?? null, (X == null ? void 0 : X.input) ?? void 0, te, y && !T.matches && (O == null ? void 0 : O.getAttribute("aria-pressed")) !== "true", C || !y), j[G].textContent = te ? `Final frame · ${Ee(b[G])}` : `${ee} / ${N.steps} actions completed`;
    });
  }
  function L() {
    Y++, V = !1, r.forEach((y) => y.pause());
  }
  function R(y) {
    L(), P = Math.max(0, Math.min(y, $)), r.forEach((C, I) => {
      C.currentTime = Math.min(P, b[I]);
    }), A(!1, !0);
  }
  function K(y) {
    E.hidden = !1, E.textContent = y;
  }
  function _(y) {
    M.disabled = w.disabled = !y, m.forEach((C) => {
      C.disabled = !y;
    });
  }
  M.addEventListener("click", async () => {
    if (V) {
      P = u.currentTime, R(P);
      return;
    }
    P >= $ ? R(0) : R(P), E.hidden = !0;
    const y = Y;
    V = !0, A();
    try {
      await Promise.all(r.map((C, I) => P < b[I] ? C.play() : Promise.resolve()));
    } catch {
      y === Y && (L(), A(), K("Playback could not start. Try playing again."));
    }
  }), u.addEventListener("timeupdate", () => {
    V && (P = u.currentTime, r.forEach((y, C) => {
      y !== u && (P >= b[C] ? (y.paused || y.pause(), y.currentTime !== b[C] && (y.currentTime = b[C])) : !y.seeking && Math.abs(y.currentTime - P) > 0.15 && (y.currentTime = P));
    }), A(!0));
  }), u.addEventListener("ended", () => {
    V && (L(), P = $, A(!0, !0));
  });
  function Q() {
    if (!r.some((y) => y.readyState < 1)) {
      if (r.some((y, C) => Math.abs(y.duration - b[C]) >= 0.05)) {
        K("The recording lengths do not match the local action frame map.");
        return;
      }
      E.hidden = !0, _(!0), P > 0 && R(P);
    }
  }
  return r.forEach((y) => y.addEventListener("loadedmetadata", Q)), jt(e, r, () => {
    L(), _(!1), E.hidden = !0, A();
  }), w.addEventListener("input", () => R(w.valueAsNumber)), m.forEach((y) => y.addEventListener("click", () => R(Number(y.dataset.chapter)))), T.addEventListener("change", () => A()), O == null || O.addEventListener("click", () => {
    O.getAttribute("aria-pressed") === "true" && V && R(u.currentTime);
  }), document.addEventListener("visibilitychange", () => {
    document.hidden && V && R(u.currentTime);
  }), A(), Q(), {
    stop: () => {
      V && R(u.currentTime);
    }
  };
}
const je = {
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
  const t = je[e], a = `./assets/replays/${e}/`, n = zt.slice(0, t.durations.length), s = e === "real-robot";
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
          <video controls muted playsinline preload="metadata" poster="${a}${i.file === "nc" ? "cover" : "full-cover"}.webp" aria-label="${i.name} · ${t.label}${s ? " excerpt" : " continuous recording"}" src="${a}${i.file}.mp4"></video>
        </figure>`).join("")}
      </div>
      <div class="replay-scrub"><button class="button replay-play" type="button" data-play-both aria-label="播放" aria-pressed="false"></button></div>
      <p class="replay-note" data-playback-error role="status" hidden>播放失败，请重试。</p>
      ${Ft}
      ${s ? `<div class="replay-frames real-replay-cues" role="group" aria-label="Jump to an action">
        ${lt.map((i, c) => `<button type="button" aria-pressed="${c === 0}"><img src="${a}${i.image}" width="320" height="180" loading="lazy" alt=""><span>${i.name}</span></button>`).join("")}
      </div>` : ""}
      <p class="real-replay-note">${s ? "Edited excerpts at original speed. Cuts skip intervening portions of each recording." : "Continuous chapter at original speed."}</p>
    </div>
    <div class="experiment-log">
      <div data-robot-log><p role="status">Loading request log…</p></div>
      <p class="replay-note">${s ? "Log times are approximately aligned to the original recording. Dashed lines mark cuts. The totals include recorded requests before and between the excerpts." : "Log times are approximately aligned to the recording. Cumulative totals include requests before this chapter. Each comparison starts at the same subtask in its own run."}</p>
      <p class="replay-note" data-usage-note hidden></p>
    </div>
    </div>
  </div>`;
}
function wa(e, t = "real-robot") {
  e.innerHTML = $a(t);
  const a = `./assets/replays/${t}/`, n = zt.slice(0, je[t].durations.length), s = e.querySelector(".real-replay"), i = [...s.querySelectorAll("video")], c = s.querySelector("[data-play-both]"), p = s.querySelector("[data-playback-error]"), k = [...s.querySelectorAll(".real-replay-cues button")];
  let v = 0, d = 0, h;
  function g() {
    h == null || h(i.map((f) => f.currentTime));
  }
  function S(f) {
    d = f, k.forEach((o, r) => o.setAttribute("aria-pressed", String(r === f)));
  }
  function b(f) {
    const o = i[f];
    o.preload = "metadata", o.currentTime = t === "real-robot" ? lt[d].times[f] : 0, g();
  }
  function $() {
    v++, i.forEach((f) => f.pause()), q();
  }
  k.forEach((f, o) => f.addEventListener("click", () => {
    $(), S(o), i.forEach((r, u) => b(u));
  }));
  function q() {
    const f = i.some((o) => !o.paused && !o.ended);
    c.setAttribute("aria-pressed", String(f)), c.setAttribute("aria-label", f ? "暂停" : i.every((o) => o.ended) ? "重新播放" : "播放");
  }
  c.addEventListener("click", async () => {
    if (c.getAttribute("aria-pressed") === "true") {
      $();
      return;
    }
    i.every((o) => o.ended) && i.forEach((o, r) => b(r)), p.hidden = !0, c.setAttribute("aria-pressed", "true"), c.setAttribute("aria-label", "暂停");
    const f = ++v;
    try {
      await Promise.all(i.filter((o) => !o.ended).map((o) => o.play()));
    } catch {
      f === v && ($(), p.hidden = !1);
    }
    f === v && q();
  }), i.forEach((f, o) => {
    for (const r of ["play", "pause", "ended"]) f.addEventListener(r, q);
    for (const r of ["loadedmetadata", "seeking", "seeked", "ended"]) f.addEventListener(r, g);
    f.addEventListener("timeupdate", () => {
      if (g(), t !== "real-robot" || o !== 0 || f.seeking) return;
      const r = lt.reduce((u, m, w) => m.times[o] <= f.currentTime ? w : u, 0);
      r !== d && S(r);
    });
  }), jt(e, i, $);
  const l = e.querySelector("[data-robot-log]");
  return fetch(`${a}request-log.json`).then(async (f) => {
    if (!f.ok) throw new Error("Could not load robot request log");
    const o = await f.json();
    l.innerHTML = Ot, h = Ht(l.querySelector(".replay-log-chart"), n.map((m) => ({
      name: m.name,
      color: m.color,
      ...o.runs[m.file]
    })));
    const r = n.filter((m) => o.runs[m.file].missingUsageRequests), u = e.querySelector("[data-usage-note]");
    u.hidden = r.length === 0, u.textContent = r.map((m) => `${m.name} has ${o.runs[m.file].missingUsageRequests} earlier requests with unreported token usage.`).join(" ") + " Token totals sum reported usage. Latency includes every request.", g();
  }).catch(() => {
    l.innerHTML = '<p role="status">The request log could not load. Refresh the page to retry.</p>';
  }), document.addEventListener("visibilitychange", () => {
    document.hidden && $();
  }), $;
}
const re = [
  ...Object.keys(it).map((e) => ({
    id: e,
    kind: "Simulation",
    label: it[e].label,
    coverSize: [256, 256]
  })),
  ...Object.keys(je).map((e) => ({
    id: e,
    kind: "Real robot",
    label: je[e].label,
    coverSize: [640, 360]
  }))
];
function Ye(e) {
  var t;
  return ((t = re.map(({ id: a }, n) => ({ id: a, index: n })).sort((a, n) => n.id.length - a.id.length).find(({ id: a }) => e === a || e.startsWith(`${a}-`))) == null ? void 0 : t.index) ?? -1;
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
          <output data-playlist-position aria-live="polite">1 / ${re.length}</output>
          <div class="experiment-scroll-controls" role="group" aria-label="Scroll recordings">
            <button type="button" data-playlist-scroll="-1" aria-label="Scroll to earlier recordings" aria-controls="experiment-tabs"><span aria-hidden="true">↑</span></button>
            <button type="button" data-playlist-scroll="1" aria-label="Scroll to later recordings" aria-controls="experiment-tabs"><span aria-hidden="true">↓</span></button>
          </div>
        </div>
        <div class="experiment-tabs" id="experiment-tabs" role="tablist" aria-label="Experiment recordings">
          ${re.map(({ id: e, kind: t, label: a, coverSize: [n, s] }, i) => `
            <button class="experiment-tab" id="${e}-tab" type="button" role="tab" aria-controls="${e}" aria-selected="${i === 0}" tabindex="${i === 0 ? 0 : -1}">
              <img src="./assets/replays/${e}/cover.webp" alt="" width="${n}" height="${s}" loading="lazy" decoding="async">
              <span class="experiment-tab-copy"><small>${t}</small><strong>${a}</strong></span>
              <span class="experiment-tab-icon" aria-hidden="true"></span>
            </button>`).join("")}
        </div>
      </aside>
      <div class="experiment-stage">
        ${re.map(({ id: e, label: t, kind: a }, n) => `<div class="experiment-panel${a === "Simulation" ? " recorded-replay" : ""}" id="${e}" role="tabpanel" aria-labelledby="${e}-tab"${n ? " hidden" : ""} tabindex="0">
          <p data-replay-loading role="status">Loading ${t} recording…</p>
        </div>`).join("")}
      </div>
    </div>
  </section>`;
function Sa(e, t) {
  const a = e.querySelector(".experiment-tabs"), n = re.map(({ id: o }) => e.querySelector(`#${o}-tab`)), s = re.map(({ id: o }) => e.querySelector(`#${o}`)), i = s.map(() => {
  }), c = s.map(() => !1), p = e.querySelector("[data-playlist-position]"), k = [...e.querySelectorAll("[data-playlist-scroll]")], v = matchMedia("(min-width: 820px)"), d = matchMedia("(prefers-reduced-motion: reduce)");
  let h = 0;
  function g() {
    const o = v.matches ? a.scrollTop : a.scrollLeft, r = v.matches ? a.scrollHeight - a.clientHeight : a.scrollWidth - a.clientWidth;
    k[0].disabled = o <= 1, k[1].disabled = o >= r - 1;
  }
  function S() {
    const o = a.getBoundingClientRect(), r = n[h].getBoundingClientRect(), u = v.matches ? r.top - o.top : r.left - o.left, m = v.matches ? r.bottom - o.bottom : r.right - o.right;
    if (u >= 2 && m <= -2) return;
    if (v.matches) {
      const x = parseFloat(getComputedStyle(a).rowGap) || 0, M = r.height + x, E = Math.max(1, Math.floor((a.clientHeight - 6 + x) / M)), j = u < 3 ? h : h - E + 1;
      a.scrollTo({ top: Math.max(0, j * M), behavior: "instant" });
      return;
    }
    const w = u < 3 ? u - 3 : m + 3;
    a.scrollBy({
      left: w,
      behavior: "instant"
    });
  }
  function b() {
    const o = parseFloat(getComputedStyle(a).rowGap) || 0;
    a.style.setProperty("--playlist-height", `${n[0].getBoundingClientRect().height * 4 + o * 3 + 6}px`), a.setAttribute("aria-orientation", v.matches ? "vertical" : "horizontal"), g(), S();
  }
  v.addEventListener("change", b), new ResizeObserver(b).observe(n[0]), a.addEventListener("scroll", g, { passive: !0 }), k.forEach((o) => o.addEventListener("click", () => {
    const r = Number(o.dataset.playlistScroll), u = parseFloat(getComputedStyle(a).rowGap) || 0, m = n[0].getBoundingClientRect().height + u, w = Math.max(1, Math.floor((a.clientHeight - 6 + u) / m));
    a.scrollBy({
      top: v.matches ? r * m * w : 0,
      left: v.matches ? 0 : r * a.clientWidth,
      behavior: d.matches ? "instant" : "smooth"
    });
  }));
  function $(o) {
    if (c[o]) return;
    c[o] = !0;
    const r = re[o], u = s[o];
    if (r.kind === "Real robot") {
      i[o] = wa(u, r.id);
      return;
    }
    va(u, r.id).then(({ stop: m }) => {
      i[o] = m, h !== o && m(), Ye(location.hash.slice(1)) === o && t();
    }).catch(() => {
      c[o] = !1, u.innerHTML = `<p role="status">The ${r.label} recording could not load.</p><button class="button" type="button">Retry loading</button>`, u.querySelector("button").addEventListener("click", () => $(o));
    });
  }
  function q(o) {
    var r;
    o !== h && ((r = i[h]) == null || r.call(i)), h = o, s.forEach((u, m) => {
      u.hidden = m !== o;
    }), n.forEach((u, m) => {
      u.setAttribute("aria-selected", String(m === o)), u.tabIndex = m === o ? 0 : -1;
    }), p.value = `${o + 1} / ${re.length}`, $(o), requestAnimationFrame(S);
  }
  n.forEach((o, r) => {
    function u(m) {
      q(m), history.replaceState(null, "", `#${re[m].id}`);
    }
    o.addEventListener("click", () => u(r)), o.addEventListener("keydown", (m) => {
      const w = m.key, x = v.matches ? "ArrowDown" : "ArrowRight", M = v.matches ? "ArrowUp" : "ArrowLeft";
      if (![x, M, "Home", "End"].includes(w)) return;
      m.preventDefault();
      const E = w === "Home" ? 0 : w === "End" ? n.length - 1 : (r + (w === x ? 1 : -1) + n.length) % n.length;
      u(E), n[E].focus({ preventScroll: !0 });
    });
  });
  function l(o) {
    const r = Ye(o);
    r >= 0 && q(r);
  }
  const f = Ye(location.hash.slice(1));
  return q(Math.max(0, f)), b(), l;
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
], _e = ["Success rate (%)", "Input tokens (k)", "Wall-clock latency (s)"];
function xa([e, t, a], n) {
  const s = n === 0 ? Number(t) - Number(e) : Number(e) - Number(t);
  return `<td>${s <= 0 ? `<strong>${e}</strong>` : e}</td>
    <td class="simulation-skim">${s >= 0 ? `<strong>${t}</strong>` : t}${a ? `<small class="simulation-change${s < 0 ? " is-decrease" : ""}">${a}</small>` : ""}</td>`;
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
        ${_e.map(() => '<colgroup span="2"></colgroup>').join("")}
        <thead>
          <tr><th scope="col" rowspan="2">Paradigm</th>${_e.map((e) => `<th scope="colgroup" colspan="2">${e}</th>`).join("")}</tr>
          <tr>${_e.map(() => '<th scope="col">Full History</th><th scope="col" class="simulation-skim">SKIM-Zero</th>').join("")}</tr>
        </thead>
        ${qa.map(({ benchmark: e, name: t, results: a }) => `<tbody>
          <tr class="simulation-suite"><th scope="rowgroup" colspan="7"><span class="simulation-suite-label"><strong>${e}</strong> · ${t}</span></th></tr>
          ${a.map(([n, ...s]) => `<tr><th scope="row">${n}</th>${s.map(xa).join("")}</tr>`).join("")}
        </tbody>`).join("")}
      </table>
    </div>
  </section>`, Pe = 16, Te = 14, Ca = Pe * Te;
function Aa(e) {
  const t = /* @__PURE__ */ new Map(), a = window.matchMedia("(prefers-reduced-motion: reduce)"), n = e.querySelector(".pixel-grid");
  let s = 0;
  return (i, c, p) => {
    var d;
    const k = Math.min(Ca, Math.floor(i / c));
    e.dataset.blocks = String(k), (!p || a.matches) && n.getAnimations({ subtree: !0 }).forEach((h) => h.cancel());
    for (let h = s - 1; h >= k; h--)
      (d = t.get(h)) == null || d.remove(), t.delete(h);
    const v = n.clientHeight;
    for (let h = s; h < k; h++) {
      const g = document.createElement("span"), S = Math.floor(h / Pe), b = h % Pe, $ = (S % 2 ? Pe - 1 - b : b) + 1;
      g.className = "pixel-grain", g.style.gridArea = `${Te - S} / ${$}`, n.append(g), t.set(h, g), p && !a.matches && g.animate([
        { translate: `0 ${-v * (Te - S) / Te}px`, opacity: 0 },
        { opacity: 1, offset: 0.25 },
        { translate: "0 0", opacity: 1 }
      ], { duration: 300 + h % 3 * 24, delay: Math.min(110, (h - s) * 12), easing: "cubic-bezier(.56,.16,.85,.55)", fill: "backwards" });
    }
    s = k;
  };
}
const se = [
  { name: "Read task", action: "Read the three destinations", memory: "Ring → A · Cube → B · Cylinder → C", key: !0 },
  { name: "Pick ring", action: "Grip and lift the ring", memory: "Ring grasped", key: !1 },
  { name: "Place ring", action: "Carry the ring to A and release", memory: "Ring in A · placement recorded", key: !1 },
  { name: "Pick cube", action: "Grip and lift the cube", memory: "Ring in A · cube grasped", key: !0 },
  { name: "Place cube", action: "Carry the cube to B and release", memory: "Cube in B · placement recorded", key: !1 },
  { name: "Pick cylinder", action: "Grip and lift the cylinder", memory: "Cube in B · cylinder grasped", key: !0 },
  { name: "Place cylinder", action: "Carry the cylinder to C and release", memory: "Cylinder in C · placement recorded", key: !1 },
  { name: "Verify placements", action: "Check all three destinations", memory: "Ring in A · Cube in B · Cylinder in C", key: !0 },
  { name: "Finish", action: "Return the gripper to rest", memory: "All three placements verified", key: !1 }
], xe = 0.8, Be = 820, Oe = 420;
function Ea(e) {
  return [2, 4, 6].filter((t) => e >= t + xe).length;
}
const Ie = ["Full History", "Sliding Window", "SKIM"], St = 7, ye = se.map((e, t) => ({
  title: e.name,
  detail: e.memory,
  focus: [[25, 16], [40, 70], [68, 48], [49, 77], [75, 61], [57, 44], [79, 75], [72, 61], [63, 58]][t]
}));
function Ve(e, t, a, n = 3) {
  return a > t ? "pending" : a === t ? "current" : e === 0 || e === 1 && a > t - n || e === 2 && se[a].key ? "kept" : "dropped";
}
const Ra = { pending: "Upcoming", current: "Current", kept: "Retained", dropped: "Dropped" };
function La(e, t, a) {
  const s = [...e.querySelector("#memory-flow").querySelectorAll("[data-flow-method]")].map((h) => ({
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
      $.classList.add("is-dissolving"), Fe(l, q, 0), l.hidden = !1;
    });
    function b($) {
      const q = ($ - S) / 920;
      if (q >= 1 || a.paused) {
        g();
        return;
      }
      h.forEach(({ image: l, canvas: f }) => Fe(f, l, q)), k = requestAnimationFrame(b);
    }
    k = requestAnimationFrame(b);
  }
  function d(h, g, S) {
    h.stack.hidden = !1;
    const b = h.deck.getBoundingClientRect();
    h.deck.replaceChildren(...g.map(($, q) => {
      const l = document.createElement("img");
      l.className = "memory-flow-layer", l.src = t[$].thumbnail, l.alt = "", l.dataset.stackRecord = String($);
      const f = q - (g.length - 1) / 2, o = q === 0 ? 0 : (q % 2 === 0 ? -1 : 1) * (2 + q * 0.45);
      if (l.style.setProperty("--pile-rest", `translate(${f * 8}px, ${f * 4}px) rotate(${o}deg)`), l.style.setProperty("--pile-layer", String(g.length - q)), S && b.width > 0) {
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
    s.forEach((l) => {
      const f = l.board.getBoundingClientRect(), o = !a.paused && f.bottom > 0 && f.top < innerHeight, r = l.records.map((m, w) => Ve(l.strategy, i, w, c)), u = r.flatMap((m, w) => m === "kept" || m === "current" ? [w] : []);
      o && b && q.push(...l.records.filter(({ image: m }, w) => r[w] === "dropped" && (l.states[w] === "kept" || l.states[w] === "current") && m.complete && m.naturalWidth > 0)), l.records.forEach(({ element: m, canvas: w }, x) => {
        const M = r[x];
        m.dataset.state = M, m.setAttribute("aria-label", `${ye[x].title} · ${(x * 3.6).toFixed(1)} s · ${Ra[M]}`), m.classList.remove("is-dissolving"), w.hidden = !0;
      }), l.states = r, l.count.textContent = p ? `${u.length} / ${l.records.length} in final stack` : `${u.length} / ${i + 1} in context`, p ? d(l, u, o && $) : (l.stack.hidden = !0, l.deck.replaceChildren()), l.board.dataset.phase = p ? "stack" : "timeline";
    }), v(q);
  };
}
const Nt = ["#ad73ff", "#ff55c8", "#43eaff"], Pa = [0, 3, 5, 7, 9, 12, 14, 16, 19], Ta = [0, 3, 19], Ia = "./assets/replays/libero/selection-frames.jpg", qt = Array.from({ length: 40 }, (e, t) => ({
  column: t % 8,
  row: Math.floor(t / 8)
})), Wt = (e) => Math.max(0, Math.min(1, e)), Me = (e) => {
  const t = Wt(e);
  return t * t * (3 - 2 * t);
}, ve = (e) => {
  const t = Math.sin(e * 127.1 + 311.7) * 43758.5453;
  return t - Math.floor(t);
}, $e = (e, t, a) => e + (t - e) * a;
function Vt({ x: e, y: t, width: a, height: n }, s) {
  return Array.from({ length: s }, (i, c) => {
    const p = c / s * (a + n) * 2;
    return p < a ? { x: e + p, y: t } : p < a + n ? { x: e + a, y: t + p - a } : p < a * 2 + n ? { x: e + a * 2 + n - p, y: t + n } : { x: e, y: t + (a + n) * 2 - p };
  });
}
const ct = Nt.map((e, t) => ({ x: 92 + t * 254, y: 480 - t * 146, width: 224, height: 140 })), Fa = ct.map((e) => Vt(e, 180)), xt = Array.from({ length: 20 }, (e, t) => {
  const a = Pa.indexOf(t), n = a % 3, s = { x: 76 + t % 4 * 216, y: 86 + Math.floor(t / 4) * 116, width: 144, height: 90 }, i = Vt(s, 60);
  return {
    index: t,
    frame: s,
    group: n,
    delay: ve(t + 8) * 0.12,
    pixels: i.map((c, p) => ({
      ...c,
      target: a < 0 ? c : Fa[n][Math.floor(a / 3) * i.length + p],
      driftX: (ve(t * i.length + p + 1) - 0.4) * 180,
      driftY: 36 + ve(t * i.length + p + 2) * 180,
      delay: ve(t * i.length + p + 3) * 0.08
    }))
  };
});
function ja(e, t, a, n, s) {
  const { index: i, frame: c, group: p } = a, k = i % 5 * 160, v = Math.floor(i / 5) * 100, d = Me((n - 0.4 - a.delay * 0.4) / 0.4), h = p >= 0, g = Ta[p] === i;
  if (s === 1 || d === 1 && !g) return;
  const S = h ? d : s;
  if (S === 0 || d === 1 && g) {
    const { x: q, y: l, width: f, height: o } = S === 0 ? c : ct[p];
    e.globalAlpha = 1, e.drawImage(t, k, v, 160, 100, q, l, f, o);
    return;
  }
  const b = ct[p] ?? c, $ = Math.sin(d * Math.PI);
  e.globalAlpha = h ? g ? 1 : 1 - d : 1 - s, qt.forEach(({ column: q, row: l }, f) => {
    const o = i * qt.length + f, r = c.x + q * c.width / 8, u = c.y + l * c.height / 5, m = b.x + (g ? q * b.width / 8 : b.width / 2), w = b.y + (g ? l * b.height / 5 : b.height / 2), x = h ? $ : s, M = (ve(o + 1) - 0.5) * 160 * x, E = (40 + ve(o + 2) * 140) * x, j = 1 - (h && g ? $ * 0.5 : S * 0.85), z = $e(c.width, b.width, d) / 8 * j, T = $e(c.height, b.height, d) / 5 * j;
    e.drawImage(
      t,
      k + q * 20,
      v + l * 20,
      20,
      20,
      Math.round($e(r, m, d) + M),
      Math.round($e(u, w, d) - E),
      z,
      T
    );
  });
}
function Ba(e, t) {
  const a = e.querySelector(".method-scroll"), n = a.querySelector(".method-sticky"), s = a.querySelector(".record-selection canvas"), i = s.getContext("2d");
  if (!i) return;
  const c = new Image();
  let p = -1;
  const k = (v) => {
    i.clearRect(0, 0, s.width, s.height);
    const d = Me((v - 0.08) / 0.2);
    if (c.naturalWidth)
      for (const h of xt) {
        const g = h.group < 0 ? Me((v - 0.14 - h.delay) / 0.24) : 0;
        ja(i, c, h, v, g);
      }
    for (const h of xt) {
      const g = h.group >= 0, S = g ? 0 : Me((v - 0.14 - h.delay) / 0.24);
      if (S !== 1) {
        i.fillStyle = g ? Nt[h.group] : "#7a739f";
        for (const b of h.pixels) {
          const $ = Me((v - 0.4 - b.delay) / 0.42), q = Math.sin($ * Math.PI), l = $e(b.x, b.target.x, $) + b.driftX * (g ? q * 0.6 : S), f = $e(b.y, b.target.y, $) - b.driftY * (g ? q : S), o = g ? 0.6 + d * 0.4 : (1 - S) * 0.65, r = g ? 2.8 + $ * 0.6 : 3.4 * (1 - S * 0.7);
          i.globalAlpha = o * 0.12, i.fillRect(Math.round(l) - 2, Math.round(f) - 2, r + 4, r + 4), i.globalAlpha = o, i.fillRect(Math.round(l), Math.round(f), r, r);
        }
      }
    }
    i.globalAlpha = 1, s.dataset.progress = v.toFixed(3);
  };
  c.addEventListener("load", () => {
    p >= 0 && k(p);
  }, { once: !0 }), c.src = Ia, t.watch(a, () => {
    if (t.paused && !t.reduced && p >= 0) return;
    const v = Number.parseFloat(getComputedStyle(n).top) || 0, d = Math.max(1, a.offsetHeight - n.offsetHeight), h = t.reduced ? 1 : Wt((v - a.getBoundingClientRect().top) / d);
    h !== p && k(h), p = h;
  });
}
const De = (e, t = 0, a = 1) => Math.max(t, Math.min(a, e)), Oa = (e) => {
  const t = De(e);
  return t * t * (3 - 2 * t);
};
function Ha(e) {
  var S;
  const t = matchMedia("(prefers-reduced-motion: reduce)"), a = e.querySelector("#motion-toggle"), n = /* @__PURE__ */ new Map();
  let s = !1, i = 0, c = 0, p = 0;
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
    return s || t.matches || document.hidden || !g;
  }
  function d() {
    i || (c = 0, i = requestAnimationFrame(k));
  }
  function h() {
    e.dataset.motion = v() ? "paused" : "running", a.textContent = s ? "Resume motion" : t.matches || !g ? "Motion reduced" : "Pause motion", a.setAttribute("aria-pressed", String(s || t.matches || !g)), a.disabled = t.matches || !g, d();
  }
  const g = typeof IntersectionObserver > "u" ? null : new IntersectionObserver((b) => {
    b.forEach(($) => {
      const q = n.get($.target);
      q && (q.visible = $.isIntersecting);
    }), d();
  }, { rootMargin: "60px 0px" });
  return a.addEventListener("click", () => {
    s = !s, h();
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
    const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
    return s - Math.floor(s);
  };
  ["context", "results"].forEach((n) => {
    const s = e.querySelector(`#${n} .section-head`), i = document.createElement("canvas");
    i.width = 360, i.height = 240, i.className = "particle-glyph", i.setAttribute("aria-hidden", "true"), s.append(i), s.classList.add("has-glyph");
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
    const d = i.getContext("2d"), h = getComputedStyle(s).getPropertyValue("--ink").trim() || "#eef0ff";
    let g = 0;
    t.watch(s, (S, b) => {
      const $ = i.getBoundingClientRect().top, q = t.reduced ? 1 : De((innerHeight * 0.95 - $) / Math.max(1, innerHeight * 0.6));
      g += (q - g) * (b ? 1 - Math.exp(-b / 0.14) : 1), d.clearRect(0, 0, 360, 240), d.fillStyle = h;
      for (let l = 0; l < 180; l++) {
        const f = a(l + Math.floor(S * 2) * 53);
        f < 0.65 || (d.globalAlpha = (0.08 + f * 0.1) * (1 - g * 0.6), d.fillRect(Math.floor(a(l) * 60) * 6, Math.floor(a(l + 9) * 40) * 6, 3, 3));
      }
      v.forEach((l, f) => {
        const o = Oa((g - l.delay) / (1 - l.delay)), r = l.x0 + (l.x - l.x0) * o, u = l.y0 + (l.y - l.y0) * o;
        d.fillStyle = f % 11 === 0 ? "#0f9d87" : h, d.globalAlpha = 0.35 + o * 0.6, d.fillRect(r, u, 1.5 + o * 2, 1.5 + o * 2), o > 0 && o < 0.95 && (d.strokeStyle = "#0f9d87", d.globalAlpha = 0.1 * Math.sin(o * Math.PI), d.beginPath(), d.moveTo(l.x0, l.y0), d.lineTo(r, u), d.stroke());
      }), d.globalAlpha = 1, i.dataset.progress = g.toFixed(2);
    });
  });
}
function Na(e, t) {
  if (typeof IntersectionObserver > "u") return;
  const a = new IntersectionObserver((n) => n.forEach((s) => {
    s.isIntersecting && (s.target.classList.add("is-revealed"), a.unobserve(s.target), s.target.matches(".results") && s.target.querySelectorAll("dd").forEach((i) => {
      const c = i.textContent, p = c.match(/^([−+]?)(\d+(?:\.\d+)?)(.*)$/);
      if (!p || c.includes("→") || t.reduced || t.paused) return;
      const k = performance.now(), v = p[2].includes(".") ? 1 : 0;
      function d(h) {
        const g = t.paused ? 1 : De((h - k) / 1100);
        i.textContent = p[1] + (Number(p[2]) * (1 - Math.pow(1 - g, 3))).toFixed(v) + p[3], g < 1 ? requestAnimationFrame(d) : i.textContent = c;
      }
      requestAnimationFrame(d);
    }));
  }), { threshold: 0.16 });
  e.querySelectorAll(".section-head h2, .results").forEach((n) => {
    if (n.matches("h2")) {
      const s = n.textContent.match(/[^.]+\.?/g) ?? [];
      n.textContent = "", s.forEach((i, c) => {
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
  const n = La(e, t, a), s = e.querySelector("#memory-image"), i = e.querySelector("#memory-glitch"), c = i.getContext("2d");
  let p = 0, k = -1;
  return s.addEventListener("load", () => {
    if (cancelAnimationFrame(p), a.reduced || a.paused) {
      i.hidden = !0;
      return;
    }
    const v = document.createElement("canvas");
    v.width = 820, v.height = 420;
    const d = v.getContext("2d");
    d.filter = "grayscale(.85) contrast(1.3) brightness(1.2)", d.drawImage(s, 0, 0, 820, 420);
    const h = d.getImageData(0, 0, 820, 420), g = new Uint8ClampedArray(h.data);
    for (let $ = 0; $ < 420; $++) for (let q = 0; q < 820; q++) {
      const l = ($ * 820 + q) * 4, f = ($ * 820 + Math.min(819, q + 4)) * 4, o = ($ * 820 + Math.max(0, q - 4)) * 4;
      h.data[l] = g[f], h.data[l + 2] = g[o + 2];
    }
    d.putImageData(h, 0, 0);
    const S = performance.now();
    i.hidden = !1;
    function b($) {
      const q = De(($ - S) / 650);
      c.clearRect(0, 0, 820, 420), c.globalAlpha = 1 - q;
      for (let l = 0; l < 420; l += 14) {
        const f = Math.sin(l * 3.1 + $ * 0.07) * 22 * (1 - q);
        c.drawImage(v, 0, l, 820, Math.min(14, 420 - l), f, l, 820, Math.min(14, 420 - l)), c.fillStyle = l % 28 === 0 ? "#7fe9d622" : "#14c9a822", c.fillRect(f, l, 820, 1);
      }
      q < 1 && !a.paused ? p = requestAnimationFrame(b) : (i.hidden = !0, c.globalAlpha = 1);
    }
    p = requestAnimationFrame(b);
  }), {
    memoryChanged(v) {
      if (v === k) return;
      k = v;
      const d = s.parentElement;
      d.classList.remove("memory-pop"), d.offsetWidth, d.classList.add("memory-pop");
    },
    syncReplay(v, d, h) {
      n(v, d, h);
    }
  };
}
function Re([e, t, a]) {
  return [412 + 118 * e + 63 * a, 291 + 15 * e + 48 * a - 109 * t, a];
}
function Va(e, t, a, n) {
  const s = Math.round(t * n), i = Math.round(a * n), c = e.createImageData(s, i), p = new Uint32Array(c.data.buffer), k = new Float32Array(p.length), v = [], d = [], h = /* @__PURE__ */ new Map();
  function g() {
    k.fill(-1 / 0), p.fill(4278912261), v.length = 0, d.length = 0;
  }
  function S(r, u, m, w) {
    const x = Math.max(0, Math.floor(Math.min(r[0], u[0], m[0]))), M = Math.max(0, Math.floor(Math.min(r[1], u[1], m[1]))), E = Math.min(s - 1, Math.ceil(Math.max(r[0], u[0], m[0]))), j = Math.min(i - 1, Math.ceil(Math.max(r[1], u[1], m[1]))), z = u[0] - r[0], T = u[1] - r[1], O = m[0] - r[0], B = m[1] - r[1], H = z * B - T * O;
    if (!(Math.abs(H) < 1e-3))
      for (let D = M; D <= j; D++) {
        const P = D + 0.5 - r[1];
        let V = D * s + x;
        for (let Y = x; Y <= E; Y++, V++) {
          const A = Y + 0.5 - r[0], L = (A * B - P * O) / H, R = (P * z - A * T) / H;
          if (L < 0 || R < 0 || L + R > 1) continue;
          const K = r[2] + L * (u[2] - r[2]) + R * (m[2] - r[2]);
          K > k[V] && (k[V] = K, p[V] = w);
        }
      }
  }
  function b(r, u) {
    let m = h.get(u);
    if (m === void 0) {
      const x = Number.parseInt(u.slice(1), 16);
      m = 4278190080 | (x & 255) << 16 | x & 65280 | x >> 16, h.set(u, m);
    }
    const w = r.map((x) => {
      const [M, E, j] = Re(x);
      return [M * n, E * n, j];
    });
    for (let x = 1; x < w.length - 1; x++)
      S(w[0], w[x], w[x + 1], m);
  }
  function $(r, u, m) {
    const w = Math.floor(r * n), x = Math.floor(u * n);
    return w >= 0 && w < s && x >= 0 && x < i && m + 0.028 >= k[x * s + w];
  }
  function q(r, u, m = 1, w = !1) {
    v.push({ points: r, tone: u, thickness: m, dashed: w });
  }
  function l(r, u, m) {
    d.push({ text: r, position: u, tone: m });
  }
  function f() {
    e.putImageData(c, 0, 0), e.lineCap = "round", e.lineJoin = "round";
    for (const { points: r, tone: u, thickness: m, dashed: w } of v) {
      const x = r.map(Re);
      e.beginPath();
      let M = !1, E = 0;
      for (let j = 1; j < x.length; j++) {
        const [z, T, O] = x[j - 1], [B, H, D] = x[j], P = Math.hypot(B - z, H - T), V = Math.max(1, Math.ceil(P * 1.35));
        for (let Y = 0; Y <= V; Y++) {
          const A = Y / V, L = z + (B - z) * A, R = T + (H - T) * A;
          (!w || (E + A * P) % 9 < 4) && $(L, R, O + (D - O) * A) ? (M ? e.lineTo(L, R) : e.moveTo(L, R), M = !0) : M = !1;
        }
        E += P;
      }
      e.strokeStyle = u, e.lineWidth = m, e.stroke();
    }
    e.font = '600 13px "IBM Plex Mono", monospace';
    for (const { text: r, position: u, tone: m } of d) {
      const [w, x, M] = Re(u);
      $(w, x, M) && (e.fillStyle = m, e.fillText(r, w, x));
    }
  }
  function o(r) {
    return $(...Re(r));
  }
  return { begin: g, surface: b, stroke: q, label: l, finish: f, pointVisible: o };
}
const J = [-1.84, 0.56, -0.41], Xe = [-1.14, 0.7, 0.39], ue = {
  A: [1.5, 0, -0.98],
  B: [1.74, 0, 0.08],
  C: [1.45, 0, 1.18]
}, Je = { w: 0.34, d: 0.32, h: 0.055 }, Ze = 0.028, Mt = 0.072, Qe = 0.212, Da = 0.249, Ct = {
  ring: [-0.78, 0, 0.92],
  cube: [0.12, 0, 1.18],
  cylinder: [0.5, 0, -0.55]
}, et = {
  ring: [ue.A[0], Ze, ue.A[2]],
  cube: [ue.B[0], Ze, ue.B[2]],
  cylinder: [ue.C[0], Ze, ue.C[2]]
}, W = {
  line: "#bbc0df",
  dim: "#787d9d",
  grid: "#232438",
  accent: "#7fe9d6",
  dimAccent: "#2f7f73",
  pale: "#eef0ff",
  panel: "#10101e"
}, fe = (e) => {
  const t = Math.max(0, Math.min(1, e));
  return t * t * (3 - 2 * t);
}, Dt = (e, t, a) => [
  e[0] + (t[0] - e[0]) * a,
  e[1] + (t[1] - e[1]) * a,
  e[2] + (t[2] - e[2]) * a
], U = ([e, t, a], n) => [e, t + n, a];
function At(e, t, a, n) {
  const s = fe((a - 0.18) / 0.64), i = Math.min(fe(a / 0.22), fe((1 - a) / 0.22));
  return U(Dt(e, t, s), n * i);
}
const dt = [
  { part: "ring", handle: 0.16 },
  { part: "cube", handle: 0.27 },
  { part: "cylinder", handle: 0.3 }
];
function Ka(e) {
  const t = Math.min(se.length - 1, Math.floor(e)), a = Math.min(1, e - t), n = { ...Ct };
  let s = Xe, i, c = !1;
  const p = 0.55, k = 0.46;
  dt.forEach(({ part: d, handle: h }, g) => {
    const S = g * 2 + 1, b = S + 1, $ = Ct[d], q = et[d], l = dt[g - 1], f = l ? U(et[l.part], l.handle + 0.24) : Xe;
    if (t === S)
      i = d, a < p ? s = At(f, U($, h), a / p, 0.14) : (n[d] = U($, k * fe((a - p) / (1 - p))), s = U(n[d], h), c = !0);
    else if (t === b) {
      i = d;
      const o = Math.min(1, a / xe), [r, , u] = Dt($, q, fe(o / 0.72));
      n[d] = [r, k + (q[1] - k) * fe((o - 0.65) / 0.35), u], c = a < xe, s = U(n[d], h + (c ? 0 : 0.24 * fe((a - xe) / (1 - xe))));
    } else t > b && (n[d] = q);
  });
  const v = U(et.cylinder, 0.54);
  return t === 7 && (s = v), t === 8 && (s = At(v, Xe, a, 0.16)), { tip: s, objects: n, activePart: i, closed: c };
}
function Kt(e, t = window.devicePixelRatio) {
  const a = Math.min(2, Math.max(1, t));
  e.width = Math.round(Be * a), e.height = Math.round(Oe * a);
  const n = e.getContext("2d");
  if (!n) return (l) => !1;
  const s = n;
  s.scale(a, a);
  const i = Va(s, Be, Oe, a), { stroke: c, label: p } = i;
  function k(l, f, o = W.panel) {
    i.surface(l, o), c([...l, l[0]], f, 1.15);
  }
  function v([l, f, o], r) {
    return Array.from({ length: 24 }, (u, m) => {
      const w = m * Math.PI / 12;
      return [l + r * Math.cos(w), f, o + r * Math.sin(w)];
    });
  }
  function d(l, f, o) {
    const r = v(l, f);
    c([...r, r[0]], o, 1.25);
  }
  function h([l, f, o], r, u) {
    return [[l - r, f, o - u], [l + r, f, o - u], [l + r, f, o + u], [l - r, f, o + u]];
  }
  function g(l, f, o, r, u, m = !1) {
    const w = h(l, f, o), x = w.map((M) => U(M, r));
    m ? k(w, u, "#0b0b16") : k(x, u);
    for (let M = 0; M < 4; M++) {
      const E = (M + 1) % 4;
      k([w[M], w[E], x[E], x[M]], u);
    }
  }
  function S(l, f) {
    const o = v(l, 0.145), r = v(U(l, Mt), 0.145), u = v(U(l, Mt), 0.078), m = v(l, 0.078);
    for (let w = 0; w < r.length; w++) {
      const x = (w + 1) % r.length;
      i.surface([r[w], r[x], u[x], u[w]], "#1d1934"), i.surface([o[w], o[x], r[x], r[w]], W.panel), i.surface([m[w], m[x], u[x], u[w]], W.panel);
    }
    for (const w of [o, r, u]) c([...w, w[0]], f, 1.3);
  }
  function b(l, f) {
    const o = v(l, 0.106), r = v(U(l, Da), 0.106);
    k(r, f, "#1d1934");
    for (let u = 0; u < r.length; u++) {
      const m = (u + 1) % r.length;
      i.surface([o[u], o[m], r[m], r[u]], W.panel);
    }
    c([...o, o[0]], f, 1.25);
    for (const u of [0, 12]) c([o[u], r[u]], f);
  }
  function $(l, f, o) {
    k([
      U(l, o),
      U(f, o),
      U(f, -o),
      U(l, -o)
    ], W.line);
  }
  function q(l, f) {
    const o = v(l, f);
    k(o, W.line, "#11111f");
  }
  return (l) => {
    var O;
    const { tip: f, objects: o, activePart: r, closed: u } = Ka(l);
    i.begin();
    for (let B = -6; B <= 5; B++) c([[B * 0.38, 0, -1.68], [B * 0.38, 0, 1.56]], W.grid);
    for (let B = -4; B <= 3; B++) c([[-2.28, 0, B * 0.4], [2.08, 0, B * 0.4]], W.grid);
    const m = h([-0.1, 0, -0.06], 2.18, 1.62);
    c([...m, m[0]], W.dim);
    for (const [B, H] of Object.entries(ue)) {
      const D = r !== void 0 && r === ((O = dt[["A", "B", "C"].indexOf(B)]) == null ? void 0 : O.part);
      g(H, Je.w, Je.d, Je.h, D ? W.dimAccent : W.dim, !0), p(B, [H[0] + 0.4, 0.16, H[2]], D ? W.accent : W.line);
    }
    S(o.ring, r === "ring" ? W.accent : W.pale), g(o.cube, Qe / 2, Qe / 2, Qe, r === "cube" ? W.accent : W.pale), b(o.cylinder, r === "cylinder" ? W.accent : W.pale);
    const w = [J[0] + (f[0] - J[0]) * 0.47, 1.46 - 0.09 * f[0], -0.47], x = U(f, 0.16);
    g([J[0], 0, J[2]], 0.3, 0.22, 0.15, W.dim), d([J[0], 0.16, J[2]], 0.21, W.line), $([J[0], 0.16, J[2]], J, 0.08), $(J, w, 0.085), $(w, x, 0.057), q(J, 0.082), q(w, 0.069), q(x, 0.049), c([x, f], W.line, 1.4);
    const M = u ? r === "ring" ? 0.15 : 0.112 : 0.205, [E, j, z] = f, T = [[E - M, j, z], [E + M, j, z]];
    c(T, W.pale, 1.4);
    for (const B of T)
      c([B, U(B, -0.12)], u ? W.accent : W.line, 1.65);
    i.finish();
  };
}
const F = document.querySelector("#app");
if (!F) throw new Error("Missing #app root element.");
const Ga = se.length - 1, le = 100, Z = se.length * le, He = 3600, Gt = (e) => (e * He / 1e3).toFixed(1), Ut = { pending: "Pending", current: "Current", kept: "Available", dropped: "Dropped" }, Ua = [
  { title: "Long-horizon LIBERO-10", numbers: [["−52.4%", "Input tokens"], ["−24.4%", "Latency"], ["+8.3 pp", "Success rate"]] },
  { title: "Real world", numbers: [["−71.9%", "Input tokens"], ["−52.5%", "Latency"], ["69.7% → 85.0%", "Success rate"]] }
], Ya = {
  tokens: { label: "Input tokens", values: [20.1, 4.3], unit: "M", reduction: "78.6%" },
  latency: { label: "Latency", values: [81.7, 20.2], unit: " min", reduction: "75.3%" }
};
F.innerHTML = `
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
            <input id="stage-range" type="range" data-timeline-position min="0" max="${Z}" value="0" aria-label="Replay position">
          </label>
          <button id="full-replay" class="button replay-full" type="button" aria-label="Full screen" hidden>⛶</button>
        </div>
        <div class="tabletop-screen">
          <canvas id="tabletop-canvas" width="${Be}" height="${Oe}" aria-hidden="true"></canvas>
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
            <input id="flow-position" type="range" data-timeline-position min="0" max="${Z}" value="0" aria-label="Memory replay position">
          </label>
          <label class="window-control" for="window-size"><span>Sliding Window retention</span><output id="window-value">3 records</output><input id="window-size" type="range" min="1" max="6" value="3"></label>
        </div>
        <div class="memory-flow-methods">
          ${Ie.map((e, t) => `<section class="memory-flow-method" data-flow-method="${t}" aria-labelledby="flow-method-${t}">
            <header><h4 id="flow-method-${t}">${e}</h4><span class="memory-flow-count" role="status"></span></header>
            <div class="memory-flow-board" data-phase="timeline">
              <ol class="memory-flow-grid" aria-label="${e} keyframes in chronological order">
                ${ye.map((a, n) => `<li class="memory-flow-record" data-flow-record="${n}">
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
              ${ye.map(({ title: e }, t) => `
                <th scope="col"><button type="button" class="frame-button" data-frame="${t}" aria-pressed="false">
                  <img data-thumb="${t}" alt="" width="104" height="61">
                  <span>${e}</span>
                </button></th>
              `).join("")}
            </tr></thead>
            <tbody>${Ie.map((e, t) => `
              <tr data-lane="${t}">
                <th scope="row">${e}</th>
                ${ye.map(() => '<td class="memory-cell"></td>').join("")}
              </tr>`).join("")}</tbody>
          </table>
        </div>
        <figure class="frame-preview">
          <div class="frame-screen"><img id="memory-image" alt="" width="${Be}" height="${Oe}">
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
        <div class="pixel-vessels demo-vessels">${Ie.map((e, t) => `<figure class="pixel-vessel demo-vessel-${t}"><figcaption><strong>${e}</strong></figcaption><div class="pixel-tank" aria-hidden="true"><div class="pixel-grid"></div></div><p class="pixel-state"></p></figure>`).join("")}</div>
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
    <div class="grid two">${Ua.map((e) => `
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
const _a = F.querySelector("#tabletop-canvas"), Xa = Kt(_a), Et = F.querySelector("#robot-action"), Rt = F.querySelector("#robot-memory"), Lt = F.querySelector("#sort-count"), Ja = F.querySelector("#memory-stage"), tt = F.querySelector("#memory-image"), at = F.querySelector("#frame-focus"), Za = F.querySelector("#frame-time"), Qa = F.querySelector("#frame-title"), es = F.querySelector("#frame-detail"), ts = F.querySelector("#memory-status"), mt = F.querySelectorAll("[data-frame]"), as = F.querySelectorAll("[data-lane]"), ne = document.createElement("canvas"), ss = Kt(ne, 1), be = ne.getContext("2d"), ze = ye.map((e, t) => {
  var k;
  ss(t), t === 0 && be && (be.fillStyle = "#10101e", be.fillRect(42, 36, 327, 56), be.font = "600 15px monospace", be.fillStyle = "#7fe9d6", be.fillText("Ring → A · Cube → B · Cylinder → C", 54, 70));
  const a = ne.toDataURL(), n = document.createElement("canvas");
  n.width = 208, n.height = 122;
  const s = Math.round(ne.width * 0.46), i = Math.round(s * n.height / n.width), c = Math.max(0, Math.min(ne.width - s, ne.width * e.focus[0] / 100 - s / 2)), p = Math.max(0, Math.min(ne.height - i, ne.height * e.focus[1] / 100 - i / 2));
  return (k = n.getContext("2d")) == null || k.drawImage(ne, c, p, s, i, 0, 0, n.width, n.height), { full: a, thumbnail: n.toDataURL() };
}), ht = Wa(F, ze);
let ce = 3;
function Yt(e, t) {
  const a = ye[e];
  tt.src !== ze[e].full && (tt.src = ze[e].full), tt.alt = a.detail, at.style.left = `${a.focus[0]}%`, at.style.top = `${a.focus[1]}%`, at.classList.toggle("rule-focus", e === 0), Za.textContent = `${Gt(e)} s`, Qa.textContent = a.title, es.textContent = a.detail, ts.innerHTML = Ie.map((n, s) => {
    const i = Ve(s, t, e, ce);
    return `<li data-state="${i}">${n} <strong>${Ut[i]}</strong></li>`;
  }).join(""), mt.forEach((n, s) => n.setAttribute("aria-pressed", String(s === e))), ht.memoryChanged(e);
}
function _t(e) {
  Ja.textContent = `At ${Gt(e)} s · ${se[e].name}` + (e >= St ? " · The routing rule remains available to Full History and SKIM." : ""), mt.forEach((t, a) => {
    const n = a > e, s = t.querySelector("img");
    t.disabled = n, s.hidden = n, !n && !s.hasAttribute("src") && (s.src = ze[a].thumbnail);
  }), as.forEach((t, a) => {
    t.querySelectorAll("td").forEach((n, s) => {
      const i = Ve(a, e, s, ce);
      n.dataset.state = i, n.textContent = Ut[i];
    });
  }), Yt(e >= St ? 0 : e, e);
}
const Xt = F.querySelector(".demo-metrics"), Jt = [...Xt.querySelectorAll(".pixel-vessel")], os = Jt.map(Aa), ns = ["Keeps the full history", "Keeps only recent records", "Keeps selected records"];
let Pt = "";
function Zt(e, t) {
  if (Xt.hidden) return;
  const a = `${e}:${ce}`;
  a !== Pt && (Pt = a, Jt.forEach((n, s) => {
    var c;
    const i = ye.filter((p, k) => {
      const v = Ve(s, e, k, ce);
      return v === "kept" || v === "current";
    }).length;
    os[s](16 + 20 * i, 1, t && ((c = F.querySelector("#motion-toggle")) == null ? void 0 : c.getAttribute("aria-pressed")) !== "true"), n.querySelector(".pixel-state").textContent = ns[s];
  }));
}
const rs = F.querySelector("#comparison");
function Qt(e) {
  const { label: t, values: a, unit: n, reduction: s } = Ya[e];
  rs.innerHTML = `
    <p class="chart-summary"><strong>${s} lower</strong> <span>${t.toLowerCase()} with SKIM</span></p>
    ${a.map((i, c) => `
      <div class="bar-row">
        <span>${c === 0 ? "Full History" : "SKIM"}</span><strong>${i.toFixed(1)}${n}</strong>
        <div class="track" aria-hidden="true"><div class="bar ${c === 1 ? "skim-bar" : ""}" style="width:${i / Math.max(...a) * 100}%"></div></div>
      </div>`).join("")}`;
}
const ut = F.querySelectorAll("[data-timeline-position]"), ft = F.querySelectorAll("[data-play-timeline]"), is = F.querySelectorAll("#replay-time, [data-replay-clock]"), st = F.querySelector("#full-replay"), Le = F.querySelector(".tabletop-player");
document.fullscreenEnabled && Le.requestFullscreen && (st.hidden = !1, st.addEventListener("click", () => {
  (document.fullscreenElement === Le ? document.exitFullscreen() : Le.requestFullscreen()).catch(() => {
  });
}), document.addEventListener("fullscreenchange", () => {
  st.setAttribute("aria-label", document.fullscreenElement === Le ? "Exit full screen" : "Full screen");
}));
const ea = window.matchMedia("(prefers-reduced-motion: reduce)");
let we = -1, Ce = 0, ge;
function Ne(e) {
  Ce = e;
  const t = Math.min(Ga, Math.floor(e / le)), a = String(Math.round(e));
  ut.forEach((d) => {
    d.value !== a && (d.value = a);
  });
  const n = Math.floor(e / le * He / 1e3), s = Math.floor(se.length * He / 1e3), i = `0:${String(n).padStart(2, "0")} / 0:${s}`, c = `${Ea(e / le)} / 3 sorted`;
  Lt.textContent !== c && (Lt.textContent = c), is.forEach((d) => {
    d.textContent !== i && (d.textContent = i);
  });
  const p = ea.matches && e < Z ? t : e / le;
  Xa(p), ht.syncReplay(t, ce, e === Z);
  const k = se[t].memory;
  Rt.textContent !== k && (Rt.textContent = k);
  const v = e === Z ? "Complete · all three objects sorted" : se[t].action;
  Zt(t, ge !== void 0), Et.textContent !== v && (Et.textContent = v), t !== we && (we = t, ut.forEach((d) => d.setAttribute("aria-valuetext", se[t].name)), _t(t));
}
function We() {
  ge !== void 0 && window.cancelAnimationFrame(ge), ge = void 0;
  const e = Ce === Z;
  ft.forEach((t) => {
    t.textContent = e ? "↻ Replay" : "▶ Play", t.setAttribute("aria-label", e ? "Replay timeline" : "Play timeline");
  });
}
function ls(e) {
  We(), Ne(e);
}
function cs() {
  if (ge !== void 0) {
    We();
    return;
  }
  Ce === Z && Ne(0), ft.forEach((n) => {
    n.textContent = "Ⅱ Pause", n.setAttribute("aria-label", "Pause timeline");
  });
  const e = performance.now(), t = Ce;
  function a(n) {
    const s = Math.min(Z, t + (n - e) * le / He);
    Ne(ea.matches && s < Z ? Math.floor(s / le) * le : s), s === Z ? We() : ge = window.requestAnimationFrame(a);
  }
  ge = window.requestAnimationFrame(a);
}
ft.forEach((e) => e.addEventListener("click", cs));
ut.forEach((e) => e.addEventListener("input", () => ls(e.valueAsNumber)));
mt.forEach((e, t) => e.addEventListener("click", () => {
  We(), Yt(t, we);
}));
const Tt = F.querySelectorAll("[data-metric]");
Tt.forEach((e) => e.addEventListener("click", () => {
  Tt.forEach((t) => t.setAttribute("aria-pressed", String(t === e))), Qt(e.dataset.metric === "latency" ? "latency" : "tokens");
}));
F.querySelector("#window-size").addEventListener("input", (e) => {
  ce = e.target.valueAsNumber, F.querySelector("#window-value").textContent = `${ce} records`, _t(we), Zt(we, !1), ht.syncReplay(we, ce, Ce === Z);
});
const ds = Sa(F, yt);
Ne(0);
Qt("tokens");
function yt() {
  const e = location.hash.slice(1);
  ds(e);
  const t = document.getElementById(e);
  if (!(!t || !(F != null && F.contains(t)))) {
    for (let a = t.parentElement; a && a !== F; a = a.parentElement)
      a instanceof HTMLDetailsElement && (a.open = !0);
    requestAnimationFrame(() => t.scrollIntoView({ behavior: "instant" }));
  }
}
yt();
window.addEventListener("hashchange", yt);
