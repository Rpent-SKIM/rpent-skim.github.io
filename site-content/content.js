const et = ["Vision", "Plan", "Action", "Experience"], tt = [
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
], ee = [
  { end: 6, label: "Navigate to the dock" },
  { end: 8, label: "Recover from misalignment" },
  { end: 11, label: "Verify the equipment state" },
  { end: 14, label: "Confirm the latch" },
  { end: 16, label: "Decide what to do next" }
];
function at([e, , t, s = 0, o = 0]) {
  return e === "Vision" || e === "Action" ? (t + s) / 2 : e === "Plan" ? (t + s + t * o) / 3 : t;
}
const ce = tt.map((e, t) => ({ id: t, modality: e[0], title: e[1], value: at(e) })), st = 0.6;
function Oe(e, t = st) {
  const s = /* @__PURE__ */ new Set();
  for (const o of et) {
    const a = e.filter((d) => d.modality === o).sort((d, m) => m.value - d.value || m.id - d.id), r = a.reduce((d, m) => d + m.value, 0);
    let n = 0;
    for (const d of a)
      if (s.add(d.id), n += d.value, t < 1 && r > 0 && n >= r * t) break;
  }
  return s;
}
const Be = 4, ot = 0.85, Te = 0.9, rt = 1.6, le = 3.4, nt = 2.6, He = [
  { name: "Full", pick: (e) => new Set(e.map((t) => t.id)) },
  { name: "Sliding window", pick: (e) => new Set(e.slice(-Be).map((t) => t.id)) },
  { name: "SKIM", pick: (e) => Oe(e) }
], it = ce.length, lt = `<div class="panel request-demo" data-playing="false">
  <div class="glance-steps" aria-hidden="true">${ee.map((e, t) => `<i data-step="${t}"></i>`).join("")}<button class="glance-replay" type="button" data-request-replay aria-label="Replay">↻</button></div>
  <div class="glance-rows">${He.map((e, t) => `
    <div class="glance-row" data-row="${t}">
      <span class="glance-name">${e.name}</span>
      <ol class="glance-track" aria-label="${e.name}: records in original order">${ce.map((s) => `<li data-id="${s.id}" data-state="none"${s.value >= ot ? ' data-key="true"' : ""} title="${s.id + 1} · ${s.modality} · ${s.title}"></li>`).join("")}</ol>
      <span class="glance-size"><i style="--k:0"></i><b data-count>0</b></span>
    </div>`).join("")}
  </div>
  <div class="glance-legend" aria-hidden="true"><span><i class="kept"></i>sent</span><span><i class="dropped"></i>left out</span><span><i class="key"></i>high score</span></div>
  <p class="glance-status" data-request-status role="status" aria-live="polite" aria-atomic="true"></p>
</div>`;
function ct(e, t) {
  const s = e.querySelector(".request-demo"), o = [...s.querySelectorAll(".glance-row")], a = o.map((h) => [...h.querySelectorAll("li")]), r = [...s.querySelectorAll("[data-step]")], n = s.querySelector("[data-request-status]");
  let d = 0, m = 0, y = "";
  function i() {
    var E;
    const h = ee[d].end, v = ((E = ee[d - 1]) == null ? void 0 : E.end) ?? 0, f = m >= Te ? h : v + Math.min(h - v, Math.floor(m / Te * (h - v + 1))), x = m >= rt, k = `${d}-${f}-${x}`;
    if (k === y) return;
    y = k;
    const b = ce.slice(0, h);
    r.forEach((c, g) => c.dataset.on = String(g <= d)), He.forEach((c, g) => {
      const u = c.pick(x ? b : ce.slice(0, v));
      a[g].forEach((S, q) => {
        const M = q >= f ? "none" : !x && q >= v ? "new" : u.has(q) ? "kept" : "dropped";
        S.dataset.state !== M && (S.style.setProperty("--d", `${x && q < h ? q * 28 : 0}ms`), S.dataset.state = M);
      });
      const p = u.size;
      o[g].querySelector(".glance-size i").style.setProperty("--k", String(p / it)), o[g].querySelector("[data-count]").textContent = String(p);
    }), x && (n.textContent = `Request ${d + 1} of ${ee.length}: Full sends ${b.length} records, sliding window ${Math.min(Be, b.length)}, SKIM ${Oe(b).size}.`);
  }
  const w = () => {
    d = ee.length - 1, m = le, i();
  };
  s.querySelector("[data-request-replay]").addEventListener("click", () => {
    d = 0, m = 0, y = "", i(), t.refresh();
  }), t.reduced ? w() : i(), t.watch(s, (h, v) => {
    if (t.reduced) {
      (m < le || d < ee.length - 1) && w();
      return;
    }
    if (!v) return;
    m += v;
    const f = d === ee.length - 1;
    m >= (f ? le + nt : le) && (d = f ? 0 : d + 1, m = 0), s.dataset.playing = "true", i();
  });
}
const Z = [
  ["History", "One task creates a mixed history.", "Views, plans, actions, results and experience accumulate over time. These five numbered views come from the supplied Dual-Franka recording."],
  ["Score", "Score records within each modality.", "This image example gives frame 03 a relevance score of 0.90 and a novelty score of 0.70. Their equal-weight mean is 0.80."],
  ["Select", "Stop when cumulative coverage reaches ρ.", "This example isolates image selection. SKIM applies the same coverage rule separately to each modality. Adjust ρ to see which frames enter the request."],
  ["Render", "Rebuild the next request in time order.", "Keep the stable prefix first, restore selected records to their original order, then append the full current observation."],
  ["Repeat", "Feed the action result back into history.", "The frozen agent acts on the compact request. The illustrative policy trace raises retention during recovery, then returns to routine levels."]
], we = [{ id: 1, value: 0.43 }, { id: 2, value: 0.88 }, { id: 3, value: 0.8 }, { id: 4, value: 0.17 }, { id: 5, value: 0.78 }], ie = [...we].sort((e, t) => t.value - e.value), U = we.reduce((e, t) => e + t.value, 0), J = (e) => "./assets/method-robot/" + e, W = (e) => String(e).padStart(2, "0"), dt = we.map((e, t) => '<figure class="method-history-frame" style="--order:' + t + '"><img src="' + J("rank-" + (e.id - 1) + ".jpg") + '" width="258" height="142" loading="lazy" decoding="async" alt="Frame ' + W(e.id) + ' from the robot recording"><figcaption><b>Frame ' + W(e.id) + "</b></figcaption></figure>").join(""), pt = ie.map((e, t) => '<figure class="method-rank-card" data-image-id="' + e.id + '"><small>' + W(t + 1) + " · frame " + W(e.id) + '</small><img src="' + J("rank-" + (e.id - 1) + ".jpg") + '" width="258" height="142" loading="lazy" decoding="async" alt="Frame ' + W(e.id) + ' in score order"><figcaption><b>' + e.value.toFixed(2) + "</b><small data-selection-mark></small></figcaption></figure>").join(""), qe = [34, 36, 32, 36, 89, 90, 84, 65, 39, 35, 34, 33], ut = qe.map((e, t) => 32 + t * 47 + "," + (148 - e * 1.12)).join(" "), ht = qe.map((e, t) => '<circle cx="' + (32 + t * 47) + '" cy="' + (148 - e * 1.12) + '" r="3" class="method-policy-point"></circle>').join(""), mt = qe.map((e, t) => {
  const s = Math.max(1, ie.findIndex((a, r) => ie.slice(0, r + 1).reduce((n, d) => n + d.value, 0) / U >= e / 100) + 1), o = 55 + t * 42;
  return [0, 1, 2, 3, 4].filter((a) => a < s).map((a) => '<rect x="' + o + '" y="' + (195 - a * 6) + '" width="18" height="4" rx="2" class="method-policy-stack"' + (e >= 80 ? ' data-high-retention="true"' : "") + "></rect>").join("");
}).join(""), gt = (e) => '<li class="method-request-record" data-history-id="' + e.id + '" style="--order:' + e.id + '"><span class="method-request-frame-id">' + W(e.id) + '</span><img src="' + J("rank-" + (e.id - 1) + ".jpg") + '" width="92" height="51" alt="" aria-hidden="true"><small>IMAGE</small><strong>' + (e.id === 2 ? "Grip begins" : e.id === 3 ? "Package placed" : e.id === 5 ? "Table check" : "Image history") + "</strong></li>", ft = [
  '<div class="method-scroll" data-method-scroll><div class="method-sticky">',
  '<div class="method-story"><header class="method-heading"><p class="eyebrow">Method · A real-robot visual example</p><h2>From mixed history to the next request.</h2></header>',
  '<nav class="method-step-nav" aria-label="Method process steps"><ol>',
  Z.map((e, t) => '<li><button type="button" data-method-step="' + t + '" aria-current="' + (t === 0 ? "step" : "false") + '"><span>' + W(t + 1) + "</span>" + e[0] + "</button></li>").join(""),
  '</ol></nav><div class="method-step-copy" aria-live="polite" aria-atomic="true"><h3 data-method-title>' + Z[0][1] + "</h3><p data-method-detail>" + Z[0][2] + "</p></div></div>",
  '<section class="method-process" data-method-process data-stage="0" aria-label="Illustrative SKIM method process">',
  '<header class="method-process-head"><span>DUAL-FRANKA · ARRANGE OBJECTS</span><span data-method-counter>01 / 05</span></header>',
  '<section class="method-visual" data-method-visual="0" aria-label="Mixed history"><header><strong>Image history</strong><small>Five frames · original time order</small></header><div class="method-history-frames">' + dt + "</div>",
  '<div class="method-history-records"><article><small>TEXT PLAN</small><strong>Place the remaining items in the bin</strong></article><article><small>ACTION + RESULT</small><strong>grasp(item) → grip slipped</strong></article><article><small>EXPERIENCE</small><strong>Thin packages need a centered grip</strong></article></div></section>',
  '<section class="method-visual" data-method-visual="1" aria-label="Image relevance and novelty scores" hidden><div class="method-score-layout">',
  '<figure><div class="method-score-pair"><img src="' + J("rank-1.jpg") + '" alt="Frame 02 before placement"><span aria-hidden="true">→</span><img src="' + J("focus.jpg") + '" alt="Frame 03 after placement"></div><figcaption><span>02</span><span>03 · selected example</span></figcaption></figure>',
  '<div class="method-score-signals"><div class="method-score-signal" style="--score-color:#a34832"><header><strong>Task relevance</strong><b>0.90</b></header><div><i style="--score:90%"></i></div><p>Does this view help with the current goal?</p></div>',
  '<div class="method-score-signal" style="--score-color:#346b59"><header><strong>Novelty</strong><b>0.70</b></header><div><i style="--score:70%"></i></div><p>What changed since earlier views?</p></div>',
  '<div class="method-score-equation"><span>(0.90 + 0.70) / 2</span><strong>= 0.80</strong></div><small>Equal-weight image-score example</small></div></div></section>',
  '<section class="method-visual" data-method-visual="2" aria-label="Interactive cumulative image coverage" hidden>',
  '<header><strong>Image modality · ranked by score</strong><small>Bars · share of score total &nbsp; Line · cumulative coverage</small></header><div class="method-ranked-images">' + pt + "</div>",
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
  '<figure class="method-current-observation"><figcaption><span>Current observation</span><small>Appended last · not filtered with history</small></figcaption><img src="' + J("now.jpg") + '" width="854" height="478" loading="lazy" decoding="async" alt="Current view of the items and robot arms"></figure></section>',
  '<section class="method-visual" data-method-visual="4" aria-label="Adaptive retention and robot feedback"><div class="method-repeat-layout">',
  '<figure class="method-policy-chart"><header><strong>Retention policy</strong><small>Illustrative task stages</small></header><svg viewBox="0 0 560 200" role="img" aria-label="Illustrative adaptive threshold rises during recovery">',
  '<line x1="32" y1="148" x2="548" y2="148" class="method-chart-axis"></line><line x1="32" y1="28" x2="32" y2="148" class="method-chart-axis"></line>',
  '<line x1="32" y1="82" x2="548" y2="82" class="method-policy-fixed"></line><text x="34" y="75" class="method-chart-threshold-label">SKIM-Zero · preset ρ</text>',
  '<polyline points="' + ut + '" class="method-policy-adaptive"></polyline>' + ht + '<text x="207" y="27" class="method-policy-event">Slip → recovery</text><text x="520" y="170" text-anchor="end" class="method-chart-axis-label">Task progress</text>' + mt + "</svg><figcaption>Keep more history during recovery. Reduce retention after the task returns to routine.</figcaption></figure>",
  '<figure class="method-repeat-video"><video controls playsinline preload="none" poster="' + J("late.jpg") + '"><source src="' + J("end.webm") + '" type="video/webm">Video playback is unavailable.</video><figcaption><span>Robot feedback</span><strong>9 / 12 → 10 / 12 objects placed</strong></figcaption></figure></div>',
  '<div class="method-loop-result"><span aria-hidden="true">↩</span><strong>Action + result + new observation → next history</strong></div></section>',
  '<p class="method-process-note">Robot images and the video clip come from the supplied recording. Frame scores, history records and policy trace are illustrative.</p></section></div></div>'
].join("");
function yt(e, t) {
  const s = e.querySelector("[data-method-scroll]"), o = (k) => s.querySelector(k), a = o(".method-sticky"), r = o("[data-method-process]"), n = [...s.querySelectorAll("[data-method-step]")], d = [...s.querySelectorAll("[data-method-visual]")], m = o("[data-method-coverage]");
  let y = -1;
  function i(k) {
    const b = [];
    let E = 0;
    for (const c of ie)
      if (b.push(c), E += c.value, E / U >= k / 100) break;
    return { chosen: b, mass: E };
  }
  function w() {
    const k = Number(m.value), b = i(k), { chosen: E, mass: c } = b, g = new Set(E.map((T) => T.id)), u = [...E].sort((T, F) => T.id - F.id);
    o("[data-threshold-output]").textContent = k + "%", m.setAttribute("aria-valuetext", k + "% coverage"), o("[data-selection-result]").textContent = "Keep " + E.length + " of 5 frames · " + (c / U * 100).toFixed(1) + "% coverage";
    const p = E.length === 1 ? 0 : (c - E[E.length - 1].value) / U * 100;
    o("[data-selection-minimum]").textContent = "One fewer · " + p.toFixed(1) + "% < " + k + "%", o("[data-selection-math]").textContent = c.toFixed(2) + " / " + U.toFixed(2) + " = " + (c / U * 100).toFixed(1) + "%", o("[data-request-frame-order]").textContent = u.map((T) => W(T.id)).join(" → "), s.querySelectorAll("[data-image-id]").forEach((T) => {
      const F = g.has(Number(T.dataset.imageId));
      T.dataset.selected = String(F), T.querySelector("[data-selection-mark]").textContent = F ? "KEEP" : "OUT";
    }), o("[data-selected-history]").innerHTML = u.map((T) => gt(T)).join("");
    const S = s.querySelector(".method-coverage-chart"), q = S.querySelector("[data-score-bars]"), M = S.querySelector("[data-coverage-points]"), R = S.querySelector("[data-coverage-line]"), j = S.querySelector("[data-threshold-line]"), H = S.querySelector("[data-threshold-label]"), N = 176, G = 160, D = 45, V = 106, O = 36;
    let _ = 0;
    const L = [], B = [], A = [], C = [];
    ie.forEach((T, F) => {
      const z = D + F * V, se = T.value / U * G, oe = F < E.length;
      if (oe) {
        _ += T.value;
        const l = N - _ / U * G;
        L.push(z + O / 2 + "," + l), A.push('<circle cx="' + (z + O / 2) + '" cy="' + l + '" r="4.5" class="method-coverage-point"></circle><text x="' + (z + O / 2) + '" y="' + (l - 10) + '" text-anchor="middle" class="method-chart-value">' + (_ / U * 100).toFixed(1) + "%</text>");
      }
      C.push("Frame " + W(T.id) + ": " + (T.value / U * 100).toFixed(1) + "% of the score total, " + (F < E.length ? "selected" : "omitted") + "."), B.push('<rect x="' + z + '" y="' + (N - se) + '" width="' + O + '" height="' + se + '" rx="3" class="method-chart-bar"' + (oe ? "" : ' data-omitted="true"') + '></rect><text x="' + (z + O / 2) + '" y="' + (N + 16) + '" text-anchor="middle" class="method-chart-frame">' + W(T.id) + "</text>");
    }), q.innerHTML = B.join(""), M.innerHTML = A.join(""), R.setAttribute("points", L.join(" ")), o("[data-coverage-description]").textContent = C.join(" ");
    const I = N - k / 100 * G;
    j.setAttribute("y1", String(I)), j.setAttribute("y2", String(I)), H.setAttribute("y", String(Math.min(Math.max(I - 7, 22), N - 8))), H.textContent = "ρ = " + k + "%";
  }
  function h(k) {
    k !== y && (y = k, r.dataset.stage = String(k), o("[data-method-title]").textContent = Z[k][1], o("[data-method-detail]").textContent = Z[k][2], o("[data-method-counter]").textContent = W(k + 1) + " / 05", d.forEach((b, E) => {
      b.hidden = E !== k, b.setAttribute("aria-hidden", String(E !== k));
    }), n.forEach((b, E) => b.setAttribute("aria-current", E === k ? "step" : "false")));
  }
  m.addEventListener("input", w), m.addEventListener("change", w), w();
  const v = () => t.reduced || getComputedStyle(a).position !== "sticky", f = () => Number.parseFloat(getComputedStyle(a).top) || 0, x = () => Math.max(1, s.offsetHeight - a.offsetHeight);
  n.forEach((k, b) => k.addEventListener("click", () => {
    if (v()) {
      h(b);
      return;
    }
    t.paused && h(b), window.scrollTo({
      top: window.scrollY + s.getBoundingClientRect().top - f() + x() * ((b + 0.35) / Z.length),
      behavior: t.paused ? "instant" : "smooth"
    });
  })), h(0), t.watch(s, () => {
    if (t.paused || v()) return;
    const k = (f() - s.getBoundingClientRect().top) / x();
    h(Math.min(Z.length - 1, Math.max(0, Math.floor(k * Z.length))));
  });
}
const ne = (e) => {
  const t = Math.floor(e * 10 + 1e-3);
  return `${Math.floor(t / 600)}:${(t % 600 / 10).toFixed(1).padStart(4, "0")}`;
};
function Ne(e, t, s, o) {
  var m;
  if (typeof IntersectionObserver > "u") return;
  let a = !1, r = !1;
  const n = new IntersectionObserver((y) => {
    a = y.some((i) => i.isIntersecting && i.intersectionRatio >= 0.35), d();
  }, { threshold: 0.35, rootMargin: "-70px 0px 0px" });
  function d() {
    var y;
    r || !a || document.hidden || e.closest("[hidden]") || s.disabled || s.getAttribute("aria-pressed") === "true" || t.some((i) => i.readyState < 1 || i.error) || ((y = document.querySelector("#motion-toggle")) == null ? void 0 : y.getAttribute("aria-pressed")) !== "true" && (r = !0, n.disconnect(), o());
  }
  t.forEach((y) => {
    y.addEventListener("loadedmetadata", d), y.addEventListener("play", () => {
      r = !0, n.disconnect();
    }, { once: !0 });
  }), document.addEventListener("visibilitychange", d), (m = document.querySelector("#motion-toggle")) == null || m.addEventListener("click", () => queueMicrotask(d)), n.observe(t[0]);
}
const ze = `
  <div class="replay-video-retry" data-video-retry hidden>
    <p class="replay-note" role="status">A recording could not load.</p>
    <button class="button" type="button">Reload video</button>
  </div>`;
function De(e, t, s) {
  const o = e.querySelector("[data-video-retry]");
  function a() {
    o.hidden = !t.some((r) => r.error);
  }
  t.forEach((r) => {
    r.addEventListener("error", () => {
      s(), a();
    }), r.addEventListener("loadedmetadata", a);
  }), o.querySelector("button").addEventListener("click", () => {
    s();
    const r = String(Date.now());
    for (const n of t.filter((d) => d.error)) {
      const d = new URL(n.src);
      d.searchParams.set("reload", r), n.preload = "metadata", n.src = d.href;
    }
    a();
  }), a();
}
const ye = 208, be = 122, bt = 65, vt = 48, te = 8, kt = Array.from(
  { length: Math.ceil(be / te) },
  (e, t) => Array.from({ length: ye / te }, (s, o) => {
    const a = o * te, r = t * te, n = (t * 37 + o * 17) % 43 / 42;
    return {
      x: a,
      y: r,
      height: Math.min(te, be - r),
      delay: (1 - a / ye) * 0.26 + n * 0.18,
      driftX: 12 + n * 51,
      driftY: -14 - (t * 19 + o * 29) % 34,
      spark: (t * 3 + o * 7) % 13 === 0
    };
  })
).flat();
function Re(e, t, s) {
  const o = e.getContext("2d");
  o.clearRect(0, 0, e.width, e.height), o.fillStyle = "#7fe9d6";
  const a = (t instanceof HTMLImageElement ? t.naturalWidth : t.width) / ye, r = (t instanceof HTMLImageElement ? t.naturalHeight : t.height) / be;
  for (const n of kt) {
    const d = Math.max(0, (s - n.delay) / (1 - n.delay)), m = d * (0.55 + d * 0.45), y = Math.round(bt + n.x + n.driftX * m), i = Math.round(vt + n.y + n.driftY * m), w = 1 - 0.7 * d;
    o.globalAlpha = 1 - d, o.drawImage(t, n.x * a, n.y * r, te * a, n.height * r, y, i, Math.ceil(te * w), Math.ceil(n.height * w)), n.spark && d > 0.06 && (o.globalAlpha = (1 - d) * 0.55, o.fillRect(y, i, Math.ceil(4 * w), Math.ceil(4 * w)));
  }
  o.globalAlpha = 1;
}
const Ce = { pending: "Not yet observed", kept: "Included in model input", dropped: "Not included in model input", current: "Latest action, included in model input" };
function $t(e, t, s, o) {
  return `<section class="memory-flow-method" aria-labelledby="replay-memory-${s}">
    <header><h4 id="replay-memory-${s}">${t}</h4><span class="memory-flow-budget"></span><span class="memory-flow-count"></span></header>
    <div class="memory-flow-board" data-phase="timeline">
      <ol class="memory-flow-grid" aria-label="Sampled visual observations in action order">${e.steps.map((a) => `<li class="memory-flow-record" data-state="pending">
        <div class="memory-flow-slot"><img src="${o(a)}" width="208" height="122" alt=""><canvas width="338" height="218" aria-hidden="true" hidden></canvas></div>
        <span class="replay-memory-label">Step ${a}</span></li>`).join("")}</ol>
      <div class="memory-flow-stack" aria-hidden="true" hidden><div class="memory-flow-deck"></div></div>
    </div></section>`;
}
function St(e, t) {
  const s = e.querySelector(".memory-flow-board"), o = e.querySelector(".memory-flow-stack"), a = e.querySelector(".memory-flow-deck"), r = e.querySelector(".memory-flow-count"), n = e.querySelector(".memory-flow-budget"), d = [...e.querySelectorAll(".memory-flow-record")].map((h) => ({ element: h, image: h.querySelector("img"), canvas: h.querySelector("canvas"), state: "pending" }));
  let m = -1, y = !1, i = 0;
  function w() {
    cancelAnimationFrame(i), d.forEach(({ element: h, canvas: v }) => {
      v.hidden = !0, h.classList.remove("is-dissolving");
    });
  }
  return (h, v, f, x, k, b) => {
    if (m === h && y === x && !b) return;
    w();
    const E = s.getBoundingClientRect();
    k && (k = E.bottom > 0 && E.top < innerHeight);
    const c = t.requests[h - 1], g = [], u = [];
    if (d.forEach((p, S) => {
      const q = t.steps[S], M = (c == null ? void 0 : c.states[S]) ?? "pending", R = M === "kept" && q === v && !x ? "current" : M;
      R === "dropped" && (p.state === "kept" || p.state === "current") && p.image.naturalWidth && g.push(p), (R === "kept" || R === "current") && u.push(p), p.state = R, p.element.dataset.state = R, p.element.setAttribute("aria-label", `Action ${q} · ${Ce[R]}`), p.element.title = Ce[R];
    }), n.textContent = f === void 0 ? "—" : `${f.toLocaleString("en-US")} input tokens`, r.textContent = c ? `${c.images} / ${c.candidates} images sent · ${u.length} / ${d.length} sample cards included` : "Waiting for first request", o.hidden = !x || !u.length, x && u.length && !y) {
      const p = a.getBoundingClientRect();
      a.replaceChildren(...u.map(({ image: S }, q) => {
        const M = document.createElement("img");
        M.className = "memory-flow-layer", M.src = S.src, M.alt = "";
        const R = q - (u.length - 1) / 2;
        if (M.style.setProperty("--pile-layer", String(u.length - q)), M.style.setProperty("--pile-rest", `translate(${R * 7}px, ${R * 3}px) rotate(${R * 2}deg)`), k && p.width) {
          const j = S.getBoundingClientRect();
          M.style.setProperty("--pile-start", `translate(${j.left - p.left}px, ${j.top - p.top}px) scale(${j.width / p.width})`), M.style.setProperty("--pile-delay", `${q * 35}ms`), M.classList.add("memory-flow-layer-in");
        }
        return M;
      }));
    } else x || a.replaceChildren();
    if (s.dataset.phase = o.hidden ? "timeline" : "stack", k && !x && h > m && g.length) {
      const p = performance.now();
      for (const { element: q, canvas: M, image: R } of g)
        q.classList.add("is-dissolving"), Re(M, R, 0), M.hidden = !1;
      const S = (q) => {
        const M = (q - p) / 520;
        if (M >= 1) {
          w();
          return;
        }
        for (const { canvas: R, image: j } of g) Re(R, j, M);
        i = requestAnimationFrame(S);
      };
      i = requestAnimationFrame(S);
    }
    m = h, y = x;
  };
}
const xt = {
  input: "Input tokens",
  cached: "Cached tokens",
  latency: "Request latency"
}, wt = new Intl.NumberFormat("en", { notation: "compact", maximumFractionDigits: 1 }), qt = new Intl.NumberFormat("en"), Ke = { time: 0, requests: 0, input: 0, cached: 0, latency: 0 };
function Le(e, t = !1) {
  const s = t ? Math.floor(e * 10 + 1e-3) / 10 : Math.floor(e);
  return `${Math.floor(s / 60)}:${(s % 60).toFixed(t ? 1 : 0).padStart(t ? 4 : 2, "0")}`;
}
function Mt(e, t) {
  let s = Ke;
  return e.map((o, a) => s = {
    time: t[a],
    requests: a + 1,
    input: s.input + (o.input ?? 0),
    cached: s.cached + (o.cached ?? 0),
    latency: s.latency + (o.latency ?? 0)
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
        ${Object.entries(xt).map(([e, t]) => `<button type="button" data-log-metric="${e}">${t}</button>`).join("")}
      </div>
    </div>
  </section>`;
function We(e, t, s = "input") {
  const o = e.querySelector("canvas"), a = o.getContext("2d"), r = [...e.querySelectorAll("[data-log-metric]")], n = e.querySelector(".replay-log-plot"), d = e.querySelector(".replay-log-legend"), m = matchMedia("(prefers-reduced-motion: reduce)");
  d.innerHTML = t.map((c) => `<div style="--run-color:${c.color}"><span>${c.name}</span><strong></strong><small></small></div>`).join("");
  const y = [...d.querySelectorAll("div")].map((c) => ({
    element: c,
    value: c.querySelector("strong"),
    caption: c.querySelector("small")
  }));
  let i = s, w = s, h = 0, v, f = t.map(() => 0), x = t.map(() => !0);
  const k = Math.max(...t.map((c) => c.duration));
  function b() {
    const c = t.map((A, C) => Et(A.points, f[C]));
    if (y.forEach(({ element: A, value: C, caption: I }, T) => {
      A.hidden = !x[T];
      const F = c[T];
      A.dataset.requests = String(F.requests), A.dataset.time = f[T].toFixed(2), C.textContent = i === "latency" ? `${F.latency.toFixed(2)} s` : `${qt.format(F[i])} tokens`, I.textContent = `${F.requests} requests · ${Le(f[T], !0)}`;
    }), !a || o.clientWidth === 0) return;
    const g = o.clientWidth, u = o.clientHeight, p = window.devicePixelRatio || 1, S = [Math.round(g * p), Math.round(u * p)];
    (o.width !== S[0] || o.height !== S[1]) && (o.width = S[0], o.height = S[1]), a.setTransform(p, 0, 0, p, 0, 0), a.clearRect(0, 0, g, u);
    const q = getComputedStyle(e), M = q.getPropertyValue("--muted").trim() || "#a5a6ba", R = q.getPropertyValue("--line-strong").trim() || "#4a4d62", j = 16, H = u - 45, N = 52, G = g - 15, D = Math.max(1, ...t.map((A) => {
      var C;
      return ((C = A.points.at(-1)) == null ? void 0 : C[i]) ?? 0;
    })), V = (A) => N + (G - N) * A / k, O = (A) => H - (H - j) * A / D;
    a.font = "11px ui-monospace, monospace", a.textBaseline = "middle", a.fillStyle = M, a.strokeStyle = R, a.lineWidth = 1, a.textAlign = "right";
    for (let A = 0; A <= 4; A++) {
      const C = D * A / 4, I = O(C);
      a.beginPath(), a.moveTo(N, I), a.lineTo(G, I), a.stroke(), a.fillText(wt.format(C), N - 8, I);
    }
    a.textAlign = "center";
    const _ = g < 420 ? 2 : 4;
    for (let A = 0; A <= _; A++) {
      const C = k * A / _;
      a.fillText(Le(C), V(C), H + 14);
    }
    a.fillText("Video time", (N + G) / 2, H + 32);
    function L(A) {
      a.beginPath(), a.moveTo(V(A), j), a.lineTo(V(A), H), a.stroke();
    }
    t.forEach((A, C) => {
      if (!x[C]) return;
      const I = Math.max(0, Math.min(f[C], A.duration));
      a.strokeStyle = A.color, a.fillStyle = A.color, a.globalAlpha = 0.33, a.lineWidth = 1, a.setLineDash([3, 4]);
      for (const T of A.cuts ?? []) T <= I && L(T);
      a.setLineDash([]), a.globalAlpha = 0.65, L(I), a.globalAlpha = 1, B(A, I), a.beginPath(), a.arc(V(I), O(c[C][i]), 4, 0, 2 * Math.PI), a.fill();
    });
    function B(A, C) {
      var T, F;
      let I = 0;
      a.lineWidth = 2, a.beginPath(), a.moveTo(N, O(((T = A.points[0]) == null ? void 0 : T.time) === 0 ? A.points[0][i] : 0)), ((F = A.points[0]) == null ? void 0 : F.time) === 0 && (I = A.points[0][i]);
      for (const z of A.points) {
        if (z.time > C + 1e-3) break;
        a.lineTo(V(Math.min(z.time, C)), O(I)), I = z[i], a.lineTo(V(Math.min(z.time, C)), O(I));
      }
      a.lineTo(V(C), O(I)), a.stroke();
    }
  }
  async function E(c, g = !0) {
    var p;
    const u = ++h;
    if (w = c, v == null || v.cancel(), v = void 0, r.forEach((S) => S.setAttribute("aria-pressed", String(S.dataset.logMetric === c))), c === i || !g || m.matches || typeof n.animate != "function" || ((p = document.querySelector("#motion-toggle")) == null ? void 0 : p.getAttribute("aria-pressed")) === "true") {
      i = c, b();
      return;
    }
    try {
      if (v = n.animate([
        { opacity: 1, transform: "translateY(0)" },
        { opacity: 0, transform: "translateY(-8px)" }
      ], { duration: 120, easing: "ease-in", fill: "forwards" }), await v.finished, u !== h) return;
      i = c, b(), v.cancel(), v = n.animate([
        { opacity: 0, transform: "translateY(10px)" },
        { opacity: 1, transform: "translateY(0)" }
      ], { duration: 220, easing: "cubic-bezier(.16,1,.3,1)" }), await v.finished;
    } catch {
      if (u !== h) return;
      i = c, b();
    }
    u === h && (v == null || v.cancel(), v = void 0);
  }
  return r.forEach((c) => c.addEventListener("click", () => {
    E(c.dataset.logMetric);
  })), m.addEventListener("change", () => {
    E(w, !1);
  }), typeof ResizeObserver < "u" && new ResizeObserver(b).observe(o), E(i, !1), (c, g = x) => {
    f = c, x = g, b();
  };
}
function Et(e, t) {
  for (let s = e.length - 1; s >= 0; s--)
    if (e[s].time <= t + 1e-3) return e[s];
  return Ke;
}
const Q = ["Full History", "SKIM"], ve = new Intl.NumberFormat("en-US"), Ie = (e) => `${e.toFixed(2)} s`, ue = (e) => e === null ? "Not reported" : ve.format(e), he = (e, t) => e.requests.reduce((s, o) => s + (o[t] ?? 0), 0), ke = {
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
}, At = (e) => `${Math.floor(e / 60)}:${String(Math.floor(e % 60)).padStart(2, "0")}`;
async function Tt(e, t) {
  const { title: s, eyebrow: o, chapters: a } = ke[t], r = t.startsWith("robocasa") ? "latency" : "input", n = `./assets/replays/${t}/`, [d, m, y] = await Promise.all([fetch(`${n}episode.json`), fetch(`${n}frame-map.json`), fetch(`${n}memory.json`)]);
  if (!d.ok || !m.ok || !y.ok) throw new Error("Could not load the local replay data.");
  const i = await d.json(), w = await m.json(), h = await y.json(), v = i.runs.map((l) => w[l.mode]), f = v.map(({ fps: l, endFrames: $ }) => $[$.length - 1] / l), x = Math.max(...f), k = i.runs.reduce((l, $) => l + $.requests.length, 0), b = i.runs.map((l) => l.requests.filter(($) => $.input !== null).length), E = i.runs.some((l, $) => b[$] < l.requests.length), c = v.some((l) => l.alignment === "estimated");
  e.innerHTML = `
    <div class="replay-panel">
      <header class="experiment-case-heading"><p class="eyebrow">${o}</p>
      <h3 id="${t}-title">${s}</h3><p data-instruction></p>${i.model ? `<p class="replay-note">Model · ${i.model}</p>` : ""}</header>
      <div class="experiment-layout">
      <div class="experiment-media">
      <div class="pixel-vessels replay-sim-pair">${i.runs.map((l, $) => `<figure class="pixel-vessel pixel-vessel-${$}">
        <figcaption><span class="pixel-key" aria-hidden="true"></span><strong>${Q[$]}</strong></figcaption>
        <video muted playsinline preload="metadata" aria-label="${Q[$]} simulation recording" poster="${n}${$ === 0 ? "cover" : "nc-cover"}.webp" src="${n}${l.mode}.mp4"></video>
      </figure>`).join("")}</div>
      </div>
      <div class="experiment-log">
      ${Ve}
      </div>
      <div class="experiment-playback">
      <div class="replay-scrub"><button class="button replay-play" id="${t}-stats-play" type="button" aria-label="播放" aria-pressed="false" disabled></button><label for="${t}-time"><output id="${t}-clock">0:00.0 / ${ne(x)}</output></label><input id="${t}-time" type="range" min="0" max="${x}" step="0.05" value="0" aria-label="播放进度" disabled></div>
      <p class="replay-note" data-sync-error role="status" hidden></p>
      ${ze}
      <p class="replay-note">${c ? "Estimated video alignment. Unreported internal action frames are fitted to each recording’s length. " : ""}Requests are grouped at the end of their logged action. Setup requests appear at 0:00. Token counts and summed model request latency come from the request logs. The recordings omit model waiting time.</p>
      ${E ? `<p class="replay-note">Token usage reported: ${i.runs.map((l, $) => `${Q[$]} ${b[$]}/${l.requests.length}`).join(" · ")}. Latency includes all requests.</p>` : ""}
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
        <div class="memory-flow-methods">${i.runs.map((l, $) => $t(h[l.mode], Q[$], `${t}-${$}`, (P) => `${n}${l.mode}-obs-${P}.jpg`)).join("")}</div>
        <p class="replay-note">The token badge shows the current request. The main chart shows cumulative usage.</p>
      </section>
      <div class="replay-head replay-history"><div><p class="eyebrow">Task History</p><h3>Jump to a recorded moment</h3></div><span class="replay-tag">Full History thumbnails · shared video clock</span></div>
      <div class="replay-frames">${a.map((l, $) => `<button type="button" data-chapter="${l}" aria-pressed="${$ === 0}" disabled><img width="256" height="256" src="${n}frame-${l}.jpg" alt="" loading="lazy"><span>${l === 0 ? "Initial scene" : $ === a.length - 1 ? "Final scene" : `Checkpoint ${String($).padStart(2, "0")}`} <b>${At(l)}</b></span></button>`).join("")}</div>
      </div>
      <section aria-labelledby="${t}-request-log"><h3 id="${t}-request-log">Request data (${k} rows)</h3><div class="cost-scroll" role="region" aria-label="Request data" tabindex="0">
      <table class="cost-table"><thead><tr>${["Run", "Request", "Latest action", c ? "Estimated video time" : "Video time", "Input tokens", "Cached input", "Output tokens", "Latency"].map((l) => `<th scope="col">${l}</th>`).join("")}</tr></thead><tbody>${i.runs.map((l, $) => l.requests.map((P, Y) => `<tr><th scope="row">${Q[$]}</th><td>${Y + 1}</td><td>${P.step ?? "—"}</td><td>${P.step === null ? "Setup" : `${(v[$].endFrames[P.step] / v[$].fps).toFixed(2)} s`}</td><td>${ue(P.input)}</td><td>${ue(P.cached)}</td><td>${ue(P.output)}</td><td>${Ie(P.latency)}</td></tr>`).join("")).join("")}</tbody></table></div></section>
      <section aria-labelledby="${t}-totals-title"><h3 id="${t}-totals-title">Episode totals</h3>
      <div class="cost-scroll" role="region" aria-label="Episode totals" tabindex="0"><table class="cost-table"><thead><tr><th scope="col">Metric</th>${Q.map((l) => `<th scope="col">${l}</th>`).join("")}</tr></thead><tbody>${[
    ["Task outcome", ...i.runs.map((l) => l.success ? "Success" : "Failure")],
    ["Robot actions", ...i.runs.map((l) => l.steps)],
    ["Model requests", ...i.runs.map((l) => l.requests.length)],
    ["Total input tokens (incl. cached)", ...i.runs.map((l) => ve.format(he(l, "input")))],
    ["Total cached input tokens", ...i.runs.map((l) => ve.format(he(l, "cached")))],
    ["Summed model request latency", ...i.runs.map((l) => Ie(he(l, "latency")))],
    ...i.runs.every((l) => l.elapsed !== void 0) ? [["Total run elapsed", ...i.runs.map((l) => `${l.elapsed.toFixed(1)} s`)]] : [],
    ["Task wall-clock duration", ...i.runs.map((l) => `${l.duration.toFixed(2)} s`)]
  ].map(([l, $, P]) => `<tr><th scope="row">${l}</th><td>${$}</td><td>${P}</td></tr>`).join("")}</tbody></table></div>
      <p class="replay-note">Both runs start with the same task and seed. Totals reflect each run’s request count and usage per request.</p>
      </section>
      </div>
      </dialog>
      </div>
    </div>`, e.querySelector("[data-instruction]").textContent = i.task;
  const g = [...e.querySelectorAll("video")], u = g[f.indexOf(x)], p = [...e.querySelectorAll("[data-chapter]")], S = e.querySelector(`#${t}-time`), q = e.querySelector(`#${t}-clock`), M = e.querySelector(`#${t}-stats-play`), R = e.querySelector(".replay-information-dialog"), j = e.querySelector("[data-information-open]"), H = e.querySelector("[data-sync-error]"), N = [...e.querySelectorAll(".replay-memory .memory-flow-method")].map((l, $) => St(l, h[i.runs[$].mode])), G = window.matchMedia("(prefers-reduced-motion: reduce)"), D = document.querySelector("#motion-toggle"), V = v.map((l) => l.endFrames.map(($) => $ / l.fps)), O = i.runs.map((l, $) => l.requests.map((P) => P.step === null ? 0 : V[$][P.step])), _ = We(e.querySelector(".replay-log-chart"), i.runs.map((l, $) => ({
    name: Q[$],
    color: $ === 0 ? "#646158" : "#346b59",
    duration: f[$],
    points: Mt(l.requests, O[$])
  })), r);
  let L = 0, B = !1, A = 0;
  function C(l = !1, $ = !1) {
    S.value = String(L), q.value = `${ne(L)} / ${ne(x)}`, M.setAttribute("aria-pressed", String(B)), M.setAttribute("aria-label", B ? "暂停" : L >= x ? "重新播放" : "播放");
    const P = a.filter((Y) => Y <= L + 1e-3).length - 1;
    p.forEach((Y, re) => Y.setAttribute("aria-pressed", String(re === P))), _(f.map((Y) => Math.min(L, Y))), i.runs.forEach((Y, re) => {
      const Ae = O[re].filter((Qe) => Qe <= L + 1e-3).length, Je = L >= f[re], ae = Y.requests[Ae - 1];
      N[re](Ae, (ae == null ? void 0 : ae.step) ?? null, (ae == null ? void 0 : ae.input) ?? void 0, Je, l && !G.matches && (D == null ? void 0 : D.getAttribute("aria-pressed")) !== "true", $ || !l);
    });
  }
  function I() {
    A++, B = !1, g.forEach((l) => l.pause());
  }
  function T(l) {
    I(), L = Math.max(0, Math.min(l, x)), g.forEach(($, P) => {
      $.currentTime = Math.min(L, f[P]);
    }), C(!1, !0);
  }
  function F(l) {
    H.hidden = !1, H.textContent = l;
  }
  function z(l) {
    M.disabled = S.disabled = !l, p.forEach(($) => {
      $.disabled = !l;
    });
  }
  async function se() {
    if (B) {
      L = u.currentTime, T(L);
      return;
    }
    L >= x ? T(0) : T(L), H.hidden = !0;
    const l = A;
    B = !0, C();
    try {
      await Promise.all(g.map(($, P) => L < f[P] ? $.play() : Promise.resolve()));
    } catch {
      l === A && (I(), C(), F("Playback could not start. Try playing again."));
    }
  }
  M.addEventListener("click", () => {
    se();
  }), u.addEventListener("timeupdate", () => {
    B && (L = u.currentTime, g.forEach((l, $) => {
      l !== u && (L >= f[$] ? (l.paused || l.pause(), l.currentTime !== f[$] && (l.currentTime = f[$])) : !l.seeking && Math.abs(l.currentTime - L) > 0.15 && (l.currentTime = L));
    }), C(!0));
  }), u.addEventListener("ended", () => {
    B && (I(), L = x, C(!0, !0));
  });
  function oe() {
    if (!g.some((l) => l.readyState < 1)) {
      if (g.some((l, $) => Math.abs(l.duration - f[$]) >= 0.05)) {
        F("The recording lengths do not match the local action frame map.");
        return;
      }
      H.hidden = !0, z(!0), L > 0 && T(L);
    }
  }
  return g.forEach((l) => l.addEventListener("loadedmetadata", oe)), De(e, g, () => {
    I(), z(!1), H.hidden = !0, C();
  }), S.addEventListener("input", () => T(S.valueAsNumber)), p.forEach((l) => l.addEventListener("click", () => T(Number(l.dataset.chapter)))), j.addEventListener("click", () => {
    R.open || (R.showModal(), C(!1, !0));
  }), R.querySelector("[data-information-close]").addEventListener("click", () => R.close()), R.addEventListener("click", (l) => {
    if (l.target !== R) return;
    const $ = R.getBoundingClientRect();
    (l.clientX < $.left || l.clientX > $.right || l.clientY < $.top || l.clientY > $.bottom) && R.close();
  }), G.addEventListener("change", () => C()), D == null || D.addEventListener("click", () => {
    D.getAttribute("aria-pressed") === "true" && B && T(u.currentTime);
  }), document.addEventListener("visibilitychange", () => {
    document.hidden && B && T(u.currentTime);
  }), C(), oe(), Ne(e, g, M, se), {
    stop: () => {
      B && T(u.currentTime), R.close();
    }
  };
}
const de = [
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
], $e = ["SKIM", "Full History"], Rt = (e) => e.toLocaleString("en-US"), Ge = (e) => {
  const t = Math.round(e);
  return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, "0")}`;
}, Ue = {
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
function Ct(e) {
  const t = de.map((a) => a.cuts[e + 1] - a.cuts[e]), s = Math.max(...t), o = (a) => (a / s * 100).toFixed(4) + "%";
  return `<section class="yam-log" aria-label="Batch timing for this stage" data-yam-duration="${s}">
    <h4>Time between action batches</h4>
    ${de.map((a, r) => {
    const n = a.cuts[e], d = a.cuts[e + 1], m = a.gaps.map(({ end: y, seconds: i, still: w, from: h, to: v }, f) => {
      const x = Math.max(n, y - i), k = Math.min(d, y);
      if (k <= x) return "";
      const b = x > y - i || k < y, E = `${$e[r]} · gap ${f + 1} · ${h} → ${v} · ${i.toFixed(2)} s gap · ${w.toFixed(2)} s stationary${b ? " (partial view)" : ""}`;
      return `<i role="img" aria-label="${E}" title="${E}" style="left:${o(x - n)};width:${o(k - x)}"></i>`;
    }).join("");
    return `<div class="yam-lane">
        <span>${$e[r]}</span>
        <div class="yam-timeline">
          <div class="yam-track" style="width:${o(t[r])}"></div>
          ${m}<b data-yam-marker aria-hidden="true"></b>
        </div>
        <output aria-live="off">0:00</output>
      </div>`;
  }).join("")}
    <p class="replay-note">Colored bars show the time between action batches. The controller logged each gap’s duration. Its position in the video is approximate.</p>
  </section>`;
}
function Lt(e, t) {
  const s = Number(e.querySelector("[data-yam-duration]").dataset.yamDuration), o = [...e.querySelectorAll(".yam-lane")].map((a) => ({
    marker: a.querySelector("[data-yam-marker]"),
    time: a.querySelector("output")
  }));
  return () => o.forEach(({ marker: a, time: r }, n) => {
    const d = t[n].currentTime;
    a.style.left = `${100 * Math.min(1, d / s)}%`, r.value = Ge(d);
  });
}
const It = [
  ["Task duration (mm:ss)", "seconds"],
  ["Stationary time between batches", "idle"],
  ["Model requests", "requests"],
  ["Input tokens", "input"],
  ["Cached input tokens", "cached"],
  ["Output tokens", "output"],
  ["Total tokens", "total"],
  ["Uncached input + output", "uncachedPlusOutput"]
];
function Pe(e) {
  const t = e === "run";
  return `<table class="desk-results">
    <caption>${t ? "Recorded trials · all three stages" : "Full-task medians · 10 trials per method"}</caption>
    <thead><tr><th scope="col">Metric</th>${$e.map((s, o) => `<th scope="col">${s}${t ? " · " + String(de[o].trial).padStart(2, "0") : ""}</th>`).join("")}</tr></thead>
    <tbody>${It.map(([s, o]) => `<tr><th scope="row">${s}</th>${de.map((a) => {
    const r = a[e][o];
    return `<td>${o === "seconds" ? Ge(r) : o === "idle" ? r.toFixed(2) + " s" : Rt(r)}</td>`;
  }).join("")}</tr>`).join("")}</tbody>
  </table>`;
}
const Pt = `
  <p class="replay-note">Both recordings play at original speed. Gaps in camera capture can leave a frame on screen for about six seconds.</p>
  ${Pe("median")}
  <p class="replay-note">Task time runs from the first home-position reading to the last. Stationary time counts only the pauses within batch gaps. Total tokens include all input (including cached tokens) and output. All 20 trials passed the 40 mm endpoint check. The team did not verify where the bottles landed.</p>
  <details class="yam-details">
    <summary>View the two recorded trials</summary>
    ${Pe("run")}
    <p class="replay-note">Both trials used GPT-6 Astra. SKIM grouped the actions into 9 batches and Full History used 18. The logs give token counts for each trial as a whole.</p>
  </details>`, Ye = {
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
}, pe = {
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
  ...Ye,
  ...Ue
}, Xe = [
  { name: "SKIM", file: "nc", color: "#346b59" },
  { name: "Full History", file: "full", color: "#646158" }
], Se = [
  { name: "Grasp", image: "grasp.jpg", times: [0, 0] },
  { name: "Handoff", image: "nc.jpg", times: [14, 17] },
  { name: "Place in tray", image: "place.jpg", times: [32, 35] }
], Ft = `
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
function jt(e) {
  const t = pe[e], s = `./assets/replays/${e}/`, o = Xe.slice(0, t.durations.length), a = e === "real-robot", r = e in Ye, n = "chapter" in t, d = n ? Pt : r ? Ft : "", m = `<div class="replay-scrub"><button class="button replay-play" type="button" data-play-both aria-label="播放" aria-pressed="false" disabled></button><label for="${e}-time"><output data-replay-clock>0:00.0</output></label><input id="${e}-time" type="range" min="0" max="0" step="0.05" value="0" aria-label="播放进度" disabled></div>`;
  return `
  <div class="robot-replay-panel">
    <header class="experiment-case-heading">
      <p class="eyebrow">Real-robot replay · ${n ? "YAM · Two-bottle sorting" : r ? "Desk organization" : "Task 7"} · ${t.stage}</p>
      <h3 id="${e}-title">${t.title}</h3>
      <p>${t.description}</p>
    </header>
    <div class="experiment-layout">
    <div class="real-replay experiment-media">
      <div class="real-replay-videos${n ? " yam-videos" : ""}">
        ${o.map((i, w) => `<figure data-run-panel="${w}" ${w ? `id="${e}-full"` : ""}>
          <figcaption><strong>${i.name}${n ? w === 0 ? " v7.5.1 · Trial 02" : " · Trial 06" : ""}</strong><span>${t.durations[w]}</span></figcaption>
          <video muted playsinline preload="metadata" poster="${s}${i.file === "nc" ? "cover" : "full-cover"}.webp" aria-label="${i.name} · ${t.label}${a ? " excerpt" : " continuous recording"}" src="${s}${(r || n) && i.file === "nc" ? "skim" : i.file}.mp4"></video>
        </figure>`).join("")}
      </div>
    </div>
    ${n ? Ct(t.chapter) : r ? "" : `<div class="experiment-log">
      <div data-robot-log><p role="status">Loading request log…</p></div>
    </div>`}
    <div class="experiment-playback">
      ${n ? "" : m}
      <p class="replay-note" data-playback-error role="status" hidden>播放失败，请重试。</p>
      ${ze}
      ${d || `<p class="replay-note">${a ? "Log times are approximately aligned to the original recording. Dashed lines mark cuts. The totals include recorded requests before and between the excerpts." : "Log times are approximately aligned to the recording. Cumulative totals include requests before this chapter. Each comparison starts at the same subtask in its own run."}</p>
      <p class="replay-note" data-usage-note hidden></p>`}
      ${n ? m : ""}
      ${n ? "" : `<p class="real-replay-note">${a ? "Edited excerpts at original speed. Cuts skip intervening portions of each recording." : "Continuous chapter at original speed."}</p>`}
      ${a ? `<div class="replay-frames real-replay-cues" role="group" aria-label="Jump to an action">
        ${Se.map((i, w) => `<button type="button" aria-pressed="${w === 0}"><img src="${s}${i.image}" width="320" height="180" loading="lazy" alt=""><span>${i.name}</span></button>`).join("")}
      </div>` : ""}
    </div>
    </div>
  </div>`;
}
function Ot(e, t = "real-robot") {
  e.innerHTML = jt(t);
  const s = `./assets/replays/${t}/`, o = Xe.slice(0, pe[t].durations.length), a = [...e.querySelectorAll("video")], r = e.querySelector("[data-play-both]"), n = e.querySelector(".replay-scrub input"), d = e.querySelector("[data-replay-clock]"), m = e.querySelector("[data-playback-error]"), y = [...e.querySelectorAll(".real-replay-cues button")], i = t in Ue ? Lt(e, a) : void 0;
  let w = 0, h = 0, v;
  function f() {
    v == null || v(a.map((q) => q.currentTime));
    const u = Math.max(...a.map((q) => Number.isFinite(q.duration) ? q.duration : 0)), p = Math.max(...a.map((q) => q.currentTime));
    i == null || i(), n.max = String(u), n.value = String(p), d.value = `${ne(p)} / ${ne(u)}`;
    const S = a.every((q) => q.readyState >= 1 && !q.error);
    r.disabled = n.disabled = !S, y.forEach((q) => {
      q.disabled = !S;
    });
  }
  function x(u) {
    h = u, y.forEach((p, S) => p.setAttribute("aria-pressed", String(S === u)));
  }
  function k(u) {
    const p = a[u];
    p.preload = "metadata", p.currentTime = t === "real-robot" ? Se[h].times[u] : 0, f();
  }
  function b() {
    w++, a.forEach((u) => u.pause()), E();
  }
  y.forEach((u, p) => u.addEventListener("click", () => {
    b(), x(p), a.forEach((S, q) => k(q));
  }));
  function E() {
    const u = a.some((p) => !p.paused && !p.ended);
    r.setAttribute("aria-pressed", String(u)), r.setAttribute("aria-label", u ? "暂停" : a.every((p) => p.ended) ? "重新播放" : "播放");
  }
  async function c() {
    if (r.getAttribute("aria-pressed") === "true") {
      b();
      return;
    }
    a.every((p) => p.ended) && a.forEach((p, S) => k(S)), m.hidden = !0, r.setAttribute("aria-pressed", "true"), r.setAttribute("aria-label", "暂停");
    const u = ++w;
    try {
      await Promise.all(a.filter((p) => !p.ended).map((p) => p.play()));
    } catch {
      u === w && (b(), m.hidden = !1);
    }
    u === w && E();
  }
  r.addEventListener("click", () => {
    c();
  }), n.addEventListener("input", () => {
    const u = n.valueAsNumber;
    b(), a.forEach((p) => {
      p.currentTime = Math.min(u, p.duration);
    }), f();
  }), a.forEach((u, p) => {
    for (const S of ["play", "pause", "ended"]) u.addEventListener(S, E);
    for (const S of ["loadedmetadata", "seeking", "seeked", "ended", "error"]) u.addEventListener(S, f);
    u.addEventListener("timeupdate", () => {
      if (f(), t !== "real-robot" || p !== 0 || u.seeking) return;
      const S = Se.reduce((q, M, R) => M.times[p] <= u.currentTime ? R : q, 0);
      S !== h && x(S);
    });
  }), De(e, a, b);
  const g = e.querySelector("[data-robot-log]");
  return g && fetch(`${s}request-log.json`).then(async (u) => {
    if (!u.ok) throw new Error("Could not load robot request log");
    const p = await u.json();
    g.innerHTML = Ve, v = We(g.querySelector(".replay-log-chart"), o.map((M) => ({
      name: M.name,
      color: M.color,
      ...p.runs[M.file]
    })));
    const S = o.filter((M) => p.runs[M.file].missingUsageRequests), q = e.querySelector("[data-usage-note]");
    q.hidden = S.length === 0, q.textContent = S.map((M) => `${M.name} has ${p.runs[M.file].missingUsageRequests} earlier requests with unreported token usage.`).join(" ") + " Token totals sum reported usage. Latency includes every request.", f();
  }).catch(() => {
    g.innerHTML = '<p role="status">The request log could not load. Refresh the page to retry.</p>';
  }), document.addEventListener("visibilitychange", () => {
    document.hidden && b();
  }), f(), Ne(e, a, r, c), b;
}
const X = [
  ...Object.keys(ke).map((e) => ({
    id: e,
    kind: "Simulation",
    label: ke[e].label,
    coverSize: [256, 256]
  })),
  ...Object.keys(pe).map((e) => ({
    id: e,
    kind: "Real robot",
    label: pe[e].label,
    coverSize: e.startsWith("robot-yam-") ? [620, 440] : [640, 360]
  }))
];
function me(e) {
  var t;
  return ((t = X.map(({ id: s }, o) => ({ id: s, index: o })).sort((s, o) => o.id.length - s.id.length).find(({ id: s }) => e === s || e.startsWith(`${s}-`))) == null ? void 0 : t.index) ?? -1;
}
const Bt = `
  <section class="shell section" id="experiments" aria-labelledby="experiments-title">
    <header class="section-head">
      <p class="eyebrow">Experiments</p>
      <h2 id="experiments-title">Watch the runs</h2>
      <p class="section-intro">Compare SKIM and Full History side by side. Follow the request log where available.</p>
    </header>
    <div class="experiment-workspace">
      <aside class="experiment-playlist" aria-label="Recording playlist">
        <div class="experiment-playlist-tools">
          <output data-playlist-position aria-live="polite">1 / ${X.length}</output>
          <div class="experiment-scroll-controls" role="group" aria-label="Scroll recordings">
            <button type="button" data-playlist-scroll="-1" aria-label="Scroll to earlier recordings" aria-controls="experiment-tabs"><span aria-hidden="true">↑</span></button>
            <button type="button" data-playlist-scroll="1" aria-label="Scroll to later recordings" aria-controls="experiment-tabs"><span aria-hidden="true">↓</span></button>
          </div>
        </div>
        <div class="experiment-tabs" id="experiment-tabs" role="tablist" aria-label="Experiment recordings">
          ${X.map(({ id: e, kind: t, label: s, coverSize: [o, a] }, r) => `
            <button class="experiment-tab" id="${e}-tab" type="button" role="tab" aria-controls="${e}" aria-selected="${r === 0}" tabindex="${r === 0 ? 0 : -1}">
              <img src="./assets/replays/${e}/cover.webp" alt="" width="${o}" height="${a}" loading="lazy" decoding="async">
              <span class="experiment-tab-copy"><small>${t}</small><strong>${s}</strong></span>
              <span class="experiment-tab-icon" aria-hidden="true"></span>
            </button>`).join("")}
        </div>
      </aside>
      <div class="experiment-stage">
        ${X.map(({ id: e, label: t, kind: s }, o) => `<div class="experiment-panel${s === "Simulation" ? " recorded-replay" : ""}" id="${e}" role="tabpanel" aria-labelledby="${e}-tab"${o ? " hidden" : ""} tabindex="0">
          <p data-replay-loading role="status">Loading ${t} recording…</p>
        </div>`).join("")}
      </div>
    </div>
  </section>`;
function Ht(e, t) {
  const s = e.querySelector(".experiment-tabs"), o = X.map(({ id: c }) => e.querySelector(`#${c}-tab`)), a = X.map(({ id: c }) => e.querySelector(`#${c}`)), r = a.map(() => {
  }), n = a.map(() => !1), d = e.querySelector("[data-playlist-position]"), m = [...e.querySelectorAll("[data-playlist-scroll]")], y = matchMedia("(min-width: 820px)"), i = matchMedia("(prefers-reduced-motion: reduce)");
  let w = 0;
  function h() {
    const c = y.matches ? s.scrollTop : s.scrollLeft, g = y.matches ? s.scrollHeight - s.clientHeight : s.scrollWidth - s.clientWidth;
    m[0].disabled = c <= 1, m[1].disabled = c >= g - 1;
  }
  function v() {
    const c = s.getBoundingClientRect(), g = o[w].getBoundingClientRect(), u = y.matches ? g.top - c.top : g.left - c.left, p = y.matches ? g.bottom - c.bottom : g.right - c.right;
    if (u >= 2 && p <= -2) return;
    if (y.matches) {
      const q = parseFloat(getComputedStyle(s).rowGap) || 0, M = g.height + q, R = Math.max(1, Math.floor((s.clientHeight - 6 + q) / M)), j = u < 3 ? w : w - R + 1;
      s.scrollTo({ top: Math.max(0, j * M), behavior: "instant" });
      return;
    }
    const S = u < 3 ? u - 3 : p + 3;
    s.scrollBy({
      left: S,
      behavior: "instant"
    });
  }
  function f() {
    const c = parseFloat(getComputedStyle(s).rowGap) || 0;
    s.style.setProperty("--playlist-height", `${o[0].getBoundingClientRect().height * 4 + c * 3 + 6}px`), s.setAttribute("aria-orientation", y.matches ? "vertical" : "horizontal"), h(), v();
  }
  y.addEventListener("change", f), new ResizeObserver(f).observe(o[0]), s.addEventListener("scroll", h, { passive: !0 }), m.forEach((c) => c.addEventListener("click", () => {
    const g = Number(c.dataset.playlistScroll), u = parseFloat(getComputedStyle(s).rowGap) || 0, p = o[0].getBoundingClientRect().height + u, S = Math.max(1, Math.floor((s.clientHeight - 6 + u) / p));
    s.scrollBy({
      top: y.matches ? g * p * S : 0,
      left: y.matches ? 0 : g * s.clientWidth,
      behavior: i.matches ? "instant" : "smooth"
    });
  }));
  function x(c) {
    if (n[c]) return;
    n[c] = !0;
    const g = X[c], u = a[c];
    if (g.kind === "Real robot") {
      r[c] = Ot(u, g.id);
      return;
    }
    Tt(u, g.id).then(({ stop: p }) => {
      r[c] = p, w !== c && p(), me(location.hash.slice(1)) === c && t();
    }).catch(() => {
      n[c] = !1, u.innerHTML = `<p role="status">The ${g.label} recording could not load.</p><button class="button" type="button">Retry loading</button>`, u.querySelector("button").addEventListener("click", () => x(c));
    });
  }
  function k(c) {
    var g;
    c !== w && ((g = r[w]) == null || g.call(r)), w = c, a.forEach((u, p) => {
      u.hidden = p !== c;
    }), o.forEach((u, p) => {
      u.setAttribute("aria-selected", String(p === c)), u.tabIndex = p === c ? 0 : -1;
    }), d.value = `${c + 1} / ${X.length}`, x(c), requestAnimationFrame(v);
  }
  o.forEach((c, g) => {
    function u(p) {
      k(p), history.replaceState(null, "", `#${X[p].id}`);
    }
    c.addEventListener("click", () => u(g)), c.addEventListener("keydown", (p) => {
      const S = p.key, q = y.matches ? "ArrowDown" : "ArrowRight", M = y.matches ? "ArrowUp" : "ArrowLeft";
      if (![q, M, "Home", "End"].includes(S)) return;
      p.preventDefault();
      const R = S === "Home" ? 0 : S === "End" ? o.length - 1 : (g + (S === q ? 1 : -1) + o.length) % o.length;
      u(R), o[R].focus({ preventScroll: !0 });
    });
  });
  function b(c) {
    const g = me(c);
    g >= 0 && k(g);
  }
  const E = me(location.hash.slice(1));
  return k(Math.max(0, E)), f(), b;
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
], xe = _e.flatMap((e) => e.results), Nt = new Intl.NumberFormat("en-US", {
  signDisplay: "always",
  minimumFractionDigits: 1,
  maximumFractionDigits: 1
});
function ge(e) {
  const t = xe.reduce((s, o) => {
    const [a, r] = o[e], n = Number(r) - Number(a);
    return s + (e === 1 ? n : n / Number(a) * 100);
  }, 0) / xe.length;
  return `${Nt.format(t).replace("-", "−")}${e === 1 ? " pp" : "%"}`;
}
const zt = {
  title: "Simulation",
  numbers: [
    [ge(2), "Input tokens"],
    [ge(3), "Latency"],
    [ge(1), "Success rate"]
  ],
  note: `Equal-weight averages of per-setting changes for SKIM-Zero vs. Full History across all ${xe.length} settings in Table 1.`
}, fe = ["Success rate (%)", "Input tokens (k)", "Wall-clock latency (s)"];
function Dt([e, t, s], o) {
  const a = o === 0 ? Number(t) - Number(e) : Number(e) - Number(t);
  return `<td>${a <= 0 ? `<strong>${e}</strong>` : e}</td>
    <td class="simulation-skim">${a >= 0 ? `<strong>${t}</strong>` : t}${s ? `<small class="simulation-change${a < 0 ? " is-decrease" : ""}">${s}</small>` : ""}</td>`;
}
const Kt = `
  <section id="table-1" class="simulation-results" aria-labelledby="table-1-title">
    <h3 id="table-1-title">Table 1. Simulation results</h3>
    <p id="table-1-note">Success rates use all valid episodes. Input tokens and wall-clock latency are averaged over matched successful episodes. Success differences are in percentage points (pp).</p>
    <a class="simulation-replay-link" href="#libero">Watch replays with synchronized logs ↑</a>
    <p class="simulation-scroll-hint">Scroll horizontally to see all metrics.</p>
    <div class="simulation-table-scroll" role="region" aria-labelledby="table-1-title" tabindex="0">
      <table class="simulation-table" aria-labelledby="table-1-title" aria-describedby="table-1-note">
        <colgroup></colgroup>
        ${fe.map(() => '<colgroup span="2"></colgroup>').join("")}
        <thead>
          <tr><th scope="col" rowspan="2">Paradigm</th>${fe.map((e) => `<th scope="colgroup" colspan="2">${e}</th>`).join("")}</tr>
          <tr>${fe.map(() => '<th scope="col">Full History</th><th scope="col" class="simulation-skim">SKIM-Zero</th>').join("")}</tr>
        </thead>
        ${_e.map(({ benchmark: e, name: t, results: s }) => `<tbody>
          <tr class="simulation-suite"><th scope="rowgroup" colspan="7"><span class="simulation-suite-label"><strong>${e}</strong> · ${t}</span></th></tr>
          ${s.map(([o, ...a]) => `<tr><th scope="row">${o}</th>${a.map(Dt).join("")}</tr>`).join("")}
        </tbody>`).join("")}
      </table>
    </div>
  </section>`, Me = (e, t = 0, s = 1) => Math.max(t, Math.min(s, e)), Vt = (e) => {
  const t = Me(e);
  return t * t * (3 - 2 * t);
};
function Wt(e) {
  var v;
  const t = matchMedia("(prefers-reduced-motion: reduce)"), s = e.querySelector("#motion-toggle"), o = /* @__PURE__ */ new Map();
  let a = !1, r = 0, n = 0, d = 0;
  function m(f) {
    r = 0;
    const x = n ? Math.min(0.08, (f - n) / 1e3) : 0;
    if (n && f - n < 32 && !y()) {
      r = requestAnimationFrame(m);
      return;
    }
    n = f, y() || (d += x), o.forEach((k) => {
      k.visible && k.draw(d, y() ? 0 : x);
    }), !y() && [...o.values()].some((k) => k.visible) && (r = requestAnimationFrame(m));
  }
  function y() {
    return a || t.matches || document.hidden || !h;
  }
  function i() {
    r || (n = 0, r = requestAnimationFrame(m));
  }
  function w() {
    e.dataset.motion = y() ? "paused" : "running", s.textContent = a ? "Resume motion" : t.matches || !h ? "Motion reduced" : "Pause motion", s.setAttribute("aria-pressed", String(a || t.matches || !h)), s.disabled = t.matches || !h, i();
  }
  const h = typeof IntersectionObserver > "u" ? null : new IntersectionObserver((f) => {
    f.forEach((x) => {
      const k = o.get(x.target);
      k && (k.visible = x.isIntersecting);
    }), i();
  }, { rootMargin: "60px 0px" });
  return s.addEventListener("click", () => {
    a = !a, w();
  }), (v = t.addEventListener) == null || v.call(t, "change", w), document.addEventListener("visibilitychange", w), w(), {
    get reduced() {
      return t.matches || !h;
    },
    get paused() {
      return y();
    },
    refresh: i,
    watch(f, x) {
      o.set(f, { draw: x, visible: !h }), h == null || h.observe(f), x(d, 0);
    }
  };
}
function Gt(e, t) {
  const s = (o) => {
    const a = Math.sin(o * 127.1 + 311.7) * 43758.5453;
    return a - Math.floor(a);
  };
  ["context", "results"].forEach((o) => {
    const a = e.querySelector(`#${o} .section-head`), r = document.createElement("canvas");
    r.width = 360, r.height = 240, r.className = "particle-glyph", r.setAttribute("aria-hidden", "true"), a.append(r), a.classList.add("has-glyph");
    const n = document.createElement("canvas");
    n.width = 60, n.height = 40;
    const d = n.getContext("2d");
    d.strokeStyle = "#fff", d.fillStyle = "#fff", d.lineWidth = 2, [10, 23, 36, 49].forEach((v, f) => d.fillRect(v, 32 - (f + 1) * 6, 6, (f + 1) * 6)), d.fillRect(7, 34, 50, 1);
    const m = d.getImageData(0, 0, 60, 40).data, y = [];
    for (let v = 0; v < 40; v++) for (let f = 0; f < 60; f++) {
      if (m[(v * 60 + f) * 4 + 3] < 100) continue;
      const x = v * 60 + f, k = Math.sqrt(-2 * Math.log(Math.max(1e-4, s(x + 1)))) * 90, b = s(x + 2) * Math.PI * 2;
      y.push({ x: f * 6, y: v * 6, x0: 180 + Math.cos(b) * k, y0: 120 + Math.sin(b) * k, delay: s(x + 3) * 0.24 });
    }
    const i = r.getContext("2d"), w = getComputedStyle(a).getPropertyValue("--ink").trim() || "#eef0ff";
    let h = 0;
    t.watch(a, (v, f) => {
      const x = r.getBoundingClientRect().top, k = t.reduced ? 1 : Me((innerHeight * 0.95 - x) / Math.max(1, innerHeight * 0.6));
      h += (k - h) * (f ? 1 - Math.exp(-f / 0.14) : 1), i.clearRect(0, 0, 360, 240), i.fillStyle = w;
      for (let b = 0; b < 180; b++) {
        const E = s(b + Math.floor(v * 2) * 53);
        E < 0.65 || (i.globalAlpha = (0.08 + E * 0.1) * (1 - h * 0.6), i.fillRect(Math.floor(s(b) * 60) * 6, Math.floor(s(b + 9) * 40) * 6, 3, 3));
      }
      y.forEach((b, E) => {
        const c = Vt((h - b.delay) / (1 - b.delay)), g = b.x0 + (b.x - b.x0) * c, u = b.y0 + (b.y - b.y0) * c;
        i.fillStyle = E % 11 === 0 ? "#0f9d87" : w, i.globalAlpha = 0.35 + c * 0.6, i.fillRect(g, u, 1.5 + c * 2, 1.5 + c * 2), c > 0 && c < 0.95 && (i.strokeStyle = "#0f9d87", i.globalAlpha = 0.1 * Math.sin(c * Math.PI), i.beginPath(), i.moveTo(b.x0, b.y0), i.lineTo(g, u), i.stroke());
      }), i.globalAlpha = 1, r.dataset.progress = h.toFixed(2);
    });
  });
}
function Ut(e, t) {
  if (typeof IntersectionObserver > "u") return;
  const s = new IntersectionObserver((o) => o.forEach((a) => {
    a.isIntersecting && (a.target.classList.add("is-revealed"), s.unobserve(a.target), a.target.matches(".results") && a.target.querySelectorAll("dd").forEach((r) => {
      const n = r.textContent, d = n.match(/^([−+]?)(\d+(?:\.\d+)?)(.*)$/);
      if (!d || n.includes("→") || t.reduced || t.paused) return;
      const m = performance.now(), y = d[2].includes(".") ? 1 : 0;
      function i(w) {
        const h = t.paused ? 1 : Me((w - m) / 1100);
        r.textContent = d[1] + (Number(d[2]) * (1 - Math.pow(1 - h, 3))).toFixed(y) + d[3], h < 1 ? requestAnimationFrame(i) : r.textContent = n;
      }
      requestAnimationFrame(i);
    }));
  }), { threshold: 0.16 });
  e.querySelectorAll(".section-head h2, .results").forEach((o) => {
    if (o.matches("h2")) {
      const a = o.textContent.match(/[^.]+\.?/g) ?? [];
      o.textContent = "", a.forEach((r, n) => {
        const d = document.createElement("span");
        d.className = "reveal-line";
        const m = document.createElement("span");
        m.textContent = r.trim() + " ", m.style.setProperty("--line-index", String(n)), d.append(m), o.append(d);
      });
    }
    o.classList.add("scroll-reveal"), s.observe(o);
  });
}
function Yt(e) {
  const t = Wt(e);
  ct(e, t), Gt(e, t), yt(e, t), Ut(e, t);
}
const Fe = (e) => e.replace(/[&<>]/g, (t) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" })[t]);
function Xt(e) {
  e.classList.add("openers-c");
  const t = [];
  e.querySelectorAll(".section-head").forEach((r) => {
    const n = r.closest("section"), d = r.querySelector(".eyebrow"), m = r.querySelector("h2");
    if (!n || !m) return;
    const y = m.textContent.replace(/\s+/g, " ").trim(), [i, w = ""] = d ? d.textContent.split("·").map((v) => v.trim()) : [y], h = document.createElement("div");
    h.className = "opener-side", h.innerHTML = `<b>${Fe(i)}</b>${w ? `<small>${Fe(w)}</small>` : ""}<i class="opener-track" aria-hidden="true"><i></i></i>`, d ? d.replaceWith(h) : (r.prepend(h), m.classList.add("opener-hidden")), r.parentElement === n && n.classList.add("opener-grid"), t.push({ section: n, line: h.querySelector(".opener-track > i") });
  });
  let s = 0;
  const o = () => {
    s = 0;
    for (const { section: r, line: n } of t) {
      const d = r.getBoundingClientRect(), m = Math.min(1, Math.max(0, (innerHeight * 0.35 - d.top) / Math.max(1, d.height - innerHeight * 0.5)));
      n.style.transform = `scaleY(${m.toFixed(4)})`;
    }
  }, a = () => {
    s || (s = requestAnimationFrame(o));
  };
  addEventListener("scroll", a, { passive: !0 }), addEventListener("resize", a), o();
}
function _t(e) {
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
    e.querySelectorAll(o).forEach((r, n) => {
      var d;
      r.getBoundingClientRect().top < innerHeight || (r.classList.add("enter", `enter-${a}`), (d = r.parentElement) != null && d.classList.contains("grid") && r.style.setProperty("--enter-delay", `${n * 90}ms`), s.observe(r));
    });
}
const K = document.querySelector("#app");
if (!K) throw new Error("Missing #app root element.");
const Zt = [
  zt,
  { title: "Real world", numbers: [["−71.9%", "Input tokens"], ["−52.5%", "Latency"], ["69.7% → 85.0%", "Success rate"]] }
], Jt = {
  tokens: { label: "Input tokens", values: [20.1, 4.3], unit: "M", reduction: "78.6%" },
  latency: { label: "Latency", values: [81.7, 20.2], unit: " min", reduction: "75.3%" }
};
K.innerHTML = `
  <header class="content-nav"><div class="shell header">
    <a class="wordmark" href="#top">SKIM<span>.</span></a>
    <nav aria-label="Project sections">
      <a href="#glance">Abstraction</a><a href="#method">Method</a><a href="#experiments">Experiments</a><a href="#results">Results</a>
    </nav>
    <button class="motion-toggle" id="motion-toggle" type="button" aria-pressed="false">Pause motion</button>
  </div></header>
  <section class="shell section" id="glance" aria-labelledby="glance-title">
    <header class="section-head"><p class="eyebrow">Abstraction · Request by request</p><h2 id="glance-title">What belongs in the next request?</h2><p class="section-intro">One growing history, three ways to build the next request.</p></header>
    ${lt}
  </section>
  <section class="shell section" id="method">
    ${ft}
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
  ${Bt}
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
    <div class="grid two">${Zt.map((e) => `
      <article class="panel results"><h3>${e.title}</h3>
        <dl>${e.numbers.map(([t, s]) => `<div><dt>${s}</dt><dd>${t}</dd></div>`).join("")}</dl>
        ${e.note ? `<p>${e.note}</p>` : ""}
      </article>`).join("")}
    </div>
    ${Kt}
    <details class="paper-results"><summary>Adaptive retention · Paper Table II</summary>
      <p>On in-distribution LIBERO-10 tasks, SKIM-Adapt matches the high-coverage preset’s 100% success (331.57k → 277.54k input tokens; 234.13 → 174.34 s). Out of distribution, the corresponding comparison is 66.67% → 62.96% success, 287.96k → 255.54k input tokens, and 250.25 → 241.91 s.</p>
    </details>
  </section>
  <div class="shell citation" id="citation"><h3>BibTeX</h3><p>Camera-ready citation pending.</p></div>
  <footer class="shell footer"><a class="wordmark" href="#top">SKIM<span>.</span></a><a href="#top">Back to top ↑</a></footer>
`;
Yt(K);
Xt(K);
_t(K);
const Qt = K.querySelector("#comparison");
function Ze(e) {
  const { label: t, values: s, unit: o, reduction: a } = Jt[e];
  Qt.innerHTML = `
    <p class="chart-summary"><strong>${a} lower</strong> <span>${t.toLowerCase()} with SKIM</span></p>
    ${s.map((r, n) => `
      <div class="bar-row">
        <span>${n === 0 ? "Full History" : "SKIM"}</span><strong>${r.toFixed(1)}${o}</strong>
        <div class="track" aria-hidden="true"><div class="bar ${n === 1 ? "skim-bar" : ""}" style="width:${r / Math.max(...s) * 100}%"></div></div>
      </div>`).join("")}`;
}
const je = K.querySelectorAll("[data-metric]");
je.forEach((e) => e.addEventListener("click", () => {
  je.forEach((t) => t.setAttribute("aria-pressed", String(t === e))), Ze(e.dataset.metric === "latency" ? "latency" : "tokens");
}));
const ea = Ht(K, Ee);
Ze("tokens");
function Ee() {
  var o, a;
  const e = location.hash.slice(1);
  ea(e);
  const t = document.getElementById(e);
  if (!t || !(K != null && K.contains(t))) return;
  const s = t.closest(".replay-information-dialog");
  s && !s.open && ((a = (o = s.parentElement) == null ? void 0 : o.querySelector("[data-information-open]")) == null || a.click());
  for (let r = t.parentElement; r && r !== K; r = r.parentElement)
    r instanceof HTMLDetailsElement && (r.open = !0);
  requestAnimationFrame(() => t.scrollIntoView({ behavior: "instant" }));
}
Ee();
window.addEventListener("hashchange", Ee);
