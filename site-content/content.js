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
], he = [
  { end: 6, label: "Navigate to the dock" },
  { end: 8, label: "Recover from misalignment" },
  { end: 11, label: "Verify the equipment state" },
  { end: 14, label: "Confirm the latch" },
  { end: 16, label: "Decide what to do next" }
];
function At([e, , t, a = 0, o = 0]) {
  return e === "Vision" || e === "Action" ? (t + a) / 2 : e === "Plan" ? (t + a + t * o) / 3 : t;
}
const Me = Mt.map((e, t) => ({ id: t, modality: e[0], title: e[1], value: At(e) })), Et = 0.6;
function at(e, t = Et) {
  const a = /* @__PURE__ */ new Set();
  for (const o of St) {
    const r = e.filter((d) => d.modality === o).sort((d, g) => g.value - d.value || g.id - d.id), s = r.reduce((d, g) => d + g.value, 0);
    let i = 0;
    for (const d of r)
      if (a.add(d.id), i += d.value, t < 1 && s > 0 && i >= s * t) break;
  }
  return a;
}
const ot = 4, qt = 0.85, Ge = 0.9, Lt = 1.6, xe = 3.4, Rt = 2.6, st = [
  { name: "Full", pick: (e) => new Set(e.map((t) => t.id)) },
  { name: "Sliding window", pick: (e) => new Set(e.slice(-ot).map((t) => t.id)) },
  { name: "SKIM", pick: (e) => at(e) }
], Ct = Me.length, Pt = `<div class="panel request-demo" data-playing="false">
  <div class="glance-steps" aria-hidden="true">${he.map((e, t) => `<i data-step="${t}"></i>`).join("")}<button class="glance-replay" type="button" data-request-replay aria-label="Replay">↻</button></div>
  <div class="glance-rows">${st.map((e, t) => `
    <div class="glance-row" data-row="${t}">
      <span class="glance-name">${e.name}</span>
      <ol class="glance-track" aria-label="${e.name}: records in original order">${Me.map((a) => `<li data-id="${a.id}" data-state="none"${a.value >= qt ? ' data-key="true"' : ""} title="${a.id + 1} · ${a.modality} · ${a.title}"></li>`).join("")}</ol>
      <span class="glance-size"><i style="--k:0"></i><b data-count>0</b></span>
    </div>`).join("")}
  </div>
  <div class="glance-legend" aria-hidden="true"><span><i class="kept"></i>sent</span><span><i class="dropped"></i>left out</span><span><i class="key"></i>high score</span></div>
  <p class="glance-status" data-request-status role="status" aria-live="polite" aria-atomic="true"></p>
</div>`;
function Tt(e, t) {
  const a = e.querySelector(".request-demo"), o = [...a.querySelectorAll(".glance-row")], r = o.map((h) => [...h.querySelectorAll("li")]), s = [...a.querySelectorAll("[data-step]")], i = a.querySelector("[data-request-status]");
  let d = 0, g = 0, p = "";
  function n() {
    var k;
    const h = he[d].end, f = ((k = he[d - 1]) == null ? void 0 : k.end) ?? 0, c = g >= Ge ? h : f + Math.min(h - f, Math.floor(g / Ge * (h - f + 1))), m = g >= Lt, x = `${d}-${c}-${m}`;
    if (x === p) return;
    p = x;
    const M = Me.slice(0, h);
    s.forEach((w, l) => w.dataset.on = String(l <= d)), st.forEach((w, l) => {
      const $ = w.pick(m ? M : Me.slice(0, f));
      r[l].forEach((v, S) => {
        const L = S >= c ? "none" : !m && S >= f ? "new" : $.has(S) ? "kept" : "dropped";
        v.dataset.state !== L && (v.style.setProperty("--d", `${m && S < h ? S * 28 : 0}ms`), v.dataset.state = L);
      });
      const b = $.size;
      o[l].querySelector(".glance-size i").style.setProperty("--k", String(b / Ct)), o[l].querySelector("[data-count]").textContent = String(b);
    }), m && (i.textContent = `Request ${d + 1} of ${he.length}: Full sends ${M.length} records, sliding window ${Math.min(ot, M.length)}, SKIM ${at(M).size}.`);
  }
  const u = () => {
    d = he.length - 1, g = xe, n();
  };
  a.querySelector("[data-request-replay]").addEventListener("click", () => {
    d = 0, g = 0, p = "", n(), t.refresh();
  }), t.reduced ? u() : n(), t.watch(a, (h, f) => {
    if (t.reduced) {
      (g < xe || d < he.length - 1) && u();
      return;
    }
    if (!f) return;
    g += f;
    const c = d === he.length - 1;
    g >= (c ? xe + Rt : xe) && (d = c ? 0 : d + 1, g = 0), a.dataset.playing = "true", n();
  });
}
const ve = [
  ["History", "One task creates a mixed history.", "Views, plans, actions, results and experience accumulate over time. These five numbered views come from the Dual-Franka recording."],
  ["Score", "Score records within each modality.", "This image example gives frame 03 a relevance score of 0.90 and a novelty score of 0.70. Their equal-weight mean is 0.80."],
  ["Select", "Stop when cumulative coverage reaches ρ.", "This example isolates image selection. SKIM applies the same coverage rule separately to each modality. Adjust ρ to see which frames enter the request."],
  ["Render", "Rebuild the next request in time order.", "Keep the stable prefix first, restore selected records to their original order, then append the full current observation."]
], We = [{ id: 1, value: 0.43 }, { id: 2, value: 0.88 }, { id: 3, value: 0.8 }, { id: 4, value: 0.17 }, { id: 5, value: 0.78 }], Ne = [...We].sort((e, t) => t.value - e.value), ie = We.reduce((e, t) => e + t.value, 0), we = (e) => "./assets/method-robot/" + e, re = (e) => String(e).padStart(2, "0"), rt = (e) => re(e + 1) + " / " + re(ve.length), It = We.map((e, t) => '<figure class="method-history-frame" style="--order:' + t + '"><img src="' + we("rank-" + (e.id - 1) + ".jpg") + '" width="258" height="142" loading="lazy" decoding="async" alt="Frame ' + re(e.id) + ' from the robot recording"><figcaption><b>Frame ' + re(e.id) + "</b></figcaption></figure>").join(""), Ft = Ne.map((e, t) => '<figure class="method-rank-card" data-image-id="' + e.id + '"><small>' + re(t + 1) + " · frame " + re(e.id) + '</small><img src="' + we("rank-" + (e.id - 1) + ".jpg") + '" width="258" height="142" loading="lazy" decoding="async" alt="Frame ' + re(e.id) + ' in score order"><figcaption><b>' + e.value.toFixed(2) + "</b><small data-selection-mark></small></figcaption></figure>").join(""), Nt = (e) => '<li class="method-request-record" data-history-id="' + e.id + '" style="--order:' + e.id + '"><span class="method-request-frame-id">' + re(e.id) + '</span><img src="' + we("rank-" + (e.id - 1) + ".jpg") + '" width="92" height="51" alt="" aria-hidden="true"><small>IMAGE</small><strong>' + (e.id === 2 ? "Grip begins" : e.id === 3 ? "Package placed" : e.id === 5 ? "Table check" : "Image history") + "</strong></li>", Ot = [
  '<div class="method-scroll" data-method-scroll><div class="method-sticky">',
  '<div class="method-story"><header class="method-heading"><p class="eyebrow">Method · A real-robot visual example</p><h2>From mixed history to the next request.</h2></header>',
  '<nav class="method-step-nav" aria-label="Method process steps"><ol>',
  ve.map((e, t) => '<li><button type="button" data-method-step="' + t + '" aria-current="' + (t === 0 ? "step" : "false") + '"><span>' + re(t + 1) + "</span>" + e[0] + "</button></li>").join(""),
  '</ol></nav><div class="method-step-copy" aria-live="polite" aria-atomic="true"><h3 data-method-title>' + ve[0][1] + "</h3><p data-method-detail>" + ve[0][2] + "</p></div></div>",
  '<section class="method-process" data-method-process data-stage="0" aria-label="Illustrative SKIM method process">',
  '<header class="method-process-head"><span>DUAL-FRANKA · ARRANGE OBJECTS</span><span data-method-counter>' + rt(0) + "</span></header>",
  '<section class="method-visual" data-method-visual="0" aria-label="Mixed history"><header><strong>Image history</strong><small>Five frames · original time order</small></header><div class="method-history-frames">' + It + "</div>",
  '<div class="method-history-records"><article><small>TEXT PLAN</small><strong>Place the remaining items in the bin</strong></article><article><small>ACTION + RESULT</small><strong>grasp(item) → grip slipped</strong></article><article><small>EXPERIENCE</small><strong>Thin packages need a centered grip</strong></article></div></section>',
  '<section class="method-visual" data-method-visual="1" aria-label="Image relevance and novelty scores" hidden><div class="method-score-layout">',
  '<figure><div class="method-score-pair"><img src="' + we("rank-1.jpg") + '" alt="Frame 02 before placement"><span aria-hidden="true">→</span><img src="' + we("focus.jpg") + '" alt="Frame 03 after placement"></div><figcaption><span>02</span><span>03 · selected example</span></figcaption></figure>',
  '<div class="method-score-signals"><div class="method-score-signal" style="--score-color:#a34832"><header><strong>Task relevance</strong><b>0.90</b></header><div><i style="--score:90%"></i></div><p>Does this view help with the current goal?</p></div>',
  '<div class="method-score-signal" style="--score-color:#5f3e54"><header><strong>Novelty</strong><b>0.70</b></header><div><i style="--score:70%"></i></div><p>What changed since earlier views?</p></div>',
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
  '<figure class="method-current-observation"><figcaption><span>Current observation</span><small>Appended last · not filtered with history</small></figcaption><img src="' + we("now.jpg") + '" width="854" height="478" loading="lazy" decoding="async" alt="Current view of the items and robot arms"></figure></section>',
  '<p class="method-process-note">Images come from the robot recording. Frame scores and history records are illustrative.</p></section></div></div>'
].join("");
function jt(e) {
  const t = e.querySelector("[data-method-scroll]"), a = (u) => t.querySelector(u), o = a("[data-method-process]"), r = [...t.querySelectorAll("[data-method-step]")], s = [...t.querySelectorAll("[data-method-visual]")], i = a("[data-method-coverage]");
  let d = -1;
  function g(u) {
    const h = [];
    let f = 0;
    for (const c of Ne)
      if (h.push(c), f += c.value, f / ie >= u / 100) break;
    return { chosen: h, mass: f };
  }
  function p() {
    const u = Number(i.value), h = g(u), { chosen: f, mass: c } = h, m = new Set(f.map((R) => R.id)), x = [...f].sort((R, U) => R.id - U.id);
    a("[data-threshold-output]").textContent = u + "%", i.setAttribute("aria-valuetext", u + "% coverage"), a("[data-selection-result]").textContent = "Keep " + f.length + " of 5 frames · " + (c / ie * 100).toFixed(1) + "% coverage";
    const M = f.length === 1 ? 0 : (c - f[f.length - 1].value) / ie * 100;
    a("[data-selection-minimum]").textContent = "One fewer · " + M.toFixed(1) + "% < " + u + "%", a("[data-selection-math]").textContent = c.toFixed(2) + " / " + ie.toFixed(2) + " = " + (c / ie * 100).toFixed(1) + "%", a("[data-request-frame-order]").textContent = x.map((R) => re(R.id)).join(" → "), t.querySelectorAll("[data-image-id]").forEach((R) => {
      const U = m.has(Number(R.dataset.imageId));
      R.dataset.selected = String(U), R.querySelector("[data-selection-mark]").textContent = U ? "KEEP" : "OUT";
    }), a("[data-selected-history]").innerHTML = x.map((R) => Nt(R)).join("");
    const k = t.querySelector(".method-coverage-chart"), w = k.querySelector("[data-score-bars]"), l = k.querySelector("[data-coverage-points]"), $ = k.querySelector("[data-coverage-line]"), b = k.querySelector("[data-threshold-line]"), v = k.querySelector("[data-threshold-label]"), S = 176, L = 160, P = 45, q = 106, F = 36;
    let I = 0;
    const H = [], B = [], G = [], K = [];
    Ne.forEach((R, U) => {
      const X = P + U * q, T = R.value / ie * L, D = U < f.length;
      if (D) {
        I += R.value;
        const j = S - I / ie * L;
        H.push(X + F / 2 + "," + j), G.push('<circle cx="' + (X + F / 2) + '" cy="' + j + '" r="4.5" class="method-coverage-point"></circle><text x="' + (X + F / 2) + '" y="' + (j - 10) + '" text-anchor="middle" class="method-chart-value">' + (I / ie * 100).toFixed(1) + "%</text>");
      }
      K.push("Frame " + re(R.id) + ": " + (R.value / ie * 100).toFixed(1) + "% of the score total, " + (U < f.length ? "selected" : "omitted") + "."), B.push('<rect x="' + X + '" y="' + (S - T) + '" width="' + F + '" height="' + T + '" rx="3" class="method-chart-bar"' + (D ? "" : ' data-omitted="true"') + '></rect><text x="' + (X + F / 2) + '" y="' + (S + 16) + '" text-anchor="middle" class="method-chart-frame">' + re(R.id) + "</text>");
    }), w.innerHTML = B.join(""), l.innerHTML = G.join(""), $.setAttribute("points", H.join(" ")), a("[data-coverage-description]").textContent = K.join(" ");
    const _ = S - u / 100 * L;
    b.setAttribute("y1", String(_)), b.setAttribute("y2", String(_)), v.setAttribute("y", String(Math.min(Math.max(_ - 7, 22), S - 8))), v.textContent = "ρ = " + u + "%";
  }
  function n(u) {
    u !== d && (d = u, o.dataset.stage = String(u), a("[data-method-title]").textContent = ve[u][1], a("[data-method-detail]").textContent = ve[u][2], a("[data-method-counter]").textContent = rt(u), s.forEach((h, f) => {
      h.hidden = f !== u, h.setAttribute("aria-hidden", String(f !== u));
    }), r.forEach((h, f) => h.setAttribute("aria-current", f === u ? "step" : "false")));
  }
  i.addEventListener("input", p), i.addEventListener("change", p), p(), r.forEach((u, h) => u.addEventListener("click", () => n(h))), n(0);
}
const nt = "./assets/method-source/", E = {
  presentation: "http://schemas.openxmlformats.org/presentationml/2006/main",
  drawing: "http://schemas.openxmlformats.org/drawingml/2006/main",
  relationships: "http://schemas.openxmlformats.org/officeDocument/2006/relationships",
  packageRelationships: "http://schemas.openxmlformats.org/package/2006/relationships",
  chart: "http://schemas.openxmlformats.org/drawingml/2006/chart"
}, Y = (e) => e / 12700, Ht = "http://www.w3.org/2000/svg", me = {};
function V(e, t = {}) {
  const a = document.createElementNS(Ht, e);
  for (const [o, r] of Object.entries(t)) a.setAttribute(o, String(r));
  return a;
}
function O(e, t, a) {
  if (!e) return null;
  for (const o of Array.from(e.children))
    if (o.namespaceURI === t && o.localName === a) return o;
  return null;
}
function Z(e, t, a) {
  return (e == null ? void 0 : e.getElementsByTagNameNS(t, a).item(0)) ?? null;
}
function W(e, t, a = 0) {
  const o = e == null ? void 0 : e.getAttribute(t);
  if (o == null || o === "") return a;
  const r = Number(o);
  return Number.isFinite(r) ? r : a;
}
function Bt(e) {
  return Array.from(e.children).filter((t) => t.namespaceURI === E.presentation);
}
function zt(e, t) {
  let a = null;
  if (t === "group") a = O(e, E.presentation, "grpSpPr");
  else {
    if (t === "frame") return O(e, E.presentation, "xfrm");
    a = O(e, E.presentation, "spPr");
  }
  return O(a, E.drawing, "xfrm");
}
function Vt(e) {
  const t = O(e, E.drawing, "off") ?? O(e, E.presentation, "off"), a = O(e, E.drawing, "ext") ?? O(e, E.presentation, "ext");
  return {
    x: Y(W(t, "x")),
    y: Y(W(t, "y")),
    width: Y(W(a, "cx")),
    height: Y(W(a, "cy"))
  };
}
function Wt(e) {
  const t = O(e, E.presentation, {
    sp: "nvSpPr",
    pic: "nvPicPr",
    cxnSp: "nvCxnSpPr",
    grpSp: "nvGrpSpPr",
    graphicFrame: "nvGraphicFramePr"
  }[e.localName] ?? "nvSpPr");
  return O(t, E.presentation, "cNvPr");
}
function Dt(e) {
  const t = Z(e, E.drawing, "clrScheme");
  for (const a of Array.from((t == null ? void 0 : t.children) ?? [])) {
    const o = a.firstElementChild;
    me[a.localName] = (o == null ? void 0 : o.getAttribute("lastClr")) || (o == null ? void 0 : o.getAttribute("val")) || "000000";
  }
  Object.assign(me, { tx1: me.dk1, tx2: me.dk2, bg1: me.lt1, bg2: me.lt2 });
}
function Oe(e) {
  const t = (e == null ? void 0 : e.getAttribute("val")) ?? "", a = ((e == null ? void 0 : e.localName) === "schemeClr" ? me[t] : t) || "000000", o = [0, 2, 4].map((p) => parseInt(a.slice(p, p + 2), 16) / 255), r = (p, n) => W(O(e, E.drawing, p), "val", n * 1e5) / 1e5, s = (Math.min(...o) + Math.max(...o)) / 2, i = Math.max(0, Math.min(1, s * r("lumMod", 1) + r("lumOff", 0))), d = Math.min(i, 1 - i) / (Math.min(s, 1 - s) || 1);
  return { color: "#" + o.map((p) => {
    const n = Number.isFinite(p) ? i + d * (p - s) : 0;
    return Math.round(255 * Math.max(0, Math.min(1, n))).toString(16).padStart(2, "0");
  }).join(""), opacity: r("alpha", 1) };
}
function fe(e) {
  const t = O(e, E.drawing, "solidFill");
  if (!t) return null;
  const a = Array.from(t.children).find((o) => o.namespaceURI === E.drawing) ?? null;
  return Oe(a);
}
function De(e, t, a) {
  var d;
  const o = { fill: "none", stroke: "none" };
  if (!e) return o;
  const r = fe(e);
  r && (o.fill = r.color, r.opacity < 1 && (o["fill-opacity"] = String(r.opacity)));
  const s = O(e, E.drawing, "gradFill");
  if (s) {
    const g = `ppt-gradient-${a}`, p = O(s, E.drawing, "lin"), n = W(p, "ang") / 6e4 * Math.PI / 180, u = Math.cos(n) * 0.5, h = Math.sin(n) * 0.5, f = V("linearGradient", {
      id: g,
      x1: `${50 - u * 100}%`,
      y1: `${50 - h * 100}%`,
      x2: `${50 + u * 100}%`,
      y2: `${50 + h * 100}%`
    }), c = O(s, E.drawing, "gsLst");
    for (const m of Array.from((c == null ? void 0 : c.children) ?? []).sort((x, M) => W(x, "pos") - W(M, "pos"))) {
      const x = W(m, "pos") / 1e3, M = Array.from(m.children).find((w) => w.namespaceURI === E.drawing) ?? null, k = Oe(M);
      f.append(V("stop", { offset: `${x}%`, "stop-color": k.color, "stop-opacity": k.opacity }));
    }
    t.append(f), o.fill = `url(#${g})`;
  }
  const i = O(e, E.drawing, "ln");
  if (i) {
    const g = O(i, E.drawing, "noFill"), p = Z(e.parentElement, E.drawing, "lnRef"), n = fe(i) ?? (!g && p && Oe(p.firstElementChild));
    if (n) {
      o.stroke = n.color, o["stroke-width"] = String(Y(W(i, "w", 9525))), o["stroke-linecap"] = i.getAttribute("cap") === "rnd" ? "round" : "butt", o["stroke-linejoin"] = "round", n.opacity < 1 && (o["stroke-opacity"] = String(n.opacity));
      const u = (d = O(i, E.drawing, "prstDash")) == null ? void 0 : d.getAttribute("val");
      if (u && u !== "solid") {
        const h = Number(o["stroke-width"]);
        o["stroke-dasharray"] = u === "sysDash" ? `${3 * h} ${h}` : `${4 * h} ${3 * h}`;
      }
    } else g && (o.stroke = "none");
  }
  return o;
}
function Kt(e, t, a) {
  const o = O(O(e, E.presentation, "spPr"), E.drawing, "prstGeom"), r = (o == null ? void 0 : o.getAttribute("prst")) ?? "rect", { width: s, height: i } = t, d = Math.min(s, i), g = (n, u) => {
    var f, c;
    const h = Array.from(((f = O(o, E.drawing, "avLst")) == null ? void 0 : f.children) ?? []).find((m) => m.getAttribute("name") === n);
    return h ? Number((c = h.getAttribute("fmla")) == null ? void 0 : c.split(" ")[1]) / 1e5 : u;
  }, p = (n) => V("path", { d: n, ...a });
  if (r === "line") return V("line", { x1: 0, y1: 0, x2: s, y2: i, ...a });
  if (r === "ellipse") return V("ellipse", { cx: s / 2, cy: i / 2, rx: s / 2, ry: i / 2, ...a });
  if (r === "downArrow") {
    const n = s * (1 - g("adj1", 0.5)) / 2, u = Math.max(0, i - d * g("adj2", 0.5));
    return p(`M${n} 0 H${s - n} V${u} H${s} L${s / 2} ${i} 0 ${u} H${n}Z`);
  }
  if (r === "plus") {
    const n = d * g("adj", 0.25);
    return p(`M${n} 0H${s - n}V${n}H${s}V${i - n}H${s - n}V${i}H${n}V${i - n}H0V${n}H${n}Z`);
  }
  if (r === "swooshArrow") {
    const n = d * g("adj1", 0.25), u = d * g("adj2", 0.25), h = n / 2 + u * Math.tan(Math.PI / 30);
    return p(`M0 ${i} Q${s * 0.24} ${n * 0.16} ${s - u} ${n / 2} V0 L${s} ${h + n / 2} ${s - u} ${2 * h + n} V${1.5 * n} Q${s * 0.31} ${1.14 * n} 0 ${i}Z`);
  }
  if (r === "round2SameRect") {
    const n = d * g("adj1", 0.16667);
    return p(`M0 ${i}V${n}A${n} ${n} 0 0 1 ${n} 0H${s - n}A${n} ${n} 0 0 1 ${s} ${n}V${i}Z`);
  }
  return V("rect", { width: s, height: i, rx: r === "roundRect" ? d * g("adj", 0.16667) : 0, ...a });
}
function Ut(e, t) {
  const a = W(e, "rot") / 6e4, o = (e == null ? void 0 : e.getAttribute("flipH")) === "1" ? -1 : 1, r = (e == null ? void 0 : e.getAttribute("flipV")) === "1" ? -1 : 1, s = t.width / 2, i = t.height / 2;
  return `translate(${t.x} ${t.y}) translate(${s} ${i}) rotate(${a}) scale(${o} ${r}) translate(${-s} ${-i})`;
}
function Gt(e, t) {
  const a = O(e, E.drawing, "chOff"), o = O(e, E.drawing, "chExt"), r = o && Y(W(o, "cx")) ? t.width / Y(W(o, "cx")) : 1, s = o && Y(W(o, "cy")) ? t.height / Y(W(o, "cy")) : 1, i = W(e, "rot") / 6e4, d = (e == null ? void 0 : e.getAttribute("flipH")) === "1" ? -1 : 1, g = (e == null ? void 0 : e.getAttribute("flipV")) === "1" ? -1 : 1, p = t.width / 2, n = t.height / 2;
  return `translate(${t.x} ${t.y}) translate(${p} ${n}) rotate(${i}) scale(${d} ${g}) translate(${-p} ${-n}) scale(${r} ${s}) translate(${-Y(W(a, "x"))} ${-Y(W(a, "y"))})`;
}
function Xt({ x: e, y: t, width: a, height: o }, r) {
  const s = e + a / 2, i = t + o / 2;
  return ["572", "546", "749", "570", "4", "3"].includes(r) ? "paper" : s < 390 ? "task" : i > 730 ? s < 1464 ? "request" : "agent" : s > 1464 ? "cost" : s < 761 ? i < 395 ? "early-history" : "early-selection" : i < 395 ? "late-history" : "late-selection";
}
function it(e, t) {
  const a = O(O(e, E.drawing, "effectLst"), E.drawing, "outerShdw");
  if (!a) return "";
  const o = Y(W(a, "blurRad")) / 2, r = Y(W(a, "dist")), s = W(a, "dir"), i = s / 6e4 * Math.PI / 180, d = W(Z(a, E.drawing, "alpha"), "val", 4e4) / 1e5, g = "ppt-shadow-" + [o, r, s, d].join("-").replaceAll(".", "_");
  if (!t.querySelector("#" + g)) {
    const p = V("filter", {
      id: g,
      x: "-36%",
      y: "-65%",
      width: "172%",
      height: "230%",
      "color-interpolation-filters": "sRGB"
    });
    p.append(V("feDropShadow", {
      dx: r * Math.cos(i),
      dy: r * Math.sin(i),
      stdDeviation: o,
      "flood-color": "#000",
      "flood-opacity": d
    })), t.append(p);
  }
  return "url(#" + g + ")";
}
const lt = '"Comic Sans MS", "Chalkboard SE", "Comic Neue", "Trebuchet MS", sans-serif', Yt = {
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
function Ae(e, t = e.value) {
  return Array.from(t).reduce((a, o) => {
    var r;
    return a + (((r = Yt[o]) == null ? void 0 : r[e.bold ? 1 : 0]) ?? 540);
  }, 0) * e.size / 1e3;
}
function Zt(e, t) {
  const a = [[]];
  let o = 0;
  for (const r of e) {
    const s = Number.isFinite(t) ? r.value.split(new RegExp("(?<=\\s|-)", "u")) : [r.value];
    for (const i of s) {
      o && o + Ae(r, i.trimEnd()) > t + 0.4 && i.trim() && (a.push([]), o = 0);
      const d = a.at(-1), g = d.at(-1);
      g && g.bold === r.bold && g.size === r.size && g.color === r.color && g.shadow === r.shadow ? g.value += i : d.push({ ...r, value: i }), o += Ae(r, i);
    }
  }
  return a.filter((r) => r.length);
}
function _t(e, t, a, o, r, s) {
  var w, l, $, b;
  const i = O(e, E.presentation, "txBody");
  if (!i || !Z(i, E.drawing, "t")) return;
  const d = O(i, E.drawing, "bodyPr"), g = O(i, E.drawing, "lstStyle"), p = O(g, E.drawing, "lvl1pPr") ?? O(g, E.drawing, "defPPr"), n = ((w = Z(e, E.drawing, "prstGeom")) == null ? void 0 : w.getAttribute("prst")) === "ellipse", u = V("g", { class: "method-source-text", transform: `scale(${1 / r} ${1 / s})` }), h = a.width * r, f = a.height * s, c = Y(W(d, "lIns", 91440)), m = Y(W(d, "rIns", 91440)), x = Y(W(d, "tIns", 45720)), M = (d == null ? void 0 : d.getAttribute("wrap")) === "square" ? h - c - m : 1 / 0;
  let k = x;
  for (const v of Array.from(i.children).filter((S) => S.localName === "p")) {
    const S = O(v, E.drawing, "pPr"), L = O(S, E.drawing, "defRPr") ?? O(p, E.drawing, "defRPr"), P = (S == null ? void 0 : S.getAttribute("algn")) ?? (p == null ? void 0 : p.getAttribute("algn")) ?? "l", q = W(Z(O(S, E.drawing, "lnSpc"), E.drawing, "spcPct"), "val", 1e5) / 1e5, F = [[]];
    for (const I of Array.from(v.children)) {
      if (I.localName === "br") {
        F.push([]);
        continue;
      }
      const H = (l = O(I, E.drawing, "t")) == null ? void 0 : l.textContent;
      if (!H) continue;
      const B = O(I, E.drawing, "rPr"), G = {
        value: H,
        size: W(B, "sz", W(L, "sz", 1880)) / 100,
        bold: ((B == null ? void 0 : B.getAttribute("b")) ?? (L == null ? void 0 : L.getAttribute("b"))) === "1",
        color: (($ = fe(B)) == null ? void 0 : $.color) ?? ((b = fe(L)) == null ? void 0 : b.color) ?? (n ? "#fff" : "#000"),
        shadow: it(B, o)
      }, K = F.at(-1).at(-1);
      K && K.size === G.size && K.bold === G.bold && K.color === G.color && K.shadow === G.shadow ? K.value += H : F.at(-1).push(G);
    }
    for (const I of F.flatMap((H) => Zt(H, M))) {
      const H = Math.max(...I.map((R) => R.size)), B = H * 1.2 * q, G = I.reduce((R, U) => R + Ae(U), 0);
      let K = P === "ctr" ? (h - G) / 2 : P === "r" ? h - m - G : c;
      const _ = n ? f / 2 + H * 0.345 : k + H * (0.955 + (q - 1) * 0.72);
      for (const R of I) {
        const U = Ae(R);
        if (R.value.trim()) {
          const X = V("text", {
            x: K,
            y: _,
            "font-family": lt,
            "font-size": R.size,
            "font-weight": R.bold ? "bold" : "normal",
            "xml:space": "preserve",
            fill: R.color,
            textLength: U,
            lengthAdjust: "spacingAndGlyphs"
          });
          R.shadow && X.setAttribute("filter", R.shadow), X.textContent = R.value, u.append(X);
        }
        K += U;
      }
      k += B;
    }
  }
  t.append(u);
}
function Qt(e, t, a, o, r) {
  var l, $, b;
  const s = Z(t, E.drawing, "blip"), i = (s == null ? void 0 : s.getAttributeNS(E.relationships, "embed")) ?? ((l = t.getElementsByTagNameNS("*", "svgBlip")[0]) == null ? void 0 : l.getAttributeNS(E.relationships, "embed")), d = ($ = e.relationships.get(i ?? "")) == null ? void 0 : $.split("/").at(-1);
  if (!d) throw new Error("Missing slide image " + r);
  const g = O(t, E.presentation, "spPr"), p = (b = Z(g, E.drawing, "camera")) == null ? void 0 : b.getAttribute("prst"), n = V("g", { class: "method-photo" }), { width: u, height: h } = o;
  if (p === "isometricRightUp") {
    const v = Math.SQRT1_2, S = Math.sqrt(1 / 6), L = Math.sqrt(2 / 3);
    n.dataset.projection = p, n.setAttribute(
      "transform",
      `matrix(${v} ${-S} 0 ${L} ${u * (1 - v) / 2} ${(h * (1 - L) + u * S) / 2})`
    );
  }
  const f = Z(t, E.drawing, "srcRect"), c = (v) => W(f, v) / 1e5, m = u / (1 - c("l") - c("r")), x = h / (1 - c("t") - c("b")), M = W(O(s, E.drawing, "alphaModFix"), "amt", 1e5) / 1e5, k = V("image", {
    href: nt + "media/" + d,
    preserveAspectRatio: "none",
    x: -m * c("l"),
    y: -x * c("t"),
    width: m,
    height: x,
    opacity: M
  });
  if (f) {
    const v = V("clipPath", { id: "ppt-crop-" + r });
    v.append(V("rect", { width: u, height: h })), e.defs.append(v), k.setAttribute("clip-path", "url(#ppt-crop-" + r + ")");
  }
  const w = De(g, e.defs, r);
  w.fill !== "none" && n.append(V("rect", { width: u, height: h, fill: w.fill })), n.append(k), w.stroke !== "none" && n.append(V("rect", { width: u, height: h, ...w, fill: "none", class: "method-photo-edge" })), a.append(n), e.pictures.set(r, { ...o, group: a, projection: n, image: k });
}
function Jt(e, t, a, o, r) {
  const s = O(e, E.presentation, "spPr"), i = De(s, t.defs, r), d = Z(s, E.drawing, "tailEnd");
  let g = 0;
  if ((d == null ? void 0 : d.getAttribute("type")) === "triangle") {
    g = 3 * Number(i["stroke-width"]);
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
  const p = 1 - g / Math.max(1, Math.hypot(o.width, o.height));
  a.append(V("line", { x1: 0, y1: 0, x2: o.width * p, y2: o.height * p, ...i }));
}
function ea(e, t, a, o) {
  var L, P, q, F;
  const r = (L = Z(e, E.chart, "chart")) == null ? void 0 : L.getAttributeNS(E.relationships, "id"), s = (P = t.relationships.get(r ?? "")) == null ? void 0 : P.split("/").at(-1), i = t.charts.get(s ?? "");
  if (!i) throw new Error("Missing chart data");
  const d = Z(i, E.chart, "ser"), g = Array.from(O(d, E.chart, "val").getElementsByTagNameNS(E.chart, "v"), (I) => Number(I.textContent)), p = Array.from(d.getElementsByTagNameNS(E.chart, "dPt"), (I) => {
    var H;
    return ((H = fe(O(I, E.chart, "spPr"))) == null ? void 0 : H.color) ?? "#a9cdeb";
  }), n = Math.max(...g) < 30 ? 5 : 20, u = Math.ceil(Math.max(...g) / n) * n, h = W(Z(i, E.chart, "gapWidth"), "val") / 100, f = Z(i, E.chart, "manualLayout"), c = (I) => W(O(f, E.chart, I), "val"), m = 33.3, x = o.height * c("y"), M = o.height * c("h"), k = Math.min(o.width * c("w"), o.width - m - 1.8), w = k / g.length, l = w / (1 + h), $ = Z(i, E.chart, "valAx"), b = Z(O($, E.chart, "majorGridlines"), E.drawing, "ln"), v = Z($, E.drawing, "defRPr"), S = W(v, "sz", 1400) / 100;
  for (let I = 0; I <= u; I += n) {
    const H = x + M * (1 - I / u);
    a.append(V("line", {
      x1: m,
      x2: m + k,
      y1: H,
      y2: H,
      stroke: ((q = fe(b)) == null ? void 0 : q.color) ?? "#d9d9d9",
      "stroke-width": Y(W(b, "w", 9525))
    }));
    const B = V("text", {
      x: m - 14,
      y: H + S * 0.32,
      "text-anchor": "end",
      fill: ((F = fe(v)) == null ? void 0 : F.color) ?? "#595959",
      "font-size": S,
      "font-family": lt
    });
    B.textContent = String(I), a.append(B);
  }
  g.forEach((I, H) => {
    const B = M * I / u;
    a.append(V("rect", {
      class: "method-bar",
      "data-value": I,
      fill: p[H],
      x: m + (H + 0.5) * w - l / 2,
      y: x + M - B,
      width: l,
      height: B
    }));
  });
}
function ct(e, t, a, o, r = 1, s = 1) {
  for (const i of Bt(e)) {
    const d = i.localName;
    if (!["sp", "pic", "cxnSp", "grpSp", "graphicFrame"].includes(d)) continue;
    const g = Wt(i), p = g.getAttribute("id"), n = d === "grpSp", u = zt(i, n ? "group" : d === "graphicFrame" ? "frame" : "shape"), h = Vt(u), f = o ?? Xt(h, p), c = V("g", {
      "data-source-id": p,
      "data-source-type": d,
      "data-source-name": g.getAttribute("name") || d,
      "data-region": f,
      transform: n ? Gt(u, h) : Ut(u, h)
    }), m = O(i, E.presentation, "spPr"), x = it(m, a.defs);
    if (x && c.setAttribute("filter", x), n) {
      const M = O(u, E.drawing, "chExt");
      ct(i, c, a, f, r * h.width / Y(W(M, "cx")), s * h.height / Y(W(M, "cy")));
    } else if (d === "pic") Qt(a, i, c, h, p);
    else if (d === "graphicFrame") ea(i, a, c, h);
    else if (d === "cxnSp") Jt(i, a, c, h, p);
    else {
      const M = De(m, a.defs, p);
      (M.fill !== "none" || M.stroke !== "none") && c.append(Kt(i, h, M)), _t(i, c, h, a.defs, r, s);
    }
    t.append(c);
  }
}
function ta(e) {
  const t = /* @__PURE__ */ new Map();
  for (const a of Array.from(e.getElementsByTagNameNS(E.packageRelationships, "Relationship"))) {
    const o = a.getAttribute("Id"), r = a.getAttribute("Target");
    o && r && t.set(o, r);
  }
  return t;
}
function aa(e) {
  const t = new DOMParser().parseFromString(e, "application/xml");
  if (t.getElementsByTagName("parsererror").length) throw new Error("The PowerPoint source XML could not be read.");
  return t;
}
async function oa(e) {
  const t = await fetch(e);
  if (!t.ok) throw new Error(`Could not load ${e} (${t.status}).`);
  return t.text();
}
async function sa(e) {
  const [t, a, o, r, s, i] = await Promise.all([
    "slides/slide1.xml",
    "slides/_rels/slide1.xml.rels",
    "presentation.xml",
    "theme/theme1.xml",
    "charts/chart1.xml",
    "charts/chart2.xml"
  ].map((x) => oa(nt + x).then(aa)));
  Dt(r);
  const d = Z(o, E.presentation, "sldSz"), g = Y(W(d, "cx")), p = Y(W(d, "cy")), n = {
    relationships: ta(a),
    pictures: /* @__PURE__ */ new Map(),
    defs: V("defs"),
    charts: /* @__PURE__ */ new Map([["chart1.xml", s], ["chart2.xml", i]])
  }, u = Z(t, E.presentation, "spTree");
  if (!u || !g || !p) throw new Error("Invalid PowerPoint slide");
  e.setAttribute("viewBox", `0 0 ${g} ${p}`), e.setAttribute("width", String(g)), e.setAttribute("height", String(p));
  const h = V("g", { class: "method-slide" });
  ct(u, h, n);
  const f = V("clipPath", { id: "method-window" }), c = V("rect", { width: g, height: p });
  f.append(c), n.defs.append(f);
  const m = V("g", { "clip-path": "url(#method-window)" });
  return m.append(h), e.replaceChildren(n.defs, m), { width: g, height: p, layer: h, crop: c, pictures: n.pictures };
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
], dt = "SKIM selects the records needed for the next action. Play the sequence or select a region to explore it.", pe = (e) => `<svg aria-hidden="true" viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"><path d="${e}"/></svg>`, pt = pe("M7 4L20 12L7 20Z"), ra = pe("M8 5V19M16 5V19"), ut = pe("M9 4H4V9M15 4H20V9M4 15V20H9M20 15V20H15"), na = pe("M5 5L19 19M5 19L19 5"), ia = pe("M8 10H16M21 21L16.7 16.7M19 10.5A8.5 8.5 0 1 1 2 10.5A8.5 8.5 0 1 1 19 10.5"), ht = pe("M7 10.5H14M10.5 7V14M21 21L16.7 16.7M19 10.5A8.5 8.5 0 1 1 2 10.5A8.5 8.5 0 1 1 19 10.5"), la = `
  <div class="method-figure" id="method-figure">
    <figure class="method-reader" aria-labelledby="method-figure-heading">
      <header class="method-toolbar">
        <h3 id="method-figure-heading">Framework overview</h3>
        <div class="method-buttons" role="group" aria-label="Figure playback">
          <button type="button" data-figure-play aria-label="Play sequence" disabled>${pt} Play</button>
          <button type="button" data-figure-previous title="Previous step" aria-label="Previous step" disabled>${pe("M15 5L8 12L15 19")}</button>
          <button type="button" data-figure-next title="Next step" aria-label="Next step" disabled>${pe("M9 5L16 12L9 19")}</button>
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
  </div>`, le = (e) => Math.min(1, Math.max(0, e)), ke = (e) => e * e * (3 - 2 * e), be = (e, t, a) => e + (t - e) * a;
function Xe(e, t) {
  const { layer: a, pictures: o } = e, r = V("g", { class: "method-ink", "aria-hidden": "true", "pointer-events": "none" });
  a.after(r);
  const s = (c) => a.querySelector(`[data-source-id="${c}"]`), i = [], d = [], g = (c, m, x) => {
    i.push((M) => x(le((M - c) / (m - c))));
  }, p = (c, m, x) => c.setAttribute(m, String(x));
  function n(c, m, x, M = "#5f3e54", k = 3) {
    const w = s(c), l = w.querySelector("rect,ellipse,path") ?? w.querySelector("image");
    if (!l) return;
    const $ = w.querySelector("[data-projection]"), b = V("g", { transform: w.getAttribute("transform") }), v = V("g", { transform: ($ == null ? void 0 : $.getAttribute("transform")) ?? "" }), S = l.tagName === "image" ? V("rect", { width: o.get(String(c)).width, height: o.get(String(c)).height }) : l.cloneNode(!1);
    for (const L of ["filter", "stroke-dasharray", "class", "stroke-opacity"]) S.removeAttribute(L);
    p(S, "fill", "none"), p(S, "stroke", M), p(S, "stroke-width", k), p(S, "stroke-linejoin", "round"), v.append(S), b.append(v), r.append(b), g(m, x, (L) => p(b, "opacity", 0.86 * Math.sin(Math.PI * L)));
  }
  function u(c, m, x, M = "#5f3e54") {
    const k = s(c), w = k.querySelector(".method-source-text");
    if (!w) return;
    const l = w.getBBox(), $ = V("g", { transform: k.getAttribute("transform") }), b = V("path", {
      d: `M${l.x} ${l.y + l.height - 1}q${l.width * 0.5} -2 ${l.width} 0`,
      "stroke-width": 2.75,
      "stroke-linecap": "round",
      stroke: M,
      fill: "none",
      pathLength: 1,
      "stroke-dasharray": 1
    });
    $.append(b), r.append($), g(m, x, (v) => {
      p(b, "stroke-dashoffset", 1 - ke(le(v * 2.4))), p(b, "opacity", 0.86 * le((1 - v) * 5));
    });
  }
  function h(c, m, x, M, k, w, l = "#5f3e54") {
    const $ = V("circle", { r: 4.5, fill: l, stroke: "#fff", "stroke-width": 1.2 }), b = V("line", { x1: c, y1: m, stroke: l, "stroke-width": 2.25, "stroke-linecap": "round" }), v = V("g");
    v.append(b, $), r.append(v), g(k, w, (S) => {
      const L = ke(S), P = be(c, x, L), q = be(m, M, L);
      p($, "cx", P), p($, "cy", q), p(b, "x2", P), p(b, "y2", q), p(v, "opacity", le(S * 7) * le((1 - S) * 4));
    });
  }
  function f(c, m, x, M) {
    var b;
    const k = o.get(String(c)), w = o.get(String(m)), l = V("g", { "data-from": c, "data-to": m }), $ = k.projection.cloneNode(!0);
    $.removeAttribute("data-projection"), (b = $.querySelector("rect:last-child")) == null || b.setAttribute("stroke", "#5f3e54"), l.append($), r.append(l), n(c, x - 0.08, x + 0.1), n(m, M - 0.06, M + 0.16), d.push(() => w.group.style.removeProperty("opacity")), g(x, M, (v) => {
      const S = ke(v), L = be(k.width, w.width, S), P = be(k.height, w.height, S), q = 1 - 0.34 * Math.sin(Math.PI * v), F = be(k.x, w.x, S) + L * (1 - q) / 2, I = be(k.y, w.y, S) + P * (1 - q) / 2;
      p(l, "transform", `translate(${F} ${I}) scale(${L * q / k.width} ${P * q / k.height})`), p(l, "opacity", 0.92 * le(v * 9) * le((1 - v) * 7)), w.group.style.opacity = String(0.32 + 0.68 * ke(le((v - 0.78) * 4.55)));
    });
  }
  switch (t) {
    case 0:
      n(71, 0, 0.36), n(150, 0.08, 0.31), h(230, 340, 230, 382, 0.19, 0.39, "#b84455"), n(278, 0.3, 0.68), n(489, 0.37, 0.64), h(230, 595, 230, 637, 0.51, 0.71, "#b84455"), n(318, 0.61, 1), n(545, 0.7, 0.98);
      break;
    case 1:
      u(132, 0, 0.6), [8, 9, 10, 27].forEach((c, m) => n(c, 0.02 + m * 0.08, 0.3 + m * 0.08)), u(96, 0.38, 0.93), [2, 47, 50].forEach((c, m) => n(c, 0.4 + m * 0.14, 0.72 + m * 0.14));
      break;
    case 2:
      n(230, 0, 0.47, "#b8202d"), f(8, 467, 0.11, 0.41), f(10, 468, 0.25, 0.55), u(140, 0.43, 0.63), n(307, 0.51, 0.73), u(151, 0.55, 0.77), n(311, 0.63, 0.86), n(56, 0.68, 0.86), n(526, 0.76, 1), u(465, 0.49, 0.95);
      break;
    case 3:
      h(748, 115, 772, 115, 0, 0.17), u(64, 0.1, 0.95);
      for (const [c, m] of o)
        if (m.group.dataset.region === "late-history") {
          const x = 0.09 + (m.x - 777) / 650 + (m.y > 300 ? 0.23 : 0);
          n(Number(c), x, x + 0.15, "#7d6577", 2);
        }
      n(119, 0.51, 0.8), n(122, 0.61, 0.9), n(481, 0.71, 1);
      break;
    case 4:
      n(234, 0, 0.52, "#b8202d"), [[80, 512], [81, 16], [85, 19], [93, 20]].forEach(([c, m], x) => f(c, m, 0.09 + x * 0.108, 0.34 + x * 0.108)), u(75, 0.59, 0.99), u(45, 0.52, 0.7), u(46, 0.55, 0.73), n(472, 0.59, 0.8), u(138, 0.65, 0.82), u(139, 0.68, 0.85), n(475, 0.71, 0.93), n(505, 0.76, 0.94), n(555, 0.83, 1);
      break;
    case 5:
      n(17, 0, 0.38), a.classList.contains("is-stack") || h(902, 728, 902, 762, 0.2, 0.43), n(13, 0.29, 0.68), n(22, 0.58, 1);
      break;
    case 6:
      h(1466, 765, 1538, 765, 0, 0.4, "#9a398b"), n(74, 0.25, 0.63, "#9a398b"), h(1626, 785, 1626, 806, 0.48, 0.73, "#9a398b"), n(78, 0.61, 1, "#9a398b");
      break;
    case 7:
      [5, 454].forEach((c, m) => {
        const x = m * 0.45;
        s(c).querySelectorAll(".method-bar").forEach((k, w) => {
          const l = x + w * 0.08;
          g(l, l + 0.33, ($) => {
            p(k, "stroke", w ? "#bc2a4c" : "#4683b0"), p(k, "stroke-width", 2.5 * Math.sin(Math.PI * $));
          }), d.push(() => {
            k.removeAttribute("stroke"), k.removeAttribute("stroke-width");
          });
        }), u(m ? 466 : 453, x + 0.23, x + 0.55, "#c31342");
      });
  }
  return {
    draw(c) {
      i.forEach((m) => m(c));
    },
    remove() {
      r.remove(), d.forEach((c) => c());
    }
  };
}
function ca(e) {
  const t = e.querySelector("#method-figure"), a = t.querySelector(".method-reader"), o = t.querySelector(".method-paper"), r = t.querySelector(".method-scene"), s = t.querySelector(".method-loading"), i = t.querySelector(".method-dialog"), d = t.querySelector("[data-figure-title]"), g = t.querySelector("[data-figure-copy]"), p = (A) => t.querySelector("[data-figure-" + A + "]"), n = p("play"), u = p("previous"), h = p("next"), f = p("zoom"), c = p("expand"), m = [...t.querySelectorAll("[data-step]")], x = matchMedia("(max-width: 680px)"), M = matchMedia("(prefers-reduced-motion: reduce)");
  let k, w, l = -1, $ = 0, b = 0, v = 0, S = !1, L = !1, P = !1, q = !1, F = !0, I = !1;
  const H = () => {
    I = !0;
  };
  for (const A of ["pointerdown", "wheel", "touchstart", "keydown"])
    window.addEventListener(A, H, { capture: !0, once: !0, passive: A !== "keydown" });
  const B = ["#method", "#method-figure"].includes(location.hash);
  function G() {
    var oe;
    if (i.open) return;
    const A = a.getBoundingClientRect().top, z = ((oe = e.querySelector(".content-nav")) == null ? void 0 : oe.getBoundingClientRect().height) ?? 0, N = a.getBoundingClientRect().bottom;
    (A < z + 4 || A > z + 30 || N > innerHeight && A > z + 16) && window.scrollBy({ top: A - z - 11, behavior: "instant" });
  }
  const K = () => M.matches || e.dataset.motion === "paused", _ = (A, z, N) => {
    A.title = z, A.setAttribute("aria-label", z), A.innerHTML = N;
  };
  function R() {
    const A = !!(S || b), z = K() ? "Next" : A ? "Pause" : q ? "Replay" : "Play";
    _(n, z + (K() ? " stage" : " sequence"), (A ? ra : pt) + z), n.setAttribute("aria-pressed", String(A)), u.disabled = l === -1, m.forEach((N) => N.setAttribute("aria-pressed", String(Number(N.dataset.step) === l))), _(f, P ? "Fit figure" : "Zoom in", P ? ia : ht), _(c, i.open ? "Close expanded figure" : "Expand figure", i.open ? na : ut);
  }
  const U = [
    [17, 551.9, 795, 48],
    [566, 735.85, 793.85, 101],
    [13, 918, 795, 154],
    [567, 1097.75, 793.95, 207],
    [22, 1293.1, 795, 260]
  ];
  function X() {
    var oe;
    if (!k) return;
    const A = x.matches && l >= 0, z = A && se[l].id === "request", N = z ? [0, 0, 350, 308] : A ? se[l].box : [0, 0, k.width, k.height];
    if (z !== k.layer.classList.contains("is-stack")) {
      for (const [J, Q, qe, xt] of U) {
        const $e = k.layer.querySelector(`[data-source-id="${J}"]`), Le = $e.dataset.originalTransform ?? $e.getAttribute("transform"), kt = J > 500 ? 0.6 : 1;
        $e.dataset.originalTransform = Le, $e.setAttribute("transform", z ? `translate(175 ${xt}) scale(${kt}) translate(${-Q} ${-qe}) ${Le}` : Le);
      }
      k.layer.classList.toggle("is-stack", z);
    }
    if (["x", "y", "width", "height"].forEach((J, Q) => k.crop.setAttribute(J, String(N[Q]))), r.setAttribute("viewBox", N.join(" ")), r.setAttribute("width", String(N[2])), r.setAttribute("height", String(N[3])), o.classList.toggle("is-detail", A), o.classList.toggle("is-zoomed", P), o.style.setProperty("--detail-ratio", String(N[2] / N[3])), P) {
      const J = A ? N : ((oe = se[l]) == null ? void 0 : oe.box) ?? [0, 0, 0, 0], Q = r.clientWidth / N[2];
      o.scrollLeft = (J[0] + J[2] / 2 - N[0]) * Q - o.clientWidth / 2, o.scrollTop = (J[1] + J[3] / 2 - N[1]) * Q - o.clientHeight / 2;
    } else o.scrollTop = o.scrollLeft = 0;
  }
  function T() {
    cancelAnimationFrame(b), v = b = 0, S = !1, R();
  }
  function D(A) {
    if (document.hidden || K() || !F && !i.open) {
      T();
      return;
    }
    v && ($ += Math.min(100, A - v)), v = A;
    const z = le($ / se[l].duration);
    w == null || w.draw(z), m[l + 1].style.setProperty("--read", String(z)), z < 1 ? b = requestAnimationFrame(D) : S && l < se.length - 1 ? j(l + 1, !0) : S ? (q = !0, j(-1)) : (T(), w == null || w.remove(), w = void 0);
  }
  function j(A, z = !1) {
    if (!k) return;
    L = !0, T(), w == null || w.remove(), w = void 0, l = A >= se.length || A < 0 ? -1 : A;
    const N = se[l];
    $ = 0, a.dataset.stage = (N == null ? void 0 : N.id) ?? "all", d.textContent = N ? N.title : "Fig. 1", g.textContent = (N == null ? void 0 : N.copy) ?? dt, m.forEach((J) => J.style.removeProperty("--read"));
    const oe = N == null ? void 0 : N.id.replace("selection", "history");
    for (const J of Array.from(k.layer.children)) {
      const Q = J.getAttribute("data-region");
      J.classList.toggle("is-muted", !!(N && Q !== "paper" && Q !== oe && Q !== N.id));
    }
    X(), N && (q = !1, K() || (w = Xe(k, l), w.draw(0), S = z, b = requestAnimationFrame(D))), R();
  }
  function ee() {
    if (b) {
      T();
      return;
    }
    if (K()) {
      j(l + 1);
      return;
    }
    if (!w) {
      j(l < 0 ? 0 : l, !0);
      return;
    }
    S = !0, b = requestAnimationFrame(D), R();
  }
  a.addEventListener("click", () => G()), m.forEach((A) => A.addEventListener("click", () => j(Number(A.dataset.step)))), n.addEventListener("click", ee), h.addEventListener("click", () => j(l + 1)), u.addEventListener("click", () => j(l - 1)), f.addEventListener("click", () => {
    P = !P, X(), R();
  }), c.addEventListener("click", () => {
    if (i.open) {
      i.close();
      return;
    }
    t.style.minHeight = t.offsetHeight + "px", i.append(a), i.showModal(), c.focus({ preventScroll: !0 }), X(), R();
  }), i.addEventListener("close", () => {
    t.prepend(a), t.style.removeProperty("min-height"), P = !1, X(), R(), c.focus({ preventScroll: !0 });
  }), a.addEventListener("keydown", (A) => {
    if (!(!k || A.altKey || A.ctrlKey || A.metaKey)) {
      if (A.key === "ArrowLeft") j(l - 1);
      else if (A.key === "ArrowRight") j(l + 1);
      else if (A.key === "Home") j(-1);
      else if (A.key === "End") j(se.length - 1);
      else return;
      A.preventDefault();
    }
  }), r.addEventListener("click", (A) => {
    var N;
    const z = (N = A.target.closest("[data-region]")) == null ? void 0 : N.getAttribute("data-region");
    z && j(se.findIndex((oe) => oe.id === z));
  });
  let te = !1, ne = innerWidth, ye = innerHeight;
  function y() {
    if (i.open || innerWidth !== ne || innerHeight !== ye) return;
    const A = a.getBoundingClientRect().top;
    te = A > -30 && A < 165;
  }
  window.addEventListener("scroll", y, { passive: !0 }), window.addEventListener("resize", () => {
    var z;
    const A = te && (Math.abs(ne - innerWidth) > 20 || Math.abs(ye - innerHeight) > 100);
    ne = innerWidth, ye = innerHeight, X(), k && w && ((z = se[l]) == null ? void 0 : z.id) === "request" && (w.remove(), w = Xe(k, l), w.draw($ / se[l].duration)), A && !i.open ? requestAnimationFrame(G) : y();
  });
  const C = () => {
    k && (K() || document.hidden) && (T(), M.matches && (w == null || w.remove(), w = void 0)), k && R();
  };
  M.addEventListener("change", C), new MutationObserver(C).observe(e, { attributes: !0, attributeFilter: ["data-motion"] }), document.addEventListener("visibilitychange", C), sa(r).then((A) => {
    if (k = A, y(), s.hidden = !0, a.querySelectorAll("button").forEach((N) => N.disabled = !1), X(), R(), B) {
      const N = () => {
        !I && ["#method", "#method-figure"].includes(location.hash) && G();
      };
      requestAnimationFrame(N), document.fonts.ready.then(N);
    }
    if (!("IntersectionObserver" in window)) return;
    new IntersectionObserver(([N]) => {
      F = N.isIntersecting, !F && !i.open && T(), !L && N.intersectionRatio >= 0.65 && !x.matches && !K() && !document.hidden && j(0, !0);
    }, { threshold: [0, 0.65] }).observe(o);
  }).catch((A) => {
    s.textContent = "The figure could not load. Reload the page to try again.", console.error(A);
  });
}
const de = (e) => {
  const t = Math.floor(e * 10 + 1e-3);
  return `${Math.floor(t / 600)}:${(t % 600 / 10).toFixed(1).padStart(4, "0")}`;
};
function da(e, t, a, o) {
  var g;
  if (typeof IntersectionObserver > "u") return;
  let r = !1, s = !1;
  const i = new IntersectionObserver((p) => {
    r = p.some((n) => n.isIntersecting && n.intersectionRatio >= 0.35), d();
  }, { threshold: 0.35, rootMargin: "-70px 0px 0px" });
  function d() {
    var p;
    s || !r || document.hidden || e.closest("[hidden]") || a.disabled || a.getAttribute("aria-pressed") === "true" || t.some((n) => n.readyState < 1 || n.error) || ((p = document.querySelector("#motion-toggle")) == null ? void 0 : p.getAttribute("aria-pressed")) !== "true" && (s = !0, i.disconnect(), o());
  }
  t.forEach((p) => {
    p.addEventListener("loadedmetadata", d), p.addEventListener("play", () => {
      s = !0, i.disconnect();
    }, { once: !0 });
  }), document.addEventListener("visibilitychange", d), (g = document.querySelector("#motion-toggle")) == null || g.addEventListener("click", () => queueMicrotask(d)), i.observe(t[0]);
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
const je = 208, He = 122, pa = 65, ua = 48, ge = 8, ha = Array.from(
  { length: Math.ceil(He / ge) },
  (e, t) => Array.from({ length: je / ge }, (a, o) => {
    const r = o * ge, s = t * ge, i = (t * 37 + o * 17) % 43 / 42;
    return {
      x: r,
      y: s,
      height: Math.min(ge, He - s),
      delay: (1 - r / je) * 0.26 + i * 0.18,
      driftX: 12 + i * 51,
      driftY: -14 - (t * 19 + o * 29) % 34,
      spark: (t * 3 + o * 7) % 13 === 0
    };
  })
).flat();
function Ye(e, t, a) {
  const o = e.getContext("2d");
  o.clearRect(0, 0, e.width, e.height), o.fillStyle = "#7fe9d6";
  const r = (t instanceof HTMLImageElement ? t.naturalWidth : t.width) / je, s = (t instanceof HTMLImageElement ? t.naturalHeight : t.height) / He;
  for (const i of ha) {
    const d = Math.max(0, (a - i.delay) / (1 - i.delay)), g = d * (0.55 + d * 0.45), p = Math.round(pa + i.x + i.driftX * g), n = Math.round(ua + i.y + i.driftY * g), u = 1 - 0.7 * d;
    o.globalAlpha = 1 - d, o.drawImage(t, i.x * r, i.y * s, ge * r, i.height * s, p, n, Math.ceil(ge * u), Math.ceil(i.height * u)), i.spark && d > 0.06 && (o.globalAlpha = (1 - d) * 0.55, o.fillRect(p, n, Math.ceil(4 * u), Math.ceil(4 * u)));
  }
  o.globalAlpha = 1;
}
const Ze = { pending: "Not yet observed", kept: "Included in model input", dropped: "Not included in model input", current: "Latest action, included in model input" };
function ma(e, t, a, o) {
  return `<section class="memory-flow-method" aria-labelledby="replay-memory-${a}">
    <header><h4 id="replay-memory-${a}">${t}</h4><span class="memory-flow-budget"></span><span class="memory-flow-count"></span></header>
    <div class="memory-flow-board" data-phase="timeline">
      <ol class="memory-flow-grid" aria-label="Sampled visual observations in action order">${e.steps.map((r) => `<li class="memory-flow-record" data-state="pending">
        <div class="memory-flow-slot"><img src="${o(r)}" width="208" height="122" alt=""><canvas width="338" height="218" aria-hidden="true" hidden></canvas></div>
        <span class="replay-memory-label">Step ${r}</span></li>`).join("")}</ol>
      <div class="memory-flow-stack" aria-hidden="true" hidden><div class="memory-flow-deck"></div></div>
    </div></section>`;
}
function ga(e, t) {
  const a = e.querySelector(".memory-flow-board"), o = e.querySelector(".memory-flow-stack"), r = e.querySelector(".memory-flow-deck"), s = e.querySelector(".memory-flow-count"), i = e.querySelector(".memory-flow-budget"), d = [...e.querySelectorAll(".memory-flow-record")].map((h) => ({ element: h, image: h.querySelector("img"), canvas: h.querySelector("canvas"), state: "pending" }));
  let g = -1, p = !1, n = 0;
  function u() {
    cancelAnimationFrame(n), d.forEach(({ element: h, canvas: f }) => {
      f.hidden = !0, h.classList.remove("is-dissolving");
    });
  }
  return (h, f, c, m, x, M) => {
    if (g === h && p === m && !M) return;
    u();
    const k = a.getBoundingClientRect();
    x && (x = k.bottom > 0 && k.top < innerHeight);
    const w = t.requests[h - 1], l = [], $ = [];
    if (d.forEach((b, v) => {
      const S = t.steps[v], L = (w == null ? void 0 : w.states[v]) ?? "pending", P = L === "kept" && S === f && !m ? "current" : L;
      P === "dropped" && (b.state === "kept" || b.state === "current") && b.image.naturalWidth && l.push(b), (P === "kept" || P === "current") && $.push(b), b.state = P, b.element.dataset.state = P, b.element.setAttribute("aria-label", `Action ${S} · ${Ze[P]}`), b.element.title = Ze[P];
    }), i.textContent = c === void 0 ? "—" : `${c.toLocaleString("en-US")} input tokens`, s.textContent = w ? `${w.images} / ${w.candidates} images sent · ${$.length} / ${d.length} sample cards included` : "Waiting for first request", o.hidden = !m || !$.length, m && $.length && !p) {
      const b = r.getBoundingClientRect();
      r.replaceChildren(...$.map(({ image: v }, S) => {
        const L = document.createElement("img");
        L.className = "memory-flow-layer", L.src = v.src, L.alt = "";
        const P = S - ($.length - 1) / 2;
        if (L.style.setProperty("--pile-layer", String($.length - S)), L.style.setProperty("--pile-rest", `translate(${P * 7}px, ${P * 3}px) rotate(${P * 2}deg)`), x && b.width) {
          const q = v.getBoundingClientRect();
          L.style.setProperty("--pile-start", `translate(${q.left - b.left}px, ${q.top - b.top}px) scale(${q.width / b.width})`), L.style.setProperty("--pile-delay", `${S * 35}ms`), L.classList.add("memory-flow-layer-in");
        }
        return L;
      }));
    } else m || r.replaceChildren();
    if (a.dataset.phase = o.hidden ? "timeline" : "stack", x && !m && h > g && l.length) {
      const b = performance.now();
      for (const { element: S, canvas: L, image: P } of l)
        S.classList.add("is-dissolving"), Ye(L, P, 0), L.hidden = !1;
      const v = (S) => {
        const L = (S - b) / 520;
        if (L >= 1) {
          u();
          return;
        }
        for (const { canvas: P, image: q } of l) Ye(P, q, L);
        n = requestAnimationFrame(v);
      };
      n = requestAnimationFrame(v);
    }
    g = h, p = m;
  };
}
const fa = {
  input: "Input tokens",
  cached: "Cached tokens",
  latency: "Request latency"
}, ya = new Intl.NumberFormat("en", { notation: "compact", maximumFractionDigits: 1 }), ba = new Intl.NumberFormat("en"), ft = { time: 0, requests: 0, input: 0, cached: 0, latency: 0 };
function _e(e, t = !1) {
  const a = t ? Math.floor(e * 10 + 1e-3) / 10 : Math.floor(e);
  return `${Math.floor(a / 60)}:${(a % 60).toFixed(t ? 1 : 0).padStart(t ? 4 : 2, "0")}`;
}
function va(e, t) {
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
        ${Object.entries(fa).map(([e, t]) => `<button type="button" data-log-metric="${e}">${t}</button>`).join("")}
      </div>
    </div>
  </section>`;
function bt(e, t, a = "input", o = "Video time") {
  const r = e.querySelector("canvas"), s = r.getContext("2d"), i = [...e.querySelectorAll("[data-log-metric]")], d = e.querySelector(".replay-log-plot"), g = e.querySelector(".replay-log-legend"), p = matchMedia("(prefers-reduced-motion: reduce)");
  g.innerHTML = t.map((l) => `<div style="--run-color:${l.color}"><span>${l.name}</span><strong></strong><small></small></div>`).join("");
  const n = [...g.querySelectorAll("div")].map((l) => ({
    element: l,
    value: l.querySelector("strong"),
    caption: l.querySelector("small")
  }));
  let u = a, h = a, f = 0, c, m = t.map(() => 0), x = t.map(() => !0);
  const M = Math.max(...t.map((l) => l.duration));
  function k() {
    const l = t.map((T, D) => wa(T.points, m[D]));
    if (n.forEach(({ element: T, value: D, caption: j }, ee) => {
      T.hidden = !x[ee];
      const te = l[ee];
      T.dataset.requests = String(te.requests), T.dataset.time = m[ee].toFixed(2), D.textContent = u === "latency" ? `${te.latency.toFixed(2)} s` : `${ba.format(te[u])} tokens`, j.textContent = `${te.requests} requests · ${_e(m[ee], !0)}`;
    }), !s || r.clientWidth === 0) return;
    const $ = r.clientWidth, b = r.clientHeight, v = window.devicePixelRatio || 1, S = [Math.round($ * v), Math.round(b * v)];
    (r.width !== S[0] || r.height !== S[1]) && (r.width = S[0], r.height = S[1]), s.setTransform(v, 0, 0, v, 0, 0), s.clearRect(0, 0, $, b);
    const L = getComputedStyle(e), P = L.getPropertyValue("--muted").trim() || "#a5a6ba", q = L.getPropertyValue("--line-strong").trim() || "#4a4d62", F = 16, I = b - 45, H = 52, B = $ - 15, G = Math.max(1, ...t.map((T) => {
      var D;
      return ((D = T.points.at(-1)) == null ? void 0 : D[u]) ?? 0;
    })), K = (T) => H + (B - H) * T / M, _ = (T) => I - (I - F) * T / G;
    s.font = "11px ui-monospace, monospace", s.textBaseline = "middle", s.fillStyle = P, s.strokeStyle = q, s.lineWidth = 1, s.textAlign = "right";
    for (let T = 0; T <= 4; T++) {
      const D = G * T / 4, j = _(D);
      s.beginPath(), s.moveTo(H, j), s.lineTo(B, j), s.stroke(), s.fillText(ya.format(D), H - 8, j);
    }
    s.textAlign = "center";
    const R = $ < 420 ? 2 : 4;
    for (let T = 0; T <= R; T++) {
      const D = M * T / R;
      s.fillText(_e(D), K(D), I + 14);
    }
    s.fillText(o, (H + B) / 2, I + 32);
    function U(T) {
      s.beginPath(), s.moveTo(K(T), F), s.lineTo(K(T), I), s.stroke();
    }
    t.forEach((T, D) => {
      if (!x[D]) return;
      const j = Math.max(0, Math.min(m[D], T.duration));
      s.strokeStyle = T.color, s.fillStyle = T.color, s.globalAlpha = 0.33, s.lineWidth = 1, s.setLineDash([3, 4]);
      for (const ee of T.cuts ?? []) ee <= j && U(ee);
      s.setLineDash([]), s.globalAlpha = 0.65, U(j), s.globalAlpha = 1, X(T, j), s.beginPath(), s.arc(K(j), _(l[D][u]), 4, 0, 2 * Math.PI), s.fill();
    });
    function X(T, D) {
      var ee, te;
      let j = 0;
      s.lineWidth = 2, s.beginPath(), s.moveTo(H, _(((ee = T.points[0]) == null ? void 0 : ee.time) === 0 ? T.points[0][u] : 0)), ((te = T.points[0]) == null ? void 0 : te.time) === 0 && (j = T.points[0][u]);
      for (const ne of T.points) {
        if (ne.time > D + 1e-3) break;
        s.lineTo(K(Math.min(ne.time, D)), _(j)), j = ne[u], s.lineTo(K(Math.min(ne.time, D)), _(j));
      }
      s.lineTo(K(D), _(j)), s.stroke();
    }
  }
  async function w(l, $ = !0) {
    var v;
    const b = ++f;
    if (h = l, c == null || c.cancel(), c = void 0, i.forEach((S) => S.setAttribute("aria-pressed", String(S.dataset.logMetric === l))), l === u || !$ || p.matches || typeof d.animate != "function" || ((v = document.querySelector("#motion-toggle")) == null ? void 0 : v.getAttribute("aria-pressed")) === "true") {
      u = l, k();
      return;
    }
    try {
      if (c = d.animate([
        { opacity: 1, transform: "translateY(0)" },
        { opacity: 0, transform: "translateY(-8px)" }
      ], { duration: 120, easing: "ease-in", fill: "forwards" }), await c.finished, b !== f) return;
      u = l, k(), c.cancel(), c = d.animate([
        { opacity: 0, transform: "translateY(10px)" },
        { opacity: 1, transform: "translateY(0)" }
      ], { duration: 220, easing: "cubic-bezier(.16,1,.3,1)" }), await c.finished;
    } catch {
      if (b !== f) return;
      u = l, k();
    }
    b === f && (c == null || c.cancel(), c = void 0);
  }
  return i.forEach((l) => l.addEventListener("click", () => {
    w(l.dataset.logMetric);
  })), p.addEventListener("change", () => {
    w(h, !1);
  }), typeof ResizeObserver < "u" && new ResizeObserver(k).observe(r), w(u, !1), (l, $ = x) => {
    m = l, x = $, k();
  };
}
function wa(e, t) {
  for (let a = e.length - 1; a >= 0; a--)
    if (e[a].time <= t + 1e-3) return e[a];
  return ft;
}
const $a = { label: "LIBERO · Fill the basket", title: "Pack the cream cheese and tomato sauce.", eyebrow: "LIBERO-PRO · 10-Task · Task 00 · Agent-as-Policy · Seed 0", chapters: [0, 4, 7.95, 11.95, 15.95, 19.9, 23.9] }, xa = {
  libero: $a,
  "libero-mug": { label: "LIBERO · Moka pot", title: "Moka pot on the stove.", eyebrow: "LIBERO-PRO · 10-Swap · Task 02 · Agent-as-Policy · Seed 1", chapters: [0, 3.05, 6.1, 9.15, 12.2, 15.25, 18.3] },
  "libero-bowl": { label: "LIBERO · Bowl on plate", title: "Move the black bowl from the cabinet.", eyebrow: "LIBERO-PRO · Spatial-Task · Task 07 · Agent-as-Policy · Seed 2", chapters: [0, 2.5, 5.05, 7.6, 10.1, 12.6, 15.15] },
  "libero-drawer": { label: "LIBERO · Top drawer", title: "Store the cream cheese.", eyebrow: "LIBERO-PRO · Goal-Task · Task 03 · Agent-as-Policy · Seed 2", chapters: [0, 3.95, 7.9, 11.9, 15.85, 19.8, 23.75] },
  "libero-pudding": { label: "LIBERO · Pudding in basket", title: "Put away the chocolate pudding.", eyebrow: "LIBERO-PRO · Object-Task · Task 09 · Agent-as-Policy · Seed 1", chapters: [0, 1.2, 2.35, 3.5, 4.7, 5.9, 7.05] },
  "libero-cabinet": { label: "LIBERO · Bowl on cabinet", title: "Place the bowl on top of the drawer unit.", eyebrow: "LIBERO-PRO · Goal-Swap · Task 04 · Agent + VLA · Seed 2", chapters: [0, 2.25, 4.5, 6.8, 9.05, 11.3, 13.55] },
  "robocasa-toast": { label: "RoboCasa · Toast & serve", title: "Toast the bread and serve it.", eyebrow: "RoboCasa · Composite-Seen · Agent-as-Policy · Seed 3", chapters: [0, 17.4, 34.85, 52.3, 69.7, 87.1, 104.55] },
  "robocasa-scrub": { label: "RoboCasa · Cutting board", title: "Scrub the cutting board.", eyebrow: "RoboCasa · Composite-Seen · Agent-as-Policy · Seed 5", chapters: [0, 18.8, 37.55, 56.3, 75.1, 93.9, 112.65] },
  "robocasa-microwave": { label: "RoboCasa · Microwave", title: "Start the microwave.", eyebrow: "RoboCasa · Atomic · Agent-as-Policy · Seed 1", chapters: [0, 3.15, 6.35, 9.5, 12.65, 15.85, 19] },
  "robocasa-fridge": { label: "RoboCasa · Fridge door", title: "Close the fridge door.", eyebrow: "RoboCasa · Atomic · Agent-as-Policy · Seed 2", chapters: [0, 4.95, 9.9, 14.85, 19.8, 24.75, 29.7] }
}, ue = ["Full History", "SKIM"], Be = new Intl.NumberFormat("en-US"), Qe = (e) => `${e.toFixed(2)} s`, Re = (e) => e === null ? "Not reported" : Be.format(e), Ce = (e, t) => e.requests.reduce((a, o) => a + (o[t] ?? 0), 0), ze = xa, Je = new URL(import.meta.url).searchParams.get("v"), ka = Je ? "?v=" + encodeURIComponent(Je) : "";
function vt(e, t) {
  return `./assets/replays/${e}/${t}${ka}`;
}
const Sa = (e) => `${Math.floor(e / 60)}:${String(Math.floor(e % 60)).padStart(2, "0")}`;
async function Ma(e, t) {
  const { title: a, eyebrow: o, chapters: r } = ze[t], s = t.startsWith("robocasa") ? "latency" : "input", i = (y) => vt(t, y), [d, g, p] = await Promise.all(
    ["episode.json", "frame-map.json", "memory.json"].map((y) => fetch(i(y)))
  );
  if (!d.ok || !g.ok || !p.ok) throw new Error("Could not load the local replay data.");
  const n = await d.json(), u = await g.json(), h = await p.json(), f = n.runs.map((y) => u[y.mode]), c = f.map(({ fps: y, endFrames: C }) => C[C.length - 1] / y), m = Math.max(...c), x = n.runs.reduce((y, C) => y + C.requests.length, 0), M = n.runs.map((y) => y.requests.filter((C) => C.input !== null).length), k = n.runs.some((y, C) => M[C] < y.requests.length), w = f.some((y) => y.alignment === "estimated");
  e.innerHTML = `
    <div class="replay-panel">
      <header class="experiment-case-heading"><p class="eyebrow">${o}</p>
      <h3 id="${t}-title">${a}</h3><p data-instruction></p>${n.model ? `<p class="replay-note">Model · ${n.model}</p>` : ""}</header>
      <div class="experiment-layout">
      <div class="experiment-media">
      <div class="pixel-vessels replay-sim-pair">${n.runs.map((y, C) => `<figure class="pixel-vessel pixel-vessel-${C}">
        <figcaption><span class="pixel-key" aria-hidden="true"></span><strong>${ue[C]}</strong></figcaption>
        <video muted playsinline preload="metadata" aria-label="${ue[C]} simulation recording" poster="${i(C === 0 ? "cover.webp" : "nc-cover.webp")}" src="${i(y.mode + ".mp4")}"></video>
      </figure>`).join("")}</div>
      </div>
      <div class="experiment-log">
      ${yt}
      </div>
      <div class="experiment-playback">
      <div class="replay-scrub"><button class="button replay-play" id="${t}-stats-play" type="button" aria-label="播放" aria-pressed="false" disabled></button><label for="${t}-time"><output id="${t}-clock">0:00.0 / ${de(m)}</output></label><input id="${t}-time" type="range" min="0" max="${m}" step="0.05" value="0" aria-label="播放进度" disabled></div>
      <p class="replay-note" data-sync-error role="status" hidden></p>
      ${mt}
      <p class="replay-note">${w ? "Estimated video alignment. Unreported internal action frames are fitted to each recording’s length. " : ""}Requests are grouped at the end of their logged action. Setup requests appear at 0:00. Token counts and summed model request latency come from the request logs. The recordings omit model waiting time.</p>
      ${k ? `<p class="replay-note">Token usage reported: ${n.runs.map((y, C) => `${ue[C]} ${M[C]}/${y.requests.length}`).join(" · ")}. Latency includes all requests.</p>` : ""}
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
        <div class="memory-flow-methods">${n.runs.map((y, C) => ma(h[y.mode], ue[C], `${t}-${C}`, (A) => i(`${y.mode}-obs-${A}.jpg`))).join("")}</div>
        <p class="replay-note">The token badge shows the current request. The main chart shows cumulative usage.</p>
      </section>
      <div class="replay-head replay-history"><div><p class="eyebrow">Task History</p><h3>Jump to a recorded moment</h3></div><span class="replay-tag">Full History thumbnails · shared video clock</span></div>
      <div class="replay-frames">${r.map((y, C) => `<button type="button" data-chapter="${y}" aria-pressed="${C === 0}" disabled><img width="256" height="256" src="${i("frame-" + y + ".jpg")}" alt="" loading="lazy"><span>${y === 0 ? "Initial scene" : C === r.length - 1 ? "Final scene" : `Checkpoint ${String(C).padStart(2, "0")}`} <b>${Sa(y)}</b></span></button>`).join("")}</div>
      </div>
      <section aria-labelledby="${t}-request-log"><h3 id="${t}-request-log">Request data (${x} rows)</h3><div class="cost-scroll" role="region" aria-label="Request data" tabindex="0">
      <table class="cost-table"><thead><tr>${["Run", "Request", "Latest action", w ? "Estimated video time" : "Video time", "Input tokens", "Cached input", "Output tokens", "Latency"].map((y) => `<th scope="col">${y}</th>`).join("")}</tr></thead><tbody>${n.runs.map((y, C) => y.requests.map((A, z) => `<tr><th scope="row">${ue[C]}</th><td>${z + 1}</td><td>${A.step ?? "—"}</td><td>${A.step === null ? "Setup" : `${(f[C].endFrames[A.step] / f[C].fps).toFixed(2)} s`}</td><td>${Re(A.input)}</td><td>${Re(A.cached)}</td><td>${Re(A.output)}</td><td>${Qe(A.latency)}</td></tr>`).join("")).join("")}</tbody></table></div></section>
      <section aria-labelledby="${t}-totals-title"><h3 id="${t}-totals-title">Episode totals</h3>
      <div class="cost-scroll" role="region" aria-label="Episode totals" tabindex="0"><table class="cost-table"><thead><tr><th scope="col">Metric</th>${ue.map((y) => `<th scope="col">${y}</th>`).join("")}</tr></thead><tbody>${[
    ["Task outcome", ...n.runs.map((y) => y.success ? "Success" : "Failure")],
    ["Robot actions", ...n.runs.map((y) => y.steps)],
    ["Model requests", ...n.runs.map((y) => y.requests.length)],
    ["Total input tokens (incl. cached)", ...n.runs.map((y) => Be.format(Ce(y, "input")))],
    ["Total cached input tokens", ...n.runs.map((y) => Be.format(Ce(y, "cached")))],
    ["Summed model request latency", ...n.runs.map((y) => Qe(Ce(y, "latency")))],
    ...n.runs.every((y) => y.elapsed !== void 0) ? [["Total run elapsed", ...n.runs.map((y) => `${y.elapsed.toFixed(1)} s`)]] : [],
    ["Task wall-clock duration", ...n.runs.map((y) => `${y.duration.toFixed(2)} s`)]
  ].map(([y, C, A]) => `<tr><th scope="row">${y}</th><td>${C}</td><td>${A}</td></tr>`).join("")}</tbody></table></div>
      <p class="replay-note">Both runs start with the same task and seed. Totals reflect each run’s request count and usage per request.</p>
      </section>
      </div>
      </dialog>
      </div>
    </div>`, e.querySelector("[data-instruction]").textContent = n.task;
  const l = [...e.querySelectorAll("video")], $ = l[c.indexOf(m)], b = [...e.querySelectorAll("[data-chapter]")], v = e.querySelector(`#${t}-time`), S = e.querySelector(`#${t}-clock`), L = e.querySelector(`#${t}-stats-play`), P = e.querySelector(".replay-information-dialog"), q = e.querySelector("[data-information-open]"), F = e.querySelector("[data-sync-error]"), I = [...e.querySelectorAll(".replay-memory .memory-flow-method")].map((y, C) => ga(y, h[n.runs[C].mode])), H = window.matchMedia("(prefers-reduced-motion: reduce)"), B = document.querySelector("#motion-toggle"), G = f.map((y) => y.endFrames.map((C) => C / y.fps)), K = n.runs.map((y, C) => y.requests.map((A) => A.step === null ? 0 : G[C][A.step])), _ = bt(e.querySelector(".replay-log-chart"), n.runs.map((y, C) => ({
    name: ue[C],
    color: C === 0 ? "#5d6874" : "#5f3e54",
    duration: c[C],
    points: va(y.requests, K[C])
  })), s);
  let R = 0, U = !1, X = 0;
  function T(y = !1, C = !1) {
    v.value = String(R), S.value = `${de(R)} / ${de(m)}`, L.setAttribute("aria-pressed", String(U)), L.setAttribute("aria-label", U ? "暂停" : R >= m ? "重新播放" : "播放");
    const A = r.filter((z) => z <= R + 1e-3).length - 1;
    b.forEach((z, N) => z.setAttribute("aria-pressed", String(N === A))), _(c.map((z) => Math.min(R, z))), n.runs.forEach((z, N) => {
      const oe = K[N].filter((qe) => qe <= R + 1e-3).length, J = R >= c[N], Q = z.requests[oe - 1];
      I[N](oe, (Q == null ? void 0 : Q.step) ?? null, (Q == null ? void 0 : Q.input) ?? void 0, J, y && !H.matches && (B == null ? void 0 : B.getAttribute("aria-pressed")) !== "true", C || !y);
    });
  }
  function D() {
    X++, U = !1, l.forEach((y) => y.pause());
  }
  function j(y) {
    D(), R = Math.max(0, Math.min(y, m)), l.forEach((C, A) => {
      C.currentTime = Math.min(R, c[A]);
    }), T(!1, !0);
  }
  function ee(y) {
    F.hidden = !1, F.textContent = y;
  }
  function te(y) {
    L.disabled = v.disabled = !y, b.forEach((C) => {
      C.disabled = !y;
    });
  }
  async function ne() {
    if (U) {
      R = $.currentTime, j(R);
      return;
    }
    R >= m ? j(0) : j(R), F.hidden = !0;
    const y = X;
    U = !0, T();
    try {
      await Promise.all(l.map((C, A) => R < c[A] ? C.play() : Promise.resolve()));
    } catch {
      y === X && (D(), T(), ee("Playback could not start. Try playing again."));
    }
  }
  L.addEventListener("click", () => {
    ne();
  }), $.addEventListener("timeupdate", () => {
    U && (R = $.currentTime, l.forEach((y, C) => {
      y !== $ && (R >= c[C] ? (y.paused || y.pause(), y.currentTime !== c[C] && (y.currentTime = c[C])) : !y.seeking && Math.abs(y.currentTime - R) > 0.15 && (y.currentTime = R));
    }), T(!0));
  }), $.addEventListener("ended", () => {
    U && (D(), R = m, T(!0, !0));
  });
  function ye() {
    if (!l.some((y) => y.readyState < 1)) {
      if (l.some((y, C) => Math.abs(y.duration - c[C]) >= 0.05)) {
        ee("The recording lengths do not match the local action frame map.");
        return;
      }
      F.hidden = !0, te(!0), R > 0 && j(R);
    }
  }
  return l.forEach((y) => y.addEventListener("loadedmetadata", ye)), gt(e, l, () => {
    D(), te(!1), F.hidden = !0, T();
  }), v.addEventListener("input", () => j(v.valueAsNumber)), b.forEach((y) => y.addEventListener("click", () => j(Number(y.dataset.chapter)))), q.addEventListener("click", () => {
    P.open || (P.showModal(), T(!1, !0));
  }), P.querySelector("[data-information-close]").addEventListener("click", () => P.close()), P.addEventListener("click", (y) => {
    if (y.target !== P) return;
    const C = P.getBoundingClientRect();
    (y.clientX < C.left || y.clientX > C.right || y.clientY < C.top || y.clientY > C.bottom) && P.close();
  }), H.addEventListener("change", () => T()), B == null || B.addEventListener("click", () => {
    B.getAttribute("aria-pressed") === "true" && U && j($.currentTime);
  }), document.addEventListener("visibilitychange", () => {
    document.hidden && U && j($.currentTime);
  }), T(), ye(), da(e, l, L, ne), {
    stop: () => {
      U && j($.currentTime), P.close();
    }
  };
}
function Aa(e, t, a) {
  const o = e.querySelector(".experiment-media"), r = [...o.querySelectorAll("video")], s = e.querySelector(".replay-play"), i = e.querySelector(".replay-scrub input"), d = e.querySelector(".replay-scrub output"), g = e.querySelector("[data-playback-error]"), p = document.querySelector("#motion-toggle"), n = r.map((q) => q.parentElement.querySelector(".clip-end"));
  let u = r.map(() => 0), h = 0, f = !1, c = !1, m = !0, x = !1, M = 0;
  function k(q) {
    return u[q] > 0 && r[q].currentTime >= u[q] - 1e-3;
  }
  function w() {
    const q = u[h], F = Math.min(q, r[h].currentTime), I = r.map((B, G) => Math.min(u[G], B.currentTime));
    i.value = String(F), d.value = `${de(F)} / ${de(q)}`, i.setAttribute("aria-valuetext", d.value);
    const H = k(h);
    s.setAttribute("aria-pressed", String(f)), s.setAttribute("aria-label", f ? "暂停" : H ? "重新播放" : "播放"), n.forEach((B, G) => {
      B.hidden = !k(G);
    }), t(I);
  }
  function l(q = !1) {
    m = q, M++, f = c = !1, r.forEach((F) => F.pause()), w();
  }
  function $(q) {
    r.forEach((F, I) => {
      F.currentTime = Math.min(q, u[I]);
    }), w();
  }
  async function b() {
    if (s.disabled || f || e.hidden) return;
    m = !0, k(h) && $(0), g.hidden = !0;
    const q = ++M;
    f = !0, w();
    try {
      await Promise.all(r.map((F, I) => k(I) ? void 0 : F.play()));
    } catch {
      if (M !== q) return;
      l(), g.textContent = "Playback could not start. Try playing again.", g.hidden = !1;
    }
  }
  function v(q) {
    s.disabled = i.disabled = !q;
  }
  function S() {
    if (!r.some((q) => q.readyState < 1 || q.error)) {
      if (u = r.map((q) => q.duration), a.some((q, F) => Math.abs(q - u[F]) >= 0.05)) {
        g.textContent = "The recording lengths do not match the timing data.", g.hidden = !1;
        return;
      }
      h = u.indexOf(Math.max(...u)), i.max = String(u[h]), v(!0), w(), P();
    }
  }
  r.forEach((q, F) => {
    q.addEventListener("loadedmetadata", S), q.addEventListener("timeupdate", () => {
      !f || F !== h || q.seeking || (r.forEach((I, H) => {
        if (F === H || I.seeking) return;
        const B = Math.min(u[H], q.currentTime);
        B >= u[H] && !I.paused && I.pause(), (Math.abs(I.currentTime - B) > 0.15 || B === u[H] && !k(H)) && (I.currentTime = B);
      }), w());
    }), q.addEventListener("ended", () => {
      F === h && q.ended && f ? l() : w();
    });
  });
  function L() {
    const q = o.getBoundingClientRect();
    (q.top < 70 || q.bottom > innerHeight) && o.scrollIntoView({ block: "start", behavior: "instant" }), b();
  }
  s.addEventListener("click", () => f ? l() : L()), i.addEventListener("input", () => {
    const q = i.valueAsNumber;
    f && (l(), c = !0), m = !1, $(q);
  }), i.addEventListener("change", () => {
    c && !k(h) && b(), c = !1;
  }), gt(e, r, () => {
    l(), v(!1), g.hidden = !0;
  });
  function P() {
    x && !document.hidden && m && (p == null ? void 0 : p.getAttribute("aria-pressed")) !== "true" && b();
  }
  return typeof IntersectionObserver < "u" && new IntersectionObserver(() => {
    const F = o.getBoundingClientRect(), I = Math.min(innerHeight, F.bottom) - Math.max(70, F.top);
    x = F.height > 0 && I >= 0.35 * F.height, I < 0.1 * F.height && f ? l(!0) : P();
  }, { threshold: [0, 0.1, 0.35], rootMargin: "-70px 0px 0px" }).observe(o), document.addEventListener("visibilitychange", () => {
    document.hidden && f ? l(!0) : P();
  }), p == null || p.addEventListener("click", () => {
    f && p.getAttribute("aria-pressed") === "true" ? l(!0) : P();
  }), v(!1), S(), () => {
    (f || c) && l(!0);
  };
}
const Ea = "Clear Workspace", qa = [993.3, 2986.9], La = 50, Ra = {
  title: Ea,
  seconds: qa,
  rate: La
}, Ca = "Arrange Objects", Pa = [1296.066667, 4908.745], Ta = 82, Ia = {
  title: Ca,
  seconds: Pa,
  rate: Ta
}, Fa = "Organize Tabletop", Na = [1292.1, 3009.966], Oa = 51, ja = {
  title: Fa,
  seconds: Na,
  rate: Oa
}, Ha = "Sort Bottles", Ba = [593.533333, 800.2], za = 14, Va = {
  title: Ha,
  seconds: Ba,
  rate: za
}, Ee = {
  "real-robot": { ...Ra, folder: "handoff" },
  "robot-packing": { ...Ia, folder: "packing" },
  "robot-desk": { ...ja, folder: "desktop" },
  "robot-yam-double-bottle": { ...Va, folder: "bottles" }
}, Pe = [
  { name: "SKIM", file: "skim", color: "#5f3e54" },
  { name: "Full History", file: "full", color: "#5d6874" }
];
function Wa(e, t) {
  const { folder: a, title: o, seconds: r, rate: s } = Ee[t], i = `./assets/replays/complete/${a}/`;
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
            ${Pe.map(({ name: f, file: c }, m) => `
              <figure data-run-panel="${m}" ${m ? `id="${t}-full"` : ""}>
                <figcaption>
                  <strong>${f}</strong>
                  <span><output aria-live="off" data-original-time>0:00.0</output> / ${de(r[m])}</span>
                </figcaption>
                <div class="replay-picture">
                  <video muted playsinline preload="metadata" poster="${i}${m ? "full-cover" : "cover"}.webp"
                    aria-label="${f} · ${o} · ${s}×" src="${i}${c}.mp4?v=${s}x"></video>
                  <span class="clip-end" hidden>Completed · ${de(r[m])}</span>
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
  const d = [...e.querySelectorAll("[data-original-time]")], g = [...e.querySelectorAll("video")];
  let p, n = [0, 0];
  const u = Aa(e, (f) => {
    n = f.map((c, m) => c >= g[m].duration - 1e-3 ? r[m] : Math.min(r[m], c * s)), d.forEach((c, m) => {
      c.value = de(n[m]);
    }), p == null || p([...n].reverse());
  }, r.map((f) => f / s)), h = e.querySelector("[data-robot-log]");
  return h && fetch(i + "request-log.json").then(async (f) => {
    if (!f.ok) throw new Error("Request log unavailable");
    const c = await f.json();
    h.innerHTML = yt, p = bt(
      h.querySelector(".replay-log-chart"),
      Pe.map((x, M) => ({ ...x, ...c[M] })).reverse(),
      "input",
      "Original time"
    ), p([...n].reverse());
    const m = c.flatMap((x, M) => x.missingUsageRequests ? [`${Pe[M].name} (${x.missingUsageRequests})`] : []);
    if (m.length) {
      const x = e.querySelector("[data-usage-note]");
      x.textContent = `Token totals exclude requests with missing usage data · ${m.join(", ")}. Latency includes all requests.`, x.hidden = !1;
    }
  }).catch(() => {
    h.innerHTML = '<p role="status">The request log could not load. Refresh the page to retry.</p>';
  }), u;
}
const ce = [
  ...Object.keys(ze).map((e) => ({
    id: e,
    kind: "Simulation",
    label: ze[e].label,
    coverSize: [256, 256]
  })),
  ...Object.keys(Ee).map((e) => ({
    id: e,
    kind: "Real robot",
    label: Ee[e].title,
    coverSize: e.startsWith("robot-yam-") ? [960, 682] : [960, 540]
  }))
], Se = {
  ...Object.fromEntries(["blue-bowl", "blue-package", "biscuit", "bottle", "sponge", "pink-plate"].map((e) => ["robot-" + e, "real-robot"])),
  "robot-desk-marker": "robot-desk",
  "robot-desk-tissue": "robot-desk",
  "robot-desk-laptop": "robot-desk",
  "robot-desk-pens": "robot-desk",
  "robot-yam-coca-cola": "robot-yam-double-bottle",
  "robot-yam-home": "robot-yam-double-bottle"
};
function Te(e) {
  var t;
  return ((t = ce.map(({ id: a }, o) => ({ id: a, index: o })).sort((a, o) => o.id.length - a.id.length).find(({ id: a }) => e === a || e.startsWith(`${a}-`))) == null ? void 0 : t.index) ?? -1;
}
const Da = `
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
              <img src="${t === "Real robot" ? "./assets/replays/complete/" + Ee[e].folder + "/cover.webp" : vt(e, "cover.webp")}" alt="" width="${o}" height="${r}" loading="lazy" decoding="async">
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
function Ka(e, t) {
  const a = e.querySelector(".experiment-tabs"), o = ce.map(({ id: l }) => e.querySelector(`#${l}-tab`)), r = ce.map(({ id: l }) => e.querySelector(`#${l}`)), s = r.map(() => {
  }), i = r.map(() => !1), d = e.querySelector("[data-playlist-position]"), g = [...e.querySelectorAll("[data-playlist-scroll]")], p = matchMedia("(min-width: 820px)"), n = matchMedia("(prefers-reduced-motion: reduce)");
  let u = 0;
  function h() {
    const l = p.matches ? a.scrollTop : a.scrollLeft, $ = p.matches ? a.scrollHeight - a.clientHeight : a.scrollWidth - a.clientWidth;
    g[0].disabled = l <= 1, g[1].disabled = l >= $ - 1;
  }
  function f() {
    const l = a.getBoundingClientRect(), $ = o[u].getBoundingClientRect(), b = p.matches ? $.top - l.top : $.left - l.left, v = p.matches ? $.bottom - l.bottom : $.right - l.right;
    if (b >= 2 && v <= -2) return;
    if (p.matches) {
      const L = parseFloat(getComputedStyle(a).rowGap) || 0, P = $.height + L, q = Math.max(1, Math.floor((a.clientHeight - 6 + L) / P)), F = b < 3 ? u : u - q + 1;
      a.scrollTo({ top: Math.max(0, F * P), behavior: "instant" });
      return;
    }
    const S = b < 3 ? b - 3 : v + 3;
    a.scrollBy({
      left: S,
      behavior: "instant"
    });
  }
  function c() {
    const l = parseFloat(getComputedStyle(a).rowGap) || 0;
    a.style.setProperty("--playlist-height", `${o[0].getBoundingClientRect().height * 4 + l * 3 + 6}px`), a.setAttribute("aria-orientation", p.matches ? "vertical" : "horizontal"), h(), f();
  }
  p.addEventListener("change", c), new ResizeObserver(c).observe(o[0]), a.addEventListener("scroll", h, { passive: !0 }), g.forEach((l) => l.addEventListener("click", () => {
    const $ = Number(l.dataset.playlistScroll), b = parseFloat(getComputedStyle(a).rowGap) || 0, v = o[0].getBoundingClientRect().height + b, S = Math.max(1, Math.floor((a.clientHeight - 6 + b) / v));
    a.scrollBy({
      top: p.matches ? $ * v * S : 0,
      left: p.matches ? 0 : $ * a.clientWidth,
      behavior: n.matches ? "instant" : "smooth"
    });
  }));
  function m(l) {
    if (i[l]) return;
    i[l] = !0;
    const $ = ce[l], b = r[l];
    if ($.kind === "Real robot") {
      s[l] = Wa(b, $.id);
      return;
    }
    Ma(b, $.id).then(({ stop: v }) => {
      s[l] = v, u !== l && v(), Te(location.hash.slice(1)) === l && t();
    }).catch(() => {
      i[l] = !1, b.innerHTML = `<p role="status">The ${$.label} recording could not load.</p><button class="button" type="button">Retry loading</button>`, b.querySelector("button").addEventListener("click", () => m(l));
    });
  }
  function x(l) {
    var $;
    l !== u && (($ = s[u]) == null || $.call(s)), u = l, r.forEach((b, v) => {
      b.hidden = v !== l;
    }), o.forEach((b, v) => {
      b.setAttribute("aria-selected", String(v === l)), b.tabIndex = v === l ? 0 : -1;
    }), d.value = `${l + 1} / ${ce.length}`, m(l), requestAnimationFrame(f);
  }
  o.forEach((l, $) => {
    function b(v) {
      x(v), history.replaceState(null, "", `#${ce[v].id}`);
    }
    l.addEventListener("click", () => b($)), l.addEventListener("keydown", (v) => {
      const S = v.key, L = p.matches ? "ArrowDown" : "ArrowRight", P = p.matches ? "ArrowUp" : "ArrowLeft";
      if (![L, P, "Home", "End"].includes(S)) return;
      v.preventDefault();
      const q = S === "Home" ? 0 : S === "End" ? o.length - 1 : ($ + (S === L ? 1 : -1) + o.length) % o.length;
      b(q), o[q].focus({ preventScroll: !0 });
    });
  });
  function M(l) {
    const $ = Object.keys(Se).find((v) => l === v || l.startsWith(v + "-"));
    if ($) {
      l = Se[$], history.replaceState(null, "", "#" + l);
      const v = document.getElementById(l);
      requestAnimationFrame(() => v == null ? void 0 : v.scrollIntoView({ behavior: "instant" }));
    }
    const b = Te(l);
    b >= 0 && x(b);
  }
  const k = location.hash.slice(1), w = Te(Object.hasOwn(Se, k) ? Se[k] : k);
  return x(Math.max(0, w)), c(), M;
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
], Ve = wt.flatMap((e) => e.results), Ua = new Intl.NumberFormat("en-US", {
  signDisplay: "always",
  minimumFractionDigits: 1,
  maximumFractionDigits: 1
});
function Ie(e) {
  const t = Ve.reduce((a, o) => {
    const [r, s] = o[e], i = Number(s) - Number(r);
    return a + (e === 1 ? i : i / Number(r) * 100);
  }, 0) / Ve.length;
  return `${Ua.format(t).replace("-", "−")}${e === 1 ? " pp" : "%"}`;
}
const Ga = {
  title: "Simulation",
  numbers: [
    [Ie(2), "Input tokens"],
    [Ie(3), "Latency"],
    [Ie(1), "Success rate change"]
  ],
  note: `Equal-weight averages of per-setting changes for SKIM-Zero vs. Full History across all ${Ve.length} settings in Table 1.`
}, Fe = ["Success rate (%)", "Input tokens (k)", "Wall-clock latency (s)"];
function Xa([e, t, a], o) {
  const r = o === 0 ? Number(t) - Number(e) : Number(e) - Number(t);
  return `<td>${r <= 0 ? `<strong>${e}</strong>` : e}</td>
    <td class="simulation-skim">${r >= 0 ? `<strong>${t}</strong>` : t}${a ? `<small class="simulation-change${r < 0 ? " is-decrease" : ""}">${a}</small>` : ""}</td>`;
}
const Ya = `
  <section id="table-1" class="simulation-results" aria-labelledby="table-1-title">
    <h3 id="table-1-title">Table 1. Simulation results</h3>
    <p id="table-1-note">Success rates use all valid episodes. Input tokens and wall-clock latency are averaged over matched successful episodes. Success differences are in percentage points (pp).</p>
    <a class="simulation-replay-link" href="#libero">Watch replays with synchronized logs ↑</a>
    <p class="simulation-scroll-hint">Scroll horizontally to see all metrics.</p>
    <div class="simulation-table-scroll" role="region" aria-labelledby="table-1-title" tabindex="0">
      <table class="simulation-table" aria-labelledby="table-1-title" aria-describedby="table-1-note">
        <colgroup></colgroup>
        ${Fe.map(() => '<colgroup span="2"></colgroup>').join("")}
        <thead>
          <tr><th scope="col" rowspan="2">Paradigm</th>${Fe.map((e) => `<th scope="colgroup" colspan="2">${e}</th>`).join("")}</tr>
          <tr>${Fe.map(() => '<th scope="col">Full History</th><th scope="col" class="simulation-skim">SKIM-Zero</th>').join("")}</tr>
        </thead>
        ${wt.map(({ benchmark: e, name: t, results: a }) => `<tbody>
          <tr class="simulation-suite"><th scope="rowgroup" colspan="7"><span class="simulation-suite-label"><strong>${e}</strong> · ${t}</span></th></tr>
          ${a.map(([o, ...r]) => `<tr><th scope="row">${o}</th>${r.map(Xa).join("")}</tr>`).join("")}
        </tbody>`).join("")}
      </table>
    </div>
  </section>`, Ke = (e, t = 0, a = 1) => Math.max(t, Math.min(a, e)), Za = (e) => {
  const t = Ke(e);
  return t * t * (3 - 2 * t);
};
function _a(e) {
  var f;
  const t = matchMedia("(prefers-reduced-motion: reduce)"), a = e.querySelector("#motion-toggle"), o = /* @__PURE__ */ new Map();
  let r = !1, s = 0, i = 0, d = 0;
  function g(c) {
    s = 0;
    const m = i ? Math.min(0.08, (c - i) / 1e3) : 0;
    if (i && c - i < 32 && !p()) {
      s = requestAnimationFrame(g);
      return;
    }
    i = c, p() || (d += m), o.forEach((x) => {
      x.visible && x.draw(d, p() ? 0 : m);
    }), !p() && [...o.values()].some((x) => x.visible) && (s = requestAnimationFrame(g));
  }
  function p() {
    return r || t.matches || document.hidden || !h;
  }
  function n() {
    s || (i = 0, s = requestAnimationFrame(g));
  }
  function u() {
    e.dataset.motion = p() ? "paused" : "running", a.textContent = r ? "Resume motion" : t.matches || !h ? "Motion reduced" : "Pause motion", a.setAttribute("aria-pressed", String(r || t.matches || !h)), a.disabled = t.matches || !h, n();
  }
  const h = typeof IntersectionObserver > "u" ? null : new IntersectionObserver((c) => {
    c.forEach((m) => {
      const x = o.get(m.target);
      x && (x.visible = m.isIntersecting);
    }), n();
  }, { rootMargin: "60px 0px" });
  return a.addEventListener("click", () => {
    r = !r, u();
  }), (f = t.addEventListener) == null || f.call(t, "change", u), document.addEventListener("visibilitychange", u), u(), {
    get reduced() {
      return t.matches || !h;
    },
    get paused() {
      return p();
    },
    refresh: n,
    watch(c, m) {
      o.set(c, { draw: m, visible: !h }), h == null || h.observe(c), m(d, 0);
    }
  };
}
function Qa(e, t) {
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
    const g = d.getImageData(0, 0, 60, 40).data, p = [];
    for (let f = 0; f < 40; f++) for (let c = 0; c < 60; c++) {
      if (g[(f * 60 + c) * 4 + 3] < 100) continue;
      const m = f * 60 + c, x = Math.sqrt(-2 * Math.log(Math.max(1e-4, a(m + 1)))) * 90, M = a(m + 2) * Math.PI * 2;
      p.push({ x: c * 6, y: f * 6, x0: 180 + Math.cos(M) * x, y0: 120 + Math.sin(M) * x, delay: a(m + 3) * 0.24 });
    }
    const n = s.getContext("2d"), u = getComputedStyle(r).getPropertyValue("--ink").trim() || "#eef0ff";
    let h = 0;
    t.watch(r, (f, c) => {
      const m = s.getBoundingClientRect().top, x = t.reduced ? 1 : Ke((innerHeight * 0.95 - m) / Math.max(1, innerHeight * 0.6));
      h += (x - h) * (c ? 1 - Math.exp(-c / 0.14) : 1), n.clearRect(0, 0, 360, 240), n.fillStyle = u;
      for (let M = 0; M < 180; M++) {
        const k = a(M + Math.floor(f * 2) * 53);
        k < 0.65 || (n.globalAlpha = (0.08 + k * 0.1) * (1 - h * 0.6), n.fillRect(Math.floor(a(M) * 60) * 6, Math.floor(a(M + 9) * 40) * 6, 3, 3));
      }
      p.forEach((M, k) => {
        const w = Za((h - M.delay) / (1 - M.delay)), l = M.x0 + (M.x - M.x0) * w, $ = M.y0 + (M.y - M.y0) * w;
        n.fillStyle = k % 11 === 0 ? "#5f3e54" : u, n.globalAlpha = 0.35 + w * 0.6, n.fillRect(l, $, 1.5 + w * 2, 1.5 + w * 2), w > 0 && w < 0.95 && (n.strokeStyle = "#5f3e54", n.globalAlpha = 0.1 * Math.sin(w * Math.PI), n.beginPath(), n.moveTo(M.x0, M.y0), n.lineTo(l, $), n.stroke());
      }), n.globalAlpha = 1, s.dataset.progress = h.toFixed(2);
    });
  });
}
function Ja(e, t) {
  if (typeof IntersectionObserver > "u") return;
  const a = new IntersectionObserver((o) => o.forEach((r) => {
    r.isIntersecting && (r.target.classList.add("is-revealed"), a.unobserve(r.target), r.target.matches(".results") && r.target.querySelectorAll("dd").forEach((s) => {
      const i = s.textContent, d = i.match(/^([−+]?)(\d+(?:\.\d+)?)(.*)$/);
      if (!d || i.includes("→") || t.reduced || t.paused) return;
      const g = performance.now(), p = d[2].includes(".") ? 1 : 0;
      function n(u) {
        const h = t.paused ? 1 : Ke((u - g) / 1100);
        s.textContent = d[1] + (Number(d[2]) * (1 - Math.pow(1 - h, 3))).toFixed(p) + d[3], h < 1 ? requestAnimationFrame(n) : s.textContent = i;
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
        const g = document.createElement("span");
        g.textContent = s.trim() + " ", g.style.setProperty("--line-index", String(i)), d.append(g), o.append(d);
      });
    }
    o.classList.add("scroll-reveal"), a.observe(o);
  });
}
function eo(e) {
  const t = _a(e);
  Tt(e, t), Qa(e, t), jt(e), Ja(e, t);
}
const et = (e) => e.replace(/[&<>]/g, (t) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" })[t]);
function to(e) {
  e.classList.add("openers-c");
  const t = [];
  e.querySelectorAll(".section-head").forEach((s) => {
    const i = s.closest("section"), d = s.querySelector(".eyebrow"), g = s.querySelector("h2");
    if (!i || !g) return;
    const p = g.textContent.replace(/\s+/g, " ").trim(), [n, u = ""] = d ? d.textContent.split("·").map((f) => f.trim()) : [p], h = document.createElement("div");
    h.className = "opener-side", h.innerHTML = `<b>${et(n)}</b>${u ? `<small>${et(u)}</small>` : ""}<i class="opener-track" aria-hidden="true"><i></i></i>`, d ? d.replaceWith(h) : (s.prepend(h), g.classList.add("opener-hidden")), s.parentElement === i && i.classList.add("opener-grid"), t.push({ section: i, line: h.querySelector(".opener-track > i") });
  });
  let a = 0;
  const o = () => {
    a = 0;
    for (const { section: s, line: i } of t) {
      const d = s.getBoundingClientRect(), g = Math.min(1, Math.max(0, (innerHeight * 0.35 - d.top) / Math.max(1, d.height - innerHeight * 0.5)));
      i.style.transform = `scaleY(${g.toFixed(4)})`;
    }
  }, r = () => {
    a || (a = requestAnimationFrame(o));
  };
  addEventListener("scroll", r, { passive: !0 }), addEventListener("resize", r), o();
}
function ao(e) {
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
const oo = [
  Ga,
  { title: "Real world", numbers: [["−71.9%", "Input tokens"], ["−52.5%", "Latency"], ["+15.3 pp", "Success rate change"]] }
], so = {
  tokens: { label: "Input tokens", values: [20.1, 4.3], unit: "M", reduction: "78.6%" },
  latency: { label: "Latency", values: [81.7, 20.2], unit: " min", reduction: "75.3%" }
};
ae.innerHTML = `
  <header class="content-nav"><div class="shell header">
    <a class="wordmark" href="#top">SKIM<span>.</span></a>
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
    ${la}
    <section class="method-example" aria-labelledby="method-example-heading">
      <header class="method-example-heading">
        <h3 id="method-example-heading">Explore scoring and selection</h3>
        <p>See how SKIM scores records, applies coverage, and rebuilds the next request.</p>
      </header>
      ${Ot}
    </section>
    <div class="method-policy" aria-label="Retention policies">
      <p><strong>SKIM-Zero</strong><span>Uses a preset coverage threshold.</span></p>
      <p><strong>SKIM-Adapt</strong><span>Adjusts the coverage threshold by task stage.</span></p>
    </div>
  </section>
  ${Da}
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
    <div class="grid two">${oo.map((e) => `
      <article class="panel results"><h3>${e.title}</h3>
        <dl>${e.numbers.map(([t, a]) => `<div><dt>${a}</dt><dd>${t}</dd></div>`).join("")}</dl>
        ${e.note ? `<p>${e.note}</p>` : ""}
      </article>`).join("")}
    </div>
    ${Ya}
    <details class="paper-results"><summary>Adaptive retention · Paper Table II</summary>
      <p>On in-distribution LIBERO-10 tasks, SKIM-Adapt matches the high-coverage preset at 100% success (331.57k → 277.54k input tokens; 234.13 → 174.34 s). Out of distribution, average success is 3.71 percentage points lower (66.67% to 62.96%), with 287.96k → 255.54k input tokens and 250.25 → 241.91 s.</p>
    </details>
  </section>
  <div class="shell citation" id="citation"><h3>BibTeX</h3><p>Camera-ready citation pending.</p></div>
  <footer class="shell footer"><a class="wordmark" href="#top">SKIM<span>.</span></a><a href="#top">Back to top ↑</a></footer>
`;
eo(ae);
ca(ae);
to(ae);
ao(ae);
const ro = ae.querySelector("#comparison");
function $t(e) {
  const { label: t, values: a, unit: o, reduction: r } = so[e];
  ro.innerHTML = `
    <p class="chart-summary"><strong>${r} lower</strong> <span>${t.toLowerCase()} with SKIM</span></p>
    ${a.map((s, i) => `
      <div class="bar-row">
        <span>${i === 0 ? "Full History" : "SKIM"}</span><strong>${s.toFixed(1)}${o}</strong>
        <div class="track" aria-hidden="true"><div class="bar ${i === 1 ? "skim-bar" : ""}" style="width:${s / Math.max(...a) * 100}%"></div></div>
      </div>`).join("")}`;
}
const tt = ae.querySelectorAll("[data-metric]");
tt.forEach((e) => e.addEventListener("click", () => {
  tt.forEach((t) => t.setAttribute("aria-pressed", String(t === e))), $t(e.dataset.metric === "latency" ? "latency" : "tokens");
}));
const no = Ka(ae, Ue);
$t("tokens");
function Ue() {
  var o, r;
  const e = location.hash.slice(1);
  no(e);
  const t = document.getElementById(e);
  if (!t || !(ae != null && ae.contains(t))) return;
  const a = t.closest(".replay-information-dialog");
  a && !a.open && ((r = (o = a.parentElement) == null ? void 0 : o.querySelector("[data-information-open]")) == null || r.click());
  for (let s = t.parentElement; s && s !== ae; s = s.parentElement)
    s instanceof HTMLDetailsElement && (s.open = !0);
  requestAnimationFrame(() => t.scrollIntoView({ behavior: "instant" }));
}
Ue();
window.addEventListener("hashchange", Ue);
