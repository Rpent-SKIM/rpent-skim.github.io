const Et = ["Vision", "Plan", "Action", "Experience"], Sa = [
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
], $e = [
  { end: 6, label: "Navigate to the dock" },
  { end: 8, label: "Recover from misalignment" },
  { end: 11, label: "Verify the equipment state" },
  { end: 14, label: "Confirm the latch" },
  { end: 16, label: "Decide what to do next" }
];
function ka([e, , t, a = 0, n = 0]) {
  return e === "Vision" || e === "Action" ? (t + a) / 2 : e === "Plan" ? (t + a + t * n) / 3 : t;
}
const ke = Sa.map((e, t) => ({ id: t, modality: e[0], title: e[1], value: ka(e) })), Jt = 0.6;
function qa(e, t = Jt) {
  const a = /* @__PURE__ */ new Set();
  for (const n of Et) {
    const s = e.filter((p) => p.modality === n).sort((p, u) => u.value - p.value || u.id - p.id), r = s.reduce((p, u) => p + u.value, 0);
    let c = 0;
    for (const p of s)
      if (a.add(p.id), c += p.value, t < 1 && r > 0 && c >= r * t) break;
  }
  return a;
}
const Be = 2, Ie = 5.6, xa = 2.25, It = 0.85, Ft = 0.22, Fe = '<span class="observation-icon" aria-hidden="true"><i></i><i></i><i></i></span>', ze = { Vision: "image", Plan: "text", Action: "action", Experience: "experience" }, Ma = [
  { name: "Full", policy: "Keep every block" },
  { name: "Sliding Window", policy: "Keep the latest blocks" },
  { name: "NC", policy: "Select by score coverage" }
], Ca = `<div class="panel request-demo" data-playing="false">
  <header class="request-demo-head">
    <h3>Memory over time</h3>
    <div class="request-playback"><span data-request-pass></span><button class="button" type="button" data-request-play>Pause</button><button class="button" type="button" data-request-replay aria-label="Replay memory comparison">↻ Replay</button></div>
  </header>
  <div class="request-controls">
    <label>Model request <output data-request-number aria-live="off"></output><input aria-label="Model request" data-request type="range" min="1" max="${$e.length}" value="1"></label>
    <label>Sliding Window size <output data-request-window-label aria-live="off"></output><input aria-label="Sliding Window size" data-request-window type="range" min="1" max="8" value="4"></label>
  </div>
  <p class="request-goal" data-request-goal></p>
  <div class="request-viewport">
    <div class="request-camera">
      <div class="request-collection">
        <div class="request-source"><span class="request-source-title">Incoming blocks</span><div class="request-emitter" aria-hidden="true">${Fe}</div><span data-request-incoming></span></div>
        <section class="request-archive" aria-label="Accumulated memory pool">
          <header><h4>Memory pool</h4><span data-request-stored></span></header>
          <ol>${ke.map((e) => `<li data-archive-record="${e.id}" data-kind="${ze[e.modality]}" data-stored="false" title="${e.id + 1} · ${e.modality} · ${e.title}">${Fe}<span>${e.id + 1}</span></li>`).join("")}</ol>
        </section>
        <div class="request-transfers" aria-hidden="true">${ke.map((e) => `<span class="request-transfer" data-transfer="${e.id}" data-kind="${ze[e.modality]}" hidden>${Fe}<span>${e.id + 1}</span></span>`).join("")}</div>
      </div>
      <div class="request-routing"><span data-request-phase></span><span data-request-context></span></div>
      <div class="request-lanes">${Ma.map((e, t) => `<section class="request-lane" data-method="${t}" aria-labelledby="request-method-${t}">
        <header><h4 id="request-method-${t}">${e.name}</h4><span data-request-coverage></span></header>
        <p class="request-policy">${e.policy}</p>
        <ol class="request-memory-pool" aria-label="${e.name} memory blocks in original order">${ke.map((a) => `<li data-record="${a.id}" data-block-number="${a.id + 1}" data-kind="${ze[a.modality]}" data-status="pending"><div class="request-memory-block"><span class="request-block-head">${Fe}<span>${a.id + 1}</span></span><strong>${a.title}</strong></div></li>`).join("")}</ol>
        <details><summary>Score coverage</summary><dl data-request-channels></dl></details>
      </section>`).join("")}</div>
    </div>
  </div>
  <div class="request-legend" aria-label="Memory block types">${Et.map((e) => `<span data-kind="${ze[e]}">${Fe}${e}</span>`).join("")}<span class="request-empty-key">Empty slot · outside this request</span></div>
  <p class="request-status" data-request-status role="status" aria-live="polite" aria-atomic="true"></p>
  <details class="request-explanation"><summary>How NC selects memory</summary><p>Vision uses (relevance + novelty) / 2. Plans use (relevance + critical event + relevance × novelty) / 3. Actions use (state transition + critical event) / 2. Experience uses relevance. NC ranks within each modality and retains the smallest subset meeting ${Jt * 100}% of eligible score mass, then renders the original blocks in chronological order. Blocks remain in the memory pool and are eligible for selection in later requests.</p></details>
  <p class="motion-note">Illustrative normalized scores. Each pass shows ${$e.length} model requests. Plays ${Be} times, then holds the final comparison.</p>
</div>`, Bt = (e) => Math.max(0, Math.min(1, e));
function Ea(e, t) {
  const a = e.querySelector(".request-demo"), n = a.querySelector("[data-request]"), s = a.querySelector("[data-request-window]"), r = a.querySelector("[data-request-play]"), c = a.querySelector("[data-request-replay]"), p = [...a.querySelectorAll(".request-lane")], u = [...a.querySelectorAll("[data-archive-record]")], k = [...a.querySelectorAll("[data-transfer]")], d = a.querySelector(".request-collection"), f = a.querySelector(".request-viewport"), v = a.querySelector(".request-emitter"), M = a.querySelector(".request-camera"), b = a.querySelector("[data-request-status]"), $ = a.querySelector("[data-request-phase]"), S = a.querySelector("[data-request-pass]");
  let i = 0, g = 1, o = 0, l = !t.reduced, h = !1, w = "", x = "", m = t.paused, q = t.reduced;
  function A() {
    var ne;
    const T = $e[i].end, j = ((ne = $e[i - 1]) == null ? void 0 : ne.end) ?? 0, D = o >= xa, z = Math.min(T - j, Math.max(0, 1 + Math.floor((o - It) / Ft))), R = j + z;
    let I = "all";
    D ? o >= 4.6 ? I = "nc" : o >= 3.8 ? I = "window" : o >= 3.1 && (I = "full") : I = "pool";
    const L = l && !m, B = `${I}-${L}-${g}-${h}-${q}-${l}`;
    B !== x && (x = B, M.dataset.focus = L ? I : "all", a.dataset.playing = String(L), r.disabled = q || h, c.disabled = q, r.textContent = l ? "Pause" : "Play", S.textContent = q ? "Reduced motion" : h ? `Complete · ${Be} passes` : `Pass ${g} / ${Be}`);
    const K = `${i}-${R}-${D}-${s.value}-${h}`;
    if (K !== w) {
      w = K, n.value = String(i + 1), a.querySelector("[data-request-number]").textContent = `${i + 1} / ${$e.length}`, a.querySelector("[data-request-window-label]").textContent = `${s.value} blocks`, a.querySelector("[data-request-goal]").textContent = $e[i].label, a.querySelector("[data-request-incoming]").textContent = `+${T - j} this round`, a.querySelector("[data-request-stored]").textContent = `${R} stored`, $.textContent = D ? `Context for request ${i + 1}` : `Collecting for request ${i + 1}`;
      const y = a.querySelector("[data-request-context]");
      y.textContent = !D && i > 0 ? `Pools show request ${i} until collection ends` : "Stable prefix + current observation in every request", u.forEach((V, _) => {
        V.dataset.stored = String(_ < R), V.setAttribute("aria-label", `${_ + 1}. ${ke[_].modality}. ${ke[_].title}. ${_ < R ? "Stored in memory pool" : "Awaiting arrival"}`);
      });
      const E = ke.slice(0, D ? T : j), F = [new Set(E.map((V) => V.id)), new Set(E.slice(-s.valueAsNumber).map((V) => V.id)), qa(E)];
      p.forEach((V, _) => {
        const ce = F[_];
        V.querySelector("[data-request-coverage]").textContent = `${ce.size} / ${E.length} blocks`, V.querySelectorAll("[data-record]").forEach((te, re) => {
          const ee = re >= E.length ? "pending" : ce.has(re) ? "included" : "omitted";
          te.dataset.status = ee;
          const le = ke[re], oe = `${re + 1}. ${le.modality}. ${le.title}. Score ${le.value.toFixed(2)}. ${ee === "included" ? "Included in context" : ee === "omitted" ? "Outside the current context" : "Awaiting selection"}`;
          te.setAttribute("aria-label", oe), te.title = oe;
        }), V.querySelector("[data-request-channels]").innerHTML = Et.map((te) => {
          const re = E.filter((oe) => oe.modality === te), ee = re.reduce((oe, C) => oe + C.value, 0), le = re.filter((oe) => ce.has(oe.id)).reduce((oe, C) => oe + C.value, 0);
          return `<div><dt>${te}</dt><dd>${ee ? `${Math.round(100 * le / ee)}%` : "—"}</dd></div>`;
        }).join("");
      }), D && (b.textContent = `Request ${i + 1}. Full keeps ${F[0].size} blocks. Sliding Window keeps ${F[1].size}. NC selects ${F[2].size}.${h ? ` ${Be} passes complete.` : ""}`);
    }
    if (q || R === T) {
      k.forEach((y) => {
        y.hidden || (y.hidden = !0);
      });
      return;
    }
    const H = d.getBoundingClientRect(), Q = H.width / d.offsetWidth || 1, U = v.getBoundingClientRect(), Z = U.left + U.width / 2, ie = U.top + U.height / 2;
    k.forEach((y, E) => {
      const F = (o - (E - j) * Ft) / It;
      if (y.hidden = E < j || E >= T || F < 0 || F >= 1, y.hidden) return;
      const V = u[E].getBoundingClientRect(), _ = 1 - Math.pow(1 - Bt(F), 3), ce = (Z - H.left + (V.left + V.width / 2 - Z) * _) / Q, te = (ie - H.top + (V.top + V.height / 2 - ie) * _) / Q - Math.sin(F * Math.PI) * 22;
      y.style.transform = `translate(${ce}px, ${te}px) translate(-50%, -50%) scale(${1 - F * 0.25})`, y.style.opacity = String(Bt(F * 8));
    });
  }
  function P() {
    i = 0, g = 1, o = 0, h = !1, l = !0, A(), t.refresh();
  }
  n.addEventListener("input", () => {
    i = n.valueAsNumber - 1, o = Ie, l = !1, h = !1, A();
  }), s.addEventListener("input", A), c.addEventListener("click", P), r.addEventListener("click", () => {
    l = !l, A(), t.refresh();
  }), q && (o = Ie), A(), t.watch(f, (T, j) => {
    (!l || !j) && t.paused === m && t.reduced === q || (t.reduced && !q && (l = !1, o = Ie), m = t.paused, q = t.reduced, l && j && (o += j, o >= Ie && (i < $e.length - 1 ? (i++, o = 0) : g < Be ? (g++, i = 0, o = 0) : (o = Ie, l = !1, h = !0))), A());
  });
}
const Qt = `
  <div class="replay-video-retry" data-video-retry hidden>
    <p class="replay-note" role="status">A recording could not load.</p>
    <button class="button" type="button">Reload video</button>
  </div>`;
function ea(e, t, a) {
  const n = e.querySelector("[data-video-retry]");
  function s() {
    n.hidden = !t.some((r) => r.error);
  }
  t.forEach((r) => {
    r.addEventListener("error", () => {
      a(), s();
    }), r.addEventListener("loadedmetadata", s);
  }), n.querySelector("button").addEventListener("click", () => {
    a();
    const r = String(Date.now());
    for (const c of t.filter((p) => p.error)) {
      const p = new URL(c.src);
      p.searchParams.set("reload", r), c.preload = "metadata", c.src = p.href;
    }
    s();
  }), s();
}
const wt = 208, $t = 122, Aa = 65, Ra = 48, Se = 8, La = Array.from(
  { length: Math.ceil($t / Se) },
  (e, t) => Array.from({ length: wt / Se }, (a, n) => {
    const s = n * Se, r = t * Se, c = (t * 37 + n * 17) % 43 / 42;
    return {
      x: s,
      y: r,
      height: Math.min(Se, $t - r),
      delay: (1 - s / wt) * 0.26 + c * 0.18,
      driftX: 12 + c * 51,
      driftY: -14 - (t * 19 + n * 29) % 34,
      spark: (t * 3 + n * 7) % 13 === 0
    };
  })
).flat();
function Ye(e, t, a) {
  const n = e.getContext("2d");
  n.clearRect(0, 0, e.width, e.height), n.fillStyle = "#a59bff";
  const s = (t instanceof HTMLImageElement ? t.naturalWidth : t.width) / wt, r = (t instanceof HTMLImageElement ? t.naturalHeight : t.height) / $t;
  for (const c of La) {
    const p = Math.max(0, (a - c.delay) / (1 - c.delay)), u = p * (0.55 + p * 0.45), k = Math.round(Aa + c.x + c.driftX * u), d = Math.round(Ra + c.y + c.driftY * u), f = 1 - 0.7 * p;
    n.globalAlpha = 1 - p, n.drawImage(t, c.x * s, c.y * r, Se * s, c.height * r, k, d, Math.ceil(Se * f), Math.ceil(c.height * f)), c.spark && p > 0.06 && (n.globalAlpha = (1 - p) * 0.55, n.fillRect(k, d, Math.ceil(4 * f), Math.ceil(4 * f)));
  }
  n.globalAlpha = 1;
}
const jt = { pending: "Not yet observed", kept: "Included in model input", dropped: "Not included in model input", current: "Latest action, included in model input" };
function Pa(e, t, a, n) {
  return `<section class="memory-flow-method" aria-labelledby="replay-memory-${a}">
    <header><h4 id="replay-memory-${a}">${t}</h4><span class="memory-flow-budget"></span><span class="memory-flow-count"></span></header>
    <div class="memory-flow-board" data-phase="timeline">
      <ol class="memory-flow-grid" aria-label="Sampled visual observations in action order">${e.steps.map((s) => `<li class="memory-flow-record" data-state="pending">
        <div class="memory-flow-slot"><img src="${n(s)}" width="208" height="122" alt=""><canvas width="338" height="218" aria-hidden="true" hidden></canvas></div>
        <span class="replay-memory-label">Step ${s}</span></li>`).join("")}</ol>
      <div class="memory-flow-stack" aria-hidden="true" hidden><div class="memory-flow-deck"></div></div>
    </div></section>`;
}
function Ta(e, t) {
  const a = e.querySelector(".memory-flow-board"), n = e.querySelector(".memory-flow-stack"), s = e.querySelector(".memory-flow-deck"), r = e.querySelector(".memory-flow-count"), c = e.querySelector(".memory-flow-budget"), p = [...e.querySelectorAll(".memory-flow-record")].map((v) => ({ element: v, image: v.querySelector("img"), canvas: v.querySelector("canvas"), state: "pending" }));
  let u = -1, k = !1, d = 0;
  function f() {
    cancelAnimationFrame(d), p.forEach(({ element: v, canvas: M }) => {
      M.hidden = !0, v.classList.remove("is-dissolving");
    });
  }
  return (v, M, b, $, S, i) => {
    if (u === v && k === $ && !i) return;
    f();
    const g = a.getBoundingClientRect();
    S && (S = g.bottom > 0 && g.top < innerHeight);
    const o = t.requests[v - 1], l = [], h = [];
    if (p.forEach((w, x) => {
      const m = t.steps[x], q = (o == null ? void 0 : o.states[x]) ?? "pending", A = q === "kept" && m === M && !$ ? "current" : q;
      A === "dropped" && (w.state === "kept" || w.state === "current") && w.image.naturalWidth && l.push(w), (A === "kept" || A === "current") && h.push(w), w.state = A, w.element.dataset.state = A, w.element.setAttribute("aria-label", `Action ${m} · ${jt[A]}`), w.element.title = jt[A];
    }), c.textContent = b === void 0 ? "—" : `${b.toLocaleString("en-US")} input tokens`, r.textContent = o ? `${o.images} / ${o.candidates} images sent · ${h.length} / ${p.length} sample cards included` : "Waiting for first request", n.hidden = !$ || !h.length, $ && h.length && !k) {
      const w = s.getBoundingClientRect();
      s.replaceChildren(...h.map(({ image: x }, m) => {
        const q = document.createElement("img");
        q.className = "memory-flow-layer", q.src = x.src, q.alt = "";
        const A = m - (h.length - 1) / 2;
        if (q.style.setProperty("--pile-layer", String(h.length - m)), q.style.setProperty("--pile-rest", `translate(${A * 7}px, ${A * 3}px) rotate(${A * 2}deg)`), S && w.width) {
          const P = x.getBoundingClientRect();
          q.style.setProperty("--pile-start", `translate(${P.left - w.left}px, ${P.top - w.top}px) scale(${P.width / w.width})`), q.style.setProperty("--pile-delay", `${m * 35}ms`), q.classList.add("memory-flow-layer-in");
        }
        return q;
      }));
    } else $ || s.replaceChildren();
    if (a.dataset.phase = n.hidden ? "timeline" : "stack", S && !$ && v > u && l.length) {
      const w = performance.now();
      for (const { element: m, canvas: q, image: A } of l)
        m.classList.add("is-dissolving"), Ye(q, A, 0), q.hidden = !1;
      const x = (m) => {
        const q = (m - w) / 520;
        if (q >= 1) {
          f();
          return;
        }
        for (const { canvas: A, image: P } of l) Ye(A, P, q);
        d = requestAnimationFrame(x);
      };
      d = requestAnimationFrame(x);
    }
    u = v, k = $;
  };
}
const Ia = {
  input: "Input tokens",
  cached: "Cached tokens",
  latency: "Request latency"
}, Fa = new Intl.NumberFormat("en", { notation: "compact", maximumFractionDigits: 1 }), Ba = new Intl.NumberFormat("en"), ta = { time: 0, requests: 0, input: 0, cached: 0, latency: 0 };
function Ht(e, t = !1) {
  const a = t ? Math.floor(e * 10 + 1e-3) / 10 : Math.floor(e);
  return `${Math.floor(a / 60)}:${(a % 60).toFixed(t ? 1 : 0).padStart(t ? 4 : 2, "0")}`;
}
function ja(e, t) {
  let a = ta;
  return e.map((n, s) => a = {
    time: t[s],
    requests: s + 1,
    input: a.input + (n.input ?? 0),
    cached: a.cached + (n.cached ?? 0),
    latency: a.latency + (n.latency ?? 0)
  });
}
const aa = `
  <section class="replay-log-chart" aria-label="Synchronized request log">
    <div class="replay-log-head">
      <h4>Request log over time</h4>
      <div class="controls" role="group" aria-label="Chart metric">
        ${Object.entries(Ia).map(([e, t]) => `<button type="button" data-log-metric="${e}">${t}</button>`).join("")}
      </div>
    </div>
    <div class="replay-log-legend"></div>
    <canvas height="232" role="img" aria-label="Cumulative request metrics up to the current video time"></canvas>
  </section>`;
function sa(e, t, a = "input") {
  const n = e.querySelector("canvas"), s = n.getContext("2d"), r = [...e.querySelectorAll("[data-log-metric]")], c = e.querySelector(".replay-log-legend");
  c.innerHTML = t.map((b) => `<div style="--run-color:${b.color}"><span>${b.name}</span><strong></strong><small></small></div>`).join("");
  const p = [...c.querySelectorAll("div")].map((b) => ({
    element: b,
    value: b.querySelector("strong"),
    caption: b.querySelector("small")
  }));
  let u = a, k = t.map(() => 0), d = t.map(() => !0);
  const f = Math.max(...t.map((b) => b.duration));
  function v() {
    const b = t.map((R, I) => Ha(R.points, k[I]));
    if (p.forEach(({ element: R, value: I, caption: L }, B) => {
      R.hidden = !d[B];
      const K = b[B];
      R.dataset.requests = String(K.requests), R.dataset.time = k[B].toFixed(2), I.textContent = u === "latency" ? `${K.latency.toFixed(2)} s` : `${Ba.format(K[u])} tokens`, L.textContent = `${K.requests} requests · ${Ht(k[B], !0)}`;
    }), !s || n.clientWidth === 0) return;
    const $ = n.clientWidth, S = n.clientHeight, i = window.devicePixelRatio || 1, g = [Math.round($ * i), Math.round(S * i)];
    (n.width !== g[0] || n.height !== g[1]) && (n.width = g[0], n.height = g[1]), s.setTransform(i, 0, 0, i, 0, 0), s.clearRect(0, 0, $, S);
    const o = getComputedStyle(e), l = o.getPropertyValue("--muted").trim() || "#a5a6ba", h = o.getPropertyValue("--line-strong").trim() || "#4a4d62", w = 16, x = S - 45, m = 52, q = $ - 15, A = Math.max(1, ...t.map((R) => {
      var I;
      return ((I = R.points.at(-1)) == null ? void 0 : I[u]) ?? 0;
    })), P = (R) => m + (q - m) * R / f, T = (R) => x - (x - w) * R / A;
    s.font = "11px ui-monospace, monospace", s.textBaseline = "middle", s.fillStyle = l, s.strokeStyle = h, s.lineWidth = 1, s.textAlign = "right";
    for (let R = 0; R <= 4; R++) {
      const I = A * R / 4, L = T(I);
      s.beginPath(), s.moveTo(m, L), s.lineTo(q, L), s.stroke(), s.fillText(Fa.format(I), m - 8, L);
    }
    s.textAlign = "center";
    const j = $ < 420 ? 2 : 4;
    for (let R = 0; R <= j; R++) {
      const I = f * R / j;
      s.fillText(Ht(I), P(I), x + 14);
    }
    s.fillText("Video time", (m + q) / 2, x + 32);
    function D(R) {
      s.beginPath(), s.moveTo(P(R), w), s.lineTo(P(R), x), s.stroke();
    }
    t.forEach((R, I) => {
      if (!d[I]) return;
      const L = Math.max(0, Math.min(k[I], R.duration));
      s.strokeStyle = R.color, s.fillStyle = R.color, s.globalAlpha = 0.33, s.lineWidth = 1, s.setLineDash([3, 4]);
      for (const B of R.cuts ?? []) B <= L && D(B);
      s.setLineDash([]), s.globalAlpha = 0.65, D(L), s.globalAlpha = 1, z(R, L), s.beginPath(), s.arc(P(L), T(b[I][u]), 4, 0, 2 * Math.PI), s.fill();
    });
    function z(R, I) {
      var B, K;
      let L = 0;
      s.lineWidth = 2, s.beginPath(), s.moveTo(m, T(((B = R.points[0]) == null ? void 0 : B.time) === 0 ? R.points[0][u] : 0)), ((K = R.points[0]) == null ? void 0 : K.time) === 0 && (L = R.points[0][u]);
      for (const H of R.points) {
        if (H.time > I + 1e-3) break;
        s.lineTo(P(Math.min(H.time, I)), T(L)), L = H[u], s.lineTo(P(Math.min(H.time, I)), T(L));
      }
      s.lineTo(P(I), T(L)), s.stroke();
    }
  }
  function M(b) {
    u = b, r.forEach(($) => $.setAttribute("aria-pressed", String($.dataset.logMetric === u))), v();
  }
  return r.forEach((b) => b.addEventListener("click", () => M(b.dataset.logMetric))), typeof ResizeObserver < "u" && new ResizeObserver(v).observe(n), M(u), (b, $ = d) => {
    k = b, d = $, v();
  };
}
function Ha(e, t) {
  for (let a = e.length - 1; a >= 0; a--)
    if (e[a].time <= t + 1e-3) return e[a];
  return ta;
}
const ve = ["Full History", "NC"], St = new Intl.NumberFormat("en-US"), Ot = (e) => `${e.toFixed(2)} s`, lt = (e) => e === null ? "Not reported" : St.format(e), ct = (e, t) => e.requests.reduce((a, n) => a + (n[t] ?? 0), 0), kt = {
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
}, We = (e) => {
  const t = Math.floor(e * 10 + 1e-3);
  return `${Math.floor(t / 600)}:${(t % 600 / 10).toFixed(1).padStart(4, "0")}`;
}, Oa = (e) => `${Math.floor(e / 60)}:${String(Math.floor(e % 60)).padStart(2, "0")}`;
async function Na(e, t) {
  const { title: a, eyebrow: n, chapters: s } = kt[t], r = t.startsWith("robocasa") ? "latency" : "input", c = `./assets/replays/${t}/`, [p, u, k] = await Promise.all([fetch(`${c}episode.json`), fetch(`${c}frame-map.json`), fetch(`${c}memory.json`)]);
  if (!p.ok || !u.ok || !k.ok) throw new Error("Could not load the local replay data.");
  const d = await p.json(), f = await u.json(), v = await k.json(), M = d.runs.map((y) => f[y.mode]), b = M.map(({ fps: y, endFrames: E }) => E[E.length - 1] / y), $ = Math.max(...b), S = d.runs.reduce((y, E) => y + E.requests.length, 0), i = d.runs.map((y) => y.requests.filter((E) => E.input !== null).length), g = d.runs.some((y, E) => i[E] < y.requests.length), o = M.some((y) => y.alignment === "estimated");
  e.innerHTML = `
    <div class="panel replay-panel">
      <header class="experiment-case-heading"><p class="eyebrow">${n}</p>
      <h3 id="${t}-title">${a}</h3><p data-instruction></p>${d.model ? `<p class="replay-note">Model · ${d.model}</p>` : ""}</header>
      <div class="experiment-layout">
      <div class="experiment-media">
      <div class="pixel-vessels replay-sim-pair">${d.runs.map((y, E) => `<figure class="pixel-vessel pixel-vessel-${E}">
        <figcaption><span class="pixel-key" aria-hidden="true"></span><strong>${ve[E]}</strong></figcaption>
        <video muted playsinline preload="metadata" aria-label="${ve[E]} simulation recording" poster="${c}${E === 0 ? "cover" : "nc-cover"}.webp" src="${c}${y.mode}.mp4"></video>
        <p class="pixel-state" data-video-state></p>
      </figure>`).join("")}</div>
      <div class="replay-scrub"><button class="button" id="${t}-stats-play" type="button" disabled>Play both runs</button><label for="${t}-time">Video time <output id="${t}-clock">0:00.0 / ${We($)}</output></label><input id="${t}-time" type="range" min="0" max="${$}" step="0.05" value="0" disabled></div>
      <p class="replay-note" data-sync-error role="status" hidden></p>
      ${Qt}
      </div>
      <div class="experiment-log">
      ${aa}
      <p class="replay-note">${o ? "Estimated video alignment. Unreported internal action frames are fitted to each recording’s length. " : ""}Requests are grouped at the end of their logged action. Setup requests appear at 0:00. Token counts and summed model request latency come from the request logs. The recordings omit model waiting time.</p>
      ${g ? `<p class="replay-note">Token usage reported: ${d.runs.map((y, E) => `${ve[E]} ${i[E]}/${y.requests.length}`).join(" · ")}. Latency includes all requests.</p>` : ""}
      </div>
      </div>
      <div class="replay-options">
      <details class="replay-more"><summary>Explore memory over time and replay checkpoints</summary>
      <section class="memory-flow replay-memory" aria-labelledby="${t}-memory-title">
        <header class="memory-flow-header"><h3 id="${t}-memory-title">Memory over time</h3><span class="replay-tag">Synced to the video above</span></header>
        <p class="replay-note">Up to 12 sampled image groups per run, labeled by the action where they first appear in the request log. A card stays visible when the current request includes an image from that group. Omitted cards dissolve, and the final request’s retained groups form a stack. Thumbnails use corresponding video stills.</p>
        <ul class="replay-memory-key"><li>◇ Not yet observed</li><li>▣ Included</li><li>▧ Not included</li></ul>
        <div class="memory-flow-methods">${d.runs.map((y, E) => Pa(v[y.mode], ve[E], `${t}-${E}`, (F) => `${c}${y.mode}-obs-${F}.jpg`)).join("")}</div>
        <p class="replay-note">The token badge shows the current request. The chart above shows cumulative usage.</p>
      </section>
      <div class="replay-head replay-history"><div><p class="eyebrow">Task History</p><h3>Jump to a recorded moment</h3></div><span class="replay-tag">Full History thumbnails · shared video clock</span></div>
      <div class="replay-frames">${s.map((y, E) => `<button type="button" data-chapter="${y}" aria-pressed="${E === 0}" disabled><img width="256" height="256" src="${c}frame-${y}.jpg" alt="" loading="lazy"><span>${y === 0 ? "Initial scene" : E === s.length - 1 ? "Final scene" : `Checkpoint ${String(E).padStart(2, "0")}`} <b>${Oa(y)}</b></span></button>`).join("")}</div>
      </details>
      <details><summary id="${t}-request-log">View request data (${S} rows)</summary><div class="cost-scroll" role="region" aria-label="Request data" tabindex="0">
      <table class="cost-table"><thead><tr>${["Run", "Request", "Latest action", o ? "Estimated video time" : "Video time", "Input tokens", "Cached input", "Output tokens", "Latency"].map((y) => `<th scope="col">${y}</th>`).join("")}</tr></thead><tbody>${d.runs.map((y, E) => y.requests.map((F, V) => `<tr><th scope="row">${ve[E]}</th><td>${V + 1}</td><td>${F.step ?? "—"}</td><td>${F.step === null ? "Setup" : `${(M[E].endFrames[F.step] / M[E].fps).toFixed(2)} s`}</td><td>${lt(F.input)}</td><td>${lt(F.cached)}</td><td>${lt(F.output)}</td><td>${Ot(F.latency)}</td></tr>`).join("")).join("")}</tbody></table></div></details>
      <details><summary>Episode totals</summary>
      <div class="cost-scroll" role="region" aria-label="Episode totals" tabindex="0"><table class="cost-table"><thead><tr><th scope="col">Metric</th>${ve.map((y) => `<th scope="col">${y}</th>`).join("")}</tr></thead><tbody>${[
    ["Task outcome", ...d.runs.map((y) => y.success ? "Success" : "Failure")],
    ["Robot actions", ...d.runs.map((y) => y.steps)],
    ["Model requests", ...d.runs.map((y) => y.requests.length)],
    ["Total input tokens (incl. cached)", ...d.runs.map((y) => St.format(ct(y, "input")))],
    ["Total cached input tokens", ...d.runs.map((y) => St.format(ct(y, "cached")))],
    ["Summed model request latency", ...d.runs.map((y) => Ot(ct(y, "latency")))],
    ...d.runs.every((y) => y.elapsed !== void 0) ? [["Total run elapsed", ...d.runs.map((y) => `${y.elapsed.toFixed(1)} s`)]] : [],
    ["Task wall-clock duration", ...d.runs.map((y) => `${y.duration.toFixed(2)} s`)]
  ].map(([y, E, F]) => `<tr><th scope="row">${y}</th><td>${E}</td><td>${F}</td></tr>`).join("")}</tbody></table></div>
      <p class="replay-note">Both runs start with the same task and seed. Totals reflect each run’s request count and usage per request.</p>
      </details>
      </div>
    </div>`, e.querySelector("[data-instruction]").textContent = d.task;
  const l = [...e.querySelectorAll("video")], h = l[b.indexOf($)], w = [...e.querySelectorAll("[data-chapter]")], x = e.querySelector(`#${t}-time`), m = e.querySelector(`#${t}-clock`), q = e.querySelector(`#${t}-stats-play`), A = e.querySelector("[data-sync-error]"), P = [...e.querySelectorAll("[data-video-state]")], T = [...e.querySelectorAll(".replay-memory .memory-flow-method")].map((y, E) => Ta(y, v[d.runs[E].mode])), j = window.matchMedia("(prefers-reduced-motion: reduce)"), D = document.querySelector("#motion-toggle"), z = M.map((y) => y.endFrames.map((E) => E / y.fps)), R = d.runs.map((y, E) => y.requests.map((F) => F.step === null ? 0 : z[E][F.step])), I = sa(e.querySelector(".replay-log-chart"), d.runs.map((y, E) => ({
    name: ve[E],
    color: E === 0 ? "#90c4e6" : "#b395ff",
    duration: b[E],
    points: ja(y.requests, R[E])
  })), r);
  let L = 0, B = !1, K = 0;
  function H(y = !1, E = !1) {
    x.value = String(L), m.value = `${We(L)} / ${We($)}`, q.textContent = B ? "Pause both runs" : L >= $ ? "Replay both runs" : "Play both runs";
    const F = s.filter((V) => V <= L + 1e-3).length - 1;
    w.forEach((V, _) => V.setAttribute("aria-pressed", String(_ === F))), I(b.map((V) => Math.min(L, V))), d.runs.forEach((V, _) => {
      const ce = R[_].filter((le) => le <= L + 1e-3).length, te = z[_].filter((le) => le <= L + 1e-3).length - 1, re = L >= b[_], ee = V.requests[ce - 1];
      T[_](ce, (ee == null ? void 0 : ee.step) ?? null, (ee == null ? void 0 : ee.input) ?? void 0, re, y && !j.matches && (D == null ? void 0 : D.getAttribute("aria-pressed")) !== "true", E || !y), P[_].textContent = re ? `Final frame · ${We(b[_])}` : `${te} / ${V.steps} actions completed`;
    });
  }
  function Q() {
    K++, B = !1, l.forEach((y) => y.pause());
  }
  function U(y) {
    Q(), L = Math.max(0, Math.min(y, $)), l.forEach((E, F) => {
      E.currentTime = Math.min(L, b[F]);
    }), H(!1, !0);
  }
  function Z(y) {
    A.hidden = !1, A.textContent = y;
  }
  function ie(y) {
    q.disabled = x.disabled = !y, w.forEach((E) => {
      E.disabled = !y;
    });
  }
  q.addEventListener("click", async () => {
    if (B) {
      L = h.currentTime, U(L);
      return;
    }
    L >= $ ? U(0) : U(L), A.hidden = !0;
    const y = K;
    B = !0, H();
    try {
      await Promise.all(l.map((E, F) => L < b[F] ? E.play() : Promise.resolve()));
    } catch {
      y === K && (Q(), H(), Z("Playback could not start. Try playing again."));
    }
  }), h.addEventListener("timeupdate", () => {
    B && (L = h.currentTime, l.forEach((y, E) => {
      y !== h && (L >= b[E] ? (y.paused || y.pause(), y.currentTime !== b[E] && (y.currentTime = b[E])) : !y.seeking && Math.abs(y.currentTime - L) > 0.15 && (y.currentTime = L));
    }), H(!0));
  }), h.addEventListener("ended", () => {
    B && (Q(), L = $, H(!0, !0));
  });
  function ne() {
    if (!l.some((y) => y.readyState < 1)) {
      if (l.some((y, E) => Math.abs(y.duration - b[E]) >= 0.05)) {
        Z("The recording lengths do not match the local action frame map.");
        return;
      }
      A.hidden = !0, ie(!0), L > 0 && U(L);
    }
  }
  return l.forEach((y) => y.addEventListener("loadedmetadata", ne)), ea(e, l, () => {
    Q(), ie(!1), A.hidden = !0, H();
  }), x.addEventListener("input", () => U(x.valueAsNumber)), w.forEach((y) => y.addEventListener("click", () => U(Number(y.dataset.chapter)))), j.addEventListener("change", () => H()), D == null || D.addEventListener("click", () => {
    D.getAttribute("aria-pressed") === "true" && B && U(h.currentTime);
  }), document.addEventListener("visibilitychange", () => {
    document.hidden && B && U(h.currentTime);
  }), H(), ne(), {
    stop: () => {
      B && U(h.currentTime);
    }
  };
}
const _e = {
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
}, na = [
  { name: "NC", file: "nc", color: "#b395ff" },
  { name: "Full History", file: "full", color: "#90c4e6" }
], qt = [
  { name: "Grasp", image: "grasp.jpg", times: [0, 0] },
  { name: "Handoff", image: "nc.jpg", times: [14, 17] },
  { name: "Place in tray", image: "place.jpg", times: [32, 35] }
];
function za(e) {
  const t = _e[e], a = `./assets/replays/${e}/`, n = na.slice(0, t.durations.length), s = e === "real-robot";
  return `
  <div class="panel robot-replay-panel">
    <header class="experiment-case-heading">
      <p class="eyebrow">Real-robot replay · Task 7 · ${t.stage}</p>
      <h3 id="${e}-title">${t.title}</h3>
      <p>${t.description}</p>
    </header>
    <div class="experiment-layout">
    <div class="real-replay" data-run="0">
      ${n.length > 1 ? `<div class="real-replay-tools">
        <button class="button" type="button" data-compare aria-expanded="false" aria-controls="${e}-full">Compare with Full History</button>
        <button class="button" type="button" data-play-both hidden>${s ? "Play both from cue" : "Play both from start"}</button>
        <div class="controls real-replay-runs" role="group" aria-label="Recording" hidden>
          ${n.map((r, c) => `<button type="button" data-run-choice="${c}" aria-pressed="${c === 0}">${r.name}</button>`).join("")}
        </div>
      </div>` : ""}
      <div class="real-replay-videos">
        ${n.map((r, c) => `<figure data-run-panel="${c}" ${c ? `id="${e}-full" hidden` : ""}>
          <figcaption><strong>${r.name}</strong><span>${s ? "Original chapter" : "Continuous chapter"} · ${t.durations[c]}</span></figcaption>
          <video controls muted playsinline preload="${c ? "none" : "metadata"}" poster="${a}${r.file === "nc" ? "cover" : "full-cover"}.webp" aria-label="${r.name} · ${t.label}${s ? " excerpt" : " continuous recording"}" src="${a}${r.file}.mp4"></video>
        </figure>`).join("")}
      </div>
      ${Qt}
      ${s ? `<div class="replay-frames real-replay-cues" role="group" aria-label="Jump to an action">
        ${qt.map((r, c) => `<button type="button" aria-pressed="${c === 0}"><img src="${a}${r.image}" width="320" height="180" loading="lazy" alt=""><span>${r.name}</span></button>`).join("")}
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
function Wa(e, t = "real-robot") {
  var x;
  e.innerHTML = za(t);
  const a = `./assets/replays/${t}/`, n = na.slice(0, _e[t].durations.length), s = e.querySelector(".real-replay"), r = [...s.querySelectorAll("video")], c = s.querySelector("[data-compare]"), p = s.querySelector("[data-play-both]"), u = s.querySelector('[data-run-panel="1"]'), k = s.querySelector(".real-replay-runs"), d = [...s.querySelectorAll("[data-run-choice]")], f = [...s.querySelectorAll(".real-replay-cues button")], v = matchMedia("(max-width: 680px)");
  let M = !1, b = 0, $ = 0, S;
  function i() {
    S == null || S(r.map((m) => m.currentTime), r.map((m, q) => M && !v.matches || q === b));
  }
  function g(m) {
    $ = m, f.forEach((q, A) => q.setAttribute("aria-pressed", String(A === m)));
  }
  function o(m) {
    const q = r[m];
    q.preload = "metadata", q.currentTime = t === "real-robot" ? qt[$].times[m] : 0, i();
  }
  function l() {
    r.forEach((m) => m.pause());
  }
  c == null || c.addEventListener("click", () => {
    l(), M = !M, b = 0, s.dataset.run = "0", s.toggleAttribute("data-comparing", M), c.setAttribute("aria-expanded", String(M)), c.textContent = M ? "Close comparison" : "Compare with Full History", u.hidden = !M, p.hidden = !M, k.hidden = !M, d.forEach((m, q) => m.setAttribute("aria-pressed", String(q === 0))), o(0), M && !v.matches && o(1);
  }), d.forEach((m, q) => m.addEventListener("click", () => {
    q !== b && (l(), b = q, s.dataset.run = String(q), d.forEach((A, P) => A.setAttribute("aria-pressed", String(P === q))), o(q));
  })), f.forEach((m, q) => m.addEventListener("click", () => {
    l(), g(q), M && !v.matches ? (o(0), o(1)) : o(b);
  }));
  function h() {
    p && (p.textContent = r.some((m) => !m.paused && !m.ended) ? "Pause both" : t === "real-robot" ? "Play both from cue" : "Play both from start");
  }
  p == null || p.addEventListener("click", () => {
    if (r.some((m) => !m.paused && !m.ended)) {
      l();
      return;
    }
    r.forEach((m, q) => {
      o(q), m.play().catch(h);
    });
  }), r.forEach((m, q) => {
    for (const A of ["play", "pause", "ended"]) m.addEventListener(A, h);
    for (const A of ["loadedmetadata", "seeking", "seeked", "ended"]) m.addEventListener(A, i);
    m.addEventListener("timeupdate", () => {
      if (i(), t !== "real-robot" || q !== (v.matches ? b : 0) || m.seeking) return;
      const A = qt.reduce((P, T, j) => T.times[q] <= m.currentTime ? j : P, 0);
      A !== $ && g(A);
    });
  }), ea(e, r, l), (x = v.addEventListener) == null || x.call(v, "change", () => {
    l(), i();
  });
  const w = e.querySelector("[data-robot-log]");
  return fetch(`${a}request-log.json`).then(async (m) => {
    if (!m.ok) throw new Error("Could not load robot request log");
    const q = await m.json();
    w.innerHTML = aa, S = sa(w.querySelector(".replay-log-chart"), n.map((T) => ({
      name: T.name,
      color: T.color,
      ...q.runs[T.file]
    })));
    const A = n.filter((T) => q.runs[T.file].missingUsageRequests), P = e.querySelector("[data-usage-note]");
    P.hidden = A.length === 0, P.textContent = A.map((T) => `${T.name} has ${q.runs[T.file].missingUsageRequests} earlier requests with unreported token usage.`).join(" ") + " Token totals sum reported usage. Latency includes every request.", i();
  }).catch(() => {
    w.innerHTML = '<p role="status">The request log could not load. Refresh the page to retry.</p>';
  }), document.addEventListener("visibilitychange", () => {
    document.hidden && l();
  }), l;
}
const me = [
  ...Object.keys(kt).map((e) => ({
    id: e,
    kind: "Simulation",
    label: kt[e].label,
    coverSize: [256, 256]
  })),
  ...Object.keys(_e).map((e) => ({
    id: e,
    kind: "Real robot",
    label: _e[e].label,
    coverSize: [640, 360]
  }))
];
function dt(e) {
  var t;
  return ((t = me.map(({ id: a }, n) => ({ id: a, index: n })).sort((a, n) => n.id.length - a.id.length).find(({ id: a }) => e === a || e.startsWith(`${a}-`))) == null ? void 0 : t.index) ?? -1;
}
const Da = `
  <section class="shell section" id="experiments" aria-labelledby="experiments-title">
    <header class="section-head">
      <p class="eyebrow">Experiments</p>
      <h2 id="experiments-title">Watch the runs</h2>
      <p class="section-intro">Compare the recordings and follow the model’s request log as each task unfolds.</p>
    </header>
    <div class="experiment-workspace">
      <aside class="experiment-playlist" aria-label="Recording playlist">
        <div class="experiment-playlist-tools">
          <output data-playlist-position aria-live="polite">1 / ${me.length}</output>
          <div class="experiment-scroll-controls" role="group" aria-label="Scroll recordings">
            <button type="button" data-playlist-scroll="-1" aria-label="Scroll to earlier recordings" aria-controls="experiment-tabs"><span aria-hidden="true">↑</span></button>
            <button type="button" data-playlist-scroll="1" aria-label="Scroll to later recordings" aria-controls="experiment-tabs"><span aria-hidden="true">↓</span></button>
          </div>
        </div>
        <div class="experiment-tabs" id="experiment-tabs" role="tablist" aria-label="Experiment recordings">
          ${me.map(({ id: e, kind: t, label: a, coverSize: [n, s] }, r) => `
            <button class="experiment-tab" id="${e}-tab" type="button" role="tab" aria-controls="${e}" aria-selected="${r === 0}" tabindex="${r === 0 ? 0 : -1}">
              <img src="./assets/replays/${e}/cover.webp" alt="" width="${n}" height="${s}" loading="lazy" decoding="async">
              <span class="experiment-tab-copy"><small>${t}</small><strong>${a}</strong></span>
              <span class="experiment-tab-icon" aria-hidden="true"></span>
            </button>`).join("")}
        </div>
      </aside>
      <div class="experiment-stage">
        ${me.map(({ id: e, label: t, kind: a }, n) => `<div class="experiment-panel${a === "Simulation" ? " recorded-replay" : ""}" id="${e}" role="tabpanel" aria-labelledby="${e}-tab"${n ? " hidden" : ""} tabindex="0">
          <p data-replay-loading role="status">Loading ${t} recording…</p>
        </div>`).join("")}
      </div>
    </div>
  </section>`;
function Va(e, t) {
  const a = e.querySelector(".experiment-tabs"), n = me.map(({ id: o }) => e.querySelector(`#${o}-tab`)), s = me.map(({ id: o }) => e.querySelector(`#${o}`)), r = s.map(() => {
  }), c = s.map(() => !1), p = e.querySelector("[data-playlist-position]"), u = [...e.querySelectorAll("[data-playlist-scroll]")], k = matchMedia("(min-width: 820px)"), d = matchMedia("(prefers-reduced-motion: reduce)");
  let f = 0;
  function v() {
    const o = k.matches ? a.scrollTop : a.scrollLeft, l = k.matches ? a.scrollHeight - a.clientHeight : a.scrollWidth - a.clientWidth;
    u[0].disabled = o <= 1, u[1].disabled = o >= l - 1;
  }
  function M() {
    const o = a.getBoundingClientRect(), l = n[f].getBoundingClientRect(), h = k.matches ? l.top - o.top : l.left - o.left, w = k.matches ? l.bottom - o.bottom : l.right - o.right;
    if (h >= 2 && w <= -2) return;
    if (k.matches) {
      const m = parseFloat(getComputedStyle(a).rowGap) || 0, q = l.height + m, A = Math.max(1, Math.floor((a.clientHeight - 6 + m) / q)), P = h < 3 ? f : f - A + 1;
      a.scrollTo({ top: Math.max(0, P * q), behavior: "instant" });
      return;
    }
    const x = h < 3 ? h - 3 : w + 3;
    a.scrollBy({
      left: x,
      behavior: "instant"
    });
  }
  function b() {
    const o = parseFloat(getComputedStyle(a).rowGap) || 0;
    a.style.setProperty("--playlist-height", `${n[0].getBoundingClientRect().height * 4 + o * 3 + 6}px`), a.setAttribute("aria-orientation", k.matches ? "vertical" : "horizontal"), v(), M();
  }
  k.addEventListener("change", b), new ResizeObserver(b).observe(n[0]), a.addEventListener("scroll", v, { passive: !0 }), u.forEach((o) => o.addEventListener("click", () => {
    const l = Number(o.dataset.playlistScroll), h = parseFloat(getComputedStyle(a).rowGap) || 0, w = n[0].getBoundingClientRect().height + h, x = Math.max(1, Math.floor((a.clientHeight - 6 + h) / w));
    a.scrollBy({
      top: k.matches ? l * w * x : 0,
      left: k.matches ? 0 : l * a.clientWidth,
      behavior: d.matches ? "instant" : "smooth"
    });
  }));
  function $(o) {
    if (c[o]) return;
    c[o] = !0;
    const l = me[o], h = s[o];
    if (l.kind === "Real robot") {
      r[o] = Wa(h, l.id);
      return;
    }
    Na(h, l.id).then(({ stop: w }) => {
      r[o] = w, f !== o && w(), dt(location.hash.slice(1)) === o && t();
    }).catch(() => {
      c[o] = !1, h.innerHTML = `<p role="status">The ${l.label} recording could not load.</p><button class="button" type="button">Retry loading</button>`, h.querySelector("button").addEventListener("click", () => $(o));
    });
  }
  function S(o) {
    var l;
    o !== f && ((l = r[f]) == null || l.call(r)), f = o, s.forEach((h, w) => {
      h.hidden = w !== o;
    }), n.forEach((h, w) => {
      h.setAttribute("aria-selected", String(w === o)), h.tabIndex = w === o ? 0 : -1;
    }), p.value = `${o + 1} / ${me.length}`, $(o), requestAnimationFrame(M);
  }
  n.forEach((o, l) => {
    function h(w) {
      S(w), history.replaceState(null, "", `#${me[w].id}`);
    }
    o.addEventListener("click", () => h(l)), o.addEventListener("keydown", (w) => {
      const x = w.key, m = k.matches ? "ArrowDown" : "ArrowRight", q = k.matches ? "ArrowUp" : "ArrowLeft";
      if (![m, q, "Home", "End"].includes(x)) return;
      w.preventDefault();
      const A = x === "Home" ? 0 : x === "End" ? n.length - 1 : (l + (x === m ? 1 : -1) + n.length) % n.length;
      h(A), n[A].focus({ preventScroll: !0 });
    });
  });
  function i(o) {
    const l = dt(o);
    l >= 0 && S(l);
  }
  const g = dt(location.hash.slice(1));
  return S(Math.max(0, g)), b(), i;
}
const Ka = [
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
], ut = ["Success rate (%)", "Input tokens (k)", "Wall-clock latency (s)"];
function Xa([e, t, a], n) {
  const s = n === 0 ? Number(t) - Number(e) : Number(e) - Number(t);
  return `<td>${s <= 0 ? `<strong>${e}</strong>` : e}</td>
    <td class="simulation-skim">${s >= 0 ? `<strong>${t}</strong>` : t}${a ? `<small class="simulation-change${s < 0 ? " is-decrease" : ""}">${a}</small>` : ""}</td>`;
}
const Ua = `
  <section id="table-1" class="simulation-results" aria-labelledby="table-1-title">
    <h3 id="table-1-title">Table 1. Simulation results</h3>
    <p id="table-1-note">Success rates use all valid episodes. Input tokens and wall-clock latency are averaged over matched successful episodes. Success differences are in percentage points (pp).</p>
    <a class="simulation-replay-link" href="#libero">Watch replays with synchronized logs ↑</a>
    <p class="simulation-scroll-hint">Scroll horizontally to see all metrics.</p>
    <div class="simulation-table-scroll" role="region" aria-labelledby="table-1-title" tabindex="0">
      <table class="simulation-table" aria-labelledby="table-1-title" aria-describedby="table-1-note">
        <colgroup></colgroup>
        ${ut.map(() => '<colgroup span="2"></colgroup>').join("")}
        <thead>
          <tr><th scope="col" rowspan="2">Paradigm</th>${ut.map((e) => `<th scope="colgroup" colspan="2">${e}</th>`).join("")}</tr>
          <tr>${ut.map(() => '<th scope="col">Full History</th><th scope="col" class="simulation-skim">SKIM-Zero</th>').join("")}</tr>
        </thead>
        ${Ka.map(({ benchmark: e, name: t, results: a }) => `<tbody>
          <tr class="simulation-suite"><th scope="rowgroup" colspan="7"><span class="simulation-suite-label"><strong>${e}</strong> · ${t}</span></th></tr>
          ${a.map(([n, ...s]) => `<tr><th scope="row">${n}</th>${s.map(Xa).join("")}</tr>`).join("")}
        </tbody>`).join("")}
      </table>
    </div>
  </section>`, Ke = 16, Xe = 14, Ya = Ke * Xe;
function _a(e) {
  const t = /* @__PURE__ */ new Map(), a = window.matchMedia("(prefers-reduced-motion: reduce)"), n = e.querySelector(".pixel-grid");
  let s = 0;
  return (r, c, p) => {
    var d;
    const u = Math.min(Ya, Math.floor(r / c));
    e.dataset.blocks = String(u), (!p || a.matches) && n.getAnimations({ subtree: !0 }).forEach((f) => f.cancel());
    for (let f = s - 1; f >= u; f--)
      (d = t.get(f)) == null || d.remove(), t.delete(f);
    const k = n.clientHeight;
    for (let f = s; f < u; f++) {
      const v = document.createElement("span"), M = Math.floor(f / Ke), b = f % Ke, $ = (M % 2 ? Ke - 1 - b : b) + 1;
      v.className = "pixel-grain", v.style.gridArea = `${Xe - M} / ${$}`, n.append(v), t.set(f, v), p && !a.matches && v.animate([
        { translate: `0 ${-k * (Xe - M) / Xe}px`, opacity: 0 },
        { opacity: 1, offset: 0.25 },
        { translate: "0 0", opacity: 1 }
      ], { duration: 300 + f % 3 * 24, delay: Math.min(110, (f - s) * 12), easing: "cubic-bezier(.56,.16,.85,.55)", fill: "backwards" });
    }
    s = u;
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
], je = 0.8, Ge = 820, Ze = 420;
function Ga(e) {
  return [2, 4, 6].filter((t) => e >= t + je).length;
}
function De([e, t, a]) {
  return [412 + 118 * e + 63 * a, 291 + 15 * e + 48 * a - 109 * t, a];
}
function Za(e, t, a, n) {
  const s = Math.round(t * n), r = Math.round(a * n), c = e.createImageData(s, r), p = new Uint32Array(c.data.buffer), u = new Float32Array(p.length), k = [], d = [], f = /* @__PURE__ */ new Map();
  function v() {
    u.fill(-1 / 0), p.fill(4278912261), k.length = 0, d.length = 0;
  }
  function M(l, h, w, x) {
    const m = Math.max(0, Math.floor(Math.min(l[0], h[0], w[0]))), q = Math.max(0, Math.floor(Math.min(l[1], h[1], w[1]))), A = Math.min(s - 1, Math.ceil(Math.max(l[0], h[0], w[0]))), P = Math.min(r - 1, Math.ceil(Math.max(l[1], h[1], w[1]))), T = h[0] - l[0], j = h[1] - l[1], D = w[0] - l[0], z = w[1] - l[1], R = T * z - j * D;
    if (!(Math.abs(R) < 1e-3))
      for (let I = q; I <= P; I++) {
        const L = I + 0.5 - l[1];
        let B = I * s + m;
        for (let K = m; K <= A; K++, B++) {
          const H = K + 0.5 - l[0], Q = (H * z - L * D) / R, U = (L * T - H * j) / R;
          if (Q < 0 || U < 0 || Q + U > 1) continue;
          const Z = l[2] + Q * (h[2] - l[2]) + U * (w[2] - l[2]);
          Z > u[B] && (u[B] = Z, p[B] = x);
        }
      }
  }
  function b(l, h) {
    let w = f.get(h);
    if (w === void 0) {
      const m = Number.parseInt(h.slice(1), 16);
      w = 4278190080 | (m & 255) << 16 | m & 65280 | m >> 16, f.set(h, w);
    }
    const x = l.map((m) => {
      const [q, A, P] = De(m);
      return [q * n, A * n, P];
    });
    for (let m = 1; m < x.length - 1; m++)
      M(x[0], x[m], x[m + 1], w);
  }
  function $(l, h, w) {
    const x = Math.floor(l * n), m = Math.floor(h * n);
    return x >= 0 && x < s && m >= 0 && m < r && w + 0.028 >= u[m * s + x];
  }
  function S(l, h, w = 1, x = !1) {
    k.push({ points: l, tone: h, thickness: w, dashed: x });
  }
  function i(l, h, w) {
    d.push({ text: l, position: h, tone: w });
  }
  function g() {
    e.putImageData(c, 0, 0), e.lineCap = "round", e.lineJoin = "round";
    for (const { points: l, tone: h, thickness: w, dashed: x } of k) {
      const m = l.map(De);
      e.beginPath();
      let q = !1, A = 0;
      for (let P = 1; P < m.length; P++) {
        const [T, j, D] = m[P - 1], [z, R, I] = m[P], L = Math.hypot(z - T, R - j), B = Math.max(1, Math.ceil(L * 1.35));
        for (let K = 0; K <= B; K++) {
          const H = K / B, Q = T + (z - T) * H, U = j + (R - j) * H;
          (!x || (A + H * L) % 9 < 4) && $(Q, U, D + (I - D) * H) ? (q ? e.lineTo(Q, U) : e.moveTo(Q, U), q = !0) : q = !1;
        }
        A += L;
      }
      e.strokeStyle = h, e.lineWidth = w, e.stroke();
    }
    e.font = '600 13px "IBM Plex Mono", monospace';
    for (const { text: l, position: h, tone: w } of d) {
      const [x, m, q] = De(h);
      $(x, m, q) && (e.fillStyle = w, e.fillText(l, x, m));
    }
  }
  function o(l) {
    return $(...De(l));
  }
  return { begin: v, surface: b, stroke: S, label: i, finish: g, pointVisible: o };
}
const de = [-1.84, 0.56, -0.41], pt = [-1.14, 0.7, 0.39], we = {
  A: [1.5, 0, -0.98],
  B: [1.74, 0, 0.08],
  C: [1.45, 0, 1.18]
}, ht = { w: 0.34, d: 0.32, h: 0.055 }, mt = 0.028, Nt = 0.072, ft = 0.212, Ja = 0.249, zt = {
  ring: [-0.78, 0, 0.92],
  cube: [0.12, 0, 1.18],
  cylinder: [0.5, 0, -0.55]
}, gt = {
  ring: [we.A[0], mt, we.A[2]],
  cube: [we.B[0], mt, we.B[2]],
  cylinder: [we.C[0], mt, we.C[2]]
}, Y = {
  line: "#bbc0df",
  dim: "#787d9d",
  grid: "#232438",
  accent: "#a59bff",
  dimAccent: "#5e54a0",
  pale: "#eef0ff",
  panel: "#10101e"
}, qe = (e) => {
  const t = Math.max(0, Math.min(1, e));
  return t * t * (3 - 2 * t);
}, oa = (e, t, a) => [
  e[0] + (t[0] - e[0]) * a,
  e[1] + (t[1] - e[1]) * a,
  e[2] + (t[2] - e[2]) * a
], ae = ([e, t, a], n) => [e, t + n, a];
function Wt(e, t, a, n) {
  const s = qe((a - 0.18) / 0.64), r = Math.min(qe(a / 0.22), qe((1 - a) / 0.22));
  return ae(oa(e, t, s), n * r);
}
const xt = [
  { part: "ring", handle: 0.16 },
  { part: "cube", handle: 0.27 },
  { part: "cylinder", handle: 0.3 }
];
function Qa(e) {
  const t = Math.min(se.length - 1, Math.floor(e)), a = Math.min(1, e - t), n = { ...zt };
  let s = pt, r, c = !1;
  const p = 0.55, u = 0.46;
  xt.forEach(({ part: d, handle: f }, v) => {
    const M = v * 2 + 1, b = M + 1, $ = zt[d], S = gt[d], i = xt[v - 1], g = i ? ae(gt[i.part], i.handle + 0.24) : pt;
    if (t === M)
      r = d, a < p ? s = Wt(g, ae($, f), a / p, 0.14) : (n[d] = ae($, u * qe((a - p) / (1 - p))), s = ae(n[d], f), c = !0);
    else if (t === b) {
      r = d;
      const o = Math.min(1, a / je), [l, , h] = oa($, S, qe(o / 0.72));
      n[d] = [l, u + (S[1] - u) * qe((o - 0.65) / 0.35), h], c = a < je, s = ae(n[d], f + (c ? 0 : 0.24 * qe((a - je) / (1 - je))));
    } else t > b && (n[d] = S);
  });
  const k = ae(gt.cylinder, 0.54);
  return t === 7 && (s = k), t === 8 && (s = Wt(k, pt, a, 0.16)), { tip: s, objects: n, activePart: r, closed: c };
}
function At(e, t = window.devicePixelRatio) {
  const a = Math.min(2, Math.max(1, t));
  e.width = Math.round(Ge * a), e.height = Math.round(Ze * a);
  const n = e.getContext("2d");
  if (!n) return (i) => !1;
  const s = n;
  s.scale(a, a);
  const r = Za(s, Ge, Ze, a), { stroke: c, label: p } = r;
  function u(i, g, o = Y.panel) {
    r.surface(i, o), c([...i, i[0]], g, 1.15);
  }
  function k([i, g, o], l) {
    return Array.from({ length: 24 }, (h, w) => {
      const x = w * Math.PI / 12;
      return [i + l * Math.cos(x), g, o + l * Math.sin(x)];
    });
  }
  function d(i, g, o) {
    const l = k(i, g);
    c([...l, l[0]], o, 1.25);
  }
  function f([i, g, o], l, h) {
    return [[i - l, g, o - h], [i + l, g, o - h], [i + l, g, o + h], [i - l, g, o + h]];
  }
  function v(i, g, o, l, h, w = !1) {
    const x = f(i, g, o), m = x.map((q) => ae(q, l));
    w ? u(x, h, "#0b0b16") : u(m, h);
    for (let q = 0; q < 4; q++) {
      const A = (q + 1) % 4;
      u([x[q], x[A], m[A], m[q]], h);
    }
  }
  function M(i, g) {
    const o = k(i, 0.145), l = k(ae(i, Nt), 0.145), h = k(ae(i, Nt), 0.078), w = k(i, 0.078);
    for (let x = 0; x < l.length; x++) {
      const m = (x + 1) % l.length;
      r.surface([l[x], l[m], h[m], h[x]], "#1d1934"), r.surface([o[x], o[m], l[m], l[x]], Y.panel), r.surface([w[x], w[m], h[m], h[x]], Y.panel);
    }
    for (const x of [o, l, h]) c([...x, x[0]], g, 1.3);
  }
  function b(i, g) {
    const o = k(i, 0.106), l = k(ae(i, Ja), 0.106);
    u(l, g, "#1d1934");
    for (let h = 0; h < l.length; h++) {
      const w = (h + 1) % l.length;
      r.surface([o[h], o[w], l[w], l[h]], Y.panel);
    }
    c([...o, o[0]], g, 1.25);
    for (const h of [0, 12]) c([o[h], l[h]], g);
  }
  function $(i, g, o) {
    u([
      ae(i, o),
      ae(g, o),
      ae(g, -o),
      ae(i, -o)
    ], Y.line);
  }
  function S(i, g) {
    const o = k(i, g);
    u(o, Y.line, "#11111f");
  }
  return (i) => {
    var D;
    const { tip: g, objects: o, activePart: l, closed: h } = Qa(i);
    r.begin();
    for (let z = -6; z <= 5; z++) c([[z * 0.38, 0, -1.68], [z * 0.38, 0, 1.56]], Y.grid);
    for (let z = -4; z <= 3; z++) c([[-2.28, 0, z * 0.4], [2.08, 0, z * 0.4]], Y.grid);
    const w = f([-0.1, 0, -0.06], 2.18, 1.62);
    c([...w, w[0]], Y.dim);
    for (const [z, R] of Object.entries(we)) {
      const I = l !== void 0 && l === ((D = xt[["A", "B", "C"].indexOf(z)]) == null ? void 0 : D.part);
      v(R, ht.w, ht.d, ht.h, I ? Y.dimAccent : Y.dim, !0), p(z, [R[0] + 0.4, 0.16, R[2]], I ? Y.accent : Y.line);
    }
    M(o.ring, l === "ring" ? Y.accent : Y.pale), v(o.cube, ft / 2, ft / 2, ft, l === "cube" ? Y.accent : Y.pale), b(o.cylinder, l === "cylinder" ? Y.accent : Y.pale);
    const x = [de[0] + (g[0] - de[0]) * 0.47, 1.46 - 0.09 * g[0], -0.47], m = ae(g, 0.16);
    v([de[0], 0, de[2]], 0.3, 0.22, 0.15, Y.dim), d([de[0], 0.16, de[2]], 0.21, Y.line), $([de[0], 0.16, de[2]], de, 0.08), $(de, x, 0.085), $(x, m, 0.057), S(de, 0.082), S(x, 0.069), S(m, 0.049), c([m, g], Y.line, 1.4);
    const q = h ? l === "ring" ? 0.15 : 0.112 : 0.205, [A, P, T] = g, j = [[A - q, P, T], [A + q, P, T]];
    c(j, Y.pale, 1.4);
    for (const z of j)
      c([z, ae(z, -0.12)], h ? Y.accent : Y.line, 1.65);
    r.finish();
  };
}
const Ue = ["Full History", "Sliding Window", "SKIM"], Dt = 7, xe = se.map((e, t) => ({
  title: e.name,
  detail: e.memory,
  focus: [[25, 16], [40, 70], [68, 48], [49, 77], [75, 61], [57, 44], [79, 75], [72, 61], [63, 58]][t]
})), Vt = [
  { name: "Ring to A", first: 0, end: 3 },
  { name: "Cube to B", first: 3, end: 5 },
  { name: "Cylinder to C and verify", first: 5, end: se.length }
];
function at(e, t, a, n = 3) {
  return a > t ? "pending" : a === t ? "current" : e === 0 || e === 1 && a > t - n || e === 2 && se[a].key ? "kept" : "dropped";
}
function es(e, t, a) {
  const n = e.querySelector("#stage-stacks"), s = e.querySelector("#stage-ring"), r = s.querySelector(".stage-ring"), c = document.createElement("canvas");
  c.width = 410, c.height = 210, c.className = "ring-live-preview";
  const p = c.getContext("2d"), u = document.createElement("dialog");
  u.className = "stage-viewer", u.setAttribute("aria-labelledby", "viewer-title"), u.innerHTML = `<div class="viewer-content">
    <header><div><span class="eyebrow">Illustrative task replay</span><h3 id="viewer-title"></h3></div><button type="button" class="button" data-viewer-close aria-label="Close stage player">✕</button></header>
    <canvas class="viewer-scene" width="820" height="420" aria-label="Animated tabletop stage"></canvas>
    <p class="viewer-detail"></p>
    <div class="viewer-controls"><button type="button" class="button" data-viewer-prev aria-label="Previous stage">←</button><button type="button" class="button primary" data-viewer-play>Ⅱ Pause</button><span class="counter viewer-time"></span><button type="button" class="button" data-viewer-next aria-label="Next stage">→</button></div>
    </div><canvas class="viewer-genie" aria-hidden="true"></canvas>`, e.append(u);
  const k = u.querySelector(".viewer-scene"), d = k.getContext("2d"), f = u.querySelector(".viewer-genie"), v = f.getContext("2d"), M = u.querySelector("[data-viewer-play]"), b = u.querySelector(".viewer-time");
  let $ = null, S = 0, i = 0, g = !1, o = 0, l = 0, h = 0, w = -1, x = "", m = !1;
  function q() {
    d.drawImage(a.frame(S + i), 0, 0), b.textContent = `${(i * 3.6).toFixed(1)} / 3.6 s`, M.textContent = g ? "Ⅱ Pause" : i >= 1 ? "↻ Replay" : "▶ Play", M.setAttribute("aria-label", g ? "Pause stage replay" : "Play stage replay");
  }
  function A(C) {
    if (o = 0, !u.open || !g || document.hidden) {
      h = 0;
      return;
    }
    h && (i = Math.min(1, i + Math.min(80, C - h) / 3600)), h = C, (Math.floor(C / 80) !== w || i >= 1) && (w = Math.floor(C / 80), i >= 1 && (g = !1), q()), g && (o = requestAnimationFrame(A));
  }
  function P() {
    h = 0, !o && g && (o = requestAnimationFrame(A));
  }
  function T(C) {
    S = (C + se.length) % se.length, i = 0, u.dataset.stage = String(S), u.querySelector("#viewer-title").textContent = se[S].name, u.querySelector(".viewer-detail").textContent = se[S].action, q(), P();
  }
  function j(C, O) {
    cancelAnimationFrame(l);
    const N = $ == null ? void 0 : $.getBoundingClientRect(), X = k.getBoundingClientRect();
    if (a.reduced || !N || N.width < 1 || X.width < 1 || N.bottom < 0 || N.top > innerHeight) {
      O();
      return;
    }
    const G = document.createElement("canvas");
    G.width = k.width, G.height = k.height, G.getContext("2d").drawImage(k, 0, 0);
    const J = Math.min(2, devicePixelRatio || 1);
    f.width = Math.round(innerWidth * J), f.height = Math.round(innerHeight * J), v.setTransform(J, 0, 0, J, 0, 0), u.classList.add("viewer-morphing"), m = !0;
    const st = performance.now(), be = C ? 560 : 520;
    function Le(Ne) {
      const pe = ge((Ne - st) / be), ba = C ? pe : 1 - pe;
      v.clearRect(0, 0, innerWidth, innerHeight);
      let nt = X.top;
      for (let Pe = 0; Pe <= 200; Pe++) {
        const Te = Pe / 200, va = N.top > X.top ? Te : 1 - Te, ot = ge(ba * 1.85 - 0.85 * (1 - va)), rt = ot * ot * (3 - 2 * ot), it = X.top + Te * X.height + (N.top + Te * N.height - X.top - Te * X.height) * rt, wa = X.left + (N.left - X.left) * rt, $a = X.width + (N.width - X.width) * rt;
        Pe > 0 && v.drawImage(G, 0, (Pe - 1) / 200 * 420, 820, 420 / 200, wa, Math.min(it, nt), $a, Math.abs(it - nt) + 0.75), nt = it;
      }
      pe < 1 ? l = requestAnimationFrame(Le) : (l = 0, m = !1, u.classList.remove("viewer-morphing"), O());
    }
    l = requestAnimationFrame(Le);
  }
  function D(C, O) {
    $ = O, x = document.body.style.overflow, document.body.style.overflow = "hidden", typeof u.showModal == "function" ? u.showModal() : u.setAttribute("open", ""), g = !a.reduced && !a.paused, T(C), j(!1, () => u.querySelector("[data-viewer-close]").focus({ preventScroll: !0 }));
  }
  function z() {
    !u.open || m || (g = !1, cancelAnimationFrame(o), o = 0, j(!0, () => {
      typeof u.close == "function" ? u.close() : u.removeAttribute("open"), document.body.style.overflow = x, $ == null || $.focus({ preventScroll: !0 });
    }));
  }
  u.querySelector("[data-viewer-close]").addEventListener("click", z), u.addEventListener("cancel", (C) => {
    C.preventDefault(), z();
  }), u.addEventListener("click", (C) => {
    C.target === u && z();
  }), u.addEventListener("keydown", (C) => {
    C.key === "ArrowLeft" && (C.preventDefault(), T(S - 1)), C.key === "ArrowRight" && (C.preventDefault(), T(S + 1));
  }), u.querySelector("[data-viewer-prev]").addEventListener("click", () => T(S - 1)), u.querySelector("[data-viewer-next]").addEventListener("click", () => T(S + 1)), M.addEventListener("click", () => {
    g = !g, i >= 1 && (i = 0), q(), P();
  }), document.addEventListener("visibilitychange", () => {
    document.hidden || P();
  }), n.innerHTML = `<div class="stage-piles">${Vt.map((C, O) => `
    <button class="stage-pile" type="button" data-sequence="${O}" aria-expanded="false">
      <span class="pile-cards">${Array.from({ length: Math.min(4, C.end - C.first) }, (N, X) => `<img src="${t[C.first + X].full}" alt="" style="--pile-index:${X};--pile-angle:${[-7, 4, -2, 1][X]}deg">`).join("")}</span>
      <strong>${C.name}</strong><span>${C.end - C.first} stages</span>
    </button>`).join("")}</div>
    <div class="stage-deal" hidden><div class="deal-header"><button class="button" type="button" data-deal-back>← All sequences</button><h3></h3></div><div class="stage-deal-grid"></div></div>`;
  const R = n.querySelector(".stage-deal"), I = n.querySelector(".stage-piles"), L = n.querySelector(".stage-deal-grid"), B = n.querySelector("[data-deal-back]");
  let K = null, H = !1;
  function Q(C, O, N) {
    return `translate(${O.left + O.width / 2 - C.left - C.width / 2}px,${O.top + O.height / 2 - C.top - C.height / 2}px) scale(${O.width / Math.max(1, C.width)}) rotate(${[-7, 4, -2, 1][N % 4]}deg)`;
  }
  n.querySelectorAll("[data-sequence]").forEach((C) => C.addEventListener("click", () => {
    if (H || K) return;
    H = !0, K = C;
    const O = Vt[Number(C.dataset.sequence)], N = C.querySelector(".pile-cards").getBoundingClientRect();
    L.innerHTML = "", R.querySelector("h3").textContent = O.name;
    for (let G = O.first; G < O.end; G++) {
      const J = document.createElement("button");
      J.type = "button", J.className = "stage-card", J.dataset.libraryStage = String(G), J.innerHTML = `<img src="${t[G].full}" alt=""><strong>${se[G].name}</strong><span>${(G * 3.6).toFixed(1)} s</span>`, J.addEventListener("click", () => D(G, J)), L.append(J);
    }
    R.hidden = !1, n.classList.add("deal-open"), I.inert = !0, C.setAttribute("aria-expanded", "true");
    const X = [...L.querySelectorAll(".stage-card")];
    X.forEach((G, J) => {
      G.style.transform = Q(G.getBoundingClientRect(), N, J), G.style.opacity = "0";
    }), L.offsetWidth, X.forEach((G, J) => {
      G.style.transition = a.reduced ? "none" : `transform .78s cubic-bezier(.25,1.18,.4,1) ${J * 18}ms, opacity .3s ease ${J * 18}ms`, G.style.transform = "", G.style.opacity = "1";
    }), setTimeout(() => {
      H = !1, B.focus({ preventScroll: !0 });
    }, a.reduced ? 0 : 900);
  })), B.addEventListener("click", () => {
    if (H || !K) return;
    H = !0;
    const C = K, O = C.querySelector(".pile-cards").getBoundingClientRect();
    L.querySelectorAll(".stage-card").forEach((N, X) => {
      N.style.transition = a.reduced ? "none" : `transform .52s cubic-bezier(.45,0,.15,1) ${X * 35}ms, opacity .4s ease`, N.style.transform = Q(N.getBoundingClientRect(), O, X), N.style.opacity = "0";
    }), setTimeout(() => {
      R.hidden = !0, L.innerHTML = "", n.classList.remove("deal-open"), I.inert = !1, C.setAttribute("aria-expanded", "false"), C.focus({ preventScroll: !0 }), K = null, H = !1;
    }, a.reduced ? 0 : 700);
  });
  const U = se.map((C, O) => {
    const N = document.createElement("button");
    return N.type = "button", N.className = "stage-ring-tile", N.dataset.ringStage = String(O), N.innerHTML = `<img src="${t[O].full}" alt="" draggable="false"><strong>${C.name}</strong><span class="ring-shade"></span>`, r.append(N), N.addEventListener("click", (X) => {
      if (E && X.detail > 0) {
        X.preventDefault();
        return;
      }
      D(O, N);
    }), N;
  });
  let Z = 0, ie = 0, ne = null, y = !1, E = !1, F = 0, V = 0, _ = 0, ce = -1, te = -1, re = !1, ee = "stacks";
  function le(C) {
    ne = Math.round(Z / 40) * 40 + C * 40, a.paused && (Z = ne, ne = null), a.refresh();
  }
  e.querySelectorAll("[data-ring-turn]").forEach((C) => C.addEventListener("click", () => le(Number(C.dataset.ringTurn)))), s.addEventListener("pointerdown", (C) => {
    C.button !== 0 || C.target.closest(".ring-tools") || (y = !0, E = !1, F = V = C.clientX, _ = performance.now(), ne = null, ie = 0);
  }), s.addEventListener("pointermove", (C) => {
    if (!y) return;
    const O = performance.now(), N = C.clientX - F;
    Math.abs(C.clientX - V) > 6 && (E = !0, s.hasPointerCapture(C.pointerId) || s.setPointerCapture(C.pointerId)), Z += N * 0.25, ie = N / Math.max(1, O - _) * 250, F = C.clientX, _ = O, s.classList.toggle("is-dragging", E), a.refresh();
  });
  const oe = () => {
    y = !1, s.classList.remove("is-dragging");
  };
  s.addEventListener("pointerup", oe), addEventListener("pointerup", oe), s.addEventListener("lostpointercapture", oe), s.addEventListener("pointercancel", () => {
    oe(), ie = 0;
  }), s.addEventListener("pointerenter", () => {
    re = !0;
  }), s.addEventListener("pointerleave", () => {
    re = !1;
  }), s.addEventListener("keydown", (C) => {
    (C.key === "ArrowLeft" || C.key === "ArrowRight") && !C.target.closest(".ring-tools") && (C.preventDefault(), le(C.key === "ArrowLeft" ? -1 : 1));
  }), e.querySelectorAll("[data-library-view]").forEach((C) => C.addEventListener("click", () => {
    H || (ee = C.dataset.libraryView, e.querySelectorAll("[data-library-view]").forEach((O) => O.setAttribute("aria-pressed", String(O === C))), n.hidden = ee !== "stacks", s.hidden = ee !== "ring", a.refresh());
  })), a.watch(s, (C, O) => {
    if (ee !== "ring") return;
    const N = Math.max(320, s.clientWidth), X = ge(N * 0.22, 145, 260), G = (X + 20) * U.length / (Math.PI * 2);
    !u.open && !y && (ne !== null ? (Z += (ne - Z) * (1 - Math.exp(-O / 0.14)), Math.abs(ne - Z) < 0.1 && (Z = ne, ne = null)) : Math.abs(ie) > 0.5 ? (Z += ie * O, ie *= Math.exp(-O / 0.42)) : !re && !s.contains(document.activeElement) && (Z += O * 8)), r.style.transform = `translateZ(${-G}px) rotateX(-5deg) rotateY(${Z}deg)`;
    let J = 180;
    const st = te;
    U.forEach((be, Le) => {
      const Ne = Le * 40;
      be.style.width = `${X}px`, be.style.transform = `translate(-50%,-50%) rotateY(${Ne}deg) translateZ(${G}px)`;
      const pe = ((Ne + Z) % 360 + 540) % 360 - 180;
      be.style.setProperty("--ring-shade", String((1 - Math.max(0, Math.cos(pe / 180 * Math.PI))) * 0.8)), be.tabIndex = Math.abs(pe) < 95 ? 0 : -1, be.classList.toggle("is-front", Math.abs(pe) < 20), Math.abs(pe) < J && (J = Math.abs(pe), te = Le);
    }), te >= 0 && (te !== st || Math.floor(C * 6) !== ce) && !u.open && (U[te].append(c), p.drawImage(a.frame(te + C % 3.6 / 3.6), 0, 0, 410, 210), ce = Math.floor(C * 6)), s.dataset.rotation = Z.toFixed(1);
  });
}
const ts = { pending: "Upcoming", current: "Current", kept: "Retained", dropped: "Dropped" };
function as(e, t, a) {
  const s = [...e.querySelector("#memory-flow").querySelectorAll("[data-flow-method]")].map((f) => ({
    strategy: Number(f.dataset.flowMethod),
    board: f.querySelector(".memory-flow-board"),
    count: f.querySelector(".memory-flow-count"),
    stack: f.querySelector(".memory-flow-stack"),
    deck: f.querySelector(".memory-flow-deck"),
    states: [],
    records: [...f.querySelectorAll("[data-flow-record]")].map((v, M) => {
      const b = v.querySelector("img");
      return b.src = t[M].thumbnail, { element: v, image: b, canvas: v.querySelector("canvas") };
    })
  }));
  let r = -1, c = 3, p = !1, u = 0;
  function k(f) {
    if (!f.length) return;
    function v() {
      f.forEach(({ element: $, canvas: S }) => {
        S.hidden = !0, $.classList.remove("is-dissolving");
      });
    }
    const M = performance.now();
    f.forEach(({ element: $, image: S, canvas: i }) => {
      $.classList.add("is-dissolving"), Ye(i, S, 0), i.hidden = !1;
    });
    function b($) {
      const S = ($ - M) / 920;
      if (S >= 1 || a.paused) {
        v();
        return;
      }
      f.forEach(({ image: i, canvas: g }) => Ye(g, i, S)), u = requestAnimationFrame(b);
    }
    u = requestAnimationFrame(b);
  }
  function d(f, v, M) {
    f.stack.hidden = !1;
    const b = f.deck.getBoundingClientRect();
    f.deck.replaceChildren(...v.map(($, S) => {
      const i = document.createElement("img");
      i.className = "memory-flow-layer", i.src = t[$].thumbnail, i.alt = "", i.dataset.stackRecord = String($);
      const g = S - (v.length - 1) / 2, o = S === 0 ? 0 : (S % 2 === 0 ? -1 : 1) * (2 + S * 0.45);
      if (i.style.setProperty("--pile-rest", `translate(${g * 8}px, ${g * 4}px) rotate(${o}deg)`), i.style.setProperty("--pile-layer", String(v.length - S)), M && b.width > 0) {
        const l = f.records[$].image.getBoundingClientRect();
        i.style.setProperty("--pile-start", `translate(${l.left - b.left}px, ${l.top - b.top}px) scale(${l.width / b.width})`), i.style.setProperty("--pile-delay", `${S * 65}ms`), i.classList.add("memory-flow-layer-in");
      }
      return i;
    }));
  }
  return (f, v, M) => {
    if (r === f && c === v && p === M) return;
    cancelAnimationFrame(u);
    const b = !M && f === r + 1 && v === c, $ = M && !p;
    r = f, c = v, p = M;
    const S = [];
    s.forEach((i) => {
      const g = i.board.getBoundingClientRect(), o = !a.paused && g.bottom > 0 && g.top < innerHeight, l = i.records.map((w, x) => at(i.strategy, r, x, c)), h = l.flatMap((w, x) => w === "kept" || w === "current" ? [x] : []);
      o && b && S.push(...i.records.filter(({ image: w }, x) => l[x] === "dropped" && (i.states[x] === "kept" || i.states[x] === "current") && w.complete && w.naturalWidth > 0)), i.records.forEach(({ element: w, canvas: x }, m) => {
        const q = l[m];
        w.dataset.state = q, w.setAttribute("aria-label", `${xe[m].title} · ${(m * 3.6).toFixed(1)} s · ${ts[q]}`), w.classList.remove("is-dissolving"), x.hidden = !0;
      }), i.states = l, i.count.textContent = p ? `${h.length} / ${i.records.length} in final stack` : `${h.length} / ${r + 1} in context`, p ? d(i, h, o && $) : (i.stack.hidden = !0, i.deck.replaceChildren()), i.board.dataset.phase = p ? "stack" : "timeline";
    }), k(S);
  };
}
const ra = ["#ad73ff", "#ff55c8", "#43eaff"], ss = [0, 3, 5, 7, 9, 12, 14, 16, 19], ns = [0, 3, 19], os = "./assets/replays/libero/selection-frames.jpg", Kt = Array.from({ length: 40 }, (e, t) => ({
  column: t % 8,
  row: Math.floor(t / 8)
})), ia = (e) => Math.max(0, Math.min(1, e)), He = (e) => {
  const t = ia(e);
  return t * t * (3 - 2 * t);
}, Ee = (e) => {
  const t = Math.sin(e * 127.1 + 311.7) * 43758.5453;
  return t - Math.floor(t);
}, Ae = (e, t, a) => e + (t - e) * a;
function la({ x: e, y: t, width: a, height: n }, s) {
  return Array.from({ length: s }, (r, c) => {
    const p = c / s * (a + n) * 2;
    return p < a ? { x: e + p, y: t } : p < a + n ? { x: e + a, y: t + p - a } : p < a * 2 + n ? { x: e + a * 2 + n - p, y: t + n } : { x: e, y: t + (a + n) * 2 - p };
  });
}
const Mt = ra.map((e, t) => ({ x: 92 + t * 254, y: 480 - t * 146, width: 224, height: 140 })), rs = Mt.map((e) => la(e, 180)), Xt = Array.from({ length: 20 }, (e, t) => {
  const a = ss.indexOf(t), n = a % 3, s = { x: 76 + t % 4 * 216, y: 86 + Math.floor(t / 4) * 116, width: 144, height: 90 }, r = la(s, 60);
  return {
    index: t,
    frame: s,
    group: n,
    delay: Ee(t + 8) * 0.12,
    pixels: r.map((c, p) => ({
      ...c,
      target: a < 0 ? c : rs[n][Math.floor(a / 3) * r.length + p],
      driftX: (Ee(t * r.length + p + 1) - 0.4) * 180,
      driftY: 36 + Ee(t * r.length + p + 2) * 180,
      delay: Ee(t * r.length + p + 3) * 0.08
    }))
  };
});
function is(e, t, a, n, s) {
  const { index: r, frame: c, group: p } = a, u = r % 5 * 160, k = Math.floor(r / 5) * 100, d = He((n - 0.4 - a.delay * 0.4) / 0.4), f = p >= 0, v = ns[p] === r;
  if (s === 1 || d === 1 && !v) return;
  const M = f ? d : s;
  if (M === 0 || d === 1 && v) {
    const { x: S, y: i, width: g, height: o } = M === 0 ? c : Mt[p];
    e.globalAlpha = 1, e.drawImage(t, u, k, 160, 100, S, i, g, o);
    return;
  }
  const b = Mt[p] ?? c, $ = Math.sin(d * Math.PI);
  e.globalAlpha = f ? v ? 1 : 1 - d : 1 - s, Kt.forEach(({ column: S, row: i }, g) => {
    const o = r * Kt.length + g, l = c.x + S * c.width / 8, h = c.y + i * c.height / 5, w = b.x + (v ? S * b.width / 8 : b.width / 2), x = b.y + (v ? i * b.height / 5 : b.height / 2), m = f ? $ : s, q = (Ee(o + 1) - 0.5) * 160 * m, A = (40 + Ee(o + 2) * 140) * m, P = 1 - (f && v ? $ * 0.5 : M * 0.85), T = Ae(c.width, b.width, d) / 8 * P, j = Ae(c.height, b.height, d) / 5 * P;
    e.drawImage(
      t,
      u + S * 20,
      k + i * 20,
      20,
      20,
      Math.round(Ae(l, w, d) + q),
      Math.round(Ae(h, x, d) - A),
      T,
      j
    );
  });
}
function ls(e, t) {
  const a = e.querySelector(".method-scroll"), n = a.querySelector(".method-sticky"), s = a.querySelector(".record-selection canvas"), r = s.getContext("2d");
  if (!r) return;
  const c = new Image();
  let p = -1;
  const u = (k) => {
    r.clearRect(0, 0, s.width, s.height);
    const d = He((k - 0.08) / 0.2);
    if (c.naturalWidth)
      for (const f of Xt) {
        const v = f.group < 0 ? He((k - 0.14 - f.delay) / 0.24) : 0;
        is(r, c, f, k, v);
      }
    for (const f of Xt) {
      const v = f.group >= 0, M = v ? 0 : He((k - 0.14 - f.delay) / 0.24);
      if (M !== 1) {
        r.fillStyle = v ? ra[f.group] : "#7a739f";
        for (const b of f.pixels) {
          const $ = He((k - 0.4 - b.delay) / 0.42), S = Math.sin($ * Math.PI), i = Ae(b.x, b.target.x, $) + b.driftX * (v ? S * 0.6 : M), g = Ae(b.y, b.target.y, $) - b.driftY * (v ? S : M), o = v ? 0.6 + d * 0.4 : (1 - M) * 0.65, l = v ? 2.8 + $ * 0.6 : 3.4 * (1 - M * 0.7);
          r.globalAlpha = o * 0.12, r.fillRect(Math.round(i) - 2, Math.round(g) - 2, l + 4, l + 4), r.globalAlpha = o, r.fillRect(Math.round(i), Math.round(g), l, l);
        }
      }
    }
    r.globalAlpha = 1, s.dataset.progress = k.toFixed(3);
  };
  c.addEventListener("load", () => {
    p >= 0 && u(p);
  }, { once: !0 }), c.src = os, t.watch(a, () => {
    if (t.paused && !t.reduced && p >= 0) return;
    const k = Number.parseFloat(getComputedStyle(n).top) || 0, d = Math.max(1, a.offsetHeight - n.offsetHeight), f = t.reduced ? 1 : ia((k - a.getBoundingClientRect().top) / d);
    f !== p && u(f), p = f;
  });
}
const ge = (e, t = 0, a = 1) => Math.max(t, Math.min(a, e)), cs = (e) => {
  const t = ge(e);
  return t * t * (3 - 2 * t);
};
function ds(e) {
  var S;
  const t = matchMedia("(prefers-reduced-motion: reduce)"), a = e.querySelector("#motion-toggle"), n = document.createElement("canvas"), s = At(n, 1), r = /* @__PURE__ */ new Map(), c = /* @__PURE__ */ new Map();
  let p = !1, u = 0, k = 0, d = 0;
  function f(i) {
    u = 0;
    const g = k ? Math.min(0.08, (i - k) / 1e3) : 0;
    if (k && i - k < 32 && !v()) {
      u = requestAnimationFrame(f);
      return;
    }
    k = i, v() || (d += g), c.forEach((o) => {
      o.visible && o.draw(d, v() ? 0 : g);
    }), !v() && [...c.values()].some((o) => o.visible) && (u = requestAnimationFrame(f));
  }
  function v() {
    return p || t.matches || document.hidden || !$;
  }
  function M() {
    u || (k = 0, u = requestAnimationFrame(f));
  }
  function b() {
    e.dataset.motion = v() ? "paused" : "running", a.textContent = p ? "Resume motion" : t.matches || !$ ? "Motion reduced" : "Pause motion", a.setAttribute("aria-pressed", String(p || t.matches || !$)), a.disabled = t.matches || !$, M();
  }
  const $ = typeof IntersectionObserver > "u" ? null : new IntersectionObserver((i) => {
    i.forEach((g) => {
      const o = c.get(g.target);
      o && (o.visible = g.isIntersecting);
    }), M();
  }, { rootMargin: "60px 0px" });
  return a.addEventListener("click", () => {
    p = !p, b();
  }), (S = t.addEventListener) == null || S.call(t, "change", b), document.addEventListener("visibilitychange", b), b(), {
    get reduced() {
      return t.matches || !$;
    },
    get paused() {
      return v();
    },
    refresh: M,
    watch(i, g) {
      c.set(i, { draw: g, visible: !$ }), $ == null || $.observe(i), g(d, 0);
    },
    frame(i) {
      const g = Math.round(ge(i, 0, 9) * 30);
      let o = r.get(g);
      return o || (s(g / 30), o = document.createElement("canvas"), o.width = 820, o.height = 420, o.getContext("2d").drawImage(n, 0, 0), r.set(g, o), r.size > 16 && r.delete(r.keys().next().value)), o;
    }
  };
}
function us(e, t) {
  const a = (n) => {
    const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
    return s - Math.floor(s);
  };
  ["context", "results"].forEach((n) => {
    const s = e.querySelector(`#${n} .section-head`), r = document.createElement("canvas");
    r.width = 360, r.height = 240, r.className = "particle-glyph", r.setAttribute("aria-hidden", "true"), s.append(r), s.classList.add("has-glyph");
    const c = document.createElement("canvas");
    c.width = 60, c.height = 40;
    const p = c.getContext("2d");
    p.strokeStyle = "#fff", p.fillStyle = "#fff", p.lineWidth = 2, [10, 23, 36, 49].forEach((v, M) => p.fillRect(v, 32 - (M + 1) * 6, 6, (M + 1) * 6)), p.fillRect(7, 34, 50, 1);
    const u = p.getImageData(0, 0, 60, 40).data, k = [];
    for (let v = 0; v < 40; v++) for (let M = 0; M < 60; M++) {
      if (u[(v * 60 + M) * 4 + 3] < 100) continue;
      const b = v * 60 + M, $ = Math.sqrt(-2 * Math.log(Math.max(1e-4, a(b + 1)))) * 90, S = a(b + 2) * Math.PI * 2;
      k.push({ x: M * 6, y: v * 6, x0: 180 + Math.cos(S) * $, y0: 120 + Math.sin(S) * $, delay: a(b + 3) * 0.24 });
    }
    const d = r.getContext("2d");
    let f = 0;
    t.watch(s, (v, M) => {
      const b = r.getBoundingClientRect().top, $ = t.reduced ? 1 : ge((innerHeight * 0.95 - b) / Math.max(1, innerHeight * 0.6));
      f += ($ - f) * (M ? 1 - Math.exp(-M / 0.14) : 1), d.clearRect(0, 0, 360, 240), d.fillStyle = "#eef0ff";
      for (let S = 0; S < 180; S++) {
        const i = a(S + Math.floor(v * 2) * 53);
        i < 0.65 || (d.globalAlpha = (0.08 + i * 0.1) * (1 - f * 0.6), d.fillRect(Math.floor(a(S) * 60) * 6, Math.floor(a(S + 9) * 40) * 6, 3, 3));
      }
      k.forEach((S, i) => {
        const g = cs((f - S.delay) / (1 - S.delay)), o = S.x0 + (S.x - S.x0) * g, l = S.y0 + (S.y - S.y0) * g;
        d.fillStyle = i % 11 === 0 ? "#a59bff" : "#eef0ff", d.globalAlpha = 0.35 + g * 0.6, d.fillRect(o, l, 1.5 + g * 2, 1.5 + g * 2), g > 0 && g < 0.95 && (d.strokeStyle = "#5a46ff", d.globalAlpha = 0.1 * Math.sin(g * Math.PI), d.beginPath(), d.moveTo(S.x0, S.y0), d.lineTo(o, l), d.stroke());
      }), d.globalAlpha = 1, r.dataset.progress = f.toFixed(2);
    });
  });
}
function ps(e, t) {
  if (typeof IntersectionObserver > "u") return;
  const a = new IntersectionObserver((n) => n.forEach((s) => {
    s.isIntersecting && (s.target.classList.add("is-revealed"), a.unobserve(s.target), s.target.matches(".results") && s.target.querySelectorAll("dd").forEach((r) => {
      const c = r.textContent, p = c.match(/^([−+]?)(\d+(?:\.\d+)?)(.*)$/);
      if (!p || c.includes("→") || t.reduced || t.paused) return;
      const u = performance.now(), k = p[2].includes(".") ? 1 : 0;
      function d(f) {
        const v = t.paused ? 1 : ge((f - u) / 1100);
        r.textContent = p[1] + (Number(p[2]) * (1 - Math.pow(1 - v, 3))).toFixed(k) + p[3], v < 1 ? requestAnimationFrame(d) : r.textContent = c;
      }
      requestAnimationFrame(d);
    }));
  }), { threshold: 0.16 });
  e.querySelectorAll(".section-head h2, .results").forEach((n) => {
    if (n.matches("h2")) {
      const s = n.textContent.match(/[^.]+\.?/g) ?? [];
      n.textContent = "", s.forEach((r, c) => {
        const p = document.createElement("span");
        p.className = "reveal-line";
        const u = document.createElement("span");
        u.textContent = r.trim() + " ", u.style.setProperty("--line-index", String(c)), p.append(u), n.append(p);
      });
    }
    n.classList.add("scroll-reveal"), a.observe(n);
  });
}
function hs(e, t) {
  const a = ds(e);
  Ea(e, a), us(e, a), ls(e, a), ps(e, a), es(e, t, a);
  const n = as(e, t, a), s = e.querySelector("#memory-image"), r = e.querySelector("#memory-glitch"), c = r.getContext("2d");
  let p = 0, u = -1;
  return s.addEventListener("load", () => {
    if (cancelAnimationFrame(p), a.reduced || a.paused) {
      r.hidden = !0;
      return;
    }
    const k = document.createElement("canvas");
    k.width = 820, k.height = 420;
    const d = k.getContext("2d");
    d.filter = "grayscale(.85) contrast(1.3) brightness(1.2)", d.drawImage(s, 0, 0, 820, 420);
    const f = d.getImageData(0, 0, 820, 420), v = new Uint8ClampedArray(f.data);
    for (let $ = 0; $ < 420; $++) for (let S = 0; S < 820; S++) {
      const i = ($ * 820 + S) * 4, g = ($ * 820 + Math.min(819, S + 4)) * 4, o = ($ * 820 + Math.max(0, S - 4)) * 4;
      f.data[i] = v[g], f.data[i + 2] = v[o + 2];
    }
    d.putImageData(f, 0, 0);
    const M = performance.now();
    r.hidden = !1;
    function b($) {
      const S = ge(($ - M) / 650);
      c.clearRect(0, 0, 820, 420), c.globalAlpha = 1 - S;
      for (let i = 0; i < 420; i += 14) {
        const g = Math.sin(i * 3.1 + $ * 0.07) * 22 * (1 - S);
        c.drawImage(k, 0, i, 820, Math.min(14, 420 - i), g, i, 820, Math.min(14, 420 - i)), c.fillStyle = i % 28 === 0 ? "#a59bff22" : "#5a46ff22", c.fillRect(g, i, 820, 1);
      }
      S < 1 && !a.paused ? p = requestAnimationFrame(b) : (r.hidden = !0, c.globalAlpha = 1);
    }
    p = requestAnimationFrame(b);
  }), {
    memoryChanged(k) {
      if (k === u) return;
      u = k;
      const d = s.parentElement;
      d.classList.remove("memory-pop"), d.offsetWidth, d.classList.add("memory-pop");
    },
    syncReplay(k, d, f) {
      n(k, d, f);
    }
  };
}
const W = document.querySelector("#app");
if (!W) throw new Error("Missing #app root element.");
const ms = se.length - 1, fe = 100, ue = se.length * fe, Je = 3600, ca = (e) => (e * Je / 1e3).toFixed(1), da = { pending: "Pending", current: "Current", kept: "Available", dropped: "Dropped" }, fs = [
  { title: "Long-horizon LIBERO-10", numbers: [["−52.4%", "Input tokens"], ["−24.4%", "Latency"], ["+8.3 pp", "Success rate"]] },
  { title: "Real world", numbers: [["−71.9%", "Input tokens"], ["−52.5%", "Latency"], ["69.7% → 85.0%", "Success rate"]] }
], gs = {
  tokens: { label: "Input tokens", values: [20.1, 4.3], unit: "M", reduction: "78.6%" },
  latency: { label: "Latency", values: [81.7, 20.2], unit: " min", reduction: "75.3%" }
};
W.innerHTML = `
  <header class="content-nav"><div class="shell header">
    <nav aria-label="Project sections">
      <a href="#glance">At a Glance</a><a href="#method">Method</a><a href="#experiments">Experiments</a><a href="#results">Results</a>
    </nav>
    <button class="motion-toggle" id="motion-toggle" type="button" aria-pressed="false">Pause motion</button>
  </div></header>
  <section class="shell section" id="glance" aria-labelledby="glance-title">
    <header class="section-head"><p class="eyebrow">At a Glance · Request by request</p><h2 id="glance-title">What belongs in the next request?</h2><p class="section-intro">Watch memory blocks collect, then follow the same history through Full, Sliding Window and NC as each request takes shape.</p></header>
    ${Ca}
    <details class="glance-details"><summary>Optional: tabletop action walkthrough</summary>
    <div class="timeline panel">
      <div class="tabletop-player" aria-label="Illustrative tabletop replay">
        <div class="timeline-row">
          <button id="play-stage" class="button primary play" type="button" data-play-timeline aria-label="Play timeline">▶ Play</button>
          <label class="timeline-scrubber" for="stage-range">
            <span>Replay position</span>
            <span class="counter" id="replay-time" aria-hidden="true"></span>
            <input id="stage-range" type="range" data-timeline-position min="0" max="${ue}" value="0" aria-label="Replay position">
          </label>
          <button id="full-replay" class="button replay-full" type="button" aria-label="Full screen" hidden>⛶</button>
        </div>
        <div class="tabletop-screen">
          <canvas id="tabletop-canvas" width="${Ge}" height="${Ze}" aria-hidden="true"></canvas>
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
            <input id="flow-position" type="range" data-timeline-position min="0" max="${ue}" value="0" aria-label="Memory replay position">
          </label>
          <label class="window-control" for="window-size"><span>Sliding Window retention</span><output id="window-value">3 records</output><input id="window-size" type="range" min="1" max="6" value="3"></label>
        </div>
        <div class="memory-flow-methods">
          ${Ue.map((e, t) => `<section class="memory-flow-method" data-flow-method="${t}" aria-labelledby="flow-method-${t}">
            <header><h4 id="flow-method-${t}">${e}</h4><span class="memory-flow-count" role="status"></span></header>
            <div class="memory-flow-board" data-phase="timeline">
              <ol class="memory-flow-grid" aria-label="${e} keyframes in chronological order">
                ${xe.map((a, n) => `<li class="memory-flow-record" data-flow-record="${n}">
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
              ${xe.map(({ title: e }, t) => `
                <th scope="col"><button type="button" class="frame-button" data-frame="${t}" aria-pressed="false">
                  <img data-thumb="${t}" alt="" width="104" height="61">
                  <span>${e}</span>
                </button></th>
              `).join("")}
            </tr></thead>
            <tbody>${Ue.map((e, t) => `
              <tr data-lane="${t}">
                <th scope="row">${e}</th>
                ${xe.map(() => '<td class="memory-cell"></td>').join("")}
              </tr>`).join("")}</tbody>
          </table>
        </div>
        <figure class="frame-preview">
          <div class="frame-screen"><img id="memory-image" alt="" width="${Ge}" height="${Ze}">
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
        <div class="pixel-vessels demo-vessels">${Ue.map((e, t) => `<figure class="pixel-vessel demo-vessel-${t}"><figcaption><strong>${e}</strong></figcaption><div class="pixel-tank" aria-hidden="true"><div class="pixel-grid"></div></div><p class="pixel-state"></p></figure>`).join("")}</div>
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
  ${Da}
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
    <div class="grid two">${fs.map((e) => `
      <article class="panel results"><h3>${e.title}</h3>
        <dl>${e.numbers.map(([t, a]) => `<div><dt>${a}</dt><dd>${t}</dd></div>`).join("")}</dl>
      </article>`).join("")}
    </div>
    ${Ua}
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
const ys = W.querySelector("#tabletop-canvas"), bs = At(ys), Ut = W.querySelector("#robot-action"), Yt = W.querySelector("#robot-memory"), _t = W.querySelector("#sort-count"), vs = W.querySelector("#memory-stage"), yt = W.querySelector("#memory-image"), bt = W.querySelector("#frame-focus"), ws = W.querySelector("#frame-time"), $s = W.querySelector("#frame-title"), Ss = W.querySelector("#frame-detail"), ks = W.querySelector("#memory-status"), Rt = W.querySelectorAll("[data-frame]"), qs = W.querySelectorAll("[data-lane]"), he = document.createElement("canvas"), xs = At(he, 1), Ce = he.getContext("2d"), Qe = xe.map((e, t) => {
  var u;
  xs(t), t === 0 && Ce && (Ce.fillStyle = "#10101e", Ce.fillRect(42, 36, 327, 56), Ce.font = "600 15px monospace", Ce.fillStyle = "#a59bff", Ce.fillText("Ring → A · Cube → B · Cylinder → C", 54, 70));
  const a = he.toDataURL(), n = document.createElement("canvas");
  n.width = 208, n.height = 122;
  const s = Math.round(he.width * 0.46), r = Math.round(s * n.height / n.width), c = Math.max(0, Math.min(he.width - s, he.width * e.focus[0] / 100 - s / 2)), p = Math.max(0, Math.min(he.height - r, he.height * e.focus[1] / 100 - r / 2));
  return (u = n.getContext("2d")) == null || u.drawImage(he, c, p, s, r, 0, 0, n.width, n.height), { full: a, thumbnail: n.toDataURL() };
}), Lt = hs(W, Qe);
let ye = 3;
function ua(e, t) {
  const a = xe[e];
  yt.src !== Qe[e].full && (yt.src = Qe[e].full), yt.alt = a.detail, bt.style.left = `${a.focus[0]}%`, bt.style.top = `${a.focus[1]}%`, bt.classList.toggle("rule-focus", e === 0), ws.textContent = `${ca(e)} s`, $s.textContent = a.title, Ss.textContent = a.detail, ks.innerHTML = Ue.map((n, s) => {
    const r = at(s, t, e, ye);
    return `<li data-state="${r}">${n} <strong>${da[r]}</strong></li>`;
  }).join(""), Rt.forEach((n, s) => n.setAttribute("aria-pressed", String(s === e))), Lt.memoryChanged(e);
}
function pa(e) {
  vs.textContent = `At ${ca(e)} s · ${se[e].name}` + (e >= Dt ? " · The routing rule remains available to Full History and SKIM." : ""), Rt.forEach((t, a) => {
    const n = a > e, s = t.querySelector("img");
    t.disabled = n, s.hidden = n, !n && !s.hasAttribute("src") && (s.src = Qe[a].thumbnail);
  }), qs.forEach((t, a) => {
    t.querySelectorAll("td").forEach((n, s) => {
      const r = at(a, e, s, ye);
      n.dataset.state = r, n.textContent = da[r];
    });
  }), ua(e >= Dt ? 0 : e, e);
}
const ha = W.querySelector(".demo-metrics"), ma = [...ha.querySelectorAll(".pixel-vessel")], Ms = ma.map(_a), Cs = ["Keeps the full history", "Keeps only recent records", "Keeps selected records"];
let Gt = "";
function fa(e, t) {
  if (ha.hidden) return;
  const a = `${e}:${ye}`;
  a !== Gt && (Gt = a, ma.forEach((n, s) => {
    var c;
    const r = xe.filter((p, u) => {
      const k = at(s, e, u, ye);
      return k === "kept" || k === "current";
    }).length;
    Ms[s](16 + 20 * r, 1, t && ((c = W.querySelector("#motion-toggle")) == null ? void 0 : c.getAttribute("aria-pressed")) !== "true"), n.querySelector(".pixel-state").textContent = Cs[s];
  }));
}
const Es = W.querySelector("#comparison");
function ga(e) {
  const { label: t, values: a, unit: n, reduction: s } = gs[e];
  Es.innerHTML = `
    <p class="chart-summary"><strong>${s} lower</strong> <span>${t.toLowerCase()} with SKIM</span></p>
    ${a.map((r, c) => `
      <div class="bar-row">
        <span>${c === 0 ? "Full History" : "SKIM"}</span><strong>${r.toFixed(1)}${n}</strong>
        <div class="track" aria-hidden="true"><div class="bar ${c === 1 ? "skim-bar" : ""}" style="width:${r / Math.max(...a) * 100}%"></div></div>
      </div>`).join("")}`;
}
const Ct = W.querySelectorAll("[data-timeline-position]"), Pt = W.querySelectorAll("[data-play-timeline]"), As = W.querySelectorAll("#replay-time, [data-replay-clock]"), vt = W.querySelector("#full-replay"), Ve = W.querySelector(".tabletop-player");
document.fullscreenEnabled && Ve.requestFullscreen && (vt.hidden = !1, vt.addEventListener("click", () => {
  (document.fullscreenElement === Ve ? document.exitFullscreen() : Ve.requestFullscreen()).catch(() => {
  });
}), document.addEventListener("fullscreenchange", () => {
  vt.setAttribute("aria-label", document.fullscreenElement === Ve ? "Exit full screen" : "Full screen");
}));
const ya = window.matchMedia("(prefers-reduced-motion: reduce)");
let Re = -1, Oe = 0, Me;
function et(e) {
  Oe = e;
  const t = Math.min(ms, Math.floor(e / fe)), a = String(Math.round(e));
  Ct.forEach((d) => {
    d.value !== a && (d.value = a);
  });
  const n = Math.floor(e / fe * Je / 1e3), s = Math.floor(se.length * Je / 1e3), r = `0:${String(n).padStart(2, "0")} / 0:${s}`, c = `${Ga(e / fe)} / 3 sorted`;
  _t.textContent !== c && (_t.textContent = c), As.forEach((d) => {
    d.textContent !== r && (d.textContent = r);
  });
  const p = ya.matches && e < ue ? t : e / fe;
  bs(p), Lt.syncReplay(t, ye, e === ue);
  const u = se[t].memory;
  Yt.textContent !== u && (Yt.textContent = u);
  const k = e === ue ? "Complete · all three objects sorted" : se[t].action;
  fa(t, Me !== void 0), Ut.textContent !== k && (Ut.textContent = k), t !== Re && (Re = t, Ct.forEach((d) => d.setAttribute("aria-valuetext", se[t].name)), pa(t));
}
function tt() {
  Me !== void 0 && window.cancelAnimationFrame(Me), Me = void 0;
  const e = Oe === ue;
  Pt.forEach((t) => {
    t.textContent = e ? "↻ Replay" : "▶ Play", t.setAttribute("aria-label", e ? "Replay timeline" : "Play timeline");
  });
}
function Rs(e) {
  tt(), et(e);
}
function Ls() {
  if (Me !== void 0) {
    tt();
    return;
  }
  Oe === ue && et(0), Pt.forEach((n) => {
    n.textContent = "Ⅱ Pause", n.setAttribute("aria-label", "Pause timeline");
  });
  const e = performance.now(), t = Oe;
  function a(n) {
    const s = Math.min(ue, t + (n - e) * fe / Je);
    et(ya.matches && s < ue ? Math.floor(s / fe) * fe : s), s === ue ? tt() : Me = window.requestAnimationFrame(a);
  }
  Me = window.requestAnimationFrame(a);
}
Pt.forEach((e) => e.addEventListener("click", Ls));
Ct.forEach((e) => e.addEventListener("input", () => Rs(e.valueAsNumber)));
Rt.forEach((e, t) => e.addEventListener("click", () => {
  tt(), ua(t, Re);
}));
const Zt = W.querySelectorAll("[data-metric]");
Zt.forEach((e) => e.addEventListener("click", () => {
  Zt.forEach((t) => t.setAttribute("aria-pressed", String(t === e))), ga(e.dataset.metric === "latency" ? "latency" : "tokens");
}));
W.querySelector("#window-size").addEventListener("input", (e) => {
  ye = e.target.valueAsNumber, W.querySelector("#window-value").textContent = `${ye} records`, pa(Re), fa(Re, !1), Lt.syncReplay(Re, ye, Oe === ue);
});
const Ps = Va(W, Tt);
et(0);
ga("tokens");
function Tt() {
  const e = location.hash.slice(1);
  Ps(e);
  const t = document.getElementById(e);
  if (!(!t || !(W != null && W.contains(t)))) {
    for (let a = t.parentElement; a && a !== W; a = a.parentElement)
      a instanceof HTMLDetailsElement && (a.open = !0);
    requestAnimationFrame(() => t.scrollIntoView({ behavior: "instant" }));
  }
}
Tt();
window.addEventListener("hashchange", Tt);
