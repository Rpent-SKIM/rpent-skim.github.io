const Xe = ["Vision", "Plan", "Action", "Experience"], _e = [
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
], ae = [
  { end: 6, label: "Navigate to the dock" },
  { end: 8, label: "Recover from misalignment" },
  { end: 11, label: "Verify the equipment state" },
  { end: 14, label: "Confirm the latch" },
  { end: 16, label: "Decide what to do next" }
];
function Ze([e, , t, a = 0, r = 0]) {
  return e === "Vision" || e === "Action" ? (t + a) / 2 : e === "Plan" ? (t + a + t * r) / 3 : t;
}
const de = _e.map((e, t) => ({ id: t, modality: e[0], title: e[1], value: Ze(e) })), Je = 0.6;
function Oe(e, t = Je) {
  const a = /* @__PURE__ */ new Set();
  for (const r of Xe) {
    const o = e.filter((l) => l.modality === r).sort((l, f) => f.value - l.value || f.id - l.id), s = o.reduce((l, f) => l + f.value, 0);
    let c = 0;
    for (const l of o)
      if (a.add(l.id), c += l.value, t < 1 && s > 0 && c >= s * t) break;
  }
  return a;
}
const je = 4, Qe = 0.85, Ae = 0.9, et = 1.6, le = 3.4, tt = 2.6, Be = [
  { name: "Full", pick: (e) => new Set(e.map((t) => t.id)) },
  { name: "Sliding window", pick: (e) => new Set(e.slice(-je).map((t) => t.id)) },
  { name: "SKIM", pick: (e) => Oe(e) }
], at = de.length, st = `<div class="panel request-demo" data-playing="false">
  <div class="glance-steps" aria-hidden="true">${ae.map((e, t) => `<i data-step="${t}"></i>`).join("")}<button class="glance-replay" type="button" data-request-replay aria-label="Replay">↻</button></div>
  <div class="glance-rows">${Be.map((e, t) => `
    <div class="glance-row" data-row="${t}">
      <span class="glance-name">${e.name}</span>
      <ol class="glance-track" aria-label="${e.name}: records in original order">${de.map((a) => `<li data-id="${a.id}" data-state="none"${a.value >= Qe ? ' data-key="true"' : ""} title="${a.id + 1} · ${a.modality} · ${a.title}"></li>`).join("")}</ol>
      <span class="glance-size"><i style="--k:0"></i><b data-count>0</b></span>
    </div>`).join("")}
  </div>
  <div class="glance-legend" aria-hidden="true"><span><i class="kept"></i>sent</span><span><i class="dropped"></i>left out</span><span><i class="key"></i>high score</span></div>
  <p class="glance-status" data-request-status role="status" aria-live="polite" aria-atomic="true"></p>
</div>`;
function ot(e, t) {
  const a = e.querySelector(".request-demo"), r = [...a.querySelectorAll(".glance-row")], o = r.map((u) => [...u.querySelectorAll("li")]), s = [...a.querySelectorAll("[data-step]")], c = a.querySelector("[data-request-status]");
  let l = 0, f = 0, g = "";
  function d() {
    var q;
    const u = ae[l].end, h = ((q = ae[l - 1]) == null ? void 0 : q.end) ?? 0, p = f >= Ae ? u : h + Math.min(u - h, Math.floor(f / Ae * (u - h + 1))), m = f >= et, b = `${l}-${p}-${m}`;
    if (b === g) return;
    g = b;
    const S = de.slice(0, u);
    s.forEach((A, n) => A.dataset.on = String(n <= l)), Be.forEach((A, n) => {
      const v = A.pick(m ? S : de.slice(0, h));
      o[n].forEach((k, R) => {
        const L = R >= p ? "none" : !m && R >= h ? "new" : v.has(R) ? "kept" : "dropped";
        k.dataset.state !== L && (k.style.setProperty("--d", `${m && R < u ? R * 28 : 0}ms`), k.dataset.state = L);
      });
      const x = v.size;
      r[n].querySelector(".glance-size i").style.setProperty("--k", String(x / at)), r[n].querySelector("[data-count]").textContent = String(x);
    }), m && (c.textContent = `Request ${l + 1} of ${ae.length}: Full sends ${S.length} records, sliding window ${Math.min(je, S.length)}, SKIM ${Oe(S).size}.`);
  }
  const y = () => {
    l = ae.length - 1, f = le, d();
  };
  a.querySelector("[data-request-replay]").addEventListener("click", () => {
    l = 0, f = 0, g = "", d(), t.refresh();
  }), t.reduced ? y() : d(), t.watch(a, (u, h) => {
    if (t.reduced) {
      (f < le || l < ae.length - 1) && y();
      return;
    }
    if (!h) return;
    f += h;
    const p = l === ae.length - 1;
    f >= (p ? le + tt : le) && (l = p ? 0 : l + 1, f = 0), a.dataset.playing = "true", d();
  });
}
const Q = [
  ["History", "One task creates a mixed history.", "Views, plans, actions, results and experience accumulate over time. These five numbered views come from the supplied Dual-Franka recording."],
  ["Score", "Score records within each modality.", "This image example gives frame 03 a relevance score of 0.90 and a novelty score of 0.70. Their equal-weight mean is 0.80."],
  ["Select", "Stop when cumulative coverage reaches ρ.", "This example isolates image selection. SKIM applies the same coverage rule separately to each modality. Adjust ρ to see which frames enter the request."],
  ["Render", "Rebuild the next request in time order.", "Keep the stable prefix first, restore selected records to their original order, then append the full current observation."],
  ["Repeat", "Feed the action result back into history.", "The agent acts on the compact request. The illustrative policy trace raises retention during recovery, then returns to routine levels."]
], Se = [{ id: 1, value: 0.43 }, { id: 2, value: 0.88 }, { id: 3, value: 0.8 }, { id: 4, value: 0.17 }, { id: 5, value: 0.78 }], ie = [...Se].sort((e, t) => t.value - e.value), Y = Se.reduce((e, t) => e + t.value, 0), ee = (e) => "./assets/method-robot/" + e, D = (e) => String(e).padStart(2, "0"), rt = Se.map((e, t) => '<figure class="method-history-frame" style="--order:' + t + '"><img src="' + ee("rank-" + (e.id - 1) + ".jpg") + '" width="258" height="142" loading="lazy" decoding="async" alt="Frame ' + D(e.id) + ' from the robot recording"><figcaption><b>Frame ' + D(e.id) + "</b></figcaption></figure>").join(""), nt = ie.map((e, t) => '<figure class="method-rank-card" data-image-id="' + e.id + '"><small>' + D(t + 1) + " · frame " + D(e.id) + '</small><img src="' + ee("rank-" + (e.id - 1) + ".jpg") + '" width="258" height="142" loading="lazy" decoding="async" alt="Frame ' + D(e.id) + ' in score order"><figcaption><b>' + e.value.toFixed(2) + "</b><small data-selection-mark></small></figcaption></figure>").join(""), we = [34, 36, 32, 36, 89, 90, 84, 65, 39, 35, 34, 33], it = we.map((e, t) => 32 + t * 47 + "," + (148 - e * 1.12)).join(" "), lt = we.map((e, t) => '<circle cx="' + (32 + t * 47) + '" cy="' + (148 - e * 1.12) + '" r="3" class="method-policy-point"></circle>').join(""), ct = we.map((e, t) => {
  const a = Math.max(1, ie.findIndex((o, s) => ie.slice(0, s + 1).reduce((c, l) => c + l.value, 0) / Y >= e / 100) + 1), r = 55 + t * 42;
  return [0, 1, 2, 3, 4].filter((o) => o < a).map((o) => '<rect x="' + r + '" y="' + (195 - o * 6) + '" width="18" height="4" rx="2" class="method-policy-stack"' + (e >= 80 ? ' data-high-retention="true"' : "") + "></rect>").join("");
}).join(""), dt = (e) => '<li class="method-request-record" data-history-id="' + e.id + '" style="--order:' + e.id + '"><span class="method-request-frame-id">' + D(e.id) + '</span><img src="' + ee("rank-" + (e.id - 1) + ".jpg") + '" width="92" height="51" alt="" aria-hidden="true"><small>IMAGE</small><strong>' + (e.id === 2 ? "Grip begins" : e.id === 3 ? "Package placed" : e.id === 5 ? "Table check" : "Image history") + "</strong></li>", pt = [
  '<div class="method-scroll" data-method-scroll><div class="method-sticky">',
  '<div class="method-story"><header class="method-heading"><p class="eyebrow">Method · A real-robot visual example</p><h2>From mixed history to the next request.</h2></header>',
  '<nav class="method-step-nav" aria-label="Method process steps"><ol>',
  Q.map((e, t) => '<li><button type="button" data-method-step="' + t + '" aria-current="' + (t === 0 ? "step" : "false") + '"><span>' + D(t + 1) + "</span>" + e[0] + "</button></li>").join(""),
  '</ol></nav><div class="method-step-copy" aria-live="polite" aria-atomic="true"><h3 data-method-title>' + Q[0][1] + "</h3><p data-method-detail>" + Q[0][2] + "</p></div></div>",
  '<section class="method-process" data-method-process data-stage="0" aria-label="Illustrative SKIM method process">',
  '<header class="method-process-head"><span>DUAL-FRANKA · ARRANGE OBJECTS</span><span data-method-counter>01 / 05</span></header>',
  '<section class="method-visual" data-method-visual="0" aria-label="Mixed history"><header><strong>Image history</strong><small>Five frames · original time order</small></header><div class="method-history-frames">' + rt + "</div>",
  '<div class="method-history-records"><article><small>TEXT PLAN</small><strong>Place the remaining items in the bin</strong></article><article><small>ACTION + RESULT</small><strong>grasp(item) → grip slipped</strong></article><article><small>EXPERIENCE</small><strong>Thin packages need a centered grip</strong></article></div></section>',
  '<section class="method-visual" data-method-visual="1" aria-label="Image relevance and novelty scores" hidden><div class="method-score-layout">',
  '<figure><div class="method-score-pair"><img src="' + ee("rank-1.jpg") + '" alt="Frame 02 before placement"><span aria-hidden="true">→</span><img src="' + ee("focus.jpg") + '" alt="Frame 03 after placement"></div><figcaption><span>02</span><span>03 · selected example</span></figcaption></figure>',
  '<div class="method-score-signals"><div class="method-score-signal" style="--score-color:#a34832"><header><strong>Task relevance</strong><b>0.90</b></header><div><i style="--score:90%"></i></div><p>Does this view help with the current goal?</p></div>',
  '<div class="method-score-signal" style="--score-color:#346b59"><header><strong>Novelty</strong><b>0.70</b></header><div><i style="--score:70%"></i></div><p>What changed since earlier views?</p></div>',
  '<div class="method-score-equation"><span>(0.90 + 0.70) / 2</span><strong>= 0.80</strong></div><small>Equal-weight image-score example</small></div></div></section>',
  '<section class="method-visual" data-method-visual="2" aria-label="Interactive cumulative image coverage" hidden>',
  '<header><strong>Image modality · ranked by score</strong><small>Bars · share of score total &nbsp; Line · cumulative coverage</small></header><div class="method-ranked-images">' + nt + "</div>",
  '<svg class="method-coverage-chart" viewBox="0 0 600 210" role="img" aria-labelledby="method-coverage-title method-coverage-description">',
  '<title id="method-coverage-title">Cumulative coverage of ranked image scores</title><desc id="method-coverage-description" data-coverage-description></desc>',
  '<line x1="24" y1="176" x2="584" y2="176" class="method-chart-axis"></line><text x="27" y="13" class="method-chart-axis-label">Cumulative coverage</text>',
  '<line data-threshold-line x1="24" y1="56" x2="584" y2="56" class="method-chart-threshold"></line><text data-threshold-label x="580" y="49" text-anchor="end" class="method-chart-threshold-label"></text>',
  '<g data-score-bars></g><polyline data-coverage-line points="" class="method-chart-coverage"></polyline><g data-coverage-points></g></svg>',
  '<div class="method-selection-summary" aria-live="polite"><strong data-selection-result></strong><span data-selection-minimum></span><b data-selection-math></b></div>',
  '<div class="method-threshold-control"><label for="method-coverage">Coverage threshold ρ</label><input id="method-coverage" data-method-coverage type="range" min="10" max="100" step="1" value="75" aria-describedby="method-coverage-note"><output data-threshold-output for="method-coverage">75%</output></div>',
  '<p class="method-coverage-note" id="method-coverage-note">Frame scores illustrate the selection rule. They are not recorded model outputs.</p></section>',
  '<section class="method-visual" data-method-visual="3" aria-label="Next request composition" hidden>',
  '<div class="method-request-prefix"><small>STABLE PREFIX</small><strong>System instructions <span>+</span> tool schema <span>+</span> task goal</strong><em>Reusable KV cache</em></div>',
  '<section class="method-request-history"><header><strong>Selected history · original time order</strong><small data-request-frame-order></small></header><ol data-selected-history></ol></section>',
  '<p class="method-request-context-label">Other illustrative history records</p><div class="method-request-context"><article><small>TEXT PLAN</small><strong>Place remaining items in the bin</strong></article><article><small>ACTION + RESULT</small><strong>grasp(item) → grip slipped</strong></article><article><small>EXPERIENCE</small><strong>Grip the thin package at its center</strong></article></div>',
  '<figure class="method-current-observation"><figcaption><span>Current observation</span><small>Appended last · not filtered with history</small></figcaption><img src="' + ee("now.jpg") + '" width="854" height="478" loading="lazy" decoding="async" alt="Current view of the items and robot arms"></figure></section>',
  '<section class="method-visual" data-method-visual="4" aria-label="Adaptive retention and robot feedback"><div class="method-repeat-layout">',
  '<figure class="method-policy-chart"><header><strong>Retention policy</strong><small>Illustrative task stages</small></header><svg viewBox="0 0 560 200" role="img" aria-label="Illustrative adaptive threshold rises during recovery">',
  '<line x1="32" y1="148" x2="548" y2="148" class="method-chart-axis"></line><line x1="32" y1="28" x2="32" y2="148" class="method-chart-axis"></line>',
  '<line x1="32" y1="82" x2="548" y2="82" class="method-policy-fixed"></line><text x="34" y="75" class="method-chart-threshold-label">SKIM-Zero · preset ρ</text>',
  '<polyline points="' + it + '" class="method-policy-adaptive"></polyline>' + lt + '<text x="207" y="27" class="method-policy-event">Slip → recovery</text><text x="520" y="170" text-anchor="end" class="method-chart-axis-label">Task progress</text>' + ct + "</svg><figcaption>Keep more history during recovery. Reduce retention after the task returns to routine.</figcaption></figure>",
  '<figure class="method-repeat-video"><video controls playsinline preload="none" poster="' + ee("late.jpg") + '"><source src="' + ee("end.webm") + '" type="video/webm">Video playback is unavailable.</video><figcaption><span>Robot feedback</span><strong>9 / 12 → 10 / 12 objects placed</strong></figcaption></figure></div>',
  '<div class="method-loop-result"><span aria-hidden="true">↩</span><strong>Action + result + new observation → next history</strong></div></section>',
  '<p class="method-process-note">Robot images and the video clip come from the supplied recording. Frame scores, history records and policy trace are illustrative.</p></section></div></div>'
].join("");
function ut(e, t) {
  const a = e.querySelector("[data-method-scroll]"), r = (b) => a.querySelector(b), o = r(".method-sticky"), s = r("[data-method-process]"), c = [...a.querySelectorAll("[data-method-step]")], l = [...a.querySelectorAll("[data-method-visual]")], f = r("[data-method-coverage]");
  let g = -1;
  function d(b) {
    const S = [];
    let q = 0;
    for (const A of ie)
      if (S.push(A), q += A.value, q / Y >= b / 100) break;
    return { chosen: S, mass: q };
  }
  function y() {
    const b = Number(f.value), S = d(b), { chosen: q, mass: A } = S, n = new Set(q.map((M) => M.id)), v = [...q].sort((M, j) => M.id - j.id);
    r("[data-threshold-output]").textContent = b + "%", f.setAttribute("aria-valuetext", b + "% coverage"), r("[data-selection-result]").textContent = "Keep " + q.length + " of 5 frames · " + (A / Y * 100).toFixed(1) + "% coverage";
    const x = q.length === 1 ? 0 : (A - q[q.length - 1].value) / Y * 100;
    r("[data-selection-minimum]").textContent = "One fewer · " + x.toFixed(1) + "% < " + b + "%", r("[data-selection-math]").textContent = A.toFixed(2) + " / " + Y.toFixed(2) + " = " + (A / Y * 100).toFixed(1) + "%", r("[data-request-frame-order]").textContent = v.map((M) => D(M.id)).join(" → "), a.querySelectorAll("[data-image-id]").forEach((M) => {
      const j = n.has(Number(M.dataset.imageId));
      M.dataset.selected = String(j), M.querySelector("[data-selection-mark]").textContent = j ? "KEEP" : "OUT";
    }), r("[data-selected-history]").innerHTML = v.map((M) => dt(M)).join("");
    const k = a.querySelector(".method-coverage-chart"), R = k.querySelector("[data-score-bars]"), L = k.querySelector("[data-coverage-points]"), C = k.querySelector("[data-coverage-line]"), w = k.querySelector("[data-threshold-line]"), T = k.querySelector("[data-threshold-label]"), P = 176, B = 160, O = 45, U = 106, N = 36;
    let K = 0;
    const F = [], z = [], J = [], E = [];
    ie.forEach((M, j) => {
      const V = O + j * U, G = M.value / Y * B, re = j < q.length;
      if (re) {
        K += M.value;
        const i = P - K / Y * B;
        F.push(V + N / 2 + "," + i), J.push('<circle cx="' + (V + N / 2) + '" cy="' + i + '" r="4.5" class="method-coverage-point"></circle><text x="' + (V + N / 2) + '" y="' + (i - 10) + '" text-anchor="middle" class="method-chart-value">' + (K / Y * 100).toFixed(1) + "%</text>");
      }
      E.push("Frame " + D(M.id) + ": " + (M.value / Y * 100).toFixed(1) + "% of the score total, " + (j < q.length ? "selected" : "omitted") + "."), z.push('<rect x="' + V + '" y="' + (P - G) + '" width="' + N + '" height="' + G + '" rx="3" class="method-chart-bar"' + (re ? "" : ' data-omitted="true"') + '></rect><text x="' + (V + N / 2) + '" y="' + (P + 16) + '" text-anchor="middle" class="method-chart-frame">' + D(M.id) + "</text>");
    }), R.innerHTML = z.join(""), L.innerHTML = J.join(""), C.setAttribute("points", F.join(" ")), r("[data-coverage-description]").textContent = E.join(" ");
    const I = P - b / 100 * B;
    w.setAttribute("y1", String(I)), w.setAttribute("y2", String(I)), T.setAttribute("y", String(Math.min(Math.max(I - 7, 22), P - 8))), T.textContent = "ρ = " + b + "%";
  }
  function u(b) {
    b !== g && (g = b, s.dataset.stage = String(b), r("[data-method-title]").textContent = Q[b][1], r("[data-method-detail]").textContent = Q[b][2], r("[data-method-counter]").textContent = D(b + 1) + " / 05", l.forEach((S, q) => {
      S.hidden = q !== b, S.setAttribute("aria-hidden", String(q !== b));
    }), c.forEach((S, q) => S.setAttribute("aria-current", q === b ? "step" : "false")));
  }
  f.addEventListener("input", y), f.addEventListener("change", y), y();
  const h = () => t.reduced || getComputedStyle(o).position !== "sticky", p = () => Number.parseFloat(getComputedStyle(o).top) || 0, m = () => Math.max(1, a.offsetHeight - o.offsetHeight);
  c.forEach((b, S) => b.addEventListener("click", () => {
    if (h()) {
      u(S);
      return;
    }
    t.paused && u(S), window.scrollTo({
      top: window.scrollY + a.getBoundingClientRect().top - p() + m() * ((S + 0.35) / Q.length),
      behavior: t.paused ? "instant" : "smooth"
    });
  })), u(0), t.watch(a, () => {
    if (t.paused || h()) return;
    const b = (p() - a.getBoundingClientRect().top) / m();
    u(Math.min(Q.length - 1, Math.max(0, Math.floor(b * Q.length))));
  });
}
const Z = (e) => {
  const t = Math.floor(e * 10 + 1e-3);
  return `${Math.floor(t / 600)}:${(t % 600 / 10).toFixed(1).padStart(4, "0")}`;
};
function mt(e, t, a, r) {
  var f;
  if (typeof IntersectionObserver > "u") return;
  let o = !1, s = !1;
  const c = new IntersectionObserver((g) => {
    o = g.some((d) => d.isIntersecting && d.intersectionRatio >= 0.35), l();
  }, { threshold: 0.35, rootMargin: "-70px 0px 0px" });
  function l() {
    var g;
    s || !o || document.hidden || e.closest("[hidden]") || a.disabled || a.getAttribute("aria-pressed") === "true" || t.some((d) => d.readyState < 1 || d.error) || ((g = document.querySelector("#motion-toggle")) == null ? void 0 : g.getAttribute("aria-pressed")) !== "true" && (s = !0, c.disconnect(), r());
  }
  t.forEach((g) => {
    g.addEventListener("loadedmetadata", l), g.addEventListener("play", () => {
      s = !0, c.disconnect();
    }, { once: !0 });
  }), document.addEventListener("visibilitychange", l), (f = document.querySelector("#motion-toggle")) == null || f.addEventListener("click", () => queueMicrotask(l)), c.observe(t[0]);
}
const He = `
  <div class="replay-video-retry" data-video-retry hidden>
    <p class="replay-note" role="status">A recording could not load.</p>
    <button class="button" type="button">Reload video</button>
  </div>`;
function Ne(e, t, a) {
  const r = e.querySelector("[data-video-retry]");
  function o() {
    r.hidden = !t.some((s) => s.error);
  }
  t.forEach((s) => {
    s.addEventListener("error", () => {
      a(), o();
    }), s.addEventListener("loadedmetadata", o);
  }), r.querySelector("button").addEventListener("click", () => {
    a();
    const s = String(Date.now());
    for (const c of t.filter((l) => l.error)) {
      const l = new URL(c.src);
      l.searchParams.set("reload", s), c.preload = "metadata", c.src = l.href;
    }
    o();
  }), o();
}
const be = 208, ve = 122, ht = 65, gt = 48, se = 8, ft = Array.from(
  { length: Math.ceil(ve / se) },
  (e, t) => Array.from({ length: be / se }, (a, r) => {
    const o = r * se, s = t * se, c = (t * 37 + r * 17) % 43 / 42;
    return {
      x: o,
      y: s,
      height: Math.min(se, ve - s),
      delay: (1 - o / be) * 0.26 + c * 0.18,
      driftX: 12 + c * 51,
      driftY: -14 - (t * 19 + r * 29) % 34,
      spark: (t * 3 + r * 7) % 13 === 0
    };
  })
).flat();
function Re(e, t, a) {
  const r = e.getContext("2d");
  r.clearRect(0, 0, e.width, e.height), r.fillStyle = "#7fe9d6";
  const o = (t instanceof HTMLImageElement ? t.naturalWidth : t.width) / be, s = (t instanceof HTMLImageElement ? t.naturalHeight : t.height) / ve;
  for (const c of ft) {
    const l = Math.max(0, (a - c.delay) / (1 - c.delay)), f = l * (0.55 + l * 0.45), g = Math.round(ht + c.x + c.driftX * f), d = Math.round(gt + c.y + c.driftY * f), y = 1 - 0.7 * l;
    r.globalAlpha = 1 - l, r.drawImage(t, c.x * o, c.y * s, se * o, c.height * s, g, d, Math.ceil(se * y), Math.ceil(c.height * y)), c.spark && l > 0.06 && (r.globalAlpha = (1 - l) * 0.55, r.fillRect(g, d, Math.ceil(4 * y), Math.ceil(4 * y)));
  }
  r.globalAlpha = 1;
}
const Le = { pending: "Not yet observed", kept: "Included in model input", dropped: "Not included in model input", current: "Latest action, included in model input" };
function yt(e, t, a, r) {
  return `<section class="memory-flow-method" aria-labelledby="replay-memory-${a}">
    <header><h4 id="replay-memory-${a}">${t}</h4><span class="memory-flow-budget"></span><span class="memory-flow-count"></span></header>
    <div class="memory-flow-board" data-phase="timeline">
      <ol class="memory-flow-grid" aria-label="Sampled visual observations in action order">${e.steps.map((o) => `<li class="memory-flow-record" data-state="pending">
        <div class="memory-flow-slot"><img src="${r(o)}" width="208" height="122" alt=""><canvas width="338" height="218" aria-hidden="true" hidden></canvas></div>
        <span class="replay-memory-label">Step ${o}</span></li>`).join("")}</ol>
      <div class="memory-flow-stack" aria-hidden="true" hidden><div class="memory-flow-deck"></div></div>
    </div></section>`;
}
function bt(e, t) {
  const a = e.querySelector(".memory-flow-board"), r = e.querySelector(".memory-flow-stack"), o = e.querySelector(".memory-flow-deck"), s = e.querySelector(".memory-flow-count"), c = e.querySelector(".memory-flow-budget"), l = [...e.querySelectorAll(".memory-flow-record")].map((u) => ({ element: u, image: u.querySelector("img"), canvas: u.querySelector("canvas"), state: "pending" }));
  let f = -1, g = !1, d = 0;
  function y() {
    cancelAnimationFrame(d), l.forEach(({ element: u, canvas: h }) => {
      h.hidden = !0, u.classList.remove("is-dissolving");
    });
  }
  return (u, h, p, m, b, S) => {
    if (f === u && g === m && !S) return;
    y();
    const q = a.getBoundingClientRect();
    b && (b = q.bottom > 0 && q.top < innerHeight);
    const A = t.requests[u - 1], n = [], v = [];
    if (l.forEach((x, k) => {
      const R = t.steps[k], L = (A == null ? void 0 : A.states[k]) ?? "pending", C = L === "kept" && R === h && !m ? "current" : L;
      C === "dropped" && (x.state === "kept" || x.state === "current") && x.image.naturalWidth && n.push(x), (C === "kept" || C === "current") && v.push(x), x.state = C, x.element.dataset.state = C, x.element.setAttribute("aria-label", `Action ${R} · ${Le[C]}`), x.element.title = Le[C];
    }), c.textContent = p === void 0 ? "—" : `${p.toLocaleString("en-US")} input tokens`, s.textContent = A ? `${A.images} / ${A.candidates} images sent · ${v.length} / ${l.length} sample cards included` : "Waiting for first request", r.hidden = !m || !v.length, m && v.length && !g) {
      const x = o.getBoundingClientRect();
      o.replaceChildren(...v.map(({ image: k }, R) => {
        const L = document.createElement("img");
        L.className = "memory-flow-layer", L.src = k.src, L.alt = "";
        const C = R - (v.length - 1) / 2;
        if (L.style.setProperty("--pile-layer", String(v.length - R)), L.style.setProperty("--pile-rest", `translate(${C * 7}px, ${C * 3}px) rotate(${C * 2}deg)`), b && x.width) {
          const w = k.getBoundingClientRect();
          L.style.setProperty("--pile-start", `translate(${w.left - x.left}px, ${w.top - x.top}px) scale(${w.width / x.width})`), L.style.setProperty("--pile-delay", `${R * 35}ms`), L.classList.add("memory-flow-layer-in");
        }
        return L;
      }));
    } else m || o.replaceChildren();
    if (a.dataset.phase = r.hidden ? "timeline" : "stack", b && !m && u > f && n.length) {
      const x = performance.now();
      for (const { element: R, canvas: L, image: C } of n)
        R.classList.add("is-dissolving"), Re(L, C, 0), L.hidden = !1;
      const k = (R) => {
        const L = (R - x) / 520;
        if (L >= 1) {
          y();
          return;
        }
        for (const { canvas: C, image: w } of n) Re(C, w, L);
        d = requestAnimationFrame(k);
      };
      d = requestAnimationFrame(k);
    }
    f = u, g = m;
  };
}
const vt = {
  input: "Input tokens",
  cached: "Cached tokens",
  latency: "Request latency"
}, kt = new Intl.NumberFormat("en", { notation: "compact", maximumFractionDigits: 1 }), xt = new Intl.NumberFormat("en"), ze = { time: 0, requests: 0, input: 0, cached: 0, latency: 0 };
function Ce(e, t = !1) {
  const a = t ? Math.floor(e * 10 + 1e-3) / 10 : Math.floor(e);
  return `${Math.floor(a / 60)}:${(a % 60).toFixed(t ? 1 : 0).padStart(t ? 4 : 2, "0")}`;
}
function $t(e, t) {
  let a = ze;
  return e.map((r, o) => a = {
    time: t[o],
    requests: o + 1,
    input: a.input + (r.input ?? 0),
    cached: a.cached + (r.cached ?? 0),
    latency: a.latency + (r.latency ?? 0)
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
        ${Object.entries(vt).map(([e, t]) => `<button type="button" data-log-metric="${e}">${t}</button>`).join("")}
      </div>
    </div>
  </section>`;
function Ke(e, t, a = "input", r = "Video time") {
  const o = e.querySelector("canvas"), s = o.getContext("2d"), c = [...e.querySelectorAll("[data-log-metric]")], l = e.querySelector(".replay-log-plot"), f = e.querySelector(".replay-log-legend"), g = matchMedia("(prefers-reduced-motion: reduce)");
  f.innerHTML = t.map((n) => `<div style="--run-color:${n.color}"><span>${n.name}</span><strong></strong><small></small></div>`).join("");
  const d = [...f.querySelectorAll("div")].map((n) => ({
    element: n,
    value: n.querySelector("strong"),
    caption: n.querySelector("small")
  }));
  let y = a, u = a, h = 0, p, m = t.map(() => 0), b = t.map(() => !0);
  const S = Math.max(...t.map((n) => n.duration));
  function q() {
    const n = t.map((E, I) => St(E.points, m[I]));
    if (d.forEach(({ element: E, value: I, caption: M }, j) => {
      E.hidden = !b[j];
      const V = n[j];
      E.dataset.requests = String(V.requests), E.dataset.time = m[j].toFixed(2), I.textContent = y === "latency" ? `${V.latency.toFixed(2)} s` : `${xt.format(V[y])} tokens`, M.textContent = `${V.requests} requests · ${Ce(m[j], !0)}`;
    }), !s || o.clientWidth === 0) return;
    const v = o.clientWidth, x = o.clientHeight, k = window.devicePixelRatio || 1, R = [Math.round(v * k), Math.round(x * k)];
    (o.width !== R[0] || o.height !== R[1]) && (o.width = R[0], o.height = R[1]), s.setTransform(k, 0, 0, k, 0, 0), s.clearRect(0, 0, v, x);
    const L = getComputedStyle(e), C = L.getPropertyValue("--muted").trim() || "#a5a6ba", w = L.getPropertyValue("--line-strong").trim() || "#4a4d62", T = 16, P = x - 45, B = 52, O = v - 15, U = Math.max(1, ...t.map((E) => {
      var I;
      return ((I = E.points.at(-1)) == null ? void 0 : I[y]) ?? 0;
    })), N = (E) => B + (O - B) * E / S, K = (E) => P - (P - T) * E / U;
    s.font = "11px ui-monospace, monospace", s.textBaseline = "middle", s.fillStyle = C, s.strokeStyle = w, s.lineWidth = 1, s.textAlign = "right";
    for (let E = 0; E <= 4; E++) {
      const I = U * E / 4, M = K(I);
      s.beginPath(), s.moveTo(B, M), s.lineTo(O, M), s.stroke(), s.fillText(kt.format(I), B - 8, M);
    }
    s.textAlign = "center";
    const F = v < 420 ? 2 : 4;
    for (let E = 0; E <= F; E++) {
      const I = S * E / F;
      s.fillText(Ce(I), N(I), P + 14);
    }
    s.fillText(r, (B + O) / 2, P + 32);
    function z(E) {
      s.beginPath(), s.moveTo(N(E), T), s.lineTo(N(E), P), s.stroke();
    }
    t.forEach((E, I) => {
      if (!b[I]) return;
      const M = Math.max(0, Math.min(m[I], E.duration));
      s.strokeStyle = E.color, s.fillStyle = E.color, s.globalAlpha = 0.33, s.lineWidth = 1, s.setLineDash([3, 4]);
      for (const j of E.cuts ?? []) j <= M && z(j);
      s.setLineDash([]), s.globalAlpha = 0.65, z(M), s.globalAlpha = 1, J(E, M), s.beginPath(), s.arc(N(M), K(n[I][y]), 4, 0, 2 * Math.PI), s.fill();
    });
    function J(E, I) {
      var j, V;
      let M = 0;
      s.lineWidth = 2, s.beginPath(), s.moveTo(B, K(((j = E.points[0]) == null ? void 0 : j.time) === 0 ? E.points[0][y] : 0)), ((V = E.points[0]) == null ? void 0 : V.time) === 0 && (M = E.points[0][y]);
      for (const G of E.points) {
        if (G.time > I + 1e-3) break;
        s.lineTo(N(Math.min(G.time, I)), K(M)), M = G[y], s.lineTo(N(Math.min(G.time, I)), K(M));
      }
      s.lineTo(N(I), K(M)), s.stroke();
    }
  }
  async function A(n, v = !0) {
    var k;
    const x = ++h;
    if (u = n, p == null || p.cancel(), p = void 0, c.forEach((R) => R.setAttribute("aria-pressed", String(R.dataset.logMetric === n))), n === y || !v || g.matches || typeof l.animate != "function" || ((k = document.querySelector("#motion-toggle")) == null ? void 0 : k.getAttribute("aria-pressed")) === "true") {
      y = n, q();
      return;
    }
    try {
      if (p = l.animate([
        { opacity: 1, transform: "translateY(0)" },
        { opacity: 0, transform: "translateY(-8px)" }
      ], { duration: 120, easing: "ease-in", fill: "forwards" }), await p.finished, x !== h) return;
      y = n, q(), p.cancel(), p = l.animate([
        { opacity: 0, transform: "translateY(10px)" },
        { opacity: 1, transform: "translateY(0)" }
      ], { duration: 220, easing: "cubic-bezier(.16,1,.3,1)" }), await p.finished;
    } catch {
      if (x !== h) return;
      y = n, q();
    }
    x === h && (p == null || p.cancel(), p = void 0);
  }
  return c.forEach((n) => n.addEventListener("click", () => {
    A(n.dataset.logMetric);
  })), g.addEventListener("change", () => {
    A(u, !1);
  }), typeof ResizeObserver < "u" && new ResizeObserver(q).observe(o), A(y, !1), (n, v = b) => {
    m = n, b = v, q();
  };
}
function St(e, t) {
  for (let a = e.length - 1; a >= 0; a--)
    if (e[a].time <= t + 1e-3) return e[a];
  return ze;
}
const wt = { label: "LIBERO · Fill the basket", title: "Pack the cream cheese and tomato sauce.", eyebrow: "LIBERO-PRO · 10-Task · Task 00 · Agent-as-Policy · Seed 0", chapters: [0, 4, 7.95, 11.95, 15.95, 19.9, 23.9] }, qt = {
  libero: wt,
  "libero-mug": { label: "LIBERO · Moka pot", title: "Moka pot on the stove.", eyebrow: "LIBERO-PRO · 10-Swap · Task 02 · Agent-as-Policy · Seed 1", chapters: [0, 3.05, 6.1, 9.15, 12.2, 15.25, 18.3] },
  "libero-bowl": { label: "LIBERO · Bowl on plate", title: "Move the black bowl from the cabinet.", eyebrow: "LIBERO-PRO · Spatial-Task · Task 07 · Agent-as-Policy · Seed 2", chapters: [0, 2.5, 5.05, 7.6, 10.1, 12.6, 15.15] },
  "libero-drawer": { label: "LIBERO · Top drawer", title: "Store the cream cheese.", eyebrow: "LIBERO-PRO · Goal-Task · Task 03 · Agent-as-Policy · Seed 2", chapters: [0, 3.95, 7.9, 11.9, 15.85, 19.8, 23.75] },
  "libero-pudding": { label: "LIBERO · Pudding in basket", title: "Put away the chocolate pudding.", eyebrow: "LIBERO-PRO · Object-Task · Task 09 · Agent-as-Policy · Seed 1", chapters: [0, 1.2, 2.35, 3.5, 4.7, 5.9, 7.05] },
  "libero-cabinet": { label: "LIBERO · Bowl on cabinet", title: "Place the bowl on top of the drawer unit.", eyebrow: "LIBERO-PRO · Goal-Swap · Task 04 · Agent + VLA · Seed 2", chapters: [0, 2.25, 4.5, 6.8, 9.05, 11.3, 13.55] },
  "robocasa-toast": { label: "RoboCasa · Toast & serve", title: "Toast the bread and serve it.", eyebrow: "RoboCasa · Composite-Seen · Agent-as-Policy · Seed 3", chapters: [0, 17.4, 34.85, 52.3, 69.7, 87.1, 104.55] },
  "robocasa-scrub": { label: "RoboCasa · Cutting board", title: "Scrub the cutting board.", eyebrow: "RoboCasa · Composite-Seen · Agent-as-Policy · Seed 5", chapters: [0, 18.8, 37.55, 56.3, 75.1, 93.9, 112.65] },
  "robocasa-microwave": { label: "RoboCasa · Microwave", title: "Start the microwave.", eyebrow: "RoboCasa · Atomic · Agent-as-Policy · Seed 1", chapters: [0, 3.15, 6.35, 9.5, 12.65, 15.85, 19] },
  "robocasa-fridge": { label: "RoboCasa · Fridge door", title: "Close the fridge door.", eyebrow: "RoboCasa · Atomic · Agent-as-Policy · Seed 2", chapters: [0, 4.95, 9.9, 14.85, 19.8, 24.75, 29.7] }
}, te = ["Full History", "SKIM"], ke = new Intl.NumberFormat("en-US"), Te = (e) => `${e.toFixed(2)} s`, ue = (e) => e === null ? "Not reported" : ke.format(e), me = (e, t) => e.requests.reduce((a, r) => a + (r[t] ?? 0), 0), xe = qt, Ie = new URL(import.meta.url).searchParams.get("v"), Et = Ie ? "?v=" + encodeURIComponent(Ie) : "";
function We(e, t) {
  return `./assets/replays/${e}/${t}${Et}`;
}
const Mt = (e) => `${Math.floor(e / 60)}:${String(Math.floor(e % 60)).padStart(2, "0")}`;
async function At(e, t) {
  const { title: a, eyebrow: r, chapters: o } = xe[t], s = t.startsWith("robocasa") ? "latency" : "input", c = (i) => We(t, i), [l, f, g] = await Promise.all(
    ["episode.json", "frame-map.json", "memory.json"].map((i) => fetch(c(i)))
  );
  if (!l.ok || !f.ok || !g.ok) throw new Error("Could not load the local replay data.");
  const d = await l.json(), y = await f.json(), u = await g.json(), h = d.runs.map((i) => y[i.mode]), p = h.map(({ fps: i, endFrames: $ }) => $[$.length - 1] / i), m = Math.max(...p), b = d.runs.reduce((i, $) => i + $.requests.length, 0), S = d.runs.map((i) => i.requests.filter(($) => $.input !== null).length), q = d.runs.some((i, $) => S[$] < i.requests.length), A = h.some((i) => i.alignment === "estimated");
  e.innerHTML = `
    <div class="replay-panel">
      <header class="experiment-case-heading"><p class="eyebrow">${r}</p>
      <h3 id="${t}-title">${a}</h3><p data-instruction></p>${d.model ? `<p class="replay-note">Model · ${d.model}</p>` : ""}</header>
      <div class="experiment-layout">
      <div class="experiment-media">
      <div class="pixel-vessels replay-sim-pair">${d.runs.map((i, $) => `<figure class="pixel-vessel pixel-vessel-${$}">
        <figcaption><span class="pixel-key" aria-hidden="true"></span><strong>${te[$]}</strong></figcaption>
        <video muted playsinline preload="metadata" aria-label="${te[$]} simulation recording" poster="${c($ === 0 ? "cover.webp" : "nc-cover.webp")}" src="${c(i.mode + ".mp4")}"></video>
      </figure>`).join("")}</div>
      </div>
      <div class="experiment-log">
      ${Ve}
      </div>
      <div class="experiment-playback">
      <div class="replay-scrub"><button class="button replay-play" id="${t}-stats-play" type="button" aria-label="播放" aria-pressed="false" disabled></button><label for="${t}-time"><output id="${t}-clock">0:00.0 / ${Z(m)}</output></label><input id="${t}-time" type="range" min="0" max="${m}" step="0.05" value="0" aria-label="播放进度" disabled></div>
      <p class="replay-note" data-sync-error role="status" hidden></p>
      ${He}
      <p class="replay-note">${A ? "Estimated video alignment. Unreported internal action frames are fitted to each recording’s length. " : ""}Requests are grouped at the end of their logged action. Setup requests appear at 0:00. Token counts and summed model request latency come from the request logs. The recordings omit model waiting time.</p>
      ${q ? `<p class="replay-note">Token usage reported: ${d.runs.map((i, $) => `${te[$]} ${S[$]}/${i.requests.length}`).join(" · ")}. Latency includes all requests.</p>` : ""}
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
        <div class="memory-flow-methods">${d.runs.map((i, $) => yt(u[i.mode], te[$], `${t}-${$}`, (H) => c(`${i.mode}-obs-${H}.jpg`))).join("")}</div>
        <p class="replay-note">The token badge shows the current request. The main chart shows cumulative usage.</p>
      </section>
      <div class="replay-head replay-history"><div><p class="eyebrow">Task History</p><h3>Jump to a recorded moment</h3></div><span class="replay-tag">Full History thumbnails · shared video clock</span></div>
      <div class="replay-frames">${o.map((i, $) => `<button type="button" data-chapter="${i}" aria-pressed="${$ === 0}" disabled><img width="256" height="256" src="${c("frame-" + i + ".jpg")}" alt="" loading="lazy"><span>${i === 0 ? "Initial scene" : $ === o.length - 1 ? "Final scene" : `Checkpoint ${String($).padStart(2, "0")}`} <b>${Mt(i)}</b></span></button>`).join("")}</div>
      </div>
      <section aria-labelledby="${t}-request-log"><h3 id="${t}-request-log">Request data (${b} rows)</h3><div class="cost-scroll" role="region" aria-label="Request data" tabindex="0">
      <table class="cost-table"><thead><tr>${["Run", "Request", "Latest action", A ? "Estimated video time" : "Video time", "Input tokens", "Cached input", "Output tokens", "Latency"].map((i) => `<th scope="col">${i}</th>`).join("")}</tr></thead><tbody>${d.runs.map((i, $) => i.requests.map((H, X) => `<tr><th scope="row">${te[$]}</th><td>${X + 1}</td><td>${H.step ?? "—"}</td><td>${H.step === null ? "Setup" : `${(h[$].endFrames[H.step] / h[$].fps).toFixed(2)} s`}</td><td>${ue(H.input)}</td><td>${ue(H.cached)}</td><td>${ue(H.output)}</td><td>${Te(H.latency)}</td></tr>`).join("")).join("")}</tbody></table></div></section>
      <section aria-labelledby="${t}-totals-title"><h3 id="${t}-totals-title">Episode totals</h3>
      <div class="cost-scroll" role="region" aria-label="Episode totals" tabindex="0"><table class="cost-table"><thead><tr><th scope="col">Metric</th>${te.map((i) => `<th scope="col">${i}</th>`).join("")}</tr></thead><tbody>${[
    ["Task outcome", ...d.runs.map((i) => i.success ? "Success" : "Failure")],
    ["Robot actions", ...d.runs.map((i) => i.steps)],
    ["Model requests", ...d.runs.map((i) => i.requests.length)],
    ["Total input tokens (incl. cached)", ...d.runs.map((i) => ke.format(me(i, "input")))],
    ["Total cached input tokens", ...d.runs.map((i) => ke.format(me(i, "cached")))],
    ["Summed model request latency", ...d.runs.map((i) => Te(me(i, "latency")))],
    ...d.runs.every((i) => i.elapsed !== void 0) ? [["Total run elapsed", ...d.runs.map((i) => `${i.elapsed.toFixed(1)} s`)]] : [],
    ["Task wall-clock duration", ...d.runs.map((i) => `${i.duration.toFixed(2)} s`)]
  ].map(([i, $, H]) => `<tr><th scope="row">${i}</th><td>${$}</td><td>${H}</td></tr>`).join("")}</tbody></table></div>
      <p class="replay-note">Both runs start with the same task and seed. Totals reflect each run’s request count and usage per request.</p>
      </section>
      </div>
      </dialog>
      </div>
    </div>`, e.querySelector("[data-instruction]").textContent = d.task;
  const n = [...e.querySelectorAll("video")], v = n[p.indexOf(m)], x = [...e.querySelectorAll("[data-chapter]")], k = e.querySelector(`#${t}-time`), R = e.querySelector(`#${t}-clock`), L = e.querySelector(`#${t}-stats-play`), C = e.querySelector(".replay-information-dialog"), w = e.querySelector("[data-information-open]"), T = e.querySelector("[data-sync-error]"), P = [...e.querySelectorAll(".replay-memory .memory-flow-method")].map((i, $) => bt(i, u[d.runs[$].mode])), B = window.matchMedia("(prefers-reduced-motion: reduce)"), O = document.querySelector("#motion-toggle"), U = h.map((i) => i.endFrames.map(($) => $ / i.fps)), N = d.runs.map((i, $) => i.requests.map((H) => H.step === null ? 0 : U[$][H.step])), K = Ke(e.querySelector(".replay-log-chart"), d.runs.map((i, $) => ({
    name: te[$],
    color: $ === 0 ? "#646158" : "#346b59",
    duration: p[$],
    points: $t(i.requests, N[$])
  })), s);
  let F = 0, z = !1, J = 0;
  function E(i = !1, $ = !1) {
    k.value = String(F), R.value = `${Z(F)} / ${Z(m)}`, L.setAttribute("aria-pressed", String(z)), L.setAttribute("aria-label", z ? "暂停" : F >= m ? "重新播放" : "播放");
    const H = o.filter((X) => X <= F + 1e-3).length - 1;
    x.forEach((X, ne) => X.setAttribute("aria-pressed", String(ne === H))), K(p.map((X) => Math.min(F, X))), d.runs.forEach((X, ne) => {
      const Me = N[ne].filter((Ye) => Ye <= F + 1e-3).length, Ge = F >= p[ne], oe = X.requests[Me - 1];
      P[ne](Me, (oe == null ? void 0 : oe.step) ?? null, (oe == null ? void 0 : oe.input) ?? void 0, Ge, i && !B.matches && (O == null ? void 0 : O.getAttribute("aria-pressed")) !== "true", $ || !i);
    });
  }
  function I() {
    J++, z = !1, n.forEach((i) => i.pause());
  }
  function M(i) {
    I(), F = Math.max(0, Math.min(i, m)), n.forEach(($, H) => {
      $.currentTime = Math.min(F, p[H]);
    }), E(!1, !0);
  }
  function j(i) {
    T.hidden = !1, T.textContent = i;
  }
  function V(i) {
    L.disabled = k.disabled = !i, x.forEach(($) => {
      $.disabled = !i;
    });
  }
  async function G() {
    if (z) {
      F = v.currentTime, M(F);
      return;
    }
    F >= m ? M(0) : M(F), T.hidden = !0;
    const i = J;
    z = !0, E();
    try {
      await Promise.all(n.map(($, H) => F < p[H] ? $.play() : Promise.resolve()));
    } catch {
      i === J && (I(), E(), j("Playback could not start. Try playing again."));
    }
  }
  L.addEventListener("click", () => {
    G();
  }), v.addEventListener("timeupdate", () => {
    z && (F = v.currentTime, n.forEach((i, $) => {
      i !== v && (F >= p[$] ? (i.paused || i.pause(), i.currentTime !== p[$] && (i.currentTime = p[$])) : !i.seeking && Math.abs(i.currentTime - F) > 0.15 && (i.currentTime = F));
    }), E(!0));
  }), v.addEventListener("ended", () => {
    z && (I(), F = m, E(!0, !0));
  });
  function re() {
    if (!n.some((i) => i.readyState < 1)) {
      if (n.some((i, $) => Math.abs(i.duration - p[$]) >= 0.05)) {
        j("The recording lengths do not match the local action frame map.");
        return;
      }
      T.hidden = !0, V(!0), F > 0 && M(F);
    }
  }
  return n.forEach((i) => i.addEventListener("loadedmetadata", re)), Ne(e, n, () => {
    I(), V(!1), T.hidden = !0, E();
  }), k.addEventListener("input", () => M(k.valueAsNumber)), x.forEach((i) => i.addEventListener("click", () => M(Number(i.dataset.chapter)))), w.addEventListener("click", () => {
    C.open || (C.showModal(), E(!1, !0));
  }), C.querySelector("[data-information-close]").addEventListener("click", () => C.close()), C.addEventListener("click", (i) => {
    if (i.target !== C) return;
    const $ = C.getBoundingClientRect();
    (i.clientX < $.left || i.clientX > $.right || i.clientY < $.top || i.clientY > $.bottom) && C.close();
  }), B.addEventListener("change", () => E()), O == null || O.addEventListener("click", () => {
    O.getAttribute("aria-pressed") === "true" && z && M(v.currentTime);
  }), document.addEventListener("visibilitychange", () => {
    document.hidden && z && M(v.currentTime);
  }), E(), re(), mt(e, n, L, G), {
    stop: () => {
      z && M(v.currentTime), C.close();
    }
  };
}
function Rt(e, t, a) {
  const r = e.querySelector(".experiment-media"), o = [...r.querySelectorAll("video")], s = e.querySelector(".replay-play"), c = e.querySelector(".replay-scrub input"), l = e.querySelector(".replay-scrub output"), f = e.querySelector("[data-playback-error]"), g = document.querySelector("#motion-toggle"), d = o.map((w) => w.parentElement.querySelector(".clip-end"));
  let y = o.map(() => 0), u = 0, h = !1, p = !1, m = !0, b = !1, S = 0;
  function q(w) {
    return y[w] > 0 && o[w].currentTime >= y[w] - 1e-3;
  }
  function A() {
    const w = y[u], T = Math.min(w, o[u].currentTime), P = o.map((O, U) => Math.min(y[U], O.currentTime));
    c.value = String(T), l.value = `${Z(T)} / ${Z(w)}`, c.setAttribute("aria-valuetext", l.value);
    const B = q(u);
    s.setAttribute("aria-pressed", String(h)), s.setAttribute("aria-label", h ? "暂停" : B ? "重新播放" : "播放"), d.forEach((O, U) => {
      O.hidden = !q(U);
    }), t(P);
  }
  function n(w = !1) {
    m = w, S++, h = p = !1, o.forEach((T) => T.pause()), A();
  }
  function v(w) {
    o.forEach((T, P) => {
      T.currentTime = Math.min(w, y[P]);
    }), A();
  }
  async function x() {
    if (s.disabled || h || e.hidden) return;
    m = !0, q(u) && v(0), f.hidden = !0;
    const w = ++S;
    h = !0, A();
    try {
      await Promise.all(o.map((T, P) => q(P) ? void 0 : T.play()));
    } catch {
      if (S !== w) return;
      n(), f.textContent = "Playback could not start. Try playing again.", f.hidden = !1;
    }
  }
  function k(w) {
    s.disabled = c.disabled = !w;
  }
  function R() {
    if (!o.some((w) => w.readyState < 1 || w.error)) {
      if (y = o.map((w) => w.duration), a.some((w, T) => Math.abs(w - y[T]) >= 0.05)) {
        f.textContent = "The recording lengths do not match the timing data.", f.hidden = !1;
        return;
      }
      u = y.indexOf(Math.max(...y)), c.max = String(y[u]), k(!0), A(), C();
    }
  }
  o.forEach((w, T) => {
    w.addEventListener("loadedmetadata", R), w.addEventListener("timeupdate", () => {
      !h || T !== u || w.seeking || (o.forEach((P, B) => {
        if (T === B || P.seeking) return;
        const O = Math.min(y[B], w.currentTime);
        O >= y[B] && !P.paused && P.pause(), (Math.abs(P.currentTime - O) > 0.15 || O === y[B] && !q(B)) && (P.currentTime = O);
      }), A());
    }), w.addEventListener("ended", () => {
      T === u && w.ended && h ? n() : A();
    });
  });
  function L() {
    const w = r.getBoundingClientRect();
    (w.top < 70 || w.bottom > innerHeight) && r.scrollIntoView({ block: "start", behavior: "instant" }), x();
  }
  s.addEventListener("click", () => h ? n() : L()), c.addEventListener("input", () => {
    const w = c.valueAsNumber;
    h && (n(), p = !0), m = !1, v(w);
  }), c.addEventListener("change", () => {
    p && !q(u) && x(), p = !1;
  }), Ne(e, o, () => {
    n(), k(!1), f.hidden = !0;
  });
  function C() {
    b && !document.hidden && m && (g == null ? void 0 : g.getAttribute("aria-pressed")) !== "true" && x();
  }
  return typeof IntersectionObserver < "u" && new IntersectionObserver(() => {
    const T = r.getBoundingClientRect(), P = Math.min(innerHeight, T.bottom) - Math.max(70, T.top);
    b = T.height > 0 && P >= 0.35 * T.height, P < 0.1 * T.height && h ? n(!0) : C();
  }, { threshold: [0, 0.1, 0.35], rootMargin: "-70px 0px 0px" }).observe(r), document.addEventListener("visibilitychange", () => {
    document.hidden && h ? n(!0) : C();
  }), g == null || g.addEventListener("click", () => {
    h && g.getAttribute("aria-pressed") === "true" ? n(!0) : C();
  }), k(!1), R(), () => {
    (h || p) && n(!0);
  };
}
const Lt = "Clear Workspace", Ct = [993.3, 2986.9], Tt = 10, It = {
  title: Lt,
  seconds: Ct,
  rate: Tt
}, Pt = "Arrange Objects", Ft = [1296.066667, 4908.745], Ot = 17, jt = {
  title: Pt,
  seconds: Ft,
  rate: Ot
}, Bt = "Organize Tabletop", Ht = [1292.1, 3009.966], Nt = 11, zt = {
  title: Bt,
  seconds: Ht,
  rate: Nt
}, Vt = "Sort Bottles", Kt = [593.533333, 800.2], Wt = 3, Dt = {
  title: Vt,
  seconds: Kt,
  rate: Wt
}, pe = {
  "real-robot": { ...It, folder: "handoff" },
  "robot-packing": { ...jt, folder: "packing" },
  "robot-desk": { ...zt, folder: "desktop" },
  "robot-yam-double-bottle": { ...Dt, folder: "bottles" }
}, he = [
  { name: "SKIM", file: "skim", color: "#346b59" },
  { name: "Full History", file: "full", color: "#646158" }
];
function Ut(e, t) {
  const { folder: a, title: r, seconds: o, rate: s } = pe[t], c = `./assets/replays/complete/${a}/`;
  e.innerHTML = `
    <div class="robot-replay-panel">
      <header class="experiment-case-heading">
        <p class="eyebrow">Real-robot replay</p>
        <h3 id="${t}-title">${r}</h3>
        <p>${s}× playback · Original time above each video</p>
      </header>
      <div class="experiment-layout">
        <div class="real-replay experiment-media">
          <div class="real-replay-videos">
            ${he.map(({ name: h, file: p }, m) => `
              <figure data-run-panel="${m}" ${m ? `id="${t}-full"` : ""}>
                <figcaption>
                  <strong>${h}</strong>
                  <span><output aria-live="off" data-original-time>0:00.0</output> / ${Z(o[m])}</span>
                </figcaption>
                <div class="replay-picture">
                  <video muted playsinline preload="metadata" poster="${c}${m ? "full-cover" : "cover"}.webp"
                    aria-label="${h} · ${r} · ${s}×" src="${c}${p}.mp4"></video>
                  <span class="clip-end" hidden>Completed · ${Z(o[m])}</span>
                </div>
              </figure>`).join("")}
          </div>
        </div>
        <div class="experiment-log">
          <div data-robot-log><p role="status">Loading request log…</p></div>
        </div>
        <div class="experiment-playback">
          <div class="replay-scrub">
            <button class="button replay-play" id="${t}-stats-play" type="button" aria-label="播放" aria-pressed="false" disabled></button>
            <label for="${t}-time"><output id="${t}-clock">0:00.0 / ${Z(Math.max(...o) / s)}</output></label>
            <input id="${t}-time" type="range" min="0" max="0" step="any" value="0" aria-label="播放进度" disabled>
            <span class="recording-speed">${s}×</span>
          </div>
          <p class="replay-note" data-playback-error role="status" hidden></p>
          ${He}
          <p class="replay-note">Request completion times are approximately aligned to each camera timeline.</p>
          <p class="replay-note" data-usage-note hidden></p>
        </div>
      </div>
    </div>`;
  const l = [...e.querySelectorAll("[data-original-time]")], f = [...e.querySelectorAll("video")];
  let g, d = [0, 0];
  const y = Rt(e, (h) => {
    d = h.map((p, m) => p >= f[m].duration - 1e-3 ? o[m] : Math.min(o[m], p * s)), l.forEach((p, m) => {
      p.value = Z(d[m]);
    }), g == null || g([...d].reverse());
  }, o.map((h) => h / s)), u = e.querySelector("[data-robot-log]");
  return u && fetch(c + "request-log.json").then(async (h) => {
    if (!h.ok) throw new Error("Request log unavailable");
    const p = await h.json();
    u.innerHTML = Ve, g = Ke(
      u.querySelector(".replay-log-chart"),
      he.map((b, S) => ({ ...b, ...p[S] })).reverse(),
      "input",
      "Original time"
    ), g([...d].reverse());
    const m = p.flatMap((b, S) => b.missingUsageRequests ? [`${he[S].name} (${b.missingUsageRequests})`] : []);
    if (m.length) {
      const b = e.querySelector("[data-usage-note]");
      b.textContent = `Token totals exclude requests with missing usage data · ${m.join(", ")}. Latency includes all requests.`, b.hidden = !1;
    }
  }).catch(() => {
    u.innerHTML = '<p role="status">The request log could not load. Refresh the page to retry.</p>';
  }), y;
}
const _ = [
  ...Object.keys(xe).map((e) => ({
    id: e,
    kind: "Simulation",
    label: xe[e].label,
    coverSize: [256, 256]
  })),
  ...Object.keys(pe).map((e) => ({
    id: e,
    kind: "Real robot",
    label: pe[e].title,
    coverSize: e.startsWith("robot-yam-") ? [960, 682] : [960, 540]
  }))
], ce = {
  ...Object.fromEntries(["blue-bowl", "blue-package", "biscuit", "bottle", "sponge", "pink-plate"].map((e) => ["robot-" + e, "real-robot"])),
  "robot-desk-marker": "robot-desk",
  "robot-desk-tissue": "robot-desk",
  "robot-desk-laptop": "robot-desk",
  "robot-desk-pens": "robot-desk",
  "robot-yam-coca-cola": "robot-yam-double-bottle",
  "robot-yam-home": "robot-yam-double-bottle"
};
function ge(e) {
  var t;
  return ((t = _.map(({ id: a }, r) => ({ id: a, index: r })).sort((a, r) => r.id.length - a.id.length).find(({ id: a }) => e === a || e.startsWith(`${a}-`))) == null ? void 0 : t.index) ?? -1;
}
const Gt = `
  <section class="shell section" id="experiments" aria-labelledby="experiments-title">
    <header class="section-head">
      <p class="eyebrow">Experiments</p>
      <h2 id="experiments-title">Watch the runs</h2>
      <p class="section-intro">Compare SKIM and Full History side by side. Follow the request log where available.</p>
    </header>
    <div class="experiment-workspace">
      <aside class="experiment-playlist" aria-label="Recording playlist">
        <div class="experiment-playlist-tools">
          <output data-playlist-position aria-live="polite">1 / ${_.length}</output>
          <div class="experiment-scroll-controls" role="group" aria-label="Scroll recordings">
            <button type="button" data-playlist-scroll="-1" aria-label="Scroll to earlier recordings" aria-controls="experiment-tabs"><span aria-hidden="true">↑</span></button>
            <button type="button" data-playlist-scroll="1" aria-label="Scroll to later recordings" aria-controls="experiment-tabs"><span aria-hidden="true">↓</span></button>
          </div>
        </div>
        <div class="experiment-tabs" id="experiment-tabs" role="tablist" aria-label="Experiment recordings">
          ${_.map(({ id: e, kind: t, label: a, coverSize: [r, o] }, s) => `
            <button class="experiment-tab" id="${e}-tab" type="button" role="tab" aria-controls="${e}" aria-selected="${s === 0}" tabindex="${s === 0 ? 0 : -1}">
              <img src="${t === "Real robot" ? "./assets/replays/complete/" + pe[e].folder + "/cover.webp" : We(e, "cover.webp")}" alt="" width="${r}" height="${o}" loading="lazy" decoding="async">
              <span class="experiment-tab-copy"><small>${t}</small><strong>${a}</strong></span>
              <span class="experiment-tab-icon" aria-hidden="true"></span>
            </button>`).join("")}
        </div>
      </aside>
      <div class="experiment-stage">
        ${_.map(({ id: e, label: t, kind: a }, r) => `<div class="experiment-panel${a === "Simulation" ? " recorded-replay" : ""}" id="${e}" role="tabpanel" aria-labelledby="${e}-tab"${r ? " hidden" : ""} tabindex="0">
          <p data-replay-loading role="status">Loading ${t} recording…</p>
        </div>`).join("")}
      </div>
    </div>
  </section>`;
function Yt(e, t) {
  const a = e.querySelector(".experiment-tabs"), r = _.map(({ id: n }) => e.querySelector(`#${n}-tab`)), o = _.map(({ id: n }) => e.querySelector(`#${n}`)), s = o.map(() => {
  }), c = o.map(() => !1), l = e.querySelector("[data-playlist-position]"), f = [...e.querySelectorAll("[data-playlist-scroll]")], g = matchMedia("(min-width: 820px)"), d = matchMedia("(prefers-reduced-motion: reduce)");
  let y = 0;
  function u() {
    const n = g.matches ? a.scrollTop : a.scrollLeft, v = g.matches ? a.scrollHeight - a.clientHeight : a.scrollWidth - a.clientWidth;
    f[0].disabled = n <= 1, f[1].disabled = n >= v - 1;
  }
  function h() {
    const n = a.getBoundingClientRect(), v = r[y].getBoundingClientRect(), x = g.matches ? v.top - n.top : v.left - n.left, k = g.matches ? v.bottom - n.bottom : v.right - n.right;
    if (x >= 2 && k <= -2) return;
    if (g.matches) {
      const L = parseFloat(getComputedStyle(a).rowGap) || 0, C = v.height + L, w = Math.max(1, Math.floor((a.clientHeight - 6 + L) / C)), T = x < 3 ? y : y - w + 1;
      a.scrollTo({ top: Math.max(0, T * C), behavior: "instant" });
      return;
    }
    const R = x < 3 ? x - 3 : k + 3;
    a.scrollBy({
      left: R,
      behavior: "instant"
    });
  }
  function p() {
    const n = parseFloat(getComputedStyle(a).rowGap) || 0;
    a.style.setProperty("--playlist-height", `${r[0].getBoundingClientRect().height * 4 + n * 3 + 6}px`), a.setAttribute("aria-orientation", g.matches ? "vertical" : "horizontal"), u(), h();
  }
  g.addEventListener("change", p), new ResizeObserver(p).observe(r[0]), a.addEventListener("scroll", u, { passive: !0 }), f.forEach((n) => n.addEventListener("click", () => {
    const v = Number(n.dataset.playlistScroll), x = parseFloat(getComputedStyle(a).rowGap) || 0, k = r[0].getBoundingClientRect().height + x, R = Math.max(1, Math.floor((a.clientHeight - 6 + x) / k));
    a.scrollBy({
      top: g.matches ? v * k * R : 0,
      left: g.matches ? 0 : v * a.clientWidth,
      behavior: d.matches ? "instant" : "smooth"
    });
  }));
  function m(n) {
    if (c[n]) return;
    c[n] = !0;
    const v = _[n], x = o[n];
    if (v.kind === "Real robot") {
      s[n] = Ut(x, v.id);
      return;
    }
    At(x, v.id).then(({ stop: k }) => {
      s[n] = k, y !== n && k(), ge(location.hash.slice(1)) === n && t();
    }).catch(() => {
      c[n] = !1, x.innerHTML = `<p role="status">The ${v.label} recording could not load.</p><button class="button" type="button">Retry loading</button>`, x.querySelector("button").addEventListener("click", () => m(n));
    });
  }
  function b(n) {
    var v;
    n !== y && ((v = s[y]) == null || v.call(s)), y = n, o.forEach((x, k) => {
      x.hidden = k !== n;
    }), r.forEach((x, k) => {
      x.setAttribute("aria-selected", String(k === n)), x.tabIndex = k === n ? 0 : -1;
    }), l.value = `${n + 1} / ${_.length}`, m(n), requestAnimationFrame(h);
  }
  r.forEach((n, v) => {
    function x(k) {
      b(k), history.replaceState(null, "", `#${_[k].id}`);
    }
    n.addEventListener("click", () => x(v)), n.addEventListener("keydown", (k) => {
      const R = k.key, L = g.matches ? "ArrowDown" : "ArrowRight", C = g.matches ? "ArrowUp" : "ArrowLeft";
      if (![L, C, "Home", "End"].includes(R)) return;
      k.preventDefault();
      const w = R === "Home" ? 0 : R === "End" ? r.length - 1 : (v + (R === L ? 1 : -1) + r.length) % r.length;
      x(w), r[w].focus({ preventScroll: !0 });
    });
  });
  function S(n) {
    const v = Object.keys(ce).find((k) => n === k || n.startsWith(k + "-"));
    if (v) {
      n = ce[v], history.replaceState(null, "", "#" + n);
      const k = document.getElementById(n);
      requestAnimationFrame(() => k == null ? void 0 : k.scrollIntoView({ behavior: "instant" }));
    }
    const x = ge(n);
    x >= 0 && b(x);
  }
  const q = location.hash.slice(1), A = ge(Object.hasOwn(ce, q) ? ce[q] : q);
  return b(Math.max(0, A)), p(), S;
}
const De = [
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
], $e = De.flatMap((e) => e.results), Xt = new Intl.NumberFormat("en-US", {
  signDisplay: "always",
  minimumFractionDigits: 1,
  maximumFractionDigits: 1
});
function fe(e) {
  const t = $e.reduce((a, r) => {
    const [o, s] = r[e], c = Number(s) - Number(o);
    return a + (e === 1 ? c : c / Number(o) * 100);
  }, 0) / $e.length;
  return `${Xt.format(t).replace("-", "−")}${e === 1 ? " pp" : "%"}`;
}
const _t = {
  title: "Simulation",
  numbers: [
    [fe(2), "Input tokens"],
    [fe(3), "Latency"],
    [fe(1), "Success rate"]
  ],
  note: `Equal-weight averages of per-setting changes for SKIM-Zero vs. Full History across all ${$e.length} settings in Table 1.`
}, ye = ["Success rate (%)", "Input tokens (k)", "Wall-clock latency (s)"];
function Zt([e, t, a], r) {
  const o = r === 0 ? Number(t) - Number(e) : Number(e) - Number(t);
  return `<td>${o <= 0 ? `<strong>${e}</strong>` : e}</td>
    <td class="simulation-skim">${o >= 0 ? `<strong>${t}</strong>` : t}${a ? `<small class="simulation-change${o < 0 ? " is-decrease" : ""}">${a}</small>` : ""}</td>`;
}
const Jt = `
  <section id="table-1" class="simulation-results" aria-labelledby="table-1-title">
    <h3 id="table-1-title">Table 1. Simulation results</h3>
    <p id="table-1-note">Success rates use all valid episodes. Input tokens and wall-clock latency are averaged over matched successful episodes. Success differences are in percentage points (pp).</p>
    <a class="simulation-replay-link" href="#libero">Watch replays with synchronized logs ↑</a>
    <p class="simulation-scroll-hint">Scroll horizontally to see all metrics.</p>
    <div class="simulation-table-scroll" role="region" aria-labelledby="table-1-title" tabindex="0">
      <table class="simulation-table" aria-labelledby="table-1-title" aria-describedby="table-1-note">
        <colgroup></colgroup>
        ${ye.map(() => '<colgroup span="2"></colgroup>').join("")}
        <thead>
          <tr><th scope="col" rowspan="2">Paradigm</th>${ye.map((e) => `<th scope="colgroup" colspan="2">${e}</th>`).join("")}</tr>
          <tr>${ye.map(() => '<th scope="col">Full History</th><th scope="col" class="simulation-skim">SKIM-Zero</th>').join("")}</tr>
        </thead>
        ${De.map(({ benchmark: e, name: t, results: a }) => `<tbody>
          <tr class="simulation-suite"><th scope="rowgroup" colspan="7"><span class="simulation-suite-label"><strong>${e}</strong> · ${t}</span></th></tr>
          ${a.map(([r, ...o]) => `<tr><th scope="row">${r}</th>${o.map(Zt).join("")}</tr>`).join("")}
        </tbody>`).join("")}
      </table>
    </div>
  </section>`, qe = (e, t = 0, a = 1) => Math.max(t, Math.min(a, e)), Qt = (e) => {
  const t = qe(e);
  return t * t * (3 - 2 * t);
};
function ea(e) {
  var h;
  const t = matchMedia("(prefers-reduced-motion: reduce)"), a = e.querySelector("#motion-toggle"), r = /* @__PURE__ */ new Map();
  let o = !1, s = 0, c = 0, l = 0;
  function f(p) {
    s = 0;
    const m = c ? Math.min(0.08, (p - c) / 1e3) : 0;
    if (c && p - c < 32 && !g()) {
      s = requestAnimationFrame(f);
      return;
    }
    c = p, g() || (l += m), r.forEach((b) => {
      b.visible && b.draw(l, g() ? 0 : m);
    }), !g() && [...r.values()].some((b) => b.visible) && (s = requestAnimationFrame(f));
  }
  function g() {
    return o || t.matches || document.hidden || !u;
  }
  function d() {
    s || (c = 0, s = requestAnimationFrame(f));
  }
  function y() {
    e.dataset.motion = g() ? "paused" : "running", a.textContent = o ? "Resume motion" : t.matches || !u ? "Motion reduced" : "Pause motion", a.setAttribute("aria-pressed", String(o || t.matches || !u)), a.disabled = t.matches || !u, d();
  }
  const u = typeof IntersectionObserver > "u" ? null : new IntersectionObserver((p) => {
    p.forEach((m) => {
      const b = r.get(m.target);
      b && (b.visible = m.isIntersecting);
    }), d();
  }, { rootMargin: "60px 0px" });
  return a.addEventListener("click", () => {
    o = !o, y();
  }), (h = t.addEventListener) == null || h.call(t, "change", y), document.addEventListener("visibilitychange", y), y(), {
    get reduced() {
      return t.matches || !u;
    },
    get paused() {
      return g();
    },
    refresh: d,
    watch(p, m) {
      r.set(p, { draw: m, visible: !u }), u == null || u.observe(p), m(l, 0);
    }
  };
}
function ta(e, t) {
  const a = (r) => {
    const o = Math.sin(r * 127.1 + 311.7) * 43758.5453;
    return o - Math.floor(o);
  };
  ["context", "results"].forEach((r) => {
    const o = e.querySelector(`#${r} .section-head`), s = document.createElement("canvas");
    s.width = 360, s.height = 240, s.className = "particle-glyph", s.setAttribute("aria-hidden", "true"), o.append(s), o.classList.add("has-glyph");
    const c = document.createElement("canvas");
    c.width = 60, c.height = 40;
    const l = c.getContext("2d");
    l.strokeStyle = "#fff", l.fillStyle = "#fff", l.lineWidth = 2, [10, 23, 36, 49].forEach((h, p) => l.fillRect(h, 32 - (p + 1) * 6, 6, (p + 1) * 6)), l.fillRect(7, 34, 50, 1);
    const f = l.getImageData(0, 0, 60, 40).data, g = [];
    for (let h = 0; h < 40; h++) for (let p = 0; p < 60; p++) {
      if (f[(h * 60 + p) * 4 + 3] < 100) continue;
      const m = h * 60 + p, b = Math.sqrt(-2 * Math.log(Math.max(1e-4, a(m + 1)))) * 90, S = a(m + 2) * Math.PI * 2;
      g.push({ x: p * 6, y: h * 6, x0: 180 + Math.cos(S) * b, y0: 120 + Math.sin(S) * b, delay: a(m + 3) * 0.24 });
    }
    const d = s.getContext("2d"), y = getComputedStyle(o).getPropertyValue("--ink").trim() || "#eef0ff";
    let u = 0;
    t.watch(o, (h, p) => {
      const m = s.getBoundingClientRect().top, b = t.reduced ? 1 : qe((innerHeight * 0.95 - m) / Math.max(1, innerHeight * 0.6));
      u += (b - u) * (p ? 1 - Math.exp(-p / 0.14) : 1), d.clearRect(0, 0, 360, 240), d.fillStyle = y;
      for (let S = 0; S < 180; S++) {
        const q = a(S + Math.floor(h * 2) * 53);
        q < 0.65 || (d.globalAlpha = (0.08 + q * 0.1) * (1 - u * 0.6), d.fillRect(Math.floor(a(S) * 60) * 6, Math.floor(a(S + 9) * 40) * 6, 3, 3));
      }
      g.forEach((S, q) => {
        const A = Qt((u - S.delay) / (1 - S.delay)), n = S.x0 + (S.x - S.x0) * A, v = S.y0 + (S.y - S.y0) * A;
        d.fillStyle = q % 11 === 0 ? "#0f9d87" : y, d.globalAlpha = 0.35 + A * 0.6, d.fillRect(n, v, 1.5 + A * 2, 1.5 + A * 2), A > 0 && A < 0.95 && (d.strokeStyle = "#0f9d87", d.globalAlpha = 0.1 * Math.sin(A * Math.PI), d.beginPath(), d.moveTo(S.x0, S.y0), d.lineTo(n, v), d.stroke());
      }), d.globalAlpha = 1, s.dataset.progress = u.toFixed(2);
    });
  });
}
function aa(e, t) {
  if (typeof IntersectionObserver > "u") return;
  const a = new IntersectionObserver((r) => r.forEach((o) => {
    o.isIntersecting && (o.target.classList.add("is-revealed"), a.unobserve(o.target), o.target.matches(".results") && o.target.querySelectorAll("dd").forEach((s) => {
      const c = s.textContent, l = c.match(/^([−+]?)(\d+(?:\.\d+)?)(.*)$/);
      if (!l || c.includes("→") || t.reduced || t.paused) return;
      const f = performance.now(), g = l[2].includes(".") ? 1 : 0;
      function d(y) {
        const u = t.paused ? 1 : qe((y - f) / 1100);
        s.textContent = l[1] + (Number(l[2]) * (1 - Math.pow(1 - u, 3))).toFixed(g) + l[3], u < 1 ? requestAnimationFrame(d) : s.textContent = c;
      }
      requestAnimationFrame(d);
    }));
  }), { threshold: 0.16 });
  e.querySelectorAll(".section-head h2, .results").forEach((r) => {
    if (r.matches("h2")) {
      const o = r.textContent.match(/[^.]+\.?/g) ?? [];
      r.textContent = "", o.forEach((s, c) => {
        const l = document.createElement("span");
        l.className = "reveal-line";
        const f = document.createElement("span");
        f.textContent = s.trim() + " ", f.style.setProperty("--line-index", String(c)), l.append(f), r.append(l);
      });
    }
    r.classList.add("scroll-reveal"), a.observe(r);
  });
}
function sa(e) {
  const t = ea(e);
  ot(e, t), ta(e, t), ut(e, t), aa(e, t);
}
const Pe = (e) => e.replace(/[&<>]/g, (t) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" })[t]);
function oa(e) {
  e.classList.add("openers-c");
  const t = [];
  e.querySelectorAll(".section-head").forEach((s) => {
    const c = s.closest("section"), l = s.querySelector(".eyebrow"), f = s.querySelector("h2");
    if (!c || !f) return;
    const g = f.textContent.replace(/\s+/g, " ").trim(), [d, y = ""] = l ? l.textContent.split("·").map((h) => h.trim()) : [g], u = document.createElement("div");
    u.className = "opener-side", u.innerHTML = `<b>${Pe(d)}</b>${y ? `<small>${Pe(y)}</small>` : ""}<i class="opener-track" aria-hidden="true"><i></i></i>`, l ? l.replaceWith(u) : (s.prepend(u), f.classList.add("opener-hidden")), s.parentElement === c && c.classList.add("opener-grid"), t.push({ section: c, line: u.querySelector(".opener-track > i") });
  });
  let a = 0;
  const r = () => {
    a = 0;
    for (const { section: s, line: c } of t) {
      const l = s.getBoundingClientRect(), f = Math.min(1, Math.max(0, (innerHeight * 0.35 - l.top) / Math.max(1, l.height - innerHeight * 0.5)));
      c.style.transform = `scaleY(${f.toFixed(4)})`;
    }
  }, o = () => {
    a || (a = requestAnimationFrame(r));
  };
  addEventListener("scroll", o, { passive: !0 }), addEventListener("resize", o), r();
}
function ra(e) {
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
  ], a = new IntersectionObserver((r) => r.forEach((o) => {
    o.isIntersecting && (o.target.classList.add("is-in"), a.unobserve(o.target));
  }), { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });
  for (const [r, o] of t)
    e.querySelectorAll(r).forEach((s, c) => {
      var l;
      s.getBoundingClientRect().top < innerHeight || (s.classList.add("enter", `enter-${o}`), (l = s.parentElement) != null && l.classList.contains("grid") && s.style.setProperty("--enter-delay", `${c * 90}ms`), a.observe(s));
    });
}
const W = document.querySelector("#app");
if (!W) throw new Error("Missing #app root element.");
const na = [
  _t,
  { title: "Real world", numbers: [["−71.9%", "Input tokens"], ["−52.5%", "Latency"], ["69.7% → 85.0%", "Success rate"]] }
], ia = {
  tokens: { label: "Input tokens", values: [20.1, 4.3], unit: "M", reduction: "78.6%" },
  latency: { label: "Latency", values: [81.7, 20.2], unit: " min", reduction: "75.3%" }
};
W.innerHTML = `
  <header class="content-nav"><div class="shell header">
    <a class="wordmark" href="#top">SKIM<span>.</span></a>
    <nav aria-label="Project sections">
      <a href="#glance">Abstraction</a><a href="#method">Method</a><a href="#experiments">Experiments</a><a href="#results">Results</a>
    </nav>
    <button class="motion-toggle" id="motion-toggle" type="button" aria-pressed="false">Pause motion</button>
  </div></header>
  <section class="shell section" id="glance" aria-labelledby="glance-title">
    <header class="section-head"><p class="eyebrow">Abstraction · Request by request</p><h2 id="glance-title">What belongs in the next request?</h2><p class="section-intro">One growing history, three ways to build the next request.</p></header>
    ${st}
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
  ${Gt}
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
    <div class="grid two">${na.map((e) => `
      <article class="panel results"><h3>${e.title}</h3>
        <dl>${e.numbers.map(([t, a]) => `<div><dt>${a}</dt><dd>${t}</dd></div>`).join("")}</dl>
        ${e.note ? `<p>${e.note}</p>` : ""}
      </article>`).join("")}
    </div>
    ${Jt}
    <details class="paper-results"><summary>Adaptive retention · Paper Table II</summary>
      <p>On in-distribution LIBERO-10 tasks, SKIM-Adapt matches the high-coverage preset’s 100% success (331.57k → 277.54k input tokens; 234.13 → 174.34 s). Out of distribution, the corresponding comparison is 66.67% → 62.96% success, 287.96k → 255.54k input tokens, and 250.25 → 241.91 s.</p>
    </details>
  </section>
  <div class="shell citation" id="citation"><h3>BibTeX</h3><p>Camera-ready citation pending.</p></div>
  <footer class="shell footer"><a class="wordmark" href="#top">SKIM<span>.</span></a><a href="#top">Back to top ↑</a></footer>
`;
sa(W);
oa(W);
ra(W);
const la = W.querySelector("#comparison");
function Ue(e) {
  const { label: t, values: a, unit: r, reduction: o } = ia[e];
  la.innerHTML = `
    <p class="chart-summary"><strong>${o} lower</strong> <span>${t.toLowerCase()} with SKIM</span></p>
    ${a.map((s, c) => `
      <div class="bar-row">
        <span>${c === 0 ? "Full History" : "SKIM"}</span><strong>${s.toFixed(1)}${r}</strong>
        <div class="track" aria-hidden="true"><div class="bar ${c === 1 ? "skim-bar" : ""}" style="width:${s / Math.max(...a) * 100}%"></div></div>
      </div>`).join("")}`;
}
const Fe = W.querySelectorAll("[data-metric]");
Fe.forEach((e) => e.addEventListener("click", () => {
  Fe.forEach((t) => t.setAttribute("aria-pressed", String(t === e))), Ue(e.dataset.metric === "latency" ? "latency" : "tokens");
}));
const ca = Yt(W, Ee);
Ue("tokens");
function Ee() {
  var r, o;
  const e = location.hash.slice(1);
  ca(e);
  const t = document.getElementById(e);
  if (!t || !(W != null && W.contains(t))) return;
  const a = t.closest(".replay-information-dialog");
  a && !a.open && ((o = (r = a.parentElement) == null ? void 0 : r.querySelector("[data-information-open]")) == null || o.click());
  for (let s = t.parentElement; s && s !== W; s = s.parentElement)
    s instanceof HTMLDetailsElement && (s.open = !0);
  requestAnimationFrame(() => t.scrollIntoView({ behavior: "instant" }));
}
Ee();
window.addEventListener("hashchange", Ee);
