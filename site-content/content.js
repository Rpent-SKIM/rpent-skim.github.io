const Ae = ["Vision", "Plan", "Action", "Experience"], et = [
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
function tt([e, , t, a = 0, o = 0]) {
  return e === "Vision" || e === "Action" ? (t + a) / 2 : e === "Plan" ? (t + a + t * o) / 3 : t;
}
const ne = et.map((e, t) => ({ id: t, modality: e[0], title: e[1], value: tt(e) })), at = 0.6;
function st(e, t = at) {
  const a = /* @__PURE__ */ new Set();
  for (const o of Ae) {
    const s = e.filter((u) => u.modality === o).sort((u, q) => q.value - u.value || q.id - u.id), r = s.reduce((u, q) => u + q.value, 0);
    let l = 0;
    for (const u of s)
      if (a.add(u.id), l += u.value, t < 1 && r > 0 && l >= r * t) break;
  }
  return a;
}
const de = 2, le = 5.6, ot = 2.25, Le = 0.85, Te = 0.22, ce = '<span class="observation-icon" aria-hidden="true"><i></i><i></i><i></i></span>', he = { Vision: "image", Plan: "text", Action: "action", Experience: "experience" }, nt = [
  { name: "Full", policy: "Keep every block" },
  { name: "Sliding Window", policy: "Keep the latest blocks" },
  { name: "SKIM", policy: "Select by score coverage" }
], rt = `<div class="panel request-demo" data-playing="false">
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
          <ol>${ne.map((e) => `<li data-archive-record="${e.id}" data-kind="${he[e.modality]}" data-stored="false" title="${e.id + 1} · ${e.modality} · ${e.title}">${ce}<span>${e.id + 1}</span></li>`).join("")}</ol>
        </section>
        <div class="request-transfers" aria-hidden="true">${ne.map((e) => `<span class="request-transfer" data-transfer="${e.id}" data-kind="${he[e.modality]}" hidden>${ce}<span>${e.id + 1}</span></span>`).join("")}</div>
      </div>
      <div class="request-routing"><span data-request-phase></span><span data-request-context></span></div>
      <div class="request-lanes">${nt.map((e, t) => `<section class="request-lane" data-method="${t}" aria-labelledby="request-method-${t}">
        <header><h4 id="request-method-${t}">${e.name}</h4><span data-request-coverage></span></header>
        <p class="request-policy">${e.policy}</p>
        <ol class="request-memory-pool" aria-label="${e.name} memory blocks in original order">${ne.map((a) => `<li data-record="${a.id}" data-block-number="${a.id + 1}" data-kind="${he[a.modality]}" data-status="pending"><div class="request-memory-block"><span class="request-block-head">${ce}<span>${a.id + 1}</span></span><strong>${a.title}</strong></div></li>`).join("")}</ol>
        <details><summary>Score coverage</summary><dl data-request-channels></dl></details>
      </section>`).join("")}</div>
    </div>
  </div>
  <div class="request-legend" aria-label="Memory block types">${Ae.map((e) => `<span data-kind="${he[e]}">${ce}${e}</span>`).join("")}<span class="request-empty-key">Empty slot · outside this request</span></div>
  <p class="request-status" data-request-status role="status" aria-live="polite" aria-atomic="true"></p>
  <p class="motion-note">Illustrative normalized scores. Each pass shows ${se.length} model requests. Plays ${de} times, then holds the final comparison.</p>
</div>`, Pe = (e) => Math.max(0, Math.min(1, e));
function it(e, t) {
  const a = e.querySelector(".request-demo"), o = a.querySelector("[data-request]"), s = a.querySelector("[data-request-window]"), r = a.querySelector("[data-request-play]"), l = a.querySelector("[data-request-replay]"), u = [...a.querySelectorAll(".request-lane")], q = [...a.querySelectorAll("[data-archive-record]")], y = [...a.querySelectorAll("[data-transfer]")], d = a.querySelector(".request-collection"), $ = a.querySelector(".request-viewport"), f = a.querySelector(".request-emitter"), v = a.querySelector(".request-camera"), g = a.querySelector("[data-request-status]"), S = a.querySelector("[data-request-phase]"), x = a.querySelector("[data-request-pass]");
  let b = 0, C = 1, n = 0, c = !t.reduced, p = !1, m = "", k = "", A = t.paused, w = t.reduced;
  function E() {
    var _;
    const j = se[b].end, F = ((_ = se[b - 1]) == null ? void 0 : _.end) ?? 0, W = n >= ot, V = Math.min(j - F, Math.max(0, 1 + Math.floor((n - Le) / Te))), B = F + V, G = W ? "all" : "pool", ee = c && !A, T = `${G}-${ee}-${C}-${p}-${w}-${c}`;
    T !== k && (k = T, v.dataset.focus = ee ? G : "all", a.dataset.playing = String(ee), r.disabled = w || p, l.disabled = w, r.textContent = c ? "Pause" : "Play", x.textContent = w ? "Reduced motion" : p ? `Complete · ${de} passes` : `Pass ${C} / ${de}`);
    const H = `${b}-${B}-${W}-${s.value}-${p}`;
    if (H !== m) {
      m = H, o.value = String(b + 1), a.querySelector("[data-request-number]").textContent = `${b + 1} / ${se.length}`, a.querySelector("[data-request-window-label]").textContent = `${s.value} blocks`, a.querySelector("[data-request-goal]").textContent = se[b].label, a.querySelector("[data-request-incoming]").textContent = `+${j - F} this round`, a.querySelector("[data-request-stored]").textContent = `${B} stored`, S.textContent = W ? `Context for request ${b + 1}` : `Collecting for request ${b + 1}`;
      const Y = a.querySelector("[data-request-context]");
      Y.textContent = !W && b > 0 ? `Pools show request ${b} until collection ends` : "Stable prefix + current observation in every request", q.forEach((h, L) => {
        h.dataset.stored = String(L < B), h.setAttribute("aria-label", `${L + 1}. ${ne[L].modality}. ${ne[L].title}. ${L < B ? "Stored in memory pool" : "Awaiting arrival"}`);
      });
      const N = ne.slice(0, W ? j : F), i = [new Set(N.map((h) => h.id)), new Set(N.slice(-s.valueAsNumber).map((h) => h.id)), st(N)];
      u.forEach((h, L) => {
        const z = i[L];
        h.querySelector("[data-request-coverage]").textContent = `${z.size} / ${N.length} blocks`, h.querySelectorAll("[data-record]").forEach((K, Z) => {
          const te = Z >= N.length ? "pending" : z.has(Z) ? "included" : "omitted";
          K.dataset.status = te;
          const U = ne[Z], X = `${Z + 1}. ${U.modality}. ${U.title}. Score ${U.value.toFixed(2)}. ${te === "included" ? "Included in context" : te === "omitted" ? "Outside the current context" : "Awaiting selection"}`;
          K.setAttribute("aria-label", X), K.title = X;
        }), h.querySelector("[data-request-channels]").innerHTML = Ae.map((K) => {
          const Z = N.filter((X) => X.modality === K), te = Z.reduce((X, ge) => X + ge.value, 0), U = Z.filter((X) => z.has(X.id)).reduce((X, ge) => X + ge.value, 0);
          return `<div><dt>${K}</dt><dd>${te ? `${Math.round(100 * U / te)}%` : "—"}</dd></div>`;
        }).join("");
      }), W && (g.textContent = `Request ${b + 1}. Full keeps ${i[0].size} blocks. Sliding Window keeps ${i[1].size}. SKIM selects ${i[2].size}.${p ? ` ${de} passes complete.` : ""}`);
    }
    if (w || B === j) {
      y.forEach((Y) => {
        Y.hidden || (Y.hidden = !0);
      });
      return;
    }
    const M = d.getBoundingClientRect(), R = M.width / d.offsetWidth || 1, P = f.getBoundingClientRect(), I = P.left + P.width / 2, D = P.top + P.height / 2;
    y.forEach((Y, N) => {
      const i = (n - (N - F) * Te) / Le;
      if (Y.hidden = N < F || N >= j || i < 0 || i >= 1, Y.hidden) return;
      const h = q[N].getBoundingClientRect(), L = 1 - Math.pow(1 - Pe(i), 3), z = (I - M.left + (h.left + h.width / 2 - I) * L) / R, K = (D - M.top + (h.top + h.height / 2 - D) * L) / R - Math.sin(i * Math.PI) * 22;
      Y.style.transform = `translate(${z}px, ${K}px) translate(-50%, -50%) scale(${1 - i * 0.25})`, Y.style.opacity = String(Pe(i * 8));
    });
  }
  function O() {
    b = 0, C = 1, n = 0, p = !1, c = !0, E(), t.refresh();
  }
  o.addEventListener("input", () => {
    b = o.valueAsNumber - 1, n = le, c = !1, p = !1, E();
  }), s.addEventListener("input", E), l.addEventListener("click", O), r.addEventListener("click", () => {
    c = !c, E(), t.refresh();
  }), w && (n = le), E(), t.watch($, (j, F) => {
    (!c || !F) && t.paused === A && t.reduced === w || (t.reduced && !w && (c = !1, n = le), A = t.paused, w = t.reduced, c && F && (n += F, n >= le && (b < se.length - 1 ? (b++, n = 0) : C < de ? (C++, b = 0, n = 0) : (n = le, c = !1, p = !0))), E());
  });
}
const pe = (e) => {
  const t = Math.floor(e * 10 + 1e-3);
  return `${Math.floor(t / 600)}:${(t % 600 / 10).toFixed(1).padStart(4, "0")}`;
};
function Ne(e, t, a, o) {
  var q;
  if (typeof IntersectionObserver > "u") return;
  let s = !1, r = !1;
  const l = new IntersectionObserver((y) => {
    s = y.some((d) => d.isIntersecting && d.intersectionRatio >= 0.35), u();
  }, { threshold: 0.35, rootMargin: "-70px 0px 0px" });
  function u() {
    var y;
    r || !s || document.hidden || e.closest("[hidden]") || a.disabled || a.getAttribute("aria-pressed") === "true" || t.some((d) => d.readyState < 1 || d.error) || ((y = document.querySelector("#motion-toggle")) == null ? void 0 : y.getAttribute("aria-pressed")) !== "true" && (r = !0, l.disconnect(), o());
  }
  t.forEach((y) => {
    y.addEventListener("loadedmetadata", u), y.addEventListener("play", () => {
      r = !0, l.disconnect();
    }, { once: !0 });
  }), document.addEventListener("visibilitychange", u), (q = document.querySelector("#motion-toggle")) == null || q.addEventListener("click", () => queueMicrotask(u)), l.observe(t[0]);
}
const Ke = `
  <div class="replay-video-retry" data-video-retry hidden>
    <p class="replay-note" role="status">A recording could not load.</p>
    <button class="button" type="button">Reload video</button>
  </div>`;
function We(e, t, a) {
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
    for (const l of t.filter((u) => u.error)) {
      const u = new URL(l.src);
      u.searchParams.set("reload", r), l.preload = "metadata", l.src = u.href;
    }
    s();
  }), s();
}
const ke = 208, Se = 122, lt = 65, ct = 48, oe = 8, dt = Array.from(
  { length: Math.ceil(Se / oe) },
  (e, t) => Array.from({ length: ke / oe }, (a, o) => {
    const s = o * oe, r = t * oe, l = (t * 37 + o * 17) % 43 / 42;
    return {
      x: s,
      y: r,
      height: Math.min(oe, Se - r),
      delay: (1 - s / ke) * 0.26 + l * 0.18,
      driftX: 12 + l * 51,
      driftY: -14 - (t * 19 + o * 29) % 34,
      spark: (t * 3 + o * 7) % 13 === 0
    };
  })
).flat();
function Ie(e, t, a) {
  const o = e.getContext("2d");
  o.clearRect(0, 0, e.width, e.height), o.fillStyle = "#7fe9d6";
  const s = (t instanceof HTMLImageElement ? t.naturalWidth : t.width) / ke, r = (t instanceof HTMLImageElement ? t.naturalHeight : t.height) / Se;
  for (const l of dt) {
    const u = Math.max(0, (a - l.delay) / (1 - l.delay)), q = u * (0.55 + u * 0.45), y = Math.round(lt + l.x + l.driftX * q), d = Math.round(ct + l.y + l.driftY * q), $ = 1 - 0.7 * u;
    o.globalAlpha = 1 - u, o.drawImage(t, l.x * s, l.y * r, oe * s, l.height * r, y, d, Math.ceil(oe * $), Math.ceil(l.height * $)), l.spark && u > 0.06 && (o.globalAlpha = (1 - u) * 0.55, o.fillRect(y, d, Math.ceil(4 * $), Math.ceil(4 * $)));
  }
  o.globalAlpha = 1;
}
const Fe = { pending: "Not yet observed", kept: "Included in model input", dropped: "Not included in model input", current: "Latest action, included in model input" };
function ut(e, t, a, o) {
  return `<section class="memory-flow-method" aria-labelledby="replay-memory-${a}">
    <header><h4 id="replay-memory-${a}">${t}</h4><span class="memory-flow-budget"></span><span class="memory-flow-count"></span></header>
    <div class="memory-flow-board" data-phase="timeline">
      <ol class="memory-flow-grid" aria-label="Sampled visual observations in action order">${e.steps.map((s) => `<li class="memory-flow-record" data-state="pending">
        <div class="memory-flow-slot"><img src="${o(s)}" width="208" height="122" alt=""><canvas width="338" height="218" aria-hidden="true" hidden></canvas></div>
        <span class="replay-memory-label">Step ${s}</span></li>`).join("")}</ol>
      <div class="memory-flow-stack" aria-hidden="true" hidden><div class="memory-flow-deck"></div></div>
    </div></section>`;
}
function pt(e, t) {
  const a = e.querySelector(".memory-flow-board"), o = e.querySelector(".memory-flow-stack"), s = e.querySelector(".memory-flow-deck"), r = e.querySelector(".memory-flow-count"), l = e.querySelector(".memory-flow-budget"), u = [...e.querySelectorAll(".memory-flow-record")].map((f) => ({ element: f, image: f.querySelector("img"), canvas: f.querySelector("canvas"), state: "pending" }));
  let q = -1, y = !1, d = 0;
  function $() {
    cancelAnimationFrame(d), u.forEach(({ element: f, canvas: v }) => {
      v.hidden = !0, f.classList.remove("is-dissolving");
    });
  }
  return (f, v, g, S, x, b) => {
    if (q === f && y === S && !b) return;
    $();
    const C = a.getBoundingClientRect();
    x && (x = C.bottom > 0 && C.top < innerHeight);
    const n = t.requests[f - 1], c = [], p = [];
    if (u.forEach((m, k) => {
      const A = t.steps[k], w = (n == null ? void 0 : n.states[k]) ?? "pending", E = w === "kept" && A === v && !S ? "current" : w;
      E === "dropped" && (m.state === "kept" || m.state === "current") && m.image.naturalWidth && c.push(m), (E === "kept" || E === "current") && p.push(m), m.state = E, m.element.dataset.state = E, m.element.setAttribute("aria-label", `Action ${A} · ${Fe[E]}`), m.element.title = Fe[E];
    }), l.textContent = g === void 0 ? "—" : `${g.toLocaleString("en-US")} input tokens`, r.textContent = n ? `${n.images} / ${n.candidates} images sent · ${p.length} / ${u.length} sample cards included` : "Waiting for first request", o.hidden = !S || !p.length, S && p.length && !y) {
      const m = s.getBoundingClientRect();
      s.replaceChildren(...p.map(({ image: k }, A) => {
        const w = document.createElement("img");
        w.className = "memory-flow-layer", w.src = k.src, w.alt = "";
        const E = A - (p.length - 1) / 2;
        if (w.style.setProperty("--pile-layer", String(p.length - A)), w.style.setProperty("--pile-rest", `translate(${E * 7}px, ${E * 3}px) rotate(${E * 2}deg)`), x && m.width) {
          const O = k.getBoundingClientRect();
          w.style.setProperty("--pile-start", `translate(${O.left - m.left}px, ${O.top - m.top}px) scale(${O.width / m.width})`), w.style.setProperty("--pile-delay", `${A * 35}ms`), w.classList.add("memory-flow-layer-in");
        }
        return w;
      }));
    } else S || s.replaceChildren();
    if (a.dataset.phase = o.hidden ? "timeline" : "stack", x && !S && f > q && c.length) {
      const m = performance.now();
      for (const { element: A, canvas: w, image: E } of c)
        A.classList.add("is-dissolving"), Ie(w, E, 0), w.hidden = !1;
      const k = (A) => {
        const w = (A - m) / 520;
        if (w >= 1) {
          $();
          return;
        }
        for (const { canvas: E, image: O } of c) Ie(E, O, w);
        d = requestAnimationFrame(k);
      };
      d = requestAnimationFrame(k);
    }
    q = f, y = S;
  };
}
const ht = {
  input: "Input tokens",
  cached: "Cached tokens",
  latency: "Request latency"
}, mt = new Intl.NumberFormat("en", { notation: "compact", maximumFractionDigits: 1 }), gt = new Intl.NumberFormat("en"), De = { time: 0, requests: 0, input: 0, cached: 0, latency: 0 };
function je(e, t = !1) {
  const a = t ? Math.floor(e * 10 + 1e-3) / 10 : Math.floor(e);
  return `${Math.floor(a / 60)}:${(a % 60).toFixed(t ? 1 : 0).padStart(t ? 4 : 2, "0")}`;
}
function ft(e, t) {
  let a = De;
  return e.map((o, s) => a = {
    time: t[s],
    requests: s + 1,
    input: a.input + (o.input ?? 0),
    cached: a.cached + (o.cached ?? 0),
    latency: a.latency + (o.latency ?? 0)
  });
}
const Ve = `
  <section class="replay-log-chart" aria-label="Synchronized request log">
    <div class="replay-log-plot">
      <canvas height="180" role="img" aria-label="Cumulative request metrics up to the current video time"></canvas>
      <div class="replay-log-legend"></div>
    </div>
    <div class="replay-log-head">
      <h4>Request log over time</h4>
      <div class="controls" role="group" aria-label="Chart metric">
        ${Object.entries(ht).map(([e, t]) => `<button type="button" data-log-metric="${e}">${t}</button>`).join("")}
      </div>
    </div>
  </section>`;
function Ge(e, t, a = "input") {
  const o = e.querySelector("canvas"), s = o.getContext("2d"), r = [...e.querySelectorAll("[data-log-metric]")], l = e.querySelector(".replay-log-plot"), u = e.querySelector(".replay-log-legend"), q = matchMedia("(prefers-reduced-motion: reduce)");
  u.innerHTML = t.map((n) => `<div style="--run-color:${n.color}"><span>${n.name}</span><strong></strong><small></small></div>`).join("");
  const y = [...u.querySelectorAll("div")].map((n) => ({
    element: n,
    value: n.querySelector("strong"),
    caption: n.querySelector("small")
  }));
  let d = a, $ = a, f = 0, v, g = t.map(() => 0), S = t.map(() => !0);
  const x = Math.max(...t.map((n) => n.duration));
  function b() {
    const n = t.map((M, R) => yt(M.points, g[R]));
    if (y.forEach(({ element: M, value: R, caption: P }, I) => {
      M.hidden = !S[I];
      const D = n[I];
      M.dataset.requests = String(D.requests), M.dataset.time = g[I].toFixed(2), R.textContent = d === "latency" ? `${D.latency.toFixed(2)} s` : `${gt.format(D[d])} tokens`, P.textContent = `${D.requests} requests · ${je(g[I], !0)}`;
    }), !s || o.clientWidth === 0) return;
    const c = o.clientWidth, p = o.clientHeight, m = window.devicePixelRatio || 1, k = [Math.round(c * m), Math.round(p * m)];
    (o.width !== k[0] || o.height !== k[1]) && (o.width = k[0], o.height = k[1]), s.setTransform(m, 0, 0, m, 0, 0), s.clearRect(0, 0, c, p);
    const A = getComputedStyle(e), w = A.getPropertyValue("--muted").trim() || "#a5a6ba", E = A.getPropertyValue("--line-strong").trim() || "#4a4d62", O = 16, j = p - 45, F = 52, W = c - 15, V = Math.max(1, ...t.map((M) => {
      var R;
      return ((R = M.points.at(-1)) == null ? void 0 : R[d]) ?? 0;
    })), B = (M) => F + (W - F) * M / x, G = (M) => j - (j - O) * M / V;
    s.font = "11px ui-monospace, monospace", s.textBaseline = "middle", s.fillStyle = w, s.strokeStyle = E, s.lineWidth = 1, s.textAlign = "right";
    for (let M = 0; M <= 4; M++) {
      const R = V * M / 4, P = G(R);
      s.beginPath(), s.moveTo(F, P), s.lineTo(W, P), s.stroke(), s.fillText(mt.format(R), F - 8, P);
    }
    s.textAlign = "center";
    const ee = c < 420 ? 2 : 4;
    for (let M = 0; M <= ee; M++) {
      const R = x * M / ee;
      s.fillText(je(R), B(R), j + 14);
    }
    s.fillText("Video time", (F + W) / 2, j + 32);
    function T(M) {
      s.beginPath(), s.moveTo(B(M), O), s.lineTo(B(M), j), s.stroke();
    }
    t.forEach((M, R) => {
      if (!S[R]) return;
      const P = Math.max(0, Math.min(g[R], M.duration));
      s.strokeStyle = M.color, s.fillStyle = M.color, s.globalAlpha = 0.33, s.lineWidth = 1, s.setLineDash([3, 4]);
      for (const I of M.cuts ?? []) I <= P && T(I);
      s.setLineDash([]), s.globalAlpha = 0.65, T(P), s.globalAlpha = 1, H(M, P), s.beginPath(), s.arc(B(P), G(n[R][d]), 4, 0, 2 * Math.PI), s.fill();
    });
    function H(M, R) {
      var I, D;
      let P = 0;
      s.lineWidth = 2, s.beginPath(), s.moveTo(F, G(((I = M.points[0]) == null ? void 0 : I.time) === 0 ? M.points[0][d] : 0)), ((D = M.points[0]) == null ? void 0 : D.time) === 0 && (P = M.points[0][d]);
      for (const _ of M.points) {
        if (_.time > R + 1e-3) break;
        s.lineTo(B(Math.min(_.time, R)), G(P)), P = _[d], s.lineTo(B(Math.min(_.time, R)), G(P));
      }
      s.lineTo(B(R), G(P)), s.stroke();
    }
  }
  async function C(n, c = !0) {
    var m;
    const p = ++f;
    if ($ = n, v == null || v.cancel(), v = void 0, r.forEach((k) => k.setAttribute("aria-pressed", String(k.dataset.logMetric === n))), n === d || !c || q.matches || typeof l.animate != "function" || ((m = document.querySelector("#motion-toggle")) == null ? void 0 : m.getAttribute("aria-pressed")) === "true") {
      d = n, b();
      return;
    }
    try {
      if (v = l.animate([
        { opacity: 1, transform: "translateY(0)" },
        { opacity: 0, transform: "translateY(-8px)" }
      ], { duration: 120, easing: "ease-in", fill: "forwards" }), await v.finished, p !== f) return;
      d = n, b(), v.cancel(), v = l.animate([
        { opacity: 0, transform: "translateY(10px)" },
        { opacity: 1, transform: "translateY(0)" }
      ], { duration: 220, easing: "cubic-bezier(.16,1,.3,1)" }), await v.finished;
    } catch {
      if (p !== f) return;
      d = n, b();
    }
    p === f && (v == null || v.cancel(), v = void 0);
  }
  return r.forEach((n) => n.addEventListener("click", () => {
    C(n.dataset.logMetric);
  })), q.addEventListener("change", () => {
    C($, !1);
  }), typeof ResizeObserver < "u" && new ResizeObserver(b).observe(o), C(d, !1), (n, c = S) => {
    g = n, S = c, b();
  };
}
function yt(e, t) {
  for (let a = e.length - 1; a >= 0; a--)
    if (e[a].time <= t + 1e-3) return e[a];
  return De;
}
const ae = ["Full History", "SKIM"], qe = new Intl.NumberFormat("en-US"), Oe = (e) => `${e.toFixed(2)} s`, fe = (e) => e === null ? "Not reported" : qe.format(e), ye = (e, t) => e.requests.reduce((a, o) => a + (o[t] ?? 0), 0), we = {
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
}, bt = (e) => `${Math.floor(e / 60)}:${String(Math.floor(e % 60)).padStart(2, "0")}`;
async function vt(e, t) {
  const { title: a, eyebrow: o, chapters: s } = we[t], r = t.startsWith("robocasa") ? "latency" : "input", l = `./assets/replays/${t}/`, [u, q, y] = await Promise.all([fetch(`${l}episode.json`), fetch(`${l}frame-map.json`), fetch(`${l}memory.json`)]);
  if (!u.ok || !q.ok || !y.ok) throw new Error("Could not load the local replay data.");
  const d = await u.json(), $ = await q.json(), f = await y.json(), v = d.runs.map((i) => $[i.mode]), g = v.map(({ fps: i, endFrames: h }) => h[h.length - 1] / i), S = Math.max(...g), x = d.runs.reduce((i, h) => i + h.requests.length, 0), b = d.runs.map((i) => i.requests.filter((h) => h.input !== null).length), C = d.runs.some((i, h) => b[h] < i.requests.length), n = v.some((i) => i.alignment === "estimated");
  e.innerHTML = `
    <div class="replay-panel">
      <header class="experiment-case-heading"><p class="eyebrow">${o}</p>
      <h3 id="${t}-title">${a}</h3><p data-instruction></p>${d.model ? `<p class="replay-note">Model · ${d.model}</p>` : ""}</header>
      <div class="experiment-layout">
      <div class="experiment-media">
      <div class="pixel-vessels replay-sim-pair">${d.runs.map((i, h) => `<figure class="pixel-vessel pixel-vessel-${h}">
        <figcaption><span class="pixel-key" aria-hidden="true"></span><strong>${ae[h]}</strong></figcaption>
        <video muted playsinline preload="metadata" aria-label="${ae[h]} simulation recording" poster="${l}${h === 0 ? "cover" : "nc-cover"}.webp" src="${l}${i.mode}.mp4"></video>
      </figure>`).join("")}</div>
      </div>
      <div class="experiment-log">
      ${Ve}
      </div>
      <div class="experiment-playback">
      <div class="replay-scrub"><button class="button replay-play" id="${t}-stats-play" type="button" aria-label="播放" aria-pressed="false" disabled></button><label for="${t}-time"><output id="${t}-clock">0:00.0 / ${pe(S)}</output></label><input id="${t}-time" type="range" min="0" max="${S}" step="0.05" value="0" aria-label="播放进度" disabled></div>
      <p class="replay-note" data-sync-error role="status" hidden></p>
      ${Ke}
      <p class="replay-note">${n ? "Estimated video alignment. Unreported internal action frames are fitted to each recording’s length. " : ""}Requests are grouped at the end of their logged action. Setup requests appear at 0:00. Token counts and summed model request latency come from the request logs. The recordings omit model waiting time.</p>
      ${C ? `<p class="replay-note">Token usage reported: ${d.runs.map((i, h) => `${ae[h]} ${b[h]}/${i.requests.length}`).join(" · ")}. Latency includes all requests.</p>` : ""}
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
        <div class="memory-flow-methods">${d.runs.map((i, h) => ut(f[i.mode], ae[h], `${t}-${h}`, (L) => `${l}${i.mode}-obs-${L}.jpg`)).join("")}</div>
        <p class="replay-note">The token badge shows the current request. The main chart shows cumulative usage.</p>
      </section>
      <div class="replay-head replay-history"><div><p class="eyebrow">Task History</p><h3>Jump to a recorded moment</h3></div><span class="replay-tag">Full History thumbnails · shared video clock</span></div>
      <div class="replay-frames">${s.map((i, h) => `<button type="button" data-chapter="${i}" aria-pressed="${h === 0}" disabled><img width="256" height="256" src="${l}frame-${i}.jpg" alt="" loading="lazy"><span>${i === 0 ? "Initial scene" : h === s.length - 1 ? "Final scene" : `Checkpoint ${String(h).padStart(2, "0")}`} <b>${bt(i)}</b></span></button>`).join("")}</div>
      </div>
      <section aria-labelledby="${t}-request-log"><h3 id="${t}-request-log">Request data (${x} rows)</h3><div class="cost-scroll" role="region" aria-label="Request data" tabindex="0">
      <table class="cost-table"><thead><tr>${["Run", "Request", "Latest action", n ? "Estimated video time" : "Video time", "Input tokens", "Cached input", "Output tokens", "Latency"].map((i) => `<th scope="col">${i}</th>`).join("")}</tr></thead><tbody>${d.runs.map((i, h) => i.requests.map((L, z) => `<tr><th scope="row">${ae[h]}</th><td>${z + 1}</td><td>${L.step ?? "—"}</td><td>${L.step === null ? "Setup" : `${(v[h].endFrames[L.step] / v[h].fps).toFixed(2)} s`}</td><td>${fe(L.input)}</td><td>${fe(L.cached)}</td><td>${fe(L.output)}</td><td>${Oe(L.latency)}</td></tr>`).join("")).join("")}</tbody></table></div></section>
      <section aria-labelledby="${t}-totals-title"><h3 id="${t}-totals-title">Episode totals</h3>
      <div class="cost-scroll" role="region" aria-label="Episode totals" tabindex="0"><table class="cost-table"><thead><tr><th scope="col">Metric</th>${ae.map((i) => `<th scope="col">${i}</th>`).join("")}</tr></thead><tbody>${[
    ["Task outcome", ...d.runs.map((i) => i.success ? "Success" : "Failure")],
    ["Robot actions", ...d.runs.map((i) => i.steps)],
    ["Model requests", ...d.runs.map((i) => i.requests.length)],
    ["Total input tokens (incl. cached)", ...d.runs.map((i) => qe.format(ye(i, "input")))],
    ["Total cached input tokens", ...d.runs.map((i) => qe.format(ye(i, "cached")))],
    ["Summed model request latency", ...d.runs.map((i) => Oe(ye(i, "latency")))],
    ...d.runs.every((i) => i.elapsed !== void 0) ? [["Total run elapsed", ...d.runs.map((i) => `${i.elapsed.toFixed(1)} s`)]] : [],
    ["Task wall-clock duration", ...d.runs.map((i) => `${i.duration.toFixed(2)} s`)]
  ].map(([i, h, L]) => `<tr><th scope="row">${i}</th><td>${h}</td><td>${L}</td></tr>`).join("")}</tbody></table></div>
      <p class="replay-note">Both runs start with the same task and seed. Totals reflect each run’s request count and usage per request.</p>
      </section>
      </div>
      </dialog>
      </div>
    </div>`, e.querySelector("[data-instruction]").textContent = d.task;
  const c = [...e.querySelectorAll("video")], p = c[g.indexOf(S)], m = [...e.querySelectorAll("[data-chapter]")], k = e.querySelector(`#${t}-time`), A = e.querySelector(`#${t}-clock`), w = e.querySelector(`#${t}-stats-play`), E = e.querySelector(".replay-information-dialog"), O = e.querySelector("[data-information-open]"), j = e.querySelector("[data-sync-error]"), F = [...e.querySelectorAll(".replay-memory .memory-flow-method")].map((i, h) => pt(i, f[d.runs[h].mode])), W = window.matchMedia("(prefers-reduced-motion: reduce)"), V = document.querySelector("#motion-toggle"), B = v.map((i) => i.endFrames.map((h) => h / i.fps)), G = d.runs.map((i, h) => i.requests.map((L) => L.step === null ? 0 : B[h][L.step])), ee = Ge(e.querySelector(".replay-log-chart"), d.runs.map((i, h) => ({
    name: ae[h],
    color: h === 0 ? "#646158" : "#346b59",
    duration: g[h],
    points: ft(i.requests, G[h])
  })), r);
  let T = 0, H = !1, M = 0;
  function R(i = !1, h = !1) {
    k.value = String(T), A.value = `${pe(T)} / ${pe(S)}`, w.setAttribute("aria-pressed", String(H)), w.setAttribute("aria-label", H ? "暂停" : T >= S ? "重新播放" : "播放");
    const L = s.filter((z) => z <= T + 1e-3).length - 1;
    m.forEach((z, K) => z.setAttribute("aria-pressed", String(K === L))), ee(g.map((z) => Math.min(T, z))), d.runs.forEach((z, K) => {
      const Z = G[K].filter((X) => X <= T + 1e-3).length, te = T >= g[K], U = z.requests[Z - 1];
      F[K](Z, (U == null ? void 0 : U.step) ?? null, (U == null ? void 0 : U.input) ?? void 0, te, i && !W.matches && (V == null ? void 0 : V.getAttribute("aria-pressed")) !== "true", h || !i);
    });
  }
  function P() {
    M++, H = !1, c.forEach((i) => i.pause());
  }
  function I(i) {
    P(), T = Math.max(0, Math.min(i, S)), c.forEach((h, L) => {
      h.currentTime = Math.min(T, g[L]);
    }), R(!1, !0);
  }
  function D(i) {
    j.hidden = !1, j.textContent = i;
  }
  function _(i) {
    w.disabled = k.disabled = !i, m.forEach((h) => {
      h.disabled = !i;
    });
  }
  async function Y() {
    if (H) {
      T = p.currentTime, I(T);
      return;
    }
    T >= S ? I(0) : I(T), j.hidden = !0;
    const i = M;
    H = !0, R();
    try {
      await Promise.all(c.map((h, L) => T < g[L] ? h.play() : Promise.resolve()));
    } catch {
      i === M && (P(), R(), D("Playback could not start. Try playing again."));
    }
  }
  w.addEventListener("click", () => {
    Y();
  }), p.addEventListener("timeupdate", () => {
    H && (T = p.currentTime, c.forEach((i, h) => {
      i !== p && (T >= g[h] ? (i.paused || i.pause(), i.currentTime !== g[h] && (i.currentTime = g[h])) : !i.seeking && Math.abs(i.currentTime - T) > 0.15 && (i.currentTime = T));
    }), R(!0));
  }), p.addEventListener("ended", () => {
    H && (P(), T = S, R(!0, !0));
  });
  function N() {
    if (!c.some((i) => i.readyState < 1)) {
      if (c.some((i, h) => Math.abs(i.duration - g[h]) >= 0.05)) {
        D("The recording lengths do not match the local action frame map.");
        return;
      }
      j.hidden = !0, _(!0), T > 0 && I(T);
    }
  }
  return c.forEach((i) => i.addEventListener("loadedmetadata", N)), We(e, c, () => {
    P(), _(!1), j.hidden = !0, R();
  }), k.addEventListener("input", () => I(k.valueAsNumber)), m.forEach((i) => i.addEventListener("click", () => I(Number(i.dataset.chapter)))), O.addEventListener("click", () => {
    E.open || (E.showModal(), R(!1, !0));
  }), E.querySelector("[data-information-close]").addEventListener("click", () => E.close()), E.addEventListener("click", (i) => {
    if (i.target !== E) return;
    const h = E.getBoundingClientRect();
    (i.clientX < h.left || i.clientX > h.right || i.clientY < h.top || i.clientY > h.bottom) && E.close();
  }), W.addEventListener("change", () => R()), V == null || V.addEventListener("click", () => {
    V.getAttribute("aria-pressed") === "true" && H && I(p.currentTime);
  }), document.addEventListener("visibilitychange", () => {
    document.hidden && H && I(p.currentTime);
  }), R(), N(), Ne(e, c, w, Y), {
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
}, me = {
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
}, Ue = [
  { name: "SKIM", file: "nc", color: "#346b59" },
  { name: "Full History", file: "full", color: "#646158" }
], xe = [
  { name: "Grasp", image: "grasp.jpg", times: [0, 0] },
  { name: "Handoff", image: "nc.jpg", times: [14, 17] },
  { name: "Place in tray", image: "place.jpg", times: [32, 35] }
], $t = `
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
  const t = me[e], a = `./assets/replays/${e}/`, o = Ue.slice(0, t.durations.length), s = e === "real-robot", r = e in Ye;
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
        ${o.map((l, u) => `<figure data-run-panel="${u}" ${u ? `id="${e}-full"` : ""}>
          <figcaption><strong>${l.name}</strong><span>${t.durations[u]}</span></figcaption>
          <video muted playsinline preload="metadata" poster="${a}${l.file === "nc" ? "cover" : "full-cover"}.webp" aria-label="${l.name} · ${t.label}${s ? " excerpt" : " continuous recording"}" src="${a}${r && l.file === "nc" ? "skim" : l.file}.mp4"></video>
        </figure>`).join("")}
      </div>
    </div>
    ${r ? "" : `<div class="experiment-log">
      <div data-robot-log><p role="status">Loading request log…</p></div>
    </div>`}
    <div class="experiment-playback">
      <div class="replay-scrub"><button class="button replay-play" type="button" data-play-both aria-label="播放" aria-pressed="false" disabled></button><label for="${e}-time"><output data-replay-clock>0:00.0</output></label><input id="${e}-time" type="range" min="0" max="0" step="0.05" value="0" aria-label="播放进度" disabled></div>
      <p class="replay-note" data-playback-error role="status" hidden>播放失败，请重试。</p>
      ${Ke}
      ${r ? $t : `<p class="replay-note">${s ? "Log times are approximately aligned to the original recording. Dashed lines mark cuts. The totals include recorded requests before and between the excerpts." : "Log times are approximately aligned to the recording. Cumulative totals include requests before this chapter. Each comparison starts at the same subtask in its own run."}</p>
      <p class="replay-note" data-usage-note hidden></p>`}
      <p class="real-replay-note">${s ? "Edited excerpts at original speed. Cuts skip intervening portions of each recording." : "Continuous chapter at original speed."}</p>
      ${s ? `<div class="replay-frames real-replay-cues" role="group" aria-label="Jump to an action">
        ${xe.map((l, u) => `<button type="button" aria-pressed="${u === 0}"><img src="${a}${l.image}" width="320" height="180" loading="lazy" alt=""><span>${l.name}</span></button>`).join("")}
      </div>` : ""}
    </div>
    </div>
  </div>`;
}
function St(e, t = "real-robot") {
  e.innerHTML = kt(t);
  const a = `./assets/replays/${t}/`, o = Ue.slice(0, me[t].durations.length), s = [...e.querySelectorAll("video")], r = e.querySelector("[data-play-both]"), l = e.querySelector(".replay-scrub input"), u = e.querySelector("[data-replay-clock]"), q = e.querySelector("[data-playback-error]"), y = [...e.querySelectorAll(".real-replay-cues button")];
  let d = 0, $ = 0, f;
  function v() {
    f == null || f(s.map((k) => k.currentTime));
    const c = Math.max(...s.map((k) => Number.isFinite(k.duration) ? k.duration : 0)), p = Math.max(...s.map((k) => k.currentTime));
    l.max = String(c), l.value = String(p), u.value = `${pe(p)} / ${pe(c)}`;
    const m = s.every((k) => k.readyState >= 1 && !k.error);
    r.disabled = l.disabled = !m, y.forEach((k) => {
      k.disabled = !m;
    });
  }
  function g(c) {
    $ = c, y.forEach((p, m) => p.setAttribute("aria-pressed", String(m === c)));
  }
  function S(c) {
    const p = s[c];
    p.preload = "metadata", p.currentTime = t === "real-robot" ? xe[$].times[c] : 0, v();
  }
  function x() {
    d++, s.forEach((c) => c.pause()), b();
  }
  y.forEach((c, p) => c.addEventListener("click", () => {
    x(), g(p), s.forEach((m, k) => S(k));
  }));
  function b() {
    const c = s.some((p) => !p.paused && !p.ended);
    r.setAttribute("aria-pressed", String(c)), r.setAttribute("aria-label", c ? "暂停" : s.every((p) => p.ended) ? "重新播放" : "播放");
  }
  async function C() {
    if (r.getAttribute("aria-pressed") === "true") {
      x();
      return;
    }
    s.every((p) => p.ended) && s.forEach((p, m) => S(m)), q.hidden = !0, r.setAttribute("aria-pressed", "true"), r.setAttribute("aria-label", "暂停");
    const c = ++d;
    try {
      await Promise.all(s.filter((p) => !p.ended).map((p) => p.play()));
    } catch {
      c === d && (x(), q.hidden = !1);
    }
    c === d && b();
  }
  r.addEventListener("click", () => {
    C();
  }), l.addEventListener("input", () => {
    const c = l.valueAsNumber;
    x(), s.forEach((p) => {
      p.currentTime = Math.min(c, p.duration);
    }), v();
  }), s.forEach((c, p) => {
    for (const m of ["play", "pause", "ended"]) c.addEventListener(m, b);
    for (const m of ["loadedmetadata", "seeking", "seeked", "ended", "error"]) c.addEventListener(m, v);
    c.addEventListener("timeupdate", () => {
      if (v(), t !== "real-robot" || p !== 0 || c.seeking) return;
      const m = xe.reduce((k, A, w) => A.times[p] <= c.currentTime ? w : k, 0);
      m !== $ && g(m);
    });
  }), We(e, s, x);
  const n = e.querySelector("[data-robot-log]");
  return n && fetch(`${a}request-log.json`).then(async (c) => {
    if (!c.ok) throw new Error("Could not load robot request log");
    const p = await c.json();
    n.innerHTML = Ve, f = Ge(n.querySelector(".replay-log-chart"), o.map((A) => ({
      name: A.name,
      color: A.color,
      ...p.runs[A.file]
    })));
    const m = o.filter((A) => p.runs[A.file].missingUsageRequests), k = e.querySelector("[data-usage-note]");
    k.hidden = m.length === 0, k.textContent = m.map((A) => `${A.name} has ${p.runs[A.file].missingUsageRequests} earlier requests with unreported token usage.`).join(" ") + " Token totals sum reported usage. Latency includes every request.", v();
  }).catch(() => {
    n.innerHTML = '<p role="status">The request log could not load. Refresh the page to retry.</p>';
  }), document.addEventListener("visibilitychange", () => {
    document.hidden && x();
  }), v(), Ne(e, s, r, C), x;
}
const Q = [
  ...Object.keys(we).map((e) => ({
    id: e,
    kind: "Simulation",
    label: we[e].label,
    coverSize: [256, 256]
  })),
  ...Object.keys(me).map((e) => ({
    id: e,
    kind: "Real robot",
    label: me[e].label,
    coverSize: [640, 360]
  }))
];
function be(e) {
  var t;
  return ((t = Q.map(({ id: a }, o) => ({ id: a, index: o })).sort((a, o) => o.id.length - a.id.length).find(({ id: a }) => e === a || e.startsWith(`${a}-`))) == null ? void 0 : t.index) ?? -1;
}
const qt = `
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
  }), l = s.map(() => !1), u = e.querySelector("[data-playlist-position]"), q = [...e.querySelectorAll("[data-playlist-scroll]")], y = matchMedia("(min-width: 820px)"), d = matchMedia("(prefers-reduced-motion: reduce)");
  let $ = 0;
  function f() {
    const n = y.matches ? a.scrollTop : a.scrollLeft, c = y.matches ? a.scrollHeight - a.clientHeight : a.scrollWidth - a.clientWidth;
    q[0].disabled = n <= 1, q[1].disabled = n >= c - 1;
  }
  function v() {
    const n = a.getBoundingClientRect(), c = o[$].getBoundingClientRect(), p = y.matches ? c.top - n.top : c.left - n.left, m = y.matches ? c.bottom - n.bottom : c.right - n.right;
    if (p >= 2 && m <= -2) return;
    if (y.matches) {
      const A = parseFloat(getComputedStyle(a).rowGap) || 0, w = c.height + A, E = Math.max(1, Math.floor((a.clientHeight - 6 + A) / w)), O = p < 3 ? $ : $ - E + 1;
      a.scrollTo({ top: Math.max(0, O * w), behavior: "instant" });
      return;
    }
    const k = p < 3 ? p - 3 : m + 3;
    a.scrollBy({
      left: k,
      behavior: "instant"
    });
  }
  function g() {
    const n = parseFloat(getComputedStyle(a).rowGap) || 0;
    a.style.setProperty("--playlist-height", `${o[0].getBoundingClientRect().height * 4 + n * 3 + 6}px`), a.setAttribute("aria-orientation", y.matches ? "vertical" : "horizontal"), f(), v();
  }
  y.addEventListener("change", g), new ResizeObserver(g).observe(o[0]), a.addEventListener("scroll", f, { passive: !0 }), q.forEach((n) => n.addEventListener("click", () => {
    const c = Number(n.dataset.playlistScroll), p = parseFloat(getComputedStyle(a).rowGap) || 0, m = o[0].getBoundingClientRect().height + p, k = Math.max(1, Math.floor((a.clientHeight - 6 + p) / m));
    a.scrollBy({
      top: y.matches ? c * m * k : 0,
      left: y.matches ? 0 : c * a.clientWidth,
      behavior: d.matches ? "instant" : "smooth"
    });
  }));
  function S(n) {
    if (l[n]) return;
    l[n] = !0;
    const c = Q[n], p = s[n];
    if (c.kind === "Real robot") {
      r[n] = St(p, c.id);
      return;
    }
    vt(p, c.id).then(({ stop: m }) => {
      r[n] = m, $ !== n && m(), be(location.hash.slice(1)) === n && t();
    }).catch(() => {
      l[n] = !1, p.innerHTML = `<p role="status">The ${c.label} recording could not load.</p><button class="button" type="button">Retry loading</button>`, p.querySelector("button").addEventListener("click", () => S(n));
    });
  }
  function x(n) {
    var c;
    n !== $ && ((c = r[$]) == null || c.call(r)), $ = n, s.forEach((p, m) => {
      p.hidden = m !== n;
    }), o.forEach((p, m) => {
      p.setAttribute("aria-selected", String(m === n)), p.tabIndex = m === n ? 0 : -1;
    }), u.value = `${n + 1} / ${Q.length}`, S(n), requestAnimationFrame(v);
  }
  o.forEach((n, c) => {
    function p(m) {
      x(m), history.replaceState(null, "", `#${Q[m].id}`);
    }
    n.addEventListener("click", () => p(c)), n.addEventListener("keydown", (m) => {
      const k = m.key, A = y.matches ? "ArrowDown" : "ArrowRight", w = y.matches ? "ArrowUp" : "ArrowLeft";
      if (![A, w, "Home", "End"].includes(k)) return;
      m.preventDefault();
      const E = k === "Home" ? 0 : k === "End" ? o.length - 1 : (c + (k === A ? 1 : -1) + o.length) % o.length;
      p(E), o[E].focus({ preventScroll: !0 });
    });
  });
  function b(n) {
    const c = be(n);
    c >= 0 && x(c);
  }
  const C = be(location.hash.slice(1));
  return x(Math.max(0, C)), g(), b;
}
const Xe = [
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
], Me = Xe.flatMap((e) => e.results), xt = new Intl.NumberFormat("en-US", {
  signDisplay: "always",
  minimumFractionDigits: 1,
  maximumFractionDigits: 1
});
function ve(e) {
  const t = Me.reduce((a, o) => {
    const [s, r] = o[e], l = Number(r) - Number(s);
    return a + (e === 1 ? l : l / Number(s) * 100);
  }, 0) / Me.length;
  return `${xt.format(t).replace("-", "−")}${e === 1 ? " pp" : "%"}`;
}
const Mt = {
  title: "Simulation",
  numbers: [
    [ve(2), "Input tokens"],
    [ve(3), "Latency"],
    [ve(1), "Success rate"]
  ],
  note: `Equal-weight averages of per-setting changes for SKIM-Zero vs. Full History across all ${Me.length} settings in Table 1.`
}, $e = ["Success rate (%)", "Input tokens (k)", "Wall-clock latency (s)"];
function Et([e, t, a], o) {
  const s = o === 0 ? Number(t) - Number(e) : Number(e) - Number(t);
  return `<td>${s <= 0 ? `<strong>${e}</strong>` : e}</td>
    <td class="simulation-skim">${s >= 0 ? `<strong>${t}</strong>` : t}${a ? `<small class="simulation-change${s < 0 ? " is-decrease" : ""}">${a}</small>` : ""}</td>`;
}
const At = `
  <section id="table-1" class="simulation-results" aria-labelledby="table-1-title">
    <h3 id="table-1-title">Table 1. Simulation results</h3>
    <p id="table-1-note">Success rates use all valid episodes. Input tokens and wall-clock latency are averaged over matched successful episodes. Success differences are in percentage points (pp).</p>
    <a class="simulation-replay-link" href="#libero">Watch replays with synchronized logs ↑</a>
    <p class="simulation-scroll-hint">Scroll horizontally to see all metrics.</p>
    <div class="simulation-table-scroll" role="region" aria-labelledby="table-1-title" tabindex="0">
      <table class="simulation-table" aria-labelledby="table-1-title" aria-describedby="table-1-note">
        <colgroup></colgroup>
        ${$e.map(() => '<colgroup span="2"></colgroup>').join("")}
        <thead>
          <tr><th scope="col" rowspan="2">Paradigm</th>${$e.map((e) => `<th scope="colgroup" colspan="2">${e}</th>`).join("")}</tr>
          <tr>${$e.map(() => '<th scope="col">Full History</th><th scope="col" class="simulation-skim">SKIM-Zero</th>').join("")}</tr>
        </thead>
        ${Xe.map(({ benchmark: e, name: t, results: a }) => `<tbody>
          <tr class="simulation-suite"><th scope="rowgroup" colspan="7"><span class="simulation-suite-label"><strong>${e}</strong> · ${t}</span></th></tr>
          ${a.map(([o, ...s]) => `<tr><th scope="row">${o}</th>${s.map(Et).join("")}</tr>`).join("")}
        </tbody>`).join("")}
      </table>
    </div>
  </section>`, _e = ["#ad73ff", "#ff55c8", "#43eaff"], Rt = [0, 3, 5, 7, 9, 12, 14, 16, 19], Ct = [0, 3, 19], Lt = "./assets/replays/libero/selection-frames.jpg", Be = Array.from({ length: 40 }, (e, t) => ({
  column: t % 8,
  row: Math.floor(t / 8)
})), Ze = (e) => Math.max(0, Math.min(1, e)), ue = (e) => {
  const t = Ze(e);
  return t * t * (3 - 2 * t);
}, re = (e) => {
  const t = Math.sin(e * 127.1 + 311.7) * 43758.5453;
  return t - Math.floor(t);
}, ie = (e, t, a) => e + (t - e) * a;
function Je({ x: e, y: t, width: a, height: o }, s) {
  return Array.from({ length: s }, (r, l) => {
    const u = l / s * (a + o) * 2;
    return u < a ? { x: e + u, y: t } : u < a + o ? { x: e + a, y: t + u - a } : u < a * 2 + o ? { x: e + a * 2 + o - u, y: t + o } : { x: e, y: t + (a + o) * 2 - u };
  });
}
const Ee = _e.map((e, t) => ({ x: 92 + t * 254, y: 480 - t * 146, width: 224, height: 140 })), Tt = Ee.map((e) => Je(e, 180)), He = Array.from({ length: 20 }, (e, t) => {
  const a = Rt.indexOf(t), o = a % 3, s = { x: 76 + t % 4 * 216, y: 86 + Math.floor(t / 4) * 116, width: 144, height: 90 }, r = Je(s, 60);
  return {
    index: t,
    frame: s,
    group: o,
    delay: re(t + 8) * 0.12,
    pixels: r.map((l, u) => ({
      ...l,
      target: a < 0 ? l : Tt[o][Math.floor(a / 3) * r.length + u],
      driftX: (re(t * r.length + u + 1) - 0.4) * 180,
      driftY: 36 + re(t * r.length + u + 2) * 180,
      delay: re(t * r.length + u + 3) * 0.08
    }))
  };
});
function Pt(e, t, a, o, s) {
  const { index: r, frame: l, group: u } = a, q = r % 5 * 160, y = Math.floor(r / 5) * 100, d = ue((o - 0.4 - a.delay * 0.4) / 0.4), $ = u >= 0, f = Ct[u] === r;
  if (s === 1 || d === 1 && !f) return;
  const v = $ ? d : s;
  if (v === 0 || d === 1 && f) {
    const { x, y: b, width: C, height: n } = v === 0 ? l : Ee[u];
    e.globalAlpha = 1, e.drawImage(t, q, y, 160, 100, x, b, C, n);
    return;
  }
  const g = Ee[u] ?? l, S = Math.sin(d * Math.PI);
  e.globalAlpha = $ ? f ? 1 : 1 - d : 1 - s, Be.forEach(({ column: x, row: b }, C) => {
    const n = r * Be.length + C, c = l.x + x * l.width / 8, p = l.y + b * l.height / 5, m = g.x + (f ? x * g.width / 8 : g.width / 2), k = g.y + (f ? b * g.height / 5 : g.height / 2), A = $ ? S : s, w = (re(n + 1) - 0.5) * 160 * A, E = (40 + re(n + 2) * 140) * A, O = 1 - ($ && f ? S * 0.5 : v * 0.85), j = ie(l.width, g.width, d) / 8 * O, F = ie(l.height, g.height, d) / 5 * O;
    e.drawImage(
      t,
      q + x * 20,
      y + b * 20,
      20,
      20,
      Math.round(ie(c, m, d) + w),
      Math.round(ie(p, k, d) - E),
      j,
      F
    );
  });
}
function It(e, t) {
  const a = e.querySelector(".method-scroll"), o = a.querySelector(".method-sticky"), s = a.querySelector(".record-selection canvas"), r = s.getContext("2d");
  if (!r) return;
  const l = new Image();
  let u = -1;
  const q = (y) => {
    r.clearRect(0, 0, s.width, s.height);
    const d = ue((y - 0.08) / 0.2);
    if (l.naturalWidth)
      for (const $ of He) {
        const f = $.group < 0 ? ue((y - 0.14 - $.delay) / 0.24) : 0;
        Pt(r, l, $, y, f);
      }
    for (const $ of He) {
      const f = $.group >= 0, v = f ? 0 : ue((y - 0.14 - $.delay) / 0.24);
      if (v !== 1) {
        r.fillStyle = f ? _e[$.group] : "#7a739f";
        for (const g of $.pixels) {
          const S = ue((y - 0.4 - g.delay) / 0.42), x = Math.sin(S * Math.PI), b = ie(g.x, g.target.x, S) + g.driftX * (f ? x * 0.6 : v), C = ie(g.y, g.target.y, S) - g.driftY * (f ? x : v), n = f ? 0.6 + d * 0.4 : (1 - v) * 0.65, c = f ? 2.8 + S * 0.6 : 3.4 * (1 - v * 0.7);
          r.globalAlpha = n * 0.12, r.fillRect(Math.round(b) - 2, Math.round(C) - 2, c + 4, c + 4), r.globalAlpha = n, r.fillRect(Math.round(b), Math.round(C), c, c);
        }
      }
    }
    r.globalAlpha = 1, s.dataset.progress = y.toFixed(3);
  };
  l.addEventListener("load", () => {
    u >= 0 && q(u);
  }, { once: !0 }), l.src = Lt, t.watch(a, () => {
    if (t.paused && !t.reduced && u >= 0) return;
    const y = Number.parseFloat(getComputedStyle(o).top) || 0, d = Math.max(1, a.offsetHeight - o.offsetHeight), $ = t.reduced ? 1 : Ze((y - a.getBoundingClientRect().top) / d);
    $ !== u && q($), u = $;
  });
}
const Re = (e, t = 0, a = 1) => Math.max(t, Math.min(a, e)), Ft = (e) => {
  const t = Re(e);
  return t * t * (3 - 2 * t);
};
function jt(e) {
  var v;
  const t = matchMedia("(prefers-reduced-motion: reduce)"), a = e.querySelector("#motion-toggle"), o = /* @__PURE__ */ new Map();
  let s = !1, r = 0, l = 0, u = 0;
  function q(g) {
    r = 0;
    const S = l ? Math.min(0.08, (g - l) / 1e3) : 0;
    if (l && g - l < 32 && !y()) {
      r = requestAnimationFrame(q);
      return;
    }
    l = g, y() || (u += S), o.forEach((x) => {
      x.visible && x.draw(u, y() ? 0 : S);
    }), !y() && [...o.values()].some((x) => x.visible) && (r = requestAnimationFrame(q));
  }
  function y() {
    return s || t.matches || document.hidden || !f;
  }
  function d() {
    r || (l = 0, r = requestAnimationFrame(q));
  }
  function $() {
    e.dataset.motion = y() ? "paused" : "running", a.textContent = s ? "Resume motion" : t.matches || !f ? "Motion reduced" : "Pause motion", a.setAttribute("aria-pressed", String(s || t.matches || !f)), a.disabled = t.matches || !f, d();
  }
  const f = typeof IntersectionObserver > "u" ? null : new IntersectionObserver((g) => {
    g.forEach((S) => {
      const x = o.get(S.target);
      x && (x.visible = S.isIntersecting);
    }), d();
  }, { rootMargin: "60px 0px" });
  return a.addEventListener("click", () => {
    s = !s, $();
  }), (v = t.addEventListener) == null || v.call(t, "change", $), document.addEventListener("visibilitychange", $), $(), {
    get reduced() {
      return t.matches || !f;
    },
    get paused() {
      return y();
    },
    refresh: d,
    watch(g, S) {
      o.set(g, { draw: S, visible: !f }), f == null || f.observe(g), S(u, 0);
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
    const l = document.createElement("canvas");
    l.width = 60, l.height = 40;
    const u = l.getContext("2d");
    u.strokeStyle = "#fff", u.fillStyle = "#fff", u.lineWidth = 2, [10, 23, 36, 49].forEach((v, g) => u.fillRect(v, 32 - (g + 1) * 6, 6, (g + 1) * 6)), u.fillRect(7, 34, 50, 1);
    const q = u.getImageData(0, 0, 60, 40).data, y = [];
    for (let v = 0; v < 40; v++) for (let g = 0; g < 60; g++) {
      if (q[(v * 60 + g) * 4 + 3] < 100) continue;
      const S = v * 60 + g, x = Math.sqrt(-2 * Math.log(Math.max(1e-4, a(S + 1)))) * 90, b = a(S + 2) * Math.PI * 2;
      y.push({ x: g * 6, y: v * 6, x0: 180 + Math.cos(b) * x, y0: 120 + Math.sin(b) * x, delay: a(S + 3) * 0.24 });
    }
    const d = r.getContext("2d"), $ = getComputedStyle(s).getPropertyValue("--ink").trim() || "#eef0ff";
    let f = 0;
    t.watch(s, (v, g) => {
      const S = r.getBoundingClientRect().top, x = t.reduced ? 1 : Re((innerHeight * 0.95 - S) / Math.max(1, innerHeight * 0.6));
      f += (x - f) * (g ? 1 - Math.exp(-g / 0.14) : 1), d.clearRect(0, 0, 360, 240), d.fillStyle = $;
      for (let b = 0; b < 180; b++) {
        const C = a(b + Math.floor(v * 2) * 53);
        C < 0.65 || (d.globalAlpha = (0.08 + C * 0.1) * (1 - f * 0.6), d.fillRect(Math.floor(a(b) * 60) * 6, Math.floor(a(b + 9) * 40) * 6, 3, 3));
      }
      y.forEach((b, C) => {
        const n = Ft((f - b.delay) / (1 - b.delay)), c = b.x0 + (b.x - b.x0) * n, p = b.y0 + (b.y - b.y0) * n;
        d.fillStyle = C % 11 === 0 ? "#0f9d87" : $, d.globalAlpha = 0.35 + n * 0.6, d.fillRect(c, p, 1.5 + n * 2, 1.5 + n * 2), n > 0 && n < 0.95 && (d.strokeStyle = "#0f9d87", d.globalAlpha = 0.1 * Math.sin(n * Math.PI), d.beginPath(), d.moveTo(b.x0, b.y0), d.lineTo(c, p), d.stroke());
      }), d.globalAlpha = 1, r.dataset.progress = f.toFixed(2);
    });
  });
}
function Bt(e, t) {
  if (typeof IntersectionObserver > "u") return;
  const a = new IntersectionObserver((o) => o.forEach((s) => {
    s.isIntersecting && (s.target.classList.add("is-revealed"), a.unobserve(s.target), s.target.matches(".results") && s.target.querySelectorAll("dd").forEach((r) => {
      const l = r.textContent, u = l.match(/^([−+]?)(\d+(?:\.\d+)?)(.*)$/);
      if (!u || l.includes("→") || t.reduced || t.paused) return;
      const q = performance.now(), y = u[2].includes(".") ? 1 : 0;
      function d($) {
        const f = t.paused ? 1 : Re(($ - q) / 1100);
        r.textContent = u[1] + (Number(u[2]) * (1 - Math.pow(1 - f, 3))).toFixed(y) + u[3], f < 1 ? requestAnimationFrame(d) : r.textContent = l;
      }
      requestAnimationFrame(d);
    }));
  }), { threshold: 0.16 });
  e.querySelectorAll(".section-head h2, .results").forEach((o) => {
    if (o.matches("h2")) {
      const s = o.textContent.match(/[^.]+\.?/g) ?? [];
      o.textContent = "", s.forEach((r, l) => {
        const u = document.createElement("span");
        u.className = "reveal-line";
        const q = document.createElement("span");
        q.textContent = r.trim() + " ", q.style.setProperty("--line-index", String(l)), u.append(q), o.append(u);
      });
    }
    o.classList.add("scroll-reveal"), a.observe(o);
  });
}
function Ht(e) {
  const t = jt(e);
  it(e, t), Ot(e, t), It(e, t), Bt(e, t);
}
const J = document.querySelector("#app");
if (!J) throw new Error("Missing #app root element.");
const zt = [
  Mt,
  { title: "Real world", numbers: [["−71.9%", "Input tokens"], ["−52.5%", "Latency"], ["69.7% → 85.0%", "Success rate"]] }
], Nt = {
  tokens: { label: "Input tokens", values: [20.1, 4.3], unit: "M", reduction: "78.6%" },
  latency: { label: "Latency", values: [81.7, 20.2], unit: " min", reduction: "75.3%" }
};
J.innerHTML = `
  <header class="content-nav"><div class="shell header">
    <a class="wordmark" href="#top">SKIM<span>.</span></a>
    <nav aria-label="Project sections">
      <a href="#glance">At a Glance</a><a href="#method">Method</a><a href="#experiments">Experiments</a><a href="#results">Results</a>
    </nav>
    <button class="motion-toggle" id="motion-toggle" type="button" aria-pressed="false">Pause motion</button>
  </div></header>
  <section class="shell section" id="glance" aria-labelledby="glance-title">
    <header class="section-head"><p class="eyebrow">At a Glance · Request by request</p><h2 id="glance-title">What belongs in the next request?</h2><p class="section-intro">Watch memory blocks collect, then follow the same history through Full, Sliding Window and SKIM as each request takes shape.</p></header>
    ${rt}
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
  ${qt}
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
    <div class="grid two">${zt.map((e) => `
      <article class="panel results"><h3>${e.title}</h3>
        <dl>${e.numbers.map(([t, a]) => `<div><dt>${a}</dt><dd>${t}</dd></div>`).join("")}</dl>
        ${e.note ? `<p>${e.note}</p>` : ""}
      </article>`).join("")}
    </div>
    ${At}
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
Ht(J);
const Kt = J.querySelector("#comparison");
function Qe(e) {
  const { label: t, values: a, unit: o, reduction: s } = Nt[e];
  Kt.innerHTML = `
    <p class="chart-summary"><strong>${s} lower</strong> <span>${t.toLowerCase()} with SKIM</span></p>
    ${a.map((r, l) => `
      <div class="bar-row">
        <span>${l === 0 ? "Full History" : "SKIM"}</span><strong>${r.toFixed(1)}${o}</strong>
        <div class="track" aria-hidden="true"><div class="bar ${l === 1 ? "skim-bar" : ""}" style="width:${r / Math.max(...a) * 100}%"></div></div>
      </div>`).join("")}`;
}
const ze = J.querySelectorAll("[data-metric]");
ze.forEach((e) => e.addEventListener("click", () => {
  ze.forEach((t) => t.setAttribute("aria-pressed", String(t === e))), Qe(e.dataset.metric === "latency" ? "latency" : "tokens");
}));
const Wt = wt(J, Ce);
Qe("tokens");
function Ce() {
  var o, s;
  const e = location.hash.slice(1);
  Wt(e);
  const t = document.getElementById(e);
  if (!t || !(J != null && J.contains(t))) return;
  const a = t.closest(".replay-information-dialog");
  a && !a.open && ((s = (o = a.parentElement) == null ? void 0 : o.querySelector("[data-information-open]")) == null || s.click());
  for (let r = t.parentElement; r && r !== J; r = r.parentElement)
    r instanceof HTMLDetailsElement && (r.open = !0);
  requestAnimationFrame(() => t.scrollIntoView({ behavior: "instant" }));
}
Ce();
window.addEventListener("hashchange", Ce);
