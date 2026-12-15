const St = ["Vision", "Plan", "Action", "Experience"], Mt = [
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
function At([e, , t, a = 0, o = 0]) {
  return e === "Vision" || e === "Action" ? (t + a) / 2 : e === "Plan" ? (t + a + t * o) / 3 : t;
}
const Ae = Mt.map((e, t) => ({ id: t, modality: e[0], title: e[1], value: At(e) })), Et = 0.6;
function ot(e, t = Et) {
  const a = /* @__PURE__ */ new Set();
  for (const o of St) {
    const r = e.filter((d) => d.modality === o).sort((d, h) => h.value - d.value || h.id - d.id), s = r.reduce((d, h) => d + h.value, 0);
    let i = 0;
    for (const d of r)
      if (a.add(d.id), i += d.value, t < 1 && s > 0 && i >= s * t) break;
  }
  return a;
}
const st = 4, qt = 0.85, Xe = 0.9, Lt = 1.6, ke = 3.4, Rt = 2.6, rt = [
  { name: "Full", pick: (e) => new Set(e.map((t) => t.id)) },
  { name: "Sliding window", pick: (e) => new Set(e.slice(-st).map((t) => t.id)) },
  { name: "SKIM", pick: (e) => ot(e) }
], Ct = Ae.length, Pt = `<div class="panel request-demo" data-playing="false">
  <div class="glance-steps" aria-hidden="true">${me.map((e, t) => `<i data-step="${t}"></i>`).join("")}<button class="glance-replay" type="button" data-request-replay aria-label="Replay">↻</button></div>
  <div class="glance-rows">${rt.map((e, t) => `
    <div class="glance-row" data-row="${t}">
      <span class="glance-name">${e.name}</span>
      <ol class="glance-track" aria-label="${e.name}: records in original order">${Ae.map((a) => `<li data-id="${a.id}" data-state="none"${a.value >= qt ? ' data-key="true"' : ""} title="${a.id + 1} · ${a.modality} · ${a.title}"></li>`).join("")}</ol>
      <span class="glance-size"><i style="--k:0"></i><b data-count>0</b></span>
    </div>`).join("")}
  </div>
  <div class="glance-legend" aria-hidden="true"><span><i class="kept"></i>sent</span><span><i class="dropped"></i>left out</span><span><i class="key"></i>high score</span></div>
  <p class="glance-status" data-request-status role="status" aria-live="polite" aria-atomic="true"></p>
</div>`;
function Tt(e, t) {
  const a = e.querySelector(".request-demo"), o = [...a.querySelectorAll(".glance-row")], r = o.map((m) => [...m.querySelectorAll("li")]), s = [...a.querySelectorAll("[data-step]")], i = a.querySelector("[data-request-status]");
  let d = 0, h = 0, u = "";
  function n() {
    var k;
    const m = me[d].end, f = ((k = me[d - 1]) == null ? void 0 : k.end) ?? 0, c = h >= Xe ? m : f + Math.min(m - f, Math.floor(h / Xe * (m - f + 1))), p = h >= Lt, b = `${d}-${c}-${p}`;
    if (b === u) return;
    u = b;
    const S = Ae.slice(0, m);
    s.forEach((v, l) => v.dataset.on = String(l <= d)), rt.forEach((v, l) => {
      const $ = v.pick(p ? S : Ae.slice(0, f));
      r[l].forEach((x, M) => {
        const L = M >= c ? "none" : !p && M >= f ? "new" : $.has(M) ? "kept" : "dropped";
        x.dataset.state !== L && (x.style.setProperty("--d", `${p && M < m ? M * 28 : 0}ms`), x.dataset.state = L);
      });
      const w = $.size;
      o[l].querySelector(".glance-size i").style.setProperty("--k", String(w / Ct)), o[l].querySelector("[data-count]").textContent = String(w);
    }), p && (i.textContent = `Request ${d + 1} of ${me.length}: Full sends ${S.length} records, sliding window ${Math.min(st, S.length)}, SKIM ${ot(S).size}.`);
  }
  const g = () => {
    d = me.length - 1, h = ke, n();
  };
  a.querySelector("[data-request-replay]").addEventListener("click", () => {
    d = 0, h = 0, u = "", n(), t.refresh();
  }), t.reduced ? g() : n(), t.watch(a, (m, f) => {
    if (t.reduced) {
      (h < ke || d < me.length - 1) && g();
      return;
    }
    if (!f) return;
    h += f;
    const c = d === me.length - 1;
    h >= (c ? ke + Rt : ke) && (d = c ? 0 : d + 1, h = 0), a.dataset.playing = "true", n();
  });
}
const we = [
  ["History", "One task creates a mixed history.", "Views, plans, actions, results and experience accumulate over time. These five numbered views come from the Dual-Franka recording."],
  ["Score", "Score records within each modality.", "This image example gives frame 03 a relevance score of 0.90 and a novelty score of 0.70. Their equal-weight mean is 0.80."],
  ["Select", "Stop when cumulative coverage reaches ρ.", "This example isolates image selection. SKIM applies the same coverage rule separately to each modality. Adjust ρ to see which frames enter the request."],
  ["Render", "Rebuild the next request in time order.", "Keep the stable prefix first, restore selected records to their original order, then append the full current observation."],
  ["Repeat", "Feed the action result back into history.", "The agent acts on the compact request. The illustrative policy trace raises retention during recovery, then returns to routine levels."]
], We = [{ id: 1, value: 0.43 }, { id: 2, value: 0.88 }, { id: 3, value: 0.8 }, { id: 4, value: 0.17 }, { id: 5, value: 0.78 }], xe = [...We].sort((e, t) => t.value - e.value), ie = We.reduce((e, t) => e + t.value, 0), pe = (e) => "./assets/method-robot/" + e, ne = (e) => String(e).padStart(2, "0"), It = We.map((e, t) => '<figure class="method-history-frame" style="--order:' + t + '"><img src="' + pe("rank-" + (e.id - 1) + ".jpg") + '" width="258" height="142" loading="lazy" decoding="async" alt="Frame ' + ne(e.id) + ' from the robot recording"><figcaption><b>Frame ' + ne(e.id) + "</b></figcaption></figure>").join(""), Ft = xe.map((e, t) => '<figure class="method-rank-card" data-image-id="' + e.id + '"><small>' + ne(t + 1) + " · frame " + ne(e.id) + '</small><img src="' + pe("rank-" + (e.id - 1) + ".jpg") + '" width="258" height="142" loading="lazy" decoding="async" alt="Frame ' + ne(e.id) + ' in score order"><figcaption><b>' + e.value.toFixed(2) + "</b><small data-selection-mark></small></figcaption></figure>").join(""), Ke = [34, 36, 32, 36, 89, 90, 84, 65, 39, 35, 34, 33], Nt = Ke.map((e, t) => 32 + t * 47 + "," + (148 - e * 1.12)).join(" "), jt = Ke.map((e, t) => '<circle cx="' + (32 + t * 47) + '" cy="' + (148 - e * 1.12) + '" r="3" class="method-policy-point"></circle>').join(""), Ot = Ke.map((e, t) => {
  const a = Math.max(1, xe.findIndex((r, s) => xe.slice(0, s + 1).reduce((i, d) => i + d.value, 0) / ie >= e / 100) + 1), o = 55 + t * 42;
  return [0, 1, 2, 3, 4].filter((r) => r < a).map((r) => '<rect x="' + o + '" y="' + (195 - r * 6) + '" width="18" height="4" rx="2" class="method-policy-stack"' + (e >= 80 ? ' data-high-retention="true"' : "") + "></rect>").join("");
}).join(""), Ht = (e) => '<li class="method-request-record" data-history-id="' + e.id + '" style="--order:' + e.id + '"><span class="method-request-frame-id">' + ne(e.id) + '</span><img src="' + pe("rank-" + (e.id - 1) + ".jpg") + '" width="92" height="51" alt="" aria-hidden="true"><small>IMAGE</small><strong>' + (e.id === 2 ? "Grip begins" : e.id === 3 ? "Package placed" : e.id === 5 ? "Table check" : "Image history") + "</strong></li>", Bt = [
  '<div class="method-scroll" data-method-scroll><div class="method-sticky">',
  '<div class="method-story"><header class="method-heading"><p class="eyebrow">Method · A real-robot visual example</p><h2>From mixed history to the next request.</h2></header>',
  '<nav class="method-step-nav" aria-label="Method process steps"><ol>',
  we.map((e, t) => '<li><button type="button" data-method-step="' + t + '" aria-current="' + (t === 0 ? "step" : "false") + '"><span>' + ne(t + 1) + "</span>" + e[0] + "</button></li>").join(""),
  '</ol></nav><div class="method-step-copy" aria-live="polite" aria-atomic="true"><h3 data-method-title>' + we[0][1] + "</h3><p data-method-detail>" + we[0][2] + "</p></div></div>",
  '<section class="method-process" data-method-process data-stage="0" aria-label="Illustrative SKIM method process">',
  '<header class="method-process-head"><span>DUAL-FRANKA · ARRANGE OBJECTS</span><span data-method-counter>01 / 05</span></header>',
  '<section class="method-visual" data-method-visual="0" aria-label="Mixed history"><header><strong>Image history</strong><small>Five frames · original time order</small></header><div class="method-history-frames">' + It + "</div>",
  '<div class="method-history-records"><article><small>TEXT PLAN</small><strong>Place the remaining items in the bin</strong></article><article><small>ACTION + RESULT</small><strong>grasp(item) → grip slipped</strong></article><article><small>EXPERIENCE</small><strong>Thin packages need a centered grip</strong></article></div></section>',
  '<section class="method-visual" data-method-visual="1" aria-label="Image relevance and novelty scores" hidden><div class="method-score-layout">',
  '<figure><div class="method-score-pair"><img src="' + pe("rank-1.jpg") + '" alt="Frame 02 before placement"><span aria-hidden="true">→</span><img src="' + pe("focus.jpg") + '" alt="Frame 03 after placement"></div><figcaption><span>02</span><span>03 · selected example</span></figcaption></figure>',
  '<div class="method-score-signals"><div class="method-score-signal" style="--score-color:#a34832"><header><strong>Task relevance</strong><b>0.90</b></header><div><i style="--score:90%"></i></div><p>Does this view help with the current goal?</p></div>',
  '<div class="method-score-signal" style="--score-color:#346b59"><header><strong>Novelty</strong><b>0.70</b></header><div><i style="--score:70%"></i></div><p>What changed since earlier views?</p></div>',
  '<div class="method-score-equation"><span>(0.90 + 0.70) / 2</span><strong>= 0.80</strong></div><small>Equal-weight image-score example</small></div></div></section>',
  '<section class="method-visual" data-method-visual="2" aria-label="Interactive cumulative image coverage" hidden>',
  '<header><strong>Image modality · ranked by score</strong><small>Bars · share of score total &nbsp; Line · cumulative coverage</small></header><div class="method-ranked-images">' + Ft + "</div>",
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
  '<figure class="method-current-observation"><figcaption><span>Current observation</span><small>Appended last · not filtered with history</small></figcaption><img src="' + pe("now.jpg") + '" width="854" height="478" loading="lazy" decoding="async" alt="Current view of the items and robot arms"></figure></section>',
  '<section class="method-visual" hidden data-method-visual="4" aria-label="Adaptive retention and robot feedback"><div class="method-repeat-layout">',
  '<figure class="method-policy-chart"><header><strong>Retention policy</strong><small>Illustrative task stages</small></header><svg viewBox="0 0 560 200" role="img" aria-label="Illustrative adaptive threshold rises during recovery">',
  '<line x1="32" y1="148" x2="548" y2="148" class="method-chart-axis"></line><line x1="32" y1="28" x2="32" y2="148" class="method-chart-axis"></line>',
  '<line x1="32" y1="82" x2="548" y2="82" class="method-policy-fixed"></line><text x="34" y="75" class="method-chart-threshold-label">SKIM-Zero · preset ρ</text>',
  '<polyline points="' + Nt + '" class="method-policy-adaptive"></polyline>' + jt + '<text x="207" y="27" class="method-policy-event">Slip → recovery</text><text x="520" y="170" text-anchor="end" class="method-chart-axis-label">Task progress</text>' + Ot + "</svg><figcaption>Keep more history during recovery. Reduce retention after the task returns to routine.</figcaption></figure>",
  '<figure class="method-repeat-video"><video controls playsinline preload="none" poster="' + pe("late.jpg") + '"><source src="' + pe("end.webm") + '" type="video/webm">Video playback is unavailable.</video><figcaption><span>Robot feedback</span><strong>9 / 12 → 10 / 12 objects placed</strong></figcaption></figure></div>',
  '<div class="method-loop-result"><span aria-hidden="true">↩</span><strong>Action + result + new observation → next history</strong></div></section>',
  '<p class="method-process-note">Robot images and the video clip come from the recording. Frame scores, history records and policy trace are illustrative.</p></section></div></div>'
].join("");
function zt(e) {
  const t = e.querySelector("[data-method-scroll]"), a = (f) => t.querySelector(f), o = t.querySelector("video"), r = a("[data-method-process]"), s = [...t.querySelectorAll("[data-method-step]")], i = [...t.querySelectorAll("[data-method-visual]")], d = a("[data-method-coverage]");
  let h = -1;
  function u(f) {
    const c = [];
    let p = 0;
    for (const b of xe)
      if (c.push(b), p += b.value, p / ie >= f / 100) break;
    return { chosen: c, mass: p };
  }
  function n() {
    const f = Number(d.value), c = u(f), { chosen: p, mass: b } = c, S = new Set(p.map((D) => D.id)), k = [...p].sort((D, P) => D.id - P.id);
    a("[data-threshold-output]").textContent = f + "%", d.setAttribute("aria-valuetext", f + "% coverage"), a("[data-selection-result]").textContent = "Keep " + p.length + " of 5 frames · " + (b / ie * 100).toFixed(1) + "% coverage";
    const v = p.length === 1 ? 0 : (b - p[p.length - 1].value) / ie * 100;
    a("[data-selection-minimum]").textContent = "One fewer · " + v.toFixed(1) + "% < " + f + "%", a("[data-selection-math]").textContent = b.toFixed(2) + " / " + ie.toFixed(2) + " = " + (b / ie * 100).toFixed(1) + "%", a("[data-request-frame-order]").textContent = k.map((D) => ne(D.id)).join(" → "), t.querySelectorAll("[data-image-id]").forEach((D) => {
      const P = S.has(Number(D.dataset.imageId));
      D.dataset.selected = String(P), D.querySelector("[data-selection-mark]").textContent = P ? "KEEP" : "OUT";
    }), a("[data-selected-history]").innerHTML = k.map((D) => Ht(D)).join("");
    const l = t.querySelector(".method-coverage-chart"), $ = l.querySelector("[data-score-bars]"), w = l.querySelector("[data-coverage-points]"), x = l.querySelector("[data-coverage-line]"), M = l.querySelector("[data-threshold-line]"), L = l.querySelector("[data-threshold-label]"), R = 176, A = 160, N = 45, T = 106, j = 36;
    let B = 0;
    const G = [], U = [], Q = [], I = [];
    xe.forEach((D, P) => {
      const K = N + P * T, H = D.value / ie * A, _ = P < p.length;
      if (_) {
        B += D.value;
        const J = R - B / ie * A;
        G.push(K + j / 2 + "," + J), Q.push('<circle cx="' + (K + j / 2) + '" cy="' + J + '" r="4.5" class="method-coverage-point"></circle><text x="' + (K + j / 2) + '" y="' + (J - 10) + '" text-anchor="middle" class="method-chart-value">' + (B / ie * 100).toFixed(1) + "%</text>");
      }
      I.push("Frame " + ne(D.id) + ": " + (D.value / ie * 100).toFixed(1) + "% of the score total, " + (P < p.length ? "selected" : "omitted") + "."), U.push('<rect x="' + K + '" y="' + (R - H) + '" width="' + j + '" height="' + H + '" rx="3" class="method-chart-bar"' + (_ ? "" : ' data-omitted="true"') + '></rect><text x="' + (K + j / 2) + '" y="' + (R + 16) + '" text-anchor="middle" class="method-chart-frame">' + ne(D.id) + "</text>");
    }), $.innerHTML = U.join(""), w.innerHTML = Q.join(""), x.setAttribute("points", G.join(" ")), a("[data-coverage-description]").textContent = I.join(" ");
    const X = R - f / 100 * A;
    M.setAttribute("y1", String(X)), M.setAttribute("y2", String(X)), L.setAttribute("y", String(Math.min(Math.max(X - 7, 22), R - 8))), L.textContent = "ρ = " + f + "%";
  }
  function g(f) {
    f !== h && (f !== 4 && (o == null || o.pause()), h = f, r.dataset.stage = String(f), a("[data-method-title]").textContent = we[f][1], a("[data-method-detail]").textContent = we[f][2], a("[data-method-counter]").textContent = ne(f + 1) + " / 05", i.forEach((c, p) => {
      c.hidden = p !== f, c.setAttribute("aria-hidden", String(p !== f));
    }), s.forEach((c, p) => c.setAttribute("aria-current", p === f ? "step" : "false")));
  }
  d.addEventListener("input", n), d.addEventListener("change", n), n(), s.forEach((f, c) => f.addEventListener("click", () => g(c)));
  const m = t.closest("details");
  m == null || m.addEventListener("toggle", () => {
    m.open || o == null || o.pause();
  }), g(0);
}
const nt = "./assets/method-source/", q = {
  presentation: "http://schemas.openxmlformats.org/presentationml/2006/main",
  drawing: "http://schemas.openxmlformats.org/drawingml/2006/main",
  relationships: "http://schemas.openxmlformats.org/officeDocument/2006/relationships",
  packageRelationships: "http://schemas.openxmlformats.org/package/2006/relationships",
  chart: "http://schemas.openxmlformats.org/drawingml/2006/chart"
}, Z = (e) => e / 12700, Vt = "http://www.w3.org/2000/svg", ge = {};
function V(e, t = {}) {
  const a = document.createElementNS(Vt, e);
  for (const [o, r] of Object.entries(t)) a.setAttribute(o, String(r));
  return a;
}
function O(e, t, a) {
  if (!e) return null;
  for (const o of Array.from(e.children))
    if (o.namespaceURI === t && o.localName === a) return o;
  return null;
}
function Y(e, t, a) {
  return (e == null ? void 0 : e.getElementsByTagNameNS(t, a).item(0)) ?? null;
}
function W(e, t, a = 0) {
  const o = e == null ? void 0 : e.getAttribute(t);
  if (o == null || o === "") return a;
  const r = Number(o);
  return Number.isFinite(r) ? r : a;
}
function Wt(e) {
  return Array.from(e.children).filter((t) => t.namespaceURI === q.presentation);
}
function Kt(e, t) {
  let a = null;
  if (t === "group") a = O(e, q.presentation, "grpSpPr");
  else {
    if (t === "frame") return O(e, q.presentation, "xfrm");
    a = O(e, q.presentation, "spPr");
  }
  return O(a, q.drawing, "xfrm");
}
function Dt(e) {
  const t = O(e, q.drawing, "off") ?? O(e, q.presentation, "off"), a = O(e, q.drawing, "ext") ?? O(e, q.presentation, "ext");
  return {
    x: Z(W(t, "x")),
    y: Z(W(t, "y")),
    width: Z(W(a, "cx")),
    height: Z(W(a, "cy"))
  };
}
function Ut(e) {
  const t = O(e, q.presentation, {
    sp: "nvSpPr",
    pic: "nvPicPr",
    cxnSp: "nvCxnSpPr",
    grpSp: "nvGrpSpPr",
    graphicFrame: "nvGraphicFramePr"
  }[e.localName] ?? "nvSpPr");
  return O(t, q.presentation, "cNvPr");
}
function Gt(e) {
  const t = Y(e, q.drawing, "clrScheme");
  for (const a of Array.from((t == null ? void 0 : t.children) ?? [])) {
    const o = a.firstElementChild;
    ge[a.localName] = (o == null ? void 0 : o.getAttribute("lastClr")) || (o == null ? void 0 : o.getAttribute("val")) || "000000";
  }
  Object.assign(ge, { tx1: ge.dk1, tx2: ge.dk2, bg1: ge.lt1, bg2: ge.lt2 });
}
function je(e) {
  const t = (e == null ? void 0 : e.getAttribute("val")) ?? "", a = ((e == null ? void 0 : e.localName) === "schemeClr" ? ge[t] : t) || "000000", o = [0, 2, 4].map((u) => parseInt(a.slice(u, u + 2), 16) / 255), r = (u, n) => W(O(e, q.drawing, u), "val", n * 1e5) / 1e5, s = (Math.min(...o) + Math.max(...o)) / 2, i = Math.max(0, Math.min(1, s * r("lumMod", 1) + r("lumOff", 0))), d = Math.min(i, 1 - i) / (Math.min(s, 1 - s) || 1);
  return { color: "#" + o.map((u) => {
    const n = Number.isFinite(u) ? i + d * (u - s) : 0;
    return Math.round(255 * Math.max(0, Math.min(1, n))).toString(16).padStart(2, "0");
  }).join(""), opacity: r("alpha", 1) };
}
function ye(e) {
  const t = O(e, q.drawing, "solidFill");
  if (!t) return null;
  const a = Array.from(t.children).find((o) => o.namespaceURI === q.drawing) ?? null;
  return je(a);
}
function De(e, t, a) {
  var d;
  const o = { fill: "none", stroke: "none" };
  if (!e) return o;
  const r = ye(e);
  r && (o.fill = r.color, r.opacity < 1 && (o["fill-opacity"] = String(r.opacity)));
  const s = O(e, q.drawing, "gradFill");
  if (s) {
    const h = `ppt-gradient-${a}`, u = O(s, q.drawing, "lin"), n = W(u, "ang") / 6e4 * Math.PI / 180, g = Math.cos(n) * 0.5, m = Math.sin(n) * 0.5, f = V("linearGradient", {
      id: h,
      x1: `${50 - g * 100}%`,
      y1: `${50 - m * 100}%`,
      x2: `${50 + g * 100}%`,
      y2: `${50 + m * 100}%`
    }), c = O(s, q.drawing, "gsLst");
    for (const p of Array.from((c == null ? void 0 : c.children) ?? []).sort((b, S) => W(b, "pos") - W(S, "pos"))) {
      const b = W(p, "pos") / 1e3, S = Array.from(p.children).find((v) => v.namespaceURI === q.drawing) ?? null, k = je(S);
      f.append(V("stop", { offset: `${b}%`, "stop-color": k.color, "stop-opacity": k.opacity }));
    }
    t.append(f), o.fill = `url(#${h})`;
  }
  const i = O(e, q.drawing, "ln");
  if (i) {
    const h = O(i, q.drawing, "noFill"), u = Y(e.parentElement, q.drawing, "lnRef"), n = ye(i) ?? (!h && u && je(u.firstElementChild));
    if (n) {
      o.stroke = n.color, o["stroke-width"] = String(Z(W(i, "w", 9525))), o["stroke-linecap"] = i.getAttribute("cap") === "rnd" ? "round" : "butt", o["stroke-linejoin"] = "round", n.opacity < 1 && (o["stroke-opacity"] = String(n.opacity));
      const g = (d = O(i, q.drawing, "prstDash")) == null ? void 0 : d.getAttribute("val");
      if (g && g !== "solid") {
        const m = Number(o["stroke-width"]);
        o["stroke-dasharray"] = g === "sysDash" ? `${3 * m} ${m}` : `${4 * m} ${3 * m}`;
      }
    } else h && (o.stroke = "none");
  }
  return o;
}
function Xt(e, t, a) {
  const o = O(O(e, q.presentation, "spPr"), q.drawing, "prstGeom"), r = (o == null ? void 0 : o.getAttribute("prst")) ?? "rect", { width: s, height: i } = t, d = Math.min(s, i), h = (n, g) => {
    var f, c;
    const m = Array.from(((f = O(o, q.drawing, "avLst")) == null ? void 0 : f.children) ?? []).find((p) => p.getAttribute("name") === n);
    return m ? Number((c = m.getAttribute("fmla")) == null ? void 0 : c.split(" ")[1]) / 1e5 : g;
  }, u = (n) => V("path", { d: n, ...a });
  if (r === "line") return V("line", { x1: 0, y1: 0, x2: s, y2: i, ...a });
  if (r === "ellipse") return V("ellipse", { cx: s / 2, cy: i / 2, rx: s / 2, ry: i / 2, ...a });
  if (r === "downArrow") {
    const n = s * (1 - h("adj1", 0.5)) / 2, g = Math.max(0, i - d * h("adj2", 0.5));
    return u(`M${n} 0 H${s - n} V${g} H${s} L${s / 2} ${i} 0 ${g} H${n}Z`);
  }
  if (r === "plus") {
    const n = d * h("adj", 0.25);
    return u(`M${n} 0H${s - n}V${n}H${s}V${i - n}H${s - n}V${i}H${n}V${i - n}H0V${n}H${n}Z`);
  }
  if (r === "swooshArrow") {
    const n = d * h("adj1", 0.25), g = d * h("adj2", 0.25), m = n / 2 + g * Math.tan(Math.PI / 30);
    return u(`M0 ${i} Q${s * 0.24} ${n * 0.16} ${s - g} ${n / 2} V0 L${s} ${m + n / 2} ${s - g} ${2 * m + n} V${1.5 * n} Q${s * 0.31} ${1.14 * n} 0 ${i}Z`);
  }
  if (r === "round2SameRect") {
    const n = d * h("adj1", 0.16667);
    return u(`M0 ${i}V${n}A${n} ${n} 0 0 1 ${n} 0H${s - n}A${n} ${n} 0 0 1 ${s} ${n}V${i}Z`);
  }
  return V("rect", { width: s, height: i, rx: r === "roundRect" ? d * h("adj", 0.16667) : 0, ...a });
}
function Zt(e, t) {
  const a = W(e, "rot") / 6e4, o = (e == null ? void 0 : e.getAttribute("flipH")) === "1" ? -1 : 1, r = (e == null ? void 0 : e.getAttribute("flipV")) === "1" ? -1 : 1, s = t.width / 2, i = t.height / 2;
  return `translate(${t.x} ${t.y}) translate(${s} ${i}) rotate(${a}) scale(${o} ${r}) translate(${-s} ${-i})`;
}
function Yt(e, t) {
  const a = O(e, q.drawing, "chOff"), o = O(e, q.drawing, "chExt"), r = o && Z(W(o, "cx")) ? t.width / Z(W(o, "cx")) : 1, s = o && Z(W(o, "cy")) ? t.height / Z(W(o, "cy")) : 1, i = W(e, "rot") / 6e4, d = (e == null ? void 0 : e.getAttribute("flipH")) === "1" ? -1 : 1, h = (e == null ? void 0 : e.getAttribute("flipV")) === "1" ? -1 : 1, u = t.width / 2, n = t.height / 2;
  return `translate(${t.x} ${t.y}) translate(${u} ${n}) rotate(${i}) scale(${d} ${h}) translate(${-u} ${-n}) scale(${r} ${s}) translate(${-Z(W(a, "x"))} ${-Z(W(a, "y"))})`;
}
function _t({ x: e, y: t, width: a, height: o }, r) {
  const s = e + a / 2, i = t + o / 2;
  return ["572", "546", "749", "570", "4", "3"].includes(r) ? "paper" : s < 390 ? "task" : i > 730 ? s < 1464 ? "request" : "agent" : s > 1464 ? "cost" : s < 761 ? i < 395 ? "early-history" : "early-selection" : i < 395 ? "late-history" : "late-selection";
}
function it(e, t) {
  const a = O(O(e, q.drawing, "effectLst"), q.drawing, "outerShdw");
  if (!a) return "";
  const o = Z(W(a, "blurRad")) / 2, r = Z(W(a, "dist")), s = W(a, "dir"), i = s / 6e4 * Math.PI / 180, d = W(Y(a, q.drawing, "alpha"), "val", 4e4) / 1e5, h = "ppt-shadow-" + [o, r, s, d].join("-").replaceAll(".", "_");
  if (!t.querySelector("#" + h)) {
    const u = V("filter", {
      id: h,
      x: "-36%",
      y: "-65%",
      width: "172%",
      height: "230%",
      "color-interpolation-filters": "sRGB"
    });
    u.append(V("feDropShadow", {
      dx: r * Math.cos(i),
      dy: r * Math.sin(i),
      stdDeviation: o,
      "flood-color": "#000",
      "flood-opacity": d
    })), t.append(u);
  }
  return "url(#" + h + ")";
}
const lt = '"Comic Sans MS", "Chalkboard SE", "Comic Neue", "Trebuchet MS", sans-serif', Qt = {
  0: [610, 610],
  1: [450, 610],
  2: [610, 610],
  3: [610, 610],
  4: [610, 610],
  5: [610, 610],
  6: [610, 610],
  7: [610, 610],
  8: [610, 610],
  9: [610, 610],
  " ": [299, 434],
  "%": [820, 820],
  "(": [366, 366],
  ")": [366, 366],
  "-": [417, 610],
  ".": [249, 434],
  ":": [299, 434],
  ";": [299, 434],
  A: [731, 731],
  C: [603, 619],
  E: [625, 625],
  F: [607, 607],
  H: [768, 768],
  I: [546, 546],
  K: [611, 611],
  L: [551, 551],
  M: [883, 883],
  N: [797, 813],
  O: [798, 798],
  P: [521, 533],
  R: [628, 640],
  S: [693, 693],
  T: [680, 696],
  U: [737, 737],
  W: [1040, 1040],
  _: [627, 627],
  a: [512, 556],
  b: [593, 593],
  c: [514, 514],
  d: [587, 587],
  e: [548, 559],
  f: [508, 508],
  g: [531, 531],
  h: [578, 578],
  i: [280, 280],
  k: [540, 540],
  l: [274, 274],
  m: [777, 777],
  n: [523, 523],
  o: [526, 526],
  p: [535, 535],
  r: [480, 480],
  s: [487, 487],
  t: [471, 471],
  u: [520, 520],
  v: [486, 486],
  w: [684, 684],
  x: [590, 590],
  y: [521, 553],
  z: [538, 538],
  "|": [421, 421],
  "“": [394, 434],
  "”": [394, 434],
  "…": [675, 675]
};
function Ee(e, t = e.value) {
  return Array.from(t).reduce((a, o) => {
    var r;
    return a + (((r = Qt[o]) == null ? void 0 : r[e.bold ? 1 : 0]) ?? 540);
  }, 0) * e.size / 1e3;
}
function Jt(e, t) {
  const a = [[]];
  let o = 0;
  for (const r of e) {
    const s = Number.isFinite(t) ? r.value.split(new RegExp("(?<=\\s|-)", "u")) : [r.value];
    for (const i of s) {
      o && o + Ee(r, i.trimEnd()) > t + 0.4 && i.trim() && (a.push([]), o = 0);
      const d = a.at(-1), h = d.at(-1);
      h && h.bold === r.bold && h.size === r.size && h.color === r.color && h.shadow === r.shadow ? h.value += i : d.push({ ...r, value: i }), o += Ee(r, i);
    }
  }
  return a.filter((r) => r.length);
}
function ea(e, t, a, o, r, s) {
  var v, l, $, w;
  const i = O(e, q.presentation, "txBody");
  if (!i || !Y(i, q.drawing, "t")) return;
  const d = O(i, q.drawing, "bodyPr"), h = O(i, q.drawing, "lstStyle"), u = O(h, q.drawing, "lvl1pPr") ?? O(h, q.drawing, "defPPr"), n = ((v = Y(e, q.drawing, "prstGeom")) == null ? void 0 : v.getAttribute("prst")) === "ellipse", g = V("g", { class: "method-source-text", transform: `scale(${1 / r} ${1 / s})` }), m = a.width * r, f = a.height * s, c = Z(W(d, "lIns", 91440)), p = Z(W(d, "rIns", 91440)), b = Z(W(d, "tIns", 45720)), S = (d == null ? void 0 : d.getAttribute("wrap")) === "square" ? m - c - p : 1 / 0;
  let k = b;
  for (const x of Array.from(i.children).filter((M) => M.localName === "p")) {
    const M = O(x, q.drawing, "pPr"), L = O(M, q.drawing, "defRPr") ?? O(u, q.drawing, "defRPr"), R = (M == null ? void 0 : M.getAttribute("algn")) ?? (u == null ? void 0 : u.getAttribute("algn")) ?? "l", A = W(Y(O(M, q.drawing, "lnSpc"), q.drawing, "spcPct"), "val", 1e5) / 1e5, N = [[]];
    for (const T of Array.from(x.children)) {
      if (T.localName === "br") {
        N.push([]);
        continue;
      }
      const j = (l = O(T, q.drawing, "t")) == null ? void 0 : l.textContent;
      if (!j) continue;
      const B = O(T, q.drawing, "rPr"), G = {
        value: j,
        size: W(B, "sz", W(L, "sz", 1880)) / 100,
        bold: ((B == null ? void 0 : B.getAttribute("b")) ?? (L == null ? void 0 : L.getAttribute("b"))) === "1",
        color: (($ = ye(B)) == null ? void 0 : $.color) ?? ((w = ye(L)) == null ? void 0 : w.color) ?? (n ? "#fff" : "#000"),
        shadow: it(B, o)
      }, U = N.at(-1).at(-1);
      U && U.size === G.size && U.bold === G.bold && U.color === G.color && U.shadow === G.shadow ? U.value += j : N.at(-1).push(G);
    }
    for (const T of N.flatMap((j) => Jt(j, S))) {
      const j = Math.max(...T.map((I) => I.size)), B = j * 1.2 * A, G = T.reduce((I, X) => I + Ee(X), 0);
      let U = R === "ctr" ? (m - G) / 2 : R === "r" ? m - p - G : c;
      const Q = n ? f / 2 + j * 0.345 : k + j * (0.955 + (A - 1) * 0.72);
      for (const I of T) {
        const X = Ee(I);
        if (I.value.trim()) {
          const D = V("text", {
            x: U,
            y: Q,
            "font-family": lt,
            "font-size": I.size,
            "font-weight": I.bold ? "bold" : "normal",
            "xml:space": "preserve",
            fill: I.color,
            textLength: X,
            lengthAdjust: "spacingAndGlyphs"
          });
          I.shadow && D.setAttribute("filter", I.shadow), D.textContent = I.value, g.append(D);
        }
        U += X;
      }
      k += B;
    }
  }
  t.append(g);
}
function ta(e, t, a, o, r) {
  var l, $, w;
  const s = Y(t, q.drawing, "blip"), i = (s == null ? void 0 : s.getAttributeNS(q.relationships, "embed")) ?? ((l = t.getElementsByTagNameNS("*", "svgBlip")[0]) == null ? void 0 : l.getAttributeNS(q.relationships, "embed")), d = ($ = e.relationships.get(i ?? "")) == null ? void 0 : $.split("/").at(-1);
  if (!d) throw new Error("Missing slide image " + r);
  const h = O(t, q.presentation, "spPr"), u = (w = Y(h, q.drawing, "camera")) == null ? void 0 : w.getAttribute("prst"), n = V("g", { class: "method-photo" }), { width: g, height: m } = o;
  if (u === "isometricRightUp") {
    const x = Math.SQRT1_2, M = Math.sqrt(1 / 6), L = Math.sqrt(2 / 3);
    n.dataset.projection = u, n.setAttribute(
      "transform",
      `matrix(${x} ${-M} 0 ${L} ${g * (1 - x) / 2} ${(m * (1 - L) + g * M) / 2})`
    );
  }
  const f = Y(t, q.drawing, "srcRect"), c = (x) => W(f, x) / 1e5, p = g / (1 - c("l") - c("r")), b = m / (1 - c("t") - c("b")), S = W(O(s, q.drawing, "alphaModFix"), "amt", 1e5) / 1e5, k = V("image", {
    href: nt + "media/" + d,
    preserveAspectRatio: "none",
    x: -p * c("l"),
    y: -b * c("t"),
    width: p,
    height: b,
    opacity: S
  });
  if (f) {
    const x = V("clipPath", { id: "ppt-crop-" + r });
    x.append(V("rect", { width: g, height: m })), e.defs.append(x), k.setAttribute("clip-path", "url(#ppt-crop-" + r + ")");
  }
  const v = De(h, e.defs, r);
  v.fill !== "none" && n.append(V("rect", { width: g, height: m, fill: v.fill })), n.append(k), v.stroke !== "none" && n.append(V("rect", { width: g, height: m, ...v, fill: "none", class: "method-photo-edge" })), a.append(n), e.pictures.set(r, { ...o, group: a, projection: n, image: k });
}
function aa(e, t, a, o, r) {
  const s = O(e, q.presentation, "spPr"), i = De(s, t.defs, r), d = Y(s, q.drawing, "tailEnd");
  let h = 0;
  if ((d == null ? void 0 : d.getAttribute("type")) === "triangle") {
    h = 3 * Number(i["stroke-width"]);
    const n = V("marker", {
      id: "ppt-tip-" + r,
      markerWidth: 3,
      markerHeight: 3,
      refX: 0,
      refY: 1.5,
      orient: "auto"
    });
    n.append(V("path", { d: "M0 0L3 1.5L0 3Z", fill: i.stroke })), t.defs.append(n), i["marker-end"] = "url(#ppt-tip-" + r + ")";
  }
  const u = 1 - h / Math.max(1, Math.hypot(o.width, o.height));
  a.append(V("line", { x1: 0, y1: 0, x2: o.width * u, y2: o.height * u, ...i }));
}
function oa(e, t, a, o) {
  var L, R, A, N;
  const r = (L = Y(e, q.chart, "chart")) == null ? void 0 : L.getAttributeNS(q.relationships, "id"), s = (R = t.relationships.get(r ?? "")) == null ? void 0 : R.split("/").at(-1), i = t.charts.get(s ?? "");
  if (!i) throw new Error("Missing chart data");
  const d = Y(i, q.chart, "ser"), h = Array.from(O(d, q.chart, "val").getElementsByTagNameNS(q.chart, "v"), (T) => Number(T.textContent)), u = Array.from(d.getElementsByTagNameNS(q.chart, "dPt"), (T) => {
    var j;
    return ((j = ye(O(T, q.chart, "spPr"))) == null ? void 0 : j.color) ?? "#a9cdeb";
  }), n = Math.max(...h) < 30 ? 5 : 20, g = Math.ceil(Math.max(...h) / n) * n, m = W(Y(i, q.chart, "gapWidth"), "val") / 100, f = Y(i, q.chart, "manualLayout"), c = (T) => W(O(f, q.chart, T), "val"), p = 33.3, b = o.height * c("y"), S = o.height * c("h"), k = Math.min(o.width * c("w"), o.width - p - 1.8), v = k / h.length, l = v / (1 + m), $ = Y(i, q.chart, "valAx"), w = Y(O($, q.chart, "majorGridlines"), q.drawing, "ln"), x = Y($, q.drawing, "defRPr"), M = W(x, "sz", 1400) / 100;
  for (let T = 0; T <= g; T += n) {
    const j = b + S * (1 - T / g);
    a.append(V("line", {
      x1: p,
      x2: p + k,
      y1: j,
      y2: j,
      stroke: ((A = ye(w)) == null ? void 0 : A.color) ?? "#d9d9d9",
      "stroke-width": Z(W(w, "w", 9525))
    }));
    const B = V("text", {
      x: p - 14,
      y: j + M * 0.32,
      "text-anchor": "end",
      fill: ((N = ye(x)) == null ? void 0 : N.color) ?? "#595959",
      "font-size": M,
      "font-family": lt
    });
    B.textContent = String(T), a.append(B);
  }
  h.forEach((T, j) => {
    const B = S * T / g;
    a.append(V("rect", {
      class: "method-bar",
      "data-value": T,
      fill: u[j],
      x: p + (j + 0.5) * v - l / 2,
      y: b + S - B,
      width: l,
      height: B
    }));
  });
}
function ct(e, t, a, o, r = 1, s = 1) {
  for (const i of Wt(e)) {
    const d = i.localName;
    if (!["sp", "pic", "cxnSp", "grpSp", "graphicFrame"].includes(d)) continue;
    const h = Ut(i), u = h.getAttribute("id"), n = d === "grpSp", g = Kt(i, n ? "group" : d === "graphicFrame" ? "frame" : "shape"), m = Dt(g), f = o ?? _t(m, u), c = V("g", {
      "data-source-id": u,
      "data-source-type": d,
      "data-source-name": h.getAttribute("name") || d,
      "data-region": f,
      transform: n ? Yt(g, m) : Zt(g, m)
    }), p = O(i, q.presentation, "spPr"), b = it(p, a.defs);
    if (b && c.setAttribute("filter", b), n) {
      const S = O(g, q.drawing, "chExt");
      ct(i, c, a, f, r * m.width / Z(W(S, "cx")), s * m.height / Z(W(S, "cy")));
    } else if (d === "pic") ta(a, i, c, m, u);
    else if (d === "graphicFrame") oa(i, a, c, m);
    else if (d === "cxnSp") aa(i, a, c, m, u);
    else {
      const S = De(p, a.defs, u);
      (S.fill !== "none" || S.stroke !== "none") && c.append(Xt(i, m, S)), ea(i, c, m, a.defs, r, s);
    }
    t.append(c);
  }
}
function sa(e) {
  const t = /* @__PURE__ */ new Map();
  for (const a of Array.from(e.getElementsByTagNameNS(q.packageRelationships, "Relationship"))) {
    const o = a.getAttribute("Id"), r = a.getAttribute("Target");
    o && r && t.set(o, r);
  }
  return t;
}
function ra(e) {
  const t = new DOMParser().parseFromString(e, "application/xml");
  if (t.getElementsByTagName("parsererror").length) throw new Error("The PowerPoint source XML could not be read.");
  return t;
}
async function na(e) {
  const t = await fetch(e);
  if (!t.ok) throw new Error(`Could not load ${e} (${t.status}).`);
  return t.text();
}
async function ia(e) {
  const [t, a, o, r, s, i] = await Promise.all([
    "slides/slide1.xml",
    "slides/_rels/slide1.xml.rels",
    "presentation.xml",
    "theme/theme1.xml",
    "charts/chart1.xml",
    "charts/chart2.xml"
  ].map((b) => na(nt + b).then(ra)));
  Gt(r);
  const d = Y(o, q.presentation, "sldSz"), h = Z(W(d, "cx")), u = Z(W(d, "cy")), n = {
    relationships: sa(a),
    pictures: /* @__PURE__ */ new Map(),
    defs: V("defs"),
    charts: /* @__PURE__ */ new Map([["chart1.xml", s], ["chart2.xml", i]])
  }, g = Y(t, q.presentation, "spTree");
  if (!g || !h || !u) throw new Error("Invalid PowerPoint slide");
  e.setAttribute("viewBox", `0 0 ${h} ${u}`), e.setAttribute("width", String(h)), e.setAttribute("height", String(u));
  const m = V("g", { class: "method-slide" });
  ct(g, m, n);
  const f = V("clipPath", { id: "method-window" }), c = V("rect", { width: h, height: u });
  f.append(c), n.defs.append(f);
  const p = V("g", { "clip-path": "url(#method-window)" });
  return p.append(m), e.replaceChildren(n.defs, p), { width: h, height: u, layer: m, crop: c, pictures: n.pictures };
}
const se = [
  {
    id: "task",
    label: "Task",
    title: "Task progress",
    duration: 3800,
    box: [74, 85, 316, 771],
    copy: "As the robot fills the tray, each observation and action becomes part of its history."
  },
  {
    id: "early-history",
    label: "Early",
    title: "Early history",
    duration: 3600,
    box: [389, 88, 368, 317],
    copy: "The early history already holds 33 images, 36 texts, 10 actions and 3 memories."
  },
  {
    id: "early-selection",
    label: "Select",
    title: "Early selection",
    duration: 4700,
    box: [389, 88, 368, 645],
    copy: "SKIM keeps two images, the rim clearance note, a correction and one memory."
  },
  {
    id: "late-history",
    label: "Late",
    title: "Late history",
    duration: 3800,
    box: [764, 88, 700, 317],
    copy: "Later, the history has grown to 123 images, 102 texts, 39 actions and 3 memories."
  },
  {
    id: "late-selection",
    label: "Select",
    title: "Late selection",
    duration: 5300,
    box: [764, 88, 700, 645],
    copy: "Four images, two texts, two actions and one memory now describe what matters for the next move."
  },
  {
    id: "request",
    label: "Request",
    title: "Build the request",
    duration: 4200,
    box: [384, 720, 1087, 136],
    copy: "The selected records stay in order, between a stable prefix and the current observation."
  },
  {
    id: "agent",
    label: "Action",
    title: "Next action",
    duration: 3e3,
    box: [1452, 733, 285, 123],
    copy: "The agent reads the assembled request and chooses the next action. The cycle repeats."
  },
  {
    id: "cost",
    label: "Cost",
    title: "Cost per task",
    duration: 4800,
    box: [1468, 85, 314, 652],
    copy: "In this example, input falls from 18.54M to 4.33M tokens and latency from 51.7 to 22.8 minutes."
  }
], dt = "SKIM selects the records needed for the next action. Play the sequence or select a region to explore it.", ue = (e) => `<svg aria-hidden="true" viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"><path d="${e}"/></svg>`, pt = ue("M7 4L20 12L7 20Z"), la = ue("M8 5V19M16 5V19"), ut = ue("M9 4H4V9M15 4H20V9M4 15V20H9M20 15V20H15"), ca = ue("M5 5L19 19M5 19L19 5"), da = ue("M8 10H16M21 21L16.7 16.7M19 10.5A8.5 8.5 0 1 1 2 10.5A8.5 8.5 0 1 1 19 10.5"), ht = ue("M7 10.5H14M10.5 7V14M21 21L16.7 16.7M19 10.5A8.5 8.5 0 1 1 2 10.5A8.5 8.5 0 1 1 19 10.5"), pa = `
  <div class="method-figure" id="method-figure">
    <figure class="method-reader" aria-labelledby="method-figure-heading">
      <header class="method-toolbar">
        <h3 id="method-figure-heading">Framework overview</h3>
        <div class="method-buttons" role="group" aria-label="Figure playback">
          <button type="button" data-figure-play aria-label="Play sequence" disabled>${pt} Play</button>
          <button type="button" data-figure-previous title="Previous step" aria-label="Previous step" disabled>${ue("M15 5L8 12L15 19")}</button>
          <button type="button" data-figure-next title="Next step" aria-label="Next step" disabled>${ue("M9 5L16 12L9 19")}</button>
        </div>
        <div class="method-index" role="group" aria-label="Figure steps">
          <button type="button" data-step="-1" aria-pressed="true" disabled>All</button>
          ${se.map((e, t) => `<button type="button" data-step="${t}" title="${e.title}" aria-label="${t + 1}. ${e.title}" aria-pressed="false" disabled><span>${t + 1}</span><b>${e.label}</b><i></i></button>`).join("")}
        </div>
        <div class="method-actions">
          <button type="button" data-figure-zoom aria-label="Zoom in" title="Zoom in" disabled>${ht}</button>
          <button type="button" data-figure-expand aria-label="Expand figure" title="Expand figure" disabled>${ut}</button>
        </div>
      </header>
      <div class="method-paper">
        <p class="method-loading" role="status">Loading figure…</p>
        <svg class="method-scene" role="img" aria-label="SKIM selects records from early and late history and uses them to build the agent’s next request." focusable="false"></svg>
      </div>
      <figcaption class="method-caption" aria-live="polite" aria-atomic="true">
        <strong data-figure-title>Fig. 1</strong>
        <span data-figure-copy>${dt}</span>
      </figcaption>
    </figure>
    <dialog class="method-dialog" aria-label="Interactive method figure"></dialog>
  </div>`, le = (e) => Math.min(1, Math.max(0, e)), Se = (e) => e * e * (3 - 2 * e), ve = (e, t, a) => e + (t - e) * a;
function Ze(e, t) {
  const { layer: a, pictures: o } = e, r = V("g", { class: "method-ink", "aria-hidden": "true", "pointer-events": "none" });
  a.after(r);
  const s = (c) => a.querySelector(`[data-source-id="${c}"]`), i = [], d = [], h = (c, p, b) => {
    i.push((S) => b(le((S - c) / (p - c))));
  }, u = (c, p, b) => c.setAttribute(p, String(b));
  function n(c, p, b, S = "#147c72", k = 3) {
    const v = s(c), l = v.querySelector("rect,ellipse,path") ?? v.querySelector("image");
    if (!l) return;
    const $ = v.querySelector("[data-projection]"), w = V("g", { transform: v.getAttribute("transform") }), x = V("g", { transform: ($ == null ? void 0 : $.getAttribute("transform")) ?? "" }), M = l.tagName === "image" ? V("rect", { width: o.get(String(c)).width, height: o.get(String(c)).height }) : l.cloneNode(!1);
    for (const L of ["filter", "stroke-dasharray", "class", "stroke-opacity"]) M.removeAttribute(L);
    u(M, "fill", "none"), u(M, "stroke", S), u(M, "stroke-width", k), u(M, "stroke-linejoin", "round"), x.append(M), w.append(x), r.append(w), h(p, b, (L) => u(w, "opacity", 0.86 * Math.sin(Math.PI * L)));
  }
  function g(c, p, b, S = "#11796c") {
    const k = s(c), v = k.querySelector(".method-source-text");
    if (!v) return;
    const l = v.getBBox(), $ = V("g", { transform: k.getAttribute("transform") }), w = V("path", {
      d: `M${l.x} ${l.y + l.height - 1}q${l.width * 0.5} -2 ${l.width} 0`,
      "stroke-width": 2.75,
      "stroke-linecap": "round",
      stroke: S,
      fill: "none",
      pathLength: 1,
      "stroke-dasharray": 1
    });
    $.append(w), r.append($), h(p, b, (x) => {
      u(w, "stroke-dashoffset", 1 - Se(le(x * 2.4))), u(w, "opacity", 0.86 * le((1 - x) * 5));
    });
  }
  function m(c, p, b, S, k, v, l = "#147c72") {
    const $ = V("circle", { r: 4.5, fill: l, stroke: "#fff", "stroke-width": 1.2 }), w = V("line", { x1: c, y1: p, stroke: l, "stroke-width": 2.25, "stroke-linecap": "round" }), x = V("g");
    x.append(w, $), r.append(x), h(k, v, (M) => {
      const L = Se(M), R = ve(c, b, L), A = ve(p, S, L);
      u($, "cx", R), u($, "cy", A), u(w, "x2", R), u(w, "y2", A), u(x, "opacity", le(M * 7) * le((1 - M) * 4));
    });
  }
  function f(c, p, b, S) {
    var w;
    const k = o.get(String(c)), v = o.get(String(p)), l = V("g", { "data-from": c, "data-to": p }), $ = k.projection.cloneNode(!0);
    $.removeAttribute("data-projection"), (w = $.querySelector("rect:last-child")) == null || w.setAttribute("stroke", "#147c72"), l.append($), r.append(l), n(c, b - 0.08, b + 0.1), n(p, S - 0.06, S + 0.16), d.push(() => v.group.style.removeProperty("opacity")), h(b, S, (x) => {
      const M = Se(x), L = ve(k.width, v.width, M), R = ve(k.height, v.height, M), A = 1 - 0.34 * Math.sin(Math.PI * x), N = ve(k.x, v.x, M) + L * (1 - A) / 2, T = ve(k.y, v.y, M) + R * (1 - A) / 2;
      u(l, "transform", `translate(${N} ${T}) scale(${L * A / k.width} ${R * A / k.height})`), u(l, "opacity", 0.92 * le(x * 9) * le((1 - x) * 7)), v.group.style.opacity = String(0.32 + 0.68 * Se(le((x - 0.78) * 4.55)));
    });
  }
  switch (t) {
    case 0:
      n(71, 0, 0.36), n(150, 0.08, 0.31), m(230, 340, 230, 382, 0.19, 0.39, "#b84455"), n(278, 0.3, 0.68), n(489, 0.37, 0.64), m(230, 595, 230, 637, 0.51, 0.71, "#b84455"), n(318, 0.61, 1), n(545, 0.7, 0.98);
      break;
    case 1:
      g(132, 0, 0.6), [8, 9, 10, 27].forEach((c, p) => n(c, 0.02 + p * 0.08, 0.3 + p * 0.08)), g(96, 0.38, 0.93), [2, 47, 50].forEach((c, p) => n(c, 0.4 + p * 0.14, 0.72 + p * 0.14));
      break;
    case 2:
      n(230, 0, 0.47, "#b8202d"), f(8, 467, 0.11, 0.41), f(10, 468, 0.25, 0.55), g(140, 0.43, 0.63), n(307, 0.51, 0.73), g(151, 0.55, 0.77), n(311, 0.63, 0.86), n(56, 0.68, 0.86), n(526, 0.76, 1), g(465, 0.49, 0.95);
      break;
    case 3:
      m(748, 115, 772, 115, 0, 0.17), g(64, 0.1, 0.95);
      for (const [c, p] of o)
        if (p.group.dataset.region === "late-history") {
          const b = 0.09 + (p.x - 777) / 650 + (p.y > 300 ? 0.23 : 0);
          n(Number(c), b, b + 0.15, "#226e86", 2);
        }
      n(119, 0.51, 0.8), n(122, 0.61, 0.9), n(481, 0.71, 1);
      break;
    case 4:
      n(234, 0, 0.52, "#b8202d"), [[80, 512], [81, 16], [85, 19], [93, 20]].forEach(([c, p], b) => f(c, p, 0.09 + b * 0.108, 0.34 + b * 0.108)), g(75, 0.59, 0.99), g(45, 0.52, 0.7), g(46, 0.55, 0.73), n(472, 0.59, 0.8), g(138, 0.65, 0.82), g(139, 0.68, 0.85), n(475, 0.71, 0.93), n(505, 0.76, 0.94), n(555, 0.83, 1);
      break;
    case 5:
      n(17, 0, 0.38), a.classList.contains("is-stack") || m(902, 728, 902, 762, 0.2, 0.43), n(13, 0.29, 0.68), n(22, 0.58, 1);
      break;
    case 6:
      m(1466, 765, 1538, 765, 0, 0.4, "#9a398b"), n(74, 0.25, 0.63, "#9a398b"), m(1626, 785, 1626, 806, 0.48, 0.73, "#9a398b"), n(78, 0.61, 1, "#9a398b");
      break;
    case 7:
      [5, 454].forEach((c, p) => {
        const b = p * 0.45;
        s(c).querySelectorAll(".method-bar").forEach((k, v) => {
          const l = b + v * 0.08;
          h(l, l + 0.33, ($) => {
            u(k, "stroke", v ? "#bc2a4c" : "#4683b0"), u(k, "stroke-width", 2.5 * Math.sin(Math.PI * $));
          }), d.push(() => {
            k.removeAttribute("stroke"), k.removeAttribute("stroke-width");
          });
        }), g(p ? 466 : 453, b + 0.23, b + 0.55, "#c31342");
      });
  }
  return {
    draw(c) {
      i.forEach((p) => p(c));
    },
    remove() {
      r.remove(), d.forEach((c) => c());
    }
  };
}
function ua(e) {
  const t = e.querySelector("#method-figure"), a = t.querySelector(".method-reader"), o = t.querySelector(".method-paper"), r = t.querySelector(".method-scene"), s = t.querySelector(".method-loading"), i = t.querySelector(".method-dialog"), d = t.querySelector("[data-figure-title]"), h = t.querySelector("[data-figure-copy]"), u = (E) => t.querySelector("[data-figure-" + E + "]"), n = u("play"), g = u("previous"), m = u("next"), f = u("zoom"), c = u("expand"), p = [...t.querySelectorAll("[data-step]")], b = matchMedia("(max-width: 680px)"), S = matchMedia("(prefers-reduced-motion: reduce)");
  let k, v, l = -1, $ = 0, w = 0, x = 0, M = !1, L = !1, R = !1, A = !1, N = !0, T = !1;
  const j = () => {
    T = !0;
  };
  for (const E of ["pointerdown", "wheel", "touchstart", "keydown"])
    window.addEventListener(E, j, { capture: !0, once: !0, passive: E !== "keydown" });
  const B = ["#method", "#method-figure"].includes(location.hash);
  function G() {
    var oe;
    if (i.open) return;
    const E = a.getBoundingClientRect().top, z = ((oe = e.querySelector(".content-nav")) == null ? void 0 : oe.getBoundingClientRect().height) ?? 0, F = a.getBoundingClientRect().bottom;
    (E < z + 4 || E > z + 30 || F > innerHeight && E > z + 16) && window.scrollBy({ top: E - z - 11, behavior: "instant" });
  }
  const U = () => S.matches || e.dataset.motion === "paused", Q = (E, z, F) => {
    E.title = z, E.setAttribute("aria-label", z), E.innerHTML = F;
  };
  function I() {
    const E = !!(M || w), z = U() ? "Next" : E ? "Pause" : A ? "Replay" : "Play";
    Q(n, z + (U() ? " stage" : " sequence"), (E ? la : pt) + z), n.setAttribute("aria-pressed", String(E)), g.disabled = l === -1, p.forEach((F) => F.setAttribute("aria-pressed", String(Number(F.dataset.step) === l))), Q(f, R ? "Fit figure" : "Zoom in", R ? da : ht), Q(c, i.open ? "Close expanded figure" : "Expand figure", i.open ? ca : ut);
  }
  const X = [
    [17, 551.9, 795, 48],
    [566, 735.85, 793.85, 101],
    [13, 918, 795, 154],
    [567, 1097.75, 793.95, 207],
    [22, 1293.1, 795, 260]
  ];
  function D() {
    var oe;
    if (!k) return;
    const E = b.matches && l >= 0, z = E && se[l].id === "request", F = z ? [0, 0, 350, 308] : E ? se[l].box : [0, 0, k.width, k.height];
    if (z !== k.layer.classList.contains("is-stack")) {
      for (const [te, ee, Le, $t] of X) {
        const $e = k.layer.querySelector(`[data-source-id="${te}"]`), Re = $e.dataset.originalTransform ?? $e.getAttribute("transform"), kt = te > 500 ? 0.6 : 1;
        $e.dataset.originalTransform = Re, $e.setAttribute("transform", z ? `translate(175 ${$t}) scale(${kt}) translate(${-ee} ${-Le}) ${Re}` : Re);
      }
      k.layer.classList.toggle("is-stack", z);
    }
    if (["x", "y", "width", "height"].forEach((te, ee) => k.crop.setAttribute(te, String(F[ee]))), r.setAttribute("viewBox", F.join(" ")), r.setAttribute("width", String(F[2])), r.setAttribute("height", String(F[3])), o.classList.toggle("is-detail", E), o.classList.toggle("is-zoomed", R), o.style.setProperty("--detail-ratio", String(F[2] / F[3])), R) {
      const te = E ? F : ((oe = se[l]) == null ? void 0 : oe.box) ?? [0, 0, 0, 0], ee = r.clientWidth / F[2];
      o.scrollLeft = (te[0] + te[2] / 2 - F[0]) * ee - o.clientWidth / 2, o.scrollTop = (te[1] + te[3] / 2 - F[1]) * ee - o.clientHeight / 2;
    } else o.scrollTop = o.scrollLeft = 0;
  }
  function P() {
    cancelAnimationFrame(w), x = w = 0, M = !1, I();
  }
  function K(E) {
    if (document.hidden || U() || !N && !i.open) {
      P();
      return;
    }
    x && ($ += Math.min(100, E - x)), x = E;
    const z = le($ / se[l].duration);
    v == null || v.draw(z), p[l + 1].style.setProperty("--read", String(z)), z < 1 ? w = requestAnimationFrame(K) : M && l < se.length - 1 ? H(l + 1, !0) : M ? (A = !0, H(-1)) : (P(), v == null || v.remove(), v = void 0);
  }
  function H(E, z = !1) {
    if (!k) return;
    L = !0, P(), v == null || v.remove(), v = void 0, l = E >= se.length || E < 0 ? -1 : E;
    const F = se[l];
    $ = 0, a.dataset.stage = (F == null ? void 0 : F.id) ?? "all", d.textContent = F ? F.title : "Fig. 1", h.textContent = (F == null ? void 0 : F.copy) ?? dt, p.forEach((te) => te.style.removeProperty("--read"));
    const oe = F == null ? void 0 : F.id.replace("selection", "history");
    for (const te of Array.from(k.layer.children)) {
      const ee = te.getAttribute("data-region");
      te.classList.toggle("is-muted", !!(F && ee !== "paper" && ee !== oe && ee !== F.id));
    }
    D(), F && (A = !1, U() || (v = Ze(k, l), v.draw(0), M = z, w = requestAnimationFrame(K))), I();
  }
  function _() {
    if (w) {
      P();
      return;
    }
    if (U()) {
      H(l + 1);
      return;
    }
    if (!v) {
      H(l < 0 ? 0 : l, !0);
      return;
    }
    M = !0, w = requestAnimationFrame(K), I();
  }
  a.addEventListener("click", () => G()), p.forEach((E) => E.addEventListener("click", () => H(Number(E.dataset.step)))), n.addEventListener("click", _), m.addEventListener("click", () => H(l + 1)), g.addEventListener("click", () => H(l - 1)), f.addEventListener("click", () => {
    R = !R, D(), I();
  }), c.addEventListener("click", () => {
    if (i.open) {
      i.close();
      return;
    }
    t.style.minHeight = t.offsetHeight + "px", i.append(a), i.showModal(), c.focus({ preventScroll: !0 }), D(), I();
  }), i.addEventListener("close", () => {
    t.prepend(a), t.style.removeProperty("min-height"), R = !1, D(), I(), c.focus({ preventScroll: !0 });
  }), a.addEventListener("keydown", (E) => {
    if (!(!k || E.altKey || E.ctrlKey || E.metaKey)) {
      if (E.key === "ArrowLeft") H(l - 1);
      else if (E.key === "ArrowRight") H(l + 1);
      else if (E.key === "Home") H(-1);
      else if (E.key === "End") H(se.length - 1);
      else return;
      E.preventDefault();
    }
  }), r.addEventListener("click", (E) => {
    var F;
    const z = (F = E.target.closest("[data-region]")) == null ? void 0 : F.getAttribute("data-region");
    z && H(se.findIndex((oe) => oe.id === z));
  });
  let J = !1, re = innerWidth, be = innerHeight;
  function y() {
    if (i.open || innerWidth !== re || innerHeight !== be) return;
    const E = a.getBoundingClientRect().top;
    J = E > -30 && E < 165;
  }
  window.addEventListener("scroll", y, { passive: !0 }), window.addEventListener("resize", () => {
    var z;
    const E = J && (Math.abs(re - innerWidth) > 20 || Math.abs(be - innerHeight) > 100);
    re = innerWidth, be = innerHeight, D(), k && v && ((z = se[l]) == null ? void 0 : z.id) === "request" && (v.remove(), v = Ze(k, l), v.draw($ / se[l].duration)), E && !i.open ? requestAnimationFrame(G) : y();
  });
  const C = () => {
    k && (U() || document.hidden) && (P(), S.matches && (v == null || v.remove(), v = void 0)), k && I();
  };
  S.addEventListener("change", C), new MutationObserver(C).observe(e, { attributes: !0, attributeFilter: ["data-motion"] }), document.addEventListener("visibilitychange", C), ia(r).then((E) => {
    if (k = E, y(), s.hidden = !0, a.querySelectorAll("button").forEach((F) => F.disabled = !1), D(), I(), B) {
      const F = () => {
        !T && ["#method", "#method-figure"].includes(location.hash) && G();
      };
      requestAnimationFrame(F), document.fonts.ready.then(F);
    }
    if (!("IntersectionObserver" in window)) return;
    new IntersectionObserver(([F]) => {
      N = F.isIntersecting, !N && !i.open && P(), !L && F.intersectionRatio >= 0.65 && !b.matches && !U() && !document.hidden && H(0, !0);
    }, { threshold: [0, 0.65] }).observe(o);
  }).catch((E) => {
    s.textContent = "The figure could not load. Reload the page to try again.", console.error(E);
  });
}
const de = (e) => {
  const t = Math.floor(e * 10 + 1e-3);
  return `${Math.floor(t / 600)}:${(t % 600 / 10).toFixed(1).padStart(4, "0")}`;
};
function ha(e, t, a, o) {
  var h;
  if (typeof IntersectionObserver > "u") return;
  let r = !1, s = !1;
  const i = new IntersectionObserver((u) => {
    r = u.some((n) => n.isIntersecting && n.intersectionRatio >= 0.35), d();
  }, { threshold: 0.35, rootMargin: "-70px 0px 0px" });
  function d() {
    var u;
    s || !r || document.hidden || e.closest("[hidden]") || a.disabled || a.getAttribute("aria-pressed") === "true" || t.some((n) => n.readyState < 1 || n.error) || ((u = document.querySelector("#motion-toggle")) == null ? void 0 : u.getAttribute("aria-pressed")) !== "true" && (s = !0, i.disconnect(), o());
  }
  t.forEach((u) => {
    u.addEventListener("loadedmetadata", d), u.addEventListener("play", () => {
      s = !0, i.disconnect();
    }, { once: !0 });
  }), document.addEventListener("visibilitychange", d), (h = document.querySelector("#motion-toggle")) == null || h.addEventListener("click", () => queueMicrotask(d)), i.observe(t[0]);
}
const mt = `
  <div class="replay-video-retry" data-video-retry hidden>
    <p class="replay-note" role="status">A recording could not load.</p>
    <button class="button" type="button">Reload video</button>
  </div>`;
function gt(e, t, a) {
  const o = e.querySelector("[data-video-retry]");
  function r() {
    o.hidden = !t.some((s) => s.error);
  }
  t.forEach((s) => {
    s.addEventListener("error", () => {
      a(), r();
    }), s.addEventListener("loadedmetadata", r);
  }), o.querySelector("button").addEventListener("click", () => {
    a();
    const s = String(Date.now());
    for (const i of t.filter((d) => d.error)) {
      const d = new URL(i.src);
      d.searchParams.set("reload", s), i.preload = "metadata", i.src = d.href;
    }
    r();
  }), r();
}
const Oe = 208, He = 122, ma = 65, ga = 48, fe = 8, fa = Array.from(
  { length: Math.ceil(He / fe) },
  (e, t) => Array.from({ length: Oe / fe }, (a, o) => {
    const r = o * fe, s = t * fe, i = (t * 37 + o * 17) % 43 / 42;
    return {
      x: r,
      y: s,
      height: Math.min(fe, He - s),
      delay: (1 - r / Oe) * 0.26 + i * 0.18,
      driftX: 12 + i * 51,
      driftY: -14 - (t * 19 + o * 29) % 34,
      spark: (t * 3 + o * 7) % 13 === 0
    };
  })
).flat();
function Ye(e, t, a) {
  const o = e.getContext("2d");
  o.clearRect(0, 0, e.width, e.height), o.fillStyle = "#7fe9d6";
  const r = (t instanceof HTMLImageElement ? t.naturalWidth : t.width) / Oe, s = (t instanceof HTMLImageElement ? t.naturalHeight : t.height) / He;
  for (const i of fa) {
    const d = Math.max(0, (a - i.delay) / (1 - i.delay)), h = d * (0.55 + d * 0.45), u = Math.round(ma + i.x + i.driftX * h), n = Math.round(ga + i.y + i.driftY * h), g = 1 - 0.7 * d;
    o.globalAlpha = 1 - d, o.drawImage(t, i.x * r, i.y * s, fe * r, i.height * s, u, n, Math.ceil(fe * g), Math.ceil(i.height * g)), i.spark && d > 0.06 && (o.globalAlpha = (1 - d) * 0.55, o.fillRect(u, n, Math.ceil(4 * g), Math.ceil(4 * g)));
  }
  o.globalAlpha = 1;
}
const _e = { pending: "Not yet observed", kept: "Included in model input", dropped: "Not included in model input", current: "Latest action, included in model input" };
function ya(e, t, a, o) {
  return `<section class="memory-flow-method" aria-labelledby="replay-memory-${a}">
    <header><h4 id="replay-memory-${a}">${t}</h4><span class="memory-flow-budget"></span><span class="memory-flow-count"></span></header>
    <div class="memory-flow-board" data-phase="timeline">
      <ol class="memory-flow-grid" aria-label="Sampled visual observations in action order">${e.steps.map((r) => `<li class="memory-flow-record" data-state="pending">
        <div class="memory-flow-slot"><img src="${o(r)}" width="208" height="122" alt=""><canvas width="338" height="218" aria-hidden="true" hidden></canvas></div>
        <span class="replay-memory-label">Step ${r}</span></li>`).join("")}</ol>
      <div class="memory-flow-stack" aria-hidden="true" hidden><div class="memory-flow-deck"></div></div>
    </div></section>`;
}
function ba(e, t) {
  const a = e.querySelector(".memory-flow-board"), o = e.querySelector(".memory-flow-stack"), r = e.querySelector(".memory-flow-deck"), s = e.querySelector(".memory-flow-count"), i = e.querySelector(".memory-flow-budget"), d = [...e.querySelectorAll(".memory-flow-record")].map((m) => ({ element: m, image: m.querySelector("img"), canvas: m.querySelector("canvas"), state: "pending" }));
  let h = -1, u = !1, n = 0;
  function g() {
    cancelAnimationFrame(n), d.forEach(({ element: m, canvas: f }) => {
      f.hidden = !0, m.classList.remove("is-dissolving");
    });
  }
  return (m, f, c, p, b, S) => {
    if (h === m && u === p && !S) return;
    g();
    const k = a.getBoundingClientRect();
    b && (b = k.bottom > 0 && k.top < innerHeight);
    const v = t.requests[m - 1], l = [], $ = [];
    if (d.forEach((w, x) => {
      const M = t.steps[x], L = (v == null ? void 0 : v.states[x]) ?? "pending", R = L === "kept" && M === f && !p ? "current" : L;
      R === "dropped" && (w.state === "kept" || w.state === "current") && w.image.naturalWidth && l.push(w), (R === "kept" || R === "current") && $.push(w), w.state = R, w.element.dataset.state = R, w.element.setAttribute("aria-label", `Action ${M} · ${_e[R]}`), w.element.title = _e[R];
    }), i.textContent = c === void 0 ? "—" : `${c.toLocaleString("en-US")} input tokens`, s.textContent = v ? `${v.images} / ${v.candidates} images sent · ${$.length} / ${d.length} sample cards included` : "Waiting for first request", o.hidden = !p || !$.length, p && $.length && !u) {
      const w = r.getBoundingClientRect();
      r.replaceChildren(...$.map(({ image: x }, M) => {
        const L = document.createElement("img");
        L.className = "memory-flow-layer", L.src = x.src, L.alt = "";
        const R = M - ($.length - 1) / 2;
        if (L.style.setProperty("--pile-layer", String($.length - M)), L.style.setProperty("--pile-rest", `translate(${R * 7}px, ${R * 3}px) rotate(${R * 2}deg)`), b && w.width) {
          const A = x.getBoundingClientRect();
          L.style.setProperty("--pile-start", `translate(${A.left - w.left}px, ${A.top - w.top}px) scale(${A.width / w.width})`), L.style.setProperty("--pile-delay", `${M * 35}ms`), L.classList.add("memory-flow-layer-in");
        }
        return L;
      }));
    } else p || r.replaceChildren();
    if (a.dataset.phase = o.hidden ? "timeline" : "stack", b && !p && m > h && l.length) {
      const w = performance.now();
      for (const { element: M, canvas: L, image: R } of l)
        M.classList.add("is-dissolving"), Ye(L, R, 0), L.hidden = !1;
      const x = (M) => {
        const L = (M - w) / 520;
        if (L >= 1) {
          g();
          return;
        }
        for (const { canvas: R, image: A } of l) Ye(R, A, L);
        n = requestAnimationFrame(x);
      };
      n = requestAnimationFrame(x);
    }
    h = m, u = p;
  };
}
const va = {
  input: "Input tokens",
  cached: "Cached tokens",
  latency: "Request latency"
}, wa = new Intl.NumberFormat("en", { notation: "compact", maximumFractionDigits: 1 }), xa = new Intl.NumberFormat("en"), ft = { time: 0, requests: 0, input: 0, cached: 0, latency: 0 };
function Qe(e, t = !1) {
  const a = t ? Math.floor(e * 10 + 1e-3) / 10 : Math.floor(e);
  return `${Math.floor(a / 60)}:${(a % 60).toFixed(t ? 1 : 0).padStart(t ? 4 : 2, "0")}`;
}
function $a(e, t) {
  let a = ft;
  return e.map((o, r) => a = {
    time: t[r],
    requests: r + 1,
    input: a.input + (o.input ?? 0),
    cached: a.cached + (o.cached ?? 0),
    latency: a.latency + (o.latency ?? 0)
  });
}
const yt = `
  <section class="replay-log-chart" aria-label="Synchronized request log">
    <div class="replay-log-plot">
      <canvas height="180" role="img" aria-label="Cumulative request metrics up to the current video time"></canvas>
      <div class="replay-log-legend"></div>
    </div>
    <div class="replay-log-head">
      <h4>Request log over time</h4>
      <div class="controls" role="group" aria-label="Chart metric">
        ${Object.entries(va).map(([e, t]) => `<button type="button" data-log-metric="${e}">${t}</button>`).join("")}
      </div>
    </div>
  </section>`;
function bt(e, t, a = "input", o = "Video time") {
  const r = e.querySelector("canvas"), s = r.getContext("2d"), i = [...e.querySelectorAll("[data-log-metric]")], d = e.querySelector(".replay-log-plot"), h = e.querySelector(".replay-log-legend"), u = matchMedia("(prefers-reduced-motion: reduce)");
  h.innerHTML = t.map((l) => `<div style="--run-color:${l.color}"><span>${l.name}</span><strong></strong><small></small></div>`).join("");
  const n = [...h.querySelectorAll("div")].map((l) => ({
    element: l,
    value: l.querySelector("strong"),
    caption: l.querySelector("small")
  }));
  let g = a, m = a, f = 0, c, p = t.map(() => 0), b = t.map(() => !0);
  const S = Math.max(...t.map((l) => l.duration));
  function k() {
    const l = t.map((P, K) => ka(P.points, p[K]));
    if (n.forEach(({ element: P, value: K, caption: H }, _) => {
      P.hidden = !b[_];
      const J = l[_];
      P.dataset.requests = String(J.requests), P.dataset.time = p[_].toFixed(2), K.textContent = g === "latency" ? `${J.latency.toFixed(2)} s` : `${xa.format(J[g])} tokens`, H.textContent = `${J.requests} requests · ${Qe(p[_], !0)}`;
    }), !s || r.clientWidth === 0) return;
    const $ = r.clientWidth, w = r.clientHeight, x = window.devicePixelRatio || 1, M = [Math.round($ * x), Math.round(w * x)];
    (r.width !== M[0] || r.height !== M[1]) && (r.width = M[0], r.height = M[1]), s.setTransform(x, 0, 0, x, 0, 0), s.clearRect(0, 0, $, w);
    const L = getComputedStyle(e), R = L.getPropertyValue("--muted").trim() || "#a5a6ba", A = L.getPropertyValue("--line-strong").trim() || "#4a4d62", N = 16, T = w - 45, j = 52, B = $ - 15, G = Math.max(1, ...t.map((P) => {
      var K;
      return ((K = P.points.at(-1)) == null ? void 0 : K[g]) ?? 0;
    })), U = (P) => j + (B - j) * P / S, Q = (P) => T - (T - N) * P / G;
    s.font = "11px ui-monospace, monospace", s.textBaseline = "middle", s.fillStyle = R, s.strokeStyle = A, s.lineWidth = 1, s.textAlign = "right";
    for (let P = 0; P <= 4; P++) {
      const K = G * P / 4, H = Q(K);
      s.beginPath(), s.moveTo(j, H), s.lineTo(B, H), s.stroke(), s.fillText(wa.format(K), j - 8, H);
    }
    s.textAlign = "center";
    const I = $ < 420 ? 2 : 4;
    for (let P = 0; P <= I; P++) {
      const K = S * P / I;
      s.fillText(Qe(K), U(K), T + 14);
    }
    s.fillText(o, (j + B) / 2, T + 32);
    function X(P) {
      s.beginPath(), s.moveTo(U(P), N), s.lineTo(U(P), T), s.stroke();
    }
    t.forEach((P, K) => {
      if (!b[K]) return;
      const H = Math.max(0, Math.min(p[K], P.duration));
      s.strokeStyle = P.color, s.fillStyle = P.color, s.globalAlpha = 0.33, s.lineWidth = 1, s.setLineDash([3, 4]);
      for (const _ of P.cuts ?? []) _ <= H && X(_);
      s.setLineDash([]), s.globalAlpha = 0.65, X(H), s.globalAlpha = 1, D(P, H), s.beginPath(), s.arc(U(H), Q(l[K][g]), 4, 0, 2 * Math.PI), s.fill();
    });
    function D(P, K) {
      var _, J;
      let H = 0;
      s.lineWidth = 2, s.beginPath(), s.moveTo(j, Q(((_ = P.points[0]) == null ? void 0 : _.time) === 0 ? P.points[0][g] : 0)), ((J = P.points[0]) == null ? void 0 : J.time) === 0 && (H = P.points[0][g]);
      for (const re of P.points) {
        if (re.time > K + 1e-3) break;
        s.lineTo(U(Math.min(re.time, K)), Q(H)), H = re[g], s.lineTo(U(Math.min(re.time, K)), Q(H));
      }
      s.lineTo(U(K), Q(H)), s.stroke();
    }
  }
  async function v(l, $ = !0) {
    var x;
    const w = ++f;
    if (m = l, c == null || c.cancel(), c = void 0, i.forEach((M) => M.setAttribute("aria-pressed", String(M.dataset.logMetric === l))), l === g || !$ || u.matches || typeof d.animate != "function" || ((x = document.querySelector("#motion-toggle")) == null ? void 0 : x.getAttribute("aria-pressed")) === "true") {
      g = l, k();
      return;
    }
    try {
      if (c = d.animate([
        { opacity: 1, transform: "translateY(0)" },
        { opacity: 0, transform: "translateY(-8px)" }
      ], { duration: 120, easing: "ease-in", fill: "forwards" }), await c.finished, w !== f) return;
      g = l, k(), c.cancel(), c = d.animate([
        { opacity: 0, transform: "translateY(10px)" },
        { opacity: 1, transform: "translateY(0)" }
      ], { duration: 220, easing: "cubic-bezier(.16,1,.3,1)" }), await c.finished;
    } catch {
      if (w !== f) return;
      g = l, k();
    }
    w === f && (c == null || c.cancel(), c = void 0);
  }
  return i.forEach((l) => l.addEventListener("click", () => {
    v(l.dataset.logMetric);
  })), u.addEventListener("change", () => {
    v(m, !1);
  }), typeof ResizeObserver < "u" && new ResizeObserver(k).observe(r), v(g, !1), (l, $ = b) => {
    p = l, b = $, k();
  };
}
function ka(e, t) {
  for (let a = e.length - 1; a >= 0; a--)
    if (e[a].time <= t + 1e-3) return e[a];
  return ft;
}
const Sa = { label: "LIBERO · Fill the basket", title: "Pack the cream cheese and tomato sauce.", eyebrow: "LIBERO-PRO · 10-Task · Task 00 · Agent-as-Policy · Seed 0", chapters: [0, 4, 7.95, 11.95, 15.95, 19.9, 23.9] }, Ma = {
  libero: Sa,
  "libero-mug": { label: "LIBERO · Moka pot", title: "Moka pot on the stove.", eyebrow: "LIBERO-PRO · 10-Swap · Task 02 · Agent-as-Policy · Seed 1", chapters: [0, 3.05, 6.1, 9.15, 12.2, 15.25, 18.3] },
  "libero-bowl": { label: "LIBERO · Bowl on plate", title: "Move the black bowl from the cabinet.", eyebrow: "LIBERO-PRO · Spatial-Task · Task 07 · Agent-as-Policy · Seed 2", chapters: [0, 2.5, 5.05, 7.6, 10.1, 12.6, 15.15] },
  "libero-drawer": { label: "LIBERO · Top drawer", title: "Store the cream cheese.", eyebrow: "LIBERO-PRO · Goal-Task · Task 03 · Agent-as-Policy · Seed 2", chapters: [0, 3.95, 7.9, 11.9, 15.85, 19.8, 23.75] },
  "libero-pudding": { label: "LIBERO · Pudding in basket", title: "Put away the chocolate pudding.", eyebrow: "LIBERO-PRO · Object-Task · Task 09 · Agent-as-Policy · Seed 1", chapters: [0, 1.2, 2.35, 3.5, 4.7, 5.9, 7.05] },
  "libero-cabinet": { label: "LIBERO · Bowl on cabinet", title: "Place the bowl on top of the drawer unit.", eyebrow: "LIBERO-PRO · Goal-Swap · Task 04 · Agent + VLA · Seed 2", chapters: [0, 2.25, 4.5, 6.8, 9.05, 11.3, 13.55] },
  "robocasa-toast": { label: "RoboCasa · Toast & serve", title: "Toast the bread and serve it.", eyebrow: "RoboCasa · Composite-Seen · Agent-as-Policy · Seed 3", chapters: [0, 17.4, 34.85, 52.3, 69.7, 87.1, 104.55] },
  "robocasa-scrub": { label: "RoboCasa · Cutting board", title: "Scrub the cutting board.", eyebrow: "RoboCasa · Composite-Seen · Agent-as-Policy · Seed 5", chapters: [0, 18.8, 37.55, 56.3, 75.1, 93.9, 112.65] },
  "robocasa-microwave": { label: "RoboCasa · Microwave", title: "Start the microwave.", eyebrow: "RoboCasa · Atomic · Agent-as-Policy · Seed 1", chapters: [0, 3.15, 6.35, 9.5, 12.65, 15.85, 19] },
  "robocasa-fridge": { label: "RoboCasa · Fridge door", title: "Close the fridge door.", eyebrow: "RoboCasa · Atomic · Agent-as-Policy · Seed 2", chapters: [0, 4.95, 9.9, 14.85, 19.8, 24.75, 29.7] }
}, he = ["Full History", "SKIM"], Be = new Intl.NumberFormat("en-US"), Je = (e) => `${e.toFixed(2)} s`, Ce = (e) => e === null ? "Not reported" : Be.format(e), Pe = (e, t) => e.requests.reduce((a, o) => a + (o[t] ?? 0), 0), ze = Ma, et = new URL(import.meta.url).searchParams.get("v"), Aa = et ? "?v=" + encodeURIComponent(et) : "";
function vt(e, t) {
  return `./assets/replays/${e}/${t}${Aa}`;
}
const Ea = (e) => `${Math.floor(e / 60)}:${String(Math.floor(e % 60)).padStart(2, "0")}`;
async function qa(e, t) {
  const { title: a, eyebrow: o, chapters: r } = ze[t], s = t.startsWith("robocasa") ? "latency" : "input", i = (y) => vt(t, y), [d, h, u] = await Promise.all(
    ["episode.json", "frame-map.json", "memory.json"].map((y) => fetch(i(y)))
  );
  if (!d.ok || !h.ok || !u.ok) throw new Error("Could not load the local replay data.");
  const n = await d.json(), g = await h.json(), m = await u.json(), f = n.runs.map((y) => g[y.mode]), c = f.map(({ fps: y, endFrames: C }) => C[C.length - 1] / y), p = Math.max(...c), b = n.runs.reduce((y, C) => y + C.requests.length, 0), S = n.runs.map((y) => y.requests.filter((C) => C.input !== null).length), k = n.runs.some((y, C) => S[C] < y.requests.length), v = f.some((y) => y.alignment === "estimated");
  e.innerHTML = `
    <div class="replay-panel">
      <header class="experiment-case-heading"><p class="eyebrow">${o}</p>
      <h3 id="${t}-title">${a}</h3><p data-instruction></p>${n.model ? `<p class="replay-note">Model · ${n.model}</p>` : ""}</header>
      <div class="experiment-layout">
      <div class="experiment-media">
      <div class="pixel-vessels replay-sim-pair">${n.runs.map((y, C) => `<figure class="pixel-vessel pixel-vessel-${C}">
        <figcaption><span class="pixel-key" aria-hidden="true"></span><strong>${he[C]}</strong></figcaption>
        <video muted playsinline preload="metadata" aria-label="${he[C]} simulation recording" poster="${i(C === 0 ? "cover.webp" : "nc-cover.webp")}" src="${i(y.mode + ".mp4")}"></video>
      </figure>`).join("")}</div>
      </div>
      <div class="experiment-log">
      ${yt}
      </div>
      <div class="experiment-playback">
      <div class="replay-scrub"><button class="button replay-play" id="${t}-stats-play" type="button" aria-label="播放" aria-pressed="false" disabled></button><label for="${t}-time"><output id="${t}-clock">0:00.0 / ${de(p)}</output></label><input id="${t}-time" type="range" min="0" max="${p}" step="0.05" value="0" aria-label="播放进度" disabled></div>
      <p class="replay-note" data-sync-error role="status" hidden></p>
      ${mt}
      <p class="replay-note">${v ? "Estimated video alignment. Unreported internal action frames are fitted to each recording’s length. " : ""}Requests are grouped at the end of their logged action. Setup requests appear at 0:00. Token counts and summed model request latency come from the request logs. The recordings omit model waiting time.</p>
      ${k ? `<p class="replay-note">Token usage reported: ${n.runs.map((y, C) => `${he[C]} ${S[C]}/${y.requests.length}`).join(" · ")}. Latency includes all requests.</p>` : ""}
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
        <div class="memory-flow-methods">${n.runs.map((y, C) => ya(m[y.mode], he[C], `${t}-${C}`, (E) => i(`${y.mode}-obs-${E}.jpg`))).join("")}</div>
        <p class="replay-note">The token badge shows the current request. The main chart shows cumulative usage.</p>
      </section>
      <div class="replay-head replay-history"><div><p class="eyebrow">Task History</p><h3>Jump to a recorded moment</h3></div><span class="replay-tag">Full History thumbnails · shared video clock</span></div>
      <div class="replay-frames">${r.map((y, C) => `<button type="button" data-chapter="${y}" aria-pressed="${C === 0}" disabled><img width="256" height="256" src="${i("frame-" + y + ".jpg")}" alt="" loading="lazy"><span>${y === 0 ? "Initial scene" : C === r.length - 1 ? "Final scene" : `Checkpoint ${String(C).padStart(2, "0")}`} <b>${Ea(y)}</b></span></button>`).join("")}</div>
      </div>
      <section aria-labelledby="${t}-request-log"><h3 id="${t}-request-log">Request data (${b} rows)</h3><div class="cost-scroll" role="region" aria-label="Request data" tabindex="0">
      <table class="cost-table"><thead><tr>${["Run", "Request", "Latest action", v ? "Estimated video time" : "Video time", "Input tokens", "Cached input", "Output tokens", "Latency"].map((y) => `<th scope="col">${y}</th>`).join("")}</tr></thead><tbody>${n.runs.map((y, C) => y.requests.map((E, z) => `<tr><th scope="row">${he[C]}</th><td>${z + 1}</td><td>${E.step ?? "—"}</td><td>${E.step === null ? "Setup" : `${(f[C].endFrames[E.step] / f[C].fps).toFixed(2)} s`}</td><td>${Ce(E.input)}</td><td>${Ce(E.cached)}</td><td>${Ce(E.output)}</td><td>${Je(E.latency)}</td></tr>`).join("")).join("")}</tbody></table></div></section>
      <section aria-labelledby="${t}-totals-title"><h3 id="${t}-totals-title">Episode totals</h3>
      <div class="cost-scroll" role="region" aria-label="Episode totals" tabindex="0"><table class="cost-table"><thead><tr><th scope="col">Metric</th>${he.map((y) => `<th scope="col">${y}</th>`).join("")}</tr></thead><tbody>${[
    ["Task outcome", ...n.runs.map((y) => y.success ? "Success" : "Failure")],
    ["Robot actions", ...n.runs.map((y) => y.steps)],
    ["Model requests", ...n.runs.map((y) => y.requests.length)],
    ["Total input tokens (incl. cached)", ...n.runs.map((y) => Be.format(Pe(y, "input")))],
    ["Total cached input tokens", ...n.runs.map((y) => Be.format(Pe(y, "cached")))],
    ["Summed model request latency", ...n.runs.map((y) => Je(Pe(y, "latency")))],
    ...n.runs.every((y) => y.elapsed !== void 0) ? [["Total run elapsed", ...n.runs.map((y) => `${y.elapsed.toFixed(1)} s`)]] : [],
    ["Task wall-clock duration", ...n.runs.map((y) => `${y.duration.toFixed(2)} s`)]
  ].map(([y, C, E]) => `<tr><th scope="row">${y}</th><td>${C}</td><td>${E}</td></tr>`).join("")}</tbody></table></div>
      <p class="replay-note">Both runs start with the same task and seed. Totals reflect each run’s request count and usage per request.</p>
      </section>
      </div>
      </dialog>
      </div>
    </div>`, e.querySelector("[data-instruction]").textContent = n.task;
  const l = [...e.querySelectorAll("video")], $ = l[c.indexOf(p)], w = [...e.querySelectorAll("[data-chapter]")], x = e.querySelector(`#${t}-time`), M = e.querySelector(`#${t}-clock`), L = e.querySelector(`#${t}-stats-play`), R = e.querySelector(".replay-information-dialog"), A = e.querySelector("[data-information-open]"), N = e.querySelector("[data-sync-error]"), T = [...e.querySelectorAll(".replay-memory .memory-flow-method")].map((y, C) => ba(y, m[n.runs[C].mode])), j = window.matchMedia("(prefers-reduced-motion: reduce)"), B = document.querySelector("#motion-toggle"), G = f.map((y) => y.endFrames.map((C) => C / y.fps)), U = n.runs.map((y, C) => y.requests.map((E) => E.step === null ? 0 : G[C][E.step])), Q = bt(e.querySelector(".replay-log-chart"), n.runs.map((y, C) => ({
    name: he[C],
    color: C === 0 ? "#646158" : "#346b59",
    duration: c[C],
    points: $a(y.requests, U[C])
  })), s);
  let I = 0, X = !1, D = 0;
  function P(y = !1, C = !1) {
    x.value = String(I), M.value = `${de(I)} / ${de(p)}`, L.setAttribute("aria-pressed", String(X)), L.setAttribute("aria-label", X ? "暂停" : I >= p ? "重新播放" : "播放");
    const E = r.filter((z) => z <= I + 1e-3).length - 1;
    w.forEach((z, F) => z.setAttribute("aria-pressed", String(F === E))), Q(c.map((z) => Math.min(I, z))), n.runs.forEach((z, F) => {
      const oe = U[F].filter((Le) => Le <= I + 1e-3).length, te = I >= c[F], ee = z.requests[oe - 1];
      T[F](oe, (ee == null ? void 0 : ee.step) ?? null, (ee == null ? void 0 : ee.input) ?? void 0, te, y && !j.matches && (B == null ? void 0 : B.getAttribute("aria-pressed")) !== "true", C || !y);
    });
  }
  function K() {
    D++, X = !1, l.forEach((y) => y.pause());
  }
  function H(y) {
    K(), I = Math.max(0, Math.min(y, p)), l.forEach((C, E) => {
      C.currentTime = Math.min(I, c[E]);
    }), P(!1, !0);
  }
  function _(y) {
    N.hidden = !1, N.textContent = y;
  }
  function J(y) {
    L.disabled = x.disabled = !y, w.forEach((C) => {
      C.disabled = !y;
    });
  }
  async function re() {
    if (X) {
      I = $.currentTime, H(I);
      return;
    }
    I >= p ? H(0) : H(I), N.hidden = !0;
    const y = D;
    X = !0, P();
    try {
      await Promise.all(l.map((C, E) => I < c[E] ? C.play() : Promise.resolve()));
    } catch {
      y === D && (K(), P(), _("Playback could not start. Try playing again."));
    }
  }
  L.addEventListener("click", () => {
    re();
  }), $.addEventListener("timeupdate", () => {
    X && (I = $.currentTime, l.forEach((y, C) => {
      y !== $ && (I >= c[C] ? (y.paused || y.pause(), y.currentTime !== c[C] && (y.currentTime = c[C])) : !y.seeking && Math.abs(y.currentTime - I) > 0.15 && (y.currentTime = I));
    }), P(!0));
  }), $.addEventListener("ended", () => {
    X && (K(), I = p, P(!0, !0));
  });
  function be() {
    if (!l.some((y) => y.readyState < 1)) {
      if (l.some((y, C) => Math.abs(y.duration - c[C]) >= 0.05)) {
        _("The recording lengths do not match the local action frame map.");
        return;
      }
      N.hidden = !0, J(!0), I > 0 && H(I);
    }
  }
  return l.forEach((y) => y.addEventListener("loadedmetadata", be)), gt(e, l, () => {
    K(), J(!1), N.hidden = !0, P();
  }), x.addEventListener("input", () => H(x.valueAsNumber)), w.forEach((y) => y.addEventListener("click", () => H(Number(y.dataset.chapter)))), A.addEventListener("click", () => {
    R.open || (R.showModal(), P(!1, !0));
  }), R.querySelector("[data-information-close]").addEventListener("click", () => R.close()), R.addEventListener("click", (y) => {
    if (y.target !== R) return;
    const C = R.getBoundingClientRect();
    (y.clientX < C.left || y.clientX > C.right || y.clientY < C.top || y.clientY > C.bottom) && R.close();
  }), j.addEventListener("change", () => P()), B == null || B.addEventListener("click", () => {
    B.getAttribute("aria-pressed") === "true" && X && H($.currentTime);
  }), document.addEventListener("visibilitychange", () => {
    document.hidden && X && H($.currentTime);
  }), P(), be(), ha(e, l, L, re), {
    stop: () => {
      X && H($.currentTime), R.close();
    }
  };
}
function La(e, t, a) {
  const o = e.querySelector(".experiment-media"), r = [...o.querySelectorAll("video")], s = e.querySelector(".replay-play"), i = e.querySelector(".replay-scrub input"), d = e.querySelector(".replay-scrub output"), h = e.querySelector("[data-playback-error]"), u = document.querySelector("#motion-toggle"), n = r.map((A) => A.parentElement.querySelector(".clip-end"));
  let g = r.map(() => 0), m = 0, f = !1, c = !1, p = !0, b = !1, S = 0;
  function k(A) {
    return g[A] > 0 && r[A].currentTime >= g[A] - 1e-3;
  }
  function v() {
    const A = g[m], N = Math.min(A, r[m].currentTime), T = r.map((B, G) => Math.min(g[G], B.currentTime));
    i.value = String(N), d.value = `${de(N)} / ${de(A)}`, i.setAttribute("aria-valuetext", d.value);
    const j = k(m);
    s.setAttribute("aria-pressed", String(f)), s.setAttribute("aria-label", f ? "暂停" : j ? "重新播放" : "播放"), n.forEach((B, G) => {
      B.hidden = !k(G);
    }), t(T);
  }
  function l(A = !1) {
    p = A, S++, f = c = !1, r.forEach((N) => N.pause()), v();
  }
  function $(A) {
    r.forEach((N, T) => {
      N.currentTime = Math.min(A, g[T]);
    }), v();
  }
  async function w() {
    if (s.disabled || f || e.hidden) return;
    p = !0, k(m) && $(0), h.hidden = !0;
    const A = ++S;
    f = !0, v();
    try {
      await Promise.all(r.map((N, T) => k(T) ? void 0 : N.play()));
    } catch {
      if (S !== A) return;
      l(), h.textContent = "Playback could not start. Try playing again.", h.hidden = !1;
    }
  }
  function x(A) {
    s.disabled = i.disabled = !A;
  }
  function M() {
    if (!r.some((A) => A.readyState < 1 || A.error)) {
      if (g = r.map((A) => A.duration), a.some((A, N) => Math.abs(A - g[N]) >= 0.05)) {
        h.textContent = "The recording lengths do not match the timing data.", h.hidden = !1;
        return;
      }
      m = g.indexOf(Math.max(...g)), i.max = String(g[m]), x(!0), v(), R();
    }
  }
  r.forEach((A, N) => {
    A.addEventListener("loadedmetadata", M), A.addEventListener("timeupdate", () => {
      !f || N !== m || A.seeking || (r.forEach((T, j) => {
        if (N === j || T.seeking) return;
        const B = Math.min(g[j], A.currentTime);
        B >= g[j] && !T.paused && T.pause(), (Math.abs(T.currentTime - B) > 0.15 || B === g[j] && !k(j)) && (T.currentTime = B);
      }), v());
    }), A.addEventListener("ended", () => {
      N === m && A.ended && f ? l() : v();
    });
  });
  function L() {
    const A = o.getBoundingClientRect();
    (A.top < 70 || A.bottom > innerHeight) && o.scrollIntoView({ block: "start", behavior: "instant" }), w();
  }
  s.addEventListener("click", () => f ? l() : L()), i.addEventListener("input", () => {
    const A = i.valueAsNumber;
    f && (l(), c = !0), p = !1, $(A);
  }), i.addEventListener("change", () => {
    c && !k(m) && w(), c = !1;
  }), gt(e, r, () => {
    l(), x(!1), h.hidden = !0;
  });
  function R() {
    b && !document.hidden && p && (u == null ? void 0 : u.getAttribute("aria-pressed")) !== "true" && w();
  }
  return typeof IntersectionObserver < "u" && new IntersectionObserver(() => {
    const N = o.getBoundingClientRect(), T = Math.min(innerHeight, N.bottom) - Math.max(70, N.top);
    b = N.height > 0 && T >= 0.35 * N.height, T < 0.1 * N.height && f ? l(!0) : R();
  }, { threshold: [0, 0.1, 0.35], rootMargin: "-70px 0px 0px" }).observe(o), document.addEventListener("visibilitychange", () => {
    document.hidden && f ? l(!0) : R();
  }), u == null || u.addEventListener("click", () => {
    f && u.getAttribute("aria-pressed") === "true" ? l(!0) : R();
  }), x(!1), M(), () => {
    (f || c) && l(!0);
  };
}
const Ra = "Clear Workspace", Ca = [993.3, 2986.9], Pa = 10, Ta = {
  title: Ra,
  seconds: Ca,
  rate: Pa
}, Ia = "Arrange Objects", Fa = [1296.066667, 4908.745], Na = 17, ja = {
  title: Ia,
  seconds: Fa,
  rate: Na
}, Oa = "Organize Tabletop", Ha = [1292.1, 3009.966], Ba = 11, za = {
  title: Oa,
  seconds: Ha,
  rate: Ba
}, Va = "Sort Bottles", Wa = [593.533333, 800.2], Ka = 3, Da = {
  title: Va,
  seconds: Wa,
  rate: Ka
}, qe = {
  "real-robot": { ...Ta, folder: "handoff" },
  "robot-packing": { ...ja, folder: "packing" },
  "robot-desk": { ...za, folder: "desktop" },
  "robot-yam-double-bottle": { ...Da, folder: "bottles" }
}, Te = [
  { name: "SKIM", file: "skim", color: "#346b59" },
  { name: "Full History", file: "full", color: "#646158" }
];
function Ua(e, t) {
  const { folder: a, title: o, seconds: r, rate: s } = qe[t], i = `./assets/replays/complete/${a}/`;
  e.innerHTML = `
    <div class="robot-replay-panel">
      <header class="experiment-case-heading">
        <p class="eyebrow">Real-robot replay</p>
        <h3 id="${t}-title">${o}</h3>
        <p>${s}× playback · Original time above each video</p>
      </header>
      <div class="experiment-layout">
        <div class="real-replay experiment-media">
          <div class="real-replay-videos">
            ${Te.map(({ name: f, file: c }, p) => `
              <figure data-run-panel="${p}" ${p ? `id="${t}-full"` : ""}>
                <figcaption>
                  <strong>${f}</strong>
                  <span><output aria-live="off" data-original-time>0:00.0</output> / ${de(r[p])}</span>
                </figcaption>
                <div class="replay-picture">
                  <video muted playsinline preload="metadata" poster="${i}${p ? "full-cover" : "cover"}.webp"
                    aria-label="${f} · ${o} · ${s}×" src="${i}${c}.mp4"></video>
                  <span class="clip-end" hidden>Completed · ${de(r[p])}</span>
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
            <label for="${t}-time"><output id="${t}-clock">0:00.0 / ${de(Math.max(...r) / s)}</output></label>
            <input id="${t}-time" type="range" min="0" max="0" step="any" value="0" aria-label="播放进度" disabled>
            <span class="recording-speed">${s}×</span>
          </div>
          <p class="replay-note" data-playback-error role="status" hidden></p>
          ${mt}
          <p class="replay-note">Request completion times are approximately aligned to each camera timeline.</p>
          <p class="replay-note" data-usage-note hidden></p>
        </div>
      </div>
    </div>`;
  const d = [...e.querySelectorAll("[data-original-time]")], h = [...e.querySelectorAll("video")];
  let u, n = [0, 0];
  const g = La(e, (f) => {
    n = f.map((c, p) => c >= h[p].duration - 1e-3 ? r[p] : Math.min(r[p], c * s)), d.forEach((c, p) => {
      c.value = de(n[p]);
    }), u == null || u([...n].reverse());
  }, r.map((f) => f / s)), m = e.querySelector("[data-robot-log]");
  return m && fetch(i + "request-log.json").then(async (f) => {
    if (!f.ok) throw new Error("Request log unavailable");
    const c = await f.json();
    m.innerHTML = yt, u = bt(
      m.querySelector(".replay-log-chart"),
      Te.map((b, S) => ({ ...b, ...c[S] })).reverse(),
      "input",
      "Original time"
    ), u([...n].reverse());
    const p = c.flatMap((b, S) => b.missingUsageRequests ? [`${Te[S].name} (${b.missingUsageRequests})`] : []);
    if (p.length) {
      const b = e.querySelector("[data-usage-note]");
      b.textContent = `Token totals exclude requests with missing usage data · ${p.join(", ")}. Latency includes all requests.`, b.hidden = !1;
    }
  }).catch(() => {
    m.innerHTML = '<p role="status">The request log could not load. Refresh the page to retry.</p>';
  }), g;
}
const ce = [
  ...Object.keys(ze).map((e) => ({
    id: e,
    kind: "Simulation",
    label: ze[e].label,
    coverSize: [256, 256]
  })),
  ...Object.keys(qe).map((e) => ({
    id: e,
    kind: "Real robot",
    label: qe[e].title,
    coverSize: e.startsWith("robot-yam-") ? [960, 682] : [960, 540]
  }))
], Me = {
  ...Object.fromEntries(["blue-bowl", "blue-package", "biscuit", "bottle", "sponge", "pink-plate"].map((e) => ["robot-" + e, "real-robot"])),
  "robot-desk-marker": "robot-desk",
  "robot-desk-tissue": "robot-desk",
  "robot-desk-laptop": "robot-desk",
  "robot-desk-pens": "robot-desk",
  "robot-yam-coca-cola": "robot-yam-double-bottle",
  "robot-yam-home": "robot-yam-double-bottle"
};
function Ie(e) {
  var t;
  return ((t = ce.map(({ id: a }, o) => ({ id: a, index: o })).sort((a, o) => o.id.length - a.id.length).find(({ id: a }) => e === a || e.startsWith(`${a}-`))) == null ? void 0 : t.index) ?? -1;
}
const Ga = `
  <section class="shell section" id="experiments" aria-labelledby="experiments-title">
    <header class="section-head">
      <p class="eyebrow">Experiments</p>
      <h2 id="experiments-title">Watch the runs</h2>
      <p class="section-intro">Compare SKIM and Full History side by side. Follow the request log where available.</p>
    </header>
    <div class="experiment-workspace">
      <aside class="experiment-playlist" aria-label="Recording playlist">
        <div class="experiment-playlist-tools">
          <output data-playlist-position aria-live="polite">1 / ${ce.length}</output>
          <div class="experiment-scroll-controls" role="group" aria-label="Scroll recordings">
            <button type="button" data-playlist-scroll="-1" aria-label="Scroll to earlier recordings" aria-controls="experiment-tabs"><span aria-hidden="true">↑</span></button>
            <button type="button" data-playlist-scroll="1" aria-label="Scroll to later recordings" aria-controls="experiment-tabs"><span aria-hidden="true">↓</span></button>
          </div>
        </div>
        <div class="experiment-tabs" id="experiment-tabs" role="tablist" aria-label="Experiment recordings">
          ${ce.map(({ id: e, kind: t, label: a, coverSize: [o, r] }, s) => `
            <button class="experiment-tab" id="${e}-tab" type="button" role="tab" aria-controls="${e}" aria-selected="${s === 0}" tabindex="${s === 0 ? 0 : -1}">
              <img src="${t === "Real robot" ? "./assets/replays/complete/" + qe[e].folder + "/cover.webp" : vt(e, "cover.webp")}" alt="" width="${o}" height="${r}" loading="lazy" decoding="async">
              <span class="experiment-tab-copy"><small>${t}</small><strong>${a}</strong></span>
              <span class="experiment-tab-icon" aria-hidden="true"></span>
            </button>`).join("")}
        </div>
      </aside>
      <div class="experiment-stage">
        ${ce.map(({ id: e, label: t, kind: a }, o) => `<div class="experiment-panel${a === "Simulation" ? " recorded-replay" : ""}" id="${e}" role="tabpanel" aria-labelledby="${e}-tab"${o ? " hidden" : ""} tabindex="0">
          <p data-replay-loading role="status">Loading ${t} recording…</p>
        </div>`).join("")}
      </div>
    </div>
  </section>`;
function Xa(e, t) {
  const a = e.querySelector(".experiment-tabs"), o = ce.map(({ id: l }) => e.querySelector(`#${l}-tab`)), r = ce.map(({ id: l }) => e.querySelector(`#${l}`)), s = r.map(() => {
  }), i = r.map(() => !1), d = e.querySelector("[data-playlist-position]"), h = [...e.querySelectorAll("[data-playlist-scroll]")], u = matchMedia("(min-width: 820px)"), n = matchMedia("(prefers-reduced-motion: reduce)");
  let g = 0;
  function m() {
    const l = u.matches ? a.scrollTop : a.scrollLeft, $ = u.matches ? a.scrollHeight - a.clientHeight : a.scrollWidth - a.clientWidth;
    h[0].disabled = l <= 1, h[1].disabled = l >= $ - 1;
  }
  function f() {
    const l = a.getBoundingClientRect(), $ = o[g].getBoundingClientRect(), w = u.matches ? $.top - l.top : $.left - l.left, x = u.matches ? $.bottom - l.bottom : $.right - l.right;
    if (w >= 2 && x <= -2) return;
    if (u.matches) {
      const L = parseFloat(getComputedStyle(a).rowGap) || 0, R = $.height + L, A = Math.max(1, Math.floor((a.clientHeight - 6 + L) / R)), N = w < 3 ? g : g - A + 1;
      a.scrollTo({ top: Math.max(0, N * R), behavior: "instant" });
      return;
    }
    const M = w < 3 ? w - 3 : x + 3;
    a.scrollBy({
      left: M,
      behavior: "instant"
    });
  }
  function c() {
    const l = parseFloat(getComputedStyle(a).rowGap) || 0;
    a.style.setProperty("--playlist-height", `${o[0].getBoundingClientRect().height * 4 + l * 3 + 6}px`), a.setAttribute("aria-orientation", u.matches ? "vertical" : "horizontal"), m(), f();
  }
  u.addEventListener("change", c), new ResizeObserver(c).observe(o[0]), a.addEventListener("scroll", m, { passive: !0 }), h.forEach((l) => l.addEventListener("click", () => {
    const $ = Number(l.dataset.playlistScroll), w = parseFloat(getComputedStyle(a).rowGap) || 0, x = o[0].getBoundingClientRect().height + w, M = Math.max(1, Math.floor((a.clientHeight - 6 + w) / x));
    a.scrollBy({
      top: u.matches ? $ * x * M : 0,
      left: u.matches ? 0 : $ * a.clientWidth,
      behavior: n.matches ? "instant" : "smooth"
    });
  }));
  function p(l) {
    if (i[l]) return;
    i[l] = !0;
    const $ = ce[l], w = r[l];
    if ($.kind === "Real robot") {
      s[l] = Ua(w, $.id);
      return;
    }
    qa(w, $.id).then(({ stop: x }) => {
      s[l] = x, g !== l && x(), Ie(location.hash.slice(1)) === l && t();
    }).catch(() => {
      i[l] = !1, w.innerHTML = `<p role="status">The ${$.label} recording could not load.</p><button class="button" type="button">Retry loading</button>`, w.querySelector("button").addEventListener("click", () => p(l));
    });
  }
  function b(l) {
    var $;
    l !== g && (($ = s[g]) == null || $.call(s)), g = l, r.forEach((w, x) => {
      w.hidden = x !== l;
    }), o.forEach((w, x) => {
      w.setAttribute("aria-selected", String(x === l)), w.tabIndex = x === l ? 0 : -1;
    }), d.value = `${l + 1} / ${ce.length}`, p(l), requestAnimationFrame(f);
  }
  o.forEach((l, $) => {
    function w(x) {
      b(x), history.replaceState(null, "", `#${ce[x].id}`);
    }
    l.addEventListener("click", () => w($)), l.addEventListener("keydown", (x) => {
      const M = x.key, L = u.matches ? "ArrowDown" : "ArrowRight", R = u.matches ? "ArrowUp" : "ArrowLeft";
      if (![L, R, "Home", "End"].includes(M)) return;
      x.preventDefault();
      const A = M === "Home" ? 0 : M === "End" ? o.length - 1 : ($ + (M === L ? 1 : -1) + o.length) % o.length;
      w(A), o[A].focus({ preventScroll: !0 });
    });
  });
  function S(l) {
    const $ = Object.keys(Me).find((x) => l === x || l.startsWith(x + "-"));
    if ($) {
      l = Me[$], history.replaceState(null, "", "#" + l);
      const x = document.getElementById(l);
      requestAnimationFrame(() => x == null ? void 0 : x.scrollIntoView({ behavior: "instant" }));
    }
    const w = Ie(l);
    w >= 0 && b(w);
  }
  const k = location.hash.slice(1), v = Ie(Object.hasOwn(Me, k) ? Me[k] : k);
  return b(Math.max(0, v)), c(), S;
}
const wt = [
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
], Ve = wt.flatMap((e) => e.results), Za = new Intl.NumberFormat("en-US", {
  signDisplay: "always",
  minimumFractionDigits: 1,
  maximumFractionDigits: 1
});
function Fe(e) {
  const t = Ve.reduce((a, o) => {
    const [r, s] = o[e], i = Number(s) - Number(r);
    return a + (e === 1 ? i : i / Number(r) * 100);
  }, 0) / Ve.length;
  return `${Za.format(t).replace("-", "−")}${e === 1 ? " pp" : "%"}`;
}
const Ya = {
  title: "Simulation",
  numbers: [
    [Fe(2), "Input tokens"],
    [Fe(3), "Latency"],
    [Fe(1), "Success rate change"]
  ],
  note: `Equal-weight averages of per-setting changes for SKIM-Zero vs. Full History across all ${Ve.length} settings in Table 1.`
}, Ne = ["Success rate (%)", "Input tokens (k)", "Wall-clock latency (s)"];
function _a([e, t, a], o) {
  const r = o === 0 ? Number(t) - Number(e) : Number(e) - Number(t);
  return `<td>${r <= 0 ? `<strong>${e}</strong>` : e}</td>
    <td class="simulation-skim">${r >= 0 ? `<strong>${t}</strong>` : t}${a ? `<small class="simulation-change${r < 0 ? " is-decrease" : ""}">${a}</small>` : ""}</td>`;
}
const Qa = `
  <section id="table-1" class="simulation-results" aria-labelledby="table-1-title">
    <h3 id="table-1-title">Table 1. Simulation results</h3>
    <p id="table-1-note">Success rates use all valid episodes. Input tokens and wall-clock latency are averaged over matched successful episodes. Success differences are in percentage points (pp).</p>
    <a class="simulation-replay-link" href="#libero">Watch replays with synchronized logs ↑</a>
    <p class="simulation-scroll-hint">Scroll horizontally to see all metrics.</p>
    <div class="simulation-table-scroll" role="region" aria-labelledby="table-1-title" tabindex="0">
      <table class="simulation-table" aria-labelledby="table-1-title" aria-describedby="table-1-note">
        <colgroup></colgroup>
        ${Ne.map(() => '<colgroup span="2"></colgroup>').join("")}
        <thead>
          <tr><th scope="col" rowspan="2">Paradigm</th>${Ne.map((e) => `<th scope="colgroup" colspan="2">${e}</th>`).join("")}</tr>
          <tr>${Ne.map(() => '<th scope="col">Full History</th><th scope="col" class="simulation-skim">SKIM-Zero</th>').join("")}</tr>
        </thead>
        ${wt.map(({ benchmark: e, name: t, results: a }) => `<tbody>
          <tr class="simulation-suite"><th scope="rowgroup" colspan="7"><span class="simulation-suite-label"><strong>${e}</strong> · ${t}</span></th></tr>
          ${a.map(([o, ...r]) => `<tr><th scope="row">${o}</th>${r.map(_a).join("")}</tr>`).join("")}
        </tbody>`).join("")}
      </table>
    </div>
  </section>`, Ue = (e, t = 0, a = 1) => Math.max(t, Math.min(a, e)), Ja = (e) => {
  const t = Ue(e);
  return t * t * (3 - 2 * t);
};
function eo(e) {
  var f;
  const t = matchMedia("(prefers-reduced-motion: reduce)"), a = e.querySelector("#motion-toggle"), o = /* @__PURE__ */ new Map();
  let r = !1, s = 0, i = 0, d = 0;
  function h(c) {
    s = 0;
    const p = i ? Math.min(0.08, (c - i) / 1e3) : 0;
    if (i && c - i < 32 && !u()) {
      s = requestAnimationFrame(h);
      return;
    }
    i = c, u() || (d += p), o.forEach((b) => {
      b.visible && b.draw(d, u() ? 0 : p);
    }), !u() && [...o.values()].some((b) => b.visible) && (s = requestAnimationFrame(h));
  }
  function u() {
    return r || t.matches || document.hidden || !m;
  }
  function n() {
    s || (i = 0, s = requestAnimationFrame(h));
  }
  function g() {
    e.dataset.motion = u() ? "paused" : "running", a.textContent = r ? "Resume motion" : t.matches || !m ? "Motion reduced" : "Pause motion", a.setAttribute("aria-pressed", String(r || t.matches || !m)), a.disabled = t.matches || !m, n();
  }
  const m = typeof IntersectionObserver > "u" ? null : new IntersectionObserver((c) => {
    c.forEach((p) => {
      const b = o.get(p.target);
      b && (b.visible = p.isIntersecting);
    }), n();
  }, { rootMargin: "60px 0px" });
  return a.addEventListener("click", () => {
    r = !r, g();
  }), (f = t.addEventListener) == null || f.call(t, "change", g), document.addEventListener("visibilitychange", g), g(), {
    get reduced() {
      return t.matches || !m;
    },
    get paused() {
      return u();
    },
    refresh: n,
    watch(c, p) {
      o.set(c, { draw: p, visible: !m }), m == null || m.observe(c), p(d, 0);
    }
  };
}
function to(e, t) {
  const a = (o) => {
    const r = Math.sin(o * 127.1 + 311.7) * 43758.5453;
    return r - Math.floor(r);
  };
  ["context", "results"].forEach((o) => {
    const r = e.querySelector(`#${o} .section-head`), s = document.createElement("canvas");
    s.width = 360, s.height = 240, s.className = "particle-glyph", s.setAttribute("aria-hidden", "true"), r.append(s), r.classList.add("has-glyph");
    const i = document.createElement("canvas");
    i.width = 60, i.height = 40;
    const d = i.getContext("2d");
    d.strokeStyle = "#fff", d.fillStyle = "#fff", d.lineWidth = 2, [10, 23, 36, 49].forEach((f, c) => d.fillRect(f, 32 - (c + 1) * 6, 6, (c + 1) * 6)), d.fillRect(7, 34, 50, 1);
    const h = d.getImageData(0, 0, 60, 40).data, u = [];
    for (let f = 0; f < 40; f++) for (let c = 0; c < 60; c++) {
      if (h[(f * 60 + c) * 4 + 3] < 100) continue;
      const p = f * 60 + c, b = Math.sqrt(-2 * Math.log(Math.max(1e-4, a(p + 1)))) * 90, S = a(p + 2) * Math.PI * 2;
      u.push({ x: c * 6, y: f * 6, x0: 180 + Math.cos(S) * b, y0: 120 + Math.sin(S) * b, delay: a(p + 3) * 0.24 });
    }
    const n = s.getContext("2d"), g = getComputedStyle(r).getPropertyValue("--ink").trim() || "#eef0ff";
    let m = 0;
    t.watch(r, (f, c) => {
      const p = s.getBoundingClientRect().top, b = t.reduced ? 1 : Ue((innerHeight * 0.95 - p) / Math.max(1, innerHeight * 0.6));
      m += (b - m) * (c ? 1 - Math.exp(-c / 0.14) : 1), n.clearRect(0, 0, 360, 240), n.fillStyle = g;
      for (let S = 0; S < 180; S++) {
        const k = a(S + Math.floor(f * 2) * 53);
        k < 0.65 || (n.globalAlpha = (0.08 + k * 0.1) * (1 - m * 0.6), n.fillRect(Math.floor(a(S) * 60) * 6, Math.floor(a(S + 9) * 40) * 6, 3, 3));
      }
      u.forEach((S, k) => {
        const v = Ja((m - S.delay) / (1 - S.delay)), l = S.x0 + (S.x - S.x0) * v, $ = S.y0 + (S.y - S.y0) * v;
        n.fillStyle = k % 11 === 0 ? "#0f9d87" : g, n.globalAlpha = 0.35 + v * 0.6, n.fillRect(l, $, 1.5 + v * 2, 1.5 + v * 2), v > 0 && v < 0.95 && (n.strokeStyle = "#0f9d87", n.globalAlpha = 0.1 * Math.sin(v * Math.PI), n.beginPath(), n.moveTo(S.x0, S.y0), n.lineTo(l, $), n.stroke());
      }), n.globalAlpha = 1, s.dataset.progress = m.toFixed(2);
    });
  });
}
function ao(e, t) {
  if (typeof IntersectionObserver > "u") return;
  const a = new IntersectionObserver((o) => o.forEach((r) => {
    r.isIntersecting && (r.target.classList.add("is-revealed"), a.unobserve(r.target), r.target.matches(".results") && r.target.querySelectorAll("dd").forEach((s) => {
      const i = s.textContent, d = i.match(/^([−+]?)(\d+(?:\.\d+)?)(.*)$/);
      if (!d || i.includes("→") || t.reduced || t.paused) return;
      const h = performance.now(), u = d[2].includes(".") ? 1 : 0;
      function n(g) {
        const m = t.paused ? 1 : Ue((g - h) / 1100);
        s.textContent = d[1] + (Number(d[2]) * (1 - Math.pow(1 - m, 3))).toFixed(u) + d[3], m < 1 ? requestAnimationFrame(n) : s.textContent = i;
      }
      requestAnimationFrame(n);
    }));
  }), { threshold: 0.16 });
  e.querySelectorAll(".section-head h2, .results").forEach((o) => {
    if (o.matches("h2")) {
      const r = o.textContent.match(/[^.]+\.?/g) ?? [];
      o.textContent = "", r.forEach((s, i) => {
        const d = document.createElement("span");
        d.className = "reveal-line";
        const h = document.createElement("span");
        h.textContent = s.trim() + " ", h.style.setProperty("--line-index", String(i)), d.append(h), o.append(d);
      });
    }
    o.classList.add("scroll-reveal"), a.observe(o);
  });
}
function oo(e) {
  const t = eo(e);
  Tt(e, t), to(e, t), zt(e), ao(e, t);
}
const tt = (e) => e.replace(/[&<>]/g, (t) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" })[t]);
function so(e) {
  e.classList.add("openers-c");
  const t = [];
  e.querySelectorAll(".section-head").forEach((s) => {
    const i = s.closest("section"), d = s.querySelector(".eyebrow"), h = s.querySelector("h2");
    if (!i || !h) return;
    const u = h.textContent.replace(/\s+/g, " ").trim(), [n, g = ""] = d ? d.textContent.split("·").map((f) => f.trim()) : [u], m = document.createElement("div");
    m.className = "opener-side", m.innerHTML = `<b>${tt(n)}</b>${g ? `<small>${tt(g)}</small>` : ""}<i class="opener-track" aria-hidden="true"><i></i></i>`, d ? d.replaceWith(m) : (s.prepend(m), h.classList.add("opener-hidden")), s.parentElement === i && i.classList.add("opener-grid"), t.push({ section: i, line: m.querySelector(".opener-track > i") });
  });
  let a = 0;
  const o = () => {
    a = 0;
    for (const { section: s, line: i } of t) {
      const d = s.getBoundingClientRect(), h = Math.min(1, Math.max(0, (innerHeight * 0.35 - d.top) / Math.max(1, d.height - innerHeight * 0.5)));
      i.style.transform = `scaleY(${h.toFixed(4)})`;
    }
  }, r = () => {
    a || (a = requestAnimationFrame(o));
  };
  addEventListener("scroll", r, { passive: !0 }), addEventListener("resize", r), o();
}
function ro(e) {
  if (typeof IntersectionObserver > "u" || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const t = [
    [".request-demo", "rise"],
    [".method-policy", "rise"],
    [".experiment-workspace", "rise"],
    [".simulation-results", "rise"],
    [".paper-results", "rise"],
    [".citation", "rise"],
    [".footer", "rise"]
  ], a = new IntersectionObserver((o) => o.forEach((r) => {
    r.isIntersecting && (r.target.classList.add("is-in"), a.unobserve(r.target));
  }), { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });
  for (const [o, r] of t)
    e.querySelectorAll(o).forEach((s, i) => {
      var d;
      s.getBoundingClientRect().top < innerHeight || (s.classList.add("enter", `enter-${r}`), (d = s.parentElement) != null && d.classList.contains("grid") && s.style.setProperty("--enter-delay", `${i * 90}ms`), a.observe(s));
    });
}
const ae = document.querySelector("#app");
if (!ae) throw new Error("Missing #app root element.");
const no = [
  Ya,
  { title: "Real world", numbers: [["−71.9%", "Input tokens"], ["−52.5%", "Latency"], ["+15.3 pp", "Success rate change"]] }
], io = {
  tokens: { label: "Input tokens", values: [20.1, 4.3], unit: "M", reduction: "78.6%" },
  latency: { label: "Latency", values: [81.7, 20.2], unit: " min", reduction: "75.3%" }
};
ae.innerHTML = `
  <header class="content-nav"><div class="shell header">
    <a class="wordmark" href="#top">SKIM<span>.</span></a>
    <nav aria-label="Project sections">
      <a href="#glance">Abstraction</a><a href="#method">Method</a><a href="#experiments">Experiments</a><a href="#results">Results</a>
    </nav>
    <button class="motion-toggle" id="motion-toggle" type="button" aria-pressed="false">Pause motion</button>
  </div></header>
  <section class="shell section" id="glance" aria-labelledby="glance-title">
    <header class="section-head"><p class="eyebrow">Abstraction · Request by request</p><h2 id="glance-title">What belongs in the next request?</h2><p class="section-intro">One growing history, three ways to build the next request.</p></header>
    ${Pt}
  </section>
  <section class="shell section" id="method" aria-labelledby="method-title">
    <header class="section-head">
      <p class="eyebrow">Method</p>
      <h2 id="method-title">Selective context for long-horizon manipulation.</h2>
      <p class="section-intro">Trace how SKIM filters multimodal history, restores selected records in order, and rebuilds the next request.</p>
    </header>
    ${pa}
    <section class="method-example" aria-labelledby="method-example-heading">
      <header class="method-example-heading">
        <h3 id="method-example-heading">Explore scoring and selection</h3>
        <p>See how SKIM scores records, applies coverage, and rebuilds the next request.</p>
      </header>
      ${Bt}
    </section>
    <div class="method-policy" aria-label="Retention policies">
      <p><strong>SKIM-Zero</strong><span>Uses a preset coverage threshold.</span></p>
      <p><strong>SKIM-Adapt</strong><span>Adjusts the coverage threshold by task stage.</span></p>
    </div>
  </section>
  ${Ga}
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
    <div class="grid two">${no.map((e) => `
      <article class="panel results"><h3>${e.title}</h3>
        <dl>${e.numbers.map(([t, a]) => `<div><dt>${a}</dt><dd>${t}</dd></div>`).join("")}</dl>
        ${e.note ? `<p>${e.note}</p>` : ""}
      </article>`).join("")}
    </div>
    ${Qa}
    <details class="paper-results"><summary>Adaptive retention · Paper Table II</summary>
      <p>On in-distribution LIBERO-10 tasks, SKIM-Adapt matches the high-coverage preset at 100% success (331.57k → 277.54k input tokens; 234.13 → 174.34 s). Out of distribution, average success is 3.71 percentage points lower (66.67% to 62.96%), with 287.96k → 255.54k input tokens and 250.25 → 241.91 s.</p>
    </details>
  </section>
  <div class="shell citation" id="citation"><h3>BibTeX</h3><p>Camera-ready citation pending.</p></div>
  <footer class="shell footer"><a class="wordmark" href="#top">SKIM<span>.</span></a><a href="#top">Back to top ↑</a></footer>
`;
oo(ae);
ua(ae);
so(ae);
ro(ae);
const lo = ae.querySelector("#comparison");
function xt(e) {
  const { label: t, values: a, unit: o, reduction: r } = io[e];
  lo.innerHTML = `
    <p class="chart-summary"><strong>${r} lower</strong> <span>${t.toLowerCase()} with SKIM</span></p>
    ${a.map((s, i) => `
      <div class="bar-row">
        <span>${i === 0 ? "Full History" : "SKIM"}</span><strong>${s.toFixed(1)}${o}</strong>
        <div class="track" aria-hidden="true"><div class="bar ${i === 1 ? "skim-bar" : ""}" style="width:${s / Math.max(...a) * 100}%"></div></div>
      </div>`).join("")}`;
}
const at = ae.querySelectorAll("[data-metric]");
at.forEach((e) => e.addEventListener("click", () => {
  at.forEach((t) => t.setAttribute("aria-pressed", String(t === e))), xt(e.dataset.metric === "latency" ? "latency" : "tokens");
}));
const co = Xa(ae, Ge);
xt("tokens");
function Ge() {
  var o, r;
  const e = location.hash.slice(1);
  co(e);
  const t = document.getElementById(e);
  if (!t || !(ae != null && ae.contains(t))) return;
  const a = t.closest(".replay-information-dialog");
  a && !a.open && ((r = (o = a.parentElement) == null ? void 0 : o.querySelector("[data-information-open]")) == null || r.click());
  for (let s = t.parentElement; s && s !== ae; s = s.parentElement)
    s instanceof HTMLDetailsElement && (s.open = !0);
  requestAnimationFrame(() => t.scrollIntoView({ behavior: "instant" }));
}
Ge();
window.addEventListener("hashchange", Ge);
