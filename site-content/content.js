const ht = ["Vision", "Plan", "Action", "Experience"], na = [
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
function oa([e, , t, a = 0, o = 0]) {
  return e === "Vision" || e === "Action" ? (t + a) / 2 : e === "Plan" ? (t + a + t * o) / 3 : t;
}
const fe = na.map((e, t) => ({ id: t, modality: e[0], title: e[1], value: oa(e) })), jt = 0.6;
function ra(e, t = jt) {
  const a = /* @__PURE__ */ new Set();
  for (const o of ht) {
    const s = e.filter((p) => p.modality === o).sort((p, S) => S.value - p.value || S.id - p.id), i = s.reduce((p, S) => p + S.value, 0);
    let c = 0;
    for (const p of s)
      if (a.add(p.id), c += p.value, t < 1 && i > 0 && c >= i * t) break;
  }
  return a;
}
const xe = 2, ke = 5.6, ia = 2.25, vt = 0.85, $t = 0.22, qe = '<span class="observation-icon" aria-hidden="true"><i></i><i></i><i></i></span>', Ee = { Vision: "image", Plan: "text", Action: "action", Experience: "experience" }, la = [
  { name: "Full", policy: "Keep every block" },
  { name: "Sliding Window", policy: "Keep the latest blocks" },
  { name: "NC", policy: "Select by score coverage" }
], ca = `<div class="panel request-demo" data-playing="false">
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
      <div class="request-lanes">${la.map((e, t) => `<section class="request-lane" data-method="${t}" aria-labelledby="request-method-${t}">
        <header><h4 id="request-method-${t}">${e.name}</h4><span data-request-coverage></span></header>
        <p class="request-policy">${e.policy}</p>
        <ol class="request-memory-pool" aria-label="${e.name} memory blocks in original order">${fe.map((a) => `<li data-record="${a.id}" data-block-number="${a.id + 1}" data-kind="${Ee[a.modality]}" data-status="pending"><div class="request-memory-block"><span class="request-block-head">${qe}<span>${a.id + 1}</span></span><strong>${a.title}</strong></div></li>`).join("")}</ol>
        <details><summary>Score coverage</summary><dl data-request-channels></dl></details>
      </section>`).join("")}</div>
    </div>
  </div>
  <div class="request-legend" aria-label="Memory block types">${ht.map((e) => `<span data-kind="${Ee[e]}">${qe}${e}</span>`).join("")}<span class="request-empty-key">Empty slot · outside this request</span></div>
  <p class="request-status" data-request-status role="status" aria-live="polite" aria-atomic="true"></p>
  <details class="request-explanation"><summary>How NC selects memory</summary><p>Vision uses (relevance + novelty) / 2. Plans use (relevance + critical event + relevance × novelty) / 3. Actions use (state transition + critical event) / 2. Experience uses relevance. NC ranks within each modality and retains the smallest subset meeting ${jt * 100}% of eligible score mass, then renders the original blocks in chronological order. Blocks remain in the memory pool and are eligible for selection in later requests.</p></details>
  <p class="motion-note">Illustrative normalized scores. Each pass shows ${me.length} model requests. Plays ${xe} times, then holds the final comparison.</p>
</div>`, wt = (e) => Math.max(0, Math.min(1, e));
function da(e, t) {
  const a = e.querySelector(".request-demo"), o = a.querySelector("[data-request]"), s = a.querySelector("[data-request-window]"), i = a.querySelector("[data-request-play]"), c = a.querySelector("[data-request-replay]"), p = [...a.querySelectorAll(".request-lane")], S = [...a.querySelectorAll("[data-archive-record]")], v = [...a.querySelectorAll("[data-transfer]")], d = a.querySelector(".request-collection"), h = a.querySelector(".request-viewport"), y = a.querySelector(".request-emitter"), k = a.querySelector(".request-camera"), b = a.querySelector("[data-request-status]"), $ = a.querySelector("[data-request-phase]"), q = a.querySelector("[data-request-pass]");
  let l = 0, g = 1, n = 0, r = !t.reduced, u = !1, m = "", w = "", M = t.paused, C = t.reduced;
  function E() {
    var te;
    const B = me[l].end, F = ((te = me[l - 1]) == null ? void 0 : te.end) ?? 0, W = n >= ia, H = Math.min(B - F, Math.max(0, 1 + Math.floor((n - vt) / $t))), T = F + H, z = W ? "all" : "pool", G = r && !M, _ = `${z}-${G}-${g}-${u}-${C}-${r}`;
    _ !== w && (w = _, k.dataset.focus = G ? z : "all", a.dataset.playing = String(G), i.disabled = C || u, c.disabled = C, i.textContent = r ? "Pause" : "Play", q.textContent = C ? "Reduced motion" : u ? `Complete · ${xe} passes` : `Pass ${g} / ${xe}`);
    const L = `${l}-${T}-${W}-${s.value}-${u}`;
    if (L !== m) {
      m = L, o.value = String(l + 1), a.querySelector("[data-request-number]").textContent = `${l + 1} / ${me.length}`, a.querySelector("[data-request-window-label]").textContent = `${s.value} blocks`, a.querySelector("[data-request-goal]").textContent = me[l].label, a.querySelector("[data-request-incoming]").textContent = `+${B - F} this round`, a.querySelector("[data-request-stored]").textContent = `${T} stored`, $.textContent = W ? `Context for request ${l + 1}` : `Collecting for request ${l + 1}`;
      const J = a.querySelector("[data-request-context]");
      J.textContent = !W && l > 0 ? `Pools show request ${l} until collection ends` : "Stable prefix + current observation in every request", S.forEach((x, j) => {
        x.dataset.stored = String(j < T), x.setAttribute("aria-label", `${j + 1}. ${fe[j].modality}. ${fe[j].title}. ${j < T ? "Stored in memory pool" : "Awaiting arrival"}`);
      });
      const Z = fe.slice(0, W ? B : F), f = [new Set(Z.map((x) => x.id)), new Set(Z.slice(-s.valueAsNumber).map((x) => x.id)), ra(Z)];
      p.forEach((x, j) => {
        const X = f[j];
        x.querySelector("[data-request-coverage]").textContent = `${X.size} / ${Z.length} blocks`, x.querySelectorAll("[data-record]").forEach((V, ae) => {
          const re = ae >= Z.length ? "pending" : X.has(ae) ? "included" : "omitted";
          V.dataset.status = re;
          const ie = fe[ae], Y = `${ae + 1}. ${ie.modality}. ${ie.title}. Score ${ie.value.toFixed(2)}. ${re === "included" ? "Included in context" : re === "omitted" ? "Outside the current context" : "Awaiting selection"}`;
          V.setAttribute("aria-label", Y), V.title = Y;
        }), x.querySelector("[data-request-channels]").innerHTML = ht.map((V) => {
          const ae = Z.filter((Y) => Y.modality === V), re = ae.reduce((Y, de) => Y + de.value, 0), ie = ae.filter((Y) => X.has(Y.id)).reduce((Y, de) => Y + de.value, 0);
          return `<div><dt>${V}</dt><dd>${re ? `${Math.round(100 * ie / re)}%` : "—"}</dd></div>`;
        }).join("");
      }), W && (b.textContent = `Request ${l + 1}. Full keeps ${f[0].size} blocks. Sliding Window keeps ${f[1].size}. NC selects ${f[2].size}.${u ? ` ${xe} passes complete.` : ""}`);
    }
    if (C || T === B) {
      v.forEach((J) => {
        J.hidden || (J.hidden = !0);
      });
      return;
    }
    const A = d.getBoundingClientRect(), P = A.width / d.offsetWidth || 1, R = y.getBoundingClientRect(), D = R.left + R.width / 2, K = R.top + R.height / 2;
    v.forEach((J, Z) => {
      const f = (n - (Z - F) * $t) / vt;
      if (J.hidden = Z < F || Z >= B || f < 0 || f >= 1, J.hidden) return;
      const x = S[Z].getBoundingClientRect(), j = 1 - Math.pow(1 - wt(f), 3), X = (D - A.left + (x.left + x.width / 2 - D) * j) / P, V = (K - A.top + (x.top + x.height / 2 - K) * j) / P - Math.sin(f * Math.PI) * 22;
      J.style.transform = `translate(${X}px, ${V}px) translate(-50%, -50%) scale(${1 - f * 0.25})`, J.style.opacity = String(wt(f * 8));
    });
  }
  function O() {
    l = 0, g = 1, n = 0, u = !1, r = !0, E(), t.refresh();
  }
  o.addEventListener("input", () => {
    l = o.valueAsNumber - 1, n = ke, r = !1, u = !1, E();
  }), s.addEventListener("input", E), c.addEventListener("click", O), i.addEventListener("click", () => {
    r = !r, E(), t.refresh();
  }), C && (n = ke), E(), t.watch(h, (B, F) => {
    (!r || !F) && t.paused === M && t.reduced === C || (t.reduced && !C && (r = !1, n = ke), M = t.paused, C = t.reduced, r && F && (n += F, n >= ke && (l < me.length - 1 ? (l++, n = 0) : g < xe ? (g++, l = 0, n = 0) : (n = ke, r = !1, u = !0))), E());
  });
}
const Bt = `
  <div class="replay-video-retry" data-video-retry hidden>
    <p class="replay-note" role="status">A recording could not load.</p>
    <button class="button" type="button">Reload video</button>
  </div>`;
function Ot(e, t, a) {
  const o = e.querySelector("[data-video-retry]");
  function s() {
    o.hidden = !t.some((i) => i.error);
  }
  t.forEach((i) => {
    i.addEventListener("error", () => {
      a(), s();
    }), i.addEventListener("loadedmetadata", s);
  }), o.querySelector("button").addEventListener("click", () => {
    a();
    const i = String(Date.now());
    for (const c of t.filter((p) => p.error)) {
      const p = new URL(c.src);
      p.searchParams.set("reload", i), c.preload = "metadata", c.src = p.href;
    }
    s();
  }), s();
}
const ot = 208, rt = 122, ua = 65, pa = 48, he = 8, ma = Array.from(
  { length: Math.ceil(rt / he) },
  (e, t) => Array.from({ length: ot / he }, (a, o) => {
    const s = o * he, i = t * he, c = (t * 37 + o * 17) % 43 / 42;
    return {
      x: s,
      y: i,
      height: Math.min(he, rt - i),
      delay: (1 - s / ot) * 0.26 + c * 0.18,
      driftX: 12 + c * 51,
      driftY: -14 - (t * 19 + o * 29) % 34,
      spark: (t * 3 + o * 7) % 13 === 0
    };
  })
).flat();
function je(e, t, a) {
  const o = e.getContext("2d");
  o.clearRect(0, 0, e.width, e.height), o.fillStyle = "#7fe9d6";
  const s = (t instanceof HTMLImageElement ? t.naturalWidth : t.width) / ot, i = (t instanceof HTMLImageElement ? t.naturalHeight : t.height) / rt;
  for (const c of ma) {
    const p = Math.max(0, (a - c.delay) / (1 - c.delay)), S = p * (0.55 + p * 0.45), v = Math.round(ua + c.x + c.driftX * S), d = Math.round(pa + c.y + c.driftY * S), h = 1 - 0.7 * p;
    o.globalAlpha = 1 - p, o.drawImage(t, c.x * s, c.y * i, he * s, c.height * i, v, d, Math.ceil(he * h), Math.ceil(c.height * h)), c.spark && p > 0.06 && (o.globalAlpha = (1 - p) * 0.55, o.fillRect(v, d, Math.ceil(4 * h), Math.ceil(4 * h)));
  }
  o.globalAlpha = 1;
}
const St = { pending: "Not yet observed", kept: "Included in model input", dropped: "Not included in model input", current: "Latest action, included in model input" };
function ha(e, t, a, o) {
  return `<section class="memory-flow-method" aria-labelledby="replay-memory-${a}">
    <header><h4 id="replay-memory-${a}">${t}</h4><span class="memory-flow-budget"></span><span class="memory-flow-count"></span></header>
    <div class="memory-flow-board" data-phase="timeline">
      <ol class="memory-flow-grid" aria-label="Sampled visual observations in action order">${e.steps.map((s) => `<li class="memory-flow-record" data-state="pending">
        <div class="memory-flow-slot"><img src="${o(s)}" width="208" height="122" alt=""><canvas width="338" height="218" aria-hidden="true" hidden></canvas></div>
        <span class="replay-memory-label">Step ${s}</span></li>`).join("")}</ol>
      <div class="memory-flow-stack" aria-hidden="true" hidden><div class="memory-flow-deck"></div></div>
    </div></section>`;
}
function fa(e, t) {
  const a = e.querySelector(".memory-flow-board"), o = e.querySelector(".memory-flow-stack"), s = e.querySelector(".memory-flow-deck"), i = e.querySelector(".memory-flow-count"), c = e.querySelector(".memory-flow-budget"), p = [...e.querySelectorAll(".memory-flow-record")].map((y) => ({ element: y, image: y.querySelector("img"), canvas: y.querySelector("canvas"), state: "pending" }));
  let S = -1, v = !1, d = 0;
  function h() {
    cancelAnimationFrame(d), p.forEach(({ element: y, canvas: k }) => {
      k.hidden = !0, y.classList.remove("is-dissolving");
    });
  }
  return (y, k, b, $, q, l) => {
    if (S === y && v === $ && !l) return;
    h();
    const g = a.getBoundingClientRect();
    q && (q = g.bottom > 0 && g.top < innerHeight);
    const n = t.requests[y - 1], r = [], u = [];
    if (p.forEach((m, w) => {
      const M = t.steps[w], C = (n == null ? void 0 : n.states[w]) ?? "pending", E = C === "kept" && M === k && !$ ? "current" : C;
      E === "dropped" && (m.state === "kept" || m.state === "current") && m.image.naturalWidth && r.push(m), (E === "kept" || E === "current") && u.push(m), m.state = E, m.element.dataset.state = E, m.element.setAttribute("aria-label", `Action ${M} · ${St[E]}`), m.element.title = St[E];
    }), c.textContent = b === void 0 ? "—" : `${b.toLocaleString("en-US")} input tokens`, i.textContent = n ? `${n.images} / ${n.candidates} images sent · ${u.length} / ${p.length} sample cards included` : "Waiting for first request", o.hidden = !$ || !u.length, $ && u.length && !v) {
      const m = s.getBoundingClientRect();
      s.replaceChildren(...u.map(({ image: w }, M) => {
        const C = document.createElement("img");
        C.className = "memory-flow-layer", C.src = w.src, C.alt = "";
        const E = M - (u.length - 1) / 2;
        if (C.style.setProperty("--pile-layer", String(u.length - M)), C.style.setProperty("--pile-rest", `translate(${E * 7}px, ${E * 3}px) rotate(${E * 2}deg)`), q && m.width) {
          const O = w.getBoundingClientRect();
          C.style.setProperty("--pile-start", `translate(${O.left - m.left}px, ${O.top - m.top}px) scale(${O.width / m.width})`), C.style.setProperty("--pile-delay", `${M * 35}ms`), C.classList.add("memory-flow-layer-in");
        }
        return C;
      }));
    } else $ || s.replaceChildren();
    if (a.dataset.phase = o.hidden ? "timeline" : "stack", q && !$ && y > S && r.length) {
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
    S = y, v = $;
  };
}
const ga = {
  input: "Input tokens",
  cached: "Cached tokens",
  latency: "Request latency"
}, ya = new Intl.NumberFormat("en", { notation: "compact", maximumFractionDigits: 1 }), ba = new Intl.NumberFormat("en"), Ht = { time: 0, requests: 0, input: 0, cached: 0, latency: 0 };
function kt(e, t = !1) {
  const a = t ? Math.floor(e * 10 + 1e-3) / 10 : Math.floor(e);
  return `${Math.floor(a / 60)}:${(a % 60).toFixed(t ? 1 : 0).padStart(t ? 4 : 2, "0")}`;
}
function va(e, t) {
  let a = Ht;
  return e.map((o, s) => a = {
    time: t[s],
    requests: s + 1,
    input: a.input + (o.input ?? 0),
    cached: a.cached + (o.cached ?? 0),
    latency: a.latency + (o.latency ?? 0)
  });
}
const Nt = `
  <section class="replay-log-chart" aria-label="Synchronized request log">
    <div class="replay-log-head">
      <h4>Request log over time</h4>
      <div class="controls" role="group" aria-label="Chart metric">
        ${Object.entries(ga).map(([e, t]) => `<button type="button" data-log-metric="${e}">${t}</button>`).join("")}
      </div>
    </div>
    <div class="replay-log-plot">
      <div class="replay-log-legend"></div>
      <canvas height="232" role="img" aria-label="Cumulative request metrics up to the current video time"></canvas>
    </div>
  </section>`;
function zt(e, t, a = "input") {
  const o = e.querySelector("canvas"), s = o.getContext("2d"), i = [...e.querySelectorAll("[data-log-metric]")], c = e.querySelector(".replay-log-plot"), p = e.querySelector(".replay-log-legend"), S = matchMedia("(prefers-reduced-motion: reduce)");
  p.innerHTML = t.map((n) => `<div style="--run-color:${n.color}"><span>${n.name}</span><strong></strong><small></small></div>`).join("");
  const v = [...p.querySelectorAll("div")].map((n) => ({
    element: n,
    value: n.querySelector("strong"),
    caption: n.querySelector("small")
  }));
  let d = a, h = a, y = 0, k, b = t.map(() => 0), $ = t.map(() => !0);
  const q = Math.max(...t.map((n) => n.duration));
  function l() {
    const n = t.map((A, P) => $a(A.points, b[P]));
    if (v.forEach(({ element: A, value: P, caption: R }, D) => {
      A.hidden = !$[D];
      const K = n[D];
      A.dataset.requests = String(K.requests), A.dataset.time = b[D].toFixed(2), P.textContent = d === "latency" ? `${K.latency.toFixed(2)} s` : `${ba.format(K[d])} tokens`, R.textContent = `${K.requests} requests · ${kt(b[D], !0)}`;
    }), !s || o.clientWidth === 0) return;
    const r = o.clientWidth, u = o.clientHeight, m = window.devicePixelRatio || 1, w = [Math.round(r * m), Math.round(u * m)];
    (o.width !== w[0] || o.height !== w[1]) && (o.width = w[0], o.height = w[1]), s.setTransform(m, 0, 0, m, 0, 0), s.clearRect(0, 0, r, u);
    const M = getComputedStyle(e), C = M.getPropertyValue("--muted").trim() || "#a5a6ba", E = M.getPropertyValue("--line-strong").trim() || "#4a4d62", O = 16, B = u - 45, F = 52, W = r - 15, H = Math.max(1, ...t.map((A) => {
      var P;
      return ((P = A.points.at(-1)) == null ? void 0 : P[d]) ?? 0;
    })), T = (A) => F + (W - F) * A / q, z = (A) => B - (B - O) * A / H;
    s.font = "11px ui-monospace, monospace", s.textBaseline = "middle", s.fillStyle = C, s.strokeStyle = E, s.lineWidth = 1, s.textAlign = "right";
    for (let A = 0; A <= 4; A++) {
      const P = H * A / 4, R = z(P);
      s.beginPath(), s.moveTo(F, R), s.lineTo(W, R), s.stroke(), s.fillText(ya.format(P), F - 8, R);
    }
    s.textAlign = "center";
    const G = r < 420 ? 2 : 4;
    for (let A = 0; A <= G; A++) {
      const P = q * A / G;
      s.fillText(kt(P), T(P), B + 14);
    }
    s.fillText("Video time", (F + W) / 2, B + 32);
    function _(A) {
      s.beginPath(), s.moveTo(T(A), O), s.lineTo(T(A), B), s.stroke();
    }
    t.forEach((A, P) => {
      if (!$[P]) return;
      const R = Math.max(0, Math.min(b[P], A.duration));
      s.strokeStyle = A.color, s.fillStyle = A.color, s.globalAlpha = 0.33, s.lineWidth = 1, s.setLineDash([3, 4]);
      for (const D of A.cuts ?? []) D <= R && _(D);
      s.setLineDash([]), s.globalAlpha = 0.65, _(R), s.globalAlpha = 1, L(A, R), s.beginPath(), s.arc(T(R), z(n[P][d]), 4, 0, 2 * Math.PI), s.fill();
    });
    function L(A, P) {
      var D, K;
      let R = 0;
      s.lineWidth = 2, s.beginPath(), s.moveTo(F, z(((D = A.points[0]) == null ? void 0 : D.time) === 0 ? A.points[0][d] : 0)), ((K = A.points[0]) == null ? void 0 : K.time) === 0 && (R = A.points[0][d]);
      for (const te of A.points) {
        if (te.time > P + 1e-3) break;
        s.lineTo(T(Math.min(te.time, P)), z(R)), R = te[d], s.lineTo(T(Math.min(te.time, P)), z(R));
      }
      s.lineTo(T(P), z(R)), s.stroke();
    }
  }
  async function g(n, r = !0) {
    var m;
    const u = ++y;
    if (h = n, k == null || k.cancel(), k = void 0, i.forEach((w) => w.setAttribute("aria-pressed", String(w.dataset.logMetric === n))), n === d || !r || S.matches || typeof c.animate != "function" || ((m = document.querySelector("#motion-toggle")) == null ? void 0 : m.getAttribute("aria-pressed")) === "true") {
      d = n, l();
      return;
    }
    try {
      if (k = c.animate([
        { opacity: 1, transform: "translateY(0)" },
        { opacity: 0, transform: "translateY(-8px)" }
      ], { duration: 120, easing: "ease-in", fill: "forwards" }), await k.finished, u !== y) return;
      d = n, l(), k.cancel(), k = c.animate([
        { opacity: 0, transform: "translateY(10px)" },
        { opacity: 1, transform: "translateY(0)" }
      ], { duration: 220, easing: "cubic-bezier(.16,1,.3,1)" }), await k.finished;
    } catch {
      if (u !== y) return;
      d = n, l();
    }
    u === y && (k == null || k.cancel(), k = void 0);
  }
  return i.forEach((n) => n.addEventListener("click", () => {
    g(n.dataset.logMetric);
  })), S.addEventListener("change", () => {
    g(h, !1);
  }), typeof ResizeObserver < "u" && new ResizeObserver(l).observe(o), g(d, !1), (n, r = $) => {
    b = n, $ = r, l();
  };
}
function $a(e, t) {
  for (let a = e.length - 1; a >= 0; a--)
    if (e[a].time <= t + 1e-3) return e[a];
  return Ht;
}
const ue = ["Full History", "NC"], it = new Intl.NumberFormat("en-US"), qt = (e) => `${e.toFixed(2)} s`, Ye = (e) => e === null ? "Not reported" : it.format(e), Ue = (e, t) => e.requests.reduce((a, o) => a + (o[t] ?? 0), 0), lt = {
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
}, wa = (e) => `${Math.floor(e / 60)}:${String(Math.floor(e % 60)).padStart(2, "0")}`;
async function Sa(e, t) {
  const { title: a, eyebrow: o, chapters: s } = lt[t], i = t.startsWith("robocasa") ? "latency" : "input", c = `./assets/replays/${t}/`, [p, S, v] = await Promise.all([fetch(`${c}episode.json`), fetch(`${c}frame-map.json`), fetch(`${c}memory.json`)]);
  if (!p.ok || !S.ok || !v.ok) throw new Error("Could not load the local replay data.");
  const d = await p.json(), h = await S.json(), y = await v.json(), k = d.runs.map((f) => h[f.mode]), b = k.map(({ fps: f, endFrames: x }) => x[x.length - 1] / f), $ = Math.max(...b), q = d.runs.reduce((f, x) => f + x.requests.length, 0), l = d.runs.map((f) => f.requests.filter((x) => x.input !== null).length), g = d.runs.some((f, x) => l[x] < f.requests.length), n = k.some((f) => f.alignment === "estimated");
  e.innerHTML = `
    <div class="panel replay-panel">
      <header class="experiment-case-heading"><p class="eyebrow">${o}</p>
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
      ${Bt}
      </div>
      <div class="experiment-log">
      ${Nt}
      <p class="replay-note">${n ? "Estimated video alignment. Unreported internal action frames are fitted to each recording’s length. " : ""}Requests are grouped at the end of their logged action. Setup requests appear at 0:00. Token counts and summed model request latency come from the request logs. The recordings omit model waiting time.</p>
      ${g ? `<p class="replay-note">Token usage reported: ${d.runs.map((f, x) => `${ue[x]} ${l[x]}/${f.requests.length}`).join(" · ")}. Latency includes all requests.</p>` : ""}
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
        <div class="memory-flow-methods">${d.runs.map((f, x) => ha(y[f.mode], ue[x], `${t}-${x}`, (j) => `${c}${f.mode}-obs-${j}.jpg`)).join("")}</div>
        <p class="replay-note">The token badge shows the current request. The main chart shows cumulative usage.</p>
      </section>
      <div class="replay-head replay-history"><div><p class="eyebrow">Task History</p><h3>Jump to a recorded moment</h3></div><span class="replay-tag">Full History thumbnails · shared video clock</span></div>
      <div class="replay-frames">${s.map((f, x) => `<button type="button" data-chapter="${f}" aria-pressed="${x === 0}" disabled><img width="256" height="256" src="${c}frame-${f}.jpg" alt="" loading="lazy"><span>${f === 0 ? "Initial scene" : x === s.length - 1 ? "Final scene" : `Checkpoint ${String(x).padStart(2, "0")}`} <b>${wa(f)}</b></span></button>`).join("")}</div>
      </div>
      <section aria-labelledby="${t}-request-log"><h3 id="${t}-request-log">Request data (${q} rows)</h3><div class="cost-scroll" role="region" aria-label="Request data" tabindex="0">
      <table class="cost-table"><thead><tr>${["Run", "Request", "Latest action", n ? "Estimated video time" : "Video time", "Input tokens", "Cached input", "Output tokens", "Latency"].map((f) => `<th scope="col">${f}</th>`).join("")}</tr></thead><tbody>${d.runs.map((f, x) => f.requests.map((j, X) => `<tr><th scope="row">${ue[x]}</th><td>${X + 1}</td><td>${j.step ?? "—"}</td><td>${j.step === null ? "Setup" : `${(k[x].endFrames[j.step] / k[x].fps).toFixed(2)} s`}</td><td>${Ye(j.input)}</td><td>${Ye(j.cached)}</td><td>${Ye(j.output)}</td><td>${qt(j.latency)}</td></tr>`).join("")).join("")}</tbody></table></div></section>
      <section aria-labelledby="${t}-totals-title"><h3 id="${t}-totals-title">Episode totals</h3>
      <div class="cost-scroll" role="region" aria-label="Episode totals" tabindex="0"><table class="cost-table"><thead><tr><th scope="col">Metric</th>${ue.map((f) => `<th scope="col">${f}</th>`).join("")}</tr></thead><tbody>${[
    ["Task outcome", ...d.runs.map((f) => f.success ? "Success" : "Failure")],
    ["Robot actions", ...d.runs.map((f) => f.steps)],
    ["Model requests", ...d.runs.map((f) => f.requests.length)],
    ["Total input tokens (incl. cached)", ...d.runs.map((f) => it.format(Ue(f, "input")))],
    ["Total cached input tokens", ...d.runs.map((f) => it.format(Ue(f, "cached")))],
    ["Summed model request latency", ...d.runs.map((f) => qt(Ue(f, "latency")))],
    ...d.runs.every((f) => f.elapsed !== void 0) ? [["Total run elapsed", ...d.runs.map((f) => `${f.elapsed.toFixed(1)} s`)]] : [],
    ["Task wall-clock duration", ...d.runs.map((f) => `${f.duration.toFixed(2)} s`)]
  ].map(([f, x, j]) => `<tr><th scope="row">${f}</th><td>${x}</td><td>${j}</td></tr>`).join("")}</tbody></table></div>
      <p class="replay-note">Both runs start with the same task and seed. Totals reflect each run’s request count and usage per request.</p>
      </section>
      </div>
      </dialog>
      </div>
    </div>`, e.querySelector("[data-instruction]").textContent = d.task;
  const r = [...e.querySelectorAll("video")], u = r[b.indexOf($)], m = [...e.querySelectorAll("[data-chapter]")], w = e.querySelector(`#${t}-time`), M = e.querySelector(`#${t}-clock`), C = e.querySelector(`#${t}-stats-play`), E = e.querySelector(".replay-information-dialog"), O = e.querySelector("[data-information-open]"), B = e.querySelector("[data-sync-error]"), F = [...e.querySelectorAll("[data-video-state]")], W = [...e.querySelectorAll(".replay-memory .memory-flow-method")].map((f, x) => fa(f, y[d.runs[x].mode])), H = window.matchMedia("(prefers-reduced-motion: reduce)"), T = document.querySelector("#motion-toggle"), z = k.map((f) => f.endFrames.map((x) => x / f.fps)), G = d.runs.map((f, x) => f.requests.map((j) => j.step === null ? 0 : z[x][j.step])), _ = zt(e.querySelector(".replay-log-chart"), d.runs.map((f, x) => ({
    name: ue[x],
    color: x === 0 ? "#646158" : "#346b59",
    duration: b[x],
    points: va(f.requests, G[x])
  })), i);
  let L = 0, A = !1, P = 0;
  function R(f = !1, x = !1) {
    w.value = String(L), M.value = `${Re(L)} / ${Re($)}`, C.setAttribute("aria-pressed", String(A)), C.setAttribute("aria-label", A ? "暂停" : L >= $ ? "重新播放" : "播放");
    const j = s.filter((X) => X <= L + 1e-3).length - 1;
    m.forEach((X, V) => X.setAttribute("aria-pressed", String(V === j))), _(b.map((X) => Math.min(L, X))), d.runs.forEach((X, V) => {
      const ae = G[V].filter((de) => de <= L + 1e-3).length, re = z[V].filter((de) => de <= L + 1e-3).length - 1, ie = L >= b[V], Y = X.requests[ae - 1];
      W[V](ae, (Y == null ? void 0 : Y.step) ?? null, (Y == null ? void 0 : Y.input) ?? void 0, ie, f && !H.matches && (T == null ? void 0 : T.getAttribute("aria-pressed")) !== "true", x || !f), F[V].textContent = ie ? `Final frame · ${Re(b[V])}` : `${re} / ${X.steps} actions completed`;
    });
  }
  function D() {
    P++, A = !1, r.forEach((f) => f.pause());
  }
  function K(f) {
    D(), L = Math.max(0, Math.min(f, $)), r.forEach((x, j) => {
      x.currentTime = Math.min(L, b[j]);
    }), R(!1, !0);
  }
  function te(f) {
    B.hidden = !1, B.textContent = f;
  }
  function J(f) {
    C.disabled = w.disabled = !f, m.forEach((x) => {
      x.disabled = !f;
    });
  }
  C.addEventListener("click", async () => {
    if (A) {
      L = u.currentTime, K(L);
      return;
    }
    L >= $ ? K(0) : K(L), B.hidden = !0;
    const f = P;
    A = !0, R();
    try {
      await Promise.all(r.map((x, j) => L < b[j] ? x.play() : Promise.resolve()));
    } catch {
      f === P && (D(), R(), te("Playback could not start. Try playing again."));
    }
  }), u.addEventListener("timeupdate", () => {
    A && (L = u.currentTime, r.forEach((f, x) => {
      f !== u && (L >= b[x] ? (f.paused || f.pause(), f.currentTime !== b[x] && (f.currentTime = b[x])) : !f.seeking && Math.abs(f.currentTime - L) > 0.15 && (f.currentTime = L));
    }), R(!0));
  }), u.addEventListener("ended", () => {
    A && (D(), L = $, R(!0, !0));
  });
  function Z() {
    if (!r.some((f) => f.readyState < 1)) {
      if (r.some((f, x) => Math.abs(f.duration - b[x]) >= 0.05)) {
        te("The recording lengths do not match the local action frame map.");
        return;
      }
      B.hidden = !0, J(!0), L > 0 && K(L);
    }
  }
  return r.forEach((f) => f.addEventListener("loadedmetadata", Z)), Ot(e, r, () => {
    D(), J(!1), B.hidden = !0, R();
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
  }), R(), Z(), {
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
}, Wt = [
  { name: "NC", file: "nc", color: "#346b59" },
  { name: "Full History", file: "full", color: "#646158" }
], ct = [
  { name: "Grasp", image: "grasp.jpg", times: [0, 0] },
  { name: "Handoff", image: "nc.jpg", times: [14, 17] },
  { name: "Place in tray", image: "place.jpg", times: [32, 35] }
];
function ka(e) {
  const t = Be[e], a = `./assets/replays/${e}/`, o = Wt.slice(0, t.durations.length), s = e === "real-robot";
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
        ${o.map((i, c) => `<figure data-run-panel="${c}" ${c ? `id="${e}-full"` : ""}>
          <figcaption><strong>${i.name}</strong><span>${t.durations[c]}</span></figcaption>
          <video controls muted playsinline preload="metadata" poster="${a}${i.file === "nc" ? "cover" : "full-cover"}.webp" aria-label="${i.name} · ${t.label}${s ? " excerpt" : " continuous recording"}" src="${a}${i.file}.mp4"></video>
        </figure>`).join("")}
      </div>
      <div class="replay-scrub"><button class="button replay-play" type="button" data-play-both aria-label="播放" aria-pressed="false"></button></div>
      <p class="replay-note" data-playback-error role="status" hidden>播放失败，请重试。</p>
      ${Bt}
      ${s ? `<div class="replay-frames real-replay-cues" role="group" aria-label="Jump to an action">
        ${ct.map((i, c) => `<button type="button" aria-pressed="${c === 0}"><img src="${a}${i.image}" width="320" height="180" loading="lazy" alt=""><span>${i.name}</span></button>`).join("")}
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
function qa(e, t = "real-robot") {
  e.innerHTML = ka(t);
  const a = `./assets/replays/${t}/`, o = Wt.slice(0, Be[t].durations.length), s = e.querySelector(".real-replay"), i = [...s.querySelectorAll("video")], c = s.querySelector("[data-play-both]"), p = s.querySelector("[data-playback-error]"), S = [...s.querySelectorAll(".real-replay-cues button")];
  let v = 0, d = 0, h;
  function y() {
    h == null || h(i.map((g) => g.currentTime));
  }
  function k(g) {
    d = g, S.forEach((n, r) => n.setAttribute("aria-pressed", String(r === g)));
  }
  function b(g) {
    const n = i[g];
    n.preload = "metadata", n.currentTime = t === "real-robot" ? ct[d].times[g] : 0, y();
  }
  function $() {
    v++, i.forEach((g) => g.pause()), q();
  }
  S.forEach((g, n) => g.addEventListener("click", () => {
    $(), k(n), i.forEach((r, u) => b(u));
  }));
  function q() {
    const g = i.some((n) => !n.paused && !n.ended);
    c.setAttribute("aria-pressed", String(g)), c.setAttribute("aria-label", g ? "暂停" : i.every((n) => n.ended) ? "重新播放" : "播放");
  }
  c.addEventListener("click", async () => {
    if (c.getAttribute("aria-pressed") === "true") {
      $();
      return;
    }
    i.every((n) => n.ended) && i.forEach((n, r) => b(r)), p.hidden = !0, c.setAttribute("aria-pressed", "true"), c.setAttribute("aria-label", "暂停");
    const g = ++v;
    try {
      await Promise.all(i.filter((n) => !n.ended).map((n) => n.play()));
    } catch {
      g === v && ($(), p.hidden = !1);
    }
    g === v && q();
  }), i.forEach((g, n) => {
    for (const r of ["play", "pause", "ended"]) g.addEventListener(r, q);
    for (const r of ["loadedmetadata", "seeking", "seeked", "ended"]) g.addEventListener(r, y);
    g.addEventListener("timeupdate", () => {
      if (y(), t !== "real-robot" || n !== 0 || g.seeking) return;
      const r = ct.reduce((u, m, w) => m.times[n] <= g.currentTime ? w : u, 0);
      r !== d && k(r);
    });
  }), Ot(e, i, $);
  const l = e.querySelector("[data-robot-log]");
  return fetch(`${a}request-log.json`).then(async (g) => {
    if (!g.ok) throw new Error("Could not load robot request log");
    const n = await g.json();
    l.innerHTML = Nt, h = zt(l.querySelector(".replay-log-chart"), o.map((m) => ({
      name: m.name,
      color: m.color,
      ...n.runs[m.file]
    })));
    const r = o.filter((m) => n.runs[m.file].missingUsageRequests), u = e.querySelector("[data-usage-note]");
    u.hidden = r.length === 0, u.textContent = r.map((m) => `${m.name} has ${n.runs[m.file].missingUsageRequests} earlier requests with unreported token usage.`).join(" ") + " Token totals sum reported usage. Latency includes every request.", y();
  }).catch(() => {
    l.innerHTML = '<p role="status">The request log could not load. Refresh the page to retry.</p>';
  }), document.addEventListener("visibilitychange", () => {
    document.hidden && $();
  }), $;
}
const oe = [
  ...Object.keys(lt).map((e) => ({
    id: e,
    kind: "Simulation",
    label: lt[e].label,
    coverSize: [256, 256]
  })),
  ...Object.keys(Be).map((e) => ({
    id: e,
    kind: "Real robot",
    label: Be[e].label,
    coverSize: [640, 360]
  }))
];
function Ge(e) {
  var t;
  return ((t = oe.map(({ id: a }, o) => ({ id: a, index: o })).sort((a, o) => o.id.length - a.id.length).find(({ id: a }) => e === a || e.startsWith(`${a}-`))) == null ? void 0 : t.index) ?? -1;
}
const xa = `
  <section class="shell section" id="experiments" aria-labelledby="experiments-title">
    <header class="section-head">
      <p class="eyebrow">Experiments</p>
      <h2 id="experiments-title">Watch the runs</h2>
      <p class="section-intro">Compare the recordings and follow the model’s request log as each task unfolds.</p>
    </header>
    <div class="experiment-workspace">
      <aside class="experiment-playlist" aria-label="Recording playlist">
        <div class="experiment-playlist-tools">
          <output data-playlist-position aria-live="polite">1 / ${oe.length}</output>
          <div class="experiment-scroll-controls" role="group" aria-label="Scroll recordings">
            <button type="button" data-playlist-scroll="-1" aria-label="Scroll to earlier recordings" aria-controls="experiment-tabs"><span aria-hidden="true">↑</span></button>
            <button type="button" data-playlist-scroll="1" aria-label="Scroll to later recordings" aria-controls="experiment-tabs"><span aria-hidden="true">↓</span></button>
          </div>
        </div>
        <div class="experiment-tabs" id="experiment-tabs" role="tablist" aria-label="Experiment recordings">
          ${oe.map(({ id: e, kind: t, label: a, coverSize: [o, s] }, i) => `
            <button class="experiment-tab" id="${e}-tab" type="button" role="tab" aria-controls="${e}" aria-selected="${i === 0}" tabindex="${i === 0 ? 0 : -1}">
              <img src="./assets/replays/${e}/cover.webp" alt="" width="${o}" height="${s}" loading="lazy" decoding="async">
              <span class="experiment-tab-copy"><small>${t}</small><strong>${a}</strong></span>
              <span class="experiment-tab-icon" aria-hidden="true"></span>
            </button>`).join("")}
        </div>
      </aside>
      <div class="experiment-stage">
        ${oe.map(({ id: e, label: t, kind: a }, o) => `<div class="experiment-panel${a === "Simulation" ? " recorded-replay" : ""}" id="${e}" role="tabpanel" aria-labelledby="${e}-tab"${o ? " hidden" : ""} tabindex="0">
          <p data-replay-loading role="status">Loading ${t} recording…</p>
        </div>`).join("")}
      </div>
    </div>
  </section>`;
function Ma(e, t) {
  const a = e.querySelector(".experiment-tabs"), o = oe.map(({ id: n }) => e.querySelector(`#${n}-tab`)), s = oe.map(({ id: n }) => e.querySelector(`#${n}`)), i = s.map(() => {
  }), c = s.map(() => !1), p = e.querySelector("[data-playlist-position]"), S = [...e.querySelectorAll("[data-playlist-scroll]")], v = matchMedia("(min-width: 820px)"), d = matchMedia("(prefers-reduced-motion: reduce)");
  let h = 0;
  function y() {
    const n = v.matches ? a.scrollTop : a.scrollLeft, r = v.matches ? a.scrollHeight - a.clientHeight : a.scrollWidth - a.clientWidth;
    S[0].disabled = n <= 1, S[1].disabled = n >= r - 1;
  }
  function k() {
    const n = a.getBoundingClientRect(), r = o[h].getBoundingClientRect(), u = v.matches ? r.top - n.top : r.left - n.left, m = v.matches ? r.bottom - n.bottom : r.right - n.right;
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
    const n = parseFloat(getComputedStyle(a).rowGap) || 0;
    a.style.setProperty("--playlist-height", `${o[0].getBoundingClientRect().height * 4 + n * 3 + 6}px`), a.setAttribute("aria-orientation", v.matches ? "vertical" : "horizontal"), y(), k();
  }
  v.addEventListener("change", b), new ResizeObserver(b).observe(o[0]), a.addEventListener("scroll", y, { passive: !0 }), S.forEach((n) => n.addEventListener("click", () => {
    const r = Number(n.dataset.playlistScroll), u = parseFloat(getComputedStyle(a).rowGap) || 0, m = o[0].getBoundingClientRect().height + u, w = Math.max(1, Math.floor((a.clientHeight - 6 + u) / m));
    a.scrollBy({
      top: v.matches ? r * m * w : 0,
      left: v.matches ? 0 : r * a.clientWidth,
      behavior: d.matches ? "instant" : "smooth"
    });
  }));
  function $(n) {
    if (c[n]) return;
    c[n] = !0;
    const r = oe[n], u = s[n];
    if (r.kind === "Real robot") {
      i[n] = qa(u, r.id);
      return;
    }
    Sa(u, r.id).then(({ stop: m }) => {
      i[n] = m, h !== n && m(), Ge(location.hash.slice(1)) === n && t();
    }).catch(() => {
      c[n] = !1, u.innerHTML = `<p role="status">The ${r.label} recording could not load.</p><button class="button" type="button">Retry loading</button>`, u.querySelector("button").addEventListener("click", () => $(n));
    });
  }
  function q(n) {
    var r;
    n !== h && ((r = i[h]) == null || r.call(i)), h = n, s.forEach((u, m) => {
      u.hidden = m !== n;
    }), o.forEach((u, m) => {
      u.setAttribute("aria-selected", String(m === n)), u.tabIndex = m === n ? 0 : -1;
    }), p.value = `${n + 1} / ${oe.length}`, $(n), requestAnimationFrame(k);
  }
  o.forEach((n, r) => {
    function u(m) {
      q(m), history.replaceState(null, "", `#${oe[m].id}`);
    }
    n.addEventListener("click", () => u(r)), n.addEventListener("keydown", (m) => {
      const w = m.key, M = v.matches ? "ArrowDown" : "ArrowRight", C = v.matches ? "ArrowUp" : "ArrowLeft";
      if (![M, C, "Home", "End"].includes(w)) return;
      m.preventDefault();
      const E = w === "Home" ? 0 : w === "End" ? o.length - 1 : (r + (w === M ? 1 : -1) + o.length) % o.length;
      u(E), o[E].focus({ preventScroll: !0 });
    });
  });
  function l(n) {
    const r = Ge(n);
    r >= 0 && q(r);
  }
  const g = Ge(location.hash.slice(1));
  return q(Math.max(0, g)), b(), l;
}
const Dt = [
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
], dt = Dt.flatMap((e) => e.results), Ca = new Intl.NumberFormat("en-US", {
  signDisplay: "always",
  minimumFractionDigits: 1,
  maximumFractionDigits: 1
});
function Xe(e) {
  const t = dt.reduce((a, o) => {
    const [s, i] = o[e], c = Number(i) - Number(s);
    return a + (e === 1 ? c : c / Number(s) * 100);
  }, 0) / dt.length;
  return `${Ca.format(t).replace("-", "−")}${e === 1 ? " pp" : "%"}`;
}
const Aa = {
  title: "Simulation overall",
  numbers: [
    [Xe(2), "Input tokens"],
    [Xe(3), "Latency"],
    [Xe(1), "Success rate"]
  ],
  note: `Equal-weight averages of per-setting changes for SKIM-Zero vs. Full History across all ${dt.length} settings in Table 1.`
}, _e = ["Success rate (%)", "Input tokens (k)", "Wall-clock latency (s)"];
function Ea([e, t, a], o) {
  const s = o === 0 ? Number(t) - Number(e) : Number(e) - Number(t);
  return `<td>${s <= 0 ? `<strong>${e}</strong>` : e}</td>
    <td class="simulation-skim">${s >= 0 ? `<strong>${t}</strong>` : t}${a ? `<small class="simulation-change${s < 0 ? " is-decrease" : ""}">${a}</small>` : ""}</td>`;
}
const Ra = `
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
        ${Dt.map(({ benchmark: e, name: t, results: a }) => `<tbody>
          <tr class="simulation-suite"><th scope="rowgroup" colspan="7"><span class="simulation-suite-label"><strong>${e}</strong> · ${t}</span></th></tr>
          ${a.map(([o, ...s]) => `<tr><th scope="row">${o}</th>${s.map(Ea).join("")}</tr>`).join("")}
        </tbody>`).join("")}
      </table>
    </div>
  </section>`, Te = 16, Ie = 14, Pa = Te * Ie;
function La(e) {
  const t = /* @__PURE__ */ new Map(), a = window.matchMedia("(prefers-reduced-motion: reduce)"), o = e.querySelector(".pixel-grid");
  let s = 0;
  return (i, c, p) => {
    var d;
    const S = Math.min(Pa, Math.floor(i / c));
    e.dataset.blocks = String(S), (!p || a.matches) && o.getAnimations({ subtree: !0 }).forEach((h) => h.cancel());
    for (let h = s - 1; h >= S; h--)
      (d = t.get(h)) == null || d.remove(), t.delete(h);
    const v = o.clientHeight;
    for (let h = s; h < S; h++) {
      const y = document.createElement("span"), k = Math.floor(h / Te), b = h % Te, $ = (k % 2 ? Te - 1 - b : b) + 1;
      y.className = "pixel-grain", y.style.gridArea = `${Ie - k} / ${$}`, o.append(y), t.set(h, y), p && !a.matches && y.animate([
        { translate: `0 ${-v * (Ie - k) / Ie}px`, opacity: 0 },
        { opacity: 1, offset: 0.25 },
        { translate: "0 0", opacity: 1 }
      ], { duration: 300 + h % 3 * 24, delay: Math.min(110, (h - s) * 12), easing: "cubic-bezier(.56,.16,.85,.55)", fill: "backwards" });
    }
    s = S;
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
], Me = 0.8, Oe = 820, He = 420;
function Ta(e) {
  return [2, 4, 6].filter((t) => e >= t + Me).length;
}
const Fe = ["Full History", "Sliding Window", "SKIM"], xt = 7, ye = se.map((e, t) => ({
  title: e.name,
  detail: e.memory,
  focus: [[25, 16], [40, 70], [68, 48], [49, 77], [75, 61], [57, 44], [79, 75], [72, 61], [63, 58]][t]
}));
function Ke(e, t, a, o = 3) {
  return a > t ? "pending" : a === t ? "current" : e === 0 || e === 1 && a > t - o || e === 2 && se[a].key ? "kept" : "dropped";
}
const Ia = { pending: "Upcoming", current: "Current", kept: "Retained", dropped: "Dropped" };
function Fa(e, t, a) {
  const s = [...e.querySelector("#memory-flow").querySelectorAll("[data-flow-method]")].map((h) => ({
    strategy: Number(h.dataset.flowMethod),
    board: h.querySelector(".memory-flow-board"),
    count: h.querySelector(".memory-flow-count"),
    stack: h.querySelector(".memory-flow-stack"),
    deck: h.querySelector(".memory-flow-deck"),
    states: [],
    records: [...h.querySelectorAll("[data-flow-record]")].map((y, k) => {
      const b = y.querySelector("img");
      return b.src = t[k].thumbnail, { element: y, image: b, canvas: y.querySelector("canvas") };
    })
  }));
  let i = -1, c = 3, p = !1, S = 0;
  function v(h) {
    if (!h.length) return;
    function y() {
      h.forEach(({ element: $, canvas: q }) => {
        q.hidden = !0, $.classList.remove("is-dissolving");
      });
    }
    const k = performance.now();
    h.forEach(({ element: $, image: q, canvas: l }) => {
      $.classList.add("is-dissolving"), je(l, q, 0), l.hidden = !1;
    });
    function b($) {
      const q = ($ - k) / 920;
      if (q >= 1 || a.paused) {
        y();
        return;
      }
      h.forEach(({ image: l, canvas: g }) => je(g, l, q)), S = requestAnimationFrame(b);
    }
    S = requestAnimationFrame(b);
  }
  function d(h, y, k) {
    h.stack.hidden = !1;
    const b = h.deck.getBoundingClientRect();
    h.deck.replaceChildren(...y.map(($, q) => {
      const l = document.createElement("img");
      l.className = "memory-flow-layer", l.src = t[$].thumbnail, l.alt = "", l.dataset.stackRecord = String($);
      const g = q - (y.length - 1) / 2, n = q === 0 ? 0 : (q % 2 === 0 ? -1 : 1) * (2 + q * 0.45);
      if (l.style.setProperty("--pile-rest", `translate(${g * 8}px, ${g * 4}px) rotate(${n}deg)`), l.style.setProperty("--pile-layer", String(y.length - q)), k && b.width > 0) {
        const r = h.records[$].image.getBoundingClientRect();
        l.style.setProperty("--pile-start", `translate(${r.left - b.left}px, ${r.top - b.top}px) scale(${r.width / b.width})`), l.style.setProperty("--pile-delay", `${q * 65}ms`), l.classList.add("memory-flow-layer-in");
      }
      return l;
    }));
  }
  return (h, y, k) => {
    if (i === h && c === y && p === k) return;
    cancelAnimationFrame(S);
    const b = !k && h === i + 1 && y === c, $ = k && !p;
    i = h, c = y, p = k;
    const q = [];
    s.forEach((l) => {
      const g = l.board.getBoundingClientRect(), n = !a.paused && g.bottom > 0 && g.top < innerHeight, r = l.records.map((m, w) => Ke(l.strategy, i, w, c)), u = r.flatMap((m, w) => m === "kept" || m === "current" ? [w] : []);
      n && b && q.push(...l.records.filter(({ image: m }, w) => r[w] === "dropped" && (l.states[w] === "kept" || l.states[w] === "current") && m.complete && m.naturalWidth > 0)), l.records.forEach(({ element: m, canvas: w }, M) => {
        const C = r[M];
        m.dataset.state = C, m.setAttribute("aria-label", `${ye[M].title} · ${(M * 3.6).toFixed(1)} s · ${Ia[C]}`), m.classList.remove("is-dissolving"), w.hidden = !0;
      }), l.states = r, l.count.textContent = p ? `${u.length} / ${l.records.length} in final stack` : `${u.length} / ${i + 1} in context`, p ? d(l, u, n && $) : (l.stack.hidden = !0, l.deck.replaceChildren()), l.board.dataset.phase = p ? "stack" : "timeline";
    }), v(q);
  };
}
const Kt = ["#ad73ff", "#ff55c8", "#43eaff"], ja = [0, 3, 5, 7, 9, 12, 14, 16, 19], Ba = [0, 3, 19], Oa = "./assets/replays/libero/selection-frames.jpg", Mt = Array.from({ length: 40 }, (e, t) => ({
  column: t % 8,
  row: Math.floor(t / 8)
})), Vt = (e) => Math.max(0, Math.min(1, e)), Ce = (e) => {
  const t = Vt(e);
  return t * t * (3 - 2 * t);
}, $e = (e) => {
  const t = Math.sin(e * 127.1 + 311.7) * 43758.5453;
  return t - Math.floor(t);
}, we = (e, t, a) => e + (t - e) * a;
function Yt({ x: e, y: t, width: a, height: o }, s) {
  return Array.from({ length: s }, (i, c) => {
    const p = c / s * (a + o) * 2;
    return p < a ? { x: e + p, y: t } : p < a + o ? { x: e + a, y: t + p - a } : p < a * 2 + o ? { x: e + a * 2 + o - p, y: t + o } : { x: e, y: t + (a + o) * 2 - p };
  });
}
const ut = Kt.map((e, t) => ({ x: 92 + t * 254, y: 480 - t * 146, width: 224, height: 140 })), Ha = ut.map((e) => Yt(e, 180)), Ct = Array.from({ length: 20 }, (e, t) => {
  const a = ja.indexOf(t), o = a % 3, s = { x: 76 + t % 4 * 216, y: 86 + Math.floor(t / 4) * 116, width: 144, height: 90 }, i = Yt(s, 60);
  return {
    index: t,
    frame: s,
    group: o,
    delay: $e(t + 8) * 0.12,
    pixels: i.map((c, p) => ({
      ...c,
      target: a < 0 ? c : Ha[o][Math.floor(a / 3) * i.length + p],
      driftX: ($e(t * i.length + p + 1) - 0.4) * 180,
      driftY: 36 + $e(t * i.length + p + 2) * 180,
      delay: $e(t * i.length + p + 3) * 0.08
    }))
  };
});
function Na(e, t, a, o, s) {
  const { index: i, frame: c, group: p } = a, S = i % 5 * 160, v = Math.floor(i / 5) * 100, d = Ce((o - 0.4 - a.delay * 0.4) / 0.4), h = p >= 0, y = Ba[p] === i;
  if (s === 1 || d === 1 && !y) return;
  const k = h ? d : s;
  if (k === 0 || d === 1 && y) {
    const { x: q, y: l, width: g, height: n } = k === 0 ? c : ut[p];
    e.globalAlpha = 1, e.drawImage(t, S, v, 160, 100, q, l, g, n);
    return;
  }
  const b = ut[p] ?? c, $ = Math.sin(d * Math.PI);
  e.globalAlpha = h ? y ? 1 : 1 - d : 1 - s, Mt.forEach(({ column: q, row: l }, g) => {
    const n = i * Mt.length + g, r = c.x + q * c.width / 8, u = c.y + l * c.height / 5, m = b.x + (y ? q * b.width / 8 : b.width / 2), w = b.y + (y ? l * b.height / 5 : b.height / 2), M = h ? $ : s, C = ($e(n + 1) - 0.5) * 160 * M, E = (40 + $e(n + 2) * 140) * M, O = 1 - (h && y ? $ * 0.5 : k * 0.85), B = we(c.width, b.width, d) / 8 * O, F = we(c.height, b.height, d) / 5 * O;
    e.drawImage(
      t,
      S + q * 20,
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
function za(e, t) {
  const a = e.querySelector(".method-scroll"), o = a.querySelector(".method-sticky"), s = a.querySelector(".record-selection canvas"), i = s.getContext("2d");
  if (!i) return;
  const c = new Image();
  let p = -1;
  const S = (v) => {
    i.clearRect(0, 0, s.width, s.height);
    const d = Ce((v - 0.08) / 0.2);
    if (c.naturalWidth)
      for (const h of Ct) {
        const y = h.group < 0 ? Ce((v - 0.14 - h.delay) / 0.24) : 0;
        Na(i, c, h, v, y);
      }
    for (const h of Ct) {
      const y = h.group >= 0, k = y ? 0 : Ce((v - 0.14 - h.delay) / 0.24);
      if (k !== 1) {
        i.fillStyle = y ? Kt[h.group] : "#7a739f";
        for (const b of h.pixels) {
          const $ = Ce((v - 0.4 - b.delay) / 0.42), q = Math.sin($ * Math.PI), l = we(b.x, b.target.x, $) + b.driftX * (y ? q * 0.6 : k), g = we(b.y, b.target.y, $) - b.driftY * (y ? q : k), n = y ? 0.6 + d * 0.4 : (1 - k) * 0.65, r = y ? 2.8 + $ * 0.6 : 3.4 * (1 - k * 0.7);
          i.globalAlpha = n * 0.12, i.fillRect(Math.round(l) - 2, Math.round(g) - 2, r + 4, r + 4), i.globalAlpha = n, i.fillRect(Math.round(l), Math.round(g), r, r);
        }
      }
    }
    i.globalAlpha = 1, s.dataset.progress = v.toFixed(3);
  };
  c.addEventListener("load", () => {
    p >= 0 && S(p);
  }, { once: !0 }), c.src = Oa, t.watch(a, () => {
    if (t.paused && !t.reduced && p >= 0) return;
    const v = Number.parseFloat(getComputedStyle(o).top) || 0, d = Math.max(1, a.offsetHeight - o.offsetHeight), h = t.reduced ? 1 : Vt((v - a.getBoundingClientRect().top) / d);
    h !== p && S(h), p = h;
  });
}
const Ve = (e, t = 0, a = 1) => Math.max(t, Math.min(a, e)), Wa = (e) => {
  const t = Ve(e);
  return t * t * (3 - 2 * t);
};
function Da(e) {
  var k;
  const t = matchMedia("(prefers-reduced-motion: reduce)"), a = e.querySelector("#motion-toggle"), o = /* @__PURE__ */ new Map();
  let s = !1, i = 0, c = 0, p = 0;
  function S(b) {
    i = 0;
    const $ = c ? Math.min(0.08, (b - c) / 1e3) : 0;
    if (c && b - c < 32 && !v()) {
      i = requestAnimationFrame(S);
      return;
    }
    c = b, v() || (p += $), o.forEach((q) => {
      q.visible && q.draw(p, v() ? 0 : $);
    }), !v() && [...o.values()].some((q) => q.visible) && (i = requestAnimationFrame(S));
  }
  function v() {
    return s || t.matches || document.hidden || !y;
  }
  function d() {
    i || (c = 0, i = requestAnimationFrame(S));
  }
  function h() {
    e.dataset.motion = v() ? "paused" : "running", a.textContent = s ? "Resume motion" : t.matches || !y ? "Motion reduced" : "Pause motion", a.setAttribute("aria-pressed", String(s || t.matches || !y)), a.disabled = t.matches || !y, d();
  }
  const y = typeof IntersectionObserver > "u" ? null : new IntersectionObserver((b) => {
    b.forEach(($) => {
      const q = o.get($.target);
      q && (q.visible = $.isIntersecting);
    }), d();
  }, { rootMargin: "60px 0px" });
  return a.addEventListener("click", () => {
    s = !s, h();
  }), (k = t.addEventListener) == null || k.call(t, "change", h), document.addEventListener("visibilitychange", h), h(), {
    get reduced() {
      return t.matches || !y;
    },
    get paused() {
      return v();
    },
    refresh: d,
    watch(b, $) {
      o.set(b, { draw: $, visible: !y }), y == null || y.observe(b), $(p, 0);
    }
  };
}
function Ka(e, t) {
  const a = (o) => {
    const s = Math.sin(o * 127.1 + 311.7) * 43758.5453;
    return s - Math.floor(s);
  };
  ["context", "results"].forEach((o) => {
    const s = e.querySelector(`#${o} .section-head`), i = document.createElement("canvas");
    i.width = 360, i.height = 240, i.className = "particle-glyph", i.setAttribute("aria-hidden", "true"), s.append(i), s.classList.add("has-glyph");
    const c = document.createElement("canvas");
    c.width = 60, c.height = 40;
    const p = c.getContext("2d");
    p.strokeStyle = "#fff", p.fillStyle = "#fff", p.lineWidth = 2, [10, 23, 36, 49].forEach((k, b) => p.fillRect(k, 32 - (b + 1) * 6, 6, (b + 1) * 6)), p.fillRect(7, 34, 50, 1);
    const S = p.getImageData(0, 0, 60, 40).data, v = [];
    for (let k = 0; k < 40; k++) for (let b = 0; b < 60; b++) {
      if (S[(k * 60 + b) * 4 + 3] < 100) continue;
      const $ = k * 60 + b, q = Math.sqrt(-2 * Math.log(Math.max(1e-4, a($ + 1)))) * 90, l = a($ + 2) * Math.PI * 2;
      v.push({ x: b * 6, y: k * 6, x0: 180 + Math.cos(l) * q, y0: 120 + Math.sin(l) * q, delay: a($ + 3) * 0.24 });
    }
    const d = i.getContext("2d"), h = getComputedStyle(s).getPropertyValue("--ink").trim() || "#eef0ff";
    let y = 0;
    t.watch(s, (k, b) => {
      const $ = i.getBoundingClientRect().top, q = t.reduced ? 1 : Ve((innerHeight * 0.95 - $) / Math.max(1, innerHeight * 0.6));
      y += (q - y) * (b ? 1 - Math.exp(-b / 0.14) : 1), d.clearRect(0, 0, 360, 240), d.fillStyle = h;
      for (let l = 0; l < 180; l++) {
        const g = a(l + Math.floor(k * 2) * 53);
        g < 0.65 || (d.globalAlpha = (0.08 + g * 0.1) * (1 - y * 0.6), d.fillRect(Math.floor(a(l) * 60) * 6, Math.floor(a(l + 9) * 40) * 6, 3, 3));
      }
      v.forEach((l, g) => {
        const n = Wa((y - l.delay) / (1 - l.delay)), r = l.x0 + (l.x - l.x0) * n, u = l.y0 + (l.y - l.y0) * n;
        d.fillStyle = g % 11 === 0 ? "#0f9d87" : h, d.globalAlpha = 0.35 + n * 0.6, d.fillRect(r, u, 1.5 + n * 2, 1.5 + n * 2), n > 0 && n < 0.95 && (d.strokeStyle = "#0f9d87", d.globalAlpha = 0.1 * Math.sin(n * Math.PI), d.beginPath(), d.moveTo(l.x0, l.y0), d.lineTo(r, u), d.stroke());
      }), d.globalAlpha = 1, i.dataset.progress = y.toFixed(2);
    });
  });
}
function Va(e, t) {
  if (typeof IntersectionObserver > "u") return;
  const a = new IntersectionObserver((o) => o.forEach((s) => {
    s.isIntersecting && (s.target.classList.add("is-revealed"), a.unobserve(s.target), s.target.matches(".results") && s.target.querySelectorAll("dd").forEach((i) => {
      const c = i.textContent, p = c.match(/^([−+]?)(\d+(?:\.\d+)?)(.*)$/);
      if (!p || c.includes("→") || t.reduced || t.paused) return;
      const S = performance.now(), v = p[2].includes(".") ? 1 : 0;
      function d(h) {
        const y = t.paused ? 1 : Ve((h - S) / 1100);
        i.textContent = p[1] + (Number(p[2]) * (1 - Math.pow(1 - y, 3))).toFixed(v) + p[3], y < 1 ? requestAnimationFrame(d) : i.textContent = c;
      }
      requestAnimationFrame(d);
    }));
  }), { threshold: 0.16 });
  e.querySelectorAll(".section-head h2, .results").forEach((o) => {
    if (o.matches("h2")) {
      const s = o.textContent.match(/[^.]+\.?/g) ?? [];
      o.textContent = "", s.forEach((i, c) => {
        const p = document.createElement("span");
        p.className = "reveal-line";
        const S = document.createElement("span");
        S.textContent = i.trim() + " ", S.style.setProperty("--line-index", String(c)), p.append(S), o.append(p);
      });
    }
    o.classList.add("scroll-reveal"), a.observe(o);
  });
}
function Ya(e, t) {
  const a = Da(e);
  da(e, a), Ka(e, a), za(e, a), Va(e, a);
  const o = Fa(e, t, a), s = e.querySelector("#memory-image"), i = e.querySelector("#memory-glitch"), c = i.getContext("2d");
  let p = 0, S = -1;
  return s.addEventListener("load", () => {
    if (cancelAnimationFrame(p), a.reduced || a.paused) {
      i.hidden = !0;
      return;
    }
    const v = document.createElement("canvas");
    v.width = 820, v.height = 420;
    const d = v.getContext("2d");
    d.filter = "grayscale(.85) contrast(1.3) brightness(1.2)", d.drawImage(s, 0, 0, 820, 420);
    const h = d.getImageData(0, 0, 820, 420), y = new Uint8ClampedArray(h.data);
    for (let $ = 0; $ < 420; $++) for (let q = 0; q < 820; q++) {
      const l = ($ * 820 + q) * 4, g = ($ * 820 + Math.min(819, q + 4)) * 4, n = ($ * 820 + Math.max(0, q - 4)) * 4;
      h.data[l] = y[g], h.data[l + 2] = y[n + 2];
    }
    d.putImageData(h, 0, 0);
    const k = performance.now();
    i.hidden = !1;
    function b($) {
      const q = Ve(($ - k) / 650);
      c.clearRect(0, 0, 820, 420), c.globalAlpha = 1 - q;
      for (let l = 0; l < 420; l += 14) {
        const g = Math.sin(l * 3.1 + $ * 0.07) * 22 * (1 - q);
        c.drawImage(v, 0, l, 820, Math.min(14, 420 - l), g, l, 820, Math.min(14, 420 - l)), c.fillStyle = l % 28 === 0 ? "#7fe9d622" : "#14c9a822", c.fillRect(g, l, 820, 1);
      }
      q < 1 && !a.paused ? p = requestAnimationFrame(b) : (i.hidden = !0, c.globalAlpha = 1);
    }
    p = requestAnimationFrame(b);
  }), {
    memoryChanged(v) {
      if (v === S) return;
      S = v;
      const d = s.parentElement;
      d.classList.remove("memory-pop"), d.offsetWidth, d.classList.add("memory-pop");
    },
    syncReplay(v, d, h) {
      o(v, d, h);
    }
  };
}
function Pe([e, t, a]) {
  return [412 + 118 * e + 63 * a, 291 + 15 * e + 48 * a - 109 * t, a];
}
function Ua(e, t, a, o) {
  const s = Math.round(t * o), i = Math.round(a * o), c = e.createImageData(s, i), p = new Uint32Array(c.data.buffer), S = new Float32Array(p.length), v = [], d = [], h = /* @__PURE__ */ new Map();
  function y() {
    S.fill(-1 / 0), p.fill(4278912261), v.length = 0, d.length = 0;
  }
  function k(r, u, m, w) {
    const M = Math.max(0, Math.floor(Math.min(r[0], u[0], m[0]))), C = Math.max(0, Math.floor(Math.min(r[1], u[1], m[1]))), E = Math.min(s - 1, Math.ceil(Math.max(r[0], u[0], m[0]))), O = Math.min(i - 1, Math.ceil(Math.max(r[1], u[1], m[1]))), B = u[0] - r[0], F = u[1] - r[1], W = m[0] - r[0], H = m[1] - r[1], T = B * H - F * W;
    if (!(Math.abs(T) < 1e-3))
      for (let z = C; z <= O; z++) {
        const G = z + 0.5 - r[1];
        let _ = z * s + M;
        for (let L = M; L <= E; L++, _++) {
          const A = L + 0.5 - r[0], P = (A * H - G * W) / T, R = (G * B - A * F) / T;
          if (P < 0 || R < 0 || P + R > 1) continue;
          const D = r[2] + P * (u[2] - r[2]) + R * (m[2] - r[2]);
          D > S[_] && (S[_] = D, p[_] = w);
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
      const [C, E, O] = Pe(M);
      return [C * o, E * o, O];
    });
    for (let M = 1; M < w.length - 1; M++)
      k(w[0], w[M], w[M + 1], m);
  }
  function $(r, u, m) {
    const w = Math.floor(r * o), M = Math.floor(u * o);
    return w >= 0 && w < s && M >= 0 && M < i && m + 0.028 >= S[M * s + w];
  }
  function q(r, u, m = 1, w = !1) {
    v.push({ points: r, tone: u, thickness: m, dashed: w });
  }
  function l(r, u, m) {
    d.push({ text: r, position: u, tone: m });
  }
  function g() {
    e.putImageData(c, 0, 0), e.lineCap = "round", e.lineJoin = "round";
    for (const { points: r, tone: u, thickness: m, dashed: w } of v) {
      const M = r.map(Pe);
      e.beginPath();
      let C = !1, E = 0;
      for (let O = 1; O < M.length; O++) {
        const [B, F, W] = M[O - 1], [H, T, z] = M[O], G = Math.hypot(H - B, T - F), _ = Math.max(1, Math.ceil(G * 1.35));
        for (let L = 0; L <= _; L++) {
          const A = L / _, P = B + (H - B) * A, R = F + (T - F) * A;
          (!w || (E + A * G) % 9 < 4) && $(P, R, W + (z - W) * A) ? (C ? e.lineTo(P, R) : e.moveTo(P, R), C = !0) : C = !1;
        }
        E += G;
      }
      e.strokeStyle = u, e.lineWidth = m, e.stroke();
    }
    e.font = '600 13px "IBM Plex Mono", monospace';
    for (const { text: r, position: u, tone: m } of d) {
      const [w, M, C] = Pe(u);
      $(w, M, C) && (e.fillStyle = m, e.fillText(r, w, M));
    }
  }
  function n(r) {
    return $(...Pe(r));
  }
  return { begin: y, surface: b, stroke: q, label: l, finish: g, pointVisible: n };
}
const Q = [-1.84, 0.56, -0.41], Ze = [-1.14, 0.7, 0.39], pe = {
  A: [1.5, 0, -0.98],
  B: [1.74, 0, 0.08],
  C: [1.45, 0, 1.18]
}, Je = { w: 0.34, d: 0.32, h: 0.055 }, Qe = 0.028, At = 0.072, et = 0.212, Ga = 0.249, Et = {
  ring: [-0.78, 0, 0.92],
  cube: [0.12, 0, 1.18],
  cylinder: [0.5, 0, -0.55]
}, tt = {
  ring: [pe.A[0], Qe, pe.A[2]],
  cube: [pe.B[0], Qe, pe.B[2]],
  cylinder: [pe.C[0], Qe, pe.C[2]]
}, N = {
  line: "#bbc0df",
  dim: "#787d9d",
  grid: "#232438",
  accent: "#7fe9d6",
  dimAccent: "#2f7f73",
  pale: "#eef0ff",
  panel: "#10101e"
}, ge = (e) => {
  const t = Math.max(0, Math.min(1, e));
  return t * t * (3 - 2 * t);
}, Ut = (e, t, a) => [
  e[0] + (t[0] - e[0]) * a,
  e[1] + (t[1] - e[1]) * a,
  e[2] + (t[2] - e[2]) * a
], U = ([e, t, a], o) => [e, t + o, a];
function Rt(e, t, a, o) {
  const s = ge((a - 0.18) / 0.64), i = Math.min(ge(a / 0.22), ge((1 - a) / 0.22));
  return U(Ut(e, t, s), o * i);
}
const pt = [
  { part: "ring", handle: 0.16 },
  { part: "cube", handle: 0.27 },
  { part: "cylinder", handle: 0.3 }
];
function Xa(e) {
  const t = Math.min(se.length - 1, Math.floor(e)), a = Math.min(1, e - t), o = { ...Et };
  let s = Ze, i, c = !1;
  const p = 0.55, S = 0.46;
  pt.forEach(({ part: d, handle: h }, y) => {
    const k = y * 2 + 1, b = k + 1, $ = Et[d], q = tt[d], l = pt[y - 1], g = l ? U(tt[l.part], l.handle + 0.24) : Ze;
    if (t === k)
      i = d, a < p ? s = Rt(g, U($, h), a / p, 0.14) : (o[d] = U($, S * ge((a - p) / (1 - p))), s = U(o[d], h), c = !0);
    else if (t === b) {
      i = d;
      const n = Math.min(1, a / Me), [r, , u] = Ut($, q, ge(n / 0.72));
      o[d] = [r, S + (q[1] - S) * ge((n - 0.65) / 0.35), u], c = a < Me, s = U(o[d], h + (c ? 0 : 0.24 * ge((a - Me) / (1 - Me))));
    } else t > b && (o[d] = q);
  });
  const v = U(tt.cylinder, 0.54);
  return t === 7 && (s = v), t === 8 && (s = Rt(v, Ze, a, 0.16)), { tip: s, objects: o, activePart: i, closed: c };
}
function Gt(e, t = window.devicePixelRatio) {
  const a = Math.min(2, Math.max(1, t));
  e.width = Math.round(Oe * a), e.height = Math.round(He * a);
  const o = e.getContext("2d");
  if (!o) return (l) => !1;
  const s = o;
  s.scale(a, a);
  const i = Ua(s, Oe, He, a), { stroke: c, label: p } = i;
  function S(l, g, n = N.panel) {
    i.surface(l, n), c([...l, l[0]], g, 1.15);
  }
  function v([l, g, n], r) {
    return Array.from({ length: 24 }, (u, m) => {
      const w = m * Math.PI / 12;
      return [l + r * Math.cos(w), g, n + r * Math.sin(w)];
    });
  }
  function d(l, g, n) {
    const r = v(l, g);
    c([...r, r[0]], n, 1.25);
  }
  function h([l, g, n], r, u) {
    return [[l - r, g, n - u], [l + r, g, n - u], [l + r, g, n + u], [l - r, g, n + u]];
  }
  function y(l, g, n, r, u, m = !1) {
    const w = h(l, g, n), M = w.map((C) => U(C, r));
    m ? S(w, u, "#0b0b16") : S(M, u);
    for (let C = 0; C < 4; C++) {
      const E = (C + 1) % 4;
      S([w[C], w[E], M[E], M[C]], u);
    }
  }
  function k(l, g) {
    const n = v(l, 0.145), r = v(U(l, At), 0.145), u = v(U(l, At), 0.078), m = v(l, 0.078);
    for (let w = 0; w < r.length; w++) {
      const M = (w + 1) % r.length;
      i.surface([r[w], r[M], u[M], u[w]], "#1d1934"), i.surface([n[w], n[M], r[M], r[w]], N.panel), i.surface([m[w], m[M], u[M], u[w]], N.panel);
    }
    for (const w of [n, r, u]) c([...w, w[0]], g, 1.3);
  }
  function b(l, g) {
    const n = v(l, 0.106), r = v(U(l, Ga), 0.106);
    S(r, g, "#1d1934");
    for (let u = 0; u < r.length; u++) {
      const m = (u + 1) % r.length;
      i.surface([n[u], n[m], r[m], r[u]], N.panel);
    }
    c([...n, n[0]], g, 1.25);
    for (const u of [0, 12]) c([n[u], r[u]], g);
  }
  function $(l, g, n) {
    S([
      U(l, n),
      U(g, n),
      U(g, -n),
      U(l, -n)
    ], N.line);
  }
  function q(l, g) {
    const n = v(l, g);
    S(n, N.line, "#11111f");
  }
  return (l) => {
    var W;
    const { tip: g, objects: n, activePart: r, closed: u } = Xa(l);
    i.begin();
    for (let H = -6; H <= 5; H++) c([[H * 0.38, 0, -1.68], [H * 0.38, 0, 1.56]], N.grid);
    for (let H = -4; H <= 3; H++) c([[-2.28, 0, H * 0.4], [2.08, 0, H * 0.4]], N.grid);
    const m = h([-0.1, 0, -0.06], 2.18, 1.62);
    c([...m, m[0]], N.dim);
    for (const [H, T] of Object.entries(pe)) {
      const z = r !== void 0 && r === ((W = pt[["A", "B", "C"].indexOf(H)]) == null ? void 0 : W.part);
      y(T, Je.w, Je.d, Je.h, z ? N.dimAccent : N.dim, !0), p(H, [T[0] + 0.4, 0.16, T[2]], z ? N.accent : N.line);
    }
    k(n.ring, r === "ring" ? N.accent : N.pale), y(n.cube, et / 2, et / 2, et, r === "cube" ? N.accent : N.pale), b(n.cylinder, r === "cylinder" ? N.accent : N.pale);
    const w = [Q[0] + (g[0] - Q[0]) * 0.47, 1.46 - 0.09 * g[0], -0.47], M = U(g, 0.16);
    y([Q[0], 0, Q[2]], 0.3, 0.22, 0.15, N.dim), d([Q[0], 0.16, Q[2]], 0.21, N.line), $([Q[0], 0.16, Q[2]], Q, 0.08), $(Q, w, 0.085), $(w, M, 0.057), q(Q, 0.082), q(w, 0.069), q(M, 0.049), c([M, g], N.line, 1.4);
    const C = u ? r === "ring" ? 0.15 : 0.112 : 0.205, [E, O, B] = g, F = [[E - C, O, B], [E + C, O, B]];
    c(F, N.pale, 1.4);
    for (const H of F)
      c([H, U(H, -0.12)], u ? N.accent : N.line, 1.65);
    i.finish();
  };
}
const I = document.querySelector("#app");
if (!I) throw new Error("Missing #app root element.");
const _a = se.length - 1, le = 100, ee = se.length * le, Ne = 3600, Xt = (e) => (e * Ne / 1e3).toFixed(1), _t = { pending: "Pending", current: "Current", kept: "Available", dropped: "Dropped" }, Za = [
  Aa,
  { title: "Real world", numbers: [["−71.9%", "Input tokens"], ["−52.5%", "Latency"], ["69.7% → 85.0%", "Success rate"]] }
], Ja = {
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
    ${ca}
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
                ${ye.map((a, o) => `<li class="memory-flow-record" data-flow-record="${o}">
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
            <tbody>${Fe.map((e, t) => `
              <tr data-lane="${t}">
                <th scope="row">${e}</th>
                ${ye.map(() => '<td class="memory-cell"></td>').join("")}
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
  ${xa}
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
    <div class="grid two">${Za.map((e) => `
      <article class="panel results"><h3>${e.title}</h3>
        <dl>${e.numbers.map(([t, a]) => `<div><dt>${a}</dt><dd>${t}</dd></div>`).join("")}</dl>
        ${e.note ? `<p>${e.note}</p>` : ""}
      </article>`).join("")}
    </div>
    ${Ra}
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
const Qa = I.querySelector("#tabletop-canvas"), es = Gt(Qa), Pt = I.querySelector("#robot-action"), Lt = I.querySelector("#robot-memory"), Tt = I.querySelector("#sort-count"), ts = I.querySelector("#memory-stage"), at = I.querySelector("#memory-image"), st = I.querySelector("#frame-focus"), as = I.querySelector("#frame-time"), ss = I.querySelector("#frame-title"), ns = I.querySelector("#frame-detail"), os = I.querySelector("#memory-status"), ft = I.querySelectorAll("[data-frame]"), rs = I.querySelectorAll("[data-lane]"), ne = document.createElement("canvas"), is = Gt(ne, 1), ve = ne.getContext("2d"), ze = ye.map((e, t) => {
  var S;
  is(t), t === 0 && ve && (ve.fillStyle = "#10101e", ve.fillRect(42, 36, 327, 56), ve.font = "600 15px monospace", ve.fillStyle = "#7fe9d6", ve.fillText("Ring → A · Cube → B · Cylinder → C", 54, 70));
  const a = ne.toDataURL(), o = document.createElement("canvas");
  o.width = 208, o.height = 122;
  const s = Math.round(ne.width * 0.46), i = Math.round(s * o.height / o.width), c = Math.max(0, Math.min(ne.width - s, ne.width * e.focus[0] / 100 - s / 2)), p = Math.max(0, Math.min(ne.height - i, ne.height * e.focus[1] / 100 - i / 2));
  return (S = o.getContext("2d")) == null || S.drawImage(ne, c, p, s, i, 0, 0, o.width, o.height), { full: a, thumbnail: o.toDataURL() };
}), gt = Ya(I, ze);
let ce = 3;
function Zt(e, t) {
  const a = ye[e];
  at.src !== ze[e].full && (at.src = ze[e].full), at.alt = a.detail, st.style.left = `${a.focus[0]}%`, st.style.top = `${a.focus[1]}%`, st.classList.toggle("rule-focus", e === 0), as.textContent = `${Xt(e)} s`, ss.textContent = a.title, ns.textContent = a.detail, os.innerHTML = Fe.map((o, s) => {
    const i = Ke(s, t, e, ce);
    return `<li data-state="${i}">${o} <strong>${_t[i]}</strong></li>`;
  }).join(""), ft.forEach((o, s) => o.setAttribute("aria-pressed", String(s === e))), gt.memoryChanged(e);
}
function Jt(e) {
  ts.textContent = `At ${Xt(e)} s · ${se[e].name}` + (e >= xt ? " · The routing rule remains available to Full History and SKIM." : ""), ft.forEach((t, a) => {
    const o = a > e, s = t.querySelector("img");
    t.disabled = o, s.hidden = o, !o && !s.hasAttribute("src") && (s.src = ze[a].thumbnail);
  }), rs.forEach((t, a) => {
    t.querySelectorAll("td").forEach((o, s) => {
      const i = Ke(a, e, s, ce);
      o.dataset.state = i, o.textContent = _t[i];
    });
  }), Zt(e >= xt ? 0 : e, e);
}
const Qt = I.querySelector(".demo-metrics"), ea = [...Qt.querySelectorAll(".pixel-vessel")], ls = ea.map(La), cs = ["Keeps the full history", "Keeps only recent records", "Keeps selected records"];
let It = "";
function ta(e, t) {
  if (Qt.hidden) return;
  const a = `${e}:${ce}`;
  a !== It && (It = a, ea.forEach((o, s) => {
    var c;
    const i = ye.filter((p, S) => {
      const v = Ke(s, e, S, ce);
      return v === "kept" || v === "current";
    }).length;
    ls[s](16 + 20 * i, 1, t && ((c = I.querySelector("#motion-toggle")) == null ? void 0 : c.getAttribute("aria-pressed")) !== "true"), o.querySelector(".pixel-state").textContent = cs[s];
  }));
}
const ds = I.querySelector("#comparison");
function aa(e) {
  const { label: t, values: a, unit: o, reduction: s } = Ja[e];
  ds.innerHTML = `
    <p class="chart-summary"><strong>${s} lower</strong> <span>${t.toLowerCase()} with SKIM</span></p>
    ${a.map((i, c) => `
      <div class="bar-row">
        <span>${c === 0 ? "Full History" : "SKIM"}</span><strong>${i.toFixed(1)}${o}</strong>
        <div class="track" aria-hidden="true"><div class="bar ${c === 1 ? "skim-bar" : ""}" style="width:${i / Math.max(...a) * 100}%"></div></div>
      </div>`).join("")}`;
}
const mt = I.querySelectorAll("[data-timeline-position]"), yt = I.querySelectorAll("[data-play-timeline]"), us = I.querySelectorAll("#replay-time, [data-replay-clock]"), nt = I.querySelector("#full-replay"), Le = I.querySelector(".tabletop-player");
document.fullscreenEnabled && Le.requestFullscreen && (nt.hidden = !1, nt.addEventListener("click", () => {
  (document.fullscreenElement === Le ? document.exitFullscreen() : Le.requestFullscreen()).catch(() => {
  });
}), document.addEventListener("fullscreenchange", () => {
  nt.setAttribute("aria-label", document.fullscreenElement === Le ? "Exit full screen" : "Full screen");
}));
const sa = window.matchMedia("(prefers-reduced-motion: reduce)");
let Se = -1, Ae = 0, be;
function We(e) {
  Ae = e;
  const t = Math.min(_a, Math.floor(e / le)), a = String(Math.round(e));
  mt.forEach((d) => {
    d.value !== a && (d.value = a);
  });
  const o = Math.floor(e / le * Ne / 1e3), s = Math.floor(se.length * Ne / 1e3), i = `0:${String(o).padStart(2, "0")} / 0:${s}`, c = `${Ta(e / le)} / 3 sorted`;
  Tt.textContent !== c && (Tt.textContent = c), us.forEach((d) => {
    d.textContent !== i && (d.textContent = i);
  });
  const p = sa.matches && e < ee ? t : e / le;
  es(p), gt.syncReplay(t, ce, e === ee);
  const S = se[t].memory;
  Lt.textContent !== S && (Lt.textContent = S);
  const v = e === ee ? "Complete · all three objects sorted" : se[t].action;
  ta(t, be !== void 0), Pt.textContent !== v && (Pt.textContent = v), t !== Se && (Se = t, mt.forEach((d) => d.setAttribute("aria-valuetext", se[t].name)), Jt(t));
}
function De() {
  be !== void 0 && window.cancelAnimationFrame(be), be = void 0;
  const e = Ae === ee;
  yt.forEach((t) => {
    t.textContent = e ? "↻ Replay" : "▶ Play", t.setAttribute("aria-label", e ? "Replay timeline" : "Play timeline");
  });
}
function ps(e) {
  De(), We(e);
}
function ms() {
  if (be !== void 0) {
    De();
    return;
  }
  Ae === ee && We(0), yt.forEach((o) => {
    o.textContent = "Ⅱ Pause", o.setAttribute("aria-label", "Pause timeline");
  });
  const e = performance.now(), t = Ae;
  function a(o) {
    const s = Math.min(ee, t + (o - e) * le / Ne);
    We(sa.matches && s < ee ? Math.floor(s / le) * le : s), s === ee ? De() : be = window.requestAnimationFrame(a);
  }
  be = window.requestAnimationFrame(a);
}
yt.forEach((e) => e.addEventListener("click", ms));
mt.forEach((e) => e.addEventListener("input", () => ps(e.valueAsNumber)));
ft.forEach((e, t) => e.addEventListener("click", () => {
  De(), Zt(t, Se);
}));
const Ft = I.querySelectorAll("[data-metric]");
Ft.forEach((e) => e.addEventListener("click", () => {
  Ft.forEach((t) => t.setAttribute("aria-pressed", String(t === e))), aa(e.dataset.metric === "latency" ? "latency" : "tokens");
}));
I.querySelector("#window-size").addEventListener("input", (e) => {
  ce = e.target.valueAsNumber, I.querySelector("#window-value").textContent = `${ce} records`, Jt(Se), ta(Se, !1), gt.syncReplay(Se, ce, Ae === ee);
});
const hs = Ma(I, bt);
We(0);
aa("tokens");
function bt() {
  var o, s;
  const e = location.hash.slice(1);
  hs(e);
  const t = document.getElementById(e);
  if (!t || !(I != null && I.contains(t))) return;
  const a = t.closest(".replay-information-dialog");
  a && !a.open && ((s = (o = a.parentElement) == null ? void 0 : o.querySelector("[data-information-open]")) == null || s.click());
  for (let i = t.parentElement; i && i !== I; i = i.parentElement)
    i instanceof HTMLDetailsElement && (i.open = !0);
  requestAnimationFrame(() => t.scrollIntoView({ behavior: "instant" }));
}
bt();
window.addEventListener("hashchange", bt);
