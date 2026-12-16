const Ht = [
  ["History", "Multimodal History", "Example history"],
  ["Score", "Visual Observation Scoring", "Illustrative scores"],
  ["Select", "Coverage Selection", "Illustrative threshold"],
  ["Render", "Cache-aware Prefix Layout", "Next request"]
], jt = [43, 88, 80, 17, 78], kt = (t) => String(t).padStart(2, "0"), te = (t) => "./assets/method-robot/" + t;
function ee(t, e, a, s) {
  return `<div class="signal">
    <div class="method-row"><label for="${t}">${e}</label><output for="${t}"></output></div>
    <input id="${t}" type="range" min="0" max="100" step="2" value="${a}">
    <p>${s}</p>
  </div>`;
}
const Le = `
  <div class="method-process" data-method-process>
    <div class="stagebar" role="group" aria-label="SKIM selection stages">
      ${Ht.map(([t], e) => `
        <button type="button" data-method-step="${e}" aria-pressed="${e === 1}" aria-controls="method-panel-${e}">
          <span>${kt(e + 1)}</span>${t}
        </button>`).join("")}
    </div>
    <div class="method-row">
      <h3 data-method-title></h3>
      <span class="example" data-method-example></span>
    </div>
    <div class="frames" data-method-frames>
      ${jt.map((t, e) => `
        <figure>
          <div class="snapshot">
            <img src="${te("rank-" + e + ".jpg")}" width="258" height="142" loading="lazy"
              alt="Frame ${kt(e + 1)} from the Dual-Franka recording">
            <b>${kt(e + 1)}</b>
          </div>
          <figcaption><span></span><small></small></figcaption>
        </figure>`).join("")}
    </div>
    <div class="footrow history-notes" id="method-panel-0" data-method-visual="0" hidden>
      <p><b>Textual Plan</b>Place the remaining items in the bin.</p>
      <p><b>Action Feedback</b>The package slipped during the grasp.</p>
      <p><b>Experience Memory</b>Grip thin packages near the center.</p>
    </div>
    <div class="footrow signals" id="method-panel-1" data-method-visual="1">
      ${ee("method-relevance", "Task relevance", 90, "Does the frame help with the goal?")}
      ${ee("method-novelty", "Visual Novelty", 70, "What changed from earlier views?")}
      <div class="score-box" aria-live="polite">
        <span>Frame 03 · Image Score</span>
        <output for="method-relevance method-novelty"></output>
        <b data-method-keep></b>
      </div>
    </div>
    <div id="method-panel-2" data-method-visual="2" hidden>
      <div class="footrow">
        <div class="method-row">
          <span class="kept-share">Cumulative Score Coverage</span>
          <strong data-selection-result aria-live="polite"></strong>
        </div>
        <div class="rank-strip">${jt.map(() => "<span></span>").join("")}</div>
      </div>
      <div class="footrow threshold">
        <label for="method-coverage">Coverage threshold ρ</label>
        <input type="range" min="10" max="100" step="1" id="method-coverage" data-method-coverage value="75">
        <output for="method-coverage"></output>
      </div>
      <div class="policy">
        <span><b>SKIM-Zero</b>Preset Thresholds</span>
        <span><b>SKIM-Adapt</b>Learned Per-step Thresholds</span>
      </div>
    </div>
    <div id="method-panel-3" data-method-visual="3" aria-label="Next request composition" hidden>
      <div class="footrow build">
        <div class="part">Stable Prefix<div>System · Tools · Goal</div></div>
        <span>+</span>
        <div class="part">Selected History<div data-request-frame-order></div><div>Text · Action · Memory</div></div>
        <span>+</span>
        <div class="part">Current Observation<img alt="Current observation of the Dual-Franka task" src="${te("now.jpg")}" loading="lazy"></div>
      </div>
    </div>
  </div>`;
function Ie(t, e) {
  const a = jt.map((i, g) => ({ id: g + 1, score: g === 2 ? t : i })), s = [...a].sort((i, g) => g.score - i.score || g.id - i.id);
  let o = 0;
  const n = s.map(({ score: i }) => o += i), r = n.findIndex((i) => i * 100 >= e * o) + 1, c = new Set(s.slice(0, r).map((i) => i.id)), l = a.filter((i) => c.has(i.id)).map((i) => kt(i.id)), h = n.map((i) => (i / o * 100).toFixed(1) + "%");
  return { frames: a, ranked: s, kept: c, ordered: l, percentages: h };
}
function Te(t) {
  const e = t.querySelector("[data-method-process]"), a = (v) => e.querySelector(v), s = e.querySelectorAll("[data-method-step]"), o = e.querySelectorAll("[data-method-visual]"), n = a("[data-method-frames]"), r = [...n.querySelectorAll("figure")], c = e.querySelectorAll(".rank-strip span"), l = a("#method-relevance"), h = a("#method-novelty"), i = a("#method-coverage"), g = (v) => (v / 100).toFixed(2);
  let p = 1;
  function y() {
    const v = (l.valueAsNumber + h.valueAsNumber) / 2, { frames: M, ranked: A, kept: w, ordered: k, percentages: O } = Ie(v, i.valueAsNumber), S = i.value + "%";
    for (const C of [l, h, i]) {
      const P = C === i ? S : g(C.valueAsNumber);
      a(`output[for="${C.id}"]`).textContent = P, C.setAttribute("aria-valuetext", P);
    }
    a(".score-box output").textContent = g(v), a(".score-box").dataset.kept = String(w.has(3)), a("[data-method-keep]").textContent = (w.has(3) ? "Kept" : "Skipped") + " at ρ = " + S, (p === 2 ? A : M).forEach(({ id: C, score: P }, F) => {
      const j = r[C - 1];
      n.children[F] !== j && n.insertBefore(j, n.children[F]), j.classList.toggle("focus-frame", p === 1 && C === 3), j.classList.toggle("keep", p === 1 && C === 3 || p >= 2 && w.has(C)), j.classList.toggle("omit", p >= 2 && !w.has(C));
      const N = j.querySelector("figcaption");
      N.hidden = p === 0, N.querySelector("span").textContent = p === 1 || p === 2 ? g(P) : "", N.querySelector("small").textContent = p >= 2 ? w.has(C) ? "Kept" : "Skipped" : "";
    }), c.forEach((C, P) => {
      C.classList.toggle("in", P < w.size), C.classList.toggle("last", P === w.size - 1), C.textContent = O[P];
    }), a("[data-selection-result]").textContent = `${w.size} of ${M.length} kept · ${O[w.size - 1]}`, a("[data-request-frame-order]").textContent = (k.length === 1 ? "Frame " : "Frames ") + k.join(" → ");
  }
  function m(v) {
    p = v, a("[data-method-title]").textContent = Ht[v][1], a("[data-method-example]").textContent = "Dual-Franka · " + Ht[v][2], s.forEach((M, A) => M.setAttribute("aria-pressed", String(A === v))), o.forEach((M, A) => M.hidden = A !== v), y();
  }
  s.forEach((v, M) => v.addEventListener("click", () => m(M))), e.addEventListener("input", y), m(p);
}
const he = "./assets/method-source/", q = {
  presentation: "http://schemas.openxmlformats.org/presentationml/2006/main",
  drawing: "http://schemas.openxmlformats.org/drawingml/2006/main",
  relationships: "http://schemas.openxmlformats.org/officeDocument/2006/relationships",
  packageRelationships: "http://schemas.openxmlformats.org/package/2006/relationships",
  chart: "http://schemas.openxmlformats.org/drawingml/2006/chart"
}, Z = (t) => t / 12700, Oe = "http://www.w3.org/2000/svg", ht = {};
function K(t, e = {}) {
  const a = document.createElementNS(Oe, t);
  for (const [s, o] of Object.entries(e)) a.setAttribute(s, String(o));
  return a;
}
function B(t, e, a) {
  if (!t) return null;
  for (const s of Array.from(t.children))
    if (s.namespaceURI === e && s.localName === a) return s;
  return null;
}
function X(t, e, a) {
  return (t == null ? void 0 : t.getElementsByTagNameNS(e, a).item(0)) ?? null;
}
function W(t, e, a = 0) {
  const s = t == null ? void 0 : t.getAttribute(e);
  if (s == null || s === "") return a;
  const o = Number(s);
  return Number.isFinite(o) ? o : a;
}
function Fe(t) {
  return Array.from(t.children).filter((e) => e.namespaceURI === q.presentation);
}
function He(t, e) {
  let a = null;
  if (e === "group") a = B(t, q.presentation, "grpSpPr");
  else {
    if (e === "frame") return B(t, q.presentation, "xfrm");
    a = B(t, q.presentation, "spPr");
  }
  return B(a, q.drawing, "xfrm");
}
function je(t) {
  const e = B(t, q.drawing, "off") ?? B(t, q.presentation, "off"), a = B(t, q.drawing, "ext") ?? B(t, q.presentation, "ext");
  return {
    x: Z(W(e, "x")),
    y: Z(W(e, "y")),
    width: Z(W(a, "cx")),
    height: Z(W(a, "cy"))
  };
}
function Ne(t) {
  const e = B(t, q.presentation, {
    sp: "nvSpPr",
    pic: "nvPicPr",
    cxnSp: "nvCxnSpPr",
    grpSp: "nvGrpSpPr",
    graphicFrame: "nvGraphicFramePr"
  }[t.localName] ?? "nvSpPr");
  return B(e, q.presentation, "cNvPr");
}
function Be(t) {
  const e = X(t, q.drawing, "clrScheme");
  for (const a of Array.from((e == null ? void 0 : e.children) ?? [])) {
    const s = a.firstElementChild;
    ht[a.localName] = (s == null ? void 0 : s.getAttribute("lastClr")) || (s == null ? void 0 : s.getAttribute("val")) || "000000";
  }
  Object.assign(ht, { tx1: ht.dk1, tx2: ht.dk2, bg1: ht.lt1, bg2: ht.lt2 });
}
function Nt(t) {
  const e = (t == null ? void 0 : t.getAttribute("val")) ?? "", a = ((t == null ? void 0 : t.localName) === "schemeClr" ? ht[e] : e) || "000000", s = [0, 2, 4].map((h) => parseInt(a.slice(h, h + 2), 16) / 255), o = (h, i) => W(B(t, q.drawing, h), "val", i * 1e5) / 1e5, n = (Math.min(...s) + Math.max(...s)) / 2, r = Math.max(0, Math.min(1, n * o("lumMod", 1) + o("lumOff", 0))), c = Math.min(r, 1 - r) / (Math.min(n, 1 - n) || 1);
  return { color: "#" + s.map((h) => {
    const i = Number.isFinite(h) ? r + c * (h - n) : 0;
    return Math.round(255 * Math.max(0, Math.min(1, i))).toString(16).padStart(2, "0");
  }).join(""), opacity: o("alpha", 1) };
}
function ft(t) {
  const e = B(t, q.drawing, "solidFill");
  if (!e) return null;
  const a = Array.from(e.children).find((s) => s.namespaceURI === q.drawing) ?? null;
  return Nt(a);
}
function Kt(t, e, a) {
  var c;
  const s = { fill: "none", stroke: "none" };
  if (!t) return s;
  const o = ft(t);
  o && (s.fill = o.color, o.opacity < 1 && (s["fill-opacity"] = String(o.opacity)));
  const n = B(t, q.drawing, "gradFill");
  if (n) {
    const l = `ppt-gradient-${a}`, h = B(n, q.drawing, "lin"), i = W(h, "ang") / 6e4 * Math.PI / 180, g = Math.cos(i) * 0.5, p = Math.sin(i) * 0.5, y = K("linearGradient", {
      id: l,
      x1: `${50 - g * 100}%`,
      y1: `${50 - p * 100}%`,
      x2: `${50 + g * 100}%`,
      y2: `${50 + p * 100}%`
    }), m = B(n, q.drawing, "gsLst");
    for (const v of Array.from((m == null ? void 0 : m.children) ?? []).sort((M, A) => W(M, "pos") - W(A, "pos"))) {
      const M = W(v, "pos") / 1e3, A = Array.from(v.children).find((k) => k.namespaceURI === q.drawing) ?? null, w = Nt(A);
      y.append(K("stop", { offset: `${M}%`, "stop-color": w.color, "stop-opacity": w.opacity }));
    }
    e.append(y), s.fill = `url(#${l})`;
  }
  const r = B(t, q.drawing, "ln");
  if (r) {
    const l = B(r, q.drawing, "noFill"), h = X(t.parentElement, q.drawing, "lnRef"), i = ft(r) ?? (!l && h && Nt(h.firstElementChild));
    if (i) {
      s.stroke = i.color, s["stroke-width"] = String(Z(W(r, "w", 9525))), s["stroke-linecap"] = r.getAttribute("cap") === "rnd" ? "round" : "butt", s["stroke-linejoin"] = "round", i.opacity < 1 && (s["stroke-opacity"] = String(i.opacity));
      const g = (c = B(r, q.drawing, "prstDash")) == null ? void 0 : c.getAttribute("val");
      if (g && g !== "solid") {
        const p = Number(s["stroke-width"]);
        s["stroke-dasharray"] = g === "sysDash" ? `${3 * p} ${p}` : `${4 * p} ${3 * p}`;
      }
    } else l && (s.stroke = "none");
  }
  return s;
}
function me(t, e, a, s, o) {
  const n = (T, C, P) => {
    const F = o * T, j = e + o * (C - e);
    return [F, j, 2 * (1 - o) * F + o * o * (t - s), j * (1 - o) + o * (C + o * (P - C))];
  }, [r, c, l, h] = n(0.24 * t, 0.16 * a, a / 2), [i, g, p, y] = n(0.31 * t, 1.14 * a, 1.5 * a), m = Math.atan2((a - e) * (1 - o), 0.275 * t * (1 - o) + (t - s - 0.275 * t) * o), v = Math.cos(m), M = Math.sin(m), A = Math.sqrt(o), w = s * Math.tan(Math.PI / 30), k = (l + p) / 2, O = (h + y) / 2 + w * o, S = (a + w) * A;
  return `M0 ${e} Q${r} ${c} ${l} ${h} L${k + M * S} ${O - v * S} ${k + v * s * A} ${O + M * s * A} ${k - M * S} ${O + v * S} ${p} ${y} Q${i} ${g} 0 ${e}Z`;
}
function Ve(t, e, a) {
  const s = B(B(t, q.presentation, "spPr"), q.drawing, "prstGeom"), o = (s == null ? void 0 : s.getAttribute("prst")) ?? "rect", { width: n, height: r } = e, c = Math.min(n, r), l = (i, g) => {
    var y, m;
    const p = Array.from(((y = B(s, q.drawing, "avLst")) == null ? void 0 : y.children) ?? []).find((v) => v.getAttribute("name") === i);
    return p ? Number((m = p.getAttribute("fmla")) == null ? void 0 : m.split(" ")[1]) / 1e5 : g;
  }, h = (i) => K("path", { d: i, ...a });
  if (o === "line") return K("line", { x1: 0, y1: 0, x2: n, y2: r, ...a });
  if (o === "ellipse") return K("ellipse", { cx: n / 2, cy: r / 2, rx: n / 2, ry: r / 2, ...a });
  if (o === "downArrow") {
    const i = n * (1 - l("adj1", 0.5)) / 2, g = Math.max(0, r - c * l("adj2", 0.5));
    return h(`M${i} 0 H${n - i} V${g} H${n} L${n / 2} ${r} 0 ${g} H${i}Z`);
  }
  if (o === "plus") {
    const i = c * l("adj", 0.25);
    return h(`M${i} 0H${n - i}V${i}H${n}V${r - i}H${n - i}V${r}H${i}V${r - i}H0V${i}H${i}Z`);
  }
  if (o === "swooshArrow") {
    const i = c * l("adj1", 0.25), g = c * l("adj2", 0.25), p = h(me(n, r, i, g, 1));
    return p.setAttribute("data-swoosh", [n, r, i, g].join(" ")), p;
  }
  if (o === "round2SameRect") {
    const i = c * l("adj1", 0.16667);
    return h(`M0 ${r}V${i}A${i} ${i} 0 0 1 ${i} 0H${n - i}A${i} ${i} 0 0 1 ${n} ${i}V${r}Z`);
  }
  return K("rect", { width: n, height: r, rx: o === "roundRect" ? c * l("adj", 0.16667) : 0, ...a });
}
function ze(t, e) {
  const a = W(t, "rot") / 6e4, s = (t == null ? void 0 : t.getAttribute("flipH")) === "1" ? -1 : 1, o = (t == null ? void 0 : t.getAttribute("flipV")) === "1" ? -1 : 1, n = e.width / 2, r = e.height / 2;
  return `translate(${e.x} ${e.y}) translate(${n} ${r}) rotate(${a}) scale(${s} ${o}) translate(${-n} ${-r})`;
}
function We(t, e) {
  const a = B(t, q.drawing, "chOff"), s = B(t, q.drawing, "chExt"), o = s && Z(W(s, "cx")) ? e.width / Z(W(s, "cx")) : 1, n = s && Z(W(s, "cy")) ? e.height / Z(W(s, "cy")) : 1, r = W(t, "rot") / 6e4, c = (t == null ? void 0 : t.getAttribute("flipH")) === "1" ? -1 : 1, l = (t == null ? void 0 : t.getAttribute("flipV")) === "1" ? -1 : 1, h = e.width / 2, i = e.height / 2;
  return `translate(${e.x} ${e.y}) translate(${h} ${i}) rotate(${r}) scale(${c} ${l}) translate(${-h} ${-i}) scale(${o} ${n}) translate(${-Z(W(a, "x"))} ${-Z(W(a, "y"))})`;
}
function De({ x: t, y: e, width: a, height: s }, o) {
  const n = t + a / 2, r = e + s / 2;
  return ["572", "546", "749", "570", "4", "3"].includes(o) ? "paper" : n < 390 ? "task" : r > 730 ? n < 1464 ? "request" : "agent" : n > 1464 ? "cost" : n < 761 ? r < 395 ? "early-history" : "early-selection" : r < 395 ? "late-history" : "late-selection";
}
function fe(t, e) {
  const a = B(B(t, q.drawing, "effectLst"), q.drawing, "outerShdw");
  if (!a) return "";
  const s = Z(W(a, "blurRad")) / 2, o = Z(W(a, "dist")), n = W(a, "dir"), r = n / 6e4 * Math.PI / 180, c = W(X(a, q.drawing, "alpha"), "val", 4e4) / 1e5, l = "ppt-shadow-" + [s, o, n, c].join("-").replaceAll(".", "_");
  if (!e.querySelector("#" + l)) {
    const h = K("filter", {
      id: l,
      x: "-36%",
      y: "-65%",
      width: "172%",
      height: "230%",
      "color-interpolation-filters": "sRGB"
    });
    h.append(K("feDropShadow", {
      dx: o * Math.cos(r),
      dy: o * Math.sin(r),
      stdDeviation: s,
      "flood-color": "#000",
      "flood-opacity": c
    })), e.append(h);
  }
  return "url(#" + l + ")";
}
const ge = '"Comic Sans MS", "Chalkboard SE", "Comic Neue", "Trebuchet MS", sans-serif', Ge = {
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
function St(t, e = t.value) {
  return Array.from(e).reduce((a, s) => {
    var o;
    return a + (((o = Ge[s]) == null ? void 0 : o[t.bold ? 1 : 0]) ?? 540);
  }, 0) * t.size / 1e3;
}
function Ke(t, e) {
  const a = [[]];
  let s = 0;
  for (const o of t) {
    const n = Number.isFinite(e) ? o.value.split(new RegExp("(?<=\\s|-)", "u")) : [o.value];
    for (const r of n) {
      s && s + St(o, r.trimEnd()) > e + 0.4 && r.trim() && (a.push([]), s = 0);
      const c = a.at(-1), l = c.at(-1);
      l && l.bold === o.bold && l.size === o.size && l.color === o.color && l.shadow === o.shadow ? l.value += r : c.push({ ...o, value: r }), s += St(o, r);
    }
  }
  return a.filter((o) => o.length);
}
function Ue(t, e, a, s, o, n) {
  var k, O, S, T;
  const r = B(t, q.presentation, "txBody");
  if (!r || !X(r, q.drawing, "t")) return;
  const c = B(r, q.drawing, "bodyPr"), l = B(r, q.drawing, "lstStyle"), h = B(l, q.drawing, "lvl1pPr") ?? B(l, q.drawing, "defPPr"), i = ((k = X(t, q.drawing, "prstGeom")) == null ? void 0 : k.getAttribute("prst")) === "ellipse", g = K("g", { class: "method-source-text", transform: `scale(${1 / o} ${1 / n})` }), p = a.width * o, y = a.height * n, m = Z(W(c, "lIns", 91440)), v = Z(W(c, "rIns", 91440)), M = Z(W(c, "tIns", 45720)), A = (c == null ? void 0 : c.getAttribute("wrap")) === "square" ? p - m - v : 1 / 0;
  let w = M;
  for (const C of Array.from(r.children).filter((P) => P.localName === "p")) {
    const P = B(C, q.drawing, "pPr"), F = B(P, q.drawing, "defRPr") ?? B(h, q.drawing, "defRPr"), j = (P == null ? void 0 : P.getAttribute("algn")) ?? (h == null ? void 0 : h.getAttribute("algn")) ?? "l", N = W(X(B(P, q.drawing, "lnSpc"), q.drawing, "spcPct"), "val", 1e5) / 1e5, R = [[]];
    for (const x of Array.from(C.children)) {
      if (x.localName === "br") {
        R.push([]);
        continue;
      }
      const H = (O = B(x, q.drawing, "t")) == null ? void 0 : O.textContent;
      if (!H) continue;
      const d = B(x, q.drawing, "rPr"), $ = {
        value: H,
        size: W(d, "sz", W(F, "sz", 1880)) / 100,
        bold: ((d == null ? void 0 : d.getAttribute("b")) ?? (F == null ? void 0 : F.getAttribute("b"))) === "1",
        color: ((S = ft(d)) == null ? void 0 : S.color) ?? ((T = ft(F)) == null ? void 0 : T.color) ?? (i ? "#fff" : "#000"),
        shadow: fe(d, s)
      }, b = R.at(-1).at(-1);
      b && b.size === $.size && b.bold === $.bold && b.color === $.color && b.shadow === $.shadow ? b.value += H : R.at(-1).push($);
    }
    for (const x of R.flatMap((H) => Ke(H, A))) {
      const H = Math.max(...x.map((f) => f.size)), d = H * 1.2 * N, $ = x.reduce((f, I) => f + St(I), 0);
      let b = j === "ctr" ? (p - $) / 2 : j === "r" ? p - v - $ : m;
      const L = i ? y / 2 + H * 0.345 : w + H * (0.955 + (N - 1) * 0.72);
      for (const f of x) {
        const I = St(f);
        if (f.value.trim()) {
          const V = K("text", {
            x: b,
            y: L,
            "font-family": ge,
            "font-size": f.size,
            "font-weight": f.bold ? "bold" : "normal",
            "xml:space": "preserve",
            fill: f.color,
            textLength: I,
            lengthAdjust: "spacingAndGlyphs"
          });
          f.shadow && V.setAttribute("filter", f.shadow), V.textContent = f.value, g.append(V);
        }
        b += I;
      }
      w += d;
    }
  }
  e.append(g);
}
function Ye(t, e, a, s, o) {
  var O, S, T;
  const n = X(e, q.drawing, "blip"), r = (n == null ? void 0 : n.getAttributeNS(q.relationships, "embed")) ?? ((O = e.getElementsByTagNameNS("*", "svgBlip")[0]) == null ? void 0 : O.getAttributeNS(q.relationships, "embed")), c = (S = t.relationships.get(r ?? "")) == null ? void 0 : S.split("/").at(-1);
  if (!c) throw new Error("Missing slide image " + o);
  const l = B(e, q.presentation, "spPr"), h = (T = X(l, q.drawing, "camera")) == null ? void 0 : T.getAttribute("prst"), i = K("g", { class: "method-photo" }), { width: g, height: p } = s;
  if (h === "isometricRightUp") {
    const C = Math.SQRT1_2, P = Math.sqrt(1 / 6), F = Math.sqrt(2 / 3);
    i.dataset.projection = h, i.setAttribute(
      "transform",
      `matrix(${C} ${-P} 0 ${F} ${g * (1 - C) / 2} ${(p * (1 - F) + g * P) / 2})`
    );
  }
  const y = X(e, q.drawing, "srcRect"), m = (C) => W(y, C) / 1e5, v = g / (1 - m("l") - m("r")), M = p / (1 - m("t") - m("b")), A = W(B(n, q.drawing, "alphaModFix"), "amt", 1e5) / 1e5, w = K("image", {
    href: he + "media/" + c,
    preserveAspectRatio: "none",
    x: -v * m("l"),
    y: -M * m("t"),
    width: v,
    height: M,
    opacity: A
  });
  if (y) {
    const C = K("clipPath", { id: "ppt-crop-" + o });
    C.append(K("rect", { width: g, height: p })), t.defs.append(C), w.setAttribute("clip-path", "url(#ppt-crop-" + o + ")");
  }
  const k = Kt(l, t.defs, o);
  k.fill !== "none" && i.append(K("rect", { width: g, height: p, fill: k.fill })), i.append(w), k.stroke !== "none" && i.append(K("rect", { width: g, height: p, ...k, fill: "none", class: "method-photo-edge" })), a.append(i), t.pictures.set(o, { ...s, group: a, projection: i, image: w });
}
function Ze(t, e, a, s, o) {
  const n = B(t, q.presentation, "spPr"), r = Kt(n, e.defs, o), c = X(n, q.drawing, "tailEnd");
  let l = 0;
  if ((c == null ? void 0 : c.getAttribute("type")) === "triangle") {
    l = 3 * Number(r["stroke-width"]);
    const i = K("marker", {
      id: "ppt-tip-" + o,
      markerWidth: 3,
      markerHeight: 3,
      refX: 0,
      refY: 1.5,
      orient: "auto"
    });
    i.append(K("path", { d: "M0 0L3 1.5L0 3Z", fill: r.stroke })), e.defs.append(i), r["marker-end"] = "url(#ppt-tip-" + o + ")";
  }
  const h = 1 - l / Math.max(1, Math.hypot(s.width, s.height));
  a.append(K("line", { x1: 0, y1: 0, x2: s.width * h, y2: s.height * h, ...r }));
}
function _e(t, e, a, s) {
  var F, j, N, R;
  const o = (F = X(t, q.chart, "chart")) == null ? void 0 : F.getAttributeNS(q.relationships, "id"), n = (j = e.relationships.get(o ?? "")) == null ? void 0 : j.split("/").at(-1), r = e.charts.get(n ?? "");
  if (!r) throw new Error("Missing chart data");
  const c = X(r, q.chart, "ser"), l = Array.from(B(c, q.chart, "val").getElementsByTagNameNS(q.chart, "v"), (x) => Number(x.textContent)), h = Array.from(c.getElementsByTagNameNS(q.chart, "dPt"), (x) => {
    var H;
    return ((H = ft(B(x, q.chart, "spPr"))) == null ? void 0 : H.color) ?? "#a9cdeb";
  }), i = Math.max(...l) < 30 ? 5 : 20, g = Math.ceil(Math.max(...l) / i) * i, p = W(X(r, q.chart, "gapWidth"), "val") / 100, y = X(r, q.chart, "manualLayout"), m = (x) => W(B(y, q.chart, x), "val"), v = 33.3, M = s.height * m("y"), A = s.height * m("h"), w = Math.min(s.width * m("w"), s.width - v - 1.8), k = w / l.length, O = k / (1 + p), S = X(r, q.chart, "valAx"), T = X(B(S, q.chart, "majorGridlines"), q.drawing, "ln"), C = X(S, q.drawing, "defRPr"), P = W(C, "sz", 1400) / 100;
  for (let x = 0; x <= g; x += i) {
    const H = M + A * (1 - x / g);
    a.append(K("line", {
      x1: v,
      x2: v + w,
      y1: H,
      y2: H,
      stroke: ((N = ft(T)) == null ? void 0 : N.color) ?? "#d9d9d9",
      "stroke-width": Z(W(T, "w", 9525))
    }));
    const d = K("text", {
      x: v - 14,
      y: H + P * 0.32,
      "text-anchor": "end",
      fill: ((R = ft(C)) == null ? void 0 : R.color) ?? "#595959",
      "font-size": P,
      "font-family": ge
    });
    d.textContent = String(x), a.append(d);
  }
  l.forEach((x, H) => {
    const d = A * x / g;
    a.append(K("rect", {
      class: "method-bar",
      "data-value": x,
      fill: h[H],
      x: v + (H + 0.5) * k - O / 2,
      y: M + A - d,
      width: O,
      height: d
    }));
  });
}
function be(t, e, a, s, o = 1, n = 1) {
  for (const r of Fe(t)) {
    const c = r.localName;
    if (!["sp", "pic", "cxnSp", "grpSp", "graphicFrame"].includes(c)) continue;
    const l = Ne(r), h = l.getAttribute("id"), i = c === "grpSp", g = He(r, i ? "group" : c === "graphicFrame" ? "frame" : "shape"), p = je(g), y = s ?? De(p, h), m = K("g", {
      "data-source-id": h,
      "data-source-type": c,
      "data-source-name": l.getAttribute("name") || c,
      "data-region": y,
      transform: i ? We(g, p) : ze(g, p)
    }), v = B(r, q.presentation, "spPr"), M = fe(v, a.defs);
    if (M && m.setAttribute("filter", M), i) {
      const A = B(g, q.drawing, "chExt");
      be(r, m, a, y, o * p.width / Z(W(A, "cx")), n * p.height / Z(W(A, "cy")));
    } else if (c === "pic") Ye(a, r, m, p, h);
    else if (c === "graphicFrame") _e(r, a, m, p);
    else if (c === "cxnSp") Ze(r, a, m, p, h);
    else {
      const A = Kt(v, a.defs, h);
      (A.fill !== "none" || A.stroke !== "none") && m.append(Ve(r, p, A)), Ue(r, m, p, a.defs, o, n);
    }
    e.append(m);
  }
}
function Xe(t) {
  const e = /* @__PURE__ */ new Map();
  for (const a of Array.from(t.getElementsByTagNameNS(q.packageRelationships, "Relationship"))) {
    const s = a.getAttribute("Id"), o = a.getAttribute("Target");
    s && o && e.set(s, o);
  }
  return e;
}
function Qe(t) {
  const e = new DOMParser().parseFromString(t, "application/xml");
  if (e.getElementsByTagName("parsererror").length) throw new Error("The PowerPoint source XML could not be read.");
  return e;
}
async function Je(t) {
  const e = await fetch(t);
  if (!e.ok) throw new Error(`Could not load ${t} (${e.status}).`);
  return e.text();
}
async function to(t) {
  const [e, a, s, o, n, r] = await Promise.all([
    "slides/slide1.xml",
    "slides/_rels/slide1.xml.rels",
    "presentation.xml",
    "theme/theme1.xml",
    "charts/chart1.xml",
    "charts/chart2.xml"
  ].map((M) => Je(he + M).then(Qe)));
  Be(o);
  const c = X(s, q.presentation, "sldSz"), l = Z(W(c, "cx")), h = Z(W(c, "cy")), i = {
    relationships: Xe(a),
    pictures: /* @__PURE__ */ new Map(),
    defs: K("defs"),
    charts: /* @__PURE__ */ new Map([["chart1.xml", n], ["chart2.xml", r]])
  }, g = X(e, q.presentation, "spTree");
  if (!g || !l || !h) throw new Error("Invalid PowerPoint slide");
  t.setAttribute("viewBox", `0 0 ${l} ${h}`), t.setAttribute("width", String(l)), t.setAttribute("height", String(h));
  const p = K("g", { class: "method-slide" });
  be(g, p, i);
  const y = K("clipPath", { id: "method-window" }), m = K("rect", { width: l, height: h });
  y.append(m), i.defs.append(y);
  const v = K("g", { "clip-path": "url(#method-window)" });
  return v.append(p), t.replaceChildren(i.defs, v), { width: l, height: h, layer: p, crop: m, pictures: i.pictures };
}
const at = 0.55, J = 8.85, tt = 10.25, rt = 18.55, Ct = rt + 1.76, it = 23, ye = [["Overview", 0], ["Early", at + 0.35], ["Late", tt + 0.35], ["Cost", rt + 0.38]], ve = "M3 1.5 14 8 3 14.5Z", eo = "M3 2h3.5v12H3zM9.5 2H13v12H9.5z", $e = "M9 4H4V9M15 4H20V9M4 15V20H9M20 15V20H15", oo = "M5 5L19 19M5 19L19 5", ao = `
  <div class="method-figure" id="method-figure">
    <figure class="method-reader" aria-label="SKIM framework">
      <p class="method-loading" role="status">Loading figure…</p>
      <svg class="method-scene" role="img" aria-label="Early and late in the task, SKIM selects images, text, actions and memories. A stable prefix, selected history and the current observation go to the agent for its next action. The charts compare input tokens and latency." focusable="false"></svg>
      <figcaption class="method-toolbar">
        <button type="button" data-figure-play disabled>
          <svg aria-hidden="true" viewBox="0 0 16 16"><path d="${ve}"/></svg><span>Play</span>
        </button>
        <div class="chapters" role="group" aria-label="Task stage">
          ${ye.map(([t], e) => `<button type="button" aria-pressed="${e === 0}" disabled>${t}</button>`).join("")}
        </div>
        <label class="scrub">
          <input type="range" min="0" max="${it}" step="0.01" value="0" aria-label="Playback position in seconds" disabled>
          <span>0:00 / 0:${it}</span>
        </label>
        <div class="figure-stage" role="status" aria-atomic="true"><b>SKIM</b><span> · Overview</span></div>
        <button type="button" data-figure-expand aria-label="Expand figure" disabled>
          <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="${$e}"/></svg>
        </button>
      </figcaption>
      <svg class="method-focus" aria-hidden="true">
        <defs><clipPath id="sc-window"><rect/></clipPath></defs>
        <use href="#sc-figure" clip-path="url(#sc-window)"/>
      </svg>
    </figure>
    <dialog class="method-dialog" aria-label="Expanded SKIM figure"></dialog>
  </div>`;
function so(t, e, a) {
  const s = t.layer.parentElement;
  s.id = "sc-figure";
  const o = e.querySelector("rect"), n = (d) => Math.min(1, Math.max(0, d)), r = (d, $, b) => {
    const L = n((d - $) / (b - $));
    return L * L * (3 - 2 * L);
  }, c = (d, $, b, L, f) => r(d, $, b) * (1 - r(d, L, f)), l = (d, $, b) => d + ($ - d) * b, h = [], i = (d, $, b) => {
    const L = K($, b);
    return d.append(L), L;
  }, g = i(s, "g", { "aria-hidden": "true", "pointer-events": "none" }), p = i(s, "g", { "aria-hidden": "true", "pointer-events": "none" }), y = (d, $) => {
    const b = n($).toFixed(3);
    d.getAttribute("opacity") !== b && d.setAttribute("opacity", b);
  }, m = "#117560", v = "#c02943", M = "#226b9d", A = "#983b88", w = (d) => 0.81 * c(d, at, at + 0.38, it - 0.65, it - 0.05), k = (d) => t.layer.querySelector('[data-source-id="' + d + '"]'), O = ([d, $, b, L], f = 0) => ({ x: d - f, y: $ - f, width: b + f * 2, height: L + f * 2 });
  function S(d, $) {
    const b = i(g, "rect", { ...O(d), fill: "white" });
    h.push((L) => y(b, w(L) * (1 - $(L))));
  }
  function T(d, $, b = m, L = 3, f = 5, I = 12) {
    const V = i(p, "rect", { ...O(d, L), rx: I, fill: "none", stroke: b, "stroke-width": f });
    h.push((z) => y(V, $(z)));
  }
  function C(d, $, b, L) {
    const f = i(p, "g", { fill: L }), I = i(f, "path", { d, fill: "none", stroke: L, "stroke-width": 5.5, "stroke-linecap": "round", pathLength: 1, "stroke-dasharray": "1 1" }), V = i(f, "circle", { r: 8.5, stroke: "white", "stroke-width": 2.5 }), z = I.getTotalLength();
    h.push((U) => {
      const Y = c(U, $ - 0.04, $ + 0.1, b, b + 0.32);
      if (y(f, a.matches ? 0 : Y), !Y || a.matches) return;
      const _ = r(U, $, b);
      I.setAttribute("stroke-dashoffset", String(1 - _));
      const G = I.getPointAtLength(z * _);
      V.setAttribute("cx", String(G.x)), V.setAttribute("cy", String(G.y));
    });
  }
  function P(d, $, b, L) {
    const f = t.pictures.get(String(d)), I = t.pictures.get(String($)), V = i(p, "g", {}), z = f.projection.cloneNode(!0);
    z.querySelector("image").setAttribute("opacity", String(1));
    const U = z.querySelector(".method-photo-edge") || i(z, "rect", { fill: "none", width: f.width, height: f.height });
    U.setAttribute("stroke", m), U.setAttribute("stroke-width", String(4)), V.append(z), h.push((Y) => {
      y(I.group, 1 - 0.92 * c(Y, at, at + 0.4, L - 0.24, L));
      const _ = c(Y, b - 0.22, b + 0.04, L - 0.1, L + 0.08);
      if (y(V, a.matches ? 0 : _), !_ || a.matches) return;
      const G = r(Y, b, L), u = l(f.width, I.width, G), E = l(f.height, I.height, G), D = 1 - 0.36 * Math.sin(Math.PI * G), Q = l(f.x, I.x, G) + u * (1 - D) / 2, ot = l(f.y, I.y, G) + E * (1 - D) / 2;
      V.setAttribute("transform", "translate(" + Q + " " + ot + ") scale(" + u * D / f.width + " " + E * D / f.height + ")");
    });
  }
  function F({ from: d, to: $, at: b, dest: L }, f) {
    const [I, V, z, U] = b, [Y, _, G, u] = L, E = d.map(k), D = $.map(k), Q = i(p, "g", {}), ot = i(Q, "rect", { rx: 5, fill: "#e2f6eb", stroke: m, "stroke-width": 3 }), et = i(Q, "g", {});
    E.forEach((ct) => et.append(ct.cloneNode(!0)));
    const lt = et.getBBox(), dt = Math.min(1, (z - 9) / lt.width, (U - 5) / lt.height), ut = (z - lt.width * dt) / 2 - lt.x * dt, Et = (U - lt.height * dt) / 2 - lt.y * dt;
    et.setAttribute("transform", "translate(" + ut + " " + Et + ") scale(" + dt + ")");
    const nt = f + 0.95;
    h.push((ct) => {
      const _t = c(ct, f - 0.42, f - 0.17, nt + 0.07, nt + 0.39), qe = r(ct, nt - 0.2, nt + 0.03), Re = c(ct, f - 0.42, f - 0.17, f + 0.2, f + 0.53);
      if (E.forEach((Rt) => y(Rt, 1 - Re)), D.forEach((Rt) => y(Rt, 1 - c(ct, at, at + 0.38, nt - 0.2, nt + 0.03))), y(Q, _t), !_t) return;
      const xt = a.matches ? +(ct > nt - 0.16) : r(ct, f, nt), qt = 1 - 0.19 * Math.sin(xt * Math.PI), Xt = a.matches ? xt : r(ct, nt - 0.31, nt), Qt = l(z, G, Xt), Jt = l(U, u, Xt), Ce = l(I + z / 2, Y + G / 2, xt), Pe = l(V + U / 2, _ + u / 2, xt);
      Q.setAttribute("transform", "translate(" + (Ce - qt * Qt / 2) + " " + (Pe - qt * Jt / 2) + ") scale(" + qt + ")"), ot.setAttribute("width", String(Qt)), ot.setAttribute("height", String(Jt)), ot.setAttribute("fill-opacity", String(1 - 0.9 * qe)), y(et, 1 - r(ct, nt - 0.32, nt - 0.1));
    });
  }
  const j = [
    {
      start: at,
      taskY: 137,
      x: 399,
      w: 348,
      center: 573,
      images: [[8, 467], [10, 468]],
      records: [
        { from: [140], to: [310], at: [411, 329, 104, 41], dest: [409, 660, 104, 48], delay: 1.67 },
        { from: [151], to: [314], at: [534, 329, 104, 41], dest: [533, 660, 104, 48], delay: 1.91 },
        { from: [56, 470], to: [526, 534], at: [655, 234, 83, 43], dest: [655, 564, 83, 145], delay: 2.22 }
      ],
      skipped: [6, 14, 448, 469, 471, 480],
      route: "M573 721 V727 Q573 736 583 736 H890 Q902 736 902 747 V761"
    },
    {
      start: tt,
      taskY: 645,
      x: 774,
      w: 678,
      center: 1113,
      images: [[80, 512], [81, 16], [85, 19], [93, 20]],
      records: [
        { from: [45], to: [488], at: [1080, 290, 127, 20], dest: [1081, 561, 125, 56], delay: 1.94 },
        { from: [46], to: [493], at: [1080, 332, 127, 20], dest: [1081, 623, 125, 78], delay: 1.94 },
        { from: [138], to: [495], at: [1218, 288, 127, 20], dest: [1219, 561, 125, 56], delay: 2.13 },
        { from: [139], to: [496], at: [1218, 330, 127, 20], dest: [1219, 623, 125, 78], delay: 2.13 },
        { from: [505, 508], to: [555, 558], at: [1357, 335, 83, 44], dest: [1358, 562, 83, 147], delay: 2.33 }
      ],
      skipped: [40, 48, 37, 38, 39, 125, 57, 137, 58, 59, 60, 254, 503, 504, 506, 507],
      route: "M1113 722 V727 Q1113 736 1103 736 H914 Q902 736 902 747 V761"
    }
  ], N = (d) => ($) => Math.max(d($ - at), d($ - tt)), R = (d, $) => c(d, $, $ + 0.36, 8.08, 8.48);
  S([85, 90, 291, 43], (d) => 1 - r(d, rt - 0.3, rt + 0.2)), S([747, 94, 27, 44], (d) => c(d, J, J + 0.35, tt, tt + 0.35)), S([747, 138, 26, 584], (d) => 0.12), S([88, 336, 286, 51], (d) => c(d, J - 0.15, J + 0.16, J + 0.56, J + 0.95)), S([88, 387, 286, 203], (d) => c(d, J + 0.05, J + 0.47, tt - 0.1, tt + 0.28)), T([91, 391, 279, 195], (d) => c(d, J + 0.05, J + 0.47, tt - 0.1, tt + 0.28)), S([88, 590, 286, 51], (d) => c(d, J + 0.61, J + 0.98, tt, tt + 0.32)), C("M230 340 V382", J - 0.13, J + 0.39, v), C("M230 595 V637", J + 0.87, tt + 0.11, v);
  for (const { start: d, taskY: $, x: b, w: L, center: f, images: I, records: V, skipped: z, route: U } of j) {
    const Y = (u) => (E) => u(E - d), _ = Y((u) => R(u, 0));
    S([88, $ - 4, 286, 203], _), T([91, $, 279, 195], _), S([b - 1, 91, L + 1, 45], _), S([b - 1, 136, L + 1, 259], Y((u) => R(u, 0) * (1 - 0.7 * r(u, 2.2, 3.72)))), T([b, 100, L, 294], Y((u) => c(u, 0, 0.36, 1.34, 1.94))), S([b - 1, 395, L + 1, 60], Y((u) => c(u, 1, 1.35, 3.46, 4.1))), T([f - 97, 408, 194, 34], Y((u) => c(u, 1.1, 1.43, 2.98, 3.54)), v, 2, 4, 10), S([b - 1, 455, L + 1, 269], Y((u) => R(u, 1.99) * (1 - 0.36 * r(u, 5.32, 6.16)))), T([b, 457, L, 264], Y((u) => c(u, 3.19, 3.57, 4.19, 4.68))), I.forEach(([u, E], D) => {
      const Q = d + 1.68 + D * 0.185;
      P(u, E, Q, Q + 1.05);
    });
    const G = z.map(k);
    h.push((u) => {
      const E = 1 - 0.84 * c(u - d, 1.24, 1.69, 3.27, 3.9);
      G.forEach((D) => y(D, E));
    }), V.forEach((u) => F(u, d + u.delay)), C(U, d + 4.08, d + 4.95, M), C("M1466 765 H1535", d + 5.92, d + 6.42, A), C("M1626 786 V805", d + 6.6, d + 7.06, A);
  }
  S([390, 724, 1075, 34], N((d) => R(d, 4.03))), S([390, 758, 326, 95], N((d) => R(d, 3.78))), S([716, 758, 49, 95], N((d) => R(d, 4.28))), S([765, 758, 308, 95], N((d) => R(d, 4.57))), S([1073, 758, 50, 95], N((d) => R(d, 4.99))), S([1123, 758, 342, 95], N((d) => R(d, 5.17)));
  for (const [d, $, b] of [[400, 305, 3.78], [774, 289, 4.57], [1134, 317, 5.17]])
    T([d, 764, $, 62], N((L) => c(L, b, b + 0.31, b + 0.64, b + 1)), M, 2, 5, 10);
  T([391, 742, 1071, 107], N((d) => c(d, 5.56, 5.91, 6.22, 6.62)), M, 1, 4), S([1465, 736, 70, 57], N((d) => R(d, 5.84))), S([1535, 736, 189, 52], N((d) => R(d, 6.15))), S([1535, 788, 189, 15], N((d) => R(d, 6.53))), S([1535, 803, 189, 55], N((d) => R(d, 6.85))), T([1538, 744, 175, 41], N((d) => c(d, 6.12, 6.44, 6.72, 7)), A), T([1538, 806, 174, 40], N((d) => c(d, 6.86, 7.17, 8.08, 8.42)), m), S([1476, 90, 303, 81], (d) => r(d, rt, rt + 0.34)), S([1476, 443, 303, 9], (d) => r(d, rt, rt + 0.34));
  for (const [d, $, b, L] of [[175, rt, 63, 453], [456, Ct, 459, 466]]) {
    S([1476, d - 4, 303, 272], (G) => r(G, $, $ + 0.42)), T([1484, d, 283, 262], (G) => c(G, $, $ + 0.41, $ + 1.53, $ + 1.9), m, 3, 4);
    const f = k(b).querySelector("[data-swoosh]"), I = k(L), [V, z, U, Y] = f.getAttribute("data-swoosh").split(" ").map(Number);
    let _ = 1;
    h.push((G) => {
      const u = 1 - r(G, at, at + 0.38), E = G < $ ? 1 : r(G, $ + 0.3, $ + 1.23), D = Math.max(u, r(G, $ + 0.32, $ + 0.52));
      y(f, D), y(I, Math.max(u, r(G, $ + 1.23, $ + 1.43)));
      const Q = a.matches ? 1 : E;
      _ !== Q && (f.setAttribute("d", me(V, z, U, Y, Q)), _ = Q);
    });
  }
  function x(d) {
    if (d < at || d >= it - 0.35) return ["SKIM", "Overview", 0];
    if (d >= rt) return ["Task cost", d < Ct ? "Input Tokens" : "Wall-Clock Latency", 3];
    if (d >= J && d < tt) return ["Mid", "Task progress", -1];
    const $ = d >= tt, b = d - ($ ? tt : at), L = b < 1.1 ? "Full History" : b < 3.22 ? "SKIM Select" : b < 3.78 ? "SKIM Context" : b < 4.57 ? "Stable Prefix" : b < 5.17 ? "Selected History" : b < 6.12 ? "Current Observation" : b < 6.86 ? "Agent" : "Next Action";
    return [$ ? "Late" : "Early", L, $ ? 2 : 1];
  }
  function H(d, $) {
    const b = d >= at && d < it - 0.35;
    if (e.hasAttribute("data-active") !== b && e.toggleAttribute("data-active", b), !b || !$) return;
    let L;
    if (d >= rt) L = [1473, d < Ct ? 162 : 444, 308, 286];
    else if (d >= J && d < tt) L = [75, 378, 312, 223];
    else {
      const { x: I, w: V, start: z } = j[d >= tt ? 1 : 0], U = d - z;
      if (U < 3.86) {
        const Y = a.matches ? +(U >= 2.5) : r(U, 1.55, 3.25);
        L = [I - 10, 90 + Y * 324, V + 20, 322];
      } else U < 6.09 ? L = [379 + 378 * (a.matches ? +(U >= 5.16) : r(U, 4.15, 5.69)), 717, 712, 142] : L = [1464, 729, 266, 134];
    }
    const f = L.join(" ");
    if (e.getAttribute("viewBox") !== f) {
      e.setAttribute("viewBox", f);
      for (const [I, V] of Object.entries(O(L))) o.setAttribute(I, String(V));
    }
  }
  return {
    magnify: H,
    draw(d, $) {
      return h.forEach((b) => b(d)), H(d, $), x(d);
    }
  };
}
const oe = (t) => "0:" + String(Math.floor(t)).padStart(2, "0");
function no(t) {
  const e = t.querySelector("#method-figure"), a = e.querySelector("figure"), s = a.querySelector(".method-scene"), o = a.querySelector(".method-loading"), n = matchMedia("(prefers-reduced-motion: reduce)");
  to(s).then((r) => {
    const c = so(r, a.querySelector(".method-focus"), n), l = a.querySelector("[data-figure-play]"), h = a.querySelectorAll(".chapters button"), i = a.querySelector(".scrub input"), g = a.querySelector(".scrub span"), p = a.querySelector(".figure-stage b"), y = a.querySelector(".figure-stage span"), m = a.querySelector("[data-figure-expand]"), v = e.querySelector("dialog");
    let M = 0, A = 0, w = 0, k = !1, O = !1, S = a.clientWidth <= 710, T = !0, C = 0;
    function P() {
      const [x, H, d] = c.draw(M, S);
      i.value = M.toFixed(2);
      const $ = oe(M) + " / " + oe(it);
      g.textContent !== $ && (g.textContent = $), p.textContent !== x && (p.textContent = x), y.textContent !== " · " + H && (y.textContent = " · " + H), C !== d && (h.forEach((b, L) => b.setAttribute("aria-pressed", String(L === d))), C = d);
    }
    function F(x) {
      !k || !a.isConnected || (A && (M = Math.min(it, M + (x - A) / 1e3)), A = x, P(), M >= it ? (T = !1, j(!1)) : w = requestAnimationFrame(F));
    }
    function j(x) {
      cancelAnimationFrame(w), A = 0, k = x, l.querySelector("span").textContent = x ? "Pause" : M >= it ? "Replay" : "Play", l.querySelector("path").setAttribute("d", x ? eo : ve), x && !document.hidden && (w = requestAnimationFrame(F));
    }
    function N(x, H) {
      T = H, M = x, P(), j(H);
    }
    function R() {
      const x = O && !document.hidden && !n.matches && t.dataset.motion !== "paused";
      j(T && x);
    }
    l.addEventListener("click", () => N(M >= it ? 0 : M, !k)), h.forEach((x, H) => x.addEventListener("click", () => N(ye[H][1], H !== 0))), i.addEventListener("input", () => N(i.valueAsNumber, !1)), m.addEventListener("click", () => {
      if (v.open) {
        v.close();
        return;
      }
      e.style.minHeight = e.offsetHeight + "px", v.append(a), v.showModal(), m.setAttribute("aria-label", "Close expanded figure"), m.querySelector("path").setAttribute("d", oo), m.focus({ preventScroll: !0 });
    }), v.addEventListener("close", () => {
      e.prepend(a), e.style.removeProperty("min-height"), m.setAttribute("aria-label", "Expand figure"), m.querySelector("path").setAttribute("d", $e), m.focus({ preventScroll: !0 });
    }), new ResizeObserver(([x]) => {
      S = x.contentRect.width <= 710, c.magnify(M, S);
    }).observe(a), "IntersectionObserver" in window && new IntersectionObserver(([d]) => {
      if (d.intersectionRatio >= 0.6) O = !0;
      else if (d.intersectionRatio < 0.1) O = !1;
      else return;
      R();
    }, { threshold: [0, 0.1, 0.6], rootMargin: "-70px 0px 0px" }).observe(a), document.addEventListener("visibilitychange", R), new MutationObserver(R).observe(t, { attributes: !0, attributeFilter: ["data-motion"] }), o.hidden = !0, a.querySelectorAll("button,input").forEach((x) => x.removeAttribute("disabled")), P();
  }).catch((r) => {
    o.textContent = "The figure could not load. Reload the page to try again.", console.error(r);
  });
}
function Mt(t, e, a, s) {
  return `<header class="section-head">
    <p class="eyebrow">${e}</p>
    <h2 id="${t}-title">${a}</h2>
  </header>`;
}
function ro() {
  const t = document.querySelector(".section-nav"), e = [...t.querySelectorAll("a")].map((n) => ({
    link: n,
    target: document.getElementById(n.hash.slice(1))
  })), a = document.querySelector("#paper-abstract");
  let s;
  function o() {
    const n = e[0].target.getBoundingClientRect().top > 1;
    if (t.hidden !== n && (t.hidden = n), n) return;
    const r = Math.min(116, innerHeight * 0.25);
    let c = e[0];
    for (const l of e) {
      if (l.target.getBoundingClientRect().top > r) break;
      c = l;
    }
    scrollY + innerHeight >= document.documentElement.scrollHeight - 2 && (location.hash === "#results" && document.getElementById("results").getBoundingClientRect().top >= -1 || (c = e[e.length - 1])), s !== c.link && (s == null || s.removeAttribute("aria-current"), s = c.link, s.setAttribute("aria-current", "location"));
  }
  t.querySelector('a[href="#paper-abstract"]').addEventListener("click", () => {
    a.open = !0;
  }), window.addEventListener("scroll", o, { passive: !0 }), window.addEventListener("resize", o), window.addEventListener("hashchange", o), new ResizeObserver(o).observe(document.body), o();
}
const bt = (t) => {
  const e = Math.floor(t * 10 + 1e-3);
  return `${Math.floor(e / 600)}:${(e % 600 / 10).toFixed(1).padStart(4, "0")}`;
}, pt = matchMedia("(prefers-reduced-motion: reduce)");
function io(t, e, a, s) {
  if (typeof IntersectionObserver > "u") return;
  let o = !1, n = !1;
  const r = new IntersectionObserver((l) => {
    o = l.some((h) => h.isIntersecting && h.intersectionRatio >= 0.35), c();
  }, { threshold: 0.35, rootMargin: "-70px 0px 0px" });
  function c() {
    n || !o || document.hidden || t.closest("[hidden]") || a.disabled || a.getAttribute("aria-pressed") === "true" || e.some((l) => l.readyState < 1 || l.error) || pt.matches || (n = !0, r.disconnect(), s());
  }
  e.forEach((l) => {
    l.addEventListener("loadedmetadata", c), l.addEventListener("play", () => {
      n = !0, r.disconnect();
    }, { once: !0 });
  }), document.addEventListener("visibilitychange", c), pt.addEventListener("change", c), r.observe(e[0]);
}
const we = `
  <div class="replay-video-retry" data-video-retry hidden>
    <p class="replay-note" role="status">A recording could not load.</p>
    <button class="button" type="button">Reload video</button>
  </div>`;
function xe(t, e, a) {
  const s = t.querySelector("[data-video-retry]");
  function o() {
    s.hidden = !e.some((n) => n.error);
  }
  e.forEach((n) => {
    n.addEventListener("error", () => {
      a(), o();
    }), n.addEventListener("loadedmetadata", o);
  }), s.querySelector("button").addEventListener("click", () => {
    a();
    const n = String(Date.now());
    for (const r of e.filter((c) => c.error)) {
      const c = new URL(r.src);
      c.searchParams.set("reload", n), r.preload = "metadata", r.src = c.href;
    }
    o();
  }), o();
}
const Bt = 208, Vt = 122, co = 65, lo = 48, mt = 8, uo = Array.from(
  { length: Math.ceil(Vt / mt) },
  (t, e) => Array.from({ length: Bt / mt }, (a, s) => {
    const o = s * mt, n = e * mt, r = (e * 37 + s * 17) % 43 / 42;
    return {
      x: o,
      y: n,
      height: Math.min(mt, Vt - n),
      delay: (1 - o / Bt) * 0.26 + r * 0.18,
      driftX: 12 + r * 51,
      driftY: -14 - (e * 19 + s * 29) % 34,
      spark: (e * 3 + s * 7) % 13 === 0
    };
  })
).flat();
function ae(t, e, a) {
  const s = t.getContext("2d");
  s.clearRect(0, 0, t.width, t.height), s.fillStyle = "#7fe9d6";
  const o = (e instanceof HTMLImageElement ? e.naturalWidth : e.width) / Bt, n = (e instanceof HTMLImageElement ? e.naturalHeight : e.height) / Vt;
  for (const r of uo) {
    const c = Math.max(0, (a - r.delay) / (1 - r.delay)), l = c * (0.55 + c * 0.45), h = Math.round(co + r.x + r.driftX * l), i = Math.round(lo + r.y + r.driftY * l), g = 1 - 0.7 * c;
    s.globalAlpha = 1 - c, s.drawImage(e, r.x * o, r.y * n, mt * o, r.height * n, h, i, Math.ceil(mt * g), Math.ceil(r.height * g)), r.spark && c > 0.06 && (s.globalAlpha = (1 - c) * 0.55, s.fillRect(h, i, Math.ceil(4 * g), Math.ceil(4 * g)));
  }
  s.globalAlpha = 1;
}
const se = { pending: "Not yet observed", kept: "Included in model input", dropped: "Not included in model input", current: "Latest step, included in model input" };
function po(t, e, a, s) {
  return `<section class="memory-flow-method" aria-labelledby="replay-memory-${a}">
    <header><h4 id="replay-memory-${a}">${e}</h4><span class="memory-flow-budget"></span><span class="memory-flow-count"></span></header>
    <div class="memory-flow-board" data-phase="timeline">
      <ol class="memory-flow-grid" aria-label="Sampled visual observations in step order">${t.steps.map((o) => `<li class="memory-flow-record" data-state="pending">
        <div class="memory-flow-slot"><img src="${s(o)}" width="208" height="122" alt=""><canvas width="338" height="218" aria-hidden="true" hidden></canvas></div>
        <span class="replay-memory-label">Step ${o}</span></li>`).join("")}</ol>
      <div class="memory-flow-stack" aria-hidden="true" hidden><div class="memory-flow-deck"></div></div>
    </div></section>`;
}
function ho(t, e) {
  const a = t.querySelector(".memory-flow-board"), s = t.querySelector(".memory-flow-stack"), o = t.querySelector(".memory-flow-deck"), n = t.querySelector(".memory-flow-count"), r = t.querySelector(".memory-flow-budget"), c = [...t.querySelectorAll(".memory-flow-record")].map((p) => ({ element: p, image: p.querySelector("img"), canvas: p.querySelector("canvas"), state: "pending" }));
  let l = -1, h = !1, i = 0;
  function g() {
    cancelAnimationFrame(i), c.forEach(({ element: p, canvas: y }) => {
      y.hidden = !0, p.classList.remove("is-dissolving");
    });
  }
  return (p, y, m, v, M, A) => {
    if (l === p && h === v && !A) return;
    g();
    const w = a.getBoundingClientRect();
    M && (M = w.bottom > 0 && w.top < innerHeight);
    const k = e.requests[p - 1], O = [], S = [];
    if (c.forEach((T, C) => {
      const P = e.steps[C], F = (k == null ? void 0 : k.states[C]) ?? "pending", j = F === "kept" && P === y && !v ? "current" : F;
      j === "dropped" && (T.state === "kept" || T.state === "current") && T.image.naturalWidth && O.push(T), (j === "kept" || j === "current") && S.push(T), T.state = j, T.element.dataset.state = j, T.element.setAttribute("aria-label", `Step ${P} · ${se[j]}`), T.element.title = se[j];
    }), r.textContent = m === void 0 ? "—" : `${m.toLocaleString("en-US")} input tokens`, n.textContent = k ? `${k.images} / ${k.candidates} images sent · ${S.length} / ${c.length} sample cards included` : "Waiting for first request", s.hidden = !v || !S.length, v && S.length && !h) {
      const T = o.getBoundingClientRect();
      o.replaceChildren(...S.map(({ image: C }, P) => {
        const F = document.createElement("img");
        F.className = "memory-flow-layer", F.src = C.src, F.alt = "";
        const j = P - (S.length - 1) / 2;
        if (F.style.setProperty("--pile-layer", String(S.length - P)), F.style.setProperty("--pile-rest", `translate(${j * 7}px, ${j * 3}px) rotate(${j * 2}deg)`), M && T.width) {
          const N = C.getBoundingClientRect();
          F.style.setProperty("--pile-start", `translate(${N.left - T.left}px, ${N.top - T.top}px) scale(${N.width / T.width})`), F.style.setProperty("--pile-delay", `${P * 35}ms`), F.classList.add("memory-flow-layer-in");
        }
        return F;
      }));
    } else v || o.replaceChildren();
    if (a.dataset.phase = s.hidden ? "timeline" : "stack", M && !v && p > l && O.length) {
      const T = performance.now();
      for (const { element: P, canvas: F, image: j } of O)
        P.classList.add("is-dissolving"), ae(F, j, 0), F.hidden = !1;
      const C = (P) => {
        const F = (P - T) / 520;
        if (F >= 1) {
          g();
          return;
        }
        for (const { canvas: j, image: N } of O) ae(j, N, F);
        i = requestAnimationFrame(C);
      };
      i = requestAnimationFrame(C);
    }
    l = p, h = v;
  };
}
const zt = {
  input: "Input tokens",
  cached: "Cached tokens",
  latency: "Request Latency"
}, vt = [
  { name: "Full History", color: "var(--full)" },
  { name: "SKIM", color: "var(--skim)" }
], ke = { time: 0, requests: 0, input: 0, cached: 0, latency: 0 };
function Wt(t, e = !1) {
  const a = e ? Math.floor(t * 10 + 1e-3) / 10 : Math.floor(t);
  return `${Math.floor(a / 60)}:${(a % 60).toFixed(e ? 1 : 0).padStart(e ? 4 : 2, "0")}`;
}
function mo(t, e) {
  let a = ke;
  return t.map((s, o) => a = {
    time: e[o],
    requests: o + 1,
    input: a.input + (s.input ?? 0),
    cached: a.cached + (s.cached ?? 0),
    latency: a.latency + (s.latency ?? 0)
  });
}
function fo(t, e) {
  for (let a = t.length - 1; a >= 0; a--)
    if (t[a].time <= e + 1e-3) return t[a];
  return ke;
}
const go = new Intl.NumberFormat("en", { notation: "compact", maximumFractionDigits: 1 }), bo = new Intl.NumberFormat("en", { notation: "compact", maximumFractionDigits: 2 });
function yo(t) {
  const e = t.slice(1).map((o, n) => (o.y - t[n].y) / (o.x - t[n].x)), a = t.map((o, n) => {
    const r = e[n - 1], c = e[n];
    return n ? n === e.length ? r : r * c > 0 ? 2 * r * c / (r + c) : 0 : c;
  });
  let s = `M${t[0].x} ${t[0].y}`;
  for (let o = 1; o < t.length; o++) {
    const n = t[o - 1], r = t[o], c = (r.x - n.x) / 3;
    s += `C${n.x + c} ${n.y + c * a[o - 1]} ${r.x - c} ${r.y - c * a[o]} ${r.x} ${r.y}`;
  }
  return s;
}
function Se(t, e, a, s = "real") {
  const o = s === "simulation", n = Math.max(...e.map((m) => m.cuts.length)), r = e.map(({ cuts: m, points: v }) => m.map((M) => fo(v, M))), c = t.closest(".experiment-panel").id;
  t.innerHTML = `
    <div class="robot-plot-head">
      <div role="group" aria-label="Chart metric">
        ${Object.entries(zt).map(([m, v]) => `<button type="button" data-log-metric="${m}" aria-pressed="${m === "input"}">${v}</button>`).join("")}
      </div>
      <span data-difference hidden></span>
    </div>
    <svg role="img"></svg>
    <div class="robot-axis">Task progress · ${a === "Steps" ? "steps completed" : "objects handled"}</div>`;
  const l = t.querySelector("svg"), h = t.querySelector("[data-difference]"), i = [...t.querySelectorAll("button")];
  let g = "input", p = [0, 0];
  function y() {
    const m = l.clientWidth;
    if (!m) return;
    const v = m < 455, M = v ? 37 : 46, A = m - 12, w = l.clientHeight - 25, k = r.map((f) => [0, ...f.map((I) => I[g])]), O = Math.max(...k.map((f) => f.at(-1))), S = o ? g === "latency" ? 10 : 1e4 : g === "latency" ? 60 : 1e5, T = Math.max(1, Math.ceil(O / (3 * S))) * 3 * S, C = (f) => M + f / n * (A - M), P = (f) => w - f / T * (w - 25), F = (f) => g !== "latency" ? (o && f < 1e6 ? go : bo).format(f) : !o && f >= 60 ? `${+(f / 60).toFixed(1)}m` : `${+f.toFixed(1)}s`, j = (f, I, V, z = "middle") => `<text x="${f}" y="${I}" text-anchor="${z}">${V}</text>`;
    let N = "";
    for (let f = 0; f <= 3; f++) {
      const I = f * T / 3;
      N += `<path d="M${M} ${P(I)}H${A}" stroke="var(--line)" opacity="${f ? 0.55 : 1}"/>`, N += j(M - 6, P(I) + 4, F(I), "end");
    }
    const R = v && n > (o ? 9 : 6) ? n === 12 ? 2 : 3 : 1;
    for (let f = 0; f <= n; f++)
      f !== n && f % R || (N += j(C(f), w + 18, String(f)));
    const x = Math.min(...p), [H, d] = k.map((f) => f[x]);
    if (h.hidden = x === 0 || H === 0, h.hidden)
      h.textContent = "";
    else {
      const f = Math.round(1e3 * (d / H - 1)) / 10, I = a === "Steps" ? `step ${x}` : a === "Placed" ? `${x} placed` : `${x}/${n} ${a.toLowerCase()}`;
      h.innerHTML = `<strong>${f > 0 ? "+" : ""}${f.toFixed(1)}%</strong> at ${I}`, h.style.color = f < 0 ? "var(--signal)" : "var(--ink)", o || (N += `<path d="M${C(x)} ${P(H)}V${P(d)}" stroke="var(--muted)" stroke-dasharray="3 3"/>`);
    }
    const $ = k.map((f, I) => {
      const { color: V } = e[I], z = p[I], U = f.slice(0, z + 1).map((E, D) => ({ x: C(D), y: P(E) })), Y = yo(U), _ = `${c}-wash-${I}`;
      N += `<defs><linearGradient id="${_}" x2="0" y2="1"><stop stop-color="${V}" stop-opacity=".1"/><stop offset="1" stop-color="${V}" stop-opacity="0"/></linearGradient></defs>
        <path d="${Y}V${w}H${M}Z" fill="url(#${_})"/>
        <path d="${Y}" stroke="${V}" stroke-width="2.6" fill="none" stroke-linecap="round"/>`, x && x < z && (N += `<circle cx="${C(x)}" cy="${P(f[x])}" r="3" fill="var(--tile)" stroke="${V}" stroke-width="2"/>`);
      const G = I === 0 ? v ? 120 : 144 : 102, u = U[z].x > A - G;
      return { ...U[z], text: `${vt[I].name}  ${F(f[z])}`, color: V, labelWidth: G, alignRight: u };
    }), b = $.map((f, I) => {
      const V = P(k[1 - I][x]);
      if (f.x > $[1 - I].x || f.y <= V) return f.y - 11;
      if (o && f.alignRight) {
        const z = Math.max(0, Math.floor((f.x - f.labelWidth - M) * n / (A - M)));
        return Math.min(w - 5, P(k[I][z]) + 18);
      }
      return f.alignRight && f.y + 30 < w ? f.y + 27 : f.y + 20 < w ? f.y + 17 : V - 11;
    }), L = $[1].y >= $[0].y ? 1 : 0;
    Math.abs($[0].x - $[1].x) < 160 && Math.abs(b[0] - b[1]) < 17 && (b[1 - L] = Math.max(12, b[L] - 17), b[L] = Math.max(b[L], b[1 - L] + 17)), $.forEach((f, I) => {
      const { alignRight: V } = f;
      N += `<circle cx="${f.x}" cy="${f.y}" r="4.5" fill="${f.color}" stroke="var(--tile)" stroke-width="1.5"/>
        <g fill="${f.color}" font-weight="650">${j(f.x + (V ? -5 : 5), b[I], f.text, V ? "end" : "start")}</g>`;
    }), l.innerHTML = N, l.setAttribute("aria-label", `${zt[g]} · ${$.map((f) => f.text).join(", ")}`);
  }
  return i.forEach((m) => m.addEventListener("click", () => {
    g = m.dataset.logMetric, i.forEach((v) => v.setAttribute("aria-pressed", String(v === m))), y();
  })), new ResizeObserver(y).observe(l), (m) => {
    m.every((v, M) => v === p[M]) || (p = m, y());
  };
}
const vo = { label: "LIBERO · Fill the basket", title: "Pack the cream cheese and tomato sauce.", eyebrow: "LIBERO-PRO · 10-Task · Task 00 · Agent-as-Policy · Seed 0", chapters: [0, 4, 7.95, 11.95, 15.95, 19.9, 23.9] }, $o = {
  libero: vo,
  "libero-mug": { label: "LIBERO-PRO · Moka Pot", title: "Moka pot on the stove.", eyebrow: "LIBERO-PRO · 10-Swap · Task 02 · Agent-as-Policy · Seed 1", chapters: [0, 3.05, 6.1, 9.15, 12.2, 15.25, 18.3] },
  "libero-bowl": { label: "LIBERO · Bowl on plate", title: "Move the black bowl from the cabinet.", eyebrow: "LIBERO-PRO · Spatial-Task · Task 07 · Agent-as-Policy · Seed 2", chapters: [0, 2.5, 5.05, 7.6, 10.1, 12.6, 15.15] },
  "libero-drawer": { label: "LIBERO · Top drawer", title: "Store the cream cheese.", eyebrow: "LIBERO-PRO · Goal-Task · Task 03 · Agent-as-Policy · Seed 2", chapters: [0, 3.95, 7.9, 11.9, 15.85, 19.8, 23.75] },
  "libero-pudding": { label: "LIBERO · Pudding in basket", title: "Put away the chocolate pudding.", eyebrow: "LIBERO-PRO · Object-Task · Task 09 · Agent-as-Policy · Seed 1", chapters: [0, 1.2, 2.35, 3.5, 4.7, 5.9, 7.05] },
  "libero-cabinet": { label: "LIBERO · Bowl on cabinet", title: "Place the bowl on top of the drawer unit.", eyebrow: "LIBERO-PRO · Goal-Swap · Task 04 · Agent + VLA · Seed 2", chapters: [0, 2.25, 4.5, 6.8, 9.05, 11.3, 13.55] },
  "robocasa-toast": { label: "RoboCasa · Toast & serve", title: "Toast the bread and serve it.", eyebrow: "RoboCasa · Composite-Seen · Agent-as-Policy · Seed 3", chapters: [0, 17.4, 34.85, 52.3, 69.7, 87.1, 104.55] },
  "robocasa-scrub": { label: "RoboCasa · Cutting board", title: "Scrub the cutting board.", eyebrow: "RoboCasa · Composite-Seen · Agent-as-Policy · Seed 5", chapters: [0, 18.8, 37.55, 56.3, 75.1, 93.9, 112.65] },
  "robocasa-microwave": { label: "RoboCasa · Microwave", title: "Start the microwave.", eyebrow: "RoboCasa · Atomic · Agent-as-Policy · Seed 1", chapters: [0, 3.15, 6.35, 9.5, 12.65, 15.85, 19] },
  "robocasa-fridge": { label: "RoboCasa365 · Fridge Door", title: "Close the fridge door.", eyebrow: "RoboCasa365 · Atomic · Agent-as-Policy · Seed 2", chapters: [0, 4.95, 9.9, 14.85, 19.8, 24.75, 29.7] }
}, gt = vt.map((t) => t.name), Dt = new Intl.NumberFormat("en-US"), ne = (t) => `${t.toFixed(2)} s`, Pt = (t) => t === null ? "Not reported" : Dt.format(t), Lt = (t, e) => t.requests.reduce((a, s) => a + (s[e] ?? 0), 0), Ut = $o, re = new URL(import.meta.url).searchParams.get("v"), wo = re ? "?v=" + encodeURIComponent(re) : "";
function Me(t, e) {
  return `./assets/replays/${t}/${e}${wo}`;
}
async function xo(t, e) {
  const { eyebrow: a, chapters: s } = Ut[e], o = (u) => Me(e, u), [n, r, c] = await Promise.all(
    ["episode.json", "frame-map.json", "memory.json"].map((u) => fetch(o(u)))
  );
  if (!n.ok || !r.ok || !c.ok) throw new Error("Could not load the local replay data.");
  const l = await n.json(), h = await r.json(), i = await c.json(), g = l.runs.map((u) => h[u.mode]), p = g.map(({ fps: u, endFrames: E }) => E[E.length - 1] / u), y = Math.max(...p), m = l.runs.reduce((u, E) => u + E.requests.length, 0), v = l.runs.map((u) => u.requests.filter((E) => E.input !== null).length), M = l.runs.some((u, E) => v[E] < u.requests.length), A = g.some((u) => u.alignment === "estimated");
  t.innerHTML = `
    <div class="replay-panel">
      <header class="experiment-case-heading">
        <h3 id="${e}-title" data-instruction></h3>
        <button type="button" data-information-open aria-haspopup="dialog" aria-controls="${e}-information">Run details</button>
      </header>
      <div class="experiment-media replay-sim-pair">
        ${l.runs.map((u, E) => `
          <figure style="--run-color:${vt[E].color}">
            <figcaption><strong>${gt[E]}</strong><small><span data-step-count>0</span> / ${u.steps} steps</small></figcaption>
            <div class="replay-frame">
              <video muted playsinline preload="metadata" aria-label="${gt[E]} simulation recording" poster="${o(E === 0 ? "cover.webp" : "nc-cover.webp")}" src="${o(u.mode + ".mp4")}"></video>
              <span class="clip-end" hidden>✓<span> Done</span></span>
            </div>
          </figure>`).join("")}
      </div>
      <div class="replay-scrub">
        <button class="button replay-play" id="${e}-stats-play" type="button" aria-label="播放" aria-pressed="false" disabled></button>
        <input id="${e}-time" type="range" min="0" max="${y}" step="0.05" value="0" aria-label="播放进度" disabled>
        <label for="${e}-time"><output id="${e}-clock">0:00.0 / ${bt(y)}</output></label>
      </div>
      <p class="replay-note" data-sync-error role="status" hidden></p>
      ${we}
      <div class="robot-log"></div>
      <dialog class="replay-information-dialog" id="${e}-information" aria-labelledby="${e}-information-title">
      <header class="replay-information-header"><h3 id="${e}-information-title">Run details</h3><button class="button replay-information-close" type="button" data-information-close aria-label="关闭" autofocus><span aria-hidden="true">×</span></button></header>
      <div class="replay-information-content">
      <div>
        <p class="eyebrow">${a}</p>
        ${l.model ? `<p class="replay-note">Model · ${l.model}</p>` : ""}
        <p class="replay-note">${A ? "Video alignment is estimated from the logged motion counts and recording length. " : ""}The chart starts at zero. Step 1 includes setup and step 0 requests. The percentage compares cumulative SKIM usage with Full History at the latest step both runs have completed. Episode totals include every step. Request latency is the sum of model request times. The recordings omit model waiting time.</p>
        ${M ? `<p class="replay-note">Token usage reported: ${l.runs.map((u, E) => `${gt[E]} ${v[E]}/${u.requests.length}`).join(" · ")}. Request latency includes all requests.</p>` : ""}
      </div>
      <div>
      <section class="memory-flow replay-memory" aria-labelledby="${e}-memory-title">
        <header class="memory-flow-header"><h3 id="${e}-memory-title">Memory over time</h3><span class="replay-tag">Synced to playback</span></header>
        <p class="replay-note">Up to 12 sampled image groups per run, labeled by the step where they first appear in the request log. A card stays visible when the current request includes an image from that group. Omitted cards dissolve, and the final request’s retained groups form a stack. Thumbnails use corresponding video stills.</p>
        <ul class="replay-memory-key"><li>◇ Not yet observed</li><li>▣ Included</li><li>▧ Not included</li></ul>
        <div class="memory-flow-methods">${l.runs.map((u, E) => po(i[u.mode], gt[E], `${e}-${E}`, (D) => o(`${u.mode}-obs-${D}.jpg`))).join("")}</div>
        <p class="replay-note">The token badge shows the current request. The main chart shows cumulative usage.</p>
      </section>
      <div class="replay-head replay-history"><div><p class="eyebrow">Task History</p><h3>Jump to a recorded moment</h3></div><span class="replay-tag">Full History thumbnails · shared video clock</span></div>
      <div class="replay-frames">${s.map((u, E) => `<button type="button" data-chapter="${u}" aria-pressed="${E === 0}" disabled><img width="256" height="256" src="${o("frame-" + u + ".jpg")}" alt="" loading="lazy"><span>${u === 0 ? "Initial scene" : E === s.length - 1 ? "Final scene" : `Checkpoint ${String(E).padStart(2, "0")}`} <b>${Wt(u)}</b></span></button>`).join("")}</div>
      </div>
      <section aria-labelledby="${e}-request-log"><h3 id="${e}-request-log">Request data (${m} rows)</h3><div class="cost-scroll" role="region" aria-label="Request data" tabindex="0">
      <table class="cost-table"><thead><tr>${["Run", "Request", "Latest step", A ? "Estimated video time" : "Video time", "Input tokens", "Cached input", "Output tokens", zt.latency].map((u) => `<th scope="col">${u}</th>`).join("")}</tr></thead><tbody>${l.runs.map((u, E) => u.requests.map((D, Q) => `<tr><th scope="row">${gt[E]}</th><td>${Q + 1}</td><td>${D.step ?? "—"}</td><td>${D.step === null ? "Setup" : `${(g[E].endFrames[D.step] / g[E].fps).toFixed(2)} s`}</td><td>${Pt(D.input)}</td><td>${Pt(D.cached)}</td><td>${Pt(D.output)}</td><td>${ne(D.latency)}</td></tr>`).join("")).join("")}</tbody></table></div></section>
      <section aria-labelledby="${e}-totals-title"><h3 id="${e}-totals-title">Episode totals</h3>
      <div class="cost-scroll" role="region" aria-label="Episode totals" tabindex="0"><table class="cost-table"><thead><tr><th scope="col">Metric</th>${gt.map((u) => `<th scope="col">${u}</th>`).join("")}</tr></thead><tbody>${[
    ["Task outcome", ...l.runs.map((u) => u.success ? "Success" : "Failure")],
    ["Steps completed", ...l.runs.map((u) => u.steps)],
    ["Model requests", ...l.runs.map((u) => u.requests.length)],
    ["Total input tokens (incl. cached)", ...l.runs.map((u) => Dt.format(Lt(u, "input")))],
    ["Total cached input tokens", ...l.runs.map((u) => Dt.format(Lt(u, "cached")))],
    ["Summed model request latency", ...l.runs.map((u) => ne(Lt(u, "latency")))],
    ...l.runs.every((u) => u.elapsed !== void 0) ? [["Total run elapsed", ...l.runs.map((u) => `${u.elapsed.toFixed(1)} s`)]] : [],
    ["Task wall-clock duration", ...l.runs.map((u) => `${u.duration.toFixed(2)} s`)]
  ].map(([u, E, D]) => `<tr><th scope="row">${u}</th><td>${E}</td><td>${D}</td></tr>`).join("")}</tbody></table></div>
      <p class="replay-note">Both runs start with the same task and seed. Totals reflect each run’s request count and usage per request.</p>
      </section>
      </div>
      </dialog>
    </div>`, t.querySelector("[data-instruction]").textContent = l.task.endsWith(".") ? l.task : l.task + ".";
  const w = [...t.querySelectorAll("video")], k = w[p.indexOf(y)], O = [...t.querySelectorAll("[data-chapter]")], S = t.querySelector(`#${e}-time`), T = t.querySelector(`#${e}-clock`), C = t.querySelector(`#${e}-stats-play`), P = t.querySelector(".replay-information-dialog"), F = t.querySelector("[data-information-open]"), j = t.querySelector("[data-sync-error]"), N = [...t.querySelectorAll(".replay-memory .memory-flow-method")].map((u, E) => ho(u, i[l.runs[E].mode])), R = g.map((u) => u.endFrames.map((E) => E / u.fps)), x = l.runs.map((u, E) => u.requests.map((D) => D.step === null ? 0 : R[E][D.step])), H = [...t.querySelectorAll("[data-step-count]")], d = [...t.querySelectorAll(".clip-end")], $ = Se(t.querySelector(".robot-log"), l.runs.map((u, E) => ({
    color: vt[E].color,
    cuts: R[E].slice(1),
    points: mo(u.requests, x[E])
  })), "Steps", "simulation");
  let b = 0, L = !1, f = 0;
  function I(u = !1, E = !1) {
    S.value = String(b), T.value = `${bt(b)} / ${bt(y)}`, C.setAttribute("aria-pressed", String(L)), C.setAttribute("aria-label", L ? "暂停" : b >= y ? "重新播放" : "播放");
    const D = s.filter((ot) => ot <= b + 1e-3).length - 1;
    O.forEach((ot, et) => ot.setAttribute("aria-pressed", String(et === D)));
    const Q = R.map((ot) => ot.filter((et) => et <= b + 1e-3).length - 1);
    $(Q), l.runs.forEach((ot, et) => {
      const lt = x[et].filter((Et) => Et <= b + 1e-3).length, dt = b >= p[et];
      H[et].textContent = String(Q[et]), d[et].hidden = !dt || !ot.success;
      const ut = ot.requests[lt - 1];
      N[et](lt, (ut == null ? void 0 : ut.step) ?? null, (ut == null ? void 0 : ut.input) ?? void 0, dt, u && !pt.matches, E || !u);
    });
  }
  function V() {
    f++, L = !1, w.forEach((u) => u.pause());
  }
  function z(u) {
    V(), b = Math.max(0, Math.min(u, y)), w.forEach((E, D) => {
      E.currentTime = Math.min(b, p[D]);
    }), I(!1, !0);
  }
  function U(u) {
    j.hidden = !1, j.textContent = u;
  }
  function Y(u) {
    C.disabled = S.disabled = !u, O.forEach((E) => {
      E.disabled = !u;
    });
  }
  async function _() {
    if (L) {
      b = k.currentTime, z(b);
      return;
    }
    b >= y ? z(0) : z(b), j.hidden = !0;
    const u = f;
    L = !0, I();
    try {
      await Promise.all(w.map((E, D) => b < p[D] ? E.play() : Promise.resolve()));
    } catch {
      u === f && (V(), I(), U("Playback could not start. Try playing again."));
    }
  }
  C.addEventListener("click", () => {
    _();
  }), k.addEventListener("timeupdate", () => {
    L && (b = k.currentTime, w.forEach((u, E) => {
      u !== k && (b >= p[E] ? (u.paused || u.pause(), u.currentTime !== p[E] && (u.currentTime = p[E])) : !u.seeking && Math.abs(u.currentTime - b) > 0.15 && (u.currentTime = b));
    }), I(!0));
  }), k.addEventListener("ended", () => {
    L && (V(), b = y, I(!0, !0));
  });
  function G() {
    if (!w.some((u) => u.readyState < 1)) {
      if (w.some((u, E) => Math.abs(u.duration - p[E]) >= 0.05)) {
        U("The recording lengths do not match the local step timings.");
        return;
      }
      j.hidden = !0, Y(!0), b > 0 && z(b);
    }
  }
  return w.forEach((u) => u.addEventListener("loadedmetadata", G)), xe(t, w, () => {
    V(), Y(!1), j.hidden = !0, I();
  }), S.addEventListener("input", () => z(S.valueAsNumber)), O.forEach((u) => u.addEventListener("click", () => z(Number(u.dataset.chapter)))), F.addEventListener("click", () => {
    P.open || (P.showModal(), I(!1, !0));
  }), P.querySelector("[data-information-close]").addEventListener("click", () => P.close()), P.addEventListener("click", (u) => {
    if (u.target !== P) return;
    const E = P.getBoundingClientRect();
    (u.clientX < E.left || u.clientX > E.right || u.clientY < E.top || u.clientY > E.bottom) && P.close();
  }), pt.addEventListener("change", () => {
    pt.matches && L ? z(k.currentTime) : I();
  }), document.addEventListener("visibilitychange", () => {
    document.hidden && L && z(k.currentTime);
  }), I(), G(), io(t, w, C, _), {
    stop: () => {
      L && z(k.currentTime), P.close();
    }
  };
}
const yt = 25;
function ko(t, e, a) {
  const s = t.querySelector(".experiment-media"), o = [...s.querySelectorAll("video")], n = t.querySelector(".replay-play"), r = t.querySelector(".replay-scrub input"), c = t.querySelector(".replay-scrub output"), l = t.querySelector("[data-playback-error]"), h = o.map((R) => R.parentElement.querySelector(".clip-end")), i = o.map((R) => R.parentElement.querySelector(".recording-speed"));
  let g = o.map(() => 0), p = 1, y = 0, m = !1, v = !1, M = !0, A = !1, w = 0;
  function k(R) {
    return g[R] > 0 && o[R].currentTime >= g[R] - 1e-3;
  }
  function O() {
    const R = g[y], x = Math.min(R, o[y].currentTime), H = g.map(($) => Math.min($, x));
    r.value = String(x / p), c.value = `${bt(x / p)} / ${bt(yt)}`, r.setAttribute("aria-valuetext", c.value);
    const d = k(y);
    n.setAttribute("aria-pressed", String(m)), n.setAttribute("aria-label", m ? "暂停" : d ? "重新播放" : "播放"), h.forEach(($, b) => {
      $.hidden = !k(b), i[b].hidden = !$.hidden;
    }), e(H);
  }
  function S(R = !1) {
    M = R, w++, m = v = !1, o.forEach((x) => x.pause()), O();
  }
  function T(R) {
    o.forEach((x, H) => {
      x.currentTime = Math.min(R, g[H]);
    }), O();
  }
  async function C() {
    if (n.disabled || m || t.hidden) return;
    M = !0, k(y) && T(0), l.hidden = !0;
    const R = ++w;
    m = !0, O();
    try {
      await Promise.all(o.map((x, H) => k(H) ? void 0 : x.play()));
    } catch {
      if (w !== R) return;
      S(), l.textContent = "Playback could not start. Try playing again.", l.hidden = !1;
    }
  }
  function P(R) {
    n.disabled = r.disabled = !R;
  }
  function F() {
    if (!o.some((R) => R.readyState < 1 || R.error)) {
      if (g = o.map((R) => R.duration), a.some((R, x) => Math.abs(R - g[x]) >= 0.05)) {
        l.textContent = "The recording lengths do not match the timing data.", l.hidden = !1;
        return;
      }
      y = g.indexOf(Math.max(...g)), p = g[y] / yt, o.forEach((R) => {
        R.defaultPlaybackRate = R.playbackRate = p;
      }), r.max = String(yt), P(!0), O(), N();
    }
  }
  o.forEach((R, x) => {
    R.addEventListener("loadedmetadata", F), R.addEventListener("timeupdate", () => {
      !m || x !== y || R.seeking || (o.forEach((H, d) => {
        if (x === d || H.seeking) return;
        const $ = Math.min(g[d], R.currentTime);
        $ >= g[d] && !H.paused && H.pause(), (Math.abs(H.currentTime - $) > 0.1 * p || $ === g[d] && !k(d)) && (H.currentTime = $);
      }), O());
    }), R.addEventListener("ended", () => {
      x === y && R.ended && m ? S() : O();
    });
  });
  function j() {
    const R = s.getBoundingClientRect();
    (R.top < 70 || R.bottom > innerHeight) && s.scrollIntoView({ block: "start", behavior: "instant" }), C();
  }
  n.addEventListener("click", () => m ? S() : j()), r.addEventListener("input", () => {
    const R = r.valueAsNumber;
    m && (S(), v = !0), M = !1, T(R * p);
  }), r.addEventListener("change", () => {
    v && !k(y) && C(), v = !1;
  }), xe(t, o, () => {
    S(), P(!1), l.hidden = !0;
  });
  function N() {
    A && !document.hidden && M && !pt.matches && C();
  }
  return typeof IntersectionObserver < "u" && new IntersectionObserver(() => {
    const x = s.getBoundingClientRect(), H = Math.min(innerHeight, x.bottom) - Math.max(70, x.top);
    A = x.height > 0 && H >= 0.35 * x.height, H < 0.1 * x.height && m ? S(!0) : N();
  }, { threshold: [0, 0.1, 0.35], rootMargin: "-70px 0px 0px" }).observe(s), document.addEventListener("visibilitychange", () => {
    document.hidden && m ? S(!0) : N();
  }), pt.addEventListener("change", () => {
    m && pt.matches ? S(!0) : N();
  }), P(!1), F(), () => {
    (m || v) && S(!0);
  };
}
const So = "Clear Workspace", Mo = [993.3, 2986.9], Ao = 50, It = {
  title: So,
  seconds: Mo,
  rate: Ao
}, Eo = "Arrange Objects", qo = [1296.066667, 4908.745], Ro = 82, Tt = {
  title: Eo,
  seconds: qo,
  rate: Ro
}, Co = "Organize Tabletop", Po = [1292.1, 3009.966], Lo = 51, Ot = {
  title: Co,
  seconds: Po,
  rate: Lo
}, Io = "Sort Bottles", To = [593.533333, 800.2], Oo = 14, ie = {
  title: Io,
  seconds: To,
  rate: Oo
}, Fo = [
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
], wt = {
  "robot-yam-double-bottle": {
    ...ie,
    folder: "bottles",
    robot: "YAM",
    short: "Bottles",
    unit: "Bottles",
    // Charge the return home to the second bottle so the last point covers the whole trial.
    cuts: Fo.map((t, e) => [t.cuts[1], ie.seconds[e]])
  },
  "robot-desk": {
    ...Ot,
    folder: "desktop",
    robot: "AGIBOT G2",
    short: "Tabletop",
    unit: "Items",
    // Cumulative durations of the original robot-desk chapters: marker, tissue, laptop, pen case.
    cuts: [
      [358.333333, 583.333333, 900, Ot.seconds[0]],
      [500, 1016.666667, 1650, Ot.seconds[1]]
    ]
  },
  // Franka camera-time boundaries from assets/real-world/sections/分段对照表.csv.
  "real-robot": {
    ...It,
    folder: "handoff",
    robot: "Dual-Franka",
    short: "Clear",
    unit: "Objects",
    cuts: [
      [223.3, 436.933333, 785.9, 870, 906.733333, 930.9, 954.1, 965.7, It.seconds[0]],
      [205, 486, 2009, 2099, 2139, 2189, 2248, 2887, It.seconds[1]]
    ]
  },
  "robot-packing": {
    ...Tt,
    folder: "packing",
    robot: "Dual-Franka",
    short: "Arrange",
    unit: "Placed",
    cuts: [
      [121.8, 197.2, 282.266667, 376.033334, 463.033334, 551.966667, 648.633334, 773.333334, 899, 1018.866667, 1133.900001, Tt.seconds[0]],
      [170.871667, 463.126667, 866.495, 1620.008333, 1962.685, 2265.21, 2740.475, 3482.785, 3877.75, 4308.195, 4564.035, Tt.seconds[1]]
    ]
  }
}, Ho = [
  { ...vt[0], file: "full", index: 1 },
  { ...vt[1], file: "skim", index: 0 }
];
function jo(t, e) {
  const { folder: a, title: s, robot: o, seconds: n, rate: r, cuts: c, unit: l } = wt[e], h = `./assets/replays/complete/${a}/`, i = Ho.map((w) => ({ ...w, duration: n[w.index], cuts: c[w.index] })), g = Math.round(Math.max(...n) / yt), p = c[0].length;
  t.innerHTML = `
    <h3 class="robot-title" id="${e}-title"><span>${o}</span> ${s}${a === "handoff" || a === "packing" ? " (Hard)" : ""}</h3>
    <div class="real-replay-videos experiment-media" data-robot="${o}">
      ${i.map(({ name: w, file: k, color: O, duration: S }) => `
        <figure class="replay-frame" style="--run-color:${O}" ${k === "full" ? `id="${e}-full"` : ""}>
          <div class="robot-flags">
            <strong>${w}</strong>
            <span class="recording-speed">${g}×</span>
            <span class="clip-end" hidden>✓ Done</span>
          </div>
          <video muted playsinline preload="metadata" poster="${h}${k === "full" ? "full-" : ""}cover.webp"
            aria-label="${w} · ${s} · ${g}×" src="${h}${k}.mp4?v=${r}x"></video>
          <figcaption>
            <small>${l}</small><b data-progress>0 / ${p}</b>
            <span class="robot-progress" aria-hidden="true">${"<i></i>".repeat(p)}</span>
            <small>Time</small><output aria-live="off" data-original-time aria-label="Camera time of ${Wt(S)}">0:00</output>
          </figcaption>
        </figure>`).join("")}
    </div>
    <div class="replay-scrub">
      <button class="button replay-play" id="${e}-stats-play" type="button" aria-label="播放" aria-pressed="false" disabled></button>
      <input id="${e}-time" type="range" min="0" max="${yt}" step="any" value="0" aria-label="播放进度" disabled>
      <label for="${e}-time"><output id="${e}-clock">0:00.0 / ${bt(yt)}</output></label>
    </div>
    <p class="replay-note" data-playback-error role="status" hidden></p>
    ${we}
    <div class="robot-log"><p role="status">Loading request log…</p></div>`;
  const y = [...t.querySelectorAll("figure")].map((w) => ({
    video: w.querySelector("video"),
    time: w.querySelector("[data-original-time]"),
    progress: w.querySelector("[data-progress]"),
    bars: [...w.querySelectorAll(".robot-progress i")]
  }));
  let m, v = [0, 0];
  const M = ko(t, (w) => {
    v = i.map(({ duration: k, cuts: O }, S) => {
      const T = y[S], C = w[S] >= T.video.duration - 1e-3 ? k : Math.min(k, w[S] * r);
      T.time.value = Wt(C);
      const P = O.filter((F) => F <= C).length;
      return T.progress.textContent = `${P} / ${p}`, T.bars.forEach((F, j) => F.classList.toggle("filled", j < P)), P;
    }), m == null || m(v);
  }, i.map((w) => w.duration / r)), A = t.querySelector(".robot-log");
  return fetch(h + "request-log.json").then(async (w) => {
    if (!w.ok) throw new Error("Request log unavailable");
    const k = await w.json();
    m = Se(A, i.map((O) => ({ ...O, points: k[O.index].points })), l), m(v);
  }).catch(() => {
    A.innerHTML = '<p role="status">The request log could not load. Refresh the page to retry.</p>';
  }), M;
}
const At = ["libero-mug", "robocasa-fridge"].map((t) => ({
  id: t,
  kind: "Simulation",
  label: Ut[t].label
})), Gt = Object.keys(wt).map((t) => ({
  id: t,
  kind: "Real robot",
  label: wt[t].title
})), ce = {
  ...Object.fromEntries(["blue-bowl", "blue-package", "biscuit", "bottle", "sponge", "pink-plate"].map((t) => ["robot-" + t, "real-robot"])),
  "robot-desk-marker": "robot-desk",
  "robot-desk-tissue": "robot-desk",
  "robot-desk-laptop": "robot-desk",
  "robot-desk-pens": "robot-desk",
  "robot-yam-coca-cola": "robot-yam-double-bottle",
  "robot-yam-home": "robot-yam-double-bottle"
};
function Ft(t, e) {
  var a;
  return ((a = t.map(({ id: s }, o) => ({ id: s, index: o })).sort((s, o) => o.id.length - s.id.length).find(({ id: s }) => e === s || e.startsWith(`${s}-`))) == null ? void 0 : a.index) ?? -1;
}
function le(t) {
  return t.map(({ id: e, label: a, kind: s }, o) => `<div class="experiment-panel${s === "Simulation" ? " recorded-replay" : ""}" id="${e}" role="tabpanel" aria-labelledby="${e}-tab"${o ? " hidden" : ""} tabindex="0">
    <p data-replay-loading role="status">Loading ${a} recording…</p>
  </div>`).join("");
}
const No = `
  <section class="shell section" id="experiments" aria-labelledby="experiments-title">
    ${Mt("experiments", "Experiments", "<em>SKIM</em> in real-world and simulation tasks.")}
    <h3 class="experiment-group-title">Real-world experiments</h3>
    <div class="robot-workspace" id="robot-tasks">
      <div class="experiment-tabs robot-tabs" role="tablist" aria-label="Real-world tasks">
        ${Gt.map(({ id: t, label: e }, a) => `
          <button id="${t}-tab" type="button" role="tab" aria-controls="${t}" aria-label="${e}" aria-selected="${a === 0}" tabindex="${a === 0 ? 0 : -1}">
            <img src="./assets/replays/complete/${wt[t].folder}/cover.webp" alt="" loading="lazy" decoding="async">
            <span>${e}</span><span>${wt[t].short}</span>
          </button>`).join("")}
      </div>
      ${le(Gt)}
    </div>
    <h3 class="experiment-group-title" id="simulation-tasks">Simulation</h3>
    <div class="experiment-workspace">
      <div class="experiment-tabs simulation-tabs" role="tablist" aria-label="Experiment recordings">
        ${At.map(({ id: t, label: e }, a) => {
  const [s, o] = e.split(" · ");
  return `<button id="${t}-tab" type="button" role="tab" aria-label="${e}" aria-controls="${t}" aria-selected="${a === 0}" tabindex="${a === 0 ? 0 : -1}">
            <img src="${Me(t, "cover.webp")}" alt="" loading="lazy" decoding="async">
            <span>${s}</span><b>${o}</b>
          </button>`;
}).join("")}
      </div>
      ${le(At)}
    </div>
  </section>`;
function de(t, e, a) {
  const s = e.map(({ id: i }) => t.querySelector(`#${i}-tab`)), o = e.map(({ id: i }) => t.querySelector(`#${i}`)), n = o.map(() => {
  }), r = o.map(() => !1);
  let c = 0;
  function l(i) {
    if (r[i]) return;
    r[i] = !0;
    const g = e[i], p = o[i];
    if (g.kind === "Real robot") {
      n[i] = jo(p, g.id);
      return;
    }
    const y = Ft(e, location.hash.slice(1)) === i;
    xo(p, g.id).then(({ stop: m }) => {
      n[i] = m, c !== i && m(), y && Ft(e, location.hash.slice(1)) === i && a();
    }).catch(() => {
      r[i] = !1, p.innerHTML = `<p role="status">The ${g.label} recording could not load.</p><button class="button" type="button">Retry loading</button>`, p.querySelector("button").addEventListener("click", () => l(i));
    });
  }
  const h = Ae(s, o, (i) => {
    var g;
    i !== c && ((g = n[c]) == null || g.call(n)), c = i, l(i);
  });
  return (i, g = !1) => {
    const p = Ft(e, i);
    p >= 0 ? h(p) : g && h(0);
  };
}
function Ae(t, e, a) {
  function s(o) {
    e.forEach((n, r) => {
      n.hidden = r !== o;
    }), t.forEach((n, r) => {
      n.setAttribute("aria-selected", String(r === o)), n.tabIndex = r === o ? 0 : -1;
    }), a == null || a(o);
  }
  return t.forEach((o, n) => {
    function r(c) {
      s(c), history.replaceState(null, "", `#${e[c].id}`);
    }
    o.addEventListener("click", () => r(n)), o.addEventListener("keydown", (c) => {
      const l = c.key;
      if (!["ArrowRight", "ArrowLeft", "Home", "End"].includes(l)) return;
      c.preventDefault();
      const h = l === "Home" ? 0 : l === "End" ? t.length - 1 : (n + (l === "ArrowRight" ? 1 : -1) + t.length) % t.length;
      r(h), t[h].focus({ preventScroll: !0 });
    });
  }), s;
}
function Bo(t, e) {
  const a = de(t, Gt, e), s = de(t, At, e);
  function o(n, r = !1) {
    const c = Object.keys(ce).find((h) => n === h || n.startsWith(h + "-")), l = Object.keys(Ut).find((h) => !At.some((i) => i.id === h) && (n === h || h !== "libero" && n.startsWith(h + "-")));
    if (c || l) {
      n = c ? ce[c] : l != null && l.startsWith("libero") ? "libero-mug" : "robocasa-fridge", history.replaceState(null, "", "#" + n);
      const h = document.getElementById(n);
      requestAnimationFrame(() => h == null ? void 0 : h.scrollIntoView({ behavior: "instant" }));
    }
    a(n, r), s(n, r);
  }
  return o(location.hash.slice(1), !0), o;
}
const Vo = [
  {
    benchmark: "LIBERO-PRO",
    name: "Object",
    results: [
      ["Policy Orch.", [100, 98.33, -1.67], [395.85, 228.95, -42.16], [164.63, 139.66, -15.17]],
      ["Agent-as-Policy", [100, 100, 0], [390.6, 234.41, -39.99], [115.77, 99.94, -13.67]],
      ["Code-as-Policy", [100, 100, 0], [182.67, 137.14, -24.93], [153.86, 135.4, -12]]
    ]
  },
  {
    benchmark: "LIBERO-PRO",
    name: "Spatial",
    results: [
      ["Policy Orch.", [93.33, 85, -8.33], [410.11, 228.14, -44.37], [161.45, 141.44, -12.39]],
      ["Agent-as-Policy", [100, 96.67, -3.33], [838.16, 391.96, -53.24], [232.68, 180.44, -22.45]],
      ["Code-as-Policy", [95, 91.67, -3.33], [197.76, 152.94, -22.66], [155.5, 149.58, -3.81]]
    ]
  },
  {
    benchmark: "LIBERO-PRO",
    name: "Goal",
    results: [
      ["Policy Orch.", [80, 80, 0], [280.01, 171.75, -38.66], [131.34, 113.38, -13.67]],
      ["Agent-as-Policy", [93.33, 95, 1.67], [599.33, 333.14, -44.41], [136.82, 128.77, -5.88]],
      ["Code-as-Policy", [81.67, 78.33, -3.33], [214.59, 153.12, -28.64], [177.87, 156.39, -12.08]]
    ]
  },
  {
    benchmark: "LIBERO-PRO",
    name: "LIBERO-10",
    results: [
      ["Policy Orch.", [61.67, 73.33, 11.67], [819.57, 370.14, -54.84], [299.06, 218.07, -27.08]],
      ["Agent-as-Policy", [80, 80, 0], [1276.13, 472.46, -62.98], [252.34, 178.16, -29.4]],
      ["Code-as-Policy", [51.67, 65, 13.33], [424.43, 249.88, -41.13], [271.01, 225.51, -16.79]]
    ]
  },
  {
    benchmark: "RoboCasa365",
    name: "Atomic",
    results: [
      ["Policy Orch.", [73.89, 72.22, -1.67], [128.56, 108.81, -15.36], [103.82, 95.9, -7.63]],
      ["Agent-as-Policy", [20, 22.22, 2.22], [586.86, 416.86, -28.97], [210.45, 185.08, -12.06]],
      ["Code-as-Policy", [73.33, 77.78, 4.44], [120.12, 100.61, -16.24], [125.48, 104.42, -16.78]]
    ]
  },
  {
    benchmark: "RoboCasa365",
    name: "Composite-seen",
    results: [
      ["Policy Orch.", [21.25, 21.25, 0], [299.48, 226.22, -24.46], [226.17, 189.11, -16.39]],
      ["Agent-as-Policy", [6.25, 6.25, 0], [1058.19, 721.64, -31.8], [371.42, 353.58, -4.8]],
      ["Code-as-Policy", [37.5, 35, -2.5], [294.15, 116.22, -60.49], [310.68, 155.6, -49.91]]
    ]
  }
], zo = [
  {
    name: "YAM",
    results: [
      ["Sort Bottles", [100, 100], [2.3, 0.77], [801.88, 584.95]]
    ]
  },
  {
    name: "AGIBOT G2",
    results: [
      ["Organize Tabletop", [40, 50], [8.87, 3.76], [3242.32, 1371.83]]
    ]
  },
  {
    name: "Dual-Franka",
    results: [
      ["Clear Workspace (Easy)", [70, 80], [7.55, 1.59], [1336.86, 624.63]],
      ["Clear Workspace (Hard)", [30, 30], [11.14, 2.19], [1906, 848.67]],
      ["Arrange Objects (Easy)", [80, 100], [10.17, 2.2], [1667.5, 662]],
      ["Arrange Objects (Hard)", [30, 70], [18.54, 4.33], [3101.33, 1370.43]]
    ]
  }
], $t = [
  { id: "figure-5", title: "Real world", group: "Platform", label: "Task", unit: "M", groups: zo },
  { id: "table-1", title: "Simulation", group: "Suite", label: "Paradigm", unit: "k", groups: Vo }
];
function Wo([t, e, a], s) {
  const o = s === 0, n = a ?? (o ? e - t : (e - t) / t * 100), r = o ? n : -n, c = n < 0 ? "−" : "+", l = n === 0 ? "" : `${c}${Math.abs(n).toFixed(2)}${o ? " pp" : "%"}`, h = (i, g) => g ? `<strong>${i.toFixed(2)}</strong>` : i.toFixed(2);
  return [
    `<td>${h(t, r <= 0)}</td>`,
    `<td class="result-skim">${h(e, r >= 0)}<span class="result-change${r < 0 ? " is-worse" : ""}">${l}</span></td>`
  ];
}
function ue({ id: t, group: e, label: a, unit: s, groups: o }, n) {
  const r = ["Success rate (%) ↑", `Input tokens (${s}) ↓`, "Latency (s) ↓"], c = n ? `
    <tr><th scope="col">${a}</th><th scope="col">Method</th>
      <th scope="col">Success<br>(%) ↑</th><th scope="col">Tokens<br>(${s}) ↓</th><th scope="col">Latency<br>(s) ↓</th></tr>` : `
    <tr><th scope="col" rowspan="2">${e}</th><th scope="col" rowspan="2">${a}</th>
      ${r.map((h) => `<th scope="colgroup" colspan="2">${h}</th>`).join("")}</tr>
    <tr>${r.map(() => '<th scope="col">Full History</th><th scope="col" class="result-skim">SKIM-Zero</th>').join("")}</tr>`, l = o.map(({ name: h, benchmark: i, results: g }, p) => {
    var v;
    const y = n ? [i, h].filter(Boolean).join(" · ") : i !== ((v = o[p - 1]) == null ? void 0 : v.benchmark) ? i : "", m = g.map(([M, ...A], w) => {
      const k = A.map(Wo);
      return n ? `<tr${w ? ' class="result-break"' : ""}>
          <th scope="rowgroup" rowspan="2">${M}</th><th scope="row">Full History</th>
          ${k.map((O) => O[0]).join("")}</tr>
          <tr><th scope="row" class="result-skim">SKIM-Zero</th>${k.map((O) => O[1]).join("")}</tr>` : `<tr${p && !w && !y ? ' class="result-break"' : ""}>
        ${w ? "" : `<th scope="rowgroup" rowspan="${g.length}">${h}</th>`}
        <th scope="row">${M}</th>${k.flat().join("")}</tr>`;
    }).join("");
    return `<tbody>${y ? `<tr class="result-band"><th scope="rowgroup" colspan="${n ? 5 : 8}">${y}</th></tr>` : ""}${m}</tbody>`;
  }).join("");
  return `<table class="result-table ${n ? "compact" : "wide"}" aria-labelledby="${t}-tab">
    ${n ? "" : `<colgroup><col><col></colgroup>${r.map(() => '<colgroup><col class="result-full"><col></colgroup>').join("")}`}
    <thead>${c}</thead>${l}
  </table>`;
}
const Do = `
  <section class="shell section section-tint" id="results" aria-labelledby="results-title">
    ${Mt("results", "Results", "<em>SKIM-Zero</em> vs. Full History.")}
    <div class="results-view">
      <div class="experiment-tabs result-tabs" role="tablist" aria-label="Results">
        ${$t.map(({ id: t, title: e }, a) => `<button id="${t}-tab" type="button" role="tab" aria-controls="${t}"
          aria-selected="${a === 0}" tabindex="${a ? -1 : 0}">${e}</button>`).join("")}
      </div>
      ${$t.map((t, e) => `<div id="${t.id}" role="tabpanel" aria-labelledby="${t.id}-tab" tabindex="0"${e ? " hidden" : ""}>
        ${ue(t, !1)}${ue(t, !0)}
      </div>`).join("")}
    </div>
  </section>`;
function Go(t) {
  const e = $t.map(({ id: o }) => t.querySelector(`#${o}-tab`)), a = $t.map(({ id: o }) => t.querySelector(`#${o}`)), s = Ae(e, a);
  return (o) => {
    const n = o === "results" ? 0 : $t.findIndex(({ id: r }) => r === o);
    n >= 0 && s(n);
  };
}
const Yt = (t, e = 0, a = 1) => Math.max(e, Math.min(a, t)), Ko = (t) => {
  const e = Yt(t);
  return e * e * (3 - 2 * e);
};
function Uo(t) {
  var g;
  const e = matchMedia("(prefers-reduced-motion: reduce)"), a = /* @__PURE__ */ new Map();
  let s = 0, o = 0, n = 0;
  function r(p) {
    s = 0;
    const y = o ? Math.min(0.08, (p - o) / 1e3) : 0;
    if (o && p - o < 32 && !c()) {
      s = requestAnimationFrame(r);
      return;
    }
    o = p, c() || (n += y), a.forEach((m) => {
      m.visible && m.draw(n, c() ? 0 : y);
    }), !c() && [...a.values()].some((m) => m.visible) && (s = requestAnimationFrame(r));
  }
  function c() {
    return e.matches || document.hidden || !i;
  }
  function l() {
    s || (o = 0, s = requestAnimationFrame(r));
  }
  function h() {
    t.dataset.motion = c() ? "paused" : "running", l();
  }
  const i = typeof IntersectionObserver > "u" ? null : new IntersectionObserver((p) => {
    p.forEach((y) => {
      const m = a.get(y.target);
      m && (m.visible = y.isIntersecting);
    }), l();
  }, { rootMargin: "60px 0px" });
  return (g = e.addEventListener) == null || g.call(e, "change", h), document.addEventListener("visibilitychange", h), h(), {
    get reduced() {
      return e.matches || !i;
    },
    get paused() {
      return c();
    },
    refresh: l,
    watch(p, y) {
      a.set(p, { draw: y, visible: !i }), i == null || i.observe(p), y(n, 0);
    }
  };
}
function Yo(t, e) {
  const a = (s) => {
    const o = Math.sin(s * 127.1 + 311.7) * 43758.5453;
    return o - Math.floor(o);
  };
  ["context", "results"].forEach((s) => {
    const o = t.querySelector(`#${s} .section-head`), n = document.createElement("canvas");
    n.width = 360, n.height = 240, n.className = "particle-glyph", n.setAttribute("aria-hidden", "true"), o.append(n), o.classList.add("has-glyph");
    const r = document.createElement("canvas");
    r.width = 60, r.height = 40;
    const c = r.getContext("2d");
    c.strokeStyle = "#fff", c.fillStyle = "#fff", c.lineWidth = 2, [10, 23, 36, 49].forEach((y, m) => c.fillRect(y, 32 - (m + 1) * 6, 6, (m + 1) * 6)), c.fillRect(7, 34, 50, 1);
    const l = c.getImageData(0, 0, 60, 40).data, h = [];
    for (let y = 0; y < 40; y++) for (let m = 0; m < 60; m++) {
      if (l[(y * 60 + m) * 4 + 3] < 100) continue;
      const v = y * 60 + m, M = Math.sqrt(-2 * Math.log(Math.max(1e-4, a(v + 1)))) * 90, A = a(v + 2) * Math.PI * 2;
      h.push({ x: m * 6, y: y * 6, x0: 180 + Math.cos(A) * M, y0: 120 + Math.sin(A) * M, delay: a(v + 3) * 0.24 });
    }
    const i = n.getContext("2d"), g = getComputedStyle(o).getPropertyValue("--ink").trim() || "#eef0ff";
    let p = 0;
    e.watch(o, (y, m) => {
      const v = n.getBoundingClientRect().top, M = e.reduced ? 1 : Yt((innerHeight * 0.95 - v) / Math.max(1, innerHeight * 0.6));
      p += (M - p) * (m ? 1 - Math.exp(-m / 0.14) : 1), i.clearRect(0, 0, 360, 240), i.fillStyle = g;
      for (let A = 0; A < 180; A++) {
        const w = a(A + Math.floor(y * 2) * 53);
        w < 0.65 || (i.globalAlpha = (0.08 + w * 0.1) * (1 - p * 0.6), i.fillRect(Math.floor(a(A) * 60) * 6, Math.floor(a(A + 9) * 40) * 6, 3, 3));
      }
      h.forEach((A, w) => {
        const k = Ko((p - A.delay) / (1 - A.delay)), O = A.x0 + (A.x - A.x0) * k, S = A.y0 + (A.y - A.y0) * k;
        i.fillStyle = w % 11 === 0 ? "#0f9d87" : g, i.globalAlpha = 0.35 + k * 0.6, i.fillRect(O, S, 1.5 + k * 2, 1.5 + k * 2), k > 0 && k < 0.95 && (i.strokeStyle = "#0f9d87", i.globalAlpha = 0.1 * Math.sin(k * Math.PI), i.beginPath(), i.moveTo(A.x0, A.y0), i.lineTo(O, S), i.stroke());
      }), i.globalAlpha = 1, n.dataset.progress = p.toFixed(2);
    });
  });
}
function Zo(t, e) {
  if (typeof IntersectionObserver > "u") return;
  const a = new IntersectionObserver((s) => s.forEach((o) => {
    o.isIntersecting && (o.target.classList.add("is-revealed"), a.unobserve(o.target), o.target.matches(".results") && o.target.querySelectorAll("dd").forEach((n) => {
      const r = n.textContent, c = r.match(/^([−+]?)(\d+(?:\.\d+)?)(.*)$/);
      if (!c || r.includes("→") || e.reduced || e.paused) return;
      const l = performance.now(), h = c[2].includes(".") ? 1 : 0;
      function i(g) {
        const p = e.paused ? 1 : Yt((g - l) / 1100);
        n.textContent = c[1] + (Number(c[2]) * (1 - Math.pow(1 - p, 3))).toFixed(h) + c[3], p < 1 ? requestAnimationFrame(i) : n.textContent = r;
      }
      requestAnimationFrame(i);
    }));
  }), { threshold: 0.16 });
  t.querySelectorAll(".section-head h2, .results").forEach((s) => {
    if (s.matches("h2")) {
      const o = document.createElement("span");
      o.className = "reveal-line";
      const n = document.createElement("span");
      n.append(...s.childNodes), o.append(n), s.append(o);
    }
    s.classList.add("scroll-reveal"), a.observe(s);
  });
}
function _o(t) {
  const e = Uo(t);
  Yo(t, e), Zo(t, e);
}
function Xo(t) {
  if (typeof IntersectionObserver > "u" || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const e = [
    [".method-process", "rise"],
    [".experiment-workspace", "rise"],
    [".simulation-results", "rise"],
    [".paper-results", "rise"],
    [".citation", "rise"],
    [".footer", "rise"]
  ], a = new IntersectionObserver((s) => s.forEach((o) => {
    o.isIntersecting && (o.target.classList.add("is-in"), a.unobserve(o.target));
  }), { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });
  for (const [s, o] of e)
    t.querySelectorAll(s).forEach((n, r) => {
      var c;
      n.getBoundingClientRect().top < innerHeight || (n.classList.add("enter", `enter-${o}`), (c = n.parentElement) != null && c.classList.contains("grid") && n.style.setProperty("--enter-delay", `${r * 90}ms`), a.observe(n));
    });
}
const st = document.querySelector("#app");
if (!st) throw new Error("Missing #app root element.");
const Qo = {
  tokens: { label: "Input tokens", values: [20.1, 4.3], unit: "M", reduction: "78.6%" },
  latency: { label: "Latency", values: [81.7, 20.2], unit: " min", reduction: "75.3%" }
};
st.innerHTML = `
  <section class="shell section" id="glance" aria-labelledby="glance-title">
    ${Mt("glance", "At a Glance", "From multimodal history to a <em>compact decision state.</em>")}
    ${ao}
  </section>
  <section class="shell section section-tint" id="method" aria-labelledby="method-title">
    ${Mt("method", "Method", "How SKIM <em>scores and selects</em> records.")}
    ${Le}
  </section>
  ${No}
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
  ${Do}
  <section class="shell section citation" id="citation" aria-labelledby="citation-title">
    <h2 id="citation-title">BibTeX</h2>
    <p>Camera-ready citation pending.</p>
  </section>
  <footer class="shell footer"><a class="wordmark" href="#top">SKIM<span>.</span></a><a href="#top">Back to top ↑</a></footer>
`;
_o(st);
ro();
no(st);
Te(st);
Xo(st);
const Jo = st.querySelector("#comparison");
function Ee(t) {
  const { label: e, values: a, unit: s, reduction: o } = Qo[t];
  Jo.innerHTML = `
    <p class="chart-summary"><strong>${o} lower</strong> <span>${e.toLowerCase()} with SKIM</span></p>
    ${a.map((n, r) => `
      <div class="bar-row">
        <span>${r === 0 ? "Full History" : "SKIM"}</span><strong>${n.toFixed(1)}${s}</strong>
        <div class="track" aria-hidden="true"><div class="bar ${r === 1 ? "skim-bar" : ""}" style="width:${n / Math.max(...a) * 100}%"></div></div>
      </div>`).join("")}`;
}
const pe = st.querySelectorAll("[data-metric]");
pe.forEach((t) => t.addEventListener("click", () => {
  pe.forEach((e) => e.setAttribute("aria-pressed", String(e === t))), Ee(t.dataset.metric === "latency" ? "latency" : "tokens");
}));
const ta = Bo(st, Zt), ea = Go(st);
Ee("tokens");
function Zt() {
  var s, o;
  const t = location.hash.slice(1);
  ta(t), ea(t);
  const e = document.getElementById(t);
  if (!e || !(st != null && st.contains(e))) return;
  const a = e.closest(".replay-information-dialog");
  a && !a.open && ((o = (s = a.parentElement) == null ? void 0 : s.querySelector("[data-information-open]")) == null || o.click());
  for (let n = e.parentElement; n && n !== st; n = n.parentElement)
    n instanceof HTMLDetailsElement && (n.open = !0);
  requestAnimationFrame(() => e.scrollIntoView({ behavior: "instant" }));
}
Zt();
window.addEventListener("hashchange", Zt);
