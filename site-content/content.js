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
], oe = [
  { end: 6, label: "Navigate to the dock" },
  { end: 8, label: "Recover from misalignment" },
  { end: 11, label: "Verify the equipment state" },
  { end: 14, label: "Confirm the latch" },
  { end: 16, label: "Decide what to do next" }
];
function at([e, , t, a = 0, o = 0]) {
  return e === "Vision" || e === "Action" ? (t + a) / 2 : e === "Plan" ? (t + a + t * o) / 3 : t;
}
const re = tt.map((e, t) => ({ id: t, modality: e[0], title: e[1], value: at(e) })), st = 0.6;
function ot(e, t = st) {
  const a = /* @__PURE__ */ new Set();
  for (const o of Ce) {
    const s = e.filter((i) => i.modality === o).sort((i, q) => q.value - i.value || q.id - i.id), n = s.reduce((i, q) => i + q.value, 0);
    let r = 0;
    for (const i of s)
      if (a.add(i.id), r += i.value, t < 1 && n > 0 && r >= n * t) break;
  }
  return a;
}
const ue = 2, ce = 5.6, nt = 2.25, Te = 0.85, Pe = 0.22, de = '<span class="observation-icon" aria-hidden="true"><i></i><i></i><i></i></span>', me = { Vision: "image", Plan: "text", Action: "action", Experience: "experience" }, rt = [
  { name: "Full", policy: "Keep every block" },
  { name: "Sliding Window", policy: "Keep the latest blocks" },
  { name: "SKIM", policy: "Select by score coverage" }
], it = `<div class="panel request-demo" data-playing="false">
  <header class="request-demo-head">
    <h3>Memory over time</h3>
    <div class="request-playback"><span data-request-pass></span><button class="button" type="button" data-request-play>Pause</button><button class="button" type="button" data-request-replay aria-label="Replay memory comparison">↻ Replay</button></div>
  </header>
  <div class="request-controls">
    <label>Model request <output data-request-number aria-live="off"></output><input aria-label="Model request" data-request type="range" min="1" max="${oe.length}" value="1"></label>
    <label>Sliding Window size <output data-request-window-label aria-live="off"></output><input aria-label="Sliding Window size" data-request-window type="range" min="1" max="8" value="4"></label>
  </div>
  <p class="request-goal" data-request-goal></p>
  <div class="request-viewport">
    <div class="request-camera">
      <div class="request-collection">
        <div class="request-source"><span class="request-source-title">Incoming blocks</span><div class="request-emitter" aria-hidden="true">${de}</div><span data-request-incoming></span></div>
        <section class="request-archive" aria-label="Accumulated memory pool">
          <header><h4>Memory pool</h4><span data-request-stored></span></header>
          <ol>${re.map((e) => `<li data-archive-record="${e.id}" data-kind="${me[e.modality]}" data-stored="false" title="${e.id + 1} · ${e.modality} · ${e.title}">${de}<span>${e.id + 1}</span></li>`).join("")}</ol>
        </section>
        <div class="request-transfers" aria-hidden="true">${re.map((e) => `<span class="request-transfer" data-transfer="${e.id}" data-kind="${me[e.modality]}" hidden>${de}<span>${e.id + 1}</span></span>`).join("")}</div>
      </div>
      <div class="request-routing"><span data-request-phase></span><span data-request-context></span></div>
      <div class="request-lanes">${rt.map((e, t) => `<section class="request-lane" data-method="${t}" aria-labelledby="request-method-${t}">
        <header><h4 id="request-method-${t}">${e.name}</h4><span data-request-coverage></span></header>
        <p class="request-policy">${e.policy}</p>
        <ol class="request-memory-pool" aria-label="${e.name} memory blocks in original order">${re.map((a) => `<li data-record="${a.id}" data-block-number="${a.id + 1}" data-kind="${me[a.modality]}" data-status="pending"><div class="request-memory-block"><span class="request-block-head">${de}<span>${a.id + 1}</span></span><strong>${a.title}</strong></div></li>`).join("")}</ol>
        <details><summary>Score coverage</summary><dl data-request-channels></dl></details>
      </section>`).join("")}</div>
    </div>
  </div>
  <div class="request-legend" aria-label="Memory block types">${Ce.map((e) => `<span data-kind="${me[e]}">${de}${e}</span>`).join("")}<span class="request-empty-key">Empty slot · outside this request</span></div>
  <p class="request-status" data-request-status role="status" aria-live="polite" aria-atomic="true"></p>
  <p class="motion-note">Illustrative normalized scores. Each pass shows ${oe.length} model requests. Plays ${ue} times, then holds the final comparison.</p>
</div>`, Ie = (e) => Math.max(0, Math.min(1, e));
function lt(e, t) {
  const a = e.querySelector(".request-demo"), o = a.querySelector("[data-request]"), s = a.querySelector("[data-request-window]"), n = a.querySelector("[data-request-play]"), r = a.querySelector("[data-request-replay]"), i = [...a.querySelectorAll(".request-lane")], q = [...a.querySelectorAll("[data-archive-record]")], b = [...a.querySelectorAll("[data-transfer]")], d = a.querySelector(".request-collection"), m = a.querySelector(".request-viewport"), f = a.querySelector(".request-emitter"), $ = a.querySelector(".request-camera"), y = a.querySelector("[data-request-status]"), S = a.querySelector("[data-request-phase]"), w = a.querySelector("[data-request-pass]");
  let v = 0, R = 1, l = 0, u = !t.reduced, p = !1, g = "", k = "", A = t.paused, x = t.reduced;
  function E() {
    var Z;
    const j = oe[v].end, F = ((Z = oe[v - 1]) == null ? void 0 : Z.end) ?? 0, W = l >= nt, V = Math.min(j - F, Math.max(0, 1 + Math.floor((l - Te) / Pe))), B = F + V, U = W ? "all" : "pool", te = u && !A, T = `${U}-${te}-${R}-${p}-${x}-${u}`;
    T !== k && (k = T, $.dataset.focus = te ? U : "all", a.dataset.playing = String(te), n.disabled = x || p, r.disabled = x, n.textContent = u ? "Pause" : "Play", w.textContent = x ? "Reduced motion" : p ? `Complete · ${ue} passes` : `Pass ${R} / ${ue}`);
    const H = `${v}-${B}-${W}-${s.value}-${p}`;
    if (H !== g) {
      g = H, o.value = String(v + 1), a.querySelector("[data-request-number]").textContent = `${v + 1} / ${oe.length}`, a.querySelector("[data-request-window-label]").textContent = `${s.value} blocks`, a.querySelector("[data-request-goal]").textContent = oe[v].label, a.querySelector("[data-request-incoming]").textContent = `+${j - F} this round`, a.querySelector("[data-request-stored]").textContent = `${B} stored`, S.textContent = W ? `Context for request ${v + 1}` : `Collecting for request ${v + 1}`;
      const G = a.querySelector("[data-request-context]");
      G.textContent = !W && v > 0 ? `Pools show request ${v} until collection ends` : "Stable prefix + current observation in every request", q.forEach((h, L) => {
        h.dataset.stored = String(L < B), h.setAttribute("aria-label", `${L + 1}. ${re[L].modality}. ${re[L].title}. ${L < B ? "Stored in memory pool" : "Awaiting arrival"}`);
      });
      const z = re.slice(0, W ? j : F), c = [new Set(z.map((h) => h.id)), new Set(z.slice(-s.valueAsNumber).map((h) => h.id)), ot(z)];
      i.forEach((h, L) => {
        const N = c[L];
        h.querySelector("[data-request-coverage]").textContent = `${N.size} / ${z.length} blocks`, h.querySelectorAll("[data-record]").forEach((K, J) => {
          const ae = J >= z.length ? "pending" : N.has(J) ? "included" : "omitted";
          K.dataset.status = ae;
          const Y = re[J], X = `${J + 1}. ${Y.modality}. ${Y.title}. Score ${Y.value.toFixed(2)}. ${ae === "included" ? "Included in context" : ae === "omitted" ? "Outside the current context" : "Awaiting selection"}`;
          K.setAttribute("aria-label", X), K.title = X;
        }), h.querySelector("[data-request-channels]").innerHTML = Ce.map((K) => {
          const J = z.filter((X) => X.modality === K), ae = J.reduce((X, fe) => X + fe.value, 0), Y = J.filter((X) => N.has(X.id)).reduce((X, fe) => X + fe.value, 0);
          return `<div><dt>${K}</dt><dd>${ae ? `${Math.round(100 * Y / ae)}%` : "—"}</dd></div>`;
        }).join("");
      }), W && (y.textContent = `Request ${v + 1}. Full keeps ${c[0].size} blocks. Sliding Window keeps ${c[1].size}. SKIM selects ${c[2].size}.${p ? ` ${ue} passes complete.` : ""}`);
    }
    if (x || B === j) {
      b.forEach((G) => {
        G.hidden || (G.hidden = !0);
      });
      return;
    }
    const M = d.getBoundingClientRect(), C = M.width / d.offsetWidth || 1, P = f.getBoundingClientRect(), I = P.left + P.width / 2, D = P.top + P.height / 2;
    b.forEach((G, z) => {
      const c = (l - (z - F) * Pe) / Te;
      if (G.hidden = z < F || z >= j || c < 0 || c >= 1, G.hidden) return;
      const h = q[z].getBoundingClientRect(), L = 1 - Math.pow(1 - Ie(c), 3), N = (I - M.left + (h.left + h.width / 2 - I) * L) / C, K = (D - M.top + (h.top + h.height / 2 - D) * L) / C - Math.sin(c * Math.PI) * 22;
      G.style.transform = `translate(${N}px, ${K}px) translate(-50%, -50%) scale(${1 - c * 0.25})`, G.style.opacity = String(Ie(c * 8));
    });
  }
  function O() {
    v = 0, R = 1, l = 0, p = !1, u = !0, E(), t.refresh();
  }
  o.addEventListener("input", () => {
    v = o.valueAsNumber - 1, l = ce, u = !1, p = !1, E();
  }), s.addEventListener("input", E), r.addEventListener("click", O), n.addEventListener("click", () => {
    u = !u, E(), t.refresh();
  }), x && (l = ce), E(), t.watch(m, (j, F) => {
    (!u || !F) && t.paused === A && t.reduced === x || (t.reduced && !x && (u = !1, l = ce), A = t.paused, x = t.reduced, u && F && (l += F, l >= ce && (v < oe.length - 1 ? (v++, l = 0) : R < ue ? (R++, v = 0, l = 0) : (l = ce, u = !1, p = !0))), E());
  });
}
const he = (e) => {
  const t = Math.floor(e * 10 + 1e-3);
  return `${Math.floor(t / 600)}:${(t % 600 / 10).toFixed(1).padStart(4, "0")}`;
};
function Ke(e, t, a, o) {
  var q;
  if (typeof IntersectionObserver > "u") return;
  let s = !1, n = !1;
  const r = new IntersectionObserver((b) => {
    s = b.some((d) => d.isIntersecting && d.intersectionRatio >= 0.35), i();
  }, { threshold: 0.35, rootMargin: "-70px 0px 0px" });
  function i() {
    var b;
    n || !s || document.hidden || e.closest("[hidden]") || a.disabled || a.getAttribute("aria-pressed") === "true" || t.some((d) => d.readyState < 1 || d.error) || ((b = document.querySelector("#motion-toggle")) == null ? void 0 : b.getAttribute("aria-pressed")) !== "true" && (n = !0, r.disconnect(), o());
  }
  t.forEach((b) => {
    b.addEventListener("loadedmetadata", i), b.addEventListener("play", () => {
      n = !0, r.disconnect();
    }, { once: !0 });
  }), document.addEventListener("visibilitychange", i), (q = document.querySelector("#motion-toggle")) == null || q.addEventListener("click", () => queueMicrotask(i)), r.observe(t[0]);
}
const We = `
  <div class="replay-video-retry" data-video-retry hidden>
    <p class="replay-note" role="status">A recording could not load.</p>
    <button class="button" type="button">Reload video</button>
  </div>`;
function De(e, t, a) {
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
    for (const r of t.filter((i) => i.error)) {
      const i = new URL(r.src);
      i.searchParams.set("reload", n), r.preload = "metadata", r.src = i.href;
    }
    s();
  }), s();
}
const ke = 208, qe = 122, ct = 65, dt = 48, ne = 8, ut = Array.from(
  { length: Math.ceil(qe / ne) },
  (e, t) => Array.from({ length: ke / ne }, (a, o) => {
    const s = o * ne, n = t * ne, r = (t * 37 + o * 17) % 43 / 42;
    return {
      x: s,
      y: n,
      height: Math.min(ne, qe - n),
      delay: (1 - s / ke) * 0.26 + r * 0.18,
      driftX: 12 + r * 51,
      driftY: -14 - (t * 19 + o * 29) % 34,
      spark: (t * 3 + o * 7) % 13 === 0
    };
  })
).flat();
function Fe(e, t, a) {
  const o = e.getContext("2d");
  o.clearRect(0, 0, e.width, e.height), o.fillStyle = "#7fe9d6";
  const s = (t instanceof HTMLImageElement ? t.naturalWidth : t.width) / ke, n = (t instanceof HTMLImageElement ? t.naturalHeight : t.height) / qe;
  for (const r of ut) {
    const i = Math.max(0, (a - r.delay) / (1 - r.delay)), q = i * (0.55 + i * 0.45), b = Math.round(ct + r.x + r.driftX * q), d = Math.round(dt + r.y + r.driftY * q), m = 1 - 0.7 * i;
    o.globalAlpha = 1 - i, o.drawImage(t, r.x * s, r.y * n, ne * s, r.height * n, b, d, Math.ceil(ne * m), Math.ceil(r.height * m)), r.spark && i > 0.06 && (o.globalAlpha = (1 - i) * 0.55, o.fillRect(b, d, Math.ceil(4 * m), Math.ceil(4 * m)));
  }
  o.globalAlpha = 1;
}
const je = { pending: "Not yet observed", kept: "Included in model input", dropped: "Not included in model input", current: "Latest action, included in model input" };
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
  const a = e.querySelector(".memory-flow-board"), o = e.querySelector(".memory-flow-stack"), s = e.querySelector(".memory-flow-deck"), n = e.querySelector(".memory-flow-count"), r = e.querySelector(".memory-flow-budget"), i = [...e.querySelectorAll(".memory-flow-record")].map((f) => ({ element: f, image: f.querySelector("img"), canvas: f.querySelector("canvas"), state: "pending" }));
  let q = -1, b = !1, d = 0;
  function m() {
    cancelAnimationFrame(d), i.forEach(({ element: f, canvas: $ }) => {
      $.hidden = !0, f.classList.remove("is-dissolving");
    });
  }
  return (f, $, y, S, w, v) => {
    if (q === f && b === S && !v) return;
    m();
    const R = a.getBoundingClientRect();
    w && (w = R.bottom > 0 && R.top < innerHeight);
    const l = t.requests[f - 1], u = [], p = [];
    if (i.forEach((g, k) => {
      const A = t.steps[k], x = (l == null ? void 0 : l.states[k]) ?? "pending", E = x === "kept" && A === $ && !S ? "current" : x;
      E === "dropped" && (g.state === "kept" || g.state === "current") && g.image.naturalWidth && u.push(g), (E === "kept" || E === "current") && p.push(g), g.state = E, g.element.dataset.state = E, g.element.setAttribute("aria-label", `Action ${A} · ${je[E]}`), g.element.title = je[E];
    }), r.textContent = y === void 0 ? "—" : `${y.toLocaleString("en-US")} input tokens`, n.textContent = l ? `${l.images} / ${l.candidates} images sent · ${p.length} / ${i.length} sample cards included` : "Waiting for first request", o.hidden = !S || !p.length, S && p.length && !b) {
      const g = s.getBoundingClientRect();
      s.replaceChildren(...p.map(({ image: k }, A) => {
        const x = document.createElement("img");
        x.className = "memory-flow-layer", x.src = k.src, x.alt = "";
        const E = A - (p.length - 1) / 2;
        if (x.style.setProperty("--pile-layer", String(p.length - A)), x.style.setProperty("--pile-rest", `translate(${E * 7}px, ${E * 3}px) rotate(${E * 2}deg)`), w && g.width) {
          const O = k.getBoundingClientRect();
          x.style.setProperty("--pile-start", `translate(${O.left - g.left}px, ${O.top - g.top}px) scale(${O.width / g.width})`), x.style.setProperty("--pile-delay", `${A * 35}ms`), x.classList.add("memory-flow-layer-in");
        }
        return x;
      }));
    } else S || s.replaceChildren();
    if (a.dataset.phase = o.hidden ? "timeline" : "stack", w && !S && f > q && u.length) {
      const g = performance.now();
      for (const { element: A, canvas: x, image: E } of u)
        A.classList.add("is-dissolving"), Fe(x, E, 0), x.hidden = !1;
      const k = (A) => {
        const x = (A - g) / 520;
        if (x >= 1) {
          m();
          return;
        }
        for (const { canvas: E, image: O } of u) Fe(E, O, x);
        d = requestAnimationFrame(k);
      };
      d = requestAnimationFrame(k);
    }
    q = f, b = S;
  };
}
const mt = {
  input: "Input tokens",
  cached: "Cached tokens",
  latency: "Request latency"
}, gt = new Intl.NumberFormat("en", { notation: "compact", maximumFractionDigits: 1 }), ft = new Intl.NumberFormat("en"), Ve = { time: 0, requests: 0, input: 0, cached: 0, latency: 0 };
function Oe(e, t = !1) {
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
function Ge(e, t, a = "input") {
  const o = e.querySelector("canvas"), s = o.getContext("2d"), n = [...e.querySelectorAll("[data-log-metric]")], r = e.querySelector(".replay-log-plot"), i = e.querySelector(".replay-log-legend"), q = matchMedia("(prefers-reduced-motion: reduce)");
  i.innerHTML = t.map((l) => `<div style="--run-color:${l.color}"><span>${l.name}</span><strong></strong><small></small></div>`).join("");
  const b = [...i.querySelectorAll("div")].map((l) => ({
    element: l,
    value: l.querySelector("strong"),
    caption: l.querySelector("small")
  }));
  let d = a, m = a, f = 0, $, y = t.map(() => 0), S = t.map(() => !0);
  const w = Math.max(...t.map((l) => l.duration));
  function v() {
    const l = t.map((M, C) => bt(M.points, y[C]));
    if (b.forEach(({ element: M, value: C, caption: P }, I) => {
      M.hidden = !S[I];
      const D = l[I];
      M.dataset.requests = String(D.requests), M.dataset.time = y[I].toFixed(2), C.textContent = d === "latency" ? `${D.latency.toFixed(2)} s` : `${ft.format(D[d])} tokens`, P.textContent = `${D.requests} requests · ${Oe(y[I], !0)}`;
    }), !s || o.clientWidth === 0) return;
    const u = o.clientWidth, p = o.clientHeight, g = window.devicePixelRatio || 1, k = [Math.round(u * g), Math.round(p * g)];
    (o.width !== k[0] || o.height !== k[1]) && (o.width = k[0], o.height = k[1]), s.setTransform(g, 0, 0, g, 0, 0), s.clearRect(0, 0, u, p);
    const A = getComputedStyle(e), x = A.getPropertyValue("--muted").trim() || "#a5a6ba", E = A.getPropertyValue("--line-strong").trim() || "#4a4d62", O = 16, j = p - 45, F = 52, W = u - 15, V = Math.max(1, ...t.map((M) => {
      var C;
      return ((C = M.points.at(-1)) == null ? void 0 : C[d]) ?? 0;
    })), B = (M) => F + (W - F) * M / w, U = (M) => j - (j - O) * M / V;
    s.font = "11px ui-monospace, monospace", s.textBaseline = "middle", s.fillStyle = x, s.strokeStyle = E, s.lineWidth = 1, s.textAlign = "right";
    for (let M = 0; M <= 4; M++) {
      const C = V * M / 4, P = U(C);
      s.beginPath(), s.moveTo(F, P), s.lineTo(W, P), s.stroke(), s.fillText(gt.format(C), F - 8, P);
    }
    s.textAlign = "center";
    const te = u < 420 ? 2 : 4;
    for (let M = 0; M <= te; M++) {
      const C = w * M / te;
      s.fillText(Oe(C), B(C), j + 14);
    }
    s.fillText("Video time", (F + W) / 2, j + 32);
    function T(M) {
      s.beginPath(), s.moveTo(B(M), O), s.lineTo(B(M), j), s.stroke();
    }
    t.forEach((M, C) => {
      if (!S[C]) return;
      const P = Math.max(0, Math.min(y[C], M.duration));
      s.strokeStyle = M.color, s.fillStyle = M.color, s.globalAlpha = 0.33, s.lineWidth = 1, s.setLineDash([3, 4]);
      for (const I of M.cuts ?? []) I <= P && T(I);
      s.setLineDash([]), s.globalAlpha = 0.65, T(P), s.globalAlpha = 1, H(M, P), s.beginPath(), s.arc(B(P), U(l[C][d]), 4, 0, 2 * Math.PI), s.fill();
    });
    function H(M, C) {
      var I, D;
      let P = 0;
      s.lineWidth = 2, s.beginPath(), s.moveTo(F, U(((I = M.points[0]) == null ? void 0 : I.time) === 0 ? M.points[0][d] : 0)), ((D = M.points[0]) == null ? void 0 : D.time) === 0 && (P = M.points[0][d]);
      for (const Z of M.points) {
        if (Z.time > C + 1e-3) break;
        s.lineTo(B(Math.min(Z.time, C)), U(P)), P = Z[d], s.lineTo(B(Math.min(Z.time, C)), U(P));
      }
      s.lineTo(B(C), U(P)), s.stroke();
    }
  }
  async function R(l, u = !0) {
    var g;
    const p = ++f;
    if (m = l, $ == null || $.cancel(), $ = void 0, n.forEach((k) => k.setAttribute("aria-pressed", String(k.dataset.logMetric === l))), l === d || !u || q.matches || typeof r.animate != "function" || ((g = document.querySelector("#motion-toggle")) == null ? void 0 : g.getAttribute("aria-pressed")) === "true") {
      d = l, v();
      return;
    }
    try {
      if ($ = r.animate([
        { opacity: 1, transform: "translateY(0)" },
        { opacity: 0, transform: "translateY(-8px)" }
      ], { duration: 120, easing: "ease-in", fill: "forwards" }), await $.finished, p !== f) return;
      d = l, v(), $.cancel(), $ = r.animate([
        { opacity: 0, transform: "translateY(10px)" },
        { opacity: 1, transform: "translateY(0)" }
      ], { duration: 220, easing: "cubic-bezier(.16,1,.3,1)" }), await $.finished;
    } catch {
      if (p !== f) return;
      d = l, v();
    }
    p === f && ($ == null || $.cancel(), $ = void 0);
  }
  return n.forEach((l) => l.addEventListener("click", () => {
    R(l.dataset.logMetric);
  })), q.addEventListener("change", () => {
    R(m, !1);
  }), typeof ResizeObserver < "u" && new ResizeObserver(v).observe(o), R(d, !1), (l, u = S) => {
    y = l, S = u, v();
  };
}
function bt(e, t) {
  for (let a = e.length - 1; a >= 0; a--)
    if (e[a].time <= t + 1e-3) return e[a];
  return Ve;
}
const se = ["Full History", "SKIM"], we = new Intl.NumberFormat("en-US"), Be = (e) => `${e.toFixed(2)} s`, ye = (e) => e === null ? "Not reported" : we.format(e), be = (e, t) => e.requests.reduce((a, o) => a + (o[t] ?? 0), 0), xe = {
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
  const { title: a, eyebrow: o, chapters: s } = xe[t], n = t.startsWith("robocasa") ? "latency" : "input", r = `./assets/replays/${t}/`, [i, q, b] = await Promise.all([fetch(`${r}episode.json`), fetch(`${r}frame-map.json`), fetch(`${r}memory.json`)]);
  if (!i.ok || !q.ok || !b.ok) throw new Error("Could not load the local replay data.");
  const d = await i.json(), m = await q.json(), f = await b.json(), $ = d.runs.map((c) => m[c.mode]), y = $.map(({ fps: c, endFrames: h }) => h[h.length - 1] / c), S = Math.max(...y), w = d.runs.reduce((c, h) => c + h.requests.length, 0), v = d.runs.map((c) => c.requests.filter((h) => h.input !== null).length), R = d.runs.some((c, h) => v[h] < c.requests.length), l = $.some((c) => c.alignment === "estimated");
  e.innerHTML = `
    <div class="replay-panel">
      <header class="experiment-case-heading"><p class="eyebrow">${o}</p>
      <h3 id="${t}-title">${a}</h3><p data-instruction></p>${d.model ? `<p class="replay-note">Model · ${d.model}</p>` : ""}</header>
      <div class="experiment-layout">
      <div class="experiment-media">
      <div class="pixel-vessels replay-sim-pair">${d.runs.map((c, h) => `<figure class="pixel-vessel pixel-vessel-${h}">
        <figcaption><span class="pixel-key" aria-hidden="true"></span><strong>${se[h]}</strong></figcaption>
        <video muted playsinline preload="metadata" aria-label="${se[h]} simulation recording" poster="${r}${h === 0 ? "cover" : "nc-cover"}.webp" src="${r}${c.mode}.mp4"></video>
      </figure>`).join("")}</div>
      </div>
      <div class="experiment-log">
      ${Ue}
      </div>
      <div class="experiment-playback">
      <div class="replay-scrub"><button class="button replay-play" id="${t}-stats-play" type="button" aria-label="播放" aria-pressed="false" disabled></button><label for="${t}-time"><output id="${t}-clock">0:00.0 / ${he(S)}</output></label><input id="${t}-time" type="range" min="0" max="${S}" step="0.05" value="0" aria-label="播放进度" disabled></div>
      <p class="replay-note" data-sync-error role="status" hidden></p>
      ${We}
      <p class="replay-note">${l ? "Estimated video alignment. Unreported internal action frames are fitted to each recording’s length. " : ""}Requests are grouped at the end of their logged action. Setup requests appear at 0:00. Token counts and summed model request latency come from the request logs. The recordings omit model waiting time.</p>
      ${R ? `<p class="replay-note">Token usage reported: ${d.runs.map((c, h) => `${se[h]} ${v[h]}/${c.requests.length}`).join(" · ")}. Latency includes all requests.</p>` : ""}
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
        <div class="memory-flow-methods">${d.runs.map((c, h) => pt(f[c.mode], se[h], `${t}-${h}`, (L) => `${r}${c.mode}-obs-${L}.jpg`)).join("")}</div>
        <p class="replay-note">The token badge shows the current request. The main chart shows cumulative usage.</p>
      </section>
      <div class="replay-head replay-history"><div><p class="eyebrow">Task History</p><h3>Jump to a recorded moment</h3></div><span class="replay-tag">Full History thumbnails · shared video clock</span></div>
      <div class="replay-frames">${s.map((c, h) => `<button type="button" data-chapter="${c}" aria-pressed="${h === 0}" disabled><img width="256" height="256" src="${r}frame-${c}.jpg" alt="" loading="lazy"><span>${c === 0 ? "Initial scene" : h === s.length - 1 ? "Final scene" : `Checkpoint ${String(h).padStart(2, "0")}`} <b>${vt(c)}</b></span></button>`).join("")}</div>
      </div>
      <section aria-labelledby="${t}-request-log"><h3 id="${t}-request-log">Request data (${w} rows)</h3><div class="cost-scroll" role="region" aria-label="Request data" tabindex="0">
      <table class="cost-table"><thead><tr>${["Run", "Request", "Latest action", l ? "Estimated video time" : "Video time", "Input tokens", "Cached input", "Output tokens", "Latency"].map((c) => `<th scope="col">${c}</th>`).join("")}</tr></thead><tbody>${d.runs.map((c, h) => c.requests.map((L, N) => `<tr><th scope="row">${se[h]}</th><td>${N + 1}</td><td>${L.step ?? "—"}</td><td>${L.step === null ? "Setup" : `${($[h].endFrames[L.step] / $[h].fps).toFixed(2)} s`}</td><td>${ye(L.input)}</td><td>${ye(L.cached)}</td><td>${ye(L.output)}</td><td>${Be(L.latency)}</td></tr>`).join("")).join("")}</tbody></table></div></section>
      <section aria-labelledby="${t}-totals-title"><h3 id="${t}-totals-title">Episode totals</h3>
      <div class="cost-scroll" role="region" aria-label="Episode totals" tabindex="0"><table class="cost-table"><thead><tr><th scope="col">Metric</th>${se.map((c) => `<th scope="col">${c}</th>`).join("")}</tr></thead><tbody>${[
    ["Task outcome", ...d.runs.map((c) => c.success ? "Success" : "Failure")],
    ["Robot actions", ...d.runs.map((c) => c.steps)],
    ["Model requests", ...d.runs.map((c) => c.requests.length)],
    ["Total input tokens (incl. cached)", ...d.runs.map((c) => we.format(be(c, "input")))],
    ["Total cached input tokens", ...d.runs.map((c) => we.format(be(c, "cached")))],
    ["Summed model request latency", ...d.runs.map((c) => Be(be(c, "latency")))],
    ...d.runs.every((c) => c.elapsed !== void 0) ? [["Total run elapsed", ...d.runs.map((c) => `${c.elapsed.toFixed(1)} s`)]] : [],
    ["Task wall-clock duration", ...d.runs.map((c) => `${c.duration.toFixed(2)} s`)]
  ].map(([c, h, L]) => `<tr><th scope="row">${c}</th><td>${h}</td><td>${L}</td></tr>`).join("")}</tbody></table></div>
      <p class="replay-note">Both runs start with the same task and seed. Totals reflect each run’s request count and usage per request.</p>
      </section>
      </div>
      </dialog>
      </div>
    </div>`, e.querySelector("[data-instruction]").textContent = d.task;
  const u = [...e.querySelectorAll("video")], p = u[y.indexOf(S)], g = [...e.querySelectorAll("[data-chapter]")], k = e.querySelector(`#${t}-time`), A = e.querySelector(`#${t}-clock`), x = e.querySelector(`#${t}-stats-play`), E = e.querySelector(".replay-information-dialog"), O = e.querySelector("[data-information-open]"), j = e.querySelector("[data-sync-error]"), F = [...e.querySelectorAll(".replay-memory .memory-flow-method")].map((c, h) => ht(c, f[d.runs[h].mode])), W = window.matchMedia("(prefers-reduced-motion: reduce)"), V = document.querySelector("#motion-toggle"), B = $.map((c) => c.endFrames.map((h) => h / c.fps)), U = d.runs.map((c, h) => c.requests.map((L) => L.step === null ? 0 : B[h][L.step])), te = Ge(e.querySelector(".replay-log-chart"), d.runs.map((c, h) => ({
    name: se[h],
    color: h === 0 ? "#646158" : "#346b59",
    duration: y[h],
    points: yt(c.requests, U[h])
  })), n);
  let T = 0, H = !1, M = 0;
  function C(c = !1, h = !1) {
    k.value = String(T), A.value = `${he(T)} / ${he(S)}`, x.setAttribute("aria-pressed", String(H)), x.setAttribute("aria-label", H ? "暂停" : T >= S ? "重新播放" : "播放");
    const L = s.filter((N) => N <= T + 1e-3).length - 1;
    g.forEach((N, K) => N.setAttribute("aria-pressed", String(K === L))), te(y.map((N) => Math.min(T, N))), d.runs.forEach((N, K) => {
      const J = U[K].filter((X) => X <= T + 1e-3).length, ae = T >= y[K], Y = N.requests[J - 1];
      F[K](J, (Y == null ? void 0 : Y.step) ?? null, (Y == null ? void 0 : Y.input) ?? void 0, ae, c && !W.matches && (V == null ? void 0 : V.getAttribute("aria-pressed")) !== "true", h || !c);
    });
  }
  function P() {
    M++, H = !1, u.forEach((c) => c.pause());
  }
  function I(c) {
    P(), T = Math.max(0, Math.min(c, S)), u.forEach((h, L) => {
      h.currentTime = Math.min(T, y[L]);
    }), C(!1, !0);
  }
  function D(c) {
    j.hidden = !1, j.textContent = c;
  }
  function Z(c) {
    x.disabled = k.disabled = !c, g.forEach((h) => {
      h.disabled = !c;
    });
  }
  async function G() {
    if (H) {
      T = p.currentTime, I(T);
      return;
    }
    T >= S ? I(0) : I(T), j.hidden = !0;
    const c = M;
    H = !0, C();
    try {
      await Promise.all(u.map((h, L) => T < y[L] ? h.play() : Promise.resolve()));
    } catch {
      c === M && (P(), C(), D("Playback could not start. Try playing again."));
    }
  }
  x.addEventListener("click", () => {
    G();
  }), p.addEventListener("timeupdate", () => {
    H && (T = p.currentTime, u.forEach((c, h) => {
      c !== p && (T >= y[h] ? (c.paused || c.pause(), c.currentTime !== y[h] && (c.currentTime = y[h])) : !c.seeking && Math.abs(c.currentTime - T) > 0.15 && (c.currentTime = T));
    }), C(!0));
  }), p.addEventListener("ended", () => {
    H && (P(), T = S, C(!0, !0));
  });
  function z() {
    if (!u.some((c) => c.readyState < 1)) {
      if (u.some((c, h) => Math.abs(c.duration - y[h]) >= 0.05)) {
        D("The recording lengths do not match the local action frame map.");
        return;
      }
      j.hidden = !0, Z(!0), T > 0 && I(T);
    }
  }
  return u.forEach((c) => c.addEventListener("loadedmetadata", z)), De(e, u, () => {
    P(), Z(!1), j.hidden = !0, C();
  }), k.addEventListener("input", () => I(k.valueAsNumber)), g.forEach((c) => c.addEventListener("click", () => I(Number(c.dataset.chapter)))), O.addEventListener("click", () => {
    E.open || (E.showModal(), C(!1, !0));
  }), E.querySelector("[data-information-close]").addEventListener("click", () => E.close()), E.addEventListener("click", (c) => {
    if (c.target !== E) return;
    const h = E.getBoundingClientRect();
    (c.clientX < h.left || c.clientX > h.right || c.clientY < h.top || c.clientY > h.bottom) && E.close();
  }), W.addEventListener("change", () => C()), V == null || V.addEventListener("click", () => {
    V.getAttribute("aria-pressed") === "true" && H && I(p.currentTime);
  }), document.addEventListener("visibilitychange", () => {
    document.hidden && H && I(p.currentTime);
  }), C(), z(), Ke(e, u, x, G), {
    stop: () => {
      H && I(p.currentTime), E.close();
    }
  };
}
const Ye = {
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
  ...Ye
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
  const t = ge[e], a = `./assets/replays/${e}/`, o = Xe.slice(0, t.durations.length), s = e === "real-robot", n = e in Ye;
  return `
  <div class="robot-replay-panel">
    <header class="experiment-case-heading">
      <p class="eyebrow">Real-robot replay · ${n ? "Desk organization" : "Task 7"} · ${t.stage}</p>
      <h3 id="${e}-title">${t.title}</h3>
      <p>${t.description}</p>
    </header>
    <div class="experiment-layout">
    <div class="real-replay experiment-media">
      <div class="real-replay-videos">
        ${o.map((r, i) => `<figure data-run-panel="${i}" ${i ? `id="${e}-full"` : ""}>
          <figcaption><strong>${r.name}</strong><span>${t.durations[i]}</span></figcaption>
          <video muted playsinline preload="metadata" poster="${a}${r.file === "nc" ? "cover" : "full-cover"}.webp" aria-label="${r.name} · ${t.label}${s ? " excerpt" : " continuous recording"}" src="${a}${n && r.file === "nc" ? "skim" : r.file}.mp4"></video>
        </figure>`).join("")}
      </div>
    </div>
    ${n ? "" : `<div class="experiment-log">
      <div data-robot-log><p role="status">Loading request log…</p></div>
    </div>`}
    <div class="experiment-playback">
      <div class="replay-scrub"><button class="button replay-play" type="button" data-play-both aria-label="播放" aria-pressed="false" disabled></button><label for="${e}-time"><output data-replay-clock>0:00.0</output></label><input id="${e}-time" type="range" min="0" max="0" step="0.05" value="0" aria-label="播放进度" disabled></div>
      <p class="replay-note" data-playback-error role="status" hidden>播放失败，请重试。</p>
      ${We}
      ${n ? St : `<p class="replay-note">${s ? "Log times are approximately aligned to the original recording. Dashed lines mark cuts. The totals include recorded requests before and between the excerpts." : "Log times are approximately aligned to the recording. Cumulative totals include requests before this chapter. Each comparison starts at the same subtask in its own run."}</p>
      <p class="replay-note" data-usage-note hidden></p>`}
      <p class="real-replay-note">${s ? "Edited excerpts at original speed. Cuts skip intervening portions of each recording." : "Continuous chapter at original speed."}</p>
      ${s ? `<div class="replay-frames real-replay-cues" role="group" aria-label="Jump to an action">
        ${Me.map((r, i) => `<button type="button" aria-pressed="${i === 0}"><img src="${a}${r.image}" width="320" height="180" loading="lazy" alt=""><span>${r.name}</span></button>`).join("")}
      </div>` : ""}
    </div>
    </div>
  </div>`;
}
function qt(e, t = "real-robot") {
  e.innerHTML = kt(t);
  const a = `./assets/replays/${t}/`, o = Xe.slice(0, ge[t].durations.length), s = [...e.querySelectorAll("video")], n = e.querySelector("[data-play-both]"), r = e.querySelector(".replay-scrub input"), i = e.querySelector("[data-replay-clock]"), q = e.querySelector("[data-playback-error]"), b = [...e.querySelectorAll(".real-replay-cues button")];
  let d = 0, m = 0, f;
  function $() {
    f == null || f(s.map((k) => k.currentTime));
    const u = Math.max(...s.map((k) => Number.isFinite(k.duration) ? k.duration : 0)), p = Math.max(...s.map((k) => k.currentTime));
    r.max = String(u), r.value = String(p), i.value = `${he(p)} / ${he(u)}`;
    const g = s.every((k) => k.readyState >= 1 && !k.error);
    n.disabled = r.disabled = !g, b.forEach((k) => {
      k.disabled = !g;
    });
  }
  function y(u) {
    m = u, b.forEach((p, g) => p.setAttribute("aria-pressed", String(g === u)));
  }
  function S(u) {
    const p = s[u];
    p.preload = "metadata", p.currentTime = t === "real-robot" ? Me[m].times[u] : 0, $();
  }
  function w() {
    d++, s.forEach((u) => u.pause()), v();
  }
  b.forEach((u, p) => u.addEventListener("click", () => {
    w(), y(p), s.forEach((g, k) => S(k));
  }));
  function v() {
    const u = s.some((p) => !p.paused && !p.ended);
    n.setAttribute("aria-pressed", String(u)), n.setAttribute("aria-label", u ? "暂停" : s.every((p) => p.ended) ? "重新播放" : "播放");
  }
  async function R() {
    if (n.getAttribute("aria-pressed") === "true") {
      w();
      return;
    }
    s.every((p) => p.ended) && s.forEach((p, g) => S(g)), q.hidden = !0, n.setAttribute("aria-pressed", "true"), n.setAttribute("aria-label", "暂停");
    const u = ++d;
    try {
      await Promise.all(s.filter((p) => !p.ended).map((p) => p.play()));
    } catch {
      u === d && (w(), q.hidden = !1);
    }
    u === d && v();
  }
  n.addEventListener("click", () => {
    R();
  }), r.addEventListener("input", () => {
    const u = r.valueAsNumber;
    w(), s.forEach((p) => {
      p.currentTime = Math.min(u, p.duration);
    }), $();
  }), s.forEach((u, p) => {
    for (const g of ["play", "pause", "ended"]) u.addEventListener(g, v);
    for (const g of ["loadedmetadata", "seeking", "seeked", "ended", "error"]) u.addEventListener(g, $);
    u.addEventListener("timeupdate", () => {
      if ($(), t !== "real-robot" || p !== 0 || u.seeking) return;
      const g = Me.reduce((k, A, x) => A.times[p] <= u.currentTime ? x : k, 0);
      g !== m && y(g);
    });
  }), De(e, s, w);
  const l = e.querySelector("[data-robot-log]");
  return l && fetch(`${a}request-log.json`).then(async (u) => {
    if (!u.ok) throw new Error("Could not load robot request log");
    const p = await u.json();
    l.innerHTML = Ue, f = Ge(l.querySelector(".replay-log-chart"), o.map((A) => ({
      name: A.name,
      color: A.color,
      ...p.runs[A.file]
    })));
    const g = o.filter((A) => p.runs[A.file].missingUsageRequests), k = e.querySelector("[data-usage-note]");
    k.hidden = g.length === 0, k.textContent = g.map((A) => `${A.name} has ${p.runs[A.file].missingUsageRequests} earlier requests with unreported token usage.`).join(" ") + " Token totals sum reported usage. Latency includes every request.", $();
  }).catch(() => {
    l.innerHTML = '<p role="status">The request log could not load. Refresh the page to retry.</p>';
  }), document.addEventListener("visibilitychange", () => {
    document.hidden && w();
  }), $(), Ke(e, s, n, R), w;
}
const ee = [
  ...Object.keys(xe).map((e) => ({
    id: e,
    kind: "Simulation",
    label: xe[e].label,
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
  return ((t = ee.map(({ id: a }, o) => ({ id: a, index: o })).sort((a, o) => o.id.length - a.id.length).find(({ id: a }) => e === a || e.startsWith(`${a}-`))) == null ? void 0 : t.index) ?? -1;
}
const wt = `
  <section class="shell section" id="experiments" aria-labelledby="experiments-title">
    <header class="section-head">
      <p class="eyebrow">Experiments</p>
      <h2 id="experiments-title">Watch the runs</h2>
      <p class="section-intro">Compare SKIM and Full History side by side. Follow the request log where available.</p>
    </header>
    <div class="experiment-workspace">
      <aside class="experiment-playlist" aria-label="Recording playlist">
        <div class="experiment-playlist-tools">
          <output data-playlist-position aria-live="polite">1 / ${ee.length}</output>
          <div class="experiment-scroll-controls" role="group" aria-label="Scroll recordings">
            <button type="button" data-playlist-scroll="-1" aria-label="Scroll to earlier recordings" aria-controls="experiment-tabs"><span aria-hidden="true">↑</span></button>
            <button type="button" data-playlist-scroll="1" aria-label="Scroll to later recordings" aria-controls="experiment-tabs"><span aria-hidden="true">↓</span></button>
          </div>
        </div>
        <div class="experiment-tabs" id="experiment-tabs" role="tablist" aria-label="Experiment recordings">
          ${ee.map(({ id: e, kind: t, label: a, coverSize: [o, s] }, n) => `
            <button class="experiment-tab" id="${e}-tab" type="button" role="tab" aria-controls="${e}" aria-selected="${n === 0}" tabindex="${n === 0 ? 0 : -1}">
              <img src="./assets/replays/${e}/cover.webp" alt="" width="${o}" height="${s}" loading="lazy" decoding="async">
              <span class="experiment-tab-copy"><small>${t}</small><strong>${a}</strong></span>
              <span class="experiment-tab-icon" aria-hidden="true"></span>
            </button>`).join("")}
        </div>
      </aside>
      <div class="experiment-stage">
        ${ee.map(({ id: e, label: t, kind: a }, o) => `<div class="experiment-panel${a === "Simulation" ? " recorded-replay" : ""}" id="${e}" role="tabpanel" aria-labelledby="${e}-tab"${o ? " hidden" : ""} tabindex="0">
          <p data-replay-loading role="status">Loading ${t} recording…</p>
        </div>`).join("")}
      </div>
    </div>
  </section>`;
function xt(e, t) {
  const a = e.querySelector(".experiment-tabs"), o = ee.map(({ id: l }) => e.querySelector(`#${l}-tab`)), s = ee.map(({ id: l }) => e.querySelector(`#${l}`)), n = s.map(() => {
  }), r = s.map(() => !1), i = e.querySelector("[data-playlist-position]"), q = [...e.querySelectorAll("[data-playlist-scroll]")], b = matchMedia("(min-width: 820px)"), d = matchMedia("(prefers-reduced-motion: reduce)");
  let m = 0;
  function f() {
    const l = b.matches ? a.scrollTop : a.scrollLeft, u = b.matches ? a.scrollHeight - a.clientHeight : a.scrollWidth - a.clientWidth;
    q[0].disabled = l <= 1, q[1].disabled = l >= u - 1;
  }
  function $() {
    const l = a.getBoundingClientRect(), u = o[m].getBoundingClientRect(), p = b.matches ? u.top - l.top : u.left - l.left, g = b.matches ? u.bottom - l.bottom : u.right - l.right;
    if (p >= 2 && g <= -2) return;
    if (b.matches) {
      const A = parseFloat(getComputedStyle(a).rowGap) || 0, x = u.height + A, E = Math.max(1, Math.floor((a.clientHeight - 6 + A) / x)), O = p < 3 ? m : m - E + 1;
      a.scrollTo({ top: Math.max(0, O * x), behavior: "instant" });
      return;
    }
    const k = p < 3 ? p - 3 : g + 3;
    a.scrollBy({
      left: k,
      behavior: "instant"
    });
  }
  function y() {
    const l = parseFloat(getComputedStyle(a).rowGap) || 0;
    a.style.setProperty("--playlist-height", `${o[0].getBoundingClientRect().height * 4 + l * 3 + 6}px`), a.setAttribute("aria-orientation", b.matches ? "vertical" : "horizontal"), f(), $();
  }
  b.addEventListener("change", y), new ResizeObserver(y).observe(o[0]), a.addEventListener("scroll", f, { passive: !0 }), q.forEach((l) => l.addEventListener("click", () => {
    const u = Number(l.dataset.playlistScroll), p = parseFloat(getComputedStyle(a).rowGap) || 0, g = o[0].getBoundingClientRect().height + p, k = Math.max(1, Math.floor((a.clientHeight - 6 + p) / g));
    a.scrollBy({
      top: b.matches ? u * g * k : 0,
      left: b.matches ? 0 : u * a.clientWidth,
      behavior: d.matches ? "instant" : "smooth"
    });
  }));
  function S(l) {
    if (r[l]) return;
    r[l] = !0;
    const u = ee[l], p = s[l];
    if (u.kind === "Real robot") {
      n[l] = qt(p, u.id);
      return;
    }
    $t(p, u.id).then(({ stop: g }) => {
      n[l] = g, m !== l && g(), ve(location.hash.slice(1)) === l && t();
    }).catch(() => {
      r[l] = !1, p.innerHTML = `<p role="status">The ${u.label} recording could not load.</p><button class="button" type="button">Retry loading</button>`, p.querySelector("button").addEventListener("click", () => S(l));
    });
  }
  function w(l) {
    var u;
    l !== m && ((u = n[m]) == null || u.call(n)), m = l, s.forEach((p, g) => {
      p.hidden = g !== l;
    }), o.forEach((p, g) => {
      p.setAttribute("aria-selected", String(g === l)), p.tabIndex = g === l ? 0 : -1;
    }), i.value = `${l + 1} / ${ee.length}`, S(l), requestAnimationFrame($);
  }
  o.forEach((l, u) => {
    function p(g) {
      w(g), history.replaceState(null, "", `#${ee[g].id}`);
    }
    l.addEventListener("click", () => p(u)), l.addEventListener("keydown", (g) => {
      const k = g.key, A = b.matches ? "ArrowDown" : "ArrowRight", x = b.matches ? "ArrowUp" : "ArrowLeft";
      if (![A, x, "Home", "End"].includes(k)) return;
      g.preventDefault();
      const E = k === "Home" ? 0 : k === "End" ? o.length - 1 : (u + (k === A ? 1 : -1) + o.length) % o.length;
      p(E), o[E].focus({ preventScroll: !0 });
    });
  });
  function v(l) {
    const u = ve(l);
    u >= 0 && w(u);
  }
  const R = ve(location.hash.slice(1));
  return w(Math.max(0, R)), y(), v;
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
    const [s, n] = o[e], r = Number(n) - Number(s);
    return a + (e === 1 ? r : r / Number(s) * 100);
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
}, ie = (e) => {
  const t = Math.sin(e * 127.1 + 311.7) * 43758.5453;
  return t - Math.floor(t);
}, le = (e, t, a) => e + (t - e) * a;
function Qe({ x: e, y: t, width: a, height: o }, s) {
  return Array.from({ length: s }, (n, r) => {
    const i = r / s * (a + o) * 2;
    return i < a ? { x: e + i, y: t } : i < a + o ? { x: e + a, y: t + i - a } : i < a * 2 + o ? { x: e + a * 2 + o - i, y: t + o } : { x: e, y: t + (a + o) * 2 - i };
  });
}
const Ae = Ze.map((e, t) => ({ x: 92 + t * 254, y: 480 - t * 146, width: 224, height: 140 })), Pt = Ae.map((e) => Qe(e, 180)), Ne = Array.from({ length: 20 }, (e, t) => {
  const a = Rt.indexOf(t), o = a % 3, s = { x: 76 + t % 4 * 216, y: 86 + Math.floor(t / 4) * 116, width: 144, height: 90 }, n = Qe(s, 60);
  return {
    index: t,
    frame: s,
    group: o,
    delay: ie(t + 8) * 0.12,
    pixels: n.map((r, i) => ({
      ...r,
      target: a < 0 ? r : Pt[o][Math.floor(a / 3) * n.length + i],
      driftX: (ie(t * n.length + i + 1) - 0.4) * 180,
      driftY: 36 + ie(t * n.length + i + 2) * 180,
      delay: ie(t * n.length + i + 3) * 0.08
    }))
  };
});
function It(e, t, a, o, s) {
  const { index: n, frame: r, group: i } = a, q = n % 5 * 160, b = Math.floor(n / 5) * 100, d = pe((o - 0.4 - a.delay * 0.4) / 0.4), m = i >= 0, f = Lt[i] === n;
  if (s === 1 || d === 1 && !f) return;
  const $ = m ? d : s;
  if ($ === 0 || d === 1 && f) {
    const { x: w, y: v, width: R, height: l } = $ === 0 ? r : Ae[i];
    e.globalAlpha = 1, e.drawImage(t, q, b, 160, 100, w, v, R, l);
    return;
  }
  const y = Ae[i] ?? r, S = Math.sin(d * Math.PI);
  e.globalAlpha = m ? f ? 1 : 1 - d : 1 - s, He.forEach(({ column: w, row: v }, R) => {
    const l = n * He.length + R, u = r.x + w * r.width / 8, p = r.y + v * r.height / 5, g = y.x + (f ? w * y.width / 8 : y.width / 2), k = y.y + (f ? v * y.height / 5 : y.height / 2), A = m ? S : s, x = (ie(l + 1) - 0.5) * 160 * A, E = (40 + ie(l + 2) * 140) * A, O = 1 - (m && f ? S * 0.5 : $ * 0.85), j = le(r.width, y.width, d) / 8 * O, F = le(r.height, y.height, d) / 5 * O;
    e.drawImage(
      t,
      q + w * 20,
      b + v * 20,
      20,
      20,
      Math.round(le(u, g, d) + x),
      Math.round(le(p, k, d) - E),
      j,
      F
    );
  });
}
function Ft(e, t) {
  const a = e.querySelector(".method-scroll"), o = a.querySelector(".method-sticky"), s = a.querySelector(".record-selection canvas"), n = s.getContext("2d");
  if (!n) return;
  const r = new Image();
  let i = -1;
  const q = (b) => {
    n.clearRect(0, 0, s.width, s.height);
    const d = pe((b - 0.08) / 0.2);
    if (r.naturalWidth)
      for (const m of Ne) {
        const f = m.group < 0 ? pe((b - 0.14 - m.delay) / 0.24) : 0;
        It(n, r, m, b, f);
      }
    for (const m of Ne) {
      const f = m.group >= 0, $ = f ? 0 : pe((b - 0.14 - m.delay) / 0.24);
      if ($ !== 1) {
        n.fillStyle = f ? Ze[m.group] : "#7a739f";
        for (const y of m.pixels) {
          const S = pe((b - 0.4 - y.delay) / 0.42), w = Math.sin(S * Math.PI), v = le(y.x, y.target.x, S) + y.driftX * (f ? w * 0.6 : $), R = le(y.y, y.target.y, S) - y.driftY * (f ? w : $), l = f ? 0.6 + d * 0.4 : (1 - $) * 0.65, u = f ? 2.8 + S * 0.6 : 3.4 * (1 - $ * 0.7);
          n.globalAlpha = l * 0.12, n.fillRect(Math.round(v) - 2, Math.round(R) - 2, u + 4, u + 4), n.globalAlpha = l, n.fillRect(Math.round(v), Math.round(R), u, u);
        }
      }
    }
    n.globalAlpha = 1, s.dataset.progress = b.toFixed(3);
  };
  r.addEventListener("load", () => {
    i >= 0 && q(i);
  }, { once: !0 }), r.src = Tt, t.watch(a, () => {
    if (t.paused && !t.reduced && i >= 0) return;
    const b = Number.parseFloat(getComputedStyle(o).top) || 0, d = Math.max(1, a.offsetHeight - o.offsetHeight), m = t.reduced ? 1 : Je((b - a.getBoundingClientRect().top) / d);
    m !== i && q(m), i = m;
  });
}
const Re = (e, t = 0, a = 1) => Math.max(t, Math.min(a, e)), jt = (e) => {
  const t = Re(e);
  return t * t * (3 - 2 * t);
};
function Ot(e) {
  var $;
  const t = matchMedia("(prefers-reduced-motion: reduce)"), a = e.querySelector("#motion-toggle"), o = /* @__PURE__ */ new Map();
  let s = !1, n = 0, r = 0, i = 0;
  function q(y) {
    n = 0;
    const S = r ? Math.min(0.08, (y - r) / 1e3) : 0;
    if (r && y - r < 32 && !b()) {
      n = requestAnimationFrame(q);
      return;
    }
    r = y, b() || (i += S), o.forEach((w) => {
      w.visible && w.draw(i, b() ? 0 : S);
    }), !b() && [...o.values()].some((w) => w.visible) && (n = requestAnimationFrame(q));
  }
  function b() {
    return s || t.matches || document.hidden || !f;
  }
  function d() {
    n || (r = 0, n = requestAnimationFrame(q));
  }
  function m() {
    e.dataset.motion = b() ? "paused" : "running", a.textContent = s ? "Resume motion" : t.matches || !f ? "Motion reduced" : "Pause motion", a.setAttribute("aria-pressed", String(s || t.matches || !f)), a.disabled = t.matches || !f, d();
  }
  const f = typeof IntersectionObserver > "u" ? null : new IntersectionObserver((y) => {
    y.forEach((S) => {
      const w = o.get(S.target);
      w && (w.visible = S.isIntersecting);
    }), d();
  }, { rootMargin: "60px 0px" });
  return a.addEventListener("click", () => {
    s = !s, m();
  }), ($ = t.addEventListener) == null || $.call(t, "change", m), document.addEventListener("visibilitychange", m), m(), {
    get reduced() {
      return t.matches || !f;
    },
    get paused() {
      return b();
    },
    refresh: d,
    watch(y, S) {
      o.set(y, { draw: S, visible: !f }), f == null || f.observe(y), S(i, 0);
    }
  };
}
function Bt(e, t) {
  const a = (o) => {
    const s = Math.sin(o * 127.1 + 311.7) * 43758.5453;
    return s - Math.floor(s);
  };
  ["context", "results"].forEach((o) => {
    const s = e.querySelector(`#${o} .section-head`), n = document.createElement("canvas");
    n.width = 360, n.height = 240, n.className = "particle-glyph", n.setAttribute("aria-hidden", "true"), s.append(n), s.classList.add("has-glyph");
    const r = document.createElement("canvas");
    r.width = 60, r.height = 40;
    const i = r.getContext("2d");
    i.strokeStyle = "#fff", i.fillStyle = "#fff", i.lineWidth = 2, [10, 23, 36, 49].forEach(($, y) => i.fillRect($, 32 - (y + 1) * 6, 6, (y + 1) * 6)), i.fillRect(7, 34, 50, 1);
    const q = i.getImageData(0, 0, 60, 40).data, b = [];
    for (let $ = 0; $ < 40; $++) for (let y = 0; y < 60; y++) {
      if (q[($ * 60 + y) * 4 + 3] < 100) continue;
      const S = $ * 60 + y, w = Math.sqrt(-2 * Math.log(Math.max(1e-4, a(S + 1)))) * 90, v = a(S + 2) * Math.PI * 2;
      b.push({ x: y * 6, y: $ * 6, x0: 180 + Math.cos(v) * w, y0: 120 + Math.sin(v) * w, delay: a(S + 3) * 0.24 });
    }
    const d = n.getContext("2d"), m = getComputedStyle(s).getPropertyValue("--ink").trim() || "#eef0ff";
    let f = 0;
    t.watch(s, ($, y) => {
      const S = n.getBoundingClientRect().top, w = t.reduced ? 1 : Re((innerHeight * 0.95 - S) / Math.max(1, innerHeight * 0.6));
      f += (w - f) * (y ? 1 - Math.exp(-y / 0.14) : 1), d.clearRect(0, 0, 360, 240), d.fillStyle = m;
      for (let v = 0; v < 180; v++) {
        const R = a(v + Math.floor($ * 2) * 53);
        R < 0.65 || (d.globalAlpha = (0.08 + R * 0.1) * (1 - f * 0.6), d.fillRect(Math.floor(a(v) * 60) * 6, Math.floor(a(v + 9) * 40) * 6, 3, 3));
      }
      b.forEach((v, R) => {
        const l = jt((f - v.delay) / (1 - v.delay)), u = v.x0 + (v.x - v.x0) * l, p = v.y0 + (v.y - v.y0) * l;
        d.fillStyle = R % 11 === 0 ? "#0f9d87" : m, d.globalAlpha = 0.35 + l * 0.6, d.fillRect(u, p, 1.5 + l * 2, 1.5 + l * 2), l > 0 && l < 0.95 && (d.strokeStyle = "#0f9d87", d.globalAlpha = 0.1 * Math.sin(l * Math.PI), d.beginPath(), d.moveTo(v.x0, v.y0), d.lineTo(u, p), d.stroke());
      }), d.globalAlpha = 1, n.dataset.progress = f.toFixed(2);
    });
  });
}
function Ht(e, t) {
  if (typeof IntersectionObserver > "u") return;
  const a = new IntersectionObserver((o) => o.forEach((s) => {
    s.isIntersecting && (s.target.classList.add("is-revealed"), a.unobserve(s.target), s.target.matches(".results") && s.target.querySelectorAll("dd").forEach((n) => {
      const r = n.textContent, i = r.match(/^([−+]?)(\d+(?:\.\d+)?)(.*)$/);
      if (!i || r.includes("→") || t.reduced || t.paused) return;
      const q = performance.now(), b = i[2].includes(".") ? 1 : 0;
      function d(m) {
        const f = t.paused ? 1 : Re((m - q) / 1100);
        n.textContent = i[1] + (Number(i[2]) * (1 - Math.pow(1 - f, 3))).toFixed(b) + i[3], f < 1 ? requestAnimationFrame(d) : n.textContent = r;
      }
      requestAnimationFrame(d);
    }));
  }), { threshold: 0.16 });
  e.querySelectorAll(".section-head h2, .results").forEach((o) => {
    if (o.matches("h2")) {
      const s = o.textContent.match(/[^.]+\.?/g) ?? [];
      o.textContent = "", s.forEach((n, r) => {
        const i = document.createElement("span");
        i.className = "reveal-line";
        const q = document.createElement("span");
        q.textContent = n.trim() + " ", q.style.setProperty("--line-index", String(r)), i.append(q), o.append(i);
      });
    }
    o.classList.add("scroll-reveal"), a.observe(o);
  });
}
function Nt(e) {
  const t = Ot(e);
  lt(e, t), Bt(e, t), Ft(e, t), Ht(e, t);
}
const zt = {
  glance: "next request",
  method: "useful records",
  experiments: "runs",
  results: "Less context",
  context: "context consumption"
}, Q = (e) => e.replace(/[&<>]/g, (t) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" })[t]);
function Kt(e) {
  const t = new URLSearchParams(location.search).get("h"), a = ["a", "b", "c"].find((o) => o === t);
  if (Wt(a), !!a && (e.classList.add(`openers-${a}`), e.querySelectorAll(".section-head").forEach((o) => {
    const s = o.closest("section"), n = (s == null ? void 0 : s.id) ?? "", r = o.querySelector(".eyebrow"), i = o.querySelector("h2");
    if (!i) return;
    const [q, b = ""] = r ? r.textContent.split("·").map((m) => m.trim()) : [i.textContent.trim()], d = i.textContent.replace(/\s+/g, " ").trim();
    if (a === "a") {
      const m = zt[n];
      let f = Q(d);
      m && d.includes(m) && (f = f.replace(Q(m), `<em>${Q(m)}</em>`));
      const $ = document.createElement("div");
      $.innerHTML = f;
      const y = [];
      $.childNodes.forEach((S) => {
        const w = S.nodeType === 1;
        S.textContent.split(/(\s+)/).forEach((v) => y.push(v.trim() ? `<span class="w">${w ? `<em>${Q(v)}</em>` : Q(v)}</span>` : v));
      }), i.innerHTML = y.join(""), i.querySelectorAll(".w").forEach((S, w) => S.style.setProperty("--wi", String(w))), i.style.setProperty("--wn", String(i.querySelectorAll(".w").length));
    } else if (a === "b") {
      if (i.textContent = d, r) {
        const $ = document.createElement("div");
        $.className = "opener-rule", $.innerHTML = `<span>${Q(q)}</span>${b ? `<span>${Q(b)}</span>` : ""}`, r.replaceWith($);
      }
      const m = document.createElement("div");
      m.className = "opener-split";
      const f = o.querySelector(".section-intro");
      i.before(m), m.append(i), f && m.append(f);
    } else {
      i.textContent = d;
      const m = document.createElement("div");
      m.className = "opener-side", m.innerHTML = `<b>${Q(q)}</b>${b ? `<small>${Q(b)}</small>` : ""}`, r ? r.replaceWith(m) : (o.prepend(m), i.classList.add("opener-hidden")), s && o.parentElement === s && s.classList.add("opener-grid");
    }
  }), a === "a" && typeof IntersectionObserver < "u")) {
    const o = [...e.querySelectorAll(".content-nav nav a")], s = new IntersectionObserver((n) => n.forEach((r) => {
      r.isIntersecting && o.forEach((i) => i.classList.toggle("is-current", i.getAttribute("href") === `#${r.target.id}`));
    }), { rootMargin: "-40% 0px -55% 0px" });
    o.forEach((n) => {
      const r = e.querySelector(n.getAttribute("href"));
      r && s.observe(r);
    });
  }
}
function Wt(e) {
  if (!new URLSearchParams(location.search).has("h")) return;
  const t = document.createElement("nav");
  t.className = "opener-switch", t.setAttribute("aria-label", "Section opener preview");
  const a = [["", "Current"], ["a", "A · Narration"], ["b", "B · Split"], ["c", "C · Side title"]];
  t.innerHTML = a.map(([o, s]) => {
    const n = new URL(location.href);
    n.searchParams.set("h", o || "none"), n.hash = "glance";
    const r = (e ?? "") === o;
    return `<a href="${n.pathname}${n.search}${n.hash}"${r ? ' aria-current="true"' : ""}>${s}</a>`;
  }).join(""), document.body.append(t);
}
const _ = document.querySelector("#app");
if (!_) throw new Error("Missing #app root element.");
const Dt = [
  Et,
  { title: "Real world", numbers: [["−71.9%", "Input tokens"], ["−52.5%", "Latency"], ["69.7% → 85.0%", "Success rate"]] }
], Vt = {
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
  ${wt}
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
    <div class="grid two">${Dt.map((e) => `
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
Kt(_);
const Ut = _.querySelector("#comparison");
function et(e) {
  const { label: t, values: a, unit: o, reduction: s } = Vt[e];
  Ut.innerHTML = `
    <p class="chart-summary"><strong>${s} lower</strong> <span>${t.toLowerCase()} with SKIM</span></p>
    ${a.map((n, r) => `
      <div class="bar-row">
        <span>${r === 0 ? "Full History" : "SKIM"}</span><strong>${n.toFixed(1)}${o}</strong>
        <div class="track" aria-hidden="true"><div class="bar ${r === 1 ? "skim-bar" : ""}" style="width:${n / Math.max(...a) * 100}%"></div></div>
      </div>`).join("")}`;
}
const ze = _.querySelectorAll("[data-metric]");
ze.forEach((e) => e.addEventListener("click", () => {
  ze.forEach((t) => t.setAttribute("aria-pressed", String(t === e))), et(e.dataset.metric === "latency" ? "latency" : "tokens");
}));
const Gt = xt(_, Le);
et("tokens");
function Le() {
  var o, s;
  const e = location.hash.slice(1);
  Gt(e);
  const t = document.getElementById(e);
  if (!t || !(_ != null && _.contains(t))) return;
  const a = t.closest(".replay-information-dialog");
  a && !a.open && ((s = (o = a.parentElement) == null ? void 0 : o.querySelector("[data-information-open]")) == null || s.click());
  for (let n = t.parentElement; n && n !== _; n = n.parentElement)
    n instanceof HTMLDetailsElement && (n.open = !0);
  requestAnimationFrame(() => t.scrollIntoView({ behavior: "instant" }));
}
Le();
window.addEventListener("hashchange", Le);
