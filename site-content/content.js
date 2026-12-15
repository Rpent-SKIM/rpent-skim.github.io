const Ze = ["Vision", "Plan", "Action", "Experience"], Je = [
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
], G = [
  { end: 6, label: "Navigate to the dock" },
  { end: 8, label: "Recover from misalignment" },
  { end: 11, label: "Verify the equipment state" },
  { end: 14, label: "Confirm the latch" },
  { end: 16, label: "Decide what to do next" }
];
function Qe([e, , t, s = 0, o = 0]) {
  return e === "Vision" || e === "Action" ? (t + s) / 2 : e === "Plan" ? (t + s + t * o) / 3 : t;
}
const se = Je.map((e, t) => ({ id: t, modality: e[0], title: e[1], value: Qe(e) })), et = 0.6;
function Pe(e, t = et) {
  const s = /* @__PURE__ */ new Set();
  for (const o of Ze) {
    const a = e.filter((d) => d.modality === o).sort((d, y) => y.value - d.value || y.id - d.id), n = a.reduce((d, y) => d + y.value, 0);
    let i = 0;
    for (const d of a)
      if (s.add(d.id), i += d.value, t < 1 && n > 0 && i >= n * t) break;
  }
  return s;
}
const Ie = 4, tt = 0.85, qe = 0.9, at = 1.6, ae = 3.4, st = 2.6, Fe = [
  { name: "Full", pick: (e) => new Set(e.map((t) => t.id)) },
  { name: "Sliding window", pick: (e) => new Set(e.slice(-Ie).map((t) => t.id)) },
  { name: "SKIM", pick: (e) => Pe(e) }
], ot = se.length, nt = `<div class="panel request-demo" data-playing="false">
  <div class="glance-steps" aria-hidden="true">${G.map((e, t) => `<i data-step="${t}"></i>`).join("")}<button class="glance-replay" type="button" data-request-replay aria-label="Replay">↻</button></div>
  <div class="glance-rows">${Fe.map((e, t) => `
    <div class="glance-row" data-row="${t}">
      <span class="glance-name">${e.name}</span>
      <ol class="glance-track" aria-label="${e.name}: records in original order">${se.map((s) => `<li data-id="${s.id}" data-state="none"${s.value >= tt ? ' data-key="true"' : ""} title="${s.id + 1} · ${s.modality} · ${s.title}"></li>`).join("")}</ol>
      <span class="glance-size"><i style="--k:0"></i><b data-count>0</b></span>
    </div>`).join("")}
  </div>
  <div class="glance-legend" aria-hidden="true"><span><i class="kept"></i>sent</span><span><i class="dropped"></i>left out</span><span><i class="key"></i>high score</span></div>
  <p class="glance-status" data-request-status role="status" aria-live="polite" aria-atomic="true"></p>
</div>`;
function rt(e, t) {
  const s = e.querySelector(".request-demo"), o = [...s.querySelectorAll(".glance-row")], a = o.map((g) => [...g.querySelectorAll("li")]), n = [...s.querySelectorAll("[data-step]")], i = s.querySelector("[data-request-status]");
  let d = 0, y = 0, b = "";
  function r() {
    var R;
    const g = G[d].end, v = ((R = G[d - 1]) == null ? void 0 : R.end) ?? 0, u = y >= qe ? g : v + Math.min(g - v, Math.floor(y / qe * (g - v + 1))), f = y >= at, M = `${d}-${u}-${f}`;
    if (M === b) return;
    b = M;
    const k = se.slice(0, g);
    n.forEach((c, h) => c.dataset.on = String(h <= d)), Fe.forEach((c, h) => {
      const m = c.pick(f ? k : se.slice(0, v));
      a[h].forEach((w, x) => {
        const q = x >= u ? "none" : !f && x >= v ? "new" : m.has(x) ? "kept" : "dropped";
        w.dataset.state !== q && (w.style.setProperty("--d", `${f && x < g ? x * 28 : 0}ms`), w.dataset.state = q);
      });
      const p = m.size;
      o[h].querySelector(".glance-size i").style.setProperty("--k", String(p / ot)), o[h].querySelector("[data-count]").textContent = String(p);
    }), f && (i.textContent = `Request ${d + 1} of ${G.length}: Full sends ${k.length} records, sliding window ${Math.min(Ie, k.length)}, SKIM ${Pe(k).size}.`);
  }
  const S = () => {
    d = G.length - 1, y = ae, r();
  };
  s.querySelector("[data-request-replay]").addEventListener("click", () => {
    d = 0, y = 0, b = "", r(), t.refresh();
  }), t.reduced ? S() : r(), t.watch(s, (g, v) => {
    if (t.reduced) {
      (y < ae || d < G.length - 1) && S();
      return;
    }
    if (!v) return;
    y += v;
    const u = d === G.length - 1;
    y >= (u ? ae + st : ae) && (d = u ? 0 : d + 1, y = 0), s.dataset.playing = "true", r();
  });
}
const X = [
  { label: "History", title: "Collect the original records.", detail: "Each observation, plan, action and experience enters the history in time order. Tool calls keep their results.", scene: "The mug is on the table", heading: "Original records", frame: 0 },
  { label: "Score", title: "Rank within each modality.", detail: "SKIM scores relevance for the next decision. A vision record competes with other images, a plan with other plans.", scene: "The gripper lifts the mug", heading: "Rank by modality", frame: 1 },
  { label: "Select", title: "Meet the coverage threshold.", detail: "Within each modality, keep the fewest top-ranked records that cover the required share of relevance. The rest stay in history.", scene: "The mug clears the table", heading: "For this request", frame: 2 },
  { label: "Render", title: "Compose the next request.", detail: "Place the selected originals in time order between a stable prefix and the current observation. Keep tool calls and results together.", scene: "The mug clears the table", heading: "Original order", frame: 2 },
  { label: "Repeat", title: "Feed the result back.", detail: "The agent acts on the request. The observation, action and tool result join the history. A new view starts the next decision.", scene: "The mug reaches the plate", heading: "Updated history", frame: 3 }
], Oe = "Mug clear of the table", oe = [
  { type: "Vision", text: "Plate to the right of the mug", rank: 1 },
  { type: "Plan", text: "Move the mug to the plate", rank: 1 },
  { type: "Action + result", text: "grasp(mug) → grip secured", rank: 1 },
  { type: "Vision", text: "Repeated view of the table", rank: 2 },
  { type: "Experience", text: "Lift clear of the plate rim", rank: 1 },
  { type: "Plan", text: "Approach the handle", rank: 2 }
], it = [
  { type: "Vision", text: Oe },
  { type: "Action + result", text: "move_to(plate) → pose reached" },
  { type: "Vision", text: "Mug above the plate" }
], ie = (e) => String(e + 1).padStart(2, "0"), lt = X.map((e, t) => `
  <li><button type="button" data-method-step="${t}" aria-current="${t === 0 ? "step" : "false"}"><span>${ie(t)}</span>${e.label}</button></li>`).join(""), ct = [...oe, ...it].map((e, t) => {
  const s = "rank" in e ? e.rank === 1 ? "selected" : "omitted" : "next";
  return `<li class="method-record" data-record-state="${s}" data-kind="${e.type.split(" ")[0]}" style="--order:${t % oe.length}"${s === "next" ? " hidden" : ""}>
    <span class="method-index">${ie(t)}</span>
    <span class="method-body"><small>${e.type}</small><strong>${e.text}</strong></span>
    <span class="method-mark"></span></li>`;
}).join(""), dt = oe.map((e, t) => e.rank === 1 ? `<li style="--order:${t}"><small>${ie(t)} · ${e.type}</small><strong>${e.text}</strong></li>` : "").join(""), pt = `
<div class="method-scroll" data-method-scroll>
  <div class="method-sticky">
    <div class="method-story">
      <header class="method-heading">
        <p class="eyebrow">Method · An illustrative task trace</p>
        <h2>From mixed history to the next request.</h2>
      </header>
      <nav class="method-step-nav" aria-label="Method process steps"><ol>${lt}</ol></nav>
      <div class="method-step-copy" aria-live="polite" aria-atomic="true">
        <h3 data-method-title>${X[0].title}</h3>
        <p data-method-detail>${X[0].detail}</p>
      </div>
    </div>
    <section class="method-process" data-method-process data-stage="0" aria-label="Illustrative method animation">
      <header class="method-process-head"><span>LIBERO · Move the mug to the plate</span><span data-method-counter>01 / 05</span></header>
      <div class="method-process-grid">
        <figure class="method-task-view">
          <div class="method-task-frames" aria-hidden="true">${[0, 1, 2, 3].map((e) => `<span class="method-task-frame" style="background-position:${e * 25}% 0%"></span>`).join("")}</div>
          <figcaption><small>Robot observation</small><strong data-method-scene></strong></figcaption>
          <div class="method-loop-result" hidden><small>Next cycle</small><strong>Action → tool result → new observation</strong></div>
        </figure>
        <section class="method-history" aria-label="Context history in time order">
          <header><strong>History</strong><small data-method-history-label></small></header>
          <ol>${ct}</ol>
        </section>
        <section class="method-request" aria-label="Next request composition">
          <header><strong>Next request</strong></header>
          <div class="method-preview" data-method-preview></div>
          <div class="method-payload" hidden>
            <div class="method-request-prefix"><small>Stable prefix</small><strong>System instructions + tool schema</strong></div>
            <div class="method-request-history"><small>Selected history</small><ol>${dt}</ol></div>
            <div class="method-request-current"><small>Current observation</small><strong>${Oe}</strong></div>
          </div>
        </section>
      </div>
      <p class="method-process-note">Illustrative records and ranks. The images come from a LIBERO replay.</p>
    </section>
  </div>
</div>`, ut = [
  "<small>Input</small><b>6 records</b><p>Vision, plan, action and experience records accumulate across steps.</p>",
  "<small>Example ranks</small><b>01 ↔ 04</b><p>Image 01 locates the plate. Image 04 repeats the same view, so it ranks second.</p>",
  "<small>Selected IDs</small><b>01 · 02 · 03 · 05</b><p>The repeated view and the earlier approach plan stay out of this request.</p>"
];
function mt(e, t) {
  const s = e.querySelector("[data-method-scroll]"), o = (u) => s.querySelector(u), a = o(".method-sticky"), n = o("[data-method-process]"), i = [...s.querySelectorAll("[data-method-step]")], d = [...s.querySelectorAll(".method-record")], y = [...s.querySelectorAll(".method-task-frame")];
  s.style.setProperty("--method-frame-image", 'url("' + new URL("./assets/replays/libero/selection-frames.jpg", document.baseURI).href + '")');
  let b = -1;
  function r(u) {
    if (u === b) return;
    b = u;
    const f = X[u];
    n.dataset.stage = String(u), o("[data-method-title]").textContent = f.title, o("[data-method-detail]").textContent = f.detail, o("[data-method-counter]").textContent = ie(u) + " / 05", o("[data-method-scene]").textContent = f.scene, o("[data-method-history-label]").textContent = f.heading, o(".method-loop-result").hidden = u !== 4;
    const M = o("[data-method-preview]");
    M.hidden = u >= 3, M.innerHTML = ut[u] ?? "", o(".method-payload").hidden = u < 3, y.forEach((k, R) => k.classList.toggle("is-current", R === f.frame)), i.forEach((k, R) => k.setAttribute("aria-current", R === u ? "step" : "false")), d.forEach((k, R) => {
      const c = oe[R];
      k.hidden = !c && u !== 4;
      const h = k.querySelector(".method-mark");
      h.textContent = c ? u === 1 ? "#" + c.rank : u === 2 || u === 3 ? c.rank === 1 ? "Keep" : "Omit" : "" : "New";
    });
  }
  const S = () => t.reduced || getComputedStyle(a).position !== "sticky", g = () => Number.parseFloat(getComputedStyle(a).top) || 0, v = () => Math.max(1, s.offsetHeight - a.offsetHeight);
  i.forEach((u, f) => u.addEventListener("click", () => {
    if (S()) {
      r(f);
      return;
    }
    t.paused && r(f), window.scrollTo({
      top: window.scrollY + s.getBoundingClientRect().top - g() + v() * ((f + 0.35) / X.length),
      behavior: t.paused ? "instant" : "smooth"
    });
  })), r(0), t.watch(s, () => {
    if (t.paused || S()) return;
    const u = (g() - s.getBoundingClientRect().top) / v();
    r(Math.min(X.length - 1, Math.max(0, Math.floor(u * X.length))));
  });
}
const ee = (e) => {
  const t = Math.floor(e * 10 + 1e-3);
  return `${Math.floor(t / 600)}:${(t % 600 / 10).toFixed(1).padStart(4, "0")}`;
};
function je(e, t, s, o) {
  var y;
  if (typeof IntersectionObserver > "u") return;
  let a = !1, n = !1;
  const i = new IntersectionObserver((b) => {
    a = b.some((r) => r.isIntersecting && r.intersectionRatio >= 0.35), d();
  }, { threshold: 0.35, rootMargin: "-70px 0px 0px" });
  function d() {
    var b;
    n || !a || document.hidden || e.closest("[hidden]") || s.disabled || s.getAttribute("aria-pressed") === "true" || t.some((r) => r.readyState < 1 || r.error) || ((b = document.querySelector("#motion-toggle")) == null ? void 0 : b.getAttribute("aria-pressed")) !== "true" && (n = !0, i.disconnect(), o());
  }
  t.forEach((b) => {
    b.addEventListener("loadedmetadata", d), b.addEventListener("play", () => {
      n = !0, i.disconnect();
    }, { once: !0 });
  }), document.addEventListener("visibilitychange", d), (y = document.querySelector("#motion-toggle")) == null || y.addEventListener("click", () => queueMicrotask(d)), i.observe(t[0]);
}
const Be = `
  <div class="replay-video-retry" data-video-retry hidden>
    <p class="replay-note" role="status">A recording could not load.</p>
    <button class="button" type="button">Reload video</button>
  </div>`;
function He(e, t, s) {
  const o = e.querySelector("[data-video-retry]");
  function a() {
    o.hidden = !t.some((n) => n.error);
  }
  t.forEach((n) => {
    n.addEventListener("error", () => {
      s(), a();
    }), n.addEventListener("loadedmetadata", a);
  }), o.querySelector("button").addEventListener("click", () => {
    s();
    const n = String(Date.now());
    for (const i of t.filter((d) => d.error)) {
      const d = new URL(i.src);
      d.searchParams.set("reload", n), i.preload = "metadata", i.src = d.href;
    }
    a();
  }), a();
}
const me = 208, he = 122, ht = 65, gt = 48, _ = 8, ft = Array.from(
  { length: Math.ceil(he / _) },
  (e, t) => Array.from({ length: me / _ }, (s, o) => {
    const a = o * _, n = t * _, i = (t * 37 + o * 17) % 43 / 42;
    return {
      x: a,
      y: n,
      height: Math.min(_, he - n),
      delay: (1 - a / me) * 0.26 + i * 0.18,
      driftX: 12 + i * 51,
      driftY: -14 - (t * 19 + o * 29) % 34,
      spark: (t * 3 + o * 7) % 13 === 0
    };
  })
).flat();
function Me(e, t, s) {
  const o = e.getContext("2d");
  o.clearRect(0, 0, e.width, e.height), o.fillStyle = "#7fe9d6";
  const a = (t instanceof HTMLImageElement ? t.naturalWidth : t.width) / me, n = (t instanceof HTMLImageElement ? t.naturalHeight : t.height) / he;
  for (const i of ft) {
    const d = Math.max(0, (s - i.delay) / (1 - i.delay)), y = d * (0.55 + d * 0.45), b = Math.round(ht + i.x + i.driftX * y), r = Math.round(gt + i.y + i.driftY * y), S = 1 - 0.7 * d;
    o.globalAlpha = 1 - d, o.drawImage(t, i.x * a, i.y * n, _ * a, i.height * n, b, r, Math.ceil(_ * S), Math.ceil(i.height * S)), i.spark && d > 0.06 && (o.globalAlpha = (1 - d) * 0.55, o.fillRect(b, r, Math.ceil(4 * S), Math.ceil(4 * S)));
  }
  o.globalAlpha = 1;
}
const Ee = { pending: "Not yet observed", kept: "Included in model input", dropped: "Not included in model input", current: "Latest action, included in model input" };
function yt(e, t, s, o) {
  return `<section class="memory-flow-method" aria-labelledby="replay-memory-${s}">
    <header><h4 id="replay-memory-${s}">${t}</h4><span class="memory-flow-budget"></span><span class="memory-flow-count"></span></header>
    <div class="memory-flow-board" data-phase="timeline">
      <ol class="memory-flow-grid" aria-label="Sampled visual observations in action order">${e.steps.map((a) => `<li class="memory-flow-record" data-state="pending">
        <div class="memory-flow-slot"><img src="${o(a)}" width="208" height="122" alt=""><canvas width="338" height="218" aria-hidden="true" hidden></canvas></div>
        <span class="replay-memory-label">Step ${a}</span></li>`).join("")}</ol>
      <div class="memory-flow-stack" aria-hidden="true" hidden><div class="memory-flow-deck"></div></div>
    </div></section>`;
}
function bt(e, t) {
  const s = e.querySelector(".memory-flow-board"), o = e.querySelector(".memory-flow-stack"), a = e.querySelector(".memory-flow-deck"), n = e.querySelector(".memory-flow-count"), i = e.querySelector(".memory-flow-budget"), d = [...e.querySelectorAll(".memory-flow-record")].map((g) => ({ element: g, image: g.querySelector("img"), canvas: g.querySelector("canvas"), state: "pending" }));
  let y = -1, b = !1, r = 0;
  function S() {
    cancelAnimationFrame(r), d.forEach(({ element: g, canvas: v }) => {
      v.hidden = !0, g.classList.remove("is-dissolving");
    });
  }
  return (g, v, u, f, M, k) => {
    if (y === g && b === f && !k) return;
    S();
    const R = s.getBoundingClientRect();
    M && (M = R.bottom > 0 && R.top < innerHeight);
    const c = t.requests[g - 1], h = [], m = [];
    if (d.forEach((p, w) => {
      const x = t.steps[w], q = (c == null ? void 0 : c.states[w]) ?? "pending", A = q === "kept" && x === v && !f ? "current" : q;
      A === "dropped" && (p.state === "kept" || p.state === "current") && p.image.naturalWidth && h.push(p), (A === "kept" || A === "current") && m.push(p), p.state = A, p.element.dataset.state = A, p.element.setAttribute("aria-label", `Action ${x} · ${Ee[A]}`), p.element.title = Ee[A];
    }), i.textContent = u === void 0 ? "—" : `${u.toLocaleString("en-US")} input tokens`, n.textContent = c ? `${c.images} / ${c.candidates} images sent · ${m.length} / ${d.length} sample cards included` : "Waiting for first request", o.hidden = !f || !m.length, f && m.length && !b) {
      const p = a.getBoundingClientRect();
      a.replaceChildren(...m.map(({ image: w }, x) => {
        const q = document.createElement("img");
        q.className = "memory-flow-layer", q.src = w.src, q.alt = "";
        const A = x - (m.length - 1) / 2;
        if (q.style.setProperty("--pile-layer", String(m.length - x)), q.style.setProperty("--pile-rest", `translate(${A * 7}px, ${A * 3}px) rotate(${A * 2}deg)`), M && p.width) {
          const F = w.getBoundingClientRect();
          q.style.setProperty("--pile-start", `translate(${F.left - p.left}px, ${F.top - p.top}px) scale(${F.width / p.width})`), q.style.setProperty("--pile-delay", `${x * 35}ms`), q.classList.add("memory-flow-layer-in");
        }
        return q;
      }));
    } else f || a.replaceChildren();
    if (s.dataset.phase = o.hidden ? "timeline" : "stack", M && !f && g > y && h.length) {
      const p = performance.now();
      for (const { element: x, canvas: q, image: A } of h)
        x.classList.add("is-dissolving"), Me(q, A, 0), q.hidden = !1;
      const w = (x) => {
        const q = (x - p) / 520;
        if (q >= 1) {
          S();
          return;
        }
        for (const { canvas: A, image: F } of h) Me(A, F, q);
        r = requestAnimationFrame(w);
      };
      r = requestAnimationFrame(w);
    }
    y = g, b = f;
  };
}
const vt = {
  input: "Input tokens",
  cached: "Cached tokens",
  latency: "Request latency"
}, $t = new Intl.NumberFormat("en", { notation: "compact", maximumFractionDigits: 1 }), kt = new Intl.NumberFormat("en"), Ne = { time: 0, requests: 0, input: 0, cached: 0, latency: 0 };
function Ae(e, t = !1) {
  const s = t ? Math.floor(e * 10 + 1e-3) / 10 : Math.floor(e);
  return `${Math.floor(s / 60)}:${(s % 60).toFixed(t ? 1 : 0).padStart(t ? 4 : 2, "0")}`;
}
function St(e, t) {
  let s = Ne;
  return e.map((o, a) => s = {
    time: t[a],
    requests: a + 1,
    input: s.input + (o.input ?? 0),
    cached: s.cached + (o.cached ?? 0),
    latency: s.latency + (o.latency ?? 0)
  });
}
const De = `
  <section class="replay-log-chart" aria-label="Synchronized request log">
    <div class="replay-log-plot">
      <canvas height="180" role="img" aria-label="Cumulative request metrics up to the current video time"></canvas>
      <div class="replay-log-legend"></div>
    </div>
    <div class="replay-log-head">
      <h4>Request log over time</h4>
      <div class="controls" role="group" aria-label="Chart metric">
        ${Object.entries(vt).map(([e, t]) => `<button type="button" data-log-metric="${e}">${t}</button>`).join("")}
      </div>
    </div>
  </section>`;
function ze(e, t, s = "input") {
  const o = e.querySelector("canvas"), a = o.getContext("2d"), n = [...e.querySelectorAll("[data-log-metric]")], i = e.querySelector(".replay-log-plot"), d = e.querySelector(".replay-log-legend"), y = matchMedia("(prefers-reduced-motion: reduce)");
  d.innerHTML = t.map((c) => `<div style="--run-color:${c.color}"><span>${c.name}</span><strong></strong><small></small></div>`).join("");
  const b = [...d.querySelectorAll("div")].map((c) => ({
    element: c,
    value: c.querySelector("strong"),
    caption: c.querySelector("small")
  }));
  let r = s, S = s, g = 0, v, u = t.map(() => 0), f = t.map(() => !0);
  const M = Math.max(...t.map((c) => c.duration));
  function k() {
    const c = t.map((E, T) => wt(E.points, u[T]));
    if (b.forEach(({ element: E, value: T, caption: L }, P) => {
      E.hidden = !f[P];
      const N = c[P];
      E.dataset.requests = String(N.requests), E.dataset.time = u[P].toFixed(2), T.textContent = r === "latency" ? `${N.latency.toFixed(2)} s` : `${kt.format(N[r])} tokens`, L.textContent = `${N.requests} requests · ${Ae(u[P], !0)}`;
    }), !a || o.clientWidth === 0) return;
    const h = o.clientWidth, m = o.clientHeight, p = window.devicePixelRatio || 1, w = [Math.round(h * p), Math.round(m * p)];
    (o.width !== w[0] || o.height !== w[1]) && (o.width = w[0], o.height = w[1]), a.setTransform(p, 0, 0, p, 0, 0), a.clearRect(0, 0, h, m);
    const x = getComputedStyle(e), q = x.getPropertyValue("--muted").trim() || "#a5a6ba", A = x.getPropertyValue("--line-strong").trim() || "#4a4d62", F = 16, B = m - 45, W = 52, Z = h - 15, H = Math.max(1, ...t.map((E) => {
      var T;
      return ((T = E.points.at(-1)) == null ? void 0 : T[r]) ?? 0;
    })), D = (E) => W + (Z - W) * E / M, z = (E) => B - (B - F) * E / H;
    a.font = "11px ui-monospace, monospace", a.textBaseline = "middle", a.fillStyle = q, a.strokeStyle = A, a.lineWidth = 1, a.textAlign = "right";
    for (let E = 0; E <= 4; E++) {
      const T = H * E / 4, L = z(T);
      a.beginPath(), a.moveTo(W, L), a.lineTo(Z, L), a.stroke(), a.fillText($t.format(T), W - 8, L);
    }
    a.textAlign = "center";
    const te = h < 420 ? 2 : 4;
    for (let E = 0; E <= te; E++) {
      const T = M * E / te;
      a.fillText(Ae(T), D(T), B + 14);
    }
    a.fillText("Video time", (W + Z) / 2, B + 32);
    function C(E) {
      a.beginPath(), a.moveTo(D(E), F), a.lineTo(D(E), B), a.stroke();
    }
    t.forEach((E, T) => {
      if (!f[T]) return;
      const L = Math.max(0, Math.min(u[T], E.duration));
      a.strokeStyle = E.color, a.fillStyle = E.color, a.globalAlpha = 0.33, a.lineWidth = 1, a.setLineDash([3, 4]);
      for (const P of E.cuts ?? []) P <= L && C(P);
      a.setLineDash([]), a.globalAlpha = 0.65, C(L), a.globalAlpha = 1, O(E, L), a.beginPath(), a.arc(D(L), z(c[T][r]), 4, 0, 2 * Math.PI), a.fill();
    });
    function O(E, T) {
      var P, N;
      let L = 0;
      a.lineWidth = 2, a.beginPath(), a.moveTo(W, z(((P = E.points[0]) == null ? void 0 : P.time) === 0 ? E.points[0][r] : 0)), ((N = E.points[0]) == null ? void 0 : N.time) === 0 && (L = E.points[0][r]);
      for (const U of E.points) {
        if (U.time > T + 1e-3) break;
        a.lineTo(D(Math.min(U.time, T)), z(L)), L = U[r], a.lineTo(D(Math.min(U.time, T)), z(L));
      }
      a.lineTo(D(T), z(L)), a.stroke();
    }
  }
  async function R(c, h = !0) {
    var p;
    const m = ++g;
    if (S = c, v == null || v.cancel(), v = void 0, n.forEach((w) => w.setAttribute("aria-pressed", String(w.dataset.logMetric === c))), c === r || !h || y.matches || typeof i.animate != "function" || ((p = document.querySelector("#motion-toggle")) == null ? void 0 : p.getAttribute("aria-pressed")) === "true") {
      r = c, k();
      return;
    }
    try {
      if (v = i.animate([
        { opacity: 1, transform: "translateY(0)" },
        { opacity: 0, transform: "translateY(-8px)" }
      ], { duration: 120, easing: "ease-in", fill: "forwards" }), await v.finished, m !== g) return;
      r = c, k(), v.cancel(), v = i.animate([
        { opacity: 0, transform: "translateY(10px)" },
        { opacity: 1, transform: "translateY(0)" }
      ], { duration: 220, easing: "cubic-bezier(.16,1,.3,1)" }), await v.finished;
    } catch {
      if (m !== g) return;
      r = c, k();
    }
    m === g && (v == null || v.cancel(), v = void 0);
  }
  return n.forEach((c) => c.addEventListener("click", () => {
    R(c.dataset.logMetric);
  })), y.addEventListener("change", () => {
    R(S, !1);
  }), typeof ResizeObserver < "u" && new ResizeObserver(k).observe(o), R(r, !1), (c, h = f) => {
    u = c, f = h, k();
  };
}
function wt(e, t) {
  for (let s = e.length - 1; s >= 0; s--)
    if (e[s].time <= t + 1e-3) return e[s];
  return Ne;
}
const Y = ["Full History", "SKIM"], ge = new Intl.NumberFormat("en-US"), Re = (e) => `${e.toFixed(2)} s`, le = (e) => e === null ? "Not reported" : ge.format(e), ce = (e, t) => e.requests.reduce((s, o) => s + (o[t] ?? 0), 0), fe = {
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
}, xt = (e) => `${Math.floor(e / 60)}:${String(Math.floor(e % 60)).padStart(2, "0")}`;
async function qt(e, t) {
  const { title: s, eyebrow: o, chapters: a } = fe[t], n = t.startsWith("robocasa") ? "latency" : "input", i = `./assets/replays/${t}/`, [d, y, b] = await Promise.all([fetch(`${i}episode.json`), fetch(`${i}frame-map.json`), fetch(`${i}memory.json`)]);
  if (!d.ok || !y.ok || !b.ok) throw new Error("Could not load the local replay data.");
  const r = await d.json(), S = await y.json(), g = await b.json(), v = r.runs.map((l) => S[l.mode]), u = v.map(({ fps: l, endFrames: $ }) => $[$.length - 1] / l), f = Math.max(...u), M = r.runs.reduce((l, $) => l + $.requests.length, 0), k = r.runs.map((l) => l.requests.filter(($) => $.input !== null).length), R = r.runs.some((l, $) => k[$] < l.requests.length), c = v.some((l) => l.alignment === "estimated");
  e.innerHTML = `
    <div class="replay-panel">
      <header class="experiment-case-heading"><p class="eyebrow">${o}</p>
      <h3 id="${t}-title">${s}</h3><p data-instruction></p>${r.model ? `<p class="replay-note">Model · ${r.model}</p>` : ""}</header>
      <div class="experiment-layout">
      <div class="experiment-media">
      <div class="pixel-vessels replay-sim-pair">${r.runs.map((l, $) => `<figure class="pixel-vessel pixel-vessel-${$}">
        <figcaption><span class="pixel-key" aria-hidden="true"></span><strong>${Y[$]}</strong></figcaption>
        <video muted playsinline preload="metadata" aria-label="${Y[$]} simulation recording" poster="${i}${$ === 0 ? "cover" : "nc-cover"}.webp" src="${i}${l.mode}.mp4"></video>
      </figure>`).join("")}</div>
      </div>
      <div class="experiment-log">
      ${De}
      </div>
      <div class="experiment-playback">
      <div class="replay-scrub"><button class="button replay-play" id="${t}-stats-play" type="button" aria-label="播放" aria-pressed="false" disabled></button><label for="${t}-time"><output id="${t}-clock">0:00.0 / ${ee(f)}</output></label><input id="${t}-time" type="range" min="0" max="${f}" step="0.05" value="0" aria-label="播放进度" disabled></div>
      <p class="replay-note" data-sync-error role="status" hidden></p>
      ${Be}
      <p class="replay-note">${c ? "Estimated video alignment. Unreported internal action frames are fitted to each recording’s length. " : ""}Requests are grouped at the end of their logged action. Setup requests appear at 0:00. Token counts and summed model request latency come from the request logs. The recordings omit model waiting time.</p>
      ${R ? `<p class="replay-note">Token usage reported: ${r.runs.map((l, $) => `${Y[$]} ${k[$]}/${l.requests.length}`).join(" · ")}. Latency includes all requests.</p>` : ""}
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
        <div class="memory-flow-methods">${r.runs.map((l, $) => yt(g[l.mode], Y[$], `${t}-${$}`, (I) => `${i}${l.mode}-obs-${I}.jpg`)).join("")}</div>
        <p class="replay-note">The token badge shows the current request. The main chart shows cumulative usage.</p>
      </section>
      <div class="replay-head replay-history"><div><p class="eyebrow">Task History</p><h3>Jump to a recorded moment</h3></div><span class="replay-tag">Full History thumbnails · shared video clock</span></div>
      <div class="replay-frames">${a.map((l, $) => `<button type="button" data-chapter="${l}" aria-pressed="${$ === 0}" disabled><img width="256" height="256" src="${i}frame-${l}.jpg" alt="" loading="lazy"><span>${l === 0 ? "Initial scene" : $ === a.length - 1 ? "Final scene" : `Checkpoint ${String($).padStart(2, "0")}`} <b>${xt(l)}</b></span></button>`).join("")}</div>
      </div>
      <section aria-labelledby="${t}-request-log"><h3 id="${t}-request-log">Request data (${M} rows)</h3><div class="cost-scroll" role="region" aria-label="Request data" tabindex="0">
      <table class="cost-table"><thead><tr>${["Run", "Request", "Latest action", c ? "Estimated video time" : "Video time", "Input tokens", "Cached input", "Output tokens", "Latency"].map((l) => `<th scope="col">${l}</th>`).join("")}</tr></thead><tbody>${r.runs.map((l, $) => l.requests.map((I, V) => `<tr><th scope="row">${Y[$]}</th><td>${V + 1}</td><td>${I.step ?? "—"}</td><td>${I.step === null ? "Setup" : `${(v[$].endFrames[I.step] / v[$].fps).toFixed(2)} s`}</td><td>${le(I.input)}</td><td>${le(I.cached)}</td><td>${le(I.output)}</td><td>${Re(I.latency)}</td></tr>`).join("")).join("")}</tbody></table></div></section>
      <section aria-labelledby="${t}-totals-title"><h3 id="${t}-totals-title">Episode totals</h3>
      <div class="cost-scroll" role="region" aria-label="Episode totals" tabindex="0"><table class="cost-table"><thead><tr><th scope="col">Metric</th>${Y.map((l) => `<th scope="col">${l}</th>`).join("")}</tr></thead><tbody>${[
    ["Task outcome", ...r.runs.map((l) => l.success ? "Success" : "Failure")],
    ["Robot actions", ...r.runs.map((l) => l.steps)],
    ["Model requests", ...r.runs.map((l) => l.requests.length)],
    ["Total input tokens (incl. cached)", ...r.runs.map((l) => ge.format(ce(l, "input")))],
    ["Total cached input tokens", ...r.runs.map((l) => ge.format(ce(l, "cached")))],
    ["Summed model request latency", ...r.runs.map((l) => Re(ce(l, "latency")))],
    ...r.runs.every((l) => l.elapsed !== void 0) ? [["Total run elapsed", ...r.runs.map((l) => `${l.elapsed.toFixed(1)} s`)]] : [],
    ["Task wall-clock duration", ...r.runs.map((l) => `${l.duration.toFixed(2)} s`)]
  ].map(([l, $, I]) => `<tr><th scope="row">${l}</th><td>${$}</td><td>${I}</td></tr>`).join("")}</tbody></table></div>
      <p class="replay-note">Both runs start with the same task and seed. Totals reflect each run’s request count and usage per request.</p>
      </section>
      </div>
      </dialog>
      </div>
    </div>`, e.querySelector("[data-instruction]").textContent = r.task;
  const h = [...e.querySelectorAll("video")], m = h[u.indexOf(f)], p = [...e.querySelectorAll("[data-chapter]")], w = e.querySelector(`#${t}-time`), x = e.querySelector(`#${t}-clock`), q = e.querySelector(`#${t}-stats-play`), A = e.querySelector(".replay-information-dialog"), F = e.querySelector("[data-information-open]"), B = e.querySelector("[data-sync-error]"), W = [...e.querySelectorAll(".replay-memory .memory-flow-method")].map((l, $) => bt(l, g[r.runs[$].mode])), Z = window.matchMedia("(prefers-reduced-motion: reduce)"), H = document.querySelector("#motion-toggle"), D = v.map((l) => l.endFrames.map(($) => $ / l.fps)), z = r.runs.map((l, $) => l.requests.map((I) => I.step === null ? 0 : D[$][I.step])), te = ze(e.querySelector(".replay-log-chart"), r.runs.map((l, $) => ({
    name: Y[$],
    color: $ === 0 ? "#646158" : "#346b59",
    duration: u[$],
    points: St(l.requests, z[$])
  })), n);
  let C = 0, O = !1, E = 0;
  function T(l = !1, $ = !1) {
    w.value = String(C), x.value = `${ee(C)} / ${ee(f)}`, q.setAttribute("aria-pressed", String(O)), q.setAttribute("aria-label", O ? "暂停" : C >= f ? "重新播放" : "播放");
    const I = a.filter((V) => V <= C + 1e-3).length - 1;
    p.forEach((V, Q) => V.setAttribute("aria-pressed", String(Q === I))), te(u.map((V) => Math.min(C, V))), r.runs.forEach((V, Q) => {
      const xe = z[Q].filter((Xe) => Xe <= C + 1e-3).length, _e = C >= u[Q], J = V.requests[xe - 1];
      W[Q](xe, (J == null ? void 0 : J.step) ?? null, (J == null ? void 0 : J.input) ?? void 0, _e, l && !Z.matches && (H == null ? void 0 : H.getAttribute("aria-pressed")) !== "true", $ || !l);
    });
  }
  function L() {
    E++, O = !1, h.forEach((l) => l.pause());
  }
  function P(l) {
    L(), C = Math.max(0, Math.min(l, f)), h.forEach(($, I) => {
      $.currentTime = Math.min(C, u[I]);
    }), T(!1, !0);
  }
  function N(l) {
    B.hidden = !1, B.textContent = l;
  }
  function U(l) {
    q.disabled = w.disabled = !l, p.forEach(($) => {
      $.disabled = !l;
    });
  }
  async function Se() {
    if (O) {
      C = m.currentTime, P(C);
      return;
    }
    C >= f ? P(0) : P(C), B.hidden = !0;
    const l = E;
    O = !0, T();
    try {
      await Promise.all(h.map(($, I) => C < u[I] ? $.play() : Promise.resolve()));
    } catch {
      l === E && (L(), T(), N("Playback could not start. Try playing again."));
    }
  }
  q.addEventListener("click", () => {
    Se();
  }), m.addEventListener("timeupdate", () => {
    O && (C = m.currentTime, h.forEach((l, $) => {
      l !== m && (C >= u[$] ? (l.paused || l.pause(), l.currentTime !== u[$] && (l.currentTime = u[$])) : !l.seeking && Math.abs(l.currentTime - C) > 0.15 && (l.currentTime = C));
    }), T(!0));
  }), m.addEventListener("ended", () => {
    O && (L(), C = f, T(!0, !0));
  });
  function we() {
    if (!h.some((l) => l.readyState < 1)) {
      if (h.some((l, $) => Math.abs(l.duration - u[$]) >= 0.05)) {
        N("The recording lengths do not match the local action frame map.");
        return;
      }
      B.hidden = !0, U(!0), C > 0 && P(C);
    }
  }
  return h.forEach((l) => l.addEventListener("loadedmetadata", we)), He(e, h, () => {
    L(), U(!1), B.hidden = !0, T();
  }), w.addEventListener("input", () => P(w.valueAsNumber)), p.forEach((l) => l.addEventListener("click", () => P(Number(l.dataset.chapter)))), F.addEventListener("click", () => {
    A.open || (A.showModal(), T(!1, !0));
  }), A.querySelector("[data-information-close]").addEventListener("click", () => A.close()), A.addEventListener("click", (l) => {
    if (l.target !== A) return;
    const $ = A.getBoundingClientRect();
    (l.clientX < $.left || l.clientX > $.right || l.clientY < $.top || l.clientY > $.bottom) && A.close();
  }), Z.addEventListener("change", () => T()), H == null || H.addEventListener("click", () => {
    H.getAttribute("aria-pressed") === "true" && O && P(m.currentTime);
  }), document.addEventListener("visibilitychange", () => {
    document.hidden && O && P(m.currentTime);
  }), T(), we(), je(e, h, q, Se), {
    stop: () => {
      O && P(m.currentTime), A.close();
    }
  };
}
const ne = [
  {
    trial: 2,
    cuts: [
      0,
      219.866667,
      463.8,
      593.533333
    ],
    run: {
      seconds: 585.3313,
      requests: 29,
      total: 773524,
      uncachedPlusOutput: 110356,
      cached: 663168,
      output: 2630,
      idle: 265.2,
      input: 770894
    },
    median: {
      seconds: 586.6337,
      requests: 29,
      total: 771108,
      uncachedPlusOutput: 116752,
      cached: 652288,
      output: 2790,
      idle: 254.53,
      input: 768293
    },
    gaps: [
      {
        end: 100.2,
        seconds: 37.183,
        still: 37.18,
        from: "open",
        to: "over"
      },
      {
        end: 150.8,
        seconds: 25.1532,
        still: 25.16,
        from: "trial",
        to: "up"
      },
      {
        end: 218.3,
        seconds: 28.0791,
        still: 28.08,
        from: "drop",
        to: "release"
      },
      {
        end: 249.1,
        seconds: 29.0466,
        still: 29.04,
        from: "release",
        to: "backclear"
      },
      {
        end: 340,
        seconds: 41.7542,
        still: 41.76,
        from: "observe",
        to: "over"
      },
      {
        end: 394.5,
        seconds: 27.5449,
        still: 27.54,
        from: "trial",
        to: "up"
      },
      {
        end: 462.1,
        seconds: 28.9026,
        still: 28.9,
        from: "drop",
        to: "release"
      },
      {
        end: 511.1,
        seconds: 47.5514,
        still: 47.54,
        from: "release",
        to: "backclear"
      }
    ]
  },
  {
    trial: 6,
    cuts: [
      0,
      354,
      664.466667,
      800.2
    ],
    run: {
      seconds: 790.8828,
      requests: 49,
      total: 2203330,
      uncachedPlusOutput: 105666,
      cached: 2097664,
      output: 5134,
      idle: 460.02,
      input: 2198196
    },
    median: {
      seconds: 806.2901,
      requests: 47,
      total: 20162555e-1,
      uncachedPlusOutput: 105739.5,
      cached: 1910528,
      output: 5003.5,
      idle: 478.74,
      input: 2011252
    },
    gaps: [
      {
        end: 156.1,
        seconds: 65.8013,
        still: 65.8,
        from: "open",
        to: "over"
      },
      {
        end: 196.8,
        seconds: 28.676,
        still: 28.66,
        from: "over",
        to: "near"
      },
      {
        end: 230.4,
        seconds: 21.4471,
        still: 21.44,
        from: "trial",
        to: "up"
      },
      {
        end: 264.1,
        seconds: 20.876,
        still: 20.88,
        from: "high",
        to: "rotate"
      },
      {
        end: 307.3,
        seconds: 23.5322,
        still: 23.52,
        from: "align",
        to: "clear"
      },
      {
        end: 344,
        seconds: 28.3532,
        still: 28.36,
        from: "drop",
        to: "release"
      },
      {
        end: 363.3,
        seconds: 17.852,
        still: 17.86,
        from: "release",
        to: "clear"
      },
      {
        end: 399,
        seconds: 18.4922,
        still: 18.5,
        from: "rotate",
        to: "high"
      },
      {
        end: 476.5,
        seconds: 50.1481,
        still: 50.14,
        from: "view",
        to: "over"
      },
      {
        end: 520.3,
        seconds: 31.1022,
        still: 31.1,
        from: "over",
        to: "near"
      },
      {
        end: 555.4,
        seconds: 22.89,
        still: 22.88,
        from: "trial",
        to: "up"
      },
      {
        end: 587.2,
        seconds: 19.4517,
        still: 19.46,
        from: "high",
        to: "rotate"
      },
      {
        end: 627.7,
        seconds: 20.2883,
        still: 20.3,
        from: "align",
        to: "clear"
      },
      {
        end: 662.2,
        seconds: 26.8592,
        still: 26.86,
        from: "drop",
        to: "release"
      },
      {
        end: 689.6,
        seconds: 25.6237,
        still: 25.62,
        from: "release",
        to: "clear"
      },
      {
        end: 725.4,
        seconds: 19.2876,
        still: 19.12,
        from: "rotate",
        to: "high"
      },
      {
        end: 771.2,
        seconds: 19.5157,
        still: 19.52,
        from: "view",
        to: "close_empty"
      }
    ]
  }
], ye = ["SKIM", "Full History"], Mt = (e) => e.toLocaleString("en-US"), Ve = (e) => {
  const t = Math.round(e);
  return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, "0")}`;
}, Ke = {
  "robot-yam-double-bottle": {
    label: "YAM · Pepsi",
    title: "Pepsi to the left bag",
    stage: "Stage 1 of 3",
    chapter: 0,
    description: "The right arm picks up the blue-label bottle and releases it at the opening of the left bag.",
    durations: ["3:39.9", "5:54"]
  },
  "robot-yam-coca-cola": {
    label: "YAM · Coca-Cola",
    title: "Coca-Cola to the right bag",
    stage: "Stage 2 of 3",
    chapter: 1,
    description: "The arm withdraws from the left bag, grasps the red-label bottle and releases it at the right bag.",
    durations: ["4:03.9", "5:10.5"]
  },
  "robot-yam-home": {
    label: "YAM · Return home",
    title: "Return to the home position",
    stage: "Stage 3 of 3",
    chapter: 2,
    description: "The empty gripper clears the right bag and the controller checks the arm’s final position.",
    durations: ["2:09.7", "2:15.7"]
  }
};
function Et(e) {
  const t = ne.map((a) => a.cuts[e + 1] - a.cuts[e]), s = Math.max(...t), o = (a) => (a / s * 100).toFixed(4) + "%";
  return `<section class="yam-log" aria-label="Batch timing for this stage" data-yam-duration="${s}">
    <h4>Time between action batches</h4>
    ${ne.map((a, n) => {
    const i = a.cuts[e], d = a.cuts[e + 1], y = a.gaps.map(({ end: b, seconds: r, still: S, from: g, to: v }, u) => {
      const f = Math.max(i, b - r), M = Math.min(d, b);
      if (M <= f) return "";
      const k = f > b - r || M < b, R = `${ye[n]} · gap ${u + 1} · ${g} → ${v} · ${r.toFixed(2)} s gap · ${S.toFixed(2)} s stationary${k ? " (partial view)" : ""}`;
      return `<i role="img" aria-label="${R}" title="${R}" style="left:${o(f - i)};width:${o(M - f)}"></i>`;
    }).join("");
    return `<div class="yam-lane">
        <span>${ye[n]}</span>
        <div class="yam-timeline">
          <div class="yam-track" style="width:${o(t[n])}"></div>
          ${y}<b data-yam-marker aria-hidden="true"></b>
        </div>
        <output aria-live="off">0:00</output>
      </div>`;
  }).join("")}
    <p class="replay-note">Colored bars show the time between action batches. The controller logged each gap’s duration. Its position in the video is approximate.</p>
  </section>`;
}
function At(e, t) {
  const s = Number(e.querySelector("[data-yam-duration]").dataset.yamDuration), o = [...e.querySelectorAll(".yam-lane")].map((a) => ({
    marker: a.querySelector("[data-yam-marker]"),
    time: a.querySelector("output")
  }));
  return () => o.forEach(({ marker: a, time: n }, i) => {
    const d = t[i].currentTime;
    a.style.left = `${100 * Math.min(1, d / s)}%`, n.value = Ve(d);
  });
}
const Rt = [
  ["Task duration (mm:ss)", "seconds"],
  ["Stationary time between batches", "idle"],
  ["Model requests", "requests"],
  ["Input tokens", "input"],
  ["Cached input tokens", "cached"],
  ["Output tokens", "output"],
  ["Total tokens", "total"],
  ["Uncached input + output", "uncachedPlusOutput"]
];
function Te(e) {
  const t = e === "run";
  return `<table class="desk-results">
    <caption>${t ? "Recorded trials · all three stages" : "Full-task medians · 10 trials per method"}</caption>
    <thead><tr><th scope="col">Metric</th>${ye.map((s, o) => `<th scope="col">${s}${t ? " · " + String(ne[o].trial).padStart(2, "0") : ""}</th>`).join("")}</tr></thead>
    <tbody>${Rt.map(([s, o]) => `<tr><th scope="row">${s}</th>${ne.map((a) => {
    const n = a[e][o];
    return `<td>${o === "seconds" ? Ve(n) : o === "idle" ? n.toFixed(2) + " s" : Mt(n)}</td>`;
  }).join("")}</tr>`).join("")}</tbody>
  </table>`;
}
const Tt = `
  <p class="replay-note">Both recordings play at original speed. Gaps in camera capture can leave a frame on screen for about six seconds.</p>
  ${Te("median")}
  <p class="replay-note">Task time runs from the first home-position reading to the last. Stationary time counts only the pauses within batch gaps. Total tokens include all input (including cached tokens) and output. All 20 trials passed the 40 mm endpoint check. The team did not verify where the bottles landed.</p>
  <details class="yam-details">
    <summary>View the two recorded trials</summary>
    ${Te("run")}
    <p class="replay-note">Both trials used GPT-6 Astra. SKIM grouped the actions into 9 batches and Full History used 18. The logs give token counts for each trial as a whole.</p>
  </details>`, We = {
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
}, re = {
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
  ...We,
  ...Ke
}, Ue = [
  { name: "SKIM", file: "nc", color: "#346b59" },
  { name: "Full History", file: "full", color: "#646158" }
], be = [
  { name: "Grasp", image: "grasp.jpg", times: [0, 0] },
  { name: "Handoff", image: "nc.jpg", times: [14, 17] },
  { name: "Place in tray", image: "place.jpg", times: [32, 35] }
], Ct = `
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
function Lt(e) {
  const t = re[e], s = `./assets/replays/${e}/`, o = Ue.slice(0, t.durations.length), a = e === "real-robot", n = e in We, i = "chapter" in t, d = i ? Tt : n ? Ct : "", y = `<div class="replay-scrub"><button class="button replay-play" type="button" data-play-both aria-label="播放" aria-pressed="false" disabled></button><label for="${e}-time"><output data-replay-clock>0:00.0</output></label><input id="${e}-time" type="range" min="0" max="0" step="0.05" value="0" aria-label="播放进度" disabled></div>`;
  return `
  <div class="robot-replay-panel">
    <header class="experiment-case-heading">
      <p class="eyebrow">Real-robot replay · ${i ? "YAM · Two-bottle sorting" : n ? "Desk organization" : "Task 7"} · ${t.stage}</p>
      <h3 id="${e}-title">${t.title}</h3>
      <p>${t.description}</p>
    </header>
    <div class="experiment-layout">
    <div class="real-replay experiment-media">
      <div class="real-replay-videos${i ? " yam-videos" : ""}">
        ${o.map((r, S) => `<figure data-run-panel="${S}" ${S ? `id="${e}-full"` : ""}>
          <figcaption><strong>${r.name}${i ? S === 0 ? " v7.5.1 · Trial 02" : " · Trial 06" : ""}</strong><span>${t.durations[S]}</span></figcaption>
          <video muted playsinline preload="metadata" poster="${s}${r.file === "nc" ? "cover" : "full-cover"}.webp" aria-label="${r.name} · ${t.label}${a ? " excerpt" : " continuous recording"}" src="${s}${(n || i) && r.file === "nc" ? "skim" : r.file}.mp4"></video>
        </figure>`).join("")}
      </div>
    </div>
    ${i ? Et(t.chapter) : n ? "" : `<div class="experiment-log">
      <div data-robot-log><p role="status">Loading request log…</p></div>
    </div>`}
    <div class="experiment-playback">
      ${i ? "" : y}
      <p class="replay-note" data-playback-error role="status" hidden>播放失败，请重试。</p>
      ${Be}
      ${d || `<p class="replay-note">${a ? "Log times are approximately aligned to the original recording. Dashed lines mark cuts. The totals include recorded requests before and between the excerpts." : "Log times are approximately aligned to the recording. Cumulative totals include requests before this chapter. Each comparison starts at the same subtask in its own run."}</p>
      <p class="replay-note" data-usage-note hidden></p>`}
      ${i ? y : ""}
      ${i ? "" : `<p class="real-replay-note">${a ? "Edited excerpts at original speed. Cuts skip intervening portions of each recording." : "Continuous chapter at original speed."}</p>`}
      ${a ? `<div class="replay-frames real-replay-cues" role="group" aria-label="Jump to an action">
        ${be.map((r, S) => `<button type="button" aria-pressed="${S === 0}"><img src="${s}${r.image}" width="320" height="180" loading="lazy" alt=""><span>${r.name}</span></button>`).join("")}
      </div>` : ""}
    </div>
    </div>
  </div>`;
}
function Pt(e, t = "real-robot") {
  e.innerHTML = Lt(t);
  const s = `./assets/replays/${t}/`, o = Ue.slice(0, re[t].durations.length), a = [...e.querySelectorAll("video")], n = e.querySelector("[data-play-both]"), i = e.querySelector(".replay-scrub input"), d = e.querySelector("[data-replay-clock]"), y = e.querySelector("[data-playback-error]"), b = [...e.querySelectorAll(".real-replay-cues button")], r = t in Ke ? At(e, a) : void 0;
  let S = 0, g = 0, v;
  function u() {
    v == null || v(a.map((x) => x.currentTime));
    const m = Math.max(...a.map((x) => Number.isFinite(x.duration) ? x.duration : 0)), p = Math.max(...a.map((x) => x.currentTime));
    r == null || r(), i.max = String(m), i.value = String(p), d.value = `${ee(p)} / ${ee(m)}`;
    const w = a.every((x) => x.readyState >= 1 && !x.error);
    n.disabled = i.disabled = !w, b.forEach((x) => {
      x.disabled = !w;
    });
  }
  function f(m) {
    g = m, b.forEach((p, w) => p.setAttribute("aria-pressed", String(w === m)));
  }
  function M(m) {
    const p = a[m];
    p.preload = "metadata", p.currentTime = t === "real-robot" ? be[g].times[m] : 0, u();
  }
  function k() {
    S++, a.forEach((m) => m.pause()), R();
  }
  b.forEach((m, p) => m.addEventListener("click", () => {
    k(), f(p), a.forEach((w, x) => M(x));
  }));
  function R() {
    const m = a.some((p) => !p.paused && !p.ended);
    n.setAttribute("aria-pressed", String(m)), n.setAttribute("aria-label", m ? "暂停" : a.every((p) => p.ended) ? "重新播放" : "播放");
  }
  async function c() {
    if (n.getAttribute("aria-pressed") === "true") {
      k();
      return;
    }
    a.every((p) => p.ended) && a.forEach((p, w) => M(w)), y.hidden = !0, n.setAttribute("aria-pressed", "true"), n.setAttribute("aria-label", "暂停");
    const m = ++S;
    try {
      await Promise.all(a.filter((p) => !p.ended).map((p) => p.play()));
    } catch {
      m === S && (k(), y.hidden = !1);
    }
    m === S && R();
  }
  n.addEventListener("click", () => {
    c();
  }), i.addEventListener("input", () => {
    const m = i.valueAsNumber;
    k(), a.forEach((p) => {
      p.currentTime = Math.min(m, p.duration);
    }), u();
  }), a.forEach((m, p) => {
    for (const w of ["play", "pause", "ended"]) m.addEventListener(w, R);
    for (const w of ["loadedmetadata", "seeking", "seeked", "ended", "error"]) m.addEventListener(w, u);
    m.addEventListener("timeupdate", () => {
      if (u(), t !== "real-robot" || p !== 0 || m.seeking) return;
      const w = be.reduce((x, q, A) => q.times[p] <= m.currentTime ? A : x, 0);
      w !== g && f(w);
    });
  }), He(e, a, k);
  const h = e.querySelector("[data-robot-log]");
  return h && fetch(`${s}request-log.json`).then(async (m) => {
    if (!m.ok) throw new Error("Could not load robot request log");
    const p = await m.json();
    h.innerHTML = De, v = ze(h.querySelector(".replay-log-chart"), o.map((q) => ({
      name: q.name,
      color: q.color,
      ...p.runs[q.file]
    })));
    const w = o.filter((q) => p.runs[q.file].missingUsageRequests), x = e.querySelector("[data-usage-note]");
    x.hidden = w.length === 0, x.textContent = w.map((q) => `${q.name} has ${p.runs[q.file].missingUsageRequests} earlier requests with unreported token usage.`).join(" ") + " Token totals sum reported usage. Latency includes every request.", u();
  }).catch(() => {
    h.innerHTML = '<p role="status">The request log could not load. Refresh the page to retry.</p>';
  }), document.addEventListener("visibilitychange", () => {
    document.hidden && k();
  }), u(), je(e, a, n, c), k;
}
const K = [
  ...Object.keys(fe).map((e) => ({
    id: e,
    kind: "Simulation",
    label: fe[e].label,
    coverSize: [256, 256]
  })),
  ...Object.keys(re).map((e) => ({
    id: e,
    kind: "Real robot",
    label: re[e].label,
    coverSize: e.startsWith("robot-yam-") ? [620, 440] : [640, 360]
  }))
];
function de(e) {
  var t;
  return ((t = K.map(({ id: s }, o) => ({ id: s, index: o })).sort((s, o) => o.id.length - s.id.length).find(({ id: s }) => e === s || e.startsWith(`${s}-`))) == null ? void 0 : t.index) ?? -1;
}
const It = `
  <section class="shell section" id="experiments" aria-labelledby="experiments-title">
    <header class="section-head">
      <p class="eyebrow">Experiments</p>
      <h2 id="experiments-title">Watch the runs</h2>
      <p class="section-intro">Compare SKIM and Full History side by side. Follow the request log where available.</p>
    </header>
    <div class="experiment-workspace">
      <aside class="experiment-playlist" aria-label="Recording playlist">
        <div class="experiment-playlist-tools">
          <output data-playlist-position aria-live="polite">1 / ${K.length}</output>
          <div class="experiment-scroll-controls" role="group" aria-label="Scroll recordings">
            <button type="button" data-playlist-scroll="-1" aria-label="Scroll to earlier recordings" aria-controls="experiment-tabs"><span aria-hidden="true">↑</span></button>
            <button type="button" data-playlist-scroll="1" aria-label="Scroll to later recordings" aria-controls="experiment-tabs"><span aria-hidden="true">↓</span></button>
          </div>
        </div>
        <div class="experiment-tabs" id="experiment-tabs" role="tablist" aria-label="Experiment recordings">
          ${K.map(({ id: e, kind: t, label: s, coverSize: [o, a] }, n) => `
            <button class="experiment-tab" id="${e}-tab" type="button" role="tab" aria-controls="${e}" aria-selected="${n === 0}" tabindex="${n === 0 ? 0 : -1}">
              <img src="./assets/replays/${e}/cover.webp" alt="" width="${o}" height="${a}" loading="lazy" decoding="async">
              <span class="experiment-tab-copy"><small>${t}</small><strong>${s}</strong></span>
              <span class="experiment-tab-icon" aria-hidden="true"></span>
            </button>`).join("")}
        </div>
      </aside>
      <div class="experiment-stage">
        ${K.map(({ id: e, label: t, kind: s }, o) => `<div class="experiment-panel${s === "Simulation" ? " recorded-replay" : ""}" id="${e}" role="tabpanel" aria-labelledby="${e}-tab"${o ? " hidden" : ""} tabindex="0">
          <p data-replay-loading role="status">Loading ${t} recording…</p>
        </div>`).join("")}
      </div>
    </div>
  </section>`;
function Ft(e, t) {
  const s = e.querySelector(".experiment-tabs"), o = K.map(({ id: c }) => e.querySelector(`#${c}-tab`)), a = K.map(({ id: c }) => e.querySelector(`#${c}`)), n = a.map(() => {
  }), i = a.map(() => !1), d = e.querySelector("[data-playlist-position]"), y = [...e.querySelectorAll("[data-playlist-scroll]")], b = matchMedia("(min-width: 820px)"), r = matchMedia("(prefers-reduced-motion: reduce)");
  let S = 0;
  function g() {
    const c = b.matches ? s.scrollTop : s.scrollLeft, h = b.matches ? s.scrollHeight - s.clientHeight : s.scrollWidth - s.clientWidth;
    y[0].disabled = c <= 1, y[1].disabled = c >= h - 1;
  }
  function v() {
    const c = s.getBoundingClientRect(), h = o[S].getBoundingClientRect(), m = b.matches ? h.top - c.top : h.left - c.left, p = b.matches ? h.bottom - c.bottom : h.right - c.right;
    if (m >= 2 && p <= -2) return;
    if (b.matches) {
      const x = parseFloat(getComputedStyle(s).rowGap) || 0, q = h.height + x, A = Math.max(1, Math.floor((s.clientHeight - 6 + x) / q)), F = m < 3 ? S : S - A + 1;
      s.scrollTo({ top: Math.max(0, F * q), behavior: "instant" });
      return;
    }
    const w = m < 3 ? m - 3 : p + 3;
    s.scrollBy({
      left: w,
      behavior: "instant"
    });
  }
  function u() {
    const c = parseFloat(getComputedStyle(s).rowGap) || 0;
    s.style.setProperty("--playlist-height", `${o[0].getBoundingClientRect().height * 4 + c * 3 + 6}px`), s.setAttribute("aria-orientation", b.matches ? "vertical" : "horizontal"), g(), v();
  }
  b.addEventListener("change", u), new ResizeObserver(u).observe(o[0]), s.addEventListener("scroll", g, { passive: !0 }), y.forEach((c) => c.addEventListener("click", () => {
    const h = Number(c.dataset.playlistScroll), m = parseFloat(getComputedStyle(s).rowGap) || 0, p = o[0].getBoundingClientRect().height + m, w = Math.max(1, Math.floor((s.clientHeight - 6 + m) / p));
    s.scrollBy({
      top: b.matches ? h * p * w : 0,
      left: b.matches ? 0 : h * s.clientWidth,
      behavior: r.matches ? "instant" : "smooth"
    });
  }));
  function f(c) {
    if (i[c]) return;
    i[c] = !0;
    const h = K[c], m = a[c];
    if (h.kind === "Real robot") {
      n[c] = Pt(m, h.id);
      return;
    }
    qt(m, h.id).then(({ stop: p }) => {
      n[c] = p, S !== c && p(), de(location.hash.slice(1)) === c && t();
    }).catch(() => {
      i[c] = !1, m.innerHTML = `<p role="status">The ${h.label} recording could not load.</p><button class="button" type="button">Retry loading</button>`, m.querySelector("button").addEventListener("click", () => f(c));
    });
  }
  function M(c) {
    var h;
    c !== S && ((h = n[S]) == null || h.call(n)), S = c, a.forEach((m, p) => {
      m.hidden = p !== c;
    }), o.forEach((m, p) => {
      m.setAttribute("aria-selected", String(p === c)), m.tabIndex = p === c ? 0 : -1;
    }), d.value = `${c + 1} / ${K.length}`, f(c), requestAnimationFrame(v);
  }
  o.forEach((c, h) => {
    function m(p) {
      M(p), history.replaceState(null, "", `#${K[p].id}`);
    }
    c.addEventListener("click", () => m(h)), c.addEventListener("keydown", (p) => {
      const w = p.key, x = b.matches ? "ArrowDown" : "ArrowRight", q = b.matches ? "ArrowUp" : "ArrowLeft";
      if (![x, q, "Home", "End"].includes(w)) return;
      p.preventDefault();
      const A = w === "Home" ? 0 : w === "End" ? o.length - 1 : (h + (w === x ? 1 : -1) + o.length) % o.length;
      m(A), o[A].focus({ preventScroll: !0 });
    });
  });
  function k(c) {
    const h = de(c);
    h >= 0 && M(h);
  }
  const R = de(location.hash.slice(1));
  return M(Math.max(0, R)), u(), k;
}
const Ye = [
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
], ve = Ye.flatMap((e) => e.results), Ot = new Intl.NumberFormat("en-US", {
  signDisplay: "always",
  minimumFractionDigits: 1,
  maximumFractionDigits: 1
});
function pe(e) {
  const t = ve.reduce((s, o) => {
    const [a, n] = o[e], i = Number(n) - Number(a);
    return s + (e === 1 ? i : i / Number(a) * 100);
  }, 0) / ve.length;
  return `${Ot.format(t).replace("-", "−")}${e === 1 ? " pp" : "%"}`;
}
const jt = {
  title: "Simulation",
  numbers: [
    [pe(2), "Input tokens"],
    [pe(3), "Latency"],
    [pe(1), "Success rate"]
  ],
  note: `Equal-weight averages of per-setting changes for SKIM-Zero vs. Full History across all ${ve.length} settings in Table 1.`
}, ue = ["Success rate (%)", "Input tokens (k)", "Wall-clock latency (s)"];
function Bt([e, t, s], o) {
  const a = o === 0 ? Number(t) - Number(e) : Number(e) - Number(t);
  return `<td>${a <= 0 ? `<strong>${e}</strong>` : e}</td>
    <td class="simulation-skim">${a >= 0 ? `<strong>${t}</strong>` : t}${s ? `<small class="simulation-change${a < 0 ? " is-decrease" : ""}">${s}</small>` : ""}</td>`;
}
const Ht = `
  <section id="table-1" class="simulation-results" aria-labelledby="table-1-title">
    <h3 id="table-1-title">Table 1. Simulation results</h3>
    <p id="table-1-note">Success rates use all valid episodes. Input tokens and wall-clock latency are averaged over matched successful episodes. Success differences are in percentage points (pp).</p>
    <a class="simulation-replay-link" href="#libero">Watch replays with synchronized logs ↑</a>
    <p class="simulation-scroll-hint">Scroll horizontally to see all metrics.</p>
    <div class="simulation-table-scroll" role="region" aria-labelledby="table-1-title" tabindex="0">
      <table class="simulation-table" aria-labelledby="table-1-title" aria-describedby="table-1-note">
        <colgroup></colgroup>
        ${ue.map(() => '<colgroup span="2"></colgroup>').join("")}
        <thead>
          <tr><th scope="col" rowspan="2">Paradigm</th>${ue.map((e) => `<th scope="colgroup" colspan="2">${e}</th>`).join("")}</tr>
          <tr>${ue.map(() => '<th scope="col">Full History</th><th scope="col" class="simulation-skim">SKIM-Zero</th>').join("")}</tr>
        </thead>
        ${Ye.map(({ benchmark: e, name: t, results: s }) => `<tbody>
          <tr class="simulation-suite"><th scope="rowgroup" colspan="7"><span class="simulation-suite-label"><strong>${e}</strong> · ${t}</span></th></tr>
          ${s.map(([o, ...a]) => `<tr><th scope="row">${o}</th>${a.map(Bt).join("")}</tr>`).join("")}
        </tbody>`).join("")}
      </table>
    </div>
  </section>`, $e = (e, t = 0, s = 1) => Math.max(t, Math.min(s, e)), Nt = (e) => {
  const t = $e(e);
  return t * t * (3 - 2 * t);
};
function Dt(e) {
  var v;
  const t = matchMedia("(prefers-reduced-motion: reduce)"), s = e.querySelector("#motion-toggle"), o = /* @__PURE__ */ new Map();
  let a = !1, n = 0, i = 0, d = 0;
  function y(u) {
    n = 0;
    const f = i ? Math.min(0.08, (u - i) / 1e3) : 0;
    if (i && u - i < 32 && !b()) {
      n = requestAnimationFrame(y);
      return;
    }
    i = u, b() || (d += f), o.forEach((M) => {
      M.visible && M.draw(d, b() ? 0 : f);
    }), !b() && [...o.values()].some((M) => M.visible) && (n = requestAnimationFrame(y));
  }
  function b() {
    return a || t.matches || document.hidden || !g;
  }
  function r() {
    n || (i = 0, n = requestAnimationFrame(y));
  }
  function S() {
    e.dataset.motion = b() ? "paused" : "running", s.textContent = a ? "Resume motion" : t.matches || !g ? "Motion reduced" : "Pause motion", s.setAttribute("aria-pressed", String(a || t.matches || !g)), s.disabled = t.matches || !g, r();
  }
  const g = typeof IntersectionObserver > "u" ? null : new IntersectionObserver((u) => {
    u.forEach((f) => {
      const M = o.get(f.target);
      M && (M.visible = f.isIntersecting);
    }), r();
  }, { rootMargin: "60px 0px" });
  return s.addEventListener("click", () => {
    a = !a, S();
  }), (v = t.addEventListener) == null || v.call(t, "change", S), document.addEventListener("visibilitychange", S), S(), {
    get reduced() {
      return t.matches || !g;
    },
    get paused() {
      return b();
    },
    refresh: r,
    watch(u, f) {
      o.set(u, { draw: f, visible: !g }), g == null || g.observe(u), f(d, 0);
    }
  };
}
function zt(e, t) {
  const s = (o) => {
    const a = Math.sin(o * 127.1 + 311.7) * 43758.5453;
    return a - Math.floor(a);
  };
  ["context", "results"].forEach((o) => {
    const a = e.querySelector(`#${o} .section-head`), n = document.createElement("canvas");
    n.width = 360, n.height = 240, n.className = "particle-glyph", n.setAttribute("aria-hidden", "true"), a.append(n), a.classList.add("has-glyph");
    const i = document.createElement("canvas");
    i.width = 60, i.height = 40;
    const d = i.getContext("2d");
    d.strokeStyle = "#fff", d.fillStyle = "#fff", d.lineWidth = 2, [10, 23, 36, 49].forEach((v, u) => d.fillRect(v, 32 - (u + 1) * 6, 6, (u + 1) * 6)), d.fillRect(7, 34, 50, 1);
    const y = d.getImageData(0, 0, 60, 40).data, b = [];
    for (let v = 0; v < 40; v++) for (let u = 0; u < 60; u++) {
      if (y[(v * 60 + u) * 4 + 3] < 100) continue;
      const f = v * 60 + u, M = Math.sqrt(-2 * Math.log(Math.max(1e-4, s(f + 1)))) * 90, k = s(f + 2) * Math.PI * 2;
      b.push({ x: u * 6, y: v * 6, x0: 180 + Math.cos(k) * M, y0: 120 + Math.sin(k) * M, delay: s(f + 3) * 0.24 });
    }
    const r = n.getContext("2d"), S = getComputedStyle(a).getPropertyValue("--ink").trim() || "#eef0ff";
    let g = 0;
    t.watch(a, (v, u) => {
      const f = n.getBoundingClientRect().top, M = t.reduced ? 1 : $e((innerHeight * 0.95 - f) / Math.max(1, innerHeight * 0.6));
      g += (M - g) * (u ? 1 - Math.exp(-u / 0.14) : 1), r.clearRect(0, 0, 360, 240), r.fillStyle = S;
      for (let k = 0; k < 180; k++) {
        const R = s(k + Math.floor(v * 2) * 53);
        R < 0.65 || (r.globalAlpha = (0.08 + R * 0.1) * (1 - g * 0.6), r.fillRect(Math.floor(s(k) * 60) * 6, Math.floor(s(k + 9) * 40) * 6, 3, 3));
      }
      b.forEach((k, R) => {
        const c = Nt((g - k.delay) / (1 - k.delay)), h = k.x0 + (k.x - k.x0) * c, m = k.y0 + (k.y - k.y0) * c;
        r.fillStyle = R % 11 === 0 ? "#0f9d87" : S, r.globalAlpha = 0.35 + c * 0.6, r.fillRect(h, m, 1.5 + c * 2, 1.5 + c * 2), c > 0 && c < 0.95 && (r.strokeStyle = "#0f9d87", r.globalAlpha = 0.1 * Math.sin(c * Math.PI), r.beginPath(), r.moveTo(k.x0, k.y0), r.lineTo(h, m), r.stroke());
      }), r.globalAlpha = 1, n.dataset.progress = g.toFixed(2);
    });
  });
}
function Vt(e, t) {
  if (typeof IntersectionObserver > "u") return;
  const s = new IntersectionObserver((o) => o.forEach((a) => {
    a.isIntersecting && (a.target.classList.add("is-revealed"), s.unobserve(a.target), a.target.matches(".results") && a.target.querySelectorAll("dd").forEach((n) => {
      const i = n.textContent, d = i.match(/^([−+]?)(\d+(?:\.\d+)?)(.*)$/);
      if (!d || i.includes("→") || t.reduced || t.paused) return;
      const y = performance.now(), b = d[2].includes(".") ? 1 : 0;
      function r(S) {
        const g = t.paused ? 1 : $e((S - y) / 1100);
        n.textContent = d[1] + (Number(d[2]) * (1 - Math.pow(1 - g, 3))).toFixed(b) + d[3], g < 1 ? requestAnimationFrame(r) : n.textContent = i;
      }
      requestAnimationFrame(r);
    }));
  }), { threshold: 0.16 });
  e.querySelectorAll(".section-head h2, .results").forEach((o) => {
    if (o.matches("h2")) {
      const a = o.textContent.match(/[^.]+\.?/g) ?? [];
      o.textContent = "", a.forEach((n, i) => {
        const d = document.createElement("span");
        d.className = "reveal-line";
        const y = document.createElement("span");
        y.textContent = n.trim() + " ", y.style.setProperty("--line-index", String(i)), d.append(y), o.append(d);
      });
    }
    o.classList.add("scroll-reveal"), s.observe(o);
  });
}
function Kt(e) {
  const t = Dt(e);
  rt(e, t), zt(e, t), mt(e, t), Vt(e, t);
}
const Ce = (e) => e.replace(/[&<>]/g, (t) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" })[t]);
function Wt(e) {
  e.classList.add("openers-c");
  const t = [];
  e.querySelectorAll(".section-head").forEach((n) => {
    const i = n.closest("section"), d = n.querySelector(".eyebrow"), y = n.querySelector("h2");
    if (!i || !y) return;
    const b = y.textContent.replace(/\s+/g, " ").trim(), [r, S = ""] = d ? d.textContent.split("·").map((v) => v.trim()) : [b], g = document.createElement("div");
    g.className = "opener-side", g.innerHTML = `<b>${Ce(r)}</b>${S ? `<small>${Ce(S)}</small>` : ""}<i class="opener-track" aria-hidden="true"><i></i></i>`, d ? d.replaceWith(g) : (n.prepend(g), y.classList.add("opener-hidden")), n.parentElement === i && i.classList.add("opener-grid"), t.push({ section: i, line: g.querySelector(".opener-track > i") });
  });
  let s = 0;
  const o = () => {
    s = 0;
    for (const { section: n, line: i } of t) {
      const d = n.getBoundingClientRect(), y = Math.min(1, Math.max(0, (innerHeight * 0.35 - d.top) / Math.max(1, d.height - innerHeight * 0.5)));
      i.style.transform = `scaleY(${y.toFixed(4)})`;
    }
  }, a = () => {
    s || (s = requestAnimationFrame(o));
  };
  addEventListener("scroll", a, { passive: !0 }), addEventListener("resize", a), o();
}
function Ut(e) {
  if (typeof IntersectionObserver > "u" || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const t = [
    [".request-demo", "rise"],
    [".paper-teaser", "wipe"],
    ["#method .grid > .panel", "rise"],
    [".experiment-workspace", "rise"],
    [".simulation-results", "rise"],
    [".paper-results", "rise"],
    [".citation", "rise"],
    [".footer", "rise"]
  ], s = new IntersectionObserver((o) => o.forEach((a) => {
    a.isIntersecting && (a.target.classList.add("is-in"), s.unobserve(a.target));
  }), { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });
  for (const [o, a] of t)
    e.querySelectorAll(o).forEach((n, i) => {
      var d;
      n.getBoundingClientRect().top < innerHeight || (n.classList.add("enter", `enter-${a}`), (d = n.parentElement) != null && d.classList.contains("grid") && n.style.setProperty("--enter-delay", `${i * 90}ms`), s.observe(n));
    });
}
const j = document.querySelector("#app");
if (!j) throw new Error("Missing #app root element.");
const Yt = [
  jt,
  { title: "Real world", numbers: [["−71.9%", "Input tokens"], ["−52.5%", "Latency"], ["69.7% → 85.0%", "Success rate"]] }
], Gt = {
  tokens: { label: "Input tokens", values: [20.1, 4.3], unit: "M", reduction: "78.6%" },
  latency: { label: "Latency", values: [81.7, 20.2], unit: " min", reduction: "75.3%" }
};
j.innerHTML = `
  <header class="content-nav"><div class="shell header">
    <a class="wordmark" href="#top">SKIM<span>.</span></a>
    <nav aria-label="Project sections">
      <a href="#glance">Abstraction</a><a href="#method">Method</a><a href="#experiments">Experiments</a><a href="#results">Results</a>
    </nav>
    <button class="motion-toggle" id="motion-toggle" type="button" aria-pressed="false">Pause motion</button>
  </div></header>
  <section class="shell section" id="glance" aria-labelledby="glance-title">
    <header class="section-head"><p class="eyebrow">Abstraction · Request by request</p><h2 id="glance-title">What belongs in the next request?</h2><p class="section-intro">One growing history, three ways to build the next request.</p></header>
    ${nt}
  </section>
  <section class="shell section" id="method">
    ${pt}
    <figure class="paper-teaser">
      <a href="./assets/figure1-overview.png" target="_blank" rel="noopener noreferrer" aria-label="Open the full-size paper teaser">
        <img src="./assets/figure1-overview.png" width="1320" height="707" loading="lazy" decoding="async" alt="SKIM overview. As a tabletop task progresses, selective key information management retains relevant images, text, actions and memories. A stable prefix, selected history and current observation form the next agent context. The example uses 20.1M versus 4.3M input tokens and 81.7 versus 20.2 minutes.">
      </a>
      <figcaption>Figure 1. Selective Key Information Management across a long-horizon tabletop task.</figcaption>
    </figure>
    <div class="method-policy" aria-label="Retention policies">
      <p><strong>SKIM-Zero</strong><span>Uses a preset coverage threshold.</span></p>
      <p><strong>SKIM-Adapt</strong><span>Adjusts the coverage threshold by task stage.</span></p>
    </div>
  </section>
  ${It}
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
    <div class="grid two">${Yt.map((e) => `
      <article class="panel results"><h3>${e.title}</h3>
        <dl>${e.numbers.map(([t, s]) => `<div><dt>${s}</dt><dd>${t}</dd></div>`).join("")}</dl>
        ${e.note ? `<p>${e.note}</p>` : ""}
      </article>`).join("")}
    </div>
    ${Ht}
    <details class="paper-results"><summary>Adaptive retention · Paper Table II</summary>
      <p>On in-distribution LIBERO-10 tasks, SKIM-Adapt matches the high-coverage preset’s 100% success (331.57k → 277.54k input tokens; 234.13 → 174.34 s). Out of distribution, the corresponding comparison is 66.67% → 62.96% success, 287.96k → 255.54k input tokens, and 250.25 → 241.91 s.</p>
    </details>
  </section>
  <div class="shell citation" id="citation"><h3>BibTeX</h3><p>Camera-ready citation pending.</p></div>
  <footer class="shell footer"><a class="wordmark" href="#top">SKIM<span>.</span></a><a href="#top">Back to top ↑</a></footer>
`;
Kt(j);
Wt(j);
Ut(j);
const _t = j.querySelector("#comparison");
function Ge(e) {
  const { label: t, values: s, unit: o, reduction: a } = Gt[e];
  _t.innerHTML = `
    <p class="chart-summary"><strong>${a} lower</strong> <span>${t.toLowerCase()} with SKIM</span></p>
    ${s.map((n, i) => `
      <div class="bar-row">
        <span>${i === 0 ? "Full History" : "SKIM"}</span><strong>${n.toFixed(1)}${o}</strong>
        <div class="track" aria-hidden="true"><div class="bar ${i === 1 ? "skim-bar" : ""}" style="width:${n / Math.max(...s) * 100}%"></div></div>
      </div>`).join("")}`;
}
const Le = j.querySelectorAll("[data-metric]");
Le.forEach((e) => e.addEventListener("click", () => {
  Le.forEach((t) => t.setAttribute("aria-pressed", String(t === e))), Ge(e.dataset.metric === "latency" ? "latency" : "tokens");
}));
const Xt = Ft(j, ke);
Ge("tokens");
function ke() {
  var o, a;
  const e = location.hash.slice(1);
  Xt(e);
  const t = document.getElementById(e);
  if (!t || !(j != null && j.contains(t))) return;
  const s = t.closest(".replay-information-dialog");
  s && !s.open && ((a = (o = s.parentElement) == null ? void 0 : o.querySelector("[data-information-open]")) == null || a.click());
  for (let n = t.parentElement; n && n !== j; n = n.parentElement)
    n instanceof HTMLDetailsElement && (n.open = !0);
  requestAnimationFrame(() => t.scrollIntoView({ behavior: "instant" }));
}
ke();
window.addEventListener("hashchange", ke);
