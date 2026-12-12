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
], de = [
  { end: 6, label: "Navigate to the dock" },
  { end: 8, label: "Recover from misalignment" },
  { end: 11, label: "Verify the equipment state" },
  { end: 14, label: "Confirm the latch" },
  { end: 16, label: "Decide what to do next" }
];
function aa([e, , t, a = 0, o = 0]) {
  return e === "Vision" || e === "Action" ? (t + a) / 2 : e === "Plan" ? (t + a + t * o) / 3 : t;
}
const pe = ta.map((e, t) => ({ id: t, modality: e[0], title: e[1], value: aa(e) })), It = 0.6;
function sa(e, t = It) {
  const a = /* @__PURE__ */ new Set();
  for (const o of pt) {
    const s = e.filter((u) => u.modality === o).sort((u, S) => S.value - u.value || S.id - u.id), n = s.reduce((u, S) => u + S.value, 0);
    let l = 0;
    for (const u of s)
      if (a.add(u.id), l += u.value, t < 1 && n > 0 && l >= n * t) break;
  }
  return a;
}
const qe = 2, ke = 5.6, oa = 2.25, yt = 0.85, bt = 0.22, Se = '<span class="observation-icon" aria-hidden="true"><i></i><i></i><i></i></span>', Ae = { Vision: "image", Plan: "text", Action: "action", Experience: "experience" }, na = [
  { name: "Full", policy: "Keep every block" },
  { name: "Sliding Window", policy: "Keep the latest blocks" },
  { name: "NC", policy: "Select by score coverage" }
], ra = `<div class="panel request-demo" data-playing="false">
  <header class="request-demo-head">
    <h3>Memory over time</h3>
    <div class="request-playback"><span data-request-pass></span><button class="button" type="button" data-request-play>Pause</button><button class="button" type="button" data-request-replay aria-label="Replay memory comparison">↻ Replay</button></div>
  </header>
  <div class="request-controls">
    <label>Model request <output data-request-number aria-live="off"></output><input aria-label="Model request" data-request type="range" min="1" max="${de.length}" value="1"></label>
    <label>Sliding Window size <output data-request-window-label aria-live="off"></output><input aria-label="Sliding Window size" data-request-window type="range" min="1" max="8" value="4"></label>
  </div>
  <p class="request-goal" data-request-goal></p>
  <div class="request-viewport">
    <div class="request-camera">
      <div class="request-collection">
        <div class="request-source"><span class="request-source-title">Incoming blocks</span><div class="request-emitter" aria-hidden="true">${Se}</div><span data-request-incoming></span></div>
        <section class="request-archive" aria-label="Accumulated memory pool">
          <header><h4>Memory pool</h4><span data-request-stored></span></header>
          <ol>${pe.map((e) => `<li data-archive-record="${e.id}" data-kind="${Ae[e.modality]}" data-stored="false" title="${e.id + 1} · ${e.modality} · ${e.title}">${Se}<span>${e.id + 1}</span></li>`).join("")}</ol>
        </section>
        <div class="request-transfers" aria-hidden="true">${pe.map((e) => `<span class="request-transfer" data-transfer="${e.id}" data-kind="${Ae[e.modality]}" hidden>${Se}<span>${e.id + 1}</span></span>`).join("")}</div>
      </div>
      <div class="request-routing"><span data-request-phase></span><span data-request-context></span></div>
      <div class="request-lanes">${na.map((e, t) => `<section class="request-lane" data-method="${t}" aria-labelledby="request-method-${t}">
        <header><h4 id="request-method-${t}">${e.name}</h4><span data-request-coverage></span></header>
        <p class="request-policy">${e.policy}</p>
        <ol class="request-memory-pool" aria-label="${e.name} memory blocks in original order">${pe.map((a) => `<li data-record="${a.id}" data-block-number="${a.id + 1}" data-kind="${Ae[a.modality]}" data-status="pending"><div class="request-memory-block"><span class="request-block-head">${Se}<span>${a.id + 1}</span></span><strong>${a.title}</strong></div></li>`).join("")}</ol>
        <details><summary>Score coverage</summary><dl data-request-channels></dl></details>
      </section>`).join("")}</div>
    </div>
  </div>
  <div class="request-legend" aria-label="Memory block types">${pt.map((e) => `<span data-kind="${Ae[e]}">${Se}${e}</span>`).join("")}<span class="request-empty-key">Empty slot · outside this request</span></div>
  <p class="request-status" data-request-status role="status" aria-live="polite" aria-atomic="true"></p>
  <details class="request-explanation"><summary>How NC selects memory</summary><p>Vision uses (relevance + novelty) / 2. Plans use (relevance + critical event + relevance × novelty) / 3. Actions use (state transition + critical event) / 2. Experience uses relevance. NC ranks within each modality and retains the smallest subset meeting ${It * 100}% of eligible score mass, then renders the original blocks in chronological order. Blocks remain in the memory pool and are eligible for selection in later requests.</p></details>
  <p class="motion-note">Illustrative normalized scores. Each pass shows ${de.length} model requests. Plays ${qe} times, then holds the final comparison.</p>
</div>`, vt = (e) => Math.max(0, Math.min(1, e));
function ia(e, t) {
  const a = e.querySelector(".request-demo"), o = a.querySelector("[data-request]"), s = a.querySelector("[data-request-window]"), n = a.querySelector("[data-request-play]"), l = a.querySelector("[data-request-replay]"), u = [...a.querySelectorAll(".request-lane")], S = [...a.querySelectorAll("[data-archive-record]")], w = [...a.querySelectorAll("[data-transfer]")], d = a.querySelector(".request-collection"), f = a.querySelector(".request-viewport"), b = a.querySelector(".request-emitter"), M = a.querySelector(".request-camera"), m = a.querySelector("[data-request-status]"), v = a.querySelector("[data-request-phase]"), q = a.querySelector("[data-request-pass]");
  let i = 0, x = 1, c = 0, r = !t.reduced, p = !1, y = "", k = "", h = t.paused, $ = t.reduced;
  function A() {
    var we;
    const L = de[i].end, B = ((we = de[i - 1]) == null ? void 0 : we.end) ?? 0, H = c >= oa, O = Math.min(L - B, Math.max(0, 1 + Math.floor((c - yt) / bt))), E = B + O, T = H ? "all" : "pool", R = r && !h, j = `${T}-${R}-${x}-${p}-${$}-${r}`;
    j !== k && (k = j, M.dataset.focus = R ? T : "all", a.dataset.playing = String(R), n.disabled = $ || p, l.disabled = $, n.textContent = r ? "Pause" : "Play", q.textContent = $ ? "Reduced motion" : p ? `Complete · ${qe} passes` : `Pass ${x} / ${qe}`);
    const V = `${i}-${E}-${H}-${s.value}-${p}`;
    if (V !== y) {
      y = V, o.value = String(i + 1), a.querySelector("[data-request-number]").textContent = `${i + 1} / ${de.length}`, a.querySelector("[data-request-window-label]").textContent = `${s.value} blocks`, a.querySelector("[data-request-goal]").textContent = de[i].label, a.querySelector("[data-request-incoming]").textContent = `+${L - B} this round`, a.querySelector("[data-request-stored]").textContent = `${E} stored`, v.textContent = H ? `Context for request ${i + 1}` : `Collecting for request ${i + 1}`;
      const g = a.querySelector("[data-request-context]");
      g.textContent = !H && i > 0 ? `Pools show request ${i} until collection ends` : "Stable prefix + current observation in every request", S.forEach((N, K) => {
        N.dataset.stored = String(K < E), N.setAttribute("aria-label", `${K + 1}. ${pe[K].modality}. ${pe[K].title}. ${K < E ? "Stored in memory pool" : "Awaiting arrival"}`);
      });
      const C = pe.slice(0, H ? L : B), I = [new Set(C.map((N) => N.id)), new Set(C.slice(-s.valueAsNumber).map((N) => N.id)), sa(C)];
      u.forEach((N, K) => {
        const ne = I[K];
        N.querySelector("[data-request-coverage]").textContent = `${ne.size} / ${C.length} blocks`, N.querySelectorAll("[data-record]").forEach((J, Z) => {
          const _ = Z >= C.length ? "pending" : ne.has(Z) ? "included" : "omitted";
          J.dataset.status = _;
          const te = pe[Z], Q = `${Z + 1}. ${te.modality}. ${te.title}. Score ${te.value.toFixed(2)}. ${_ === "included" ? "Included in context" : _ === "omitted" ? "Outside the current context" : "Awaiting selection"}`;
          J.setAttribute("aria-label", Q), J.title = Q;
        }), N.querySelector("[data-request-channels]").innerHTML = pt.map((J) => {
          const Z = C.filter((Q) => Q.modality === J), _ = Z.reduce((Q, Ke) => Q + Ke.value, 0), te = Z.filter((Q) => ne.has(Q.id)).reduce((Q, Ke) => Q + Ke.value, 0);
          return `<div><dt>${J}</dt><dd>${_ ? `${Math.round(100 * te / _)}%` : "—"}</dd></div>`;
        }).join("");
      }), H && (m.textContent = `Request ${i + 1}. Full keeps ${I[0].size} blocks. Sliding Window keeps ${I[1].size}. NC selects ${I[2].size}.${p ? ` ${qe} passes complete.` : ""}`);
    }
    if ($ || E === L) {
      w.forEach((g) => {
        g.hidden || (g.hidden = !0);
      });
      return;
    }
    const z = d.getBoundingClientRect(), G = z.width / d.offsetWidth || 1, D = b.getBoundingClientRect(), oe = D.left + D.width / 2, $e = D.top + D.height / 2;
    w.forEach((g, C) => {
      const I = (c - (C - B) * bt) / yt;
      if (g.hidden = C < B || C >= L || I < 0 || I >= 1, g.hidden) return;
      const N = S[C].getBoundingClientRect(), K = 1 - Math.pow(1 - vt(I), 3), ne = (oe - z.left + (N.left + N.width / 2 - oe) * K) / G, J = ($e - z.top + (N.top + N.height / 2 - $e) * K) / G - Math.sin(I * Math.PI) * 22;
      g.style.transform = `translate(${ne}px, ${J}px) translate(-50%, -50%) scale(${1 - I * 0.25})`, g.style.opacity = String(vt(I * 8));
    });
  }
  function P() {
    i = 0, x = 1, c = 0, p = !1, r = !0, A(), t.refresh();
  }
  o.addEventListener("input", () => {
    i = o.valueAsNumber - 1, c = ke, r = !1, p = !1, A();
  }), s.addEventListener("input", A), l.addEventListener("click", P), n.addEventListener("click", () => {
    r = !r, A(), t.refresh();
  }), $ && (c = ke), A(), t.watch(f, (L, B) => {
    (!r || !B) && t.paused === h && t.reduced === $ || (t.reduced && !$ && (r = !1, c = ke), h = t.paused, $ = t.reduced, r && B && (c += B, c >= ke && (i < de.length - 1 ? (i++, c = 0) : x < qe ? (x++, i = 0, c = 0) : (c = ke, r = !1, p = !0))), A());
  });
}
const Ft = `
  <div class="replay-video-retry" data-video-retry hidden>
    <p class="replay-note" role="status">A recording could not load.</p>
    <button class="button" type="button">Reload video</button>
  </div>`;
function jt(e, t, a) {
  const o = e.querySelector("[data-video-retry]");
  function s() {
    o.hidden = !t.some((n) => n.error);
  }
  t.forEach((n) => {
    n.addEventListener("error", () => {
      a(), s();
    }), n.addEventListener("loadedmetadata", s);
  }), o.querySelector("button").addEventListener("click", () => {
    a();
    const n = String(Date.now());
    for (const l of t.filter((u) => u.error)) {
      const u = new URL(l.src);
      u.searchParams.set("reload", n), l.preload = "metadata", l.src = u.href;
    }
    s();
  }), s();
}
const ot = 208, nt = 122, la = 65, ca = 48, ue = 8, da = Array.from(
  { length: Math.ceil(nt / ue) },
  (e, t) => Array.from({ length: ot / ue }, (a, o) => {
    const s = o * ue, n = t * ue, l = (t * 37 + o * 17) % 43 / 42;
    return {
      x: s,
      y: n,
      height: Math.min(ue, nt - n),
      delay: (1 - s / ot) * 0.26 + l * 0.18,
      driftX: 12 + l * 51,
      driftY: -14 - (t * 19 + o * 29) % 34,
      spark: (t * 3 + o * 7) % 13 === 0
    };
  })
).flat();
function Fe(e, t, a) {
  const o = e.getContext("2d");
  o.clearRect(0, 0, e.width, e.height), o.fillStyle = "#7fe9d6";
  const s = (t instanceof HTMLImageElement ? t.naturalWidth : t.width) / ot, n = (t instanceof HTMLImageElement ? t.naturalHeight : t.height) / nt;
  for (const l of da) {
    const u = Math.max(0, (a - l.delay) / (1 - l.delay)), S = u * (0.55 + u * 0.45), w = Math.round(la + l.x + l.driftX * S), d = Math.round(ca + l.y + l.driftY * S), f = 1 - 0.7 * u;
    o.globalAlpha = 1 - u, o.drawImage(t, l.x * s, l.y * n, ue * s, l.height * n, w, d, Math.ceil(ue * f), Math.ceil(l.height * f)), l.spark && u > 0.06 && (o.globalAlpha = (1 - u) * 0.55, o.fillRect(w, d, Math.ceil(4 * f), Math.ceil(4 * f)));
  }
  o.globalAlpha = 1;
}
const $t = { pending: "Not yet observed", kept: "Included in model input", dropped: "Not included in model input", current: "Latest action, included in model input" };
function ua(e, t, a, o) {
  return `<section class="memory-flow-method" aria-labelledby="replay-memory-${a}">
    <header><h4 id="replay-memory-${a}">${t}</h4><span class="memory-flow-budget"></span><span class="memory-flow-count"></span></header>
    <div class="memory-flow-board" data-phase="timeline">
      <ol class="memory-flow-grid" aria-label="Sampled visual observations in action order">${e.steps.map((s) => `<li class="memory-flow-record" data-state="pending">
        <div class="memory-flow-slot"><img src="${o(s)}" width="208" height="122" alt=""><canvas width="338" height="218" aria-hidden="true" hidden></canvas></div>
        <span class="replay-memory-label">Step ${s}</span></li>`).join("")}</ol>
      <div class="memory-flow-stack" aria-hidden="true" hidden><div class="memory-flow-deck"></div></div>
    </div></section>`;
}
function pa(e, t) {
  const a = e.querySelector(".memory-flow-board"), o = e.querySelector(".memory-flow-stack"), s = e.querySelector(".memory-flow-deck"), n = e.querySelector(".memory-flow-count"), l = e.querySelector(".memory-flow-budget"), u = [...e.querySelectorAll(".memory-flow-record")].map((b) => ({ element: b, image: b.querySelector("img"), canvas: b.querySelector("canvas"), state: "pending" }));
  let S = -1, w = !1, d = 0;
  function f() {
    cancelAnimationFrame(d), u.forEach(({ element: b, canvas: M }) => {
      M.hidden = !0, b.classList.remove("is-dissolving");
    });
  }
  return (b, M, m, v, q, i) => {
    if (S === b && w === v && !i) return;
    f();
    const x = a.getBoundingClientRect();
    q && (q = x.bottom > 0 && x.top < innerHeight);
    const c = t.requests[b - 1], r = [], p = [];
    if (u.forEach((y, k) => {
      const h = t.steps[k], $ = (c == null ? void 0 : c.states[k]) ?? "pending", A = $ === "kept" && h === M && !v ? "current" : $;
      A === "dropped" && (y.state === "kept" || y.state === "current") && y.image.naturalWidth && r.push(y), (A === "kept" || A === "current") && p.push(y), y.state = A, y.element.dataset.state = A, y.element.setAttribute("aria-label", `Action ${h} · ${$t[A]}`), y.element.title = $t[A];
    }), l.textContent = m === void 0 ? "—" : `${m.toLocaleString("en-US")} input tokens`, n.textContent = c ? `${c.images} / ${c.candidates} images sent · ${p.length} / ${u.length} sample cards included` : "Waiting for first request", o.hidden = !v || !p.length, v && p.length && !w) {
      const y = s.getBoundingClientRect();
      s.replaceChildren(...p.map(({ image: k }, h) => {
        const $ = document.createElement("img");
        $.className = "memory-flow-layer", $.src = k.src, $.alt = "";
        const A = h - (p.length - 1) / 2;
        if ($.style.setProperty("--pile-layer", String(p.length - h)), $.style.setProperty("--pile-rest", `translate(${A * 7}px, ${A * 3}px) rotate(${A * 2}deg)`), q && y.width) {
          const P = k.getBoundingClientRect();
          $.style.setProperty("--pile-start", `translate(${P.left - y.left}px, ${P.top - y.top}px) scale(${P.width / y.width})`), $.style.setProperty("--pile-delay", `${h * 35}ms`), $.classList.add("memory-flow-layer-in");
        }
        return $;
      }));
    } else v || s.replaceChildren();
    if (a.dataset.phase = o.hidden ? "timeline" : "stack", q && !v && b > S && r.length) {
      const y = performance.now();
      for (const { element: h, canvas: $, image: A } of r)
        h.classList.add("is-dissolving"), Fe($, A, 0), $.hidden = !1;
      const k = (h) => {
        const $ = (h - y) / 520;
        if ($ >= 1) {
          f();
          return;
        }
        for (const { canvas: A, image: P } of r) Fe(A, P, $);
        d = requestAnimationFrame(k);
      };
      d = requestAnimationFrame(k);
    }
    S = b, w = v;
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
function ga(e, t) {
  let a = Bt;
  return e.map((o, s) => a = {
    time: t[s],
    requests: s + 1,
    input: a.input + (o.input ?? 0),
    cached: a.cached + (o.cached ?? 0),
    latency: a.latency + (o.latency ?? 0)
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
    <div class="replay-log-legend"></div>
    <canvas height="232" role="img" aria-label="Cumulative request metrics up to the current video time"></canvas>
  </section>`;
function Ht(e, t, a = "input") {
  const o = e.querySelector("canvas"), s = o.getContext("2d"), n = [...e.querySelectorAll("[data-log-metric]")], l = e.querySelector(".replay-log-legend");
  l.innerHTML = t.map((m) => `<div style="--run-color:${m.color}"><span>${m.name}</span><strong></strong><small></small></div>`).join("");
  const u = [...l.querySelectorAll("div")].map((m) => ({
    element: m,
    value: m.querySelector("strong"),
    caption: m.querySelector("small")
  }));
  let S = a, w = t.map(() => 0), d = t.map(() => !0);
  const f = Math.max(...t.map((m) => m.duration));
  function b() {
    const m = t.map((E, T) => ya(E.points, w[T]));
    if (u.forEach(({ element: E, value: T, caption: R }, j) => {
      E.hidden = !d[j];
      const V = m[j];
      E.dataset.requests = String(V.requests), E.dataset.time = w[j].toFixed(2), T.textContent = S === "latency" ? `${V.latency.toFixed(2)} s` : `${fa.format(V[S])} tokens`, R.textContent = `${V.requests} requests · ${wt(w[j], !0)}`;
    }), !s || o.clientWidth === 0) return;
    const v = o.clientWidth, q = o.clientHeight, i = window.devicePixelRatio || 1, x = [Math.round(v * i), Math.round(q * i)];
    (o.width !== x[0] || o.height !== x[1]) && (o.width = x[0], o.height = x[1]), s.setTransform(i, 0, 0, i, 0, 0), s.clearRect(0, 0, v, q);
    const c = getComputedStyle(e), r = c.getPropertyValue("--muted").trim() || "#a5a6ba", p = c.getPropertyValue("--line-strong").trim() || "#4a4d62", y = 16, k = q - 45, h = 52, $ = v - 15, A = Math.max(1, ...t.map((E) => {
      var T;
      return ((T = E.points.at(-1)) == null ? void 0 : T[S]) ?? 0;
    })), P = (E) => h + ($ - h) * E / f, L = (E) => k - (k - y) * E / A;
    s.font = "11px ui-monospace, monospace", s.textBaseline = "middle", s.fillStyle = r, s.strokeStyle = p, s.lineWidth = 1, s.textAlign = "right";
    for (let E = 0; E <= 4; E++) {
      const T = A * E / 4, R = L(T);
      s.beginPath(), s.moveTo(h, R), s.lineTo($, R), s.stroke(), s.fillText(ha.format(T), h - 8, R);
    }
    s.textAlign = "center";
    const B = v < 420 ? 2 : 4;
    for (let E = 0; E <= B; E++) {
      const T = f * E / B;
      s.fillText(wt(T), P(T), k + 14);
    }
    s.fillText("Video time", (h + $) / 2, k + 32);
    function H(E) {
      s.beginPath(), s.moveTo(P(E), y), s.lineTo(P(E), k), s.stroke();
    }
    t.forEach((E, T) => {
      if (!d[T]) return;
      const R = Math.max(0, Math.min(w[T], E.duration));
      s.strokeStyle = E.color, s.fillStyle = E.color, s.globalAlpha = 0.33, s.lineWidth = 1, s.setLineDash([3, 4]);
      for (const j of E.cuts ?? []) j <= R && H(j);
      s.setLineDash([]), s.globalAlpha = 0.65, H(R), s.globalAlpha = 1, O(E, R), s.beginPath(), s.arc(P(R), L(m[T][S]), 4, 0, 2 * Math.PI), s.fill();
    });
    function O(E, T) {
      var j, V;
      let R = 0;
      s.lineWidth = 2, s.beginPath(), s.moveTo(h, L(((j = E.points[0]) == null ? void 0 : j.time) === 0 ? E.points[0][S] : 0)), ((V = E.points[0]) == null ? void 0 : V.time) === 0 && (R = E.points[0][S]);
      for (const z of E.points) {
        if (z.time > T + 1e-3) break;
        s.lineTo(P(Math.min(z.time, T)), L(R)), R = z[S], s.lineTo(P(Math.min(z.time, T)), L(R));
      }
      s.lineTo(P(T), L(R)), s.stroke();
    }
  }
  function M(m) {
    S = m, n.forEach((v) => v.setAttribute("aria-pressed", String(v.dataset.logMetric === S))), b();
  }
  return n.forEach((m) => m.addEventListener("click", () => M(m.dataset.logMetric))), typeof ResizeObserver < "u" && new ResizeObserver(b).observe(o), M(S), (m, v = d) => {
    w = m, d = v, b();
  };
}
function ya(e, t) {
  for (let a = e.length - 1; a >= 0; a--)
    if (e[a].time <= t + 1e-3) return e[a];
  return Bt;
}
const le = ["Full History", "NC"], rt = new Intl.NumberFormat("en-US"), kt = (e) => `${e.toFixed(2)} s`, Ue = (e) => e === null ? "Not reported" : rt.format(e), Ge = (e, t) => e.requests.reduce((a, o) => a + (o[t] ?? 0), 0), it = {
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
  const { title: a, eyebrow: o, chapters: s } = it[t], n = t.startsWith("robocasa") ? "latency" : "input", l = `./assets/replays/${t}/`, [u, S, w] = await Promise.all([fetch(`${l}episode.json`), fetch(`${l}frame-map.json`), fetch(`${l}memory.json`)]);
  if (!u.ok || !S.ok || !w.ok) throw new Error("Could not load the local replay data.");
  const d = await u.json(), f = await S.json(), b = await w.json(), M = d.runs.map((g) => f[g.mode]), m = M.map(({ fps: g, endFrames: C }) => C[C.length - 1] / g), v = Math.max(...m), q = d.runs.reduce((g, C) => g + C.requests.length, 0), i = d.runs.map((g) => g.requests.filter((C) => C.input !== null).length), x = d.runs.some((g, C) => i[C] < g.requests.length), c = M.some((g) => g.alignment === "estimated");
  e.innerHTML = `
    <div class="panel replay-panel">
      <header class="experiment-case-heading"><p class="eyebrow">${o}</p>
      <h3 id="${t}-title">${a}</h3><p data-instruction></p>${d.model ? `<p class="replay-note">Model · ${d.model}</p>` : ""}</header>
      <div class="experiment-layout">
      <div class="experiment-media">
      <div class="pixel-vessels replay-sim-pair">${d.runs.map((g, C) => `<figure class="pixel-vessel pixel-vessel-${C}">
        <figcaption><span class="pixel-key" aria-hidden="true"></span><strong>${le[C]}</strong></figcaption>
        <video muted playsinline preload="metadata" aria-label="${le[C]} simulation recording" poster="${l}${C === 0 ? "cover" : "nc-cover"}.webp" src="${l}${g.mode}.mp4"></video>
        <p class="pixel-state" data-video-state></p>
      </figure>`).join("")}</div>
      <div class="replay-scrub"><button class="button" id="${t}-stats-play" type="button" disabled>Play both runs</button><label for="${t}-time">Video time <output id="${t}-clock">0:00.0 / ${Ee(v)}</output></label><input id="${t}-time" type="range" min="0" max="${v}" step="0.05" value="0" disabled></div>
      <p class="replay-note" data-sync-error role="status" hidden></p>
      ${Ft}
      </div>
      <div class="experiment-log">
      ${Ot}
      <p class="replay-note">${c ? "Estimated video alignment. Unreported internal action frames are fitted to each recording’s length. " : ""}Requests are grouped at the end of their logged action. Setup requests appear at 0:00. Token counts and summed model request latency come from the request logs. The recordings omit model waiting time.</p>
      ${x ? `<p class="replay-note">Token usage reported: ${d.runs.map((g, C) => `${le[C]} ${i[C]}/${g.requests.length}`).join(" · ")}. Latency includes all requests.</p>` : ""}
      </div>
      </div>
      <div class="replay-options">
      <details class="replay-more"><summary>Explore memory over time and replay checkpoints</summary>
      <section class="memory-flow replay-memory" aria-labelledby="${t}-memory-title">
        <header class="memory-flow-header"><h3 id="${t}-memory-title">Memory over time</h3><span class="replay-tag">Synced to the video above</span></header>
        <p class="replay-note">Up to 12 sampled image groups per run, labeled by the action where they first appear in the request log. A card stays visible when the current request includes an image from that group. Omitted cards dissolve, and the final request’s retained groups form a stack. Thumbnails use corresponding video stills.</p>
        <ul class="replay-memory-key"><li>◇ Not yet observed</li><li>▣ Included</li><li>▧ Not included</li></ul>
        <div class="memory-flow-methods">${d.runs.map((g, C) => ua(b[g.mode], le[C], `${t}-${C}`, (I) => `${l}${g.mode}-obs-${I}.jpg`)).join("")}</div>
        <p class="replay-note">The token badge shows the current request. The chart above shows cumulative usage.</p>
      </section>
      <div class="replay-head replay-history"><div><p class="eyebrow">Task History</p><h3>Jump to a recorded moment</h3></div><span class="replay-tag">Full History thumbnails · shared video clock</span></div>
      <div class="replay-frames">${s.map((g, C) => `<button type="button" data-chapter="${g}" aria-pressed="${C === 0}" disabled><img width="256" height="256" src="${l}frame-${g}.jpg" alt="" loading="lazy"><span>${g === 0 ? "Initial scene" : C === s.length - 1 ? "Final scene" : `Checkpoint ${String(C).padStart(2, "0")}`} <b>${ba(g)}</b></span></button>`).join("")}</div>
      </details>
      <details><summary id="${t}-request-log">View request data (${q} rows)</summary><div class="cost-scroll" role="region" aria-label="Request data" tabindex="0">
      <table class="cost-table"><thead><tr>${["Run", "Request", "Latest action", c ? "Estimated video time" : "Video time", "Input tokens", "Cached input", "Output tokens", "Latency"].map((g) => `<th scope="col">${g}</th>`).join("")}</tr></thead><tbody>${d.runs.map((g, C) => g.requests.map((I, N) => `<tr><th scope="row">${le[C]}</th><td>${N + 1}</td><td>${I.step ?? "—"}</td><td>${I.step === null ? "Setup" : `${(M[C].endFrames[I.step] / M[C].fps).toFixed(2)} s`}</td><td>${Ue(I.input)}</td><td>${Ue(I.cached)}</td><td>${Ue(I.output)}</td><td>${kt(I.latency)}</td></tr>`).join("")).join("")}</tbody></table></div></details>
      <details><summary>Episode totals</summary>
      <div class="cost-scroll" role="region" aria-label="Episode totals" tabindex="0"><table class="cost-table"><thead><tr><th scope="col">Metric</th>${le.map((g) => `<th scope="col">${g}</th>`).join("")}</tr></thead><tbody>${[
    ["Task outcome", ...d.runs.map((g) => g.success ? "Success" : "Failure")],
    ["Robot actions", ...d.runs.map((g) => g.steps)],
    ["Model requests", ...d.runs.map((g) => g.requests.length)],
    ["Total input tokens (incl. cached)", ...d.runs.map((g) => rt.format(Ge(g, "input")))],
    ["Total cached input tokens", ...d.runs.map((g) => rt.format(Ge(g, "cached")))],
    ["Summed model request latency", ...d.runs.map((g) => kt(Ge(g, "latency")))],
    ...d.runs.every((g) => g.elapsed !== void 0) ? [["Total run elapsed", ...d.runs.map((g) => `${g.elapsed.toFixed(1)} s`)]] : [],
    ["Task wall-clock duration", ...d.runs.map((g) => `${g.duration.toFixed(2)} s`)]
  ].map(([g, C, I]) => `<tr><th scope="row">${g}</th><td>${C}</td><td>${I}</td></tr>`).join("")}</tbody></table></div>
      <p class="replay-note">Both runs start with the same task and seed. Totals reflect each run’s request count and usage per request.</p>
      </details>
      </div>
    </div>`, e.querySelector("[data-instruction]").textContent = d.task;
  const r = [...e.querySelectorAll("video")], p = r[m.indexOf(v)], y = [...e.querySelectorAll("[data-chapter]")], k = e.querySelector(`#${t}-time`), h = e.querySelector(`#${t}-clock`), $ = e.querySelector(`#${t}-stats-play`), A = e.querySelector("[data-sync-error]"), P = [...e.querySelectorAll("[data-video-state]")], L = [...e.querySelectorAll(".replay-memory .memory-flow-method")].map((g, C) => pa(g, b[d.runs[C].mode])), B = window.matchMedia("(prefers-reduced-motion: reduce)"), H = document.querySelector("#motion-toggle"), O = M.map((g) => g.endFrames.map((C) => C / g.fps)), E = d.runs.map((g, C) => g.requests.map((I) => I.step === null ? 0 : O[C][I.step])), T = Ht(e.querySelector(".replay-log-chart"), d.runs.map((g, C) => ({
    name: le[C],
    color: C === 0 ? "#90c4e6" : "#b395ff",
    duration: m[C],
    points: ga(g.requests, E[C])
  })), n);
  let R = 0, j = !1, V = 0;
  function z(g = !1, C = !1) {
    k.value = String(R), h.value = `${Ee(R)} / ${Ee(v)}`, $.textContent = j ? "Pause both runs" : R >= v ? "Replay both runs" : "Play both runs";
    const I = s.filter((N) => N <= R + 1e-3).length - 1;
    y.forEach((N, K) => N.setAttribute("aria-pressed", String(K === I))), T(m.map((N) => Math.min(R, N))), d.runs.forEach((N, K) => {
      const ne = E[K].filter((te) => te <= R + 1e-3).length, J = O[K].filter((te) => te <= R + 1e-3).length - 1, Z = R >= m[K], _ = N.requests[ne - 1];
      L[K](ne, (_ == null ? void 0 : _.step) ?? null, (_ == null ? void 0 : _.input) ?? void 0, Z, g && !B.matches && (H == null ? void 0 : H.getAttribute("aria-pressed")) !== "true", C || !g), P[K].textContent = Z ? `Final frame · ${Ee(m[K])}` : `${J} / ${N.steps} actions completed`;
    });
  }
  function G() {
    V++, j = !1, r.forEach((g) => g.pause());
  }
  function D(g) {
    G(), R = Math.max(0, Math.min(g, v)), r.forEach((C, I) => {
      C.currentTime = Math.min(R, m[I]);
    }), z(!1, !0);
  }
  function oe(g) {
    A.hidden = !1, A.textContent = g;
  }
  function $e(g) {
    $.disabled = k.disabled = !g, y.forEach((C) => {
      C.disabled = !g;
    });
  }
  $.addEventListener("click", async () => {
    if (j) {
      R = p.currentTime, D(R);
      return;
    }
    R >= v ? D(0) : D(R), A.hidden = !0;
    const g = V;
    j = !0, z();
    try {
      await Promise.all(r.map((C, I) => R < m[I] ? C.play() : Promise.resolve()));
    } catch {
      g === V && (G(), z(), oe("Playback could not start. Try playing again."));
    }
  }), p.addEventListener("timeupdate", () => {
    j && (R = p.currentTime, r.forEach((g, C) => {
      g !== p && (R >= m[C] ? (g.paused || g.pause(), g.currentTime !== m[C] && (g.currentTime = m[C])) : !g.seeking && Math.abs(g.currentTime - R) > 0.15 && (g.currentTime = R));
    }), z(!0));
  }), p.addEventListener("ended", () => {
    j && (G(), R = v, z(!0, !0));
  });
  function we() {
    if (!r.some((g) => g.readyState < 1)) {
      if (r.some((g, C) => Math.abs(g.duration - m[C]) >= 0.05)) {
        oe("The recording lengths do not match the local action frame map.");
        return;
      }
      A.hidden = !0, $e(!0), R > 0 && D(R);
    }
  }
  return r.forEach((g) => g.addEventListener("loadedmetadata", we)), jt(e, r, () => {
    G(), $e(!1), A.hidden = !0, z();
  }), k.addEventListener("input", () => D(k.valueAsNumber)), y.forEach((g) => g.addEventListener("click", () => D(Number(g.dataset.chapter)))), B.addEventListener("change", () => z()), H == null || H.addEventListener("click", () => {
    H.getAttribute("aria-pressed") === "true" && j && D(p.currentTime);
  }), document.addEventListener("visibilitychange", () => {
    document.hidden && j && D(p.currentTime);
  }), z(), we(), {
    stop: () => {
      j && D(p.currentTime);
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
}, Nt = [
  { name: "NC", file: "nc", color: "#b395ff" },
  { name: "Full History", file: "full", color: "#90c4e6" }
], lt = [
  { name: "Grasp", image: "grasp.jpg", times: [0, 0] },
  { name: "Handoff", image: "nc.jpg", times: [14, 17] },
  { name: "Place in tray", image: "place.jpg", times: [32, 35] }
];
function $a(e) {
  const t = je[e], a = `./assets/replays/${e}/`, o = Nt.slice(0, t.durations.length), s = e === "real-robot";
  return `
  <div class="panel robot-replay-panel">
    <header class="experiment-case-heading">
      <p class="eyebrow">Real-robot replay · Task 7 · ${t.stage}</p>
      <h3 id="${e}-title">${t.title}</h3>
      <p>${t.description}</p>
    </header>
    <div class="experiment-layout">
    <div class="real-replay" data-run="0">
      ${o.length > 1 ? `<div class="real-replay-tools">
        <button class="button" type="button" data-compare aria-expanded="false" aria-controls="${e}-full">Compare with Full History</button>
        <button class="button" type="button" data-play-both hidden>${s ? "Play both from cue" : "Play both from start"}</button>
        <div class="controls real-replay-runs" role="group" aria-label="Recording" hidden>
          ${o.map((n, l) => `<button type="button" data-run-choice="${l}" aria-pressed="${l === 0}">${n.name}</button>`).join("")}
        </div>
      </div>` : ""}
      <div class="real-replay-videos">
        ${o.map((n, l) => `<figure data-run-panel="${l}" ${l ? `id="${e}-full" hidden` : ""}>
          <figcaption><strong>${n.name}</strong><span>${s ? "Original chapter" : "Continuous chapter"} · ${t.durations[l]}</span></figcaption>
          <video controls muted playsinline preload="${l ? "none" : "metadata"}" poster="${a}${n.file === "nc" ? "cover" : "full-cover"}.webp" aria-label="${n.name} · ${t.label}${s ? " excerpt" : " continuous recording"}" src="${a}${n.file}.mp4"></video>
        </figure>`).join("")}
      </div>
      ${Ft}
      ${s ? `<div class="replay-frames real-replay-cues" role="group" aria-label="Jump to an action">
        ${lt.map((n, l) => `<button type="button" aria-pressed="${l === 0}"><img src="${a}${n.image}" width="320" height="180" loading="lazy" alt=""><span>${n.name}</span></button>`).join("")}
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
  var k;
  e.innerHTML = $a(t);
  const a = `./assets/replays/${t}/`, o = Nt.slice(0, je[t].durations.length), s = e.querySelector(".real-replay"), n = [...s.querySelectorAll("video")], l = s.querySelector("[data-compare]"), u = s.querySelector("[data-play-both]"), S = s.querySelector('[data-run-panel="1"]'), w = s.querySelector(".real-replay-runs"), d = [...s.querySelectorAll("[data-run-choice]")], f = [...s.querySelectorAll(".real-replay-cues button")], b = matchMedia("(max-width: 680px)");
  let M = !1, m = 0, v = 0, q;
  function i() {
    q == null || q(n.map((h) => h.currentTime), n.map((h, $) => M && !b.matches || $ === m));
  }
  function x(h) {
    v = h, f.forEach(($, A) => $.setAttribute("aria-pressed", String(A === h)));
  }
  function c(h) {
    const $ = n[h];
    $.preload = "metadata", $.currentTime = t === "real-robot" ? lt[v].times[h] : 0, i();
  }
  function r() {
    n.forEach((h) => h.pause());
  }
  l == null || l.addEventListener("click", () => {
    r(), M = !M, m = 0, s.dataset.run = "0", s.toggleAttribute("data-comparing", M), l.setAttribute("aria-expanded", String(M)), l.textContent = M ? "Close comparison" : "Compare with Full History", S.hidden = !M, u.hidden = !M, w.hidden = !M, d.forEach((h, $) => h.setAttribute("aria-pressed", String($ === 0))), c(0), M && !b.matches && c(1);
  }), d.forEach((h, $) => h.addEventListener("click", () => {
    $ !== m && (r(), m = $, s.dataset.run = String($), d.forEach((A, P) => A.setAttribute("aria-pressed", String(P === $))), c($));
  })), f.forEach((h, $) => h.addEventListener("click", () => {
    r(), x($), M && !b.matches ? (c(0), c(1)) : c(m);
  }));
  function p() {
    u && (u.textContent = n.some((h) => !h.paused && !h.ended) ? "Pause both" : t === "real-robot" ? "Play both from cue" : "Play both from start");
  }
  u == null || u.addEventListener("click", () => {
    if (n.some((h) => !h.paused && !h.ended)) {
      r();
      return;
    }
    n.forEach((h, $) => {
      c($), h.play().catch(p);
    });
  }), n.forEach((h, $) => {
    for (const A of ["play", "pause", "ended"]) h.addEventListener(A, p);
    for (const A of ["loadedmetadata", "seeking", "seeked", "ended"]) h.addEventListener(A, i);
    h.addEventListener("timeupdate", () => {
      if (i(), t !== "real-robot" || $ !== (b.matches ? m : 0) || h.seeking) return;
      const A = lt.reduce((P, L, B) => L.times[$] <= h.currentTime ? B : P, 0);
      A !== v && x(A);
    });
  }), jt(e, n, r), (k = b.addEventListener) == null || k.call(b, "change", () => {
    r(), i();
  });
  const y = e.querySelector("[data-robot-log]");
  return fetch(`${a}request-log.json`).then(async (h) => {
    if (!h.ok) throw new Error("Could not load robot request log");
    const $ = await h.json();
    y.innerHTML = Ot, q = Ht(y.querySelector(".replay-log-chart"), o.map((L) => ({
      name: L.name,
      color: L.color,
      ...$.runs[L.file]
    })));
    const A = o.filter((L) => $.runs[L.file].missingUsageRequests), P = e.querySelector("[data-usage-note]");
    P.hidden = A.length === 0, P.textContent = A.map((L) => `${L.name} has ${$.runs[L.file].missingUsageRequests} earlier requests with unreported token usage.`).join(" ") + " Token totals sum reported usage. Latency includes every request.", i();
  }).catch(() => {
    y.innerHTML = '<p role="status">The request log could not load. Refresh the page to retry.</p>';
  }), document.addEventListener("visibilitychange", () => {
    document.hidden && r();
  }), r;
}
const se = [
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
function _e(e) {
  var t;
  return ((t = se.map(({ id: a }, o) => ({ id: a, index: o })).sort((a, o) => o.id.length - a.id.length).find(({ id: a }) => e === a || e.startsWith(`${a}-`))) == null ? void 0 : t.index) ?? -1;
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
          <output data-playlist-position aria-live="polite">1 / ${se.length}</output>
          <div class="experiment-scroll-controls" role="group" aria-label="Scroll recordings">
            <button type="button" data-playlist-scroll="-1" aria-label="Scroll to earlier recordings" aria-controls="experiment-tabs"><span aria-hidden="true">↑</span></button>
            <button type="button" data-playlist-scroll="1" aria-label="Scroll to later recordings" aria-controls="experiment-tabs"><span aria-hidden="true">↓</span></button>
          </div>
        </div>
        <div class="experiment-tabs" id="experiment-tabs" role="tablist" aria-label="Experiment recordings">
          ${se.map(({ id: e, kind: t, label: a, coverSize: [o, s] }, n) => `
            <button class="experiment-tab" id="${e}-tab" type="button" role="tab" aria-controls="${e}" aria-selected="${n === 0}" tabindex="${n === 0 ? 0 : -1}">
              <img src="./assets/replays/${e}/cover.webp" alt="" width="${o}" height="${s}" loading="lazy" decoding="async">
              <span class="experiment-tab-copy"><small>${t}</small><strong>${a}</strong></span>
              <span class="experiment-tab-icon" aria-hidden="true"></span>
            </button>`).join("")}
        </div>
      </aside>
      <div class="experiment-stage">
        ${se.map(({ id: e, label: t, kind: a }, o) => `<div class="experiment-panel${a === "Simulation" ? " recorded-replay" : ""}" id="${e}" role="tabpanel" aria-labelledby="${e}-tab"${o ? " hidden" : ""} tabindex="0">
          <p data-replay-loading role="status">Loading ${t} recording…</p>
        </div>`).join("")}
      </div>
    </div>
  </section>`;
function Sa(e, t) {
  const a = e.querySelector(".experiment-tabs"), o = se.map(({ id: c }) => e.querySelector(`#${c}-tab`)), s = se.map(({ id: c }) => e.querySelector(`#${c}`)), n = s.map(() => {
  }), l = s.map(() => !1), u = e.querySelector("[data-playlist-position]"), S = [...e.querySelectorAll("[data-playlist-scroll]")], w = matchMedia("(min-width: 820px)"), d = matchMedia("(prefers-reduced-motion: reduce)");
  let f = 0;
  function b() {
    const c = w.matches ? a.scrollTop : a.scrollLeft, r = w.matches ? a.scrollHeight - a.clientHeight : a.scrollWidth - a.clientWidth;
    S[0].disabled = c <= 1, S[1].disabled = c >= r - 1;
  }
  function M() {
    const c = a.getBoundingClientRect(), r = o[f].getBoundingClientRect(), p = w.matches ? r.top - c.top : r.left - c.left, y = w.matches ? r.bottom - c.bottom : r.right - c.right;
    if (p >= 2 && y <= -2) return;
    if (w.matches) {
      const h = parseFloat(getComputedStyle(a).rowGap) || 0, $ = r.height + h, A = Math.max(1, Math.floor((a.clientHeight - 6 + h) / $)), P = p < 3 ? f : f - A + 1;
      a.scrollTo({ top: Math.max(0, P * $), behavior: "instant" });
      return;
    }
    const k = p < 3 ? p - 3 : y + 3;
    a.scrollBy({
      left: k,
      behavior: "instant"
    });
  }
  function m() {
    const c = parseFloat(getComputedStyle(a).rowGap) || 0;
    a.style.setProperty("--playlist-height", `${o[0].getBoundingClientRect().height * 4 + c * 3 + 6}px`), a.setAttribute("aria-orientation", w.matches ? "vertical" : "horizontal"), b(), M();
  }
  w.addEventListener("change", m), new ResizeObserver(m).observe(o[0]), a.addEventListener("scroll", b, { passive: !0 }), S.forEach((c) => c.addEventListener("click", () => {
    const r = Number(c.dataset.playlistScroll), p = parseFloat(getComputedStyle(a).rowGap) || 0, y = o[0].getBoundingClientRect().height + p, k = Math.max(1, Math.floor((a.clientHeight - 6 + p) / y));
    a.scrollBy({
      top: w.matches ? r * y * k : 0,
      left: w.matches ? 0 : r * a.clientWidth,
      behavior: d.matches ? "instant" : "smooth"
    });
  }));
  function v(c) {
    if (l[c]) return;
    l[c] = !0;
    const r = se[c], p = s[c];
    if (r.kind === "Real robot") {
      n[c] = wa(p, r.id);
      return;
    }
    va(p, r.id).then(({ stop: y }) => {
      n[c] = y, f !== c && y(), _e(location.hash.slice(1)) === c && t();
    }).catch(() => {
      l[c] = !1, p.innerHTML = `<p role="status">The ${r.label} recording could not load.</p><button class="button" type="button">Retry loading</button>`, p.querySelector("button").addEventListener("click", () => v(c));
    });
  }
  function q(c) {
    var r;
    c !== f && ((r = n[f]) == null || r.call(n)), f = c, s.forEach((p, y) => {
      p.hidden = y !== c;
    }), o.forEach((p, y) => {
      p.setAttribute("aria-selected", String(y === c)), p.tabIndex = y === c ? 0 : -1;
    }), u.value = `${c + 1} / ${se.length}`, v(c), requestAnimationFrame(M);
  }
  o.forEach((c, r) => {
    function p(y) {
      q(y), history.replaceState(null, "", `#${se[y].id}`);
    }
    c.addEventListener("click", () => p(r)), c.addEventListener("keydown", (y) => {
      const k = y.key, h = w.matches ? "ArrowDown" : "ArrowRight", $ = w.matches ? "ArrowUp" : "ArrowLeft";
      if (![h, $, "Home", "End"].includes(k)) return;
      y.preventDefault();
      const A = k === "Home" ? 0 : k === "End" ? o.length - 1 : (r + (k === h ? 1 : -1) + o.length) % o.length;
      p(A), o[A].focus({ preventScroll: !0 });
    });
  });
  function i(c) {
    const r = _e(c);
    r >= 0 && q(r);
  }
  const x = _e(location.hash.slice(1));
  return q(Math.max(0, x)), m(), i;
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
function xa([e, t, a], o) {
  const s = o === 0 ? Number(t) - Number(e) : Number(e) - Number(t);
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
        ${Xe.map(() => '<colgroup span="2"></colgroup>').join("")}
        <thead>
          <tr><th scope="col" rowspan="2">Paradigm</th>${Xe.map((e) => `<th scope="colgroup" colspan="2">${e}</th>`).join("")}</tr>
          <tr>${Xe.map(() => '<th scope="col">Full History</th><th scope="col" class="simulation-skim">SKIM-Zero</th>').join("")}</tr>
        </thead>
        ${qa.map(({ benchmark: e, name: t, results: a }) => `<tbody>
          <tr class="simulation-suite"><th scope="rowgroup" colspan="7"><span class="simulation-suite-label"><strong>${e}</strong> · ${t}</span></th></tr>
          ${a.map(([o, ...s]) => `<tr><th scope="row">${o}</th>${s.map(xa).join("")}</tr>`).join("")}
        </tbody>`).join("")}
      </table>
    </div>
  </section>`, Le = 16, Te = 14, Ca = Le * Te;
function Aa(e) {
  const t = /* @__PURE__ */ new Map(), a = window.matchMedia("(prefers-reduced-motion: reduce)"), o = e.querySelector(".pixel-grid");
  let s = 0;
  return (n, l, u) => {
    var d;
    const S = Math.min(Ca, Math.floor(n / l));
    e.dataset.blocks = String(S), (!u || a.matches) && o.getAnimations({ subtree: !0 }).forEach((f) => f.cancel());
    for (let f = s - 1; f >= S; f--)
      (d = t.get(f)) == null || d.remove(), t.delete(f);
    const w = o.clientHeight;
    for (let f = s; f < S; f++) {
      const b = document.createElement("span"), M = Math.floor(f / Le), m = f % Le, v = (M % 2 ? Le - 1 - m : m) + 1;
      b.className = "pixel-grain", b.style.gridArea = `${Te - M} / ${v}`, o.append(b), t.set(f, b), u && !a.matches && b.animate([
        { translate: `0 ${-w * (Te - M) / Te}px`, opacity: 0 },
        { opacity: 1, offset: 0.25 },
        { translate: "0 0", opacity: 1 }
      ], { duration: 300 + f % 3 * 24, delay: Math.min(110, (f - s) * 12), easing: "cubic-bezier(.56,.16,.85,.55)", fill: "backwards" });
    }
    s = S;
  };
}
const ee = [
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
const Ie = ["Full History", "Sliding Window", "SKIM"], St = 7, he = ee.map((e, t) => ({
  title: e.name,
  detail: e.memory,
  focus: [[25, 16], [40, 70], [68, 48], [49, 77], [75, 61], [57, 44], [79, 75], [72, 61], [63, 58]][t]
}));
function Ve(e, t, a, o = 3) {
  return a > t ? "pending" : a === t ? "current" : e === 0 || e === 1 && a > t - o || e === 2 && ee[a].key ? "kept" : "dropped";
}
const Ra = { pending: "Upcoming", current: "Current", kept: "Retained", dropped: "Dropped" };
function Pa(e, t, a) {
  const s = [...e.querySelector("#memory-flow").querySelectorAll("[data-flow-method]")].map((f) => ({
    strategy: Number(f.dataset.flowMethod),
    board: f.querySelector(".memory-flow-board"),
    count: f.querySelector(".memory-flow-count"),
    stack: f.querySelector(".memory-flow-stack"),
    deck: f.querySelector(".memory-flow-deck"),
    states: [],
    records: [...f.querySelectorAll("[data-flow-record]")].map((b, M) => {
      const m = b.querySelector("img");
      return m.src = t[M].thumbnail, { element: b, image: m, canvas: b.querySelector("canvas") };
    })
  }));
  let n = -1, l = 3, u = !1, S = 0;
  function w(f) {
    if (!f.length) return;
    function b() {
      f.forEach(({ element: v, canvas: q }) => {
        q.hidden = !0, v.classList.remove("is-dissolving");
      });
    }
    const M = performance.now();
    f.forEach(({ element: v, image: q, canvas: i }) => {
      v.classList.add("is-dissolving"), Fe(i, q, 0), i.hidden = !1;
    });
    function m(v) {
      const q = (v - M) / 920;
      if (q >= 1 || a.paused) {
        b();
        return;
      }
      f.forEach(({ image: i, canvas: x }) => Fe(x, i, q)), S = requestAnimationFrame(m);
    }
    S = requestAnimationFrame(m);
  }
  function d(f, b, M) {
    f.stack.hidden = !1;
    const m = f.deck.getBoundingClientRect();
    f.deck.replaceChildren(...b.map((v, q) => {
      const i = document.createElement("img");
      i.className = "memory-flow-layer", i.src = t[v].thumbnail, i.alt = "", i.dataset.stackRecord = String(v);
      const x = q - (b.length - 1) / 2, c = q === 0 ? 0 : (q % 2 === 0 ? -1 : 1) * (2 + q * 0.45);
      if (i.style.setProperty("--pile-rest", `translate(${x * 8}px, ${x * 4}px) rotate(${c}deg)`), i.style.setProperty("--pile-layer", String(b.length - q)), M && m.width > 0) {
        const r = f.records[v].image.getBoundingClientRect();
        i.style.setProperty("--pile-start", `translate(${r.left - m.left}px, ${r.top - m.top}px) scale(${r.width / m.width})`), i.style.setProperty("--pile-delay", `${q * 65}ms`), i.classList.add("memory-flow-layer-in");
      }
      return i;
    }));
  }
  return (f, b, M) => {
    if (n === f && l === b && u === M) return;
    cancelAnimationFrame(S);
    const m = !M && f === n + 1 && b === l, v = M && !u;
    n = f, l = b, u = M;
    const q = [];
    s.forEach((i) => {
      const x = i.board.getBoundingClientRect(), c = !a.paused && x.bottom > 0 && x.top < innerHeight, r = i.records.map((y, k) => Ve(i.strategy, n, k, l)), p = r.flatMap((y, k) => y === "kept" || y === "current" ? [k] : []);
      c && m && q.push(...i.records.filter(({ image: y }, k) => r[k] === "dropped" && (i.states[k] === "kept" || i.states[k] === "current") && y.complete && y.naturalWidth > 0)), i.records.forEach(({ element: y, canvas: k }, h) => {
        const $ = r[h];
        y.dataset.state = $, y.setAttribute("aria-label", `${he[h].title} · ${(h * 3.6).toFixed(1)} s · ${Ra[$]}`), y.classList.remove("is-dissolving"), k.hidden = !0;
      }), i.states = r, i.count.textContent = u ? `${p.length} / ${i.records.length} in final stack` : `${p.length} / ${n + 1} in context`, u ? d(i, p, c && v) : (i.stack.hidden = !0, i.deck.replaceChildren()), i.board.dataset.phase = u ? "stack" : "timeline";
    }), w(q);
  };
}
const zt = ["#ad73ff", "#ff55c8", "#43eaff"], La = [0, 3, 5, 7, 9, 12, 14, 16, 19], Ta = [0, 3, 19], Ia = "./assets/replays/libero/selection-frames.jpg", qt = Array.from({ length: 40 }, (e, t) => ({
  column: t % 8,
  row: Math.floor(t / 8)
})), Wt = (e) => Math.max(0, Math.min(1, e)), Me = (e) => {
  const t = Wt(e);
  return t * t * (3 - 2 * t);
}, ye = (e) => {
  const t = Math.sin(e * 127.1 + 311.7) * 43758.5453;
  return t - Math.floor(t);
}, be = (e, t, a) => e + (t - e) * a;
function Vt({ x: e, y: t, width: a, height: o }, s) {
  return Array.from({ length: s }, (n, l) => {
    const u = l / s * (a + o) * 2;
    return u < a ? { x: e + u, y: t } : u < a + o ? { x: e + a, y: t + u - a } : u < a * 2 + o ? { x: e + a * 2 + o - u, y: t + o } : { x: e, y: t + (a + o) * 2 - u };
  });
}
const ct = zt.map((e, t) => ({ x: 92 + t * 254, y: 480 - t * 146, width: 224, height: 140 })), Fa = ct.map((e) => Vt(e, 180)), xt = Array.from({ length: 20 }, (e, t) => {
  const a = La.indexOf(t), o = a % 3, s = { x: 76 + t % 4 * 216, y: 86 + Math.floor(t / 4) * 116, width: 144, height: 90 }, n = Vt(s, 60);
  return {
    index: t,
    frame: s,
    group: o,
    delay: ye(t + 8) * 0.12,
    pixels: n.map((l, u) => ({
      ...l,
      target: a < 0 ? l : Fa[o][Math.floor(a / 3) * n.length + u],
      driftX: (ye(t * n.length + u + 1) - 0.4) * 180,
      driftY: 36 + ye(t * n.length + u + 2) * 180,
      delay: ye(t * n.length + u + 3) * 0.08
    }))
  };
});
function ja(e, t, a, o, s) {
  const { index: n, frame: l, group: u } = a, S = n % 5 * 160, w = Math.floor(n / 5) * 100, d = Me((o - 0.4 - a.delay * 0.4) / 0.4), f = u >= 0, b = Ta[u] === n;
  if (s === 1 || d === 1 && !b) return;
  const M = f ? d : s;
  if (M === 0 || d === 1 && b) {
    const { x: q, y: i, width: x, height: c } = M === 0 ? l : ct[u];
    e.globalAlpha = 1, e.drawImage(t, S, w, 160, 100, q, i, x, c);
    return;
  }
  const m = ct[u] ?? l, v = Math.sin(d * Math.PI);
  e.globalAlpha = f ? b ? 1 : 1 - d : 1 - s, qt.forEach(({ column: q, row: i }, x) => {
    const c = n * qt.length + x, r = l.x + q * l.width / 8, p = l.y + i * l.height / 5, y = m.x + (b ? q * m.width / 8 : m.width / 2), k = m.y + (b ? i * m.height / 5 : m.height / 2), h = f ? v : s, $ = (ye(c + 1) - 0.5) * 160 * h, A = (40 + ye(c + 2) * 140) * h, P = 1 - (f && b ? v * 0.5 : M * 0.85), L = be(l.width, m.width, d) / 8 * P, B = be(l.height, m.height, d) / 5 * P;
    e.drawImage(
      t,
      S + q * 20,
      w + i * 20,
      20,
      20,
      Math.round(be(r, y, d) + $),
      Math.round(be(p, k, d) - A),
      L,
      B
    );
  });
}
function Ba(e, t) {
  const a = e.querySelector(".method-scroll"), o = a.querySelector(".method-sticky"), s = a.querySelector(".record-selection canvas"), n = s.getContext("2d");
  if (!n) return;
  const l = new Image();
  let u = -1;
  const S = (w) => {
    n.clearRect(0, 0, s.width, s.height);
    const d = Me((w - 0.08) / 0.2);
    if (l.naturalWidth)
      for (const f of xt) {
        const b = f.group < 0 ? Me((w - 0.14 - f.delay) / 0.24) : 0;
        ja(n, l, f, w, b);
      }
    for (const f of xt) {
      const b = f.group >= 0, M = b ? 0 : Me((w - 0.14 - f.delay) / 0.24);
      if (M !== 1) {
        n.fillStyle = b ? zt[f.group] : "#7a739f";
        for (const m of f.pixels) {
          const v = Me((w - 0.4 - m.delay) / 0.42), q = Math.sin(v * Math.PI), i = be(m.x, m.target.x, v) + m.driftX * (b ? q * 0.6 : M), x = be(m.y, m.target.y, v) - m.driftY * (b ? q : M), c = b ? 0.6 + d * 0.4 : (1 - M) * 0.65, r = b ? 2.8 + v * 0.6 : 3.4 * (1 - M * 0.7);
          n.globalAlpha = c * 0.12, n.fillRect(Math.round(i) - 2, Math.round(x) - 2, r + 4, r + 4), n.globalAlpha = c, n.fillRect(Math.round(i), Math.round(x), r, r);
        }
      }
    }
    n.globalAlpha = 1, s.dataset.progress = w.toFixed(3);
  };
  l.addEventListener("load", () => {
    u >= 0 && S(u);
  }, { once: !0 }), l.src = Ia, t.watch(a, () => {
    if (t.paused && !t.reduced && u >= 0) return;
    const w = Number.parseFloat(getComputedStyle(o).top) || 0, d = Math.max(1, a.offsetHeight - o.offsetHeight), f = t.reduced ? 1 : Wt((w - a.getBoundingClientRect().top) / d);
    f !== u && S(f), u = f;
  });
}
const De = (e, t = 0, a = 1) => Math.max(t, Math.min(a, e)), Oa = (e) => {
  const t = De(e);
  return t * t * (3 - 2 * t);
};
function Ha(e) {
  var M;
  const t = matchMedia("(prefers-reduced-motion: reduce)"), a = e.querySelector("#motion-toggle"), o = /* @__PURE__ */ new Map();
  let s = !1, n = 0, l = 0, u = 0;
  function S(m) {
    n = 0;
    const v = l ? Math.min(0.08, (m - l) / 1e3) : 0;
    if (l && m - l < 32 && !w()) {
      n = requestAnimationFrame(S);
      return;
    }
    l = m, w() || (u += v), o.forEach((q) => {
      q.visible && q.draw(u, w() ? 0 : v);
    }), !w() && [...o.values()].some((q) => q.visible) && (n = requestAnimationFrame(S));
  }
  function w() {
    return s || t.matches || document.hidden || !b;
  }
  function d() {
    n || (l = 0, n = requestAnimationFrame(S));
  }
  function f() {
    e.dataset.motion = w() ? "paused" : "running", a.textContent = s ? "Resume motion" : t.matches || !b ? "Motion reduced" : "Pause motion", a.setAttribute("aria-pressed", String(s || t.matches || !b)), a.disabled = t.matches || !b, d();
  }
  const b = typeof IntersectionObserver > "u" ? null : new IntersectionObserver((m) => {
    m.forEach((v) => {
      const q = o.get(v.target);
      q && (q.visible = v.isIntersecting);
    }), d();
  }, { rootMargin: "60px 0px" });
  return a.addEventListener("click", () => {
    s = !s, f();
  }), (M = t.addEventListener) == null || M.call(t, "change", f), document.addEventListener("visibilitychange", f), f(), {
    get reduced() {
      return t.matches || !b;
    },
    get paused() {
      return w();
    },
    refresh: d,
    watch(m, v) {
      o.set(m, { draw: v, visible: !b }), b == null || b.observe(m), v(u, 0);
    }
  };
}
function Na(e, t) {
  const a = (o) => {
    const s = Math.sin(o * 127.1 + 311.7) * 43758.5453;
    return s - Math.floor(s);
  };
  ["context", "results"].forEach((o) => {
    const s = e.querySelector(`#${o} .section-head`), n = document.createElement("canvas");
    n.width = 360, n.height = 240, n.className = "particle-glyph", n.setAttribute("aria-hidden", "true"), s.append(n), s.classList.add("has-glyph");
    const l = document.createElement("canvas");
    l.width = 60, l.height = 40;
    const u = l.getContext("2d");
    u.strokeStyle = "#fff", u.fillStyle = "#fff", u.lineWidth = 2, [10, 23, 36, 49].forEach((M, m) => u.fillRect(M, 32 - (m + 1) * 6, 6, (m + 1) * 6)), u.fillRect(7, 34, 50, 1);
    const S = u.getImageData(0, 0, 60, 40).data, w = [];
    for (let M = 0; M < 40; M++) for (let m = 0; m < 60; m++) {
      if (S[(M * 60 + m) * 4 + 3] < 100) continue;
      const v = M * 60 + m, q = Math.sqrt(-2 * Math.log(Math.max(1e-4, a(v + 1)))) * 90, i = a(v + 2) * Math.PI * 2;
      w.push({ x: m * 6, y: M * 6, x0: 180 + Math.cos(i) * q, y0: 120 + Math.sin(i) * q, delay: a(v + 3) * 0.24 });
    }
    const d = n.getContext("2d"), f = getComputedStyle(s).getPropertyValue("--ink").trim() || "#eef0ff";
    let b = 0;
    t.watch(s, (M, m) => {
      const v = n.getBoundingClientRect().top, q = t.reduced ? 1 : De((innerHeight * 0.95 - v) / Math.max(1, innerHeight * 0.6));
      b += (q - b) * (m ? 1 - Math.exp(-m / 0.14) : 1), d.clearRect(0, 0, 360, 240), d.fillStyle = f;
      for (let i = 0; i < 180; i++) {
        const x = a(i + Math.floor(M * 2) * 53);
        x < 0.65 || (d.globalAlpha = (0.08 + x * 0.1) * (1 - b * 0.6), d.fillRect(Math.floor(a(i) * 60) * 6, Math.floor(a(i + 9) * 40) * 6, 3, 3));
      }
      w.forEach((i, x) => {
        const c = Oa((b - i.delay) / (1 - i.delay)), r = i.x0 + (i.x - i.x0) * c, p = i.y0 + (i.y - i.y0) * c;
        d.fillStyle = x % 11 === 0 ? "#0f9d87" : f, d.globalAlpha = 0.35 + c * 0.6, d.fillRect(r, p, 1.5 + c * 2, 1.5 + c * 2), c > 0 && c < 0.95 && (d.strokeStyle = "#0f9d87", d.globalAlpha = 0.1 * Math.sin(c * Math.PI), d.beginPath(), d.moveTo(i.x0, i.y0), d.lineTo(r, p), d.stroke());
      }), d.globalAlpha = 1, n.dataset.progress = b.toFixed(2);
    });
  });
}
function za(e, t) {
  if (typeof IntersectionObserver > "u") return;
  const a = new IntersectionObserver((o) => o.forEach((s) => {
    s.isIntersecting && (s.target.classList.add("is-revealed"), a.unobserve(s.target), s.target.matches(".results") && s.target.querySelectorAll("dd").forEach((n) => {
      const l = n.textContent, u = l.match(/^([−+]?)(\d+(?:\.\d+)?)(.*)$/);
      if (!u || l.includes("→") || t.reduced || t.paused) return;
      const S = performance.now(), w = u[2].includes(".") ? 1 : 0;
      function d(f) {
        const b = t.paused ? 1 : De((f - S) / 1100);
        n.textContent = u[1] + (Number(u[2]) * (1 - Math.pow(1 - b, 3))).toFixed(w) + u[3], b < 1 ? requestAnimationFrame(d) : n.textContent = l;
      }
      requestAnimationFrame(d);
    }));
  }), { threshold: 0.16 });
  e.querySelectorAll(".section-head h2, .results").forEach((o) => {
    if (o.matches("h2")) {
      const s = o.textContent.match(/[^.]+\.?/g) ?? [];
      o.textContent = "", s.forEach((n, l) => {
        const u = document.createElement("span");
        u.className = "reveal-line";
        const S = document.createElement("span");
        S.textContent = n.trim() + " ", S.style.setProperty("--line-index", String(l)), u.append(S), o.append(u);
      });
    }
    o.classList.add("scroll-reveal"), a.observe(o);
  });
}
function Wa(e, t) {
  const a = Ha(e);
  ia(e, a), Na(e, a), Ba(e, a), za(e, a);
  const o = Pa(e, t, a), s = e.querySelector("#memory-image"), n = e.querySelector("#memory-glitch"), l = n.getContext("2d");
  let u = 0, S = -1;
  return s.addEventListener("load", () => {
    if (cancelAnimationFrame(u), a.reduced || a.paused) {
      n.hidden = !0;
      return;
    }
    const w = document.createElement("canvas");
    w.width = 820, w.height = 420;
    const d = w.getContext("2d");
    d.filter = "grayscale(.85) contrast(1.3) brightness(1.2)", d.drawImage(s, 0, 0, 820, 420);
    const f = d.getImageData(0, 0, 820, 420), b = new Uint8ClampedArray(f.data);
    for (let v = 0; v < 420; v++) for (let q = 0; q < 820; q++) {
      const i = (v * 820 + q) * 4, x = (v * 820 + Math.min(819, q + 4)) * 4, c = (v * 820 + Math.max(0, q - 4)) * 4;
      f.data[i] = b[x], f.data[i + 2] = b[c + 2];
    }
    d.putImageData(f, 0, 0);
    const M = performance.now();
    n.hidden = !1;
    function m(v) {
      const q = De((v - M) / 650);
      l.clearRect(0, 0, 820, 420), l.globalAlpha = 1 - q;
      for (let i = 0; i < 420; i += 14) {
        const x = Math.sin(i * 3.1 + v * 0.07) * 22 * (1 - q);
        l.drawImage(w, 0, i, 820, Math.min(14, 420 - i), x, i, 820, Math.min(14, 420 - i)), l.fillStyle = i % 28 === 0 ? "#7fe9d622" : "#14c9a822", l.fillRect(x, i, 820, 1);
      }
      q < 1 && !a.paused ? u = requestAnimationFrame(m) : (n.hidden = !0, l.globalAlpha = 1);
    }
    u = requestAnimationFrame(m);
  }), {
    memoryChanged(w) {
      if (w === S) return;
      S = w;
      const d = s.parentElement;
      d.classList.remove("memory-pop"), d.offsetWidth, d.classList.add("memory-pop");
    },
    syncReplay(w, d, f) {
      o(w, d, f);
    }
  };
}
function Re([e, t, a]) {
  return [412 + 118 * e + 63 * a, 291 + 15 * e + 48 * a - 109 * t, a];
}
function Va(e, t, a, o) {
  const s = Math.round(t * o), n = Math.round(a * o), l = e.createImageData(s, n), u = new Uint32Array(l.data.buffer), S = new Float32Array(u.length), w = [], d = [], f = /* @__PURE__ */ new Map();
  function b() {
    S.fill(-1 / 0), u.fill(4278912261), w.length = 0, d.length = 0;
  }
  function M(r, p, y, k) {
    const h = Math.max(0, Math.floor(Math.min(r[0], p[0], y[0]))), $ = Math.max(0, Math.floor(Math.min(r[1], p[1], y[1]))), A = Math.min(s - 1, Math.ceil(Math.max(r[0], p[0], y[0]))), P = Math.min(n - 1, Math.ceil(Math.max(r[1], p[1], y[1]))), L = p[0] - r[0], B = p[1] - r[1], H = y[0] - r[0], O = y[1] - r[1], E = L * O - B * H;
    if (!(Math.abs(E) < 1e-3))
      for (let T = $; T <= P; T++) {
        const R = T + 0.5 - r[1];
        let j = T * s + h;
        for (let V = h; V <= A; V++, j++) {
          const z = V + 0.5 - r[0], G = (z * O - R * H) / E, D = (R * L - z * B) / E;
          if (G < 0 || D < 0 || G + D > 1) continue;
          const oe = r[2] + G * (p[2] - r[2]) + D * (y[2] - r[2]);
          oe > S[j] && (S[j] = oe, u[j] = k);
        }
      }
  }
  function m(r, p) {
    let y = f.get(p);
    if (y === void 0) {
      const h = Number.parseInt(p.slice(1), 16);
      y = 4278190080 | (h & 255) << 16 | h & 65280 | h >> 16, f.set(p, y);
    }
    const k = r.map((h) => {
      const [$, A, P] = Re(h);
      return [$ * o, A * o, P];
    });
    for (let h = 1; h < k.length - 1; h++)
      M(k[0], k[h], k[h + 1], y);
  }
  function v(r, p, y) {
    const k = Math.floor(r * o), h = Math.floor(p * o);
    return k >= 0 && k < s && h >= 0 && h < n && y + 0.028 >= S[h * s + k];
  }
  function q(r, p, y = 1, k = !1) {
    w.push({ points: r, tone: p, thickness: y, dashed: k });
  }
  function i(r, p, y) {
    d.push({ text: r, position: p, tone: y });
  }
  function x() {
    e.putImageData(l, 0, 0), e.lineCap = "round", e.lineJoin = "round";
    for (const { points: r, tone: p, thickness: y, dashed: k } of w) {
      const h = r.map(Re);
      e.beginPath();
      let $ = !1, A = 0;
      for (let P = 1; P < h.length; P++) {
        const [L, B, H] = h[P - 1], [O, E, T] = h[P], R = Math.hypot(O - L, E - B), j = Math.max(1, Math.ceil(R * 1.35));
        for (let V = 0; V <= j; V++) {
          const z = V / j, G = L + (O - L) * z, D = B + (E - B) * z;
          (!k || (A + z * R) % 9 < 4) && v(G, D, H + (T - H) * z) ? ($ ? e.lineTo(G, D) : e.moveTo(G, D), $ = !0) : $ = !1;
        }
        A += R;
      }
      e.strokeStyle = p, e.lineWidth = y, e.stroke();
    }
    e.font = '600 13px "IBM Plex Mono", monospace';
    for (const { text: r, position: p, tone: y } of d) {
      const [k, h, $] = Re(p);
      v(k, h, $) && (e.fillStyle = y, e.fillText(r, k, h));
    }
  }
  function c(r) {
    return v(...Re(r));
  }
  return { begin: b, surface: m, stroke: q, label: i, finish: x, pointVisible: c };
}
const X = [-1.84, 0.56, -0.41], Ye = [-1.14, 0.7, 0.39], ce = {
  A: [1.5, 0, -0.98],
  B: [1.74, 0, 0.08],
  C: [1.45, 0, 1.18]
}, Je = { w: 0.34, d: 0.32, h: 0.055 }, Ze = 0.028, Mt = 0.072, Qe = 0.212, Da = 0.249, Ct = {
  ring: [-0.78, 0, 0.92],
  cube: [0.12, 0, 1.18],
  cylinder: [0.5, 0, -0.55]
}, et = {
  ring: [ce.A[0], Ze, ce.A[2]],
  cube: [ce.B[0], Ze, ce.B[2]],
  cylinder: [ce.C[0], Ze, ce.C[2]]
}, W = {
  line: "#bbc0df",
  dim: "#787d9d",
  grid: "#232438",
  accent: "#7fe9d6",
  dimAccent: "#2f7f73",
  pale: "#eef0ff",
  panel: "#10101e"
}, me = (e) => {
  const t = Math.max(0, Math.min(1, e));
  return t * t * (3 - 2 * t);
}, Dt = (e, t, a) => [
  e[0] + (t[0] - e[0]) * a,
  e[1] + (t[1] - e[1]) * a,
  e[2] + (t[2] - e[2]) * a
], U = ([e, t, a], o) => [e, t + o, a];
function At(e, t, a, o) {
  const s = me((a - 0.18) / 0.64), n = Math.min(me(a / 0.22), me((1 - a) / 0.22));
  return U(Dt(e, t, s), o * n);
}
const dt = [
  { part: "ring", handle: 0.16 },
  { part: "cube", handle: 0.27 },
  { part: "cylinder", handle: 0.3 }
];
function Ka(e) {
  const t = Math.min(ee.length - 1, Math.floor(e)), a = Math.min(1, e - t), o = { ...Ct };
  let s = Ye, n, l = !1;
  const u = 0.55, S = 0.46;
  dt.forEach(({ part: d, handle: f }, b) => {
    const M = b * 2 + 1, m = M + 1, v = Ct[d], q = et[d], i = dt[b - 1], x = i ? U(et[i.part], i.handle + 0.24) : Ye;
    if (t === M)
      n = d, a < u ? s = At(x, U(v, f), a / u, 0.14) : (o[d] = U(v, S * me((a - u) / (1 - u))), s = U(o[d], f), l = !0);
    else if (t === m) {
      n = d;
      const c = Math.min(1, a / xe), [r, , p] = Dt(v, q, me(c / 0.72));
      o[d] = [r, S + (q[1] - S) * me((c - 0.65) / 0.35), p], l = a < xe, s = U(o[d], f + (l ? 0 : 0.24 * me((a - xe) / (1 - xe))));
    } else t > m && (o[d] = q);
  });
  const w = U(et.cylinder, 0.54);
  return t === 7 && (s = w), t === 8 && (s = At(w, Ye, a, 0.16)), { tip: s, objects: o, activePart: n, closed: l };
}
function Kt(e, t = window.devicePixelRatio) {
  const a = Math.min(2, Math.max(1, t));
  e.width = Math.round(Be * a), e.height = Math.round(Oe * a);
  const o = e.getContext("2d");
  if (!o) return (i) => !1;
  const s = o;
  s.scale(a, a);
  const n = Va(s, Be, Oe, a), { stroke: l, label: u } = n;
  function S(i, x, c = W.panel) {
    n.surface(i, c), l([...i, i[0]], x, 1.15);
  }
  function w([i, x, c], r) {
    return Array.from({ length: 24 }, (p, y) => {
      const k = y * Math.PI / 12;
      return [i + r * Math.cos(k), x, c + r * Math.sin(k)];
    });
  }
  function d(i, x, c) {
    const r = w(i, x);
    l([...r, r[0]], c, 1.25);
  }
  function f([i, x, c], r, p) {
    return [[i - r, x, c - p], [i + r, x, c - p], [i + r, x, c + p], [i - r, x, c + p]];
  }
  function b(i, x, c, r, p, y = !1) {
    const k = f(i, x, c), h = k.map(($) => U($, r));
    y ? S(k, p, "#0b0b16") : S(h, p);
    for (let $ = 0; $ < 4; $++) {
      const A = ($ + 1) % 4;
      S([k[$], k[A], h[A], h[$]], p);
    }
  }
  function M(i, x) {
    const c = w(i, 0.145), r = w(U(i, Mt), 0.145), p = w(U(i, Mt), 0.078), y = w(i, 0.078);
    for (let k = 0; k < r.length; k++) {
      const h = (k + 1) % r.length;
      n.surface([r[k], r[h], p[h], p[k]], "#1d1934"), n.surface([c[k], c[h], r[h], r[k]], W.panel), n.surface([y[k], y[h], p[h], p[k]], W.panel);
    }
    for (const k of [c, r, p]) l([...k, k[0]], x, 1.3);
  }
  function m(i, x) {
    const c = w(i, 0.106), r = w(U(i, Da), 0.106);
    S(r, x, "#1d1934");
    for (let p = 0; p < r.length; p++) {
      const y = (p + 1) % r.length;
      n.surface([c[p], c[y], r[y], r[p]], W.panel);
    }
    l([...c, c[0]], x, 1.25);
    for (const p of [0, 12]) l([c[p], r[p]], x);
  }
  function v(i, x, c) {
    S([
      U(i, c),
      U(x, c),
      U(x, -c),
      U(i, -c)
    ], W.line);
  }
  function q(i, x) {
    const c = w(i, x);
    S(c, W.line, "#11111f");
  }
  return (i) => {
    var H;
    const { tip: x, objects: c, activePart: r, closed: p } = Ka(i);
    n.begin();
    for (let O = -6; O <= 5; O++) l([[O * 0.38, 0, -1.68], [O * 0.38, 0, 1.56]], W.grid);
    for (let O = -4; O <= 3; O++) l([[-2.28, 0, O * 0.4], [2.08, 0, O * 0.4]], W.grid);
    const y = f([-0.1, 0, -0.06], 2.18, 1.62);
    l([...y, y[0]], W.dim);
    for (const [O, E] of Object.entries(ce)) {
      const T = r !== void 0 && r === ((H = dt[["A", "B", "C"].indexOf(O)]) == null ? void 0 : H.part);
      b(E, Je.w, Je.d, Je.h, T ? W.dimAccent : W.dim, !0), u(O, [E[0] + 0.4, 0.16, E[2]], T ? W.accent : W.line);
    }
    M(c.ring, r === "ring" ? W.accent : W.pale), b(c.cube, Qe / 2, Qe / 2, Qe, r === "cube" ? W.accent : W.pale), m(c.cylinder, r === "cylinder" ? W.accent : W.pale);
    const k = [X[0] + (x[0] - X[0]) * 0.47, 1.46 - 0.09 * x[0], -0.47], h = U(x, 0.16);
    b([X[0], 0, X[2]], 0.3, 0.22, 0.15, W.dim), d([X[0], 0.16, X[2]], 0.21, W.line), v([X[0], 0.16, X[2]], X, 0.08), v(X, k, 0.085), v(k, h, 0.057), q(X, 0.082), q(k, 0.069), q(h, 0.049), l([h, x], W.line, 1.4);
    const $ = p ? r === "ring" ? 0.15 : 0.112 : 0.205, [A, P, L] = x, B = [[A - $, P, L], [A + $, P, L]];
    l(B, W.pale, 1.4);
    for (const O of B)
      l([O, U(O, -0.12)], p ? W.accent : W.line, 1.65);
    n.finish();
  };
}
const F = document.querySelector("#app");
if (!F) throw new Error("Missing #app root element.");
const Ua = ee.length - 1, re = 100, Y = ee.length * re, He = 3600, Ut = (e) => (e * He / 1e3).toFixed(1), Gt = { pending: "Pending", current: "Current", kept: "Available", dropped: "Dropped" }, Ga = [
  { title: "Long-horizon LIBERO-10", numbers: [["−52.4%", "Input tokens"], ["−24.4%", "Latency"], ["+8.3 pp", "Success rate"]] },
  { title: "Real world", numbers: [["−71.9%", "Input tokens"], ["−52.5%", "Latency"], ["69.7% → 85.0%", "Success rate"]] }
], _a = {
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
            <input id="stage-range" type="range" data-timeline-position min="0" max="${Y}" value="0" aria-label="Replay position">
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
            <input id="flow-position" type="range" data-timeline-position min="0" max="${Y}" value="0" aria-label="Memory replay position">
          </label>
          <label class="window-control" for="window-size"><span>Sliding Window retention</span><output id="window-value">3 records</output><input id="window-size" type="range" min="1" max="6" value="3"></label>
        </div>
        <div class="memory-flow-methods">
          ${Ie.map((e, t) => `<section class="memory-flow-method" data-flow-method="${t}" aria-labelledby="flow-method-${t}">
            <header><h4 id="flow-method-${t}">${e}</h4><span class="memory-flow-count" role="status"></span></header>
            <div class="memory-flow-board" data-phase="timeline">
              <ol class="memory-flow-grid" aria-label="${e} keyframes in chronological order">
                ${he.map((a, o) => `<li class="memory-flow-record" data-flow-record="${o}">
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
              ${he.map(({ title: e }, t) => `
                <th scope="col"><button type="button" class="frame-button" data-frame="${t}" aria-pressed="false">
                  <img data-thumb="${t}" alt="" width="104" height="61">
                  <span>${e}</span>
                </button></th>
              `).join("")}
            </tr></thead>
            <tbody>${Ie.map((e, t) => `
              <tr data-lane="${t}">
                <th scope="row">${e}</th>
                ${he.map(() => '<td class="memory-cell"></td>').join("")}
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
const Xa = F.querySelector("#tabletop-canvas"), Ya = Kt(Xa), Et = F.querySelector("#robot-action"), Rt = F.querySelector("#robot-memory"), Pt = F.querySelector("#sort-count"), Ja = F.querySelector("#memory-stage"), tt = F.querySelector("#memory-image"), at = F.querySelector("#frame-focus"), Za = F.querySelector("#frame-time"), Qa = F.querySelector("#frame-title"), es = F.querySelector("#frame-detail"), ts = F.querySelector("#memory-status"), mt = F.querySelectorAll("[data-frame]"), as = F.querySelectorAll("[data-lane]"), ae = document.createElement("canvas"), ss = Kt(ae, 1), ge = ae.getContext("2d"), Ne = he.map((e, t) => {
  var S;
  ss(t), t === 0 && ge && (ge.fillStyle = "#10101e", ge.fillRect(42, 36, 327, 56), ge.font = "600 15px monospace", ge.fillStyle = "#7fe9d6", ge.fillText("Ring → A · Cube → B · Cylinder → C", 54, 70));
  const a = ae.toDataURL(), o = document.createElement("canvas");
  o.width = 208, o.height = 122;
  const s = Math.round(ae.width * 0.46), n = Math.round(s * o.height / o.width), l = Math.max(0, Math.min(ae.width - s, ae.width * e.focus[0] / 100 - s / 2)), u = Math.max(0, Math.min(ae.height - n, ae.height * e.focus[1] / 100 - n / 2));
  return (S = o.getContext("2d")) == null || S.drawImage(ae, l, u, s, n, 0, 0, o.width, o.height), { full: a, thumbnail: o.toDataURL() };
}), ht = Wa(F, Ne);
let ie = 3;
function _t(e, t) {
  const a = he[e];
  tt.src !== Ne[e].full && (tt.src = Ne[e].full), tt.alt = a.detail, at.style.left = `${a.focus[0]}%`, at.style.top = `${a.focus[1]}%`, at.classList.toggle("rule-focus", e === 0), Za.textContent = `${Ut(e)} s`, Qa.textContent = a.title, es.textContent = a.detail, ts.innerHTML = Ie.map((o, s) => {
    const n = Ve(s, t, e, ie);
    return `<li data-state="${n}">${o} <strong>${Gt[n]}</strong></li>`;
  }).join(""), mt.forEach((o, s) => o.setAttribute("aria-pressed", String(s === e))), ht.memoryChanged(e);
}
function Xt(e) {
  Ja.textContent = `At ${Ut(e)} s · ${ee[e].name}` + (e >= St ? " · The routing rule remains available to Full History and SKIM." : ""), mt.forEach((t, a) => {
    const o = a > e, s = t.querySelector("img");
    t.disabled = o, s.hidden = o, !o && !s.hasAttribute("src") && (s.src = Ne[a].thumbnail);
  }), as.forEach((t, a) => {
    t.querySelectorAll("td").forEach((o, s) => {
      const n = Ve(a, e, s, ie);
      o.dataset.state = n, o.textContent = Gt[n];
    });
  }), _t(e >= St ? 0 : e, e);
}
const Yt = F.querySelector(".demo-metrics"), Jt = [...Yt.querySelectorAll(".pixel-vessel")], os = Jt.map(Aa), ns = ["Keeps the full history", "Keeps only recent records", "Keeps selected records"];
let Lt = "";
function Zt(e, t) {
  if (Yt.hidden) return;
  const a = `${e}:${ie}`;
  a !== Lt && (Lt = a, Jt.forEach((o, s) => {
    var l;
    const n = he.filter((u, S) => {
      const w = Ve(s, e, S, ie);
      return w === "kept" || w === "current";
    }).length;
    os[s](16 + 20 * n, 1, t && ((l = F.querySelector("#motion-toggle")) == null ? void 0 : l.getAttribute("aria-pressed")) !== "true"), o.querySelector(".pixel-state").textContent = ns[s];
  }));
}
const rs = F.querySelector("#comparison");
function Qt(e) {
  const { label: t, values: a, unit: o, reduction: s } = _a[e];
  rs.innerHTML = `
    <p class="chart-summary"><strong>${s} lower</strong> <span>${t.toLowerCase()} with SKIM</span></p>
    ${a.map((n, l) => `
      <div class="bar-row">
        <span>${l === 0 ? "Full History" : "SKIM"}</span><strong>${n.toFixed(1)}${o}</strong>
        <div class="track" aria-hidden="true"><div class="bar ${l === 1 ? "skim-bar" : ""}" style="width:${n / Math.max(...a) * 100}%"></div></div>
      </div>`).join("")}`;
}
const ut = F.querySelectorAll("[data-timeline-position]"), ft = F.querySelectorAll("[data-play-timeline]"), is = F.querySelectorAll("#replay-time, [data-replay-clock]"), st = F.querySelector("#full-replay"), Pe = F.querySelector(".tabletop-player");
document.fullscreenEnabled && Pe.requestFullscreen && (st.hidden = !1, st.addEventListener("click", () => {
  (document.fullscreenElement === Pe ? document.exitFullscreen() : Pe.requestFullscreen()).catch(() => {
  });
}), document.addEventListener("fullscreenchange", () => {
  st.setAttribute("aria-label", document.fullscreenElement === Pe ? "Exit full screen" : "Full screen");
}));
const ea = window.matchMedia("(prefers-reduced-motion: reduce)");
let ve = -1, Ce = 0, fe;
function ze(e) {
  Ce = e;
  const t = Math.min(Ua, Math.floor(e / re)), a = String(Math.round(e));
  ut.forEach((d) => {
    d.value !== a && (d.value = a);
  });
  const o = Math.floor(e / re * He / 1e3), s = Math.floor(ee.length * He / 1e3), n = `0:${String(o).padStart(2, "0")} / 0:${s}`, l = `${Ea(e / re)} / 3 sorted`;
  Pt.textContent !== l && (Pt.textContent = l), is.forEach((d) => {
    d.textContent !== n && (d.textContent = n);
  });
  const u = ea.matches && e < Y ? t : e / re;
  Ya(u), ht.syncReplay(t, ie, e === Y);
  const S = ee[t].memory;
  Rt.textContent !== S && (Rt.textContent = S);
  const w = e === Y ? "Complete · all three objects sorted" : ee[t].action;
  Zt(t, fe !== void 0), Et.textContent !== w && (Et.textContent = w), t !== ve && (ve = t, ut.forEach((d) => d.setAttribute("aria-valuetext", ee[t].name)), Xt(t));
}
function We() {
  fe !== void 0 && window.cancelAnimationFrame(fe), fe = void 0;
  const e = Ce === Y;
  ft.forEach((t) => {
    t.textContent = e ? "↻ Replay" : "▶ Play", t.setAttribute("aria-label", e ? "Replay timeline" : "Play timeline");
  });
}
function ls(e) {
  We(), ze(e);
}
function cs() {
  if (fe !== void 0) {
    We();
    return;
  }
  Ce === Y && ze(0), ft.forEach((o) => {
    o.textContent = "Ⅱ Pause", o.setAttribute("aria-label", "Pause timeline");
  });
  const e = performance.now(), t = Ce;
  function a(o) {
    const s = Math.min(Y, t + (o - e) * re / He);
    ze(ea.matches && s < Y ? Math.floor(s / re) * re : s), s === Y ? We() : fe = window.requestAnimationFrame(a);
  }
  fe = window.requestAnimationFrame(a);
}
ft.forEach((e) => e.addEventListener("click", cs));
ut.forEach((e) => e.addEventListener("input", () => ls(e.valueAsNumber)));
mt.forEach((e, t) => e.addEventListener("click", () => {
  We(), _t(t, ve);
}));
const Tt = F.querySelectorAll("[data-metric]");
Tt.forEach((e) => e.addEventListener("click", () => {
  Tt.forEach((t) => t.setAttribute("aria-pressed", String(t === e))), Qt(e.dataset.metric === "latency" ? "latency" : "tokens");
}));
F.querySelector("#window-size").addEventListener("input", (e) => {
  ie = e.target.valueAsNumber, F.querySelector("#window-value").textContent = `${ie} records`, Xt(ve), Zt(ve, !1), ht.syncReplay(ve, ie, Ce === Y);
});
const ds = Sa(F, gt);
ze(0);
Qt("tokens");
function gt() {
  const e = location.hash.slice(1);
  ds(e);
  const t = document.getElementById(e);
  if (!(!t || !(F != null && F.contains(t)))) {
    for (let a = t.parentElement; a && a !== F; a = a.parentElement)
      a instanceof HTMLDetailsElement && (a.open = !0);
    requestAnimationFrame(() => t.scrollIntoView({ behavior: "instant" }));
  }
}
gt();
window.addEventListener("hashchange", gt);
