const Ce = ["Vision", "Plan", "Action", "Experience"], tt = [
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
], se = [
  { end: 6, label: "Navigate to the dock" },
  { end: 8, label: "Recover from misalignment" },
  { end: 11, label: "Verify the equipment state" },
  { end: 14, label: "Confirm the latch" },
  { end: 16, label: "Decide what to do next" }
];
function at([e, , t, a = 0, o = 0]) {
  return e === "Vision" || e === "Action" ? (t + a) / 2 : e === "Plan" ? (t + a + t * o) / 3 : t;
}
const oe = tt.map((e, t) => ({ id: t, modality: e[0], title: e[1], value: at(e) })), st = 0.6;
function nt(e, t = st) {
  const a = /* @__PURE__ */ new Set();
  for (const o of Ce) {
    const s = e.filter((u) => u.modality === o).sort((u, q) => q.value - u.value || q.id - u.id), r = s.reduce((u, q) => u + q.value, 0);
    let d = 0;
    for (const u of s)
      if (a.add(u.id), d += u.value, t < 1 && r > 0 && d >= r * t) break;
  }
  return a;
}
const ue = 2, le = 5.6, ot = 2.25, Te = 0.85, Pe = 0.22, ce = '<span class="observation-icon" aria-hidden="true"><i></i><i></i><i></i></span>', me = { Vision: "image", Plan: "text", Action: "action", Experience: "experience" }, rt = [
  { name: "Full", policy: "Keep every block" },
  { name: "Sliding Window", policy: "Keep the latest blocks" },
  { name: "SKIM", policy: "Select by score coverage" }
], it = `<div class="panel request-demo" data-playing="false">
  <header class="request-demo-head">
    <h3>Memory over time</h3>
    <div class="request-playback"><span data-request-pass></span><button class="button" type="button" data-request-play>Pause</button><button class="button" type="button" data-request-replay aria-label="Replay memory comparison">↻ Replay</button></div>
  </header>
  <div class="request-controls">
    <label>Model request <output data-request-number aria-live="off"></output><input aria-label="Model request" data-request type="range" min="1" max="${se.length}" value="1"></label>
    <label>Sliding Window size <output data-request-window-label aria-live="off"></output><input aria-label="Sliding Window size" data-request-window type="range" min="1" max="8" value="4"></label>
  </div>
  <p class="request-goal" data-request-goal></p>
  <div class="request-viewport">
    <div class="request-camera">
      <div class="request-collection">
        <div class="request-source"><span class="request-source-title">Incoming blocks</span><div class="request-emitter" aria-hidden="true">${ce}</div><span data-request-incoming></span></div>
        <section class="request-archive" aria-label="Accumulated memory pool">
          <header><h4>Memory pool</h4><span data-request-stored></span></header>
          <ol>${oe.map((e) => `<li data-archive-record="${e.id}" data-kind="${me[e.modality]}" data-stored="false" title="${e.id + 1} · ${e.modality} · ${e.title}">${ce}<span>${e.id + 1}</span></li>`).join("")}</ol>
        </section>
        <div class="request-transfers" aria-hidden="true">${oe.map((e) => `<span class="request-transfer" data-transfer="${e.id}" data-kind="${me[e.modality]}" hidden>${ce}<span>${e.id + 1}</span></span>`).join("")}</div>
      </div>
      <div class="request-routing"><span data-request-phase></span><span data-request-context></span></div>
      <div class="request-lanes">${rt.map((e, t) => `<section class="request-lane" data-method="${t}" aria-labelledby="request-method-${t}">
        <header><h4 id="request-method-${t}">${e.name}</h4><span data-request-coverage></span></header>
        <p class="request-policy">${e.policy}</p>
        <ol class="request-memory-pool" aria-label="${e.name} memory blocks in original order">${oe.map((a) => `<li data-record="${a.id}" data-block-number="${a.id + 1}" data-kind="${me[a.modality]}" data-status="pending"><div class="request-memory-block"><span class="request-block-head">${ce}<span>${a.id + 1}</span></span><strong>${a.title}</strong></div></li>`).join("")}</ol>
        <details><summary>Score coverage</summary><dl data-request-channels></dl></details>
      </section>`).join("")}</div>
    </div>
  </div>
  <div class="request-legend" aria-label="Memory block types">${Ce.map((e) => `<span data-kind="${me[e]}">${ce}${e}</span>`).join("")}<span class="request-empty-key">Empty slot · outside this request</span></div>
  <p class="request-status" data-request-status role="status" aria-live="polite" aria-atomic="true"></p>
  <p class="motion-note">Illustrative normalized scores. Each pass shows ${se.length} model requests. Plays ${ue} times, then holds the final comparison.</p>
</div>`, Ie = (e) => Math.max(0, Math.min(1, e));
function lt(e, t) {
  const a = e.querySelector(".request-demo"), o = a.querySelector("[data-request]"), s = a.querySelector("[data-request-window]"), r = a.querySelector("[data-request-play]"), d = a.querySelector("[data-request-replay]"), u = [...a.querySelectorAll(".request-lane")], q = [...a.querySelectorAll("[data-archive-record]")], f = [...a.querySelectorAll("[data-transfer]")], l = a.querySelector(".request-collection"), S = a.querySelector(".request-viewport"), b = a.querySelector(".request-emitter"), v = a.querySelector(".request-camera"), y = a.querySelector("[data-request-status]"), k = a.querySelector("[data-request-phase]"), w = a.querySelector("[data-request-pass]");
  let m = 0, M = 1, n = 0, i = !t.reduced, p = !1, h = "", $ = "", A = t.paused, x = t.reduced;
  function E() {
    var Z;
    const F = se[m].end, P = ((Z = se[m - 1]) == null ? void 0 : Z.end) ?? 0, W = n >= ot, V = Math.min(F - P, Math.max(0, 1 + Math.floor((n - Te) / Pe))), O = P + V, U = W ? "all" : "pool", ee = i && !A, T = `${U}-${ee}-${M}-${p}-${x}-${i}`;
    T !== $ && ($ = T, v.dataset.focus = ee ? U : "all", a.dataset.playing = String(ee), r.disabled = x || p, d.disabled = x, r.textContent = i ? "Pause" : "Play", w.textContent = x ? "Reduced motion" : p ? `Complete · ${ue} passes` : `Pass ${M} / ${ue}`);
    const H = `${m}-${O}-${W}-${s.value}-${p}`;
    if (H !== h) {
      h = H, o.value = String(m + 1), a.querySelector("[data-request-number]").textContent = `${m + 1} / ${se.length}`, a.querySelector("[data-request-window-label]").textContent = `${s.value} blocks`, a.querySelector("[data-request-goal]").textContent = se[m].label, a.querySelector("[data-request-incoming]").textContent = `+${F - P} this round`, a.querySelector("[data-request-stored]").textContent = `${O} stored`, k.textContent = W ? `Context for request ${m + 1}` : `Collecting for request ${m + 1}`;
      const Y = a.querySelector("[data-request-context]");
      Y.textContent = !W && m > 0 ? `Pools show request ${m} until collection ends` : "Stable prefix + current observation in every request", q.forEach((g, L) => {
        g.dataset.stored = String(L < O), g.setAttribute("aria-label", `${L + 1}. ${oe[L].modality}. ${oe[L].title}. ${L < O ? "Stored in memory pool" : "Awaiting arrival"}`);
      });
      const z = oe.slice(0, W ? F : P), c = [new Set(z.map((g) => g.id)), new Set(z.slice(-s.valueAsNumber).map((g) => g.id)), nt(z)];
      u.forEach((g, L) => {
        const N = c[L];
        g.querySelector("[data-request-coverage]").textContent = `${N.size} / ${z.length} blocks`, g.querySelectorAll("[data-record]").forEach((K, J) => {
          const te = J >= z.length ? "pending" : N.has(J) ? "included" : "omitted";
          K.dataset.status = te;
          const G = oe[J], X = `${J + 1}. ${G.modality}. ${G.title}. Score ${G.value.toFixed(2)}. ${te === "included" ? "Included in context" : te === "omitted" ? "Outside the current context" : "Awaiting selection"}`;
          K.setAttribute("aria-label", X), K.title = X;
        }), g.querySelector("[data-request-channels]").innerHTML = Ce.map((K) => {
          const J = z.filter((X) => X.modality === K), te = J.reduce((X, fe) => X + fe.value, 0), G = J.filter((X) => N.has(X.id)).reduce((X, fe) => X + fe.value, 0);
          return `<div><dt>${K}</dt><dd>${te ? `${Math.round(100 * G / te)}%` : "—"}</dd></div>`;
        }).join("");
      }), W && (y.textContent = `Request ${m + 1}. Full keeps ${c[0].size} blocks. Sliding Window keeps ${c[1].size}. SKIM selects ${c[2].size}.${p ? ` ${ue} passes complete.` : ""}`);
    }
    if (x || O === F) {
      f.forEach((Y) => {
        Y.hidden || (Y.hidden = !0);
      });
      return;
    }
    const C = l.getBoundingClientRect(), R = C.width / l.offsetWidth || 1, I = b.getBoundingClientRect(), B = I.left + I.width / 2, D = I.top + I.height / 2;
    f.forEach((Y, z) => {
      const c = (n - (z - P) * Pe) / Te;
      if (Y.hidden = z < P || z >= F || c < 0 || c >= 1, Y.hidden) return;
      const g = q[z].getBoundingClientRect(), L = 1 - Math.pow(1 - Ie(c), 3), N = (B - C.left + (g.left + g.width / 2 - B) * L) / R, K = (D - C.top + (g.top + g.height / 2 - D) * L) / R - Math.sin(c * Math.PI) * 22;
      Y.style.transform = `translate(${N}px, ${K}px) translate(-50%, -50%) scale(${1 - c * 0.25})`, Y.style.opacity = String(Ie(c * 8));
    });
  }
  function j() {
    m = 0, M = 1, n = 0, p = !1, i = !0, E(), t.refresh();
  }
  o.addEventListener("input", () => {
    m = o.valueAsNumber - 1, n = le, i = !1, p = !1, E();
  }), s.addEventListener("input", E), d.addEventListener("click", j), r.addEventListener("click", () => {
    i = !i, E(), t.refresh();
  }), x && (n = le), E(), t.watch(S, (F, P) => {
    (!i || !P) && t.paused === A && t.reduced === x || (t.reduced && !x && (i = !1, n = le), A = t.paused, x = t.reduced, i && P && (n += P, n >= le && (m < se.length - 1 ? (m++, n = 0) : M < ue ? (M++, m = 0, n = 0) : (n = le, i = !1, p = !0))), E());
  });
}
const he = (e) => {
  const t = Math.floor(e * 10 + 1e-3);
  return `${Math.floor(t / 600)}:${(t % 600 / 10).toFixed(1).padStart(4, "0")}`;
};
function Ke(e, t, a, o) {
  var q;
  if (typeof IntersectionObserver > "u") return;
  let s = !1, r = !1;
  const d = new IntersectionObserver((f) => {
    s = f.some((l) => l.isIntersecting && l.intersectionRatio >= 0.35), u();
  }, { threshold: 0.35, rootMargin: "-70px 0px 0px" });
  function u() {
    var f;
    r || !s || document.hidden || e.closest("[hidden]") || a.disabled || a.getAttribute("aria-pressed") === "true" || t.some((l) => l.readyState < 1 || l.error) || ((f = document.querySelector("#motion-toggle")) == null ? void 0 : f.getAttribute("aria-pressed")) !== "true" && (r = !0, d.disconnect(), o());
  }
  t.forEach((f) => {
    f.addEventListener("loadedmetadata", u), f.addEventListener("play", () => {
      r = !0, d.disconnect();
    }, { once: !0 });
  }), document.addEventListener("visibilitychange", u), (q = document.querySelector("#motion-toggle")) == null || q.addEventListener("click", () => queueMicrotask(u)), d.observe(t[0]);
}
const We = `
  <div class="replay-video-retry" data-video-retry hidden>
    <p class="replay-note" role="status">A recording could not load.</p>
    <button class="button" type="button">Reload video</button>
  </div>`;
function De(e, t, a) {
  const o = e.querySelector("[data-video-retry]");
  function s() {
    o.hidden = !t.some((r) => r.error);
  }
  t.forEach((r) => {
    r.addEventListener("error", () => {
      a(), s();
    }), r.addEventListener("loadedmetadata", s);
  }), o.querySelector("button").addEventListener("click", () => {
    a();
    const r = String(Date.now());
    for (const d of t.filter((u) => u.error)) {
      const u = new URL(d.src);
      u.searchParams.set("reload", r), d.preload = "metadata", d.src = u.href;
    }
    s();
  }), s();
}
const ke = 208, qe = 122, ct = 65, dt = 48, ne = 8, ut = Array.from(
  { length: Math.ceil(qe / ne) },
  (e, t) => Array.from({ length: ke / ne }, (a, o) => {
    const s = o * ne, r = t * ne, d = (t * 37 + o * 17) % 43 / 42;
    return {
      x: s,
      y: r,
      height: Math.min(ne, qe - r),
      delay: (1 - s / ke) * 0.26 + d * 0.18,
      driftX: 12 + d * 51,
      driftY: -14 - (t * 19 + o * 29) % 34,
      spark: (t * 3 + o * 7) % 13 === 0
    };
  })
).flat();
function Fe(e, t, a) {
  const o = e.getContext("2d");
  o.clearRect(0, 0, e.width, e.height), o.fillStyle = "#7fe9d6";
  const s = (t instanceof HTMLImageElement ? t.naturalWidth : t.width) / ke, r = (t instanceof HTMLImageElement ? t.naturalHeight : t.height) / qe;
  for (const d of ut) {
    const u = Math.max(0, (a - d.delay) / (1 - d.delay)), q = u * (0.55 + u * 0.45), f = Math.round(ct + d.x + d.driftX * q), l = Math.round(dt + d.y + d.driftY * q), S = 1 - 0.7 * u;
    o.globalAlpha = 1 - u, o.drawImage(t, d.x * s, d.y * r, ne * s, d.height * r, f, l, Math.ceil(ne * S), Math.ceil(d.height * S)), d.spark && u > 0.06 && (o.globalAlpha = (1 - u) * 0.55, o.fillRect(f, l, Math.ceil(4 * S), Math.ceil(4 * S)));
  }
  o.globalAlpha = 1;
}
const Be = { pending: "Not yet observed", kept: "Included in model input", dropped: "Not included in model input", current: "Latest action, included in model input" };
function pt(e, t, a, o) {
  return `<section class="memory-flow-method" aria-labelledby="replay-memory-${a}">
    <header><h4 id="replay-memory-${a}">${t}</h4><span class="memory-flow-budget"></span><span class="memory-flow-count"></span></header>
    <div class="memory-flow-board" data-phase="timeline">
      <ol class="memory-flow-grid" aria-label="Sampled visual observations in action order">${e.steps.map((s) => `<li class="memory-flow-record" data-state="pending">
        <div class="memory-flow-slot"><img src="${o(s)}" width="208" height="122" alt=""><canvas width="338" height="218" aria-hidden="true" hidden></canvas></div>
        <span class="replay-memory-label">Step ${s}</span></li>`).join("")}</ol>
      <div class="memory-flow-stack" aria-hidden="true" hidden><div class="memory-flow-deck"></div></div>
    </div></section>`;
}
function ht(e, t) {
  const a = e.querySelector(".memory-flow-board"), o = e.querySelector(".memory-flow-stack"), s = e.querySelector(".memory-flow-deck"), r = e.querySelector(".memory-flow-count"), d = e.querySelector(".memory-flow-budget"), u = [...e.querySelectorAll(".memory-flow-record")].map((b) => ({ element: b, image: b.querySelector("img"), canvas: b.querySelector("canvas"), state: "pending" }));
  let q = -1, f = !1, l = 0;
  function S() {
    cancelAnimationFrame(l), u.forEach(({ element: b, canvas: v }) => {
      v.hidden = !0, b.classList.remove("is-dissolving");
    });
  }
  return (b, v, y, k, w, m) => {
    if (q === b && f === k && !m) return;
    S();
    const M = a.getBoundingClientRect();
    w && (w = M.bottom > 0 && M.top < innerHeight);
    const n = t.requests[b - 1], i = [], p = [];
    if (u.forEach((h, $) => {
      const A = t.steps[$], x = (n == null ? void 0 : n.states[$]) ?? "pending", E = x === "kept" && A === v && !k ? "current" : x;
      E === "dropped" && (h.state === "kept" || h.state === "current") && h.image.naturalWidth && i.push(h), (E === "kept" || E === "current") && p.push(h), h.state = E, h.element.dataset.state = E, h.element.setAttribute("aria-label", `Action ${A} · ${Be[E]}`), h.element.title = Be[E];
    }), d.textContent = y === void 0 ? "—" : `${y.toLocaleString("en-US")} input tokens`, r.textContent = n ? `${n.images} / ${n.candidates} images sent · ${p.length} / ${u.length} sample cards included` : "Waiting for first request", o.hidden = !k || !p.length, k && p.length && !f) {
      const h = s.getBoundingClientRect();
      s.replaceChildren(...p.map(({ image: $ }, A) => {
        const x = document.createElement("img");
        x.className = "memory-flow-layer", x.src = $.src, x.alt = "";
        const E = A - (p.length - 1) / 2;
        if (x.style.setProperty("--pile-layer", String(p.length - A)), x.style.setProperty("--pile-rest", `translate(${E * 7}px, ${E * 3}px) rotate(${E * 2}deg)`), w && h.width) {
          const j = $.getBoundingClientRect();
          x.style.setProperty("--pile-start", `translate(${j.left - h.left}px, ${j.top - h.top}px) scale(${j.width / h.width})`), x.style.setProperty("--pile-delay", `${A * 35}ms`), x.classList.add("memory-flow-layer-in");
        }
        return x;
      }));
    } else k || s.replaceChildren();
    if (a.dataset.phase = o.hidden ? "timeline" : "stack", w && !k && b > q && i.length) {
      const h = performance.now();
      for (const { element: A, canvas: x, image: E } of i)
        A.classList.add("is-dissolving"), Fe(x, E, 0), x.hidden = !1;
      const $ = (A) => {
        const x = (A - h) / 520;
        if (x >= 1) {
          S();
          return;
        }
        for (const { canvas: E, image: j } of i) Fe(E, j, x);
        l = requestAnimationFrame($);
      };
      l = requestAnimationFrame($);
    }
    q = b, f = k;
  };
}
const mt = {
  input: "Input tokens",
  cached: "Cached tokens",
  latency: "Request latency"
}, gt = new Intl.NumberFormat("en", { notation: "compact", maximumFractionDigits: 1 }), ft = new Intl.NumberFormat("en"), Ve = { time: 0, requests: 0, input: 0, cached: 0, latency: 0 };
function je(e, t = !1) {
  const a = t ? Math.floor(e * 10 + 1e-3) / 10 : Math.floor(e);
  return `${Math.floor(a / 60)}:${(a % 60).toFixed(t ? 1 : 0).padStart(t ? 4 : 2, "0")}`;
}
function yt(e, t) {
  let a = Ve;
  return e.map((o, s) => a = {
    time: t[s],
    requests: s + 1,
    input: a.input + (o.input ?? 0),
    cached: a.cached + (o.cached ?? 0),
    latency: a.latency + (o.latency ?? 0)
  });
}
const Ue = `
  <section class="replay-log-chart" aria-label="Synchronized request log">
    <div class="replay-log-plot">
      <canvas height="180" role="img" aria-label="Cumulative request metrics up to the current video time"></canvas>
      <div class="replay-log-legend"></div>
    </div>
    <div class="replay-log-head">
      <h4>Request log over time</h4>
      <div class="controls" role="group" aria-label="Chart metric">
        ${Object.entries(mt).map(([e, t]) => `<button type="button" data-log-metric="${e}">${t}</button>`).join("")}
      </div>
    </div>
  </section>`;
function Ye(e, t, a = "input") {
  const o = e.querySelector("canvas"), s = o.getContext("2d"), r = [...e.querySelectorAll("[data-log-metric]")], d = e.querySelector(".replay-log-plot"), u = e.querySelector(".replay-log-legend"), q = matchMedia("(prefers-reduced-motion: reduce)");
  u.innerHTML = t.map((n) => `<div style="--run-color:${n.color}"><span>${n.name}</span><strong></strong><small></small></div>`).join("");
  const f = [...u.querySelectorAll("div")].map((n) => ({
    element: n,
    value: n.querySelector("strong"),
    caption: n.querySelector("small")
  }));
  let l = a, S = a, b = 0, v, y = t.map(() => 0), k = t.map(() => !0);
  const w = Math.max(...t.map((n) => n.duration));
  function m() {
    const n = t.map((C, R) => bt(C.points, y[R]));
    if (f.forEach(({ element: C, value: R, caption: I }, B) => {
      C.hidden = !k[B];
      const D = n[B];
      C.dataset.requests = String(D.requests), C.dataset.time = y[B].toFixed(2), R.textContent = l === "latency" ? `${D.latency.toFixed(2)} s` : `${ft.format(D[l])} tokens`, I.textContent = `${D.requests} requests · ${je(y[B], !0)}`;
    }), !s || o.clientWidth === 0) return;
    const i = o.clientWidth, p = o.clientHeight, h = window.devicePixelRatio || 1, $ = [Math.round(i * h), Math.round(p * h)];
    (o.width !== $[0] || o.height !== $[1]) && (o.width = $[0], o.height = $[1]), s.setTransform(h, 0, 0, h, 0, 0), s.clearRect(0, 0, i, p);
    const A = getComputedStyle(e), x = A.getPropertyValue("--muted").trim() || "#a5a6ba", E = A.getPropertyValue("--line-strong").trim() || "#4a4d62", j = 16, F = p - 45, P = 52, W = i - 15, V = Math.max(1, ...t.map((C) => {
      var R;
      return ((R = C.points.at(-1)) == null ? void 0 : R[l]) ?? 0;
    })), O = (C) => P + (W - P) * C / w, U = (C) => F - (F - j) * C / V;
    s.font = "11px ui-monospace, monospace", s.textBaseline = "middle", s.fillStyle = x, s.strokeStyle = E, s.lineWidth = 1, s.textAlign = "right";
    for (let C = 0; C <= 4; C++) {
      const R = V * C / 4, I = U(R);
      s.beginPath(), s.moveTo(P, I), s.lineTo(W, I), s.stroke(), s.fillText(gt.format(R), P - 8, I);
    }
    s.textAlign = "center";
    const ee = i < 420 ? 2 : 4;
    for (let C = 0; C <= ee; C++) {
      const R = w * C / ee;
      s.fillText(je(R), O(R), F + 14);
    }
    s.fillText("Video time", (P + W) / 2, F + 32);
    function T(C) {
      s.beginPath(), s.moveTo(O(C), j), s.lineTo(O(C), F), s.stroke();
    }
    t.forEach((C, R) => {
      if (!k[R]) return;
      const I = Math.max(0, Math.min(y[R], C.duration));
      s.strokeStyle = C.color, s.fillStyle = C.color, s.globalAlpha = 0.33, s.lineWidth = 1, s.setLineDash([3, 4]);
      for (const B of C.cuts ?? []) B <= I && T(B);
      s.setLineDash([]), s.globalAlpha = 0.65, T(I), s.globalAlpha = 1, H(C, I), s.beginPath(), s.arc(O(I), U(n[R][l]), 4, 0, 2 * Math.PI), s.fill();
    });
    function H(C, R) {
      var B, D;
      let I = 0;
      s.lineWidth = 2, s.beginPath(), s.moveTo(P, U(((B = C.points[0]) == null ? void 0 : B.time) === 0 ? C.points[0][l] : 0)), ((D = C.points[0]) == null ? void 0 : D.time) === 0 && (I = C.points[0][l]);
      for (const Z of C.points) {
        if (Z.time > R + 1e-3) break;
        s.lineTo(O(Math.min(Z.time, R)), U(I)), I = Z[l], s.lineTo(O(Math.min(Z.time, R)), U(I));
      }
      s.lineTo(O(R), U(I)), s.stroke();
    }
  }
  async function M(n, i = !0) {
    var h;
    const p = ++b;
    if (S = n, v == null || v.cancel(), v = void 0, r.forEach(($) => $.setAttribute("aria-pressed", String($.dataset.logMetric === n))), n === l || !i || q.matches || typeof d.animate != "function" || ((h = document.querySelector("#motion-toggle")) == null ? void 0 : h.getAttribute("aria-pressed")) === "true") {
      l = n, m();
      return;
    }
    try {
      if (v = d.animate([
        { opacity: 1, transform: "translateY(0)" },
        { opacity: 0, transform: "translateY(-8px)" }
      ], { duration: 120, easing: "ease-in", fill: "forwards" }), await v.finished, p !== b) return;
      l = n, m(), v.cancel(), v = d.animate([
        { opacity: 0, transform: "translateY(10px)" },
        { opacity: 1, transform: "translateY(0)" }
      ], { duration: 220, easing: "cubic-bezier(.16,1,.3,1)" }), await v.finished;
    } catch {
      if (p !== b) return;
      l = n, m();
    }
    p === b && (v == null || v.cancel(), v = void 0);
  }
  return r.forEach((n) => n.addEventListener("click", () => {
    M(n.dataset.logMetric);
  })), q.addEventListener("change", () => {
    M(S, !1);
  }), typeof ResizeObserver < "u" && new ResizeObserver(m).observe(o), M(l, !1), (n, i = k) => {
    y = n, k = i, m();
  };
}
function bt(e, t) {
  for (let a = e.length - 1; a >= 0; a--)
    if (e[a].time <= t + 1e-3) return e[a];
  return Ve;
}
const ae = ["Full History", "SKIM"], xe = new Intl.NumberFormat("en-US"), Oe = (e) => `${e.toFixed(2)} s`, ye = (e) => e === null ? "Not reported" : xe.format(e), be = (e, t) => e.requests.reduce((a, o) => a + (o[t] ?? 0), 0), we = {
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
}, vt = (e) => `${Math.floor(e / 60)}:${String(Math.floor(e % 60)).padStart(2, "0")}`;
async function $t(e, t) {
  const { title: a, eyebrow: o, chapters: s } = we[t], r = t.startsWith("robocasa") ? "latency" : "input", d = `./assets/replays/${t}/`, [u, q, f] = await Promise.all([fetch(`${d}episode.json`), fetch(`${d}frame-map.json`), fetch(`${d}memory.json`)]);
  if (!u.ok || !q.ok || !f.ok) throw new Error("Could not load the local replay data.");
  const l = await u.json(), S = await q.json(), b = await f.json(), v = l.runs.map((c) => S[c.mode]), y = v.map(({ fps: c, endFrames: g }) => g[g.length - 1] / c), k = Math.max(...y), w = l.runs.reduce((c, g) => c + g.requests.length, 0), m = l.runs.map((c) => c.requests.filter((g) => g.input !== null).length), M = l.runs.some((c, g) => m[g] < c.requests.length), n = v.some((c) => c.alignment === "estimated");
  e.innerHTML = `
    <div class="replay-panel">
      <header class="experiment-case-heading"><p class="eyebrow">${o}</p>
      <h3 id="${t}-title">${a}</h3><p data-instruction></p>${l.model ? `<p class="replay-note">Model · ${l.model}</p>` : ""}</header>
      <div class="experiment-layout">
      <div class="experiment-media">
      <div class="pixel-vessels replay-sim-pair">${l.runs.map((c, g) => `<figure class="pixel-vessel pixel-vessel-${g}">
        <figcaption><span class="pixel-key" aria-hidden="true"></span><strong>${ae[g]}</strong></figcaption>
        <video muted playsinline preload="metadata" aria-label="${ae[g]} simulation recording" poster="${d}${g === 0 ? "cover" : "nc-cover"}.webp" src="${d}${c.mode}.mp4"></video>
      </figure>`).join("")}</div>
      </div>
      <div class="experiment-log">
      ${Ue}
      </div>
      <div class="experiment-playback">
      <div class="replay-scrub"><button class="button replay-play" id="${t}-stats-play" type="button" aria-label="播放" aria-pressed="false" disabled></button><label for="${t}-time"><output id="${t}-clock">0:00.0 / ${he(k)}</output></label><input id="${t}-time" type="range" min="0" max="${k}" step="0.05" value="0" aria-label="播放进度" disabled></div>
      <p class="replay-note" data-sync-error role="status" hidden></p>
      ${We}
      <p class="replay-note">${n ? "Estimated video alignment. Unreported internal action frames are fitted to each recording’s length. " : ""}Requests are grouped at the end of their logged action. Setup requests appear at 0:00. Token counts and summed model request latency come from the request logs. The recordings omit model waiting time.</p>
      ${M ? `<p class="replay-note">Token usage reported: ${l.runs.map((c, g) => `${ae[g]} ${m[g]}/${c.requests.length}`).join(" · ")}. Latency includes all requests.</p>` : ""}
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
        <div class="memory-flow-methods">${l.runs.map((c, g) => pt(b[c.mode], ae[g], `${t}-${g}`, (L) => `${d}${c.mode}-obs-${L}.jpg`)).join("")}</div>
        <p class="replay-note">The token badge shows the current request. The main chart shows cumulative usage.</p>
      </section>
      <div class="replay-head replay-history"><div><p class="eyebrow">Task History</p><h3>Jump to a recorded moment</h3></div><span class="replay-tag">Full History thumbnails · shared video clock</span></div>
      <div class="replay-frames">${s.map((c, g) => `<button type="button" data-chapter="${c}" aria-pressed="${g === 0}" disabled><img width="256" height="256" src="${d}frame-${c}.jpg" alt="" loading="lazy"><span>${c === 0 ? "Initial scene" : g === s.length - 1 ? "Final scene" : `Checkpoint ${String(g).padStart(2, "0")}`} <b>${vt(c)}</b></span></button>`).join("")}</div>
      </div>
      <section aria-labelledby="${t}-request-log"><h3 id="${t}-request-log">Request data (${w} rows)</h3><div class="cost-scroll" role="region" aria-label="Request data" tabindex="0">
      <table class="cost-table"><thead><tr>${["Run", "Request", "Latest action", n ? "Estimated video time" : "Video time", "Input tokens", "Cached input", "Output tokens", "Latency"].map((c) => `<th scope="col">${c}</th>`).join("")}</tr></thead><tbody>${l.runs.map((c, g) => c.requests.map((L, N) => `<tr><th scope="row">${ae[g]}</th><td>${N + 1}</td><td>${L.step ?? "—"}</td><td>${L.step === null ? "Setup" : `${(v[g].endFrames[L.step] / v[g].fps).toFixed(2)} s`}</td><td>${ye(L.input)}</td><td>${ye(L.cached)}</td><td>${ye(L.output)}</td><td>${Oe(L.latency)}</td></tr>`).join("")).join("")}</tbody></table></div></section>
      <section aria-labelledby="${t}-totals-title"><h3 id="${t}-totals-title">Episode totals</h3>
      <div class="cost-scroll" role="region" aria-label="Episode totals" tabindex="0"><table class="cost-table"><thead><tr><th scope="col">Metric</th>${ae.map((c) => `<th scope="col">${c}</th>`).join("")}</tr></thead><tbody>${[
    ["Task outcome", ...l.runs.map((c) => c.success ? "Success" : "Failure")],
    ["Robot actions", ...l.runs.map((c) => c.steps)],
    ["Model requests", ...l.runs.map((c) => c.requests.length)],
    ["Total input tokens (incl. cached)", ...l.runs.map((c) => xe.format(be(c, "input")))],
    ["Total cached input tokens", ...l.runs.map((c) => xe.format(be(c, "cached")))],
    ["Summed model request latency", ...l.runs.map((c) => Oe(be(c, "latency")))],
    ...l.runs.every((c) => c.elapsed !== void 0) ? [["Total run elapsed", ...l.runs.map((c) => `${c.elapsed.toFixed(1)} s`)]] : [],
    ["Task wall-clock duration", ...l.runs.map((c) => `${c.duration.toFixed(2)} s`)]
  ].map(([c, g, L]) => `<tr><th scope="row">${c}</th><td>${g}</td><td>${L}</td></tr>`).join("")}</tbody></table></div>
      <p class="replay-note">Both runs start with the same task and seed. Totals reflect each run’s request count and usage per request.</p>
      </section>
      </div>
      </dialog>
      </div>
    </div>`, e.querySelector("[data-instruction]").textContent = l.task;
  const i = [...e.querySelectorAll("video")], p = i[y.indexOf(k)], h = [...e.querySelectorAll("[data-chapter]")], $ = e.querySelector(`#${t}-time`), A = e.querySelector(`#${t}-clock`), x = e.querySelector(`#${t}-stats-play`), E = e.querySelector(".replay-information-dialog"), j = e.querySelector("[data-information-open]"), F = e.querySelector("[data-sync-error]"), P = [...e.querySelectorAll(".replay-memory .memory-flow-method")].map((c, g) => ht(c, b[l.runs[g].mode])), W = window.matchMedia("(prefers-reduced-motion: reduce)"), V = document.querySelector("#motion-toggle"), O = v.map((c) => c.endFrames.map((g) => g / c.fps)), U = l.runs.map((c, g) => c.requests.map((L) => L.step === null ? 0 : O[g][L.step])), ee = Ye(e.querySelector(".replay-log-chart"), l.runs.map((c, g) => ({
    name: ae[g],
    color: g === 0 ? "#646158" : "#346b59",
    duration: y[g],
    points: yt(c.requests, U[g])
  })), r);
  let T = 0, H = !1, C = 0;
  function R(c = !1, g = !1) {
    $.value = String(T), A.value = `${he(T)} / ${he(k)}`, x.setAttribute("aria-pressed", String(H)), x.setAttribute("aria-label", H ? "暂停" : T >= k ? "重新播放" : "播放");
    const L = s.filter((N) => N <= T + 1e-3).length - 1;
    h.forEach((N, K) => N.setAttribute("aria-pressed", String(K === L))), ee(y.map((N) => Math.min(T, N))), l.runs.forEach((N, K) => {
      const J = U[K].filter((X) => X <= T + 1e-3).length, te = T >= y[K], G = N.requests[J - 1];
      P[K](J, (G == null ? void 0 : G.step) ?? null, (G == null ? void 0 : G.input) ?? void 0, te, c && !W.matches && (V == null ? void 0 : V.getAttribute("aria-pressed")) !== "true", g || !c);
    });
  }
  function I() {
    C++, H = !1, i.forEach((c) => c.pause());
  }
  function B(c) {
    I(), T = Math.max(0, Math.min(c, k)), i.forEach((g, L) => {
      g.currentTime = Math.min(T, y[L]);
    }), R(!1, !0);
  }
  function D(c) {
    F.hidden = !1, F.textContent = c;
  }
  function Z(c) {
    x.disabled = $.disabled = !c, h.forEach((g) => {
      g.disabled = !c;
    });
  }
  async function Y() {
    if (H) {
      T = p.currentTime, B(T);
      return;
    }
    T >= k ? B(0) : B(T), F.hidden = !0;
    const c = C;
    H = !0, R();
    try {
      await Promise.all(i.map((g, L) => T < y[L] ? g.play() : Promise.resolve()));
    } catch {
      c === C && (I(), R(), D("Playback could not start. Try playing again."));
    }
  }
  x.addEventListener("click", () => {
    Y();
  }), p.addEventListener("timeupdate", () => {
    H && (T = p.currentTime, i.forEach((c, g) => {
      c !== p && (T >= y[g] ? (c.paused || c.pause(), c.currentTime !== y[g] && (c.currentTime = y[g])) : !c.seeking && Math.abs(c.currentTime - T) > 0.15 && (c.currentTime = T));
    }), R(!0));
  }), p.addEventListener("ended", () => {
    H && (I(), T = k, R(!0, !0));
  });
  function z() {
    if (!i.some((c) => c.readyState < 1)) {
      if (i.some((c, g) => Math.abs(c.duration - y[g]) >= 0.05)) {
        D("The recording lengths do not match the local action frame map.");
        return;
      }
      F.hidden = !0, Z(!0), T > 0 && B(T);
    }
  }
  return i.forEach((c) => c.addEventListener("loadedmetadata", z)), De(e, i, () => {
    I(), Z(!1), F.hidden = !0, R();
  }), $.addEventListener("input", () => B($.valueAsNumber)), h.forEach((c) => c.addEventListener("click", () => B(Number(c.dataset.chapter)))), j.addEventListener("click", () => {
    E.open || (E.showModal(), R(!1, !0));
  }), E.querySelector("[data-information-close]").addEventListener("click", () => E.close()), E.addEventListener("click", (c) => {
    if (c.target !== E) return;
    const g = E.getBoundingClientRect();
    (c.clientX < g.left || c.clientX > g.right || c.clientY < g.top || c.clientY > g.bottom) && E.close();
  }), W.addEventListener("change", () => R()), V == null || V.addEventListener("click", () => {
    V.getAttribute("aria-pressed") === "true" && H && B(p.currentTime);
  }), document.addEventListener("visibilitychange", () => {
    document.hidden && H && B(p.currentTime);
  }), R(), z(), Ke(e, i, x, Y), {
    stop: () => {
      H && B(p.currentTime), E.close();
    }
  };
}
const Ge = {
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
}, ge = {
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
  ...Ge
}, Xe = [
  { name: "SKIM", file: "nc", color: "#346b59" },
  { name: "Full History", file: "full", color: "#646158" }
], Me = [
  { name: "Grasp", image: "grasp.jpg", times: [0, 0] },
  { name: "Handoff", image: "nc.jpg", times: [14, 17] },
  { name: "Place in tray", image: "place.jpg", times: [32, 35] }
], St = `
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
function kt(e) {
  const t = ge[e], a = `./assets/replays/${e}/`, o = Xe.slice(0, t.durations.length), s = e === "real-robot", r = e in Ge;
  return `
  <div class="robot-replay-panel">
    <header class="experiment-case-heading">
      <p class="eyebrow">Real-robot replay · ${r ? "Desk organization" : "Task 7"} · ${t.stage}</p>
      <h3 id="${e}-title">${t.title}</h3>
      <p>${t.description}</p>
    </header>
    <div class="experiment-layout">
    <div class="real-replay experiment-media">
      <div class="real-replay-videos">
        ${o.map((d, u) => `<figure data-run-panel="${u}" ${u ? `id="${e}-full"` : ""}>
          <figcaption><strong>${d.name}</strong><span>${t.durations[u]}</span></figcaption>
          <video muted playsinline preload="metadata" poster="${a}${d.file === "nc" ? "cover" : "full-cover"}.webp" aria-label="${d.name} · ${t.label}${s ? " excerpt" : " continuous recording"}" src="${a}${r && d.file === "nc" ? "skim" : d.file}.mp4"></video>
        </figure>`).join("")}
      </div>
    </div>
    ${r ? "" : `<div class="experiment-log">
      <div data-robot-log><p role="status">Loading request log…</p></div>
    </div>`}
    <div class="experiment-playback">
      <div class="replay-scrub"><button class="button replay-play" type="button" data-play-both aria-label="播放" aria-pressed="false" disabled></button><label for="${e}-time"><output data-replay-clock>0:00.0</output></label><input id="${e}-time" type="range" min="0" max="0" step="0.05" value="0" aria-label="播放进度" disabled></div>
      <p class="replay-note" data-playback-error role="status" hidden>播放失败，请重试。</p>
      ${We}
      ${r ? St : `<p class="replay-note">${s ? "Log times are approximately aligned to the original recording. Dashed lines mark cuts. The totals include recorded requests before and between the excerpts." : "Log times are approximately aligned to the recording. Cumulative totals include requests before this chapter. Each comparison starts at the same subtask in its own run."}</p>
      <p class="replay-note" data-usage-note hidden></p>`}
      <p class="real-replay-note">${s ? "Edited excerpts at original speed. Cuts skip intervening portions of each recording." : "Continuous chapter at original speed."}</p>
      ${s ? `<div class="replay-frames real-replay-cues" role="group" aria-label="Jump to an action">
        ${Me.map((d, u) => `<button type="button" aria-pressed="${u === 0}"><img src="${a}${d.image}" width="320" height="180" loading="lazy" alt=""><span>${d.name}</span></button>`).join("")}
      </div>` : ""}
    </div>
    </div>
  </div>`;
}
function qt(e, t = "real-robot") {
  e.innerHTML = kt(t);
  const a = `./assets/replays/${t}/`, o = Xe.slice(0, ge[t].durations.length), s = [...e.querySelectorAll("video")], r = e.querySelector("[data-play-both]"), d = e.querySelector(".replay-scrub input"), u = e.querySelector("[data-replay-clock]"), q = e.querySelector("[data-playback-error]"), f = [...e.querySelectorAll(".real-replay-cues button")];
  let l = 0, S = 0, b;
  function v() {
    b == null || b(s.map(($) => $.currentTime));
    const i = Math.max(...s.map(($) => Number.isFinite($.duration) ? $.duration : 0)), p = Math.max(...s.map(($) => $.currentTime));
    d.max = String(i), d.value = String(p), u.value = `${he(p)} / ${he(i)}`;
    const h = s.every(($) => $.readyState >= 1 && !$.error);
    r.disabled = d.disabled = !h, f.forEach(($) => {
      $.disabled = !h;
    });
  }
  function y(i) {
    S = i, f.forEach((p, h) => p.setAttribute("aria-pressed", String(h === i)));
  }
  function k(i) {
    const p = s[i];
    p.preload = "metadata", p.currentTime = t === "real-robot" ? Me[S].times[i] : 0, v();
  }
  function w() {
    l++, s.forEach((i) => i.pause()), m();
  }
  f.forEach((i, p) => i.addEventListener("click", () => {
    w(), y(p), s.forEach((h, $) => k($));
  }));
  function m() {
    const i = s.some((p) => !p.paused && !p.ended);
    r.setAttribute("aria-pressed", String(i)), r.setAttribute("aria-label", i ? "暂停" : s.every((p) => p.ended) ? "重新播放" : "播放");
  }
  async function M() {
    if (r.getAttribute("aria-pressed") === "true") {
      w();
      return;
    }
    s.every((p) => p.ended) && s.forEach((p, h) => k(h)), q.hidden = !0, r.setAttribute("aria-pressed", "true"), r.setAttribute("aria-label", "暂停");
    const i = ++l;
    try {
      await Promise.all(s.filter((p) => !p.ended).map((p) => p.play()));
    } catch {
      i === l && (w(), q.hidden = !1);
    }
    i === l && m();
  }
  r.addEventListener("click", () => {
    M();
  }), d.addEventListener("input", () => {
    const i = d.valueAsNumber;
    w(), s.forEach((p) => {
      p.currentTime = Math.min(i, p.duration);
    }), v();
  }), s.forEach((i, p) => {
    for (const h of ["play", "pause", "ended"]) i.addEventListener(h, m);
    for (const h of ["loadedmetadata", "seeking", "seeked", "ended", "error"]) i.addEventListener(h, v);
    i.addEventListener("timeupdate", () => {
      if (v(), t !== "real-robot" || p !== 0 || i.seeking) return;
      const h = Me.reduce(($, A, x) => A.times[p] <= i.currentTime ? x : $, 0);
      h !== S && y(h);
    });
  }), De(e, s, w);
  const n = e.querySelector("[data-robot-log]");
  return n && fetch(`${a}request-log.json`).then(async (i) => {
    if (!i.ok) throw new Error("Could not load robot request log");
    const p = await i.json();
    n.innerHTML = Ue, b = Ye(n.querySelector(".replay-log-chart"), o.map((A) => ({
      name: A.name,
      color: A.color,
      ...p.runs[A.file]
    })));
    const h = o.filter((A) => p.runs[A.file].missingUsageRequests), $ = e.querySelector("[data-usage-note]");
    $.hidden = h.length === 0, $.textContent = h.map((A) => `${A.name} has ${p.runs[A.file].missingUsageRequests} earlier requests with unreported token usage.`).join(" ") + " Token totals sum reported usage. Latency includes every request.", v();
  }).catch(() => {
    n.innerHTML = '<p role="status">The request log could not load. Refresh the page to retry.</p>';
  }), document.addEventListener("visibilitychange", () => {
    document.hidden && w();
  }), v(), Ke(e, s, r, M), w;
}
const Q = [
  ...Object.keys(we).map((e) => ({
    id: e,
    kind: "Simulation",
    label: we[e].label,
    coverSize: [256, 256]
  })),
  ...Object.keys(ge).map((e) => ({
    id: e,
    kind: "Real robot",
    label: ge[e].label,
    coverSize: [640, 360]
  }))
];
function ve(e) {
  var t;
  return ((t = Q.map(({ id: a }, o) => ({ id: a, index: o })).sort((a, o) => o.id.length - a.id.length).find(({ id: a }) => e === a || e.startsWith(`${a}-`))) == null ? void 0 : t.index) ?? -1;
}
const xt = `
  <section class="shell section" id="experiments" aria-labelledby="experiments-title">
    <header class="section-head">
      <p class="eyebrow">Experiments</p>
      <h2 id="experiments-title">Watch the runs</h2>
      <p class="section-intro">Compare SKIM and Full History side by side. Follow the request log where available.</p>
    </header>
    <div class="experiment-workspace">
      <aside class="experiment-playlist" aria-label="Recording playlist">
        <div class="experiment-playlist-tools">
          <output data-playlist-position aria-live="polite">1 / ${Q.length}</output>
          <div class="experiment-scroll-controls" role="group" aria-label="Scroll recordings">
            <button type="button" data-playlist-scroll="-1" aria-label="Scroll to earlier recordings" aria-controls="experiment-tabs"><span aria-hidden="true">↑</span></button>
            <button type="button" data-playlist-scroll="1" aria-label="Scroll to later recordings" aria-controls="experiment-tabs"><span aria-hidden="true">↓</span></button>
          </div>
        </div>
        <div class="experiment-tabs" id="experiment-tabs" role="tablist" aria-label="Experiment recordings">
          ${Q.map(({ id: e, kind: t, label: a, coverSize: [o, s] }, r) => `
            <button class="experiment-tab" id="${e}-tab" type="button" role="tab" aria-controls="${e}" aria-selected="${r === 0}" tabindex="${r === 0 ? 0 : -1}">
              <img src="./assets/replays/${e}/cover.webp" alt="" width="${o}" height="${s}" loading="lazy" decoding="async">
              <span class="experiment-tab-copy"><small>${t}</small><strong>${a}</strong></span>
              <span class="experiment-tab-icon" aria-hidden="true"></span>
            </button>`).join("")}
        </div>
      </aside>
      <div class="experiment-stage">
        ${Q.map(({ id: e, label: t, kind: a }, o) => `<div class="experiment-panel${a === "Simulation" ? " recorded-replay" : ""}" id="${e}" role="tabpanel" aria-labelledby="${e}-tab"${o ? " hidden" : ""} tabindex="0">
          <p data-replay-loading role="status">Loading ${t} recording…</p>
        </div>`).join("")}
      </div>
    </div>
  </section>`;
function wt(e, t) {
  const a = e.querySelector(".experiment-tabs"), o = Q.map(({ id: n }) => e.querySelector(`#${n}-tab`)), s = Q.map(({ id: n }) => e.querySelector(`#${n}`)), r = s.map(() => {
  }), d = s.map(() => !1), u = e.querySelector("[data-playlist-position]"), q = [...e.querySelectorAll("[data-playlist-scroll]")], f = matchMedia("(min-width: 820px)"), l = matchMedia("(prefers-reduced-motion: reduce)");
  let S = 0;
  function b() {
    const n = f.matches ? a.scrollTop : a.scrollLeft, i = f.matches ? a.scrollHeight - a.clientHeight : a.scrollWidth - a.clientWidth;
    q[0].disabled = n <= 1, q[1].disabled = n >= i - 1;
  }
  function v() {
    const n = a.getBoundingClientRect(), i = o[S].getBoundingClientRect(), p = f.matches ? i.top - n.top : i.left - n.left, h = f.matches ? i.bottom - n.bottom : i.right - n.right;
    if (p >= 2 && h <= -2) return;
    if (f.matches) {
      const A = parseFloat(getComputedStyle(a).rowGap) || 0, x = i.height + A, E = Math.max(1, Math.floor((a.clientHeight - 6 + A) / x)), j = p < 3 ? S : S - E + 1;
      a.scrollTo({ top: Math.max(0, j * x), behavior: "instant" });
      return;
    }
    const $ = p < 3 ? p - 3 : h + 3;
    a.scrollBy({
      left: $,
      behavior: "instant"
    });
  }
  function y() {
    const n = parseFloat(getComputedStyle(a).rowGap) || 0;
    a.style.setProperty("--playlist-height", `${o[0].getBoundingClientRect().height * 4 + n * 3 + 6}px`), a.setAttribute("aria-orientation", f.matches ? "vertical" : "horizontal"), b(), v();
  }
  f.addEventListener("change", y), new ResizeObserver(y).observe(o[0]), a.addEventListener("scroll", b, { passive: !0 }), q.forEach((n) => n.addEventListener("click", () => {
    const i = Number(n.dataset.playlistScroll), p = parseFloat(getComputedStyle(a).rowGap) || 0, h = o[0].getBoundingClientRect().height + p, $ = Math.max(1, Math.floor((a.clientHeight - 6 + p) / h));
    a.scrollBy({
      top: f.matches ? i * h * $ : 0,
      left: f.matches ? 0 : i * a.clientWidth,
      behavior: l.matches ? "instant" : "smooth"
    });
  }));
  function k(n) {
    if (d[n]) return;
    d[n] = !0;
    const i = Q[n], p = s[n];
    if (i.kind === "Real robot") {
      r[n] = qt(p, i.id);
      return;
    }
    $t(p, i.id).then(({ stop: h }) => {
      r[n] = h, S !== n && h(), ve(location.hash.slice(1)) === n && t();
    }).catch(() => {
      d[n] = !1, p.innerHTML = `<p role="status">The ${i.label} recording could not load.</p><button class="button" type="button">Retry loading</button>`, p.querySelector("button").addEventListener("click", () => k(n));
    });
  }
  function w(n) {
    var i;
    n !== S && ((i = r[S]) == null || i.call(r)), S = n, s.forEach((p, h) => {
      p.hidden = h !== n;
    }), o.forEach((p, h) => {
      p.setAttribute("aria-selected", String(h === n)), p.tabIndex = h === n ? 0 : -1;
    }), u.value = `${n + 1} / ${Q.length}`, k(n), requestAnimationFrame(v);
  }
  o.forEach((n, i) => {
    function p(h) {
      w(h), history.replaceState(null, "", `#${Q[h].id}`);
    }
    n.addEventListener("click", () => p(i)), n.addEventListener("keydown", (h) => {
      const $ = h.key, A = f.matches ? "ArrowDown" : "ArrowRight", x = f.matches ? "ArrowUp" : "ArrowLeft";
      if (![A, x, "Home", "End"].includes($)) return;
      h.preventDefault();
      const E = $ === "Home" ? 0 : $ === "End" ? o.length - 1 : (i + ($ === A ? 1 : -1) + o.length) % o.length;
      p(E), o[E].focus({ preventScroll: !0 });
    });
  });
  function m(n) {
    const i = ve(n);
    i >= 0 && w(i);
  }
  const M = ve(location.hash.slice(1));
  return w(Math.max(0, M)), y(), m;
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
], Ee = _e.flatMap((e) => e.results), Mt = new Intl.NumberFormat("en-US", {
  signDisplay: "always",
  minimumFractionDigits: 1,
  maximumFractionDigits: 1
});
function $e(e) {
  const t = Ee.reduce((a, o) => {
    const [s, r] = o[e], d = Number(r) - Number(s);
    return a + (e === 1 ? d : d / Number(s) * 100);
  }, 0) / Ee.length;
  return `${Mt.format(t).replace("-", "−")}${e === 1 ? " pp" : "%"}`;
}
const Et = {
  title: "Simulation",
  numbers: [
    [$e(2), "Input tokens"],
    [$e(3), "Latency"],
    [$e(1), "Success rate"]
  ],
  note: `Equal-weight averages of per-setting changes for SKIM-Zero vs. Full History across all ${Ee.length} settings in Table 1.`
}, Se = ["Success rate (%)", "Input tokens (k)", "Wall-clock latency (s)"];
function At([e, t, a], o) {
  const s = o === 0 ? Number(t) - Number(e) : Number(e) - Number(t);
  return `<td>${s <= 0 ? `<strong>${e}</strong>` : e}</td>
    <td class="simulation-skim">${s >= 0 ? `<strong>${t}</strong>` : t}${a ? `<small class="simulation-change${s < 0 ? " is-decrease" : ""}">${a}</small>` : ""}</td>`;
}
const Ct = `
  <section id="table-1" class="simulation-results" aria-labelledby="table-1-title">
    <h3 id="table-1-title">Table 1. Simulation results</h3>
    <p id="table-1-note">Success rates use all valid episodes. Input tokens and wall-clock latency are averaged over matched successful episodes. Success differences are in percentage points (pp).</p>
    <a class="simulation-replay-link" href="#libero">Watch replays with synchronized logs ↑</a>
    <p class="simulation-scroll-hint">Scroll horizontally to see all metrics.</p>
    <div class="simulation-table-scroll" role="region" aria-labelledby="table-1-title" tabindex="0">
      <table class="simulation-table" aria-labelledby="table-1-title" aria-describedby="table-1-note">
        <colgroup></colgroup>
        ${Se.map(() => '<colgroup span="2"></colgroup>').join("")}
        <thead>
          <tr><th scope="col" rowspan="2">Paradigm</th>${Se.map((e) => `<th scope="colgroup" colspan="2">${e}</th>`).join("")}</tr>
          <tr>${Se.map(() => '<th scope="col">Full History</th><th scope="col" class="simulation-skim">SKIM-Zero</th>').join("")}</tr>
        </thead>
        ${_e.map(({ benchmark: e, name: t, results: a }) => `<tbody>
          <tr class="simulation-suite"><th scope="rowgroup" colspan="7"><span class="simulation-suite-label"><strong>${e}</strong> · ${t}</span></th></tr>
          ${a.map(([o, ...s]) => `<tr><th scope="row">${o}</th>${s.map(At).join("")}</tr>`).join("")}
        </tbody>`).join("")}
      </table>
    </div>
  </section>`, Ze = ["#ad73ff", "#ff55c8", "#43eaff"], Rt = [0, 3, 5, 7, 9, 12, 14, 16, 19], Lt = [0, 3, 19], Tt = "./assets/replays/libero/selection-frames.jpg", He = Array.from({ length: 40 }, (e, t) => ({
  column: t % 8,
  row: Math.floor(t / 8)
})), Je = (e) => Math.max(0, Math.min(1, e)), pe = (e) => {
  const t = Je(e);
  return t * t * (3 - 2 * t);
}, re = (e) => {
  const t = Math.sin(e * 127.1 + 311.7) * 43758.5453;
  return t - Math.floor(t);
}, ie = (e, t, a) => e + (t - e) * a;
function Qe({ x: e, y: t, width: a, height: o }, s) {
  return Array.from({ length: s }, (r, d) => {
    const u = d / s * (a + o) * 2;
    return u < a ? { x: e + u, y: t } : u < a + o ? { x: e + a, y: t + u - a } : u < a * 2 + o ? { x: e + a * 2 + o - u, y: t + o } : { x: e, y: t + (a + o) * 2 - u };
  });
}
const Ae = Ze.map((e, t) => ({ x: 92 + t * 254, y: 480 - t * 146, width: 224, height: 140 })), Pt = Ae.map((e) => Qe(e, 180)), Ne = Array.from({ length: 20 }, (e, t) => {
  const a = Rt.indexOf(t), o = a % 3, s = { x: 76 + t % 4 * 216, y: 86 + Math.floor(t / 4) * 116, width: 144, height: 90 }, r = Qe(s, 60);
  return {
    index: t,
    frame: s,
    group: o,
    delay: re(t + 8) * 0.12,
    pixels: r.map((d, u) => ({
      ...d,
      target: a < 0 ? d : Pt[o][Math.floor(a / 3) * r.length + u],
      driftX: (re(t * r.length + u + 1) - 0.4) * 180,
      driftY: 36 + re(t * r.length + u + 2) * 180,
      delay: re(t * r.length + u + 3) * 0.08
    }))
  };
});
function It(e, t, a, o, s) {
  const { index: r, frame: d, group: u } = a, q = r % 5 * 160, f = Math.floor(r / 5) * 100, l = pe((o - 0.4 - a.delay * 0.4) / 0.4), S = u >= 0, b = Lt[u] === r;
  if (s === 1 || l === 1 && !b) return;
  const v = S ? l : s;
  if (v === 0 || l === 1 && b) {
    const { x: w, y: m, width: M, height: n } = v === 0 ? d : Ae[u];
    e.globalAlpha = 1, e.drawImage(t, q, f, 160, 100, w, m, M, n);
    return;
  }
  const y = Ae[u] ?? d, k = Math.sin(l * Math.PI);
  e.globalAlpha = S ? b ? 1 : 1 - l : 1 - s, He.forEach(({ column: w, row: m }, M) => {
    const n = r * He.length + M, i = d.x + w * d.width / 8, p = d.y + m * d.height / 5, h = y.x + (b ? w * y.width / 8 : y.width / 2), $ = y.y + (b ? m * y.height / 5 : y.height / 2), A = S ? k : s, x = (re(n + 1) - 0.5) * 160 * A, E = (40 + re(n + 2) * 140) * A, j = 1 - (S && b ? k * 0.5 : v * 0.85), F = ie(d.width, y.width, l) / 8 * j, P = ie(d.height, y.height, l) / 5 * j;
    e.drawImage(
      t,
      q + w * 20,
      f + m * 20,
      20,
      20,
      Math.round(ie(i, h, l) + x),
      Math.round(ie(p, $, l) - E),
      F,
      P
    );
  });
}
function Ft(e, t) {
  const a = e.querySelector(".method-scroll"), o = a.querySelector(".method-sticky"), s = a.querySelector(".record-selection canvas"), r = s.getContext("2d");
  if (!r) return;
  const d = new Image();
  let u = -1;
  const q = (f) => {
    r.clearRect(0, 0, s.width, s.height);
    const l = pe((f - 0.08) / 0.2);
    if (d.naturalWidth)
      for (const S of Ne) {
        const b = S.group < 0 ? pe((f - 0.14 - S.delay) / 0.24) : 0;
        It(r, d, S, f, b);
      }
    for (const S of Ne) {
      const b = S.group >= 0, v = b ? 0 : pe((f - 0.14 - S.delay) / 0.24);
      if (v !== 1) {
        r.fillStyle = b ? Ze[S.group] : "#7a739f";
        for (const y of S.pixels) {
          const k = pe((f - 0.4 - y.delay) / 0.42), w = Math.sin(k * Math.PI), m = ie(y.x, y.target.x, k) + y.driftX * (b ? w * 0.6 : v), M = ie(y.y, y.target.y, k) - y.driftY * (b ? w : v), n = b ? 0.6 + l * 0.4 : (1 - v) * 0.65, i = b ? 2.8 + k * 0.6 : 3.4 * (1 - v * 0.7);
          r.globalAlpha = n * 0.12, r.fillRect(Math.round(m) - 2, Math.round(M) - 2, i + 4, i + 4), r.globalAlpha = n, r.fillRect(Math.round(m), Math.round(M), i, i);
        }
      }
    }
    r.globalAlpha = 1, s.dataset.progress = f.toFixed(3);
  };
  d.addEventListener("load", () => {
    u >= 0 && q(u);
  }, { once: !0 }), d.src = Tt, t.watch(a, () => {
    if (t.paused && !t.reduced && u >= 0) return;
    const f = Number.parseFloat(getComputedStyle(o).top) || 0, l = Math.max(1, a.offsetHeight - o.offsetHeight), S = t.reduced ? 1 : Je((f - a.getBoundingClientRect().top) / l);
    S !== u && q(S), u = S;
  });
}
const Re = (e, t = 0, a = 1) => Math.max(t, Math.min(a, e)), Bt = (e) => {
  const t = Re(e);
  return t * t * (3 - 2 * t);
};
function jt(e) {
  var v;
  const t = matchMedia("(prefers-reduced-motion: reduce)"), a = e.querySelector("#motion-toggle"), o = /* @__PURE__ */ new Map();
  let s = !1, r = 0, d = 0, u = 0;
  function q(y) {
    r = 0;
    const k = d ? Math.min(0.08, (y - d) / 1e3) : 0;
    if (d && y - d < 32 && !f()) {
      r = requestAnimationFrame(q);
      return;
    }
    d = y, f() || (u += k), o.forEach((w) => {
      w.visible && w.draw(u, f() ? 0 : k);
    }), !f() && [...o.values()].some((w) => w.visible) && (r = requestAnimationFrame(q));
  }
  function f() {
    return s || t.matches || document.hidden || !b;
  }
  function l() {
    r || (d = 0, r = requestAnimationFrame(q));
  }
  function S() {
    e.dataset.motion = f() ? "paused" : "running", a.textContent = s ? "Resume motion" : t.matches || !b ? "Motion reduced" : "Pause motion", a.setAttribute("aria-pressed", String(s || t.matches || !b)), a.disabled = t.matches || !b, l();
  }
  const b = typeof IntersectionObserver > "u" ? null : new IntersectionObserver((y) => {
    y.forEach((k) => {
      const w = o.get(k.target);
      w && (w.visible = k.isIntersecting);
    }), l();
  }, { rootMargin: "60px 0px" });
  return a.addEventListener("click", () => {
    s = !s, S();
  }), (v = t.addEventListener) == null || v.call(t, "change", S), document.addEventListener("visibilitychange", S), S(), {
    get reduced() {
      return t.matches || !b;
    },
    get paused() {
      return f();
    },
    refresh: l,
    watch(y, k) {
      o.set(y, { draw: k, visible: !b }), b == null || b.observe(y), k(u, 0);
    }
  };
}
function Ot(e, t) {
  const a = (o) => {
    const s = Math.sin(o * 127.1 + 311.7) * 43758.5453;
    return s - Math.floor(s);
  };
  ["context", "results"].forEach((o) => {
    const s = e.querySelector(`#${o} .section-head`), r = document.createElement("canvas");
    r.width = 360, r.height = 240, r.className = "particle-glyph", r.setAttribute("aria-hidden", "true"), s.append(r), s.classList.add("has-glyph");
    const d = document.createElement("canvas");
    d.width = 60, d.height = 40;
    const u = d.getContext("2d");
    u.strokeStyle = "#fff", u.fillStyle = "#fff", u.lineWidth = 2, [10, 23, 36, 49].forEach((v, y) => u.fillRect(v, 32 - (y + 1) * 6, 6, (y + 1) * 6)), u.fillRect(7, 34, 50, 1);
    const q = u.getImageData(0, 0, 60, 40).data, f = [];
    for (let v = 0; v < 40; v++) for (let y = 0; y < 60; y++) {
      if (q[(v * 60 + y) * 4 + 3] < 100) continue;
      const k = v * 60 + y, w = Math.sqrt(-2 * Math.log(Math.max(1e-4, a(k + 1)))) * 90, m = a(k + 2) * Math.PI * 2;
      f.push({ x: y * 6, y: v * 6, x0: 180 + Math.cos(m) * w, y0: 120 + Math.sin(m) * w, delay: a(k + 3) * 0.24 });
    }
    const l = r.getContext("2d"), S = getComputedStyle(s).getPropertyValue("--ink").trim() || "#eef0ff";
    let b = 0;
    t.watch(s, (v, y) => {
      const k = r.getBoundingClientRect().top, w = t.reduced ? 1 : Re((innerHeight * 0.95 - k) / Math.max(1, innerHeight * 0.6));
      b += (w - b) * (y ? 1 - Math.exp(-y / 0.14) : 1), l.clearRect(0, 0, 360, 240), l.fillStyle = S;
      for (let m = 0; m < 180; m++) {
        const M = a(m + Math.floor(v * 2) * 53);
        M < 0.65 || (l.globalAlpha = (0.08 + M * 0.1) * (1 - b * 0.6), l.fillRect(Math.floor(a(m) * 60) * 6, Math.floor(a(m + 9) * 40) * 6, 3, 3));
      }
      f.forEach((m, M) => {
        const n = Bt((b - m.delay) / (1 - m.delay)), i = m.x0 + (m.x - m.x0) * n, p = m.y0 + (m.y - m.y0) * n;
        l.fillStyle = M % 11 === 0 ? "#0f9d87" : S, l.globalAlpha = 0.35 + n * 0.6, l.fillRect(i, p, 1.5 + n * 2, 1.5 + n * 2), n > 0 && n < 0.95 && (l.strokeStyle = "#0f9d87", l.globalAlpha = 0.1 * Math.sin(n * Math.PI), l.beginPath(), l.moveTo(m.x0, m.y0), l.lineTo(i, p), l.stroke());
      }), l.globalAlpha = 1, r.dataset.progress = b.toFixed(2);
    });
  });
}
function Ht(e, t) {
  if (typeof IntersectionObserver > "u") return;
  const a = new IntersectionObserver((o) => o.forEach((s) => {
    s.isIntersecting && (s.target.classList.add("is-revealed"), a.unobserve(s.target), s.target.matches(".results") && s.target.querySelectorAll("dd").forEach((r) => {
      const d = r.textContent, u = d.match(/^([−+]?)(\d+(?:\.\d+)?)(.*)$/);
      if (!u || d.includes("→") || t.reduced || t.paused) return;
      const q = performance.now(), f = u[2].includes(".") ? 1 : 0;
      function l(S) {
        const b = t.paused ? 1 : Re((S - q) / 1100);
        r.textContent = u[1] + (Number(u[2]) * (1 - Math.pow(1 - b, 3))).toFixed(f) + u[3], b < 1 ? requestAnimationFrame(l) : r.textContent = d;
      }
      requestAnimationFrame(l);
    }));
  }), { threshold: 0.16 });
  e.querySelectorAll(".section-head h2, .results").forEach((o) => {
    if (o.matches("h2")) {
      const s = o.textContent.match(/[^.]+\.?/g) ?? [];
      o.textContent = "", s.forEach((r, d) => {
        const u = document.createElement("span");
        u.className = "reveal-line";
        const q = document.createElement("span");
        q.textContent = r.trim() + " ", q.style.setProperty("--line-index", String(d)), u.append(q), o.append(u);
      });
    }
    o.classList.add("scroll-reveal"), a.observe(o);
  });
}
function Nt(e) {
  const t = jt(e);
  lt(e, t), Ot(e, t), Ft(e, t), Ht(e, t);
}
const zt = ["a", "d", "e", "f"], Kt = {
  glance: "next request",
  method: "useful records",
  experiments: "runs",
  results: "Less context",
  context: "context consumption"
}, de = (e) => e.replace(/[&<>]/g, (t) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" })[t]);
function Wt(e) {
  const t = new URLSearchParams(location.search).get("h"), a = zt.find((m) => m === t);
  if (Dt(a), !a) return;
  e.classList.add("openers-a", `openers-${a}`);
  const o = [];
  e.querySelectorAll(".section-head").forEach((m) => {
    const M = m.closest("section"), n = m.querySelector("h2");
    if (!M || !n || M.hidden) return;
    const i = m.querySelector(".eyebrow"), p = n.textContent.replace(/\s+/g, " ").trim(), h = i ? i.textContent.split("·")[0].trim() : p;
    o.push({ section: M, head: m, h2: n, label: h, title: p });
    const $ = Kt[M.id];
    let A = de(p);
    $ && p.includes($) && (A = A.replace(de($), `<em>${de($)}</em>`));
    const x = document.createElement("div");
    x.innerHTML = A;
    const E = [];
    x.childNodes.forEach((j) => {
      const F = j.nodeType === 1;
      j.textContent.split(/(\s+)/).forEach((P) => E.push(P.trim() ? `<span class="w">${F ? `<em>${de(P)}</em>` : de(P)}</span>` : P));
    }), n.innerHTML = E.join(""), n.querySelectorAll(".w").forEach((j, F) => j.style.setProperty("--wi", String(F))), n.style.setProperty("--wn", String(n.querySelectorAll(".w").length));
  });
  const s = e.querySelector(".content-nav"), r = [...s.querySelectorAll("nav a")], d = s.querySelector(".wordmark");
  let u = null, q = null, f = null, l = null;
  const S = document.createElement("i");
  S.className = "opener-progress", (a === "d" || a === "f") && (u = document.createElement("span"), u.className = "opener-crumb", u.innerHTML = '<span class="opener-crumb-sep">/</span><span class="opener-crumb-text"><span></span></span>', q = u.querySelector(".opener-crumb-text"), d == null || d.after(u), s.append(S)), a === "e" && (f = document.createElement("div"), f.className = "opener-bar", f.innerHTML = '<div class="opener-bar-inner"><b></b><span></span></div>', f.append(S), e.append(f)), a === "f" && (l = document.createElement("div"), l.className = "opener-rail", l.innerHTML = '<span class="opener-rail-text"></span><i class="opener-rail-line"><i></i></i>', e.append(l));
  let b = -1, v = 0;
  const y = (m, M) => {
    const n = document.createElement("span");
    n.textContent = M, n.className = "in", m.querySelectorAll("span").forEach((i) => {
      i.className = "out", setTimeout(() => i.remove(), 450);
    }), m.append(n), requestAnimationFrame(() => requestAnimationFrame(() => {
      n.className = "";
    }));
  };
  function k() {
    v = 0;
    const m = s.getBoundingClientRect().bottom;
    let M = -1;
    o.forEach((h, $) => {
      h.section.getBoundingClientRect().top <= m + 24 && (M = $);
    }), M >= 0 && o[M].section.getBoundingClientRect().bottom < m && (M = -1);
    const n = o[M], i = n == null ? void 0 : n.section.getBoundingClientRect(), p = i ? Math.min(1, Math.max(0, (m - i.top) / Math.max(1, i.height - (innerHeight - m)))) : 0;
    if (S.style.transform = `scaleX(${p.toFixed(4)})`, M !== b && (b = M, r.forEach((h) => h.classList.toggle("is-current", !!n && h.getAttribute("href") === `#${n.section.id}`)), u && q && (u.classList.toggle("on", !!n), n && y(q, n.label)), f && n && (f.querySelector("b").textContent = n.label, f.querySelector("span").textContent = n.title), l && n && (l.querySelector(".opener-rail-text").textContent = n.label)), f) {
      const h = !!n && n.h2.getBoundingClientRect().bottom < m;
      f.classList.toggle("on", h), f.style.top = `${Math.max(0, m).toFixed(1)}px`;
    }
    if (l) {
      const h = n ? n.section.getBoundingClientRect().left + parseFloat(getComputedStyle(n.section).paddingLeft) : 0;
      l.classList.toggle("on", !!n && h >= 56), l.style.left = `${(h / 2).toFixed(1)}px`, l.style.top = `${m.toFixed(1)}px`, l.querySelector(".opener-rail-line > i").style.transform = `scaleY(${p.toFixed(4)})`, u == null || u.classList.toggle("wide", h >= 56);
    }
  }
  const w = () => {
    v || (v = requestAnimationFrame(k));
  };
  addEventListener("scroll", w, { passive: !0 }), addEventListener("resize", w), k();
}
function Dt(e) {
  if (!new URLSearchParams(location.search).has("h")) return;
  const t = document.createElement("nav");
  t.className = "opener-switch", t.setAttribute("aria-label", "Section opener preview");
  const a = [["", "Current"], ["a", "A"], ["d", "D · Breadcrumb"], ["e", "E · Title bar"], ["f", "F · Margin"]];
  t.innerHTML = a.map(([o, s]) => {
    const r = new URL(location.href);
    return r.searchParams.set("h", o || "none"), r.hash = "glance", `<a href="${r.pathname}${r.search}${r.hash}"${(e ?? "") === o ? ' aria-current="true"' : ""}>${s}</a>`;
  }).join(""), document.body.append(t);
}
const _ = document.querySelector("#app");
if (!_) throw new Error("Missing #app root element.");
const Vt = [
  Et,
  { title: "Real world", numbers: [["−71.9%", "Input tokens"], ["−52.5%", "Latency"], ["69.7% → 85.0%", "Success rate"]] }
], Ut = {
  tokens: { label: "Input tokens", values: [20.1, 4.3], unit: "M", reduction: "78.6%" },
  latency: { label: "Latency", values: [81.7, 20.2], unit: " min", reduction: "75.3%" }
};
_.innerHTML = `
  <header class="content-nav"><div class="shell header">
    <a class="wordmark" href="#top">SKIM<span>.</span></a>
    <nav aria-label="Project sections">
      <a href="#glance">At a Glance</a><a href="#method">Method</a><a href="#experiments">Experiments</a><a href="#results">Results</a>
    </nav>
    <button class="motion-toggle" id="motion-toggle" type="button" aria-pressed="false">Pause motion</button>
  </div></header>
  <section class="shell section" id="glance" aria-labelledby="glance-title">
    <header class="section-head"><p class="eyebrow">At a Glance · Request by request</p><h2 id="glance-title">What belongs in the next request?</h2><p class="section-intro">Watch memory blocks collect, then follow the same history through Full, Sliding Window and SKIM as each request takes shape.</p></header>
    ${it}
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
  ${xt}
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
    <div class="grid two">${Vt.map((e) => `
      <article class="panel results"><h3>${e.title}</h3>
        <dl>${e.numbers.map(([t, a]) => `<div><dt>${a}</dt><dd>${t}</dd></div>`).join("")}</dl>
        ${e.note ? `<p>${e.note}</p>` : ""}
      </article>`).join("")}
    </div>
    ${Ct}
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
Nt(_);
Wt(_);
const Yt = _.querySelector("#comparison");
function et(e) {
  const { label: t, values: a, unit: o, reduction: s } = Ut[e];
  Yt.innerHTML = `
    <p class="chart-summary"><strong>${s} lower</strong> <span>${t.toLowerCase()} with SKIM</span></p>
    ${a.map((r, d) => `
      <div class="bar-row">
        <span>${d === 0 ? "Full History" : "SKIM"}</span><strong>${r.toFixed(1)}${o}</strong>
        <div class="track" aria-hidden="true"><div class="bar ${d === 1 ? "skim-bar" : ""}" style="width:${r / Math.max(...a) * 100}%"></div></div>
      </div>`).join("")}`;
}
const ze = _.querySelectorAll("[data-metric]");
ze.forEach((e) => e.addEventListener("click", () => {
  ze.forEach((t) => t.setAttribute("aria-pressed", String(t === e))), et(e.dataset.metric === "latency" ? "latency" : "tokens");
}));
const Gt = wt(_, Le);
et("tokens");
function Le() {
  var o, s;
  const e = location.hash.slice(1);
  Gt(e);
  const t = document.getElementById(e);
  if (!t || !(_ != null && _.contains(t))) return;
  const a = t.closest(".replay-information-dialog");
  a && !a.open && ((s = (o = a.parentElement) == null ? void 0 : o.querySelector("[data-information-open]")) == null || s.click());
  for (let r = t.parentElement; r && r !== _; r = r.parentElement)
    r instanceof HTMLDetailsElement && (r.open = !0);
  requestAnimationFrame(() => t.scrollIntoView({ behavior: "instant" }));
}
Le();
window.addEventListener("hashchange", Le);
