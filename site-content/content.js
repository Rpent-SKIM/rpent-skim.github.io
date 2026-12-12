const ht = ["Vision", "Plan", "Action", "Experience"], oa = [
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
function ra([e, , t, a = 0, s = 0]) {
  return e === "Vision" || e === "Action" ? (t + a) / 2 : e === "Plan" ? (t + a + t * s) / 3 : t;
}
const he = oa.map((e, t) => ({ id: t, modality: e[0], title: e[1], value: ra(e) })), jt = 0.6;
function ia(e, t = jt) {
  const a = /* @__PURE__ */ new Set();
  for (const s of ht) {
    const n = e.filter((m) => m.modality === s).sort((m, w) => w.value - m.value || w.id - m.id), r = n.reduce((m, w) => m + w.value, 0);
    let d = 0;
    for (const m of n)
      if (a.add(m.id), d += m.value, t < 1 && r > 0 && d >= r * t) break;
  }
  return a;
}
const qe = 2, ke = 5.6, la = 2.25, vt = 0.85, $t = 0.22, Se = '<span class="observation-icon" aria-hidden="true"><i></i><i></i><i></i></span>', Ee = { Vision: "image", Plan: "text", Action: "action", Experience: "experience" }, ca = [
  { name: "Full", policy: "Keep every block" },
  { name: "Sliding Window", policy: "Keep the latest blocks" },
  { name: "NC", policy: "Select by score coverage" }
], da = `<div class="panel request-demo" data-playing="false">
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
          <ol>${he.map((e) => `<li data-archive-record="${e.id}" data-kind="${Ee[e.modality]}" data-stored="false" title="${e.id + 1} · ${e.modality} · ${e.title}">${Se}<span>${e.id + 1}</span></li>`).join("")}</ol>
        </section>
        <div class="request-transfers" aria-hidden="true">${he.map((e) => `<span class="request-transfer" data-transfer="${e.id}" data-kind="${Ee[e.modality]}" hidden>${Se}<span>${e.id + 1}</span></span>`).join("")}</div>
      </div>
      <div class="request-routing"><span data-request-phase></span><span data-request-context></span></div>
      <div class="request-lanes">${ca.map((e, t) => `<section class="request-lane" data-method="${t}" aria-labelledby="request-method-${t}">
        <header><h4 id="request-method-${t}">${e.name}</h4><span data-request-coverage></span></header>
        <p class="request-policy">${e.policy}</p>
        <ol class="request-memory-pool" aria-label="${e.name} memory blocks in original order">${he.map((a) => `<li data-record="${a.id}" data-block-number="${a.id + 1}" data-kind="${Ee[a.modality]}" data-status="pending"><div class="request-memory-block"><span class="request-block-head">${Se}<span>${a.id + 1}</span></span><strong>${a.title}</strong></div></li>`).join("")}</ol>
        <details><summary>Score coverage</summary><dl data-request-channels></dl></details>
      </section>`).join("")}</div>
    </div>
  </div>
  <div class="request-legend" aria-label="Memory block types">${ht.map((e) => `<span data-kind="${Ee[e]}">${Se}${e}</span>`).join("")}<span class="request-empty-key">Empty slot · outside this request</span></div>
  <p class="request-status" data-request-status role="status" aria-live="polite" aria-atomic="true"></p>
  <details class="request-explanation"><summary>How NC selects memory</summary><p>Vision uses (relevance + novelty) / 2. Plans use (relevance + critical event + relevance × novelty) / 3. Actions use (state transition + critical event) / 2. Experience uses relevance. NC ranks within each modality and retains the smallest subset meeting ${jt * 100}% of eligible score mass, then renders the original blocks in chronological order. Blocks remain in the memory pool and are eligible for selection in later requests.</p></details>
  <p class="motion-note">Illustrative normalized scores. Each pass shows ${pe.length} model requests. Plays ${qe} times, then holds the final comparison.</p>
</div>`, wt = (e) => Math.max(0, Math.min(1, e));
function ua(e, t) {
  const a = e.querySelector(".request-demo"), s = a.querySelector("[data-request]"), n = a.querySelector("[data-request-window]"), r = a.querySelector("[data-request-play]"), d = a.querySelector("[data-request-replay]"), m = [...a.querySelectorAll(".request-lane")], w = [...a.querySelectorAll("[data-archive-record]")], y = [...a.querySelectorAll("[data-transfer]")], u = a.querySelector(".request-collection"), f = a.querySelector(".request-viewport"), b = a.querySelector(".request-emitter"), S = a.querySelector(".request-camera"), v = a.querySelector("[data-request-status]"), $ = a.querySelector("[data-request-phase]"), q = a.querySelector("[data-request-pass]");
  let c = 0, x = 1, i = 0, o = !t.reduced, l = !1, p = "", g = "", k = t.paused, C = t.reduced;
  function A() {
    var ae;
    const B = pe[c].end, F = ((ae = pe[c - 1]) == null ? void 0 : ae.end) ?? 0, D = i >= la, P = Math.min(B - F, Math.max(0, 1 + Math.floor((i - vt) / $t))), H = F + P, K = D ? "all" : "pool", Y = o && !k, L = `${K}-${Y}-${x}-${l}-${C}-${o}`;
    L !== g && (g = L, S.dataset.focus = Y ? K : "all", a.dataset.playing = String(Y), r.disabled = C || l, d.disabled = C, r.textContent = o ? "Pause" : "Play", q.textContent = C ? "Reduced motion" : l ? `Complete · ${qe} passes` : `Pass ${x} / ${qe}`);
    const W = `${c}-${H}-${D}-${n.value}-${l}`;
    if (W !== p) {
      p = W, s.value = String(c + 1), a.querySelector("[data-request-number]").textContent = `${c + 1} / ${pe.length}`, a.querySelector("[data-request-window-label]").textContent = `${n.value} blocks`, a.querySelector("[data-request-goal]").textContent = pe[c].label, a.querySelector("[data-request-incoming]").textContent = `+${B - F} this round`, a.querySelector("[data-request-stored]").textContent = `${H} stored`, $.textContent = D ? `Context for request ${c + 1}` : `Collecting for request ${c + 1}`;
      const Z = a.querySelector("[data-request-context]");
      Z.textContent = !D && c > 0 ? `Pools show request ${c} until collection ends` : "Stable prefix + current observation in every request", w.forEach((M, j) => {
        M.dataset.stored = String(j < H), M.setAttribute("aria-label", `${j + 1}. ${he[j].modality}. ${he[j].title}. ${j < H ? "Stored in memory pool" : "Awaiting arrival"}`);
      });
      const G = he.slice(0, D ? B : F), h = [new Set(G.map((M) => M.id)), new Set(G.slice(-n.valueAsNumber).map((M) => M.id)), ia(G)];
      m.forEach((M, j) => {
        const U = h[j];
        M.querySelector("[data-request-coverage]").textContent = `${U.size} / ${G.length} blocks`, M.querySelectorAll("[data-record]").forEach((X, ne) => {
          const ie = ne >= G.length ? "pending" : U.has(ne) ? "included" : "omitted";
          X.dataset.status = ie;
          const J = he[ne], Q = `${ne + 1}. ${J.modality}. ${J.title}. Score ${J.value.toFixed(2)}. ${ie === "included" ? "Included in context" : ie === "omitted" ? "Outside the current context" : "Awaiting selection"}`;
          X.setAttribute("aria-label", Q), X.title = Q;
        }), M.querySelector("[data-request-channels]").innerHTML = ht.map((X) => {
          const ne = G.filter((Q) => Q.modality === X), ie = ne.reduce((Q, Ve) => Q + Ve.value, 0), J = ne.filter((Q) => U.has(Q.id)).reduce((Q, Ve) => Q + Ve.value, 0);
          return `<div><dt>${X}</dt><dd>${ie ? `${Math.round(100 * J / ie)}%` : "—"}</dd></div>`;
        }).join("");
      }), D && (v.textContent = `Request ${c + 1}. Full keeps ${h[0].size} blocks. Sliding Window keeps ${h[1].size}. NC selects ${h[2].size}.${l ? ` ${qe} passes complete.` : ""}`);
    }
    if (C || H === B) {
      y.forEach((Z) => {
        Z.hidden || (Z.hidden = !0);
      });
      return;
    }
    const E = u.getBoundingClientRect(), R = E.width / u.offsetWidth || 1, T = b.getBoundingClientRect(), N = T.left + T.width / 2, _ = T.top + T.height / 2;
    y.forEach((Z, G) => {
      const h = (i - (G - F) * $t) / vt;
      if (Z.hidden = G < F || G >= B || h < 0 || h >= 1, Z.hidden) return;
      const M = w[G].getBoundingClientRect(), j = 1 - Math.pow(1 - wt(h), 3), U = (N - E.left + (M.left + M.width / 2 - N) * j) / R, X = (_ - E.top + (M.top + M.height / 2 - _) * j) / R - Math.sin(h * Math.PI) * 22;
      Z.style.transform = `translate(${U}px, ${X}px) translate(-50%, -50%) scale(${1 - h * 0.25})`, Z.style.opacity = String(wt(h * 8));
    });
  }
  function O() {
    c = 0, x = 1, i = 0, l = !1, o = !0, A(), t.refresh();
  }
  s.addEventListener("input", () => {
    c = s.valueAsNumber - 1, i = ke, o = !1, l = !1, A();
  }), n.addEventListener("input", A), d.addEventListener("click", O), r.addEventListener("click", () => {
    o = !o, A(), t.refresh();
  }), C && (i = ke), A(), t.watch(f, (B, F) => {
    (!o || !F) && t.paused === k && t.reduced === C || (t.reduced && !C && (o = !1, i = ke), k = t.paused, C = t.reduced, o && F && (i += F, i >= ke && (c < pe.length - 1 ? (c++, i = 0) : x < qe ? (x++, c = 0, i = 0) : (i = ke, o = !1, l = !0))), A());
  });
}
const Ce = (e) => {
  const t = Math.floor(e * 10 + 1e-3);
  return `${Math.floor(t / 600)}:${(t % 600 / 10).toFixed(1).padStart(4, "0")}`;
};
function Bt(e, t, a, s) {
  var w;
  if (typeof IntersectionObserver > "u") return;
  let n = !1, r = !1;
  const d = new IntersectionObserver((y) => {
    n = y.some((u) => u.isIntersecting && u.intersectionRatio >= 0.35), m();
  }, { threshold: 0.35, rootMargin: "-70px 0px 0px" });
  function m() {
    var y;
    r || !n || document.hidden || e.closest("[hidden]") || a.disabled || a.getAttribute("aria-pressed") === "true" || t.some((u) => u.readyState < 1 || u.error) || ((y = document.querySelector("#motion-toggle")) == null ? void 0 : y.getAttribute("aria-pressed")) !== "true" && (r = !0, d.disconnect(), s());
  }
  t.forEach((y) => {
    y.addEventListener("loadedmetadata", m), y.addEventListener("play", () => {
      r = !0, d.disconnect();
    }, { once: !0 });
  }), document.addEventListener("visibilitychange", m), (w = document.querySelector("#motion-toggle")) == null || w.addEventListener("click", () => queueMicrotask(m)), d.observe(t[0]);
}
const Ot = `
  <div class="replay-video-retry" data-video-retry hidden>
    <p class="replay-note" role="status">A recording could not load.</p>
    <button class="button" type="button">Reload video</button>
  </div>`;
function Ht(e, t, a) {
  const s = e.querySelector("[data-video-retry]");
  function n() {
    s.hidden = !t.some((r) => r.error);
  }
  t.forEach((r) => {
    r.addEventListener("error", () => {
      a(), n();
    }), r.addEventListener("loadedmetadata", n);
  }), s.querySelector("button").addEventListener("click", () => {
    a();
    const r = String(Date.now());
    for (const d of t.filter((m) => m.error)) {
      const m = new URL(d.src);
      m.searchParams.set("reload", r), d.preload = "metadata", d.src = m.href;
    }
    n();
  }), n();
}
const ot = 208, rt = 122, pa = 65, ma = 48, me = 8, ha = Array.from(
  { length: Math.ceil(rt / me) },
  (e, t) => Array.from({ length: ot / me }, (a, s) => {
    const n = s * me, r = t * me, d = (t * 37 + s * 17) % 43 / 42;
    return {
      x: n,
      y: r,
      height: Math.min(me, rt - r),
      delay: (1 - n / ot) * 0.26 + d * 0.18,
      driftX: 12 + d * 51,
      driftY: -14 - (t * 19 + s * 29) % 34,
      spark: (t * 3 + s * 7) % 13 === 0
    };
  })
).flat();
function Fe(e, t, a) {
  const s = e.getContext("2d");
  s.clearRect(0, 0, e.width, e.height), s.fillStyle = "#7fe9d6";
  const n = (t instanceof HTMLImageElement ? t.naturalWidth : t.width) / ot, r = (t instanceof HTMLImageElement ? t.naturalHeight : t.height) / rt;
  for (const d of ha) {
    const m = Math.max(0, (a - d.delay) / (1 - d.delay)), w = m * (0.55 + m * 0.45), y = Math.round(pa + d.x + d.driftX * w), u = Math.round(ma + d.y + d.driftY * w), f = 1 - 0.7 * m;
    s.globalAlpha = 1 - m, s.drawImage(t, d.x * n, d.y * r, me * n, d.height * r, y, u, Math.ceil(me * f), Math.ceil(d.height * f)), d.spark && m > 0.06 && (s.globalAlpha = (1 - m) * 0.55, s.fillRect(y, u, Math.ceil(4 * f), Math.ceil(4 * f)));
  }
  s.globalAlpha = 1;
}
const kt = { pending: "Not yet observed", kept: "Included in model input", dropped: "Not included in model input", current: "Latest action, included in model input" };
function fa(e, t, a, s) {
  return `<section class="memory-flow-method" aria-labelledby="replay-memory-${a}">
    <header><h4 id="replay-memory-${a}">${t}</h4><span class="memory-flow-budget"></span><span class="memory-flow-count"></span></header>
    <div class="memory-flow-board" data-phase="timeline">
      <ol class="memory-flow-grid" aria-label="Sampled visual observations in action order">${e.steps.map((n) => `<li class="memory-flow-record" data-state="pending">
        <div class="memory-flow-slot"><img src="${s(n)}" width="208" height="122" alt=""><canvas width="338" height="218" aria-hidden="true" hidden></canvas></div>
        <span class="replay-memory-label">Step ${n}</span></li>`).join("")}</ol>
      <div class="memory-flow-stack" aria-hidden="true" hidden><div class="memory-flow-deck"></div></div>
    </div></section>`;
}
function ga(e, t) {
  const a = e.querySelector(".memory-flow-board"), s = e.querySelector(".memory-flow-stack"), n = e.querySelector(".memory-flow-deck"), r = e.querySelector(".memory-flow-count"), d = e.querySelector(".memory-flow-budget"), m = [...e.querySelectorAll(".memory-flow-record")].map((b) => ({ element: b, image: b.querySelector("img"), canvas: b.querySelector("canvas"), state: "pending" }));
  let w = -1, y = !1, u = 0;
  function f() {
    cancelAnimationFrame(u), m.forEach(({ element: b, canvas: S }) => {
      S.hidden = !0, b.classList.remove("is-dissolving");
    });
  }
  return (b, S, v, $, q, c) => {
    if (w === b && y === $ && !c) return;
    f();
    const x = a.getBoundingClientRect();
    q && (q = x.bottom > 0 && x.top < innerHeight);
    const i = t.requests[b - 1], o = [], l = [];
    if (m.forEach((p, g) => {
      const k = t.steps[g], C = (i == null ? void 0 : i.states[g]) ?? "pending", A = C === "kept" && k === S && !$ ? "current" : C;
      A === "dropped" && (p.state === "kept" || p.state === "current") && p.image.naturalWidth && o.push(p), (A === "kept" || A === "current") && l.push(p), p.state = A, p.element.dataset.state = A, p.element.setAttribute("aria-label", `Action ${k} · ${kt[A]}`), p.element.title = kt[A];
    }), d.textContent = v === void 0 ? "—" : `${v.toLocaleString("en-US")} input tokens`, r.textContent = i ? `${i.images} / ${i.candidates} images sent · ${l.length} / ${m.length} sample cards included` : "Waiting for first request", s.hidden = !$ || !l.length, $ && l.length && !y) {
      const p = n.getBoundingClientRect();
      n.replaceChildren(...l.map(({ image: g }, k) => {
        const C = document.createElement("img");
        C.className = "memory-flow-layer", C.src = g.src, C.alt = "";
        const A = k - (l.length - 1) / 2;
        if (C.style.setProperty("--pile-layer", String(l.length - k)), C.style.setProperty("--pile-rest", `translate(${A * 7}px, ${A * 3}px) rotate(${A * 2}deg)`), q && p.width) {
          const O = g.getBoundingClientRect();
          C.style.setProperty("--pile-start", `translate(${O.left - p.left}px, ${O.top - p.top}px) scale(${O.width / p.width})`), C.style.setProperty("--pile-delay", `${k * 35}ms`), C.classList.add("memory-flow-layer-in");
        }
        return C;
      }));
    } else $ || n.replaceChildren();
    if (a.dataset.phase = s.hidden ? "timeline" : "stack", q && !$ && b > w && o.length) {
      const p = performance.now();
      for (const { element: k, canvas: C, image: A } of o)
        k.classList.add("is-dissolving"), Fe(C, A, 0), C.hidden = !1;
      const g = (k) => {
        const C = (k - p) / 520;
        if (C >= 1) {
          f();
          return;
        }
        for (const { canvas: A, image: O } of o) Fe(A, O, C);
        u = requestAnimationFrame(g);
      };
      u = requestAnimationFrame(g);
    }
    w = b, y = $;
  };
}
const ya = {
  input: "Input tokens",
  cached: "Cached tokens",
  latency: "Request latency"
}, ba = new Intl.NumberFormat("en", { notation: "compact", maximumFractionDigits: 1 }), va = new Intl.NumberFormat("en"), Nt = { time: 0, requests: 0, input: 0, cached: 0, latency: 0 };
function St(e, t = !1) {
  const a = t ? Math.floor(e * 10 + 1e-3) / 10 : Math.floor(e);
  return `${Math.floor(a / 60)}:${(a % 60).toFixed(t ? 1 : 0).padStart(t ? 4 : 2, "0")}`;
}
function $a(e, t) {
  let a = Nt;
  return e.map((s, n) => a = {
    time: t[n],
    requests: n + 1,
    input: a.input + (s.input ?? 0),
    cached: a.cached + (s.cached ?? 0),
    latency: a.latency + (s.latency ?? 0)
  });
}
const zt = `
  <section class="replay-log-chart" aria-label="Synchronized request log">
    <div class="replay-log-plot">
      <canvas height="180" role="img" aria-label="Cumulative request metrics up to the current video time"></canvas>
      <div class="replay-log-legend"></div>
    </div>
    <div class="replay-log-head">
      <h4>Request log over time</h4>
      <div class="controls" role="group" aria-label="Chart metric">
        ${Object.entries(ya).map(([e, t]) => `<button type="button" data-log-metric="${e}">${t}</button>`).join("")}
      </div>
    </div>
  </section>`;
function Wt(e, t, a = "input") {
  const s = e.querySelector("canvas"), n = s.getContext("2d"), r = [...e.querySelectorAll("[data-log-metric]")], d = e.querySelector(".replay-log-plot"), m = e.querySelector(".replay-log-legend"), w = matchMedia("(prefers-reduced-motion: reduce)");
  m.innerHTML = t.map((i) => `<div style="--run-color:${i.color}"><span>${i.name}</span><strong></strong><small></small></div>`).join("");
  const y = [...m.querySelectorAll("div")].map((i) => ({
    element: i,
    value: i.querySelector("strong"),
    caption: i.querySelector("small")
  }));
  let u = a, f = a, b = 0, S, v = t.map(() => 0), $ = t.map(() => !0);
  const q = Math.max(...t.map((i) => i.duration));
  function c() {
    const i = t.map((E, R) => wa(E.points, v[R]));
    if (y.forEach(({ element: E, value: R, caption: T }, N) => {
      E.hidden = !$[N];
      const _ = i[N];
      E.dataset.requests = String(_.requests), E.dataset.time = v[N].toFixed(2), R.textContent = u === "latency" ? `${_.latency.toFixed(2)} s` : `${va.format(_[u])} tokens`, T.textContent = `${_.requests} requests · ${St(v[N], !0)}`;
    }), !n || s.clientWidth === 0) return;
    const o = s.clientWidth, l = s.clientHeight, p = window.devicePixelRatio || 1, g = [Math.round(o * p), Math.round(l * p)];
    (s.width !== g[0] || s.height !== g[1]) && (s.width = g[0], s.height = g[1]), n.setTransform(p, 0, 0, p, 0, 0), n.clearRect(0, 0, o, l);
    const k = getComputedStyle(e), C = k.getPropertyValue("--muted").trim() || "#a5a6ba", A = k.getPropertyValue("--line-strong").trim() || "#4a4d62", O = 16, B = l - 45, F = 52, D = o - 15, P = Math.max(1, ...t.map((E) => {
      var R;
      return ((R = E.points.at(-1)) == null ? void 0 : R[u]) ?? 0;
    })), H = (E) => F + (D - F) * E / q, K = (E) => B - (B - O) * E / P;
    n.font = "11px ui-monospace, monospace", n.textBaseline = "middle", n.fillStyle = C, n.strokeStyle = A, n.lineWidth = 1, n.textAlign = "right";
    for (let E = 0; E <= 4; E++) {
      const R = P * E / 4, T = K(R);
      n.beginPath(), n.moveTo(F, T), n.lineTo(D, T), n.stroke(), n.fillText(ba.format(R), F - 8, T);
    }
    n.textAlign = "center";
    const Y = o < 420 ? 2 : 4;
    for (let E = 0; E <= Y; E++) {
      const R = q * E / Y;
      n.fillText(St(R), H(R), B + 14);
    }
    n.fillText("Video time", (F + D) / 2, B + 32);
    function L(E) {
      n.beginPath(), n.moveTo(H(E), O), n.lineTo(H(E), B), n.stroke();
    }
    t.forEach((E, R) => {
      if (!$[R]) return;
      const T = Math.max(0, Math.min(v[R], E.duration));
      n.strokeStyle = E.color, n.fillStyle = E.color, n.globalAlpha = 0.33, n.lineWidth = 1, n.setLineDash([3, 4]);
      for (const N of E.cuts ?? []) N <= T && L(N);
      n.setLineDash([]), n.globalAlpha = 0.65, L(T), n.globalAlpha = 1, W(E, T), n.beginPath(), n.arc(H(T), K(i[R][u]), 4, 0, 2 * Math.PI), n.fill();
    });
    function W(E, R) {
      var N, _;
      let T = 0;
      n.lineWidth = 2, n.beginPath(), n.moveTo(F, K(((N = E.points[0]) == null ? void 0 : N.time) === 0 ? E.points[0][u] : 0)), ((_ = E.points[0]) == null ? void 0 : _.time) === 0 && (T = E.points[0][u]);
      for (const ae of E.points) {
        if (ae.time > R + 1e-3) break;
        n.lineTo(H(Math.min(ae.time, R)), K(T)), T = ae[u], n.lineTo(H(Math.min(ae.time, R)), K(T));
      }
      n.lineTo(H(R), K(T)), n.stroke();
    }
  }
  async function x(i, o = !0) {
    var p;
    const l = ++b;
    if (f = i, S == null || S.cancel(), S = void 0, r.forEach((g) => g.setAttribute("aria-pressed", String(g.dataset.logMetric === i))), i === u || !o || w.matches || typeof d.animate != "function" || ((p = document.querySelector("#motion-toggle")) == null ? void 0 : p.getAttribute("aria-pressed")) === "true") {
      u = i, c();
      return;
    }
    try {
      if (S = d.animate([
        { opacity: 1, transform: "translateY(0)" },
        { opacity: 0, transform: "translateY(-8px)" }
      ], { duration: 120, easing: "ease-in", fill: "forwards" }), await S.finished, l !== b) return;
      u = i, c(), S.cancel(), S = d.animate([
        { opacity: 0, transform: "translateY(10px)" },
        { opacity: 1, transform: "translateY(0)" }
      ], { duration: 220, easing: "cubic-bezier(.16,1,.3,1)" }), await S.finished;
    } catch {
      if (l !== b) return;
      u = i, c();
    }
    l === b && (S == null || S.cancel(), S = void 0);
  }
  return r.forEach((i) => i.addEventListener("click", () => {
    x(i.dataset.logMetric);
  })), w.addEventListener("change", () => {
    x(f, !1);
  }), typeof ResizeObserver < "u" && new ResizeObserver(c).observe(s), x(u, !1), (i, o = $) => {
    v = i, $ = o, c();
  };
}
function wa(e, t) {
  for (let a = e.length - 1; a >= 0; a--)
    if (e[a].time <= t + 1e-3) return e[a];
  return Nt;
}
const de = ["Full History", "NC"], it = new Intl.NumberFormat("en-US"), qt = (e) => `${e.toFixed(2)} s`, Ye = (e) => e === null ? "Not reported" : it.format(e), Ue = (e, t) => e.requests.reduce((a, s) => a + (s[t] ?? 0), 0), lt = {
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
}, ka = (e) => `${Math.floor(e / 60)}:${String(Math.floor(e % 60)).padStart(2, "0")}`;
async function Sa(e, t) {
  const { title: a, eyebrow: s, chapters: n } = lt[t], r = t.startsWith("robocasa") ? "latency" : "input", d = `./assets/replays/${t}/`, [m, w, y] = await Promise.all([fetch(`${d}episode.json`), fetch(`${d}frame-map.json`), fetch(`${d}memory.json`)]);
  if (!m.ok || !w.ok || !y.ok) throw new Error("Could not load the local replay data.");
  const u = await m.json(), f = await w.json(), b = await y.json(), S = u.runs.map((h) => f[h.mode]), v = S.map(({ fps: h, endFrames: M }) => M[M.length - 1] / h), $ = Math.max(...v), q = u.runs.reduce((h, M) => h + M.requests.length, 0), c = u.runs.map((h) => h.requests.filter((M) => M.input !== null).length), x = u.runs.some((h, M) => c[M] < h.requests.length), i = S.some((h) => h.alignment === "estimated");
  e.innerHTML = `
    <div class="replay-panel">
      <header class="experiment-case-heading"><p class="eyebrow">${s}</p>
      <h3 id="${t}-title">${a}</h3><p data-instruction></p>${u.model ? `<p class="replay-note">Model · ${u.model}</p>` : ""}</header>
      <div class="experiment-layout">
      <div class="experiment-media">
      <div class="pixel-vessels replay-sim-pair">${u.runs.map((h, M) => `<figure class="pixel-vessel pixel-vessel-${M}">
        <figcaption><span class="pixel-key" aria-hidden="true"></span><strong>${de[M]}</strong></figcaption>
        <video muted playsinline preload="metadata" aria-label="${de[M]} simulation recording" poster="${d}${M === 0 ? "cover" : "nc-cover"}.webp" src="${d}${h.mode}.mp4"></video>
      </figure>`).join("")}</div>
      </div>
      <div class="experiment-log">
      ${zt}
      </div>
      <div class="experiment-playback">
      <div class="replay-scrub"><button class="button replay-play" id="${t}-stats-play" type="button" aria-label="播放" aria-pressed="false" disabled></button><label for="${t}-time"><output id="${t}-clock">0:00.0 / ${Ce($)}</output></label><input id="${t}-time" type="range" min="0" max="${$}" step="0.05" value="0" aria-label="播放进度" disabled></div>
      <p class="replay-note" data-sync-error role="status" hidden></p>
      ${Ot}
      <p class="replay-note">${i ? "Estimated video alignment. Unreported internal action frames are fitted to each recording’s length. " : ""}Requests are grouped at the end of their logged action. Setup requests appear at 0:00. Token counts and summed model request latency come from the request logs. The recordings omit model waiting time.</p>
      ${x ? `<p class="replay-note">Token usage reported: ${u.runs.map((h, M) => `${de[M]} ${c[M]}/${h.requests.length}`).join(" · ")}. Latency includes all requests.</p>` : ""}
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
        <div class="memory-flow-methods">${u.runs.map((h, M) => fa(b[h.mode], de[M], `${t}-${M}`, (j) => `${d}${h.mode}-obs-${j}.jpg`)).join("")}</div>
        <p class="replay-note">The token badge shows the current request. The main chart shows cumulative usage.</p>
      </section>
      <div class="replay-head replay-history"><div><p class="eyebrow">Task History</p><h3>Jump to a recorded moment</h3></div><span class="replay-tag">Full History thumbnails · shared video clock</span></div>
      <div class="replay-frames">${n.map((h, M) => `<button type="button" data-chapter="${h}" aria-pressed="${M === 0}" disabled><img width="256" height="256" src="${d}frame-${h}.jpg" alt="" loading="lazy"><span>${h === 0 ? "Initial scene" : M === n.length - 1 ? "Final scene" : `Checkpoint ${String(M).padStart(2, "0")}`} <b>${ka(h)}</b></span></button>`).join("")}</div>
      </div>
      <section aria-labelledby="${t}-request-log"><h3 id="${t}-request-log">Request data (${q} rows)</h3><div class="cost-scroll" role="region" aria-label="Request data" tabindex="0">
      <table class="cost-table"><thead><tr>${["Run", "Request", "Latest action", i ? "Estimated video time" : "Video time", "Input tokens", "Cached input", "Output tokens", "Latency"].map((h) => `<th scope="col">${h}</th>`).join("")}</tr></thead><tbody>${u.runs.map((h, M) => h.requests.map((j, U) => `<tr><th scope="row">${de[M]}</th><td>${U + 1}</td><td>${j.step ?? "—"}</td><td>${j.step === null ? "Setup" : `${(S[M].endFrames[j.step] / S[M].fps).toFixed(2)} s`}</td><td>${Ye(j.input)}</td><td>${Ye(j.cached)}</td><td>${Ye(j.output)}</td><td>${qt(j.latency)}</td></tr>`).join("")).join("")}</tbody></table></div></section>
      <section aria-labelledby="${t}-totals-title"><h3 id="${t}-totals-title">Episode totals</h3>
      <div class="cost-scroll" role="region" aria-label="Episode totals" tabindex="0"><table class="cost-table"><thead><tr><th scope="col">Metric</th>${de.map((h) => `<th scope="col">${h}</th>`).join("")}</tr></thead><tbody>${[
    ["Task outcome", ...u.runs.map((h) => h.success ? "Success" : "Failure")],
    ["Robot actions", ...u.runs.map((h) => h.steps)],
    ["Model requests", ...u.runs.map((h) => h.requests.length)],
    ["Total input tokens (incl. cached)", ...u.runs.map((h) => it.format(Ue(h, "input")))],
    ["Total cached input tokens", ...u.runs.map((h) => it.format(Ue(h, "cached")))],
    ["Summed model request latency", ...u.runs.map((h) => qt(Ue(h, "latency")))],
    ...u.runs.every((h) => h.elapsed !== void 0) ? [["Total run elapsed", ...u.runs.map((h) => `${h.elapsed.toFixed(1)} s`)]] : [],
    ["Task wall-clock duration", ...u.runs.map((h) => `${h.duration.toFixed(2)} s`)]
  ].map(([h, M, j]) => `<tr><th scope="row">${h}</th><td>${M}</td><td>${j}</td></tr>`).join("")}</tbody></table></div>
      <p class="replay-note">Both runs start with the same task and seed. Totals reflect each run’s request count and usage per request.</p>
      </section>
      </div>
      </dialog>
      </div>
    </div>`, e.querySelector("[data-instruction]").textContent = u.task;
  const o = [...e.querySelectorAll("video")], l = o[v.indexOf($)], p = [...e.querySelectorAll("[data-chapter]")], g = e.querySelector(`#${t}-time`), k = e.querySelector(`#${t}-clock`), C = e.querySelector(`#${t}-stats-play`), A = e.querySelector(".replay-information-dialog"), O = e.querySelector("[data-information-open]"), B = e.querySelector("[data-sync-error]"), F = [...e.querySelectorAll(".replay-memory .memory-flow-method")].map((h, M) => ga(h, b[u.runs[M].mode])), D = window.matchMedia("(prefers-reduced-motion: reduce)"), P = document.querySelector("#motion-toggle"), H = S.map((h) => h.endFrames.map((M) => M / h.fps)), K = u.runs.map((h, M) => h.requests.map((j) => j.step === null ? 0 : H[M][j.step])), Y = Wt(e.querySelector(".replay-log-chart"), u.runs.map((h, M) => ({
    name: de[M],
    color: M === 0 ? "#646158" : "#346b59",
    duration: v[M],
    points: $a(h.requests, K[M])
  })), r);
  let L = 0, W = !1, E = 0;
  function R(h = !1, M = !1) {
    g.value = String(L), k.value = `${Ce(L)} / ${Ce($)}`, C.setAttribute("aria-pressed", String(W)), C.setAttribute("aria-label", W ? "暂停" : L >= $ ? "重新播放" : "播放");
    const j = n.filter((U) => U <= L + 1e-3).length - 1;
    p.forEach((U, X) => U.setAttribute("aria-pressed", String(X === j))), Y(v.map((U) => Math.min(L, U))), u.runs.forEach((U, X) => {
      const ne = K[X].filter((Q) => Q <= L + 1e-3).length, ie = L >= v[X], J = U.requests[ne - 1];
      F[X](ne, (J == null ? void 0 : J.step) ?? null, (J == null ? void 0 : J.input) ?? void 0, ie, h && !D.matches && (P == null ? void 0 : P.getAttribute("aria-pressed")) !== "true", M || !h);
    });
  }
  function T() {
    E++, W = !1, o.forEach((h) => h.pause());
  }
  function N(h) {
    T(), L = Math.max(0, Math.min(h, $)), o.forEach((M, j) => {
      M.currentTime = Math.min(L, v[j]);
    }), R(!1, !0);
  }
  function _(h) {
    B.hidden = !1, B.textContent = h;
  }
  function ae(h) {
    C.disabled = g.disabled = !h, p.forEach((M) => {
      M.disabled = !h;
    });
  }
  async function Z() {
    if (W) {
      L = l.currentTime, N(L);
      return;
    }
    L >= $ ? N(0) : N(L), B.hidden = !0;
    const h = E;
    W = !0, R();
    try {
      await Promise.all(o.map((M, j) => L < v[j] ? M.play() : Promise.resolve()));
    } catch {
      h === E && (T(), R(), _("Playback could not start. Try playing again."));
    }
  }
  C.addEventListener("click", () => {
    Z();
  }), l.addEventListener("timeupdate", () => {
    W && (L = l.currentTime, o.forEach((h, M) => {
      h !== l && (L >= v[M] ? (h.paused || h.pause(), h.currentTime !== v[M] && (h.currentTime = v[M])) : !h.seeking && Math.abs(h.currentTime - L) > 0.15 && (h.currentTime = L));
    }), R(!0));
  }), l.addEventListener("ended", () => {
    W && (T(), L = $, R(!0, !0));
  });
  function G() {
    if (!o.some((h) => h.readyState < 1)) {
      if (o.some((h, M) => Math.abs(h.duration - v[M]) >= 0.05)) {
        _("The recording lengths do not match the local action frame map.");
        return;
      }
      B.hidden = !0, ae(!0), L > 0 && N(L);
    }
  }
  return o.forEach((h) => h.addEventListener("loadedmetadata", G)), Ht(e, o, () => {
    T(), ae(!1), B.hidden = !0, R();
  }), g.addEventListener("input", () => N(g.valueAsNumber)), p.forEach((h) => h.addEventListener("click", () => N(Number(h.dataset.chapter)))), O.addEventListener("click", () => {
    A.open || (A.showModal(), R(!1, !0));
  }), A.querySelector("[data-information-close]").addEventListener("click", () => A.close()), A.addEventListener("click", (h) => {
    if (h.target !== A) return;
    const M = A.getBoundingClientRect();
    (h.clientX < M.left || h.clientX > M.right || h.clientY < M.top || h.clientY > M.bottom) && A.close();
  }), D.addEventListener("change", () => R()), P == null || P.addEventListener("click", () => {
    P.getAttribute("aria-pressed") === "true" && W && N(l.currentTime);
  }), document.addEventListener("visibilitychange", () => {
    document.hidden && W && N(l.currentTime);
  }), R(), G(), Bt(e, o, C, Z), {
    stop: () => {
      W && N(l.currentTime), A.close();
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
}, Dt = [
  { name: "NC", file: "nc", color: "#346b59" },
  { name: "Full History", file: "full", color: "#646158" }
], ct = [
  { name: "Grasp", image: "grasp.jpg", times: [0, 0] },
  { name: "Handoff", image: "nc.jpg", times: [14, 17] },
  { name: "Place in tray", image: "place.jpg", times: [32, 35] }
];
function qa(e) {
  const t = je[e], a = `./assets/replays/${e}/`, s = Dt.slice(0, t.durations.length), n = e === "real-robot";
  return `
  <div class="robot-replay-panel">
    <header class="experiment-case-heading">
      <p class="eyebrow">Real-robot replay · Task 7 · ${t.stage}</p>
      <h3 id="${e}-title">${t.title}</h3>
      <p>${t.description}</p>
    </header>
    <div class="experiment-layout">
    <div class="real-replay experiment-media">
      <div class="real-replay-videos">
        ${s.map((r, d) => `<figure data-run-panel="${d}" ${d ? `id="${e}-full"` : ""}>
          <figcaption><strong>${r.name}</strong><span>${t.durations[d]}</span></figcaption>
          <video muted playsinline preload="metadata" poster="${a}${r.file === "nc" ? "cover" : "full-cover"}.webp" aria-label="${r.name} · ${t.label}${n ? " excerpt" : " continuous recording"}" src="${a}${r.file}.mp4"></video>
        </figure>`).join("")}
      </div>
    </div>
    <div class="experiment-log">
      <div data-robot-log><p role="status">Loading request log…</p></div>
    </div>
    <div class="experiment-playback">
      <div class="replay-scrub"><button class="button replay-play" type="button" data-play-both aria-label="播放" aria-pressed="false" disabled></button><label for="${e}-time"><output data-replay-clock>0:00.0</output></label><input id="${e}-time" type="range" min="0" max="0" step="0.05" value="0" aria-label="播放进度" disabled></div>
      <p class="replay-note" data-playback-error role="status" hidden>播放失败，请重试。</p>
      ${Ot}
      <p class="replay-note">${n ? "Log times are approximately aligned to the original recording. Dashed lines mark cuts. The totals include recorded requests before and between the excerpts." : "Log times are approximately aligned to the recording. Cumulative totals include requests before this chapter. Each comparison starts at the same subtask in its own run."}</p>
      <p class="replay-note" data-usage-note hidden></p>
      <p class="real-replay-note">${n ? "Edited excerpts at original speed. Cuts skip intervening portions of each recording." : "Continuous chapter at original speed."}</p>
      ${n ? `<div class="replay-frames real-replay-cues" role="group" aria-label="Jump to an action">
        ${ct.map((r, d) => `<button type="button" aria-pressed="${d === 0}"><img src="${a}${r.image}" width="320" height="180" loading="lazy" alt=""><span>${r.name}</span></button>`).join("")}
      </div>` : ""}
    </div>
    </div>
  </div>`;
}
function xa(e, t = "real-robot") {
  e.innerHTML = qa(t);
  const a = `./assets/replays/${t}/`, s = Dt.slice(0, je[t].durations.length), n = [...e.querySelectorAll("video")], r = e.querySelector("[data-play-both]"), d = e.querySelector(".replay-scrub input"), m = e.querySelector("[data-replay-clock]"), w = e.querySelector("[data-playback-error]"), y = [...e.querySelectorAll(".real-replay-cues button")];
  let u = 0, f = 0, b;
  function S() {
    b == null || b(n.map((g) => g.currentTime));
    const o = Math.max(...n.map((g) => Number.isFinite(g.duration) ? g.duration : 0)), l = Math.max(...n.map((g) => g.currentTime));
    d.max = String(o), d.value = String(l), m.value = `${Ce(l)} / ${Ce(o)}`;
    const p = n.every((g) => g.readyState >= 1 && !g.error);
    r.disabled = d.disabled = !p, y.forEach((g) => {
      g.disabled = !p;
    });
  }
  function v(o) {
    f = o, y.forEach((l, p) => l.setAttribute("aria-pressed", String(p === o)));
  }
  function $(o) {
    const l = n[o];
    l.preload = "metadata", l.currentTime = t === "real-robot" ? ct[f].times[o] : 0, S();
  }
  function q() {
    u++, n.forEach((o) => o.pause()), c();
  }
  y.forEach((o, l) => o.addEventListener("click", () => {
    q(), v(l), n.forEach((p, g) => $(g));
  }));
  function c() {
    const o = n.some((l) => !l.paused && !l.ended);
    r.setAttribute("aria-pressed", String(o)), r.setAttribute("aria-label", o ? "暂停" : n.every((l) => l.ended) ? "重新播放" : "播放");
  }
  async function x() {
    if (r.getAttribute("aria-pressed") === "true") {
      q();
      return;
    }
    n.every((l) => l.ended) && n.forEach((l, p) => $(p)), w.hidden = !0, r.setAttribute("aria-pressed", "true"), r.setAttribute("aria-label", "暂停");
    const o = ++u;
    try {
      await Promise.all(n.filter((l) => !l.ended).map((l) => l.play()));
    } catch {
      o === u && (q(), w.hidden = !1);
    }
    o === u && c();
  }
  r.addEventListener("click", () => {
    x();
  }), d.addEventListener("input", () => {
    const o = d.valueAsNumber;
    q(), n.forEach((l) => {
      l.currentTime = Math.min(o, l.duration);
    }), S();
  }), n.forEach((o, l) => {
    for (const p of ["play", "pause", "ended"]) o.addEventListener(p, c);
    for (const p of ["loadedmetadata", "seeking", "seeked", "ended", "error"]) o.addEventListener(p, S);
    o.addEventListener("timeupdate", () => {
      if (S(), t !== "real-robot" || l !== 0 || o.seeking) return;
      const p = ct.reduce((g, k, C) => k.times[l] <= o.currentTime ? C : g, 0);
      p !== f && v(p);
    });
  }), Ht(e, n, q);
  const i = e.querySelector("[data-robot-log]");
  return fetch(`${a}request-log.json`).then(async (o) => {
    if (!o.ok) throw new Error("Could not load robot request log");
    const l = await o.json();
    i.innerHTML = zt, b = Wt(i.querySelector(".replay-log-chart"), s.map((k) => ({
      name: k.name,
      color: k.color,
      ...l.runs[k.file]
    })));
    const p = s.filter((k) => l.runs[k.file].missingUsageRequests), g = e.querySelector("[data-usage-note]");
    g.hidden = p.length === 0, g.textContent = p.map((k) => `${k.name} has ${l.runs[k.file].missingUsageRequests} earlier requests with unreported token usage.`).join(" ") + " Token totals sum reported usage. Latency includes every request.", S();
  }).catch(() => {
    i.innerHTML = '<p role="status">The request log could not load. Refresh the page to retry.</p>';
  }), document.addEventListener("visibilitychange", () => {
    document.hidden && q();
  }), S(), Bt(e, n, r, x), q;
}
const re = [
  ...Object.keys(lt).map((e) => ({
    id: e,
    kind: "Simulation",
    label: lt[e].label,
    coverSize: [256, 256]
  })),
  ...Object.keys(je).map((e) => ({
    id: e,
    kind: "Real robot",
    label: je[e].label,
    coverSize: [640, 360]
  }))
];
function Ge(e) {
  var t;
  return ((t = re.map(({ id: a }, s) => ({ id: a, index: s })).sort((a, s) => s.id.length - a.id.length).find(({ id: a }) => e === a || e.startsWith(`${a}-`))) == null ? void 0 : t.index) ?? -1;
}
const Ma = `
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
          ${re.map(({ id: e, kind: t, label: a, coverSize: [s, n] }, r) => `
            <button class="experiment-tab" id="${e}-tab" type="button" role="tab" aria-controls="${e}" aria-selected="${r === 0}" tabindex="${r === 0 ? 0 : -1}">
              <img src="./assets/replays/${e}/cover.webp" alt="" width="${s}" height="${n}" loading="lazy" decoding="async">
              <span class="experiment-tab-copy"><small>${t}</small><strong>${a}</strong></span>
              <span class="experiment-tab-icon" aria-hidden="true"></span>
            </button>`).join("")}
        </div>
      </aside>
      <div class="experiment-stage">
        ${re.map(({ id: e, label: t, kind: a }, s) => `<div class="experiment-panel${a === "Simulation" ? " recorded-replay" : ""}" id="${e}" role="tabpanel" aria-labelledby="${e}-tab"${s ? " hidden" : ""} tabindex="0">
          <p data-replay-loading role="status">Loading ${t} recording…</p>
        </div>`).join("")}
      </div>
    </div>
  </section>`;
function Ca(e, t) {
  const a = e.querySelector(".experiment-tabs"), s = re.map(({ id: i }) => e.querySelector(`#${i}-tab`)), n = re.map(({ id: i }) => e.querySelector(`#${i}`)), r = n.map(() => {
  }), d = n.map(() => !1), m = e.querySelector("[data-playlist-position]"), w = [...e.querySelectorAll("[data-playlist-scroll]")], y = matchMedia("(min-width: 820px)"), u = matchMedia("(prefers-reduced-motion: reduce)");
  let f = 0;
  function b() {
    const i = y.matches ? a.scrollTop : a.scrollLeft, o = y.matches ? a.scrollHeight - a.clientHeight : a.scrollWidth - a.clientWidth;
    w[0].disabled = i <= 1, w[1].disabled = i >= o - 1;
  }
  function S() {
    const i = a.getBoundingClientRect(), o = s[f].getBoundingClientRect(), l = y.matches ? o.top - i.top : o.left - i.left, p = y.matches ? o.bottom - i.bottom : o.right - i.right;
    if (l >= 2 && p <= -2) return;
    if (y.matches) {
      const k = parseFloat(getComputedStyle(a).rowGap) || 0, C = o.height + k, A = Math.max(1, Math.floor((a.clientHeight - 6 + k) / C)), O = l < 3 ? f : f - A + 1;
      a.scrollTo({ top: Math.max(0, O * C), behavior: "instant" });
      return;
    }
    const g = l < 3 ? l - 3 : p + 3;
    a.scrollBy({
      left: g,
      behavior: "instant"
    });
  }
  function v() {
    const i = parseFloat(getComputedStyle(a).rowGap) || 0;
    a.style.setProperty("--playlist-height", `${s[0].getBoundingClientRect().height * 4 + i * 3 + 6}px`), a.setAttribute("aria-orientation", y.matches ? "vertical" : "horizontal"), b(), S();
  }
  y.addEventListener("change", v), new ResizeObserver(v).observe(s[0]), a.addEventListener("scroll", b, { passive: !0 }), w.forEach((i) => i.addEventListener("click", () => {
    const o = Number(i.dataset.playlistScroll), l = parseFloat(getComputedStyle(a).rowGap) || 0, p = s[0].getBoundingClientRect().height + l, g = Math.max(1, Math.floor((a.clientHeight - 6 + l) / p));
    a.scrollBy({
      top: y.matches ? o * p * g : 0,
      left: y.matches ? 0 : o * a.clientWidth,
      behavior: u.matches ? "instant" : "smooth"
    });
  }));
  function $(i) {
    if (d[i]) return;
    d[i] = !0;
    const o = re[i], l = n[i];
    if (o.kind === "Real robot") {
      r[i] = xa(l, o.id);
      return;
    }
    Sa(l, o.id).then(({ stop: p }) => {
      r[i] = p, f !== i && p(), Ge(location.hash.slice(1)) === i && t();
    }).catch(() => {
      d[i] = !1, l.innerHTML = `<p role="status">The ${o.label} recording could not load.</p><button class="button" type="button">Retry loading</button>`, l.querySelector("button").addEventListener("click", () => $(i));
    });
  }
  function q(i) {
    var o;
    i !== f && ((o = r[f]) == null || o.call(r)), f = i, n.forEach((l, p) => {
      l.hidden = p !== i;
    }), s.forEach((l, p) => {
      l.setAttribute("aria-selected", String(p === i)), l.tabIndex = p === i ? 0 : -1;
    }), m.value = `${i + 1} / ${re.length}`, $(i), requestAnimationFrame(S);
  }
  s.forEach((i, o) => {
    function l(p) {
      q(p), history.replaceState(null, "", `#${re[p].id}`);
    }
    i.addEventListener("click", () => l(o)), i.addEventListener("keydown", (p) => {
      const g = p.key, k = y.matches ? "ArrowDown" : "ArrowRight", C = y.matches ? "ArrowUp" : "ArrowLeft";
      if (![k, C, "Home", "End"].includes(g)) return;
      p.preventDefault();
      const A = g === "Home" ? 0 : g === "End" ? s.length - 1 : (o + (g === k ? 1 : -1) + s.length) % s.length;
      l(A), s[A].focus({ preventScroll: !0 });
    });
  });
  function c(i) {
    const o = Ge(i);
    o >= 0 && q(o);
  }
  const x = Ge(location.hash.slice(1));
  return q(Math.max(0, x)), v(), c;
}
const Kt = [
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
], dt = Kt.flatMap((e) => e.results), Aa = new Intl.NumberFormat("en-US", {
  signDisplay: "always",
  minimumFractionDigits: 1,
  maximumFractionDigits: 1
});
function Xe(e) {
  const t = dt.reduce((a, s) => {
    const [n, r] = s[e], d = Number(r) - Number(n);
    return a + (e === 1 ? d : d / Number(n) * 100);
  }, 0) / dt.length;
  return `${Aa.format(t).replace("-", "−")}${e === 1 ? " pp" : "%"}`;
}
const Ea = {
  title: "Simulation",
  numbers: [
    [Xe(2), "Input tokens"],
    [Xe(3), "Latency"],
    [Xe(1), "Success rate"]
  ],
  note: `Equal-weight averages of per-setting changes for SKIM-Zero vs. Full History across all ${dt.length} settings in Table 1.`
}, _e = ["Success rate (%)", "Input tokens (k)", "Wall-clock latency (s)"];
function Ra([e, t, a], s) {
  const n = s === 0 ? Number(t) - Number(e) : Number(e) - Number(t);
  return `<td>${n <= 0 ? `<strong>${e}</strong>` : e}</td>
    <td class="simulation-skim">${n >= 0 ? `<strong>${t}</strong>` : t}${a ? `<small class="simulation-change${n < 0 ? " is-decrease" : ""}">${a}</small>` : ""}</td>`;
}
const La = `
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
        ${Kt.map(({ benchmark: e, name: t, results: a }) => `<tbody>
          <tr class="simulation-suite"><th scope="rowgroup" colspan="7"><span class="simulation-suite-label"><strong>${e}</strong> · ${t}</span></th></tr>
          ${a.map(([s, ...n]) => `<tr><th scope="row">${s}</th>${n.map(Ra).join("")}</tr>`).join("")}
        </tbody>`).join("")}
      </table>
    </div>
  </section>`, Pe = 16, Te = 14, Pa = Pe * Te;
function Ta(e) {
  const t = /* @__PURE__ */ new Map(), a = window.matchMedia("(prefers-reduced-motion: reduce)"), s = e.querySelector(".pixel-grid");
  let n = 0;
  return (r, d, m) => {
    var u;
    const w = Math.min(Pa, Math.floor(r / d));
    e.dataset.blocks = String(w), (!m || a.matches) && s.getAnimations({ subtree: !0 }).forEach((f) => f.cancel());
    for (let f = n - 1; f >= w; f--)
      (u = t.get(f)) == null || u.remove(), t.delete(f);
    const y = s.clientHeight;
    for (let f = n; f < w; f++) {
      const b = document.createElement("span"), S = Math.floor(f / Pe), v = f % Pe, $ = (S % 2 ? Pe - 1 - v : v) + 1;
      b.className = "pixel-grain", b.style.gridArea = `${Te - S} / ${$}`, s.append(b), t.set(f, b), m && !a.matches && b.animate([
        { translate: `0 ${-y * (Te - S) / Te}px`, opacity: 0 },
        { opacity: 1, offset: 0.25 },
        { translate: "0 0", opacity: 1 }
      ], { duration: 300 + f % 3 * 24, delay: Math.min(110, (f - n) * 12), easing: "cubic-bezier(.56,.16,.85,.55)", fill: "backwards" });
    }
    n = w;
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
function Ia(e) {
  return [2, 4, 6].filter((t) => e >= t + xe).length;
}
const Ie = ["Full History", "Sliding Window", "SKIM"], xt = 7, ge = se.map((e, t) => ({
  title: e.name,
  detail: e.memory,
  focus: [[25, 16], [40, 70], [68, 48], [49, 77], [75, 61], [57, 44], [79, 75], [72, 61], [63, 58]][t]
}));
function De(e, t, a, s = 3) {
  return a > t ? "pending" : a === t ? "current" : e === 0 || e === 1 && a > t - s || e === 2 && se[a].key ? "kept" : "dropped";
}
const Fa = { pending: "Upcoming", current: "Current", kept: "Retained", dropped: "Dropped" };
function ja(e, t, a) {
  const n = [...e.querySelector("#memory-flow").querySelectorAll("[data-flow-method]")].map((f) => ({
    strategy: Number(f.dataset.flowMethod),
    board: f.querySelector(".memory-flow-board"),
    count: f.querySelector(".memory-flow-count"),
    stack: f.querySelector(".memory-flow-stack"),
    deck: f.querySelector(".memory-flow-deck"),
    states: [],
    records: [...f.querySelectorAll("[data-flow-record]")].map((b, S) => {
      const v = b.querySelector("img");
      return v.src = t[S].thumbnail, { element: b, image: v, canvas: b.querySelector("canvas") };
    })
  }));
  let r = -1, d = 3, m = !1, w = 0;
  function y(f) {
    if (!f.length) return;
    function b() {
      f.forEach(({ element: $, canvas: q }) => {
        q.hidden = !0, $.classList.remove("is-dissolving");
      });
    }
    const S = performance.now();
    f.forEach(({ element: $, image: q, canvas: c }) => {
      $.classList.add("is-dissolving"), Fe(c, q, 0), c.hidden = !1;
    });
    function v($) {
      const q = ($ - S) / 920;
      if (q >= 1 || a.paused) {
        b();
        return;
      }
      f.forEach(({ image: c, canvas: x }) => Fe(x, c, q)), w = requestAnimationFrame(v);
    }
    w = requestAnimationFrame(v);
  }
  function u(f, b, S) {
    f.stack.hidden = !1;
    const v = f.deck.getBoundingClientRect();
    f.deck.replaceChildren(...b.map(($, q) => {
      const c = document.createElement("img");
      c.className = "memory-flow-layer", c.src = t[$].thumbnail, c.alt = "", c.dataset.stackRecord = String($);
      const x = q - (b.length - 1) / 2, i = q === 0 ? 0 : (q % 2 === 0 ? -1 : 1) * (2 + q * 0.45);
      if (c.style.setProperty("--pile-rest", `translate(${x * 8}px, ${x * 4}px) rotate(${i}deg)`), c.style.setProperty("--pile-layer", String(b.length - q)), S && v.width > 0) {
        const o = f.records[$].image.getBoundingClientRect();
        c.style.setProperty("--pile-start", `translate(${o.left - v.left}px, ${o.top - v.top}px) scale(${o.width / v.width})`), c.style.setProperty("--pile-delay", `${q * 65}ms`), c.classList.add("memory-flow-layer-in");
      }
      return c;
    }));
  }
  return (f, b, S) => {
    if (r === f && d === b && m === S) return;
    cancelAnimationFrame(w);
    const v = !S && f === r + 1 && b === d, $ = S && !m;
    r = f, d = b, m = S;
    const q = [];
    n.forEach((c) => {
      const x = c.board.getBoundingClientRect(), i = !a.paused && x.bottom > 0 && x.top < innerHeight, o = c.records.map((p, g) => De(c.strategy, r, g, d)), l = o.flatMap((p, g) => p === "kept" || p === "current" ? [g] : []);
      i && v && q.push(...c.records.filter(({ image: p }, g) => o[g] === "dropped" && (c.states[g] === "kept" || c.states[g] === "current") && p.complete && p.naturalWidth > 0)), c.records.forEach(({ element: p, canvas: g }, k) => {
        const C = o[k];
        p.dataset.state = C, p.setAttribute("aria-label", `${ge[k].title} · ${(k * 3.6).toFixed(1)} s · ${Fa[C]}`), p.classList.remove("is-dissolving"), g.hidden = !0;
      }), c.states = o, c.count.textContent = m ? `${l.length} / ${c.records.length} in final stack` : `${l.length} / ${r + 1} in context`, m ? u(c, l, i && $) : (c.stack.hidden = !0, c.deck.replaceChildren()), c.board.dataset.phase = m ? "stack" : "timeline";
    }), y(q);
  };
}
const Vt = ["#ad73ff", "#ff55c8", "#43eaff"], Ba = [0, 3, 5, 7, 9, 12, 14, 16, 19], Oa = [0, 3, 19], Ha = "./assets/replays/libero/selection-frames.jpg", Mt = Array.from({ length: 40 }, (e, t) => ({
  column: t % 8,
  row: Math.floor(t / 8)
})), Yt = (e) => Math.max(0, Math.min(1, e)), Me = (e) => {
  const t = Yt(e);
  return t * t * (3 - 2 * t);
}, ve = (e) => {
  const t = Math.sin(e * 127.1 + 311.7) * 43758.5453;
  return t - Math.floor(t);
}, $e = (e, t, a) => e + (t - e) * a;
function Ut({ x: e, y: t, width: a, height: s }, n) {
  return Array.from({ length: n }, (r, d) => {
    const m = d / n * (a + s) * 2;
    return m < a ? { x: e + m, y: t } : m < a + s ? { x: e + a, y: t + m - a } : m < a * 2 + s ? { x: e + a * 2 + s - m, y: t + s } : { x: e, y: t + (a + s) * 2 - m };
  });
}
const ut = Vt.map((e, t) => ({ x: 92 + t * 254, y: 480 - t * 146, width: 224, height: 140 })), Na = ut.map((e) => Ut(e, 180)), Ct = Array.from({ length: 20 }, (e, t) => {
  const a = Ba.indexOf(t), s = a % 3, n = { x: 76 + t % 4 * 216, y: 86 + Math.floor(t / 4) * 116, width: 144, height: 90 }, r = Ut(n, 60);
  return {
    index: t,
    frame: n,
    group: s,
    delay: ve(t + 8) * 0.12,
    pixels: r.map((d, m) => ({
      ...d,
      target: a < 0 ? d : Na[s][Math.floor(a / 3) * r.length + m],
      driftX: (ve(t * r.length + m + 1) - 0.4) * 180,
      driftY: 36 + ve(t * r.length + m + 2) * 180,
      delay: ve(t * r.length + m + 3) * 0.08
    }))
  };
});
function za(e, t, a, s, n) {
  const { index: r, frame: d, group: m } = a, w = r % 5 * 160, y = Math.floor(r / 5) * 100, u = Me((s - 0.4 - a.delay * 0.4) / 0.4), f = m >= 0, b = Oa[m] === r;
  if (n === 1 || u === 1 && !b) return;
  const S = f ? u : n;
  if (S === 0 || u === 1 && b) {
    const { x: q, y: c, width: x, height: i } = S === 0 ? d : ut[m];
    e.globalAlpha = 1, e.drawImage(t, w, y, 160, 100, q, c, x, i);
    return;
  }
  const v = ut[m] ?? d, $ = Math.sin(u * Math.PI);
  e.globalAlpha = f ? b ? 1 : 1 - u : 1 - n, Mt.forEach(({ column: q, row: c }, x) => {
    const i = r * Mt.length + x, o = d.x + q * d.width / 8, l = d.y + c * d.height / 5, p = v.x + (b ? q * v.width / 8 : v.width / 2), g = v.y + (b ? c * v.height / 5 : v.height / 2), k = f ? $ : n, C = (ve(i + 1) - 0.5) * 160 * k, A = (40 + ve(i + 2) * 140) * k, O = 1 - (f && b ? $ * 0.5 : S * 0.85), B = $e(d.width, v.width, u) / 8 * O, F = $e(d.height, v.height, u) / 5 * O;
    e.drawImage(
      t,
      w + q * 20,
      y + c * 20,
      20,
      20,
      Math.round($e(o, p, u) + C),
      Math.round($e(l, g, u) - A),
      B,
      F
    );
  });
}
function Wa(e, t) {
  const a = e.querySelector(".method-scroll"), s = a.querySelector(".method-sticky"), n = a.querySelector(".record-selection canvas"), r = n.getContext("2d");
  if (!r) return;
  const d = new Image();
  let m = -1;
  const w = (y) => {
    r.clearRect(0, 0, n.width, n.height);
    const u = Me((y - 0.08) / 0.2);
    if (d.naturalWidth)
      for (const f of Ct) {
        const b = f.group < 0 ? Me((y - 0.14 - f.delay) / 0.24) : 0;
        za(r, d, f, y, b);
      }
    for (const f of Ct) {
      const b = f.group >= 0, S = b ? 0 : Me((y - 0.14 - f.delay) / 0.24);
      if (S !== 1) {
        r.fillStyle = b ? Vt[f.group] : "#7a739f";
        for (const v of f.pixels) {
          const $ = Me((y - 0.4 - v.delay) / 0.42), q = Math.sin($ * Math.PI), c = $e(v.x, v.target.x, $) + v.driftX * (b ? q * 0.6 : S), x = $e(v.y, v.target.y, $) - v.driftY * (b ? q : S), i = b ? 0.6 + u * 0.4 : (1 - S) * 0.65, o = b ? 2.8 + $ * 0.6 : 3.4 * (1 - S * 0.7);
          r.globalAlpha = i * 0.12, r.fillRect(Math.round(c) - 2, Math.round(x) - 2, o + 4, o + 4), r.globalAlpha = i, r.fillRect(Math.round(c), Math.round(x), o, o);
        }
      }
    }
    r.globalAlpha = 1, n.dataset.progress = y.toFixed(3);
  };
  d.addEventListener("load", () => {
    m >= 0 && w(m);
  }, { once: !0 }), d.src = Ha, t.watch(a, () => {
    if (t.paused && !t.reduced && m >= 0) return;
    const y = Number.parseFloat(getComputedStyle(s).top) || 0, u = Math.max(1, a.offsetHeight - s.offsetHeight), f = t.reduced ? 1 : Yt((y - a.getBoundingClientRect().top) / u);
    f !== m && w(f), m = f;
  });
}
const Ke = (e, t = 0, a = 1) => Math.max(t, Math.min(a, e)), Da = (e) => {
  const t = Ke(e);
  return t * t * (3 - 2 * t);
};
function Ka(e) {
  var S;
  const t = matchMedia("(prefers-reduced-motion: reduce)"), a = e.querySelector("#motion-toggle"), s = /* @__PURE__ */ new Map();
  let n = !1, r = 0, d = 0, m = 0;
  function w(v) {
    r = 0;
    const $ = d ? Math.min(0.08, (v - d) / 1e3) : 0;
    if (d && v - d < 32 && !y()) {
      r = requestAnimationFrame(w);
      return;
    }
    d = v, y() || (m += $), s.forEach((q) => {
      q.visible && q.draw(m, y() ? 0 : $);
    }), !y() && [...s.values()].some((q) => q.visible) && (r = requestAnimationFrame(w));
  }
  function y() {
    return n || t.matches || document.hidden || !b;
  }
  function u() {
    r || (d = 0, r = requestAnimationFrame(w));
  }
  function f() {
    e.dataset.motion = y() ? "paused" : "running", a.textContent = n ? "Resume motion" : t.matches || !b ? "Motion reduced" : "Pause motion", a.setAttribute("aria-pressed", String(n || t.matches || !b)), a.disabled = t.matches || !b, u();
  }
  const b = typeof IntersectionObserver > "u" ? null : new IntersectionObserver((v) => {
    v.forEach(($) => {
      const q = s.get($.target);
      q && (q.visible = $.isIntersecting);
    }), u();
  }, { rootMargin: "60px 0px" });
  return a.addEventListener("click", () => {
    n = !n, f();
  }), (S = t.addEventListener) == null || S.call(t, "change", f), document.addEventListener("visibilitychange", f), f(), {
    get reduced() {
      return t.matches || !b;
    },
    get paused() {
      return y();
    },
    refresh: u,
    watch(v, $) {
      s.set(v, { draw: $, visible: !b }), b == null || b.observe(v), $(m, 0);
    }
  };
}
function Va(e, t) {
  const a = (s) => {
    const n = Math.sin(s * 127.1 + 311.7) * 43758.5453;
    return n - Math.floor(n);
  };
  ["context", "results"].forEach((s) => {
    const n = e.querySelector(`#${s} .section-head`), r = document.createElement("canvas");
    r.width = 360, r.height = 240, r.className = "particle-glyph", r.setAttribute("aria-hidden", "true"), n.append(r), n.classList.add("has-glyph");
    const d = document.createElement("canvas");
    d.width = 60, d.height = 40;
    const m = d.getContext("2d");
    m.strokeStyle = "#fff", m.fillStyle = "#fff", m.lineWidth = 2, [10, 23, 36, 49].forEach((S, v) => m.fillRect(S, 32 - (v + 1) * 6, 6, (v + 1) * 6)), m.fillRect(7, 34, 50, 1);
    const w = m.getImageData(0, 0, 60, 40).data, y = [];
    for (let S = 0; S < 40; S++) for (let v = 0; v < 60; v++) {
      if (w[(S * 60 + v) * 4 + 3] < 100) continue;
      const $ = S * 60 + v, q = Math.sqrt(-2 * Math.log(Math.max(1e-4, a($ + 1)))) * 90, c = a($ + 2) * Math.PI * 2;
      y.push({ x: v * 6, y: S * 6, x0: 180 + Math.cos(c) * q, y0: 120 + Math.sin(c) * q, delay: a($ + 3) * 0.24 });
    }
    const u = r.getContext("2d"), f = getComputedStyle(n).getPropertyValue("--ink").trim() || "#eef0ff";
    let b = 0;
    t.watch(n, (S, v) => {
      const $ = r.getBoundingClientRect().top, q = t.reduced ? 1 : Ke((innerHeight * 0.95 - $) / Math.max(1, innerHeight * 0.6));
      b += (q - b) * (v ? 1 - Math.exp(-v / 0.14) : 1), u.clearRect(0, 0, 360, 240), u.fillStyle = f;
      for (let c = 0; c < 180; c++) {
        const x = a(c + Math.floor(S * 2) * 53);
        x < 0.65 || (u.globalAlpha = (0.08 + x * 0.1) * (1 - b * 0.6), u.fillRect(Math.floor(a(c) * 60) * 6, Math.floor(a(c + 9) * 40) * 6, 3, 3));
      }
      y.forEach((c, x) => {
        const i = Da((b - c.delay) / (1 - c.delay)), o = c.x0 + (c.x - c.x0) * i, l = c.y0 + (c.y - c.y0) * i;
        u.fillStyle = x % 11 === 0 ? "#0f9d87" : f, u.globalAlpha = 0.35 + i * 0.6, u.fillRect(o, l, 1.5 + i * 2, 1.5 + i * 2), i > 0 && i < 0.95 && (u.strokeStyle = "#0f9d87", u.globalAlpha = 0.1 * Math.sin(i * Math.PI), u.beginPath(), u.moveTo(c.x0, c.y0), u.lineTo(o, l), u.stroke());
      }), u.globalAlpha = 1, r.dataset.progress = b.toFixed(2);
    });
  });
}
function Ya(e, t) {
  if (typeof IntersectionObserver > "u") return;
  const a = new IntersectionObserver((s) => s.forEach((n) => {
    n.isIntersecting && (n.target.classList.add("is-revealed"), a.unobserve(n.target), n.target.matches(".results") && n.target.querySelectorAll("dd").forEach((r) => {
      const d = r.textContent, m = d.match(/^([−+]?)(\d+(?:\.\d+)?)(.*)$/);
      if (!m || d.includes("→") || t.reduced || t.paused) return;
      const w = performance.now(), y = m[2].includes(".") ? 1 : 0;
      function u(f) {
        const b = t.paused ? 1 : Ke((f - w) / 1100);
        r.textContent = m[1] + (Number(m[2]) * (1 - Math.pow(1 - b, 3))).toFixed(y) + m[3], b < 1 ? requestAnimationFrame(u) : r.textContent = d;
      }
      requestAnimationFrame(u);
    }));
  }), { threshold: 0.16 });
  e.querySelectorAll(".section-head h2, .results").forEach((s) => {
    if (s.matches("h2")) {
      const n = s.textContent.match(/[^.]+\.?/g) ?? [];
      s.textContent = "", n.forEach((r, d) => {
        const m = document.createElement("span");
        m.className = "reveal-line";
        const w = document.createElement("span");
        w.textContent = r.trim() + " ", w.style.setProperty("--line-index", String(d)), m.append(w), s.append(m);
      });
    }
    s.classList.add("scroll-reveal"), a.observe(s);
  });
}
function Ua(e, t) {
  const a = Ka(e);
  ua(e, a), Va(e, a), Wa(e, a), Ya(e, a);
  const s = ja(e, t, a), n = e.querySelector("#memory-image"), r = e.querySelector("#memory-glitch"), d = r.getContext("2d");
  let m = 0, w = -1;
  return n.addEventListener("load", () => {
    if (cancelAnimationFrame(m), a.reduced || a.paused) {
      r.hidden = !0;
      return;
    }
    const y = document.createElement("canvas");
    y.width = 820, y.height = 420;
    const u = y.getContext("2d");
    u.filter = "grayscale(.85) contrast(1.3) brightness(1.2)", u.drawImage(n, 0, 0, 820, 420);
    const f = u.getImageData(0, 0, 820, 420), b = new Uint8ClampedArray(f.data);
    for (let $ = 0; $ < 420; $++) for (let q = 0; q < 820; q++) {
      const c = ($ * 820 + q) * 4, x = ($ * 820 + Math.min(819, q + 4)) * 4, i = ($ * 820 + Math.max(0, q - 4)) * 4;
      f.data[c] = b[x], f.data[c + 2] = b[i + 2];
    }
    u.putImageData(f, 0, 0);
    const S = performance.now();
    r.hidden = !1;
    function v($) {
      const q = Ke(($ - S) / 650);
      d.clearRect(0, 0, 820, 420), d.globalAlpha = 1 - q;
      for (let c = 0; c < 420; c += 14) {
        const x = Math.sin(c * 3.1 + $ * 0.07) * 22 * (1 - q);
        d.drawImage(y, 0, c, 820, Math.min(14, 420 - c), x, c, 820, Math.min(14, 420 - c)), d.fillStyle = c % 28 === 0 ? "#7fe9d622" : "#14c9a822", d.fillRect(x, c, 820, 1);
      }
      q < 1 && !a.paused ? m = requestAnimationFrame(v) : (r.hidden = !0, d.globalAlpha = 1);
    }
    m = requestAnimationFrame(v);
  }), {
    memoryChanged(y) {
      if (y === w) return;
      w = y;
      const u = n.parentElement;
      u.classList.remove("memory-pop"), u.offsetWidth, u.classList.add("memory-pop");
    },
    syncReplay(y, u, f) {
      s(y, u, f);
    }
  };
}
function Re([e, t, a]) {
  return [412 + 118 * e + 63 * a, 291 + 15 * e + 48 * a - 109 * t, a];
}
function Ga(e, t, a, s) {
  const n = Math.round(t * s), r = Math.round(a * s), d = e.createImageData(n, r), m = new Uint32Array(d.data.buffer), w = new Float32Array(m.length), y = [], u = [], f = /* @__PURE__ */ new Map();
  function b() {
    w.fill(-1 / 0), m.fill(4278912261), y.length = 0, u.length = 0;
  }
  function S(o, l, p, g) {
    const k = Math.max(0, Math.floor(Math.min(o[0], l[0], p[0]))), C = Math.max(0, Math.floor(Math.min(o[1], l[1], p[1]))), A = Math.min(n - 1, Math.ceil(Math.max(o[0], l[0], p[0]))), O = Math.min(r - 1, Math.ceil(Math.max(o[1], l[1], p[1]))), B = l[0] - o[0], F = l[1] - o[1], D = p[0] - o[0], P = p[1] - o[1], H = B * P - F * D;
    if (!(Math.abs(H) < 1e-3))
      for (let K = C; K <= O; K++) {
        const Y = K + 0.5 - o[1];
        let L = K * n + k;
        for (let W = k; W <= A; W++, L++) {
          const E = W + 0.5 - o[0], R = (E * P - Y * D) / H, T = (Y * B - E * F) / H;
          if (R < 0 || T < 0 || R + T > 1) continue;
          const N = o[2] + R * (l[2] - o[2]) + T * (p[2] - o[2]);
          N > w[L] && (w[L] = N, m[L] = g);
        }
      }
  }
  function v(o, l) {
    let p = f.get(l);
    if (p === void 0) {
      const k = Number.parseInt(l.slice(1), 16);
      p = 4278190080 | (k & 255) << 16 | k & 65280 | k >> 16, f.set(l, p);
    }
    const g = o.map((k) => {
      const [C, A, O] = Re(k);
      return [C * s, A * s, O];
    });
    for (let k = 1; k < g.length - 1; k++)
      S(g[0], g[k], g[k + 1], p);
  }
  function $(o, l, p) {
    const g = Math.floor(o * s), k = Math.floor(l * s);
    return g >= 0 && g < n && k >= 0 && k < r && p + 0.028 >= w[k * n + g];
  }
  function q(o, l, p = 1, g = !1) {
    y.push({ points: o, tone: l, thickness: p, dashed: g });
  }
  function c(o, l, p) {
    u.push({ text: o, position: l, tone: p });
  }
  function x() {
    e.putImageData(d, 0, 0), e.lineCap = "round", e.lineJoin = "round";
    for (const { points: o, tone: l, thickness: p, dashed: g } of y) {
      const k = o.map(Re);
      e.beginPath();
      let C = !1, A = 0;
      for (let O = 1; O < k.length; O++) {
        const [B, F, D] = k[O - 1], [P, H, K] = k[O], Y = Math.hypot(P - B, H - F), L = Math.max(1, Math.ceil(Y * 1.35));
        for (let W = 0; W <= L; W++) {
          const E = W / L, R = B + (P - B) * E, T = F + (H - F) * E;
          (!g || (A + E * Y) % 9 < 4) && $(R, T, D + (K - D) * E) ? (C ? e.lineTo(R, T) : e.moveTo(R, T), C = !0) : C = !1;
        }
        A += Y;
      }
      e.strokeStyle = l, e.lineWidth = p, e.stroke();
    }
    e.font = '600 13px "IBM Plex Mono", monospace';
    for (const { text: o, position: l, tone: p } of u) {
      const [g, k, C] = Re(l);
      $(g, k, C) && (e.fillStyle = p, e.fillText(o, g, k));
    }
  }
  function i(o) {
    return $(...Re(o));
  }
  return { begin: b, surface: v, stroke: q, label: c, finish: x, pointVisible: i };
}
const ee = [-1.84, 0.56, -0.41], Ze = [-1.14, 0.7, 0.39], ue = {
  A: [1.5, 0, -0.98],
  B: [1.74, 0, 0.08],
  C: [1.45, 0, 1.18]
}, Je = { w: 0.34, d: 0.32, h: 0.055 }, Qe = 0.028, At = 0.072, et = 0.212, Xa = 0.249, Et = {
  ring: [-0.78, 0, 0.92],
  cube: [0.12, 0, 1.18],
  cylinder: [0.5, 0, -0.55]
}, tt = {
  ring: [ue.A[0], Qe, ue.A[2]],
  cube: [ue.B[0], Qe, ue.B[2]],
  cylinder: [ue.C[0], Qe, ue.C[2]]
}, z = {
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
}, Gt = (e, t, a) => [
  e[0] + (t[0] - e[0]) * a,
  e[1] + (t[1] - e[1]) * a,
  e[2] + (t[2] - e[2]) * a
], V = ([e, t, a], s) => [e, t + s, a];
function Rt(e, t, a, s) {
  const n = fe((a - 0.18) / 0.64), r = Math.min(fe(a / 0.22), fe((1 - a) / 0.22));
  return V(Gt(e, t, n), s * r);
}
const pt = [
  { part: "ring", handle: 0.16 },
  { part: "cube", handle: 0.27 },
  { part: "cylinder", handle: 0.3 }
];
function _a(e) {
  const t = Math.min(se.length - 1, Math.floor(e)), a = Math.min(1, e - t), s = { ...Et };
  let n = Ze, r, d = !1;
  const m = 0.55, w = 0.46;
  pt.forEach(({ part: u, handle: f }, b) => {
    const S = b * 2 + 1, v = S + 1, $ = Et[u], q = tt[u], c = pt[b - 1], x = c ? V(tt[c.part], c.handle + 0.24) : Ze;
    if (t === S)
      r = u, a < m ? n = Rt(x, V($, f), a / m, 0.14) : (s[u] = V($, w * fe((a - m) / (1 - m))), n = V(s[u], f), d = !0);
    else if (t === v) {
      r = u;
      const i = Math.min(1, a / xe), [o, , l] = Gt($, q, fe(i / 0.72));
      s[u] = [o, w + (q[1] - w) * fe((i - 0.65) / 0.35), l], d = a < xe, n = V(s[u], f + (d ? 0 : 0.24 * fe((a - xe) / (1 - xe))));
    } else t > v && (s[u] = q);
  });
  const y = V(tt.cylinder, 0.54);
  return t === 7 && (n = y), t === 8 && (n = Rt(y, Ze, a, 0.16)), { tip: n, objects: s, activePart: r, closed: d };
}
function Xt(e, t = window.devicePixelRatio) {
  const a = Math.min(2, Math.max(1, t));
  e.width = Math.round(Be * a), e.height = Math.round(Oe * a);
  const s = e.getContext("2d");
  if (!s) return (c) => !1;
  const n = s;
  n.scale(a, a);
  const r = Ga(n, Be, Oe, a), { stroke: d, label: m } = r;
  function w(c, x, i = z.panel) {
    r.surface(c, i), d([...c, c[0]], x, 1.15);
  }
  function y([c, x, i], o) {
    return Array.from({ length: 24 }, (l, p) => {
      const g = p * Math.PI / 12;
      return [c + o * Math.cos(g), x, i + o * Math.sin(g)];
    });
  }
  function u(c, x, i) {
    const o = y(c, x);
    d([...o, o[0]], i, 1.25);
  }
  function f([c, x, i], o, l) {
    return [[c - o, x, i - l], [c + o, x, i - l], [c + o, x, i + l], [c - o, x, i + l]];
  }
  function b(c, x, i, o, l, p = !1) {
    const g = f(c, x, i), k = g.map((C) => V(C, o));
    p ? w(g, l, "#0b0b16") : w(k, l);
    for (let C = 0; C < 4; C++) {
      const A = (C + 1) % 4;
      w([g[C], g[A], k[A], k[C]], l);
    }
  }
  function S(c, x) {
    const i = y(c, 0.145), o = y(V(c, At), 0.145), l = y(V(c, At), 0.078), p = y(c, 0.078);
    for (let g = 0; g < o.length; g++) {
      const k = (g + 1) % o.length;
      r.surface([o[g], o[k], l[k], l[g]], "#1d1934"), r.surface([i[g], i[k], o[k], o[g]], z.panel), r.surface([p[g], p[k], l[k], l[g]], z.panel);
    }
    for (const g of [i, o, l]) d([...g, g[0]], x, 1.3);
  }
  function v(c, x) {
    const i = y(c, 0.106), o = y(V(c, Xa), 0.106);
    w(o, x, "#1d1934");
    for (let l = 0; l < o.length; l++) {
      const p = (l + 1) % o.length;
      r.surface([i[l], i[p], o[p], o[l]], z.panel);
    }
    d([...i, i[0]], x, 1.25);
    for (const l of [0, 12]) d([i[l], o[l]], x);
  }
  function $(c, x, i) {
    w([
      V(c, i),
      V(x, i),
      V(x, -i),
      V(c, -i)
    ], z.line);
  }
  function q(c, x) {
    const i = y(c, x);
    w(i, z.line, "#11111f");
  }
  return (c) => {
    var D;
    const { tip: x, objects: i, activePart: o, closed: l } = _a(c);
    r.begin();
    for (let P = -6; P <= 5; P++) d([[P * 0.38, 0, -1.68], [P * 0.38, 0, 1.56]], z.grid);
    for (let P = -4; P <= 3; P++) d([[-2.28, 0, P * 0.4], [2.08, 0, P * 0.4]], z.grid);
    const p = f([-0.1, 0, -0.06], 2.18, 1.62);
    d([...p, p[0]], z.dim);
    for (const [P, H] of Object.entries(ue)) {
      const K = o !== void 0 && o === ((D = pt[["A", "B", "C"].indexOf(P)]) == null ? void 0 : D.part);
      b(H, Je.w, Je.d, Je.h, K ? z.dimAccent : z.dim, !0), m(P, [H[0] + 0.4, 0.16, H[2]], K ? z.accent : z.line);
    }
    S(i.ring, o === "ring" ? z.accent : z.pale), b(i.cube, et / 2, et / 2, et, o === "cube" ? z.accent : z.pale), v(i.cylinder, o === "cylinder" ? z.accent : z.pale);
    const g = [ee[0] + (x[0] - ee[0]) * 0.47, 1.46 - 0.09 * x[0], -0.47], k = V(x, 0.16);
    b([ee[0], 0, ee[2]], 0.3, 0.22, 0.15, z.dim), u([ee[0], 0.16, ee[2]], 0.21, z.line), $([ee[0], 0.16, ee[2]], ee, 0.08), $(ee, g, 0.085), $(g, k, 0.057), q(ee, 0.082), q(g, 0.069), q(k, 0.049), d([k, x], z.line, 1.4);
    const C = l ? o === "ring" ? 0.15 : 0.112 : 0.205, [A, O, B] = x, F = [[A - C, O, B], [A + C, O, B]];
    d(F, z.pale, 1.4);
    for (const P of F)
      d([P, V(P, -0.12)], l ? z.accent : z.line, 1.65);
    r.finish();
  };
}
const I = document.querySelector("#app");
if (!I) throw new Error("Missing #app root element.");
const Za = se.length - 1, le = 100, te = se.length * le, He = 3600, _t = (e) => (e * He / 1e3).toFixed(1), Zt = { pending: "Pending", current: "Current", kept: "Available", dropped: "Dropped" }, Ja = [
  Ea,
  { title: "Real world", numbers: [["−71.9%", "Input tokens"], ["−52.5%", "Latency"], ["69.7% → 85.0%", "Success rate"]] }
], Qa = {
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
    ${da}
    <details class="glance-details"><summary>Optional: tabletop action walkthrough</summary>
    <div class="timeline panel">
      <div class="tabletop-player" aria-label="Illustrative tabletop replay">
        <div class="timeline-row">
          <button id="play-stage" class="button primary play" type="button" data-play-timeline aria-label="Play timeline">▶ Play</button>
          <label class="timeline-scrubber" for="stage-range">
            <span>Replay position</span>
            <span class="counter" id="replay-time" aria-hidden="true"></span>
            <input id="stage-range" type="range" data-timeline-position min="0" max="${te}" value="0" aria-label="Replay position">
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
            <input id="flow-position" type="range" data-timeline-position min="0" max="${te}" value="0" aria-label="Memory replay position">
          </label>
          <label class="window-control" for="window-size"><span>Sliding Window retention</span><output id="window-value">3 records</output><input id="window-size" type="range" min="1" max="6" value="3"></label>
        </div>
        <div class="memory-flow-methods">
          ${Ie.map((e, t) => `<section class="memory-flow-method" data-flow-method="${t}" aria-labelledby="flow-method-${t}">
            <header><h4 id="flow-method-${t}">${e}</h4><span class="memory-flow-count" role="status"></span></header>
            <div class="memory-flow-board" data-phase="timeline">
              <ol class="memory-flow-grid" aria-label="${e} keyframes in chronological order">
                ${ge.map((a, s) => `<li class="memory-flow-record" data-flow-record="${s}">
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
            <tbody>${Ie.map((e, t) => `
              <tr data-lane="${t}">
                <th scope="row">${e}</th>
                ${ge.map(() => '<td class="memory-cell"></td>').join("")}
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
  ${Ma}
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
    <div class="grid two">${Ja.map((e) => `
      <article class="panel results"><h3>${e.title}</h3>
        <dl>${e.numbers.map(([t, a]) => `<div><dt>${a}</dt><dd>${t}</dd></div>`).join("")}</dl>
        ${e.note ? `<p>${e.note}</p>` : ""}
      </article>`).join("")}
    </div>
    ${La}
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
const en = I.querySelector("#tabletop-canvas"), tn = Xt(en), Lt = I.querySelector("#robot-action"), Pt = I.querySelector("#robot-memory"), Tt = I.querySelector("#sort-count"), an = I.querySelector("#memory-stage"), at = I.querySelector("#memory-image"), nt = I.querySelector("#frame-focus"), nn = I.querySelector("#frame-time"), sn = I.querySelector("#frame-title"), on = I.querySelector("#frame-detail"), rn = I.querySelector("#memory-status"), ft = I.querySelectorAll("[data-frame]"), ln = I.querySelectorAll("[data-lane]"), oe = document.createElement("canvas"), cn = Xt(oe, 1), be = oe.getContext("2d"), Ne = ge.map((e, t) => {
  var w;
  cn(t), t === 0 && be && (be.fillStyle = "#10101e", be.fillRect(42, 36, 327, 56), be.font = "600 15px monospace", be.fillStyle = "#7fe9d6", be.fillText("Ring → A · Cube → B · Cylinder → C", 54, 70));
  const a = oe.toDataURL(), s = document.createElement("canvas");
  s.width = 208, s.height = 122;
  const n = Math.round(oe.width * 0.46), r = Math.round(n * s.height / s.width), d = Math.max(0, Math.min(oe.width - n, oe.width * e.focus[0] / 100 - n / 2)), m = Math.max(0, Math.min(oe.height - r, oe.height * e.focus[1] / 100 - r / 2));
  return (w = s.getContext("2d")) == null || w.drawImage(oe, d, m, n, r, 0, 0, s.width, s.height), { full: a, thumbnail: s.toDataURL() };
}), gt = Ua(I, Ne);
let ce = 3;
function Jt(e, t) {
  const a = ge[e];
  at.src !== Ne[e].full && (at.src = Ne[e].full), at.alt = a.detail, nt.style.left = `${a.focus[0]}%`, nt.style.top = `${a.focus[1]}%`, nt.classList.toggle("rule-focus", e === 0), nn.textContent = `${_t(e)} s`, sn.textContent = a.title, on.textContent = a.detail, rn.innerHTML = Ie.map((s, n) => {
    const r = De(n, t, e, ce);
    return `<li data-state="${r}">${s} <strong>${Zt[r]}</strong></li>`;
  }).join(""), ft.forEach((s, n) => s.setAttribute("aria-pressed", String(n === e))), gt.memoryChanged(e);
}
function Qt(e) {
  an.textContent = `At ${_t(e)} s · ${se[e].name}` + (e >= xt ? " · The routing rule remains available to Full History and SKIM." : ""), ft.forEach((t, a) => {
    const s = a > e, n = t.querySelector("img");
    t.disabled = s, n.hidden = s, !s && !n.hasAttribute("src") && (n.src = Ne[a].thumbnail);
  }), ln.forEach((t, a) => {
    t.querySelectorAll("td").forEach((s, n) => {
      const r = De(a, e, n, ce);
      s.dataset.state = r, s.textContent = Zt[r];
    });
  }), Jt(e >= xt ? 0 : e, e);
}
const ea = I.querySelector(".demo-metrics"), ta = [...ea.querySelectorAll(".pixel-vessel")], dn = ta.map(Ta), un = ["Keeps the full history", "Keeps only recent records", "Keeps selected records"];
let It = "";
function aa(e, t) {
  if (ea.hidden) return;
  const a = `${e}:${ce}`;
  a !== It && (It = a, ta.forEach((s, n) => {
    var d;
    const r = ge.filter((m, w) => {
      const y = De(n, e, w, ce);
      return y === "kept" || y === "current";
    }).length;
    dn[n](16 + 20 * r, 1, t && ((d = I.querySelector("#motion-toggle")) == null ? void 0 : d.getAttribute("aria-pressed")) !== "true"), s.querySelector(".pixel-state").textContent = un[n];
  }));
}
const pn = I.querySelector("#comparison");
function na(e) {
  const { label: t, values: a, unit: s, reduction: n } = Qa[e];
  pn.innerHTML = `
    <p class="chart-summary"><strong>${n} lower</strong> <span>${t.toLowerCase()} with SKIM</span></p>
    ${a.map((r, d) => `
      <div class="bar-row">
        <span>${d === 0 ? "Full History" : "SKIM"}</span><strong>${r.toFixed(1)}${s}</strong>
        <div class="track" aria-hidden="true"><div class="bar ${d === 1 ? "skim-bar" : ""}" style="width:${r / Math.max(...a) * 100}%"></div></div>
      </div>`).join("")}`;
}
const mt = I.querySelectorAll("[data-timeline-position]"), yt = I.querySelectorAll("[data-play-timeline]"), mn = I.querySelectorAll("#replay-time, [data-replay-clock]"), st = I.querySelector("#full-replay"), Le = I.querySelector(".tabletop-player");
document.fullscreenEnabled && Le.requestFullscreen && (st.hidden = !1, st.addEventListener("click", () => {
  (document.fullscreenElement === Le ? document.exitFullscreen() : Le.requestFullscreen()).catch(() => {
  });
}), document.addEventListener("fullscreenchange", () => {
  st.setAttribute("aria-label", document.fullscreenElement === Le ? "Exit full screen" : "Full screen");
}));
const sa = window.matchMedia("(prefers-reduced-motion: reduce)");
let we = -1, Ae = 0, ye;
function ze(e) {
  Ae = e;
  const t = Math.min(Za, Math.floor(e / le)), a = String(Math.round(e));
  mt.forEach((u) => {
    u.value !== a && (u.value = a);
  });
  const s = Math.floor(e / le * He / 1e3), n = Math.floor(se.length * He / 1e3), r = `0:${String(s).padStart(2, "0")} / 0:${n}`, d = `${Ia(e / le)} / 3 sorted`;
  Tt.textContent !== d && (Tt.textContent = d), mn.forEach((u) => {
    u.textContent !== r && (u.textContent = r);
  });
  const m = sa.matches && e < te ? t : e / le;
  tn(m), gt.syncReplay(t, ce, e === te);
  const w = se[t].memory;
  Pt.textContent !== w && (Pt.textContent = w);
  const y = e === te ? "Complete · all three objects sorted" : se[t].action;
  aa(t, ye !== void 0), Lt.textContent !== y && (Lt.textContent = y), t !== we && (we = t, mt.forEach((u) => u.setAttribute("aria-valuetext", se[t].name)), Qt(t));
}
function We() {
  ye !== void 0 && window.cancelAnimationFrame(ye), ye = void 0;
  const e = Ae === te;
  yt.forEach((t) => {
    t.textContent = e ? "↻ Replay" : "▶ Play", t.setAttribute("aria-label", e ? "Replay timeline" : "Play timeline");
  });
}
function hn(e) {
  We(), ze(e);
}
function fn() {
  if (ye !== void 0) {
    We();
    return;
  }
  Ae === te && ze(0), yt.forEach((s) => {
    s.textContent = "Ⅱ Pause", s.setAttribute("aria-label", "Pause timeline");
  });
  const e = performance.now(), t = Ae;
  function a(s) {
    const n = Math.min(te, t + (s - e) * le / He);
    ze(sa.matches && n < te ? Math.floor(n / le) * le : n), n === te ? We() : ye = window.requestAnimationFrame(a);
  }
  ye = window.requestAnimationFrame(a);
}
yt.forEach((e) => e.addEventListener("click", fn));
mt.forEach((e) => e.addEventListener("input", () => hn(e.valueAsNumber)));
ft.forEach((e, t) => e.addEventListener("click", () => {
  We(), Jt(t, we);
}));
const Ft = I.querySelectorAll("[data-metric]");
Ft.forEach((e) => e.addEventListener("click", () => {
  Ft.forEach((t) => t.setAttribute("aria-pressed", String(t === e))), na(e.dataset.metric === "latency" ? "latency" : "tokens");
}));
I.querySelector("#window-size").addEventListener("input", (e) => {
  ce = e.target.valueAsNumber, I.querySelector("#window-value").textContent = `${ce} records`, Qt(we), aa(we, !1), gt.syncReplay(we, ce, Ae === te);
});
const gn = Ca(I, bt);
ze(0);
na("tokens");
function bt() {
  var s, n;
  const e = location.hash.slice(1);
  gn(e);
  const t = document.getElementById(e);
  if (!t || !(I != null && I.contains(t))) return;
  const a = t.closest(".replay-information-dialog");
  a && !a.open && ((n = (s = a.parentElement) == null ? void 0 : s.querySelector("[data-information-open]")) == null || n.click());
  for (let r = t.parentElement; r && r !== I; r = r.parentElement)
    r instanceof HTMLDetailsElement && (r.open = !0);
  requestAnimationFrame(() => t.scrollIntoView({ behavior: "instant" }));
}
bt();
window.addEventListener("hashchange", bt);
