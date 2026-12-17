const Ve = (e) => Math.round((e - 43.9) * 60), jt = (e) => Math.floor(e / 60) + ":" + String(Math.floor(e % 60)).padStart(2, "0"), ze = [
  { at: 43.9, label: "History" },
  { at: 61.2, label: "Score" },
  { at: 74, label: "Select" },
  { at: 84.8, label: "Render" },
  { at: 96.7, label: "Retention" },
  { at: 104.4, label: "Feedback" }
], Nt = `
  <div class="method-film" data-method-film>
    <div class="mf-chapters" role="group" aria-label="Animation chapters">
      ${ze.map(({ at: e, label: t }, o) => `<button type="button" data-film-chapter="${o}" title="${t} · ${jt(Ve(e) / 60)}"><span>0${o + 1}</span>${t}</button>`).join("")}
    </div>
    <div class="mf-player" role="region" aria-label="SKIM Method animation">
      <div class="mf-stage">
        <div class="mf-window">
          <video data-film-video playsinline muted preload="none" width="1920" height="1080"
            poster="./assets/method-robot/method-poster.jpg" src="./assets/method-robot/method-animation.mp4"></video>
        </div>
        <div class="mf-error" role="alert" hidden>Video unavailable.</div>
      </div>
    </div>
  </div>`;
function Vt(e) {
  var A;
  const t = e.querySelector("[data-method-film]"), o = ($) => t.querySelector($), n = o(".mf-window"), a = o("video"), s = [...t.querySelectorAll("[data-film-chapter]")], r = matchMedia("(prefers-reduced-motion: reduce)"), l = (A = navigator.connection) == null ? void 0 : A.saveData;
  let c = -1, h = 0, i = null, b = !1, m = !r.matches && !l;
  const v = ($, T, F) => Math.max(T, Math.min($, F)), p = () => i ?? v(Math.floor(a.currentTime * 60 + 1e-3), 0, 4135);
  function f() {
    const $ = p(), T = ze.reduce((F, I, V) => $ >= Ve(I.at) ? V : F, 0);
    c !== T && (c = T, s.forEach((F, I) => I === c ? F.setAttribute("aria-current", "step") : F.removeAttribute("aria-current")));
  }
  function x() {
    cancelAnimationFrame(h);
    const $ = () => {
      f(), a.paused || (h = requestAnimationFrame($));
    };
    $();
  }
  function w($) {
    i = v(Math.round($), 0, 4135), a.readyState >= 1 ? (a.currentTime = i / 60, i = null) : a.preload === "none" && (a.preload = "auto", a.load()), f();
  }
  async function S() {
    a.ended && w(0), m = !1;
    try {
      await a.play();
    } catch {
      x();
    }
  }
  a.addEventListener("loadedmetadata", () => {
    i !== null && w(i), o(".mf-error").hidden = !0;
  }), a.addEventListener("error", () => {
    o(".mf-error").hidden = !1;
  });
  for (const $ of ["play", "pause", "ended"]) a.addEventListener($, x);
  a.addEventListener("seeked", f), s.forEach(($, T) => $.onclick = () => {
    w(Ve(ze[T].at)), S();
  });
  function q() {
    document.hidden || !b ? a.paused || (m = !0, a.pause()) : m && S();
  }
  "IntersectionObserver" in window && (new IntersectionObserver(([$]) => {
    b = $.intersectionRatio >= 0.5 || $.intersectionRect.height >= innerHeight * 0.65, q();
  }, { threshold: [0, 0.25, 0.5, 0.75, 1] }).observe(n), document.addEventListener("visibilitychange", q)), x();
}
const bt = "./assets/method-source/", C = {
  presentation: "http://schemas.openxmlformats.org/presentationml/2006/main",
  drawing: "http://schemas.openxmlformats.org/drawingml/2006/main",
  relationships: "http://schemas.openxmlformats.org/officeDocument/2006/relationships",
  packageRelationships: "http://schemas.openxmlformats.org/package/2006/relationships",
  chart: "http://schemas.openxmlformats.org/drawingml/2006/chart"
}, _ = (e) => e / 12700, zt = "http://www.w3.org/2000/svg", fe = {};
function Y(e, t = {}) {
  const o = document.createElementNS(zt, e);
  for (const [n, a] of Object.entries(t)) o.setAttribute(n, String(a));
  return o;
}
function z(e, t, o) {
  if (!e) return null;
  for (const n of Array.from(e.children))
    if (n.namespaceURI === t && n.localName === o) return n;
  return null;
}
function X(e, t, o) {
  return (e == null ? void 0 : e.getElementsByTagNameNS(t, o).item(0)) ?? null;
}
function G(e, t, o = 0) {
  const n = e == null ? void 0 : e.getAttribute(t);
  if (n == null || n === "") return o;
  const a = Number(n);
  return Number.isFinite(a) ? a : o;
}
function Wt(e) {
  return Array.from(e.children).filter((t) => t.namespaceURI === C.presentation);
}
function Dt(e, t) {
  let o = null;
  if (t === "group") o = z(e, C.presentation, "grpSpPr");
  else {
    if (t === "frame") return z(e, C.presentation, "xfrm");
    o = z(e, C.presentation, "spPr");
  }
  return z(o, C.drawing, "xfrm");
}
function Gt(e) {
  const t = z(e, C.drawing, "off") ?? z(e, C.presentation, "off"), o = z(e, C.drawing, "ext") ?? z(e, C.presentation, "ext");
  return {
    x: _(G(t, "x")),
    y: _(G(t, "y")),
    width: _(G(o, "cx")),
    height: _(G(o, "cy"))
  };
}
function Kt(e) {
  const t = z(e, C.presentation, {
    sp: "nvSpPr",
    pic: "nvPicPr",
    cxnSp: "nvCxnSpPr",
    grpSp: "nvGrpSpPr",
    graphicFrame: "nvGraphicFramePr"
  }[e.localName] ?? "nvSpPr");
  return z(t, C.presentation, "cNvPr");
}
function Ut(e) {
  const t = X(e, C.drawing, "clrScheme");
  for (const o of Array.from((t == null ? void 0 : t.children) ?? [])) {
    const n = o.firstElementChild;
    fe[o.localName] = (n == null ? void 0 : n.getAttribute("lastClr")) || (n == null ? void 0 : n.getAttribute("val")) || "000000";
  }
  Object.assign(fe, { tx1: fe.dk1, tx2: fe.dk2, bg1: fe.lt1, bg2: fe.lt2 });
}
function We(e) {
  const t = (e == null ? void 0 : e.getAttribute("val")) ?? "", o = ((e == null ? void 0 : e.localName) === "schemeClr" ? fe[t] : t) || "000000", n = [0, 2, 4].map((h) => parseInt(o.slice(h, h + 2), 16) / 255), a = (h, i) => G(z(e, C.drawing, h), "val", i * 1e5) / 1e5, s = (Math.min(...n) + Math.max(...n)) / 2, r = Math.max(0, Math.min(1, s * a("lumMod", 1) + a("lumOff", 0))), l = Math.min(r, 1 - r) / (Math.min(s, 1 - s) || 1);
  return { color: "#" + n.map((h) => {
    const i = Number.isFinite(h) ? r + l * (h - s) : 0;
    return Math.round(255 * Math.max(0, Math.min(1, i))).toString(16).padStart(2, "0");
  }).join(""), opacity: a("alpha", 1) };
}
function ye(e) {
  const t = z(e, C.drawing, "solidFill");
  if (!t) return null;
  const o = Array.from(t.children).find((n) => n.namespaceURI === C.drawing) ?? null;
  return We(o);
}
function Qe(e, t, o) {
  var l;
  const n = { fill: "none", stroke: "none" };
  if (!e) return n;
  const a = ye(e);
  a && (n.fill = a.color, a.opacity < 1 && (n["fill-opacity"] = String(a.opacity)));
  const s = z(e, C.drawing, "gradFill");
  if (s) {
    const c = `ppt-gradient-${o}`, h = z(s, C.drawing, "lin"), i = G(h, "ang") / 6e4 * Math.PI / 180, b = Math.cos(i) * 0.5, m = Math.sin(i) * 0.5, v = Y("linearGradient", {
      id: c,
      x1: `${50 - b * 100}%`,
      y1: `${50 - m * 100}%`,
      x2: `${50 + b * 100}%`,
      y2: `${50 + m * 100}%`
    }), p = z(s, C.drawing, "gsLst");
    for (const f of Array.from((p == null ? void 0 : p.children) ?? []).sort((x, w) => G(x, "pos") - G(w, "pos"))) {
      const x = G(f, "pos") / 1e3, w = Array.from(f.children).find((q) => q.namespaceURI === C.drawing) ?? null, S = We(w);
      v.append(Y("stop", { offset: `${x}%`, "stop-color": S.color, "stop-opacity": S.opacity }));
    }
    t.append(v), n.fill = `url(#${c})`;
  }
  const r = z(e, C.drawing, "ln");
  if (r) {
    const c = z(r, C.drawing, "noFill"), h = X(e.parentElement, C.drawing, "lnRef"), i = ye(r) ?? (!c && h && We(h.firstElementChild));
    if (i) {
      n.stroke = i.color, n["stroke-width"] = String(_(G(r, "w", 9525))), n["stroke-linecap"] = r.getAttribute("cap") === "rnd" ? "round" : "butt", n["stroke-linejoin"] = "round", i.opacity < 1 && (n["stroke-opacity"] = String(i.opacity));
      const b = (l = z(r, C.drawing, "prstDash")) == null ? void 0 : l.getAttribute("val");
      if (b && b !== "solid") {
        const m = Number(n["stroke-width"]);
        n["stroke-dasharray"] = b === "sysDash" ? `${3 * m} ${m}` : `${4 * m} ${3 * m}`;
      }
    } else c && (n.stroke = "none");
  }
  return n;
}
function yt(e, t, o, n, a) {
  const s = (T, F, I) => {
    const V = a * T, E = t + a * (F - t);
    return [V, E, 2 * (1 - a) * V + a * a * (e - n), E * (1 - a) + a * (F + a * (I - F))];
  }, [r, l, c, h] = s(0.24 * e, 0.16 * o, o / 2), [i, b, m, v] = s(0.31 * e, 1.14 * o, 1.5 * o), p = Math.atan2((o - t) * (1 - a), 0.275 * e * (1 - a) + (e - n - 0.275 * e) * a), f = Math.cos(p), x = Math.sin(p), w = Math.sqrt(a), S = n * Math.tan(Math.PI / 30), q = (c + m) / 2, A = (h + v) / 2 + S * a, $ = (o + S) * w;
  return `M0 ${t} Q${r} ${l} ${c} ${h} L${q + x * $} ${A - f * $} ${q + f * n * w} ${A + x * n * w} ${q - x * $} ${A + f * $} ${m} ${v} Q${i} ${b} 0 ${t}Z`;
}
function Yt(e, t, o) {
  const n = z(z(e, C.presentation, "spPr"), C.drawing, "prstGeom"), a = (n == null ? void 0 : n.getAttribute("prst")) ?? "rect", { width: s, height: r } = t, l = Math.min(s, r), c = (i, b) => {
    var v, p;
    const m = Array.from(((v = z(n, C.drawing, "avLst")) == null ? void 0 : v.children) ?? []).find((f) => f.getAttribute("name") === i);
    return m ? Number((p = m.getAttribute("fmla")) == null ? void 0 : p.split(" ")[1]) / 1e5 : b;
  }, h = (i) => Y("path", { d: i, ...o });
  if (a === "line") return Y("line", { x1: 0, y1: 0, x2: s, y2: r, ...o });
  if (a === "ellipse") return Y("ellipse", { cx: s / 2, cy: r / 2, rx: s / 2, ry: r / 2, ...o });
  if (a === "downArrow") {
    const i = s * (1 - c("adj1", 0.5)) / 2, b = Math.max(0, r - l * c("adj2", 0.5));
    return h(`M${i} 0 H${s - i} V${b} H${s} L${s / 2} ${r} 0 ${b} H${i}Z`);
  }
  if (a === "plus") {
    const i = l * c("adj", 0.25);
    return h(`M${i} 0H${s - i}V${i}H${s}V${r - i}H${s - i}V${r}H${i}V${r - i}H0V${i}H${i}Z`);
  }
  if (a === "swooshArrow") {
    const i = l * c("adj1", 0.25), b = l * c("adj2", 0.25), m = h(yt(s, r, i, b, 1));
    return m.setAttribute("data-swoosh", [s, r, i, b].join(" ")), m;
  }
  if (a === "round2SameRect") {
    const i = l * c("adj1", 0.16667);
    return h(`M0 ${r}V${i}A${i} ${i} 0 0 1 ${i} 0H${s - i}A${i} ${i} 0 0 1 ${s} ${i}V${r}Z`);
  }
  return Y("rect", { width: s, height: r, rx: a === "roundRect" ? l * c("adj", 0.16667) : 0, ...o });
}
function Zt(e, t) {
  const o = G(e, "rot") / 6e4, n = (e == null ? void 0 : e.getAttribute("flipH")) === "1" ? -1 : 1, a = (e == null ? void 0 : e.getAttribute("flipV")) === "1" ? -1 : 1, s = t.width / 2, r = t.height / 2;
  return `translate(${t.x} ${t.y}) translate(${s} ${r}) rotate(${o}) scale(${n} ${a}) translate(${-s} ${-r})`;
}
function _t(e, t) {
  const o = z(e, C.drawing, "chOff"), n = z(e, C.drawing, "chExt"), a = n && _(G(n, "cx")) ? t.width / _(G(n, "cx")) : 1, s = n && _(G(n, "cy")) ? t.height / _(G(n, "cy")) : 1, r = G(e, "rot") / 6e4, l = (e == null ? void 0 : e.getAttribute("flipH")) === "1" ? -1 : 1, c = (e == null ? void 0 : e.getAttribute("flipV")) === "1" ? -1 : 1, h = t.width / 2, i = t.height / 2;
  return `translate(${t.x} ${t.y}) translate(${h} ${i}) rotate(${r}) scale(${l} ${c}) translate(${-h} ${-i}) scale(${a} ${s}) translate(${-_(G(o, "x"))} ${-_(G(o, "y"))})`;
}
function Xt({ x: e, y: t, width: o, height: n }, a) {
  const s = e + o / 2, r = t + n / 2;
  return ["572", "546", "749", "570", "4", "3"].includes(a) ? "paper" : s < 390 ? "task" : r > 730 ? s < 1464 ? "request" : "agent" : s > 1464 ? "cost" : s < 761 ? r < 395 ? "early-history" : "early-selection" : r < 395 ? "late-history" : "late-selection";
}
function vt(e, t) {
  const o = z(z(e, C.drawing, "effectLst"), C.drawing, "outerShdw");
  if (!o) return "";
  const n = _(G(o, "blurRad")) / 2, a = _(G(o, "dist")), s = G(o, "dir"), r = s / 6e4 * Math.PI / 180, l = G(X(o, C.drawing, "alpha"), "val", 4e4) / 1e5, c = "ppt-shadow-" + [n, a, s, l].join("-").replaceAll(".", "_");
  if (!t.querySelector("#" + c)) {
    const h = Y("filter", {
      id: c,
      x: "-36%",
      y: "-65%",
      width: "172%",
      height: "230%",
      "color-interpolation-filters": "sRGB"
    });
    h.append(Y("feDropShadow", {
      dx: a * Math.cos(r),
      dy: a * Math.sin(r),
      stdDeviation: n,
      "flood-color": "#000",
      "flood-opacity": l
    })), t.append(h);
  }
  return "url(#" + c + ")";
}
const $t = '"Comic Sans MS", "Chalkboard SE", "Comic Neue", "Trebuchet MS", sans-serif', Qt = {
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
  return Array.from(t).reduce((o, n) => {
    var a;
    return o + (((a = Qt[n]) == null ? void 0 : a[e.bold ? 1 : 0]) ?? 540);
  }, 0) * e.size / 1e3;
}
function Jt(e, t) {
  const o = [[]];
  let n = 0;
  for (const a of e) {
    const s = Number.isFinite(t) ? a.value.split(new RegExp("(?<=\\s|-)", "u")) : [a.value];
    for (const r of s) {
      n && n + Ee(a, r.trimEnd()) > t + 0.4 && r.trim() && (o.push([]), n = 0);
      const l = o.at(-1), c = l.at(-1);
      c && c.bold === a.bold && c.size === a.size && c.color === a.color && c.shadow === a.shadow ? c.value += r : l.push({ ...a, value: r }), n += Ee(a, r);
    }
  }
  return o.filter((a) => a.length);
}
function ea(e, t, o, n, a, s) {
  var q, A, $, T;
  const r = z(e, C.presentation, "txBody");
  if (!r || !X(r, C.drawing, "t")) return;
  const l = z(r, C.drawing, "bodyPr"), c = z(r, C.drawing, "lstStyle"), h = z(c, C.drawing, "lvl1pPr") ?? z(c, C.drawing, "defPPr"), i = ((q = X(e, C.drawing, "prstGeom")) == null ? void 0 : q.getAttribute("prst")) === "ellipse", b = Y("g", { class: "method-source-text", transform: `scale(${1 / a} ${1 / s})` }), m = o.width * a, v = o.height * s, p = _(G(l, "lIns", 91440)), f = _(G(l, "rIns", 91440)), x = _(G(l, "tIns", 45720)), w = (l == null ? void 0 : l.getAttribute("wrap")) === "square" ? m - p - f : 1 / 0;
  let S = x;
  for (const F of Array.from(r.children).filter((I) => I.localName === "p")) {
    const I = z(F, C.drawing, "pPr"), V = z(I, C.drawing, "defRPr") ?? z(h, C.drawing, "defRPr"), E = (I == null ? void 0 : I.getAttribute("algn")) ?? (h == null ? void 0 : h.getAttribute("algn")) ?? "l", O = G(X(z(I, C.drawing, "lnSpc"), C.drawing, "spcPct"), "val", 1e5) / 1e5, P = [[]];
    for (const M of Array.from(F.children)) {
      if (M.localName === "br") {
        P.push([]);
        continue;
      }
      const B = (A = z(M, C.drawing, "t")) == null ? void 0 : A.textContent;
      if (!B) continue;
      const d = z(M, C.drawing, "rPr"), k = {
        value: B,
        size: G(d, "sz", G(V, "sz", 1880)) / 100,
        bold: ((d == null ? void 0 : d.getAttribute("b")) ?? (V == null ? void 0 : V.getAttribute("b"))) === "1",
        color: (($ = ye(d)) == null ? void 0 : $.color) ?? ((T = ye(V)) == null ? void 0 : T.color) ?? (i ? "#fff" : "#000"),
        shadow: vt(d, n)
      }, y = P.at(-1).at(-1);
      y && y.size === k.size && y.bold === k.bold && y.color === k.color && y.shadow === k.shadow ? y.value += B : P.at(-1).push(k);
    }
    for (const M of P.flatMap((B) => Jt(B, w))) {
      const B = Math.max(...M.map((g) => g.size)), d = B * 1.2 * O, k = M.reduce((g, N) => g + Ee(N), 0);
      let y = E === "ctr" ? (m - k) / 2 : E === "r" ? m - f - k : p;
      const L = i ? v / 2 + B * 0.345 : S + B * (0.955 + (O - 1) * 0.72);
      for (const g of M) {
        const N = Ee(g);
        if (g.value.trim()) {
          const j = Y("text", {
            x: y,
            y: L,
            "font-family": $t,
            "font-size": g.size,
            "font-weight": g.bold ? "bold" : "normal",
            "xml:space": "preserve",
            fill: g.color,
            textLength: N,
            lengthAdjust: "spacingAndGlyphs"
          });
          g.shadow && j.setAttribute("filter", g.shadow), j.textContent = g.value, b.append(j);
        }
        y += N;
      }
      S += d;
    }
  }
  t.append(b);
}
function ta(e, t, o, n, a) {
  var A, $, T;
  const s = X(t, C.drawing, "blip"), r = (s == null ? void 0 : s.getAttributeNS(C.relationships, "embed")) ?? ((A = t.getElementsByTagNameNS("*", "svgBlip")[0]) == null ? void 0 : A.getAttributeNS(C.relationships, "embed")), l = ($ = e.relationships.get(r ?? "")) == null ? void 0 : $.split("/").at(-1);
  if (!l) throw new Error("Missing slide image " + a);
  const c = z(t, C.presentation, "spPr"), h = (T = X(c, C.drawing, "camera")) == null ? void 0 : T.getAttribute("prst"), i = Y("g", { class: "method-photo" }), { width: b, height: m } = n;
  if (h === "isometricRightUp") {
    const F = Math.SQRT1_2, I = Math.sqrt(1 / 6), V = Math.sqrt(2 / 3);
    i.dataset.projection = h, i.setAttribute(
      "transform",
      `matrix(${F} ${-I} 0 ${V} ${b * (1 - F) / 2} ${(m * (1 - V) + b * I) / 2})`
    );
  }
  const v = X(t, C.drawing, "srcRect"), p = (F) => G(v, F) / 1e5, f = b / (1 - p("l") - p("r")), x = m / (1 - p("t") - p("b")), w = G(z(s, C.drawing, "alphaModFix"), "amt", 1e5) / 1e5, S = Y("image", {
    href: bt + "media/" + l,
    preserveAspectRatio: "none",
    x: -f * p("l"),
    y: -x * p("t"),
    width: f,
    height: x,
    opacity: w
  });
  if (v) {
    const F = Y("clipPath", { id: "ppt-crop-" + a });
    F.append(Y("rect", { width: b, height: m })), e.defs.append(F), S.setAttribute("clip-path", "url(#ppt-crop-" + a + ")");
  }
  const q = Qe(c, e.defs, a);
  q.fill !== "none" && i.append(Y("rect", { width: b, height: m, fill: q.fill })), i.append(S), q.stroke !== "none" && i.append(Y("rect", { width: b, height: m, ...q, fill: "none", class: "method-photo-edge" })), o.append(i), e.pictures.set(a, { ...n, group: o, projection: i, image: S });
}
function aa(e, t, o, n, a) {
  const s = z(e, C.presentation, "spPr"), r = Qe(s, t.defs, a), l = X(s, C.drawing, "tailEnd");
  let c = 0;
  if ((l == null ? void 0 : l.getAttribute("type")) === "triangle") {
    c = 3 * Number(r["stroke-width"]);
    const i = Y("marker", {
      id: "ppt-tip-" + a,
      markerWidth: 3,
      markerHeight: 3,
      refX: 0,
      refY: 1.5,
      orient: "auto"
    });
    i.append(Y("path", { d: "M0 0L3 1.5L0 3Z", fill: r.stroke })), t.defs.append(i), r["marker-end"] = "url(#ppt-tip-" + a + ")";
  }
  const h = 1 - c / Math.max(1, Math.hypot(n.width, n.height));
  o.append(Y("line", { x1: 0, y1: 0, x2: n.width * h, y2: n.height * h, ...r }));
}
function oa(e, t, o, n) {
  var V, E, O, P;
  const a = (V = X(e, C.chart, "chart")) == null ? void 0 : V.getAttributeNS(C.relationships, "id"), s = (E = t.relationships.get(a ?? "")) == null ? void 0 : E.split("/").at(-1), r = t.charts.get(s ?? "");
  if (!r) throw new Error("Missing chart data");
  const l = X(r, C.chart, "ser"), c = Array.from(z(l, C.chart, "val").getElementsByTagNameNS(C.chart, "v"), (M) => Number(M.textContent)), h = Array.from(l.getElementsByTagNameNS(C.chart, "dPt"), (M) => {
    var B;
    return ((B = ye(z(M, C.chart, "spPr"))) == null ? void 0 : B.color) ?? "#a9cdeb";
  }), i = Math.max(...c) < 30 ? 5 : 20, b = Math.ceil(Math.max(...c) / i) * i, m = G(X(r, C.chart, "gapWidth"), "val") / 100, v = X(r, C.chart, "manualLayout"), p = (M) => G(z(v, C.chart, M), "val"), f = 33.3, x = n.height * p("y"), w = n.height * p("h"), S = Math.min(n.width * p("w"), n.width - f - 1.8), q = S / c.length, A = q / (1 + m), $ = X(r, C.chart, "valAx"), T = X(z($, C.chart, "majorGridlines"), C.drawing, "ln"), F = X($, C.drawing, "defRPr"), I = G(F, "sz", 1400) / 100;
  for (let M = 0; M <= b; M += i) {
    const B = x + w * (1 - M / b);
    o.append(Y("line", {
      x1: f,
      x2: f + S,
      y1: B,
      y2: B,
      stroke: ((O = ye(T)) == null ? void 0 : O.color) ?? "#d9d9d9",
      "stroke-width": _(G(T, "w", 9525))
    }));
    const d = Y("text", {
      x: f - 14,
      y: B + I * 0.32,
      "text-anchor": "end",
      fill: ((P = ye(F)) == null ? void 0 : P.color) ?? "#595959",
      "font-size": I,
      "font-family": $t
    });
    d.textContent = String(M), o.append(d);
  }
  c.forEach((M, B) => {
    const d = w * M / b;
    o.append(Y("rect", {
      class: "method-bar",
      "data-value": M,
      fill: h[B],
      x: f + (B + 0.5) * q - A / 2,
      y: x + w - d,
      width: A,
      height: d
    }));
  });
}
function kt(e, t, o, n, a = 1, s = 1) {
  for (const r of Wt(e)) {
    const l = r.localName;
    if (!["sp", "pic", "cxnSp", "grpSp", "graphicFrame"].includes(l)) continue;
    const c = Kt(r), h = c.getAttribute("id"), i = l === "grpSp", b = Dt(r, i ? "group" : l === "graphicFrame" ? "frame" : "shape"), m = Gt(b), v = n ?? Xt(m, h), p = Y("g", {
      "data-source-id": h,
      "data-source-type": l,
      "data-source-name": c.getAttribute("name") || l,
      "data-region": v,
      transform: i ? _t(b, m) : Zt(b, m)
    }), f = z(r, C.presentation, "spPr"), x = vt(f, o.defs);
    if (x && p.setAttribute("filter", x), i) {
      const w = z(b, C.drawing, "chExt");
      kt(r, p, o, v, a * m.width / _(G(w, "cx")), s * m.height / _(G(w, "cy")));
    } else if (l === "pic") ta(o, r, p, m, h);
    else if (l === "graphicFrame") oa(r, o, p, m);
    else if (l === "cxnSp") aa(r, o, p, m, h);
    else {
      const w = Qe(f, o.defs, h);
      (w.fill !== "none" || w.stroke !== "none") && p.append(Yt(r, m, w)), ea(r, p, m, o.defs, a, s);
    }
    t.append(p);
  }
}
function na(e) {
  const t = /* @__PURE__ */ new Map();
  for (const o of Array.from(e.getElementsByTagNameNS(C.packageRelationships, "Relationship"))) {
    const n = o.getAttribute("Id"), a = o.getAttribute("Target");
    n && a && t.set(n, a);
  }
  return t;
}
function sa(e) {
  const t = new DOMParser().parseFromString(e, "application/xml");
  if (t.getElementsByTagName("parsererror").length) throw new Error("The PowerPoint source XML could not be read.");
  return t;
}
async function ra(e) {
  const t = await fetch(e);
  if (!t.ok) throw new Error(`Could not load ${e} (${t.status}).`);
  return t.text();
}
async function ia(e) {
  const [t, o, n, a, s, r] = await Promise.all([
    "slides/slide1.xml",
    "slides/_rels/slide1.xml.rels",
    "presentation.xml",
    "theme/theme1.xml",
    "charts/chart1.xml",
    "charts/chart2.xml"
  ].map((x) => ra(bt + x).then(sa)));
  Ut(a);
  const l = X(n, C.presentation, "sldSz"), c = _(G(l, "cx")), h = _(G(l, "cy")), i = {
    relationships: na(o),
    pictures: /* @__PURE__ */ new Map(),
    defs: Y("defs"),
    charts: /* @__PURE__ */ new Map([["chart1.xml", s], ["chart2.xml", r]])
  }, b = X(t, C.presentation, "spTree");
  if (!b || !c || !h) throw new Error("Invalid PowerPoint slide");
  e.setAttribute("viewBox", `0 0 ${c} ${h}`), e.setAttribute("width", String(c)), e.setAttribute("height", String(h));
  const m = Y("g", { class: "method-slide" });
  kt(b, m, i);
  const v = Y("clipPath", { id: "method-window" }), p = Y("rect", { width: c, height: h });
  v.append(p), i.defs.append(v);
  const f = Y("g", { "clip-path": "url(#method-window)" });
  return f.append(m), e.replaceChildren(i.defs, f), { width: c, height: h, layer: m, crop: p, pictures: i.pictures };
}
const oe = 0.55, J = 8.85, ee = 10.25, re = 18.55, Ie = re + 1.76, le = 23, wt = [["Overview", 0], ["Early", oe + 0.35], ["Late", ee + 0.35], ["Cost", re + 0.38]], St = "M3 1.5 14 8 3 14.5Z", la = "M3 2h3.5v12H3zM9.5 2H13v12H9.5z", xt = "M9 4H4V9M15 4H20V9M4 15V20H9M20 15V20H15", ca = "M5 5L19 19M5 19L19 5", da = `
  <div class="method-figure" id="method-figure">
    <figure class="method-reader" aria-label="SKIM framework">
      <p class="method-loading" role="status">Loading figure…</p>
      <svg class="method-scene" role="img" aria-label="Early and late in the task, SKIM selects images, text, actions and memories. A stable prefix, selected history and the current observation go to the agent for its next action. The charts compare input tokens and latency." focusable="false"></svg>
      <figcaption class="method-toolbar">
        <button type="button" data-figure-play disabled>
          <svg aria-hidden="true" viewBox="0 0 16 16"><path d="${St}"/></svg><span>Play</span>
        </button>
        <div class="chapters" role="group" aria-label="Task stage">
          ${wt.map(([e], t) => `<button type="button" aria-pressed="${t === 0}" disabled>${e}</button>`).join("")}
        </div>
        <label class="scrub">
          <input type="range" min="0" max="${le}" step="0.01" value="0" aria-label="Playback position in seconds" disabled>
          <span>0:00 / 0:${le}</span>
        </label>
        <div class="figure-stage" role="status" aria-atomic="true"><b>SKIM</b><span> · Overview</span></div>
        <button type="button" data-figure-expand aria-label="Expand figure" disabled>
          <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="${xt}"/></svg>
        </button>
      </figcaption>
      <svg class="method-focus" aria-hidden="true">
        <defs><clipPath id="sc-window"><rect/></clipPath></defs>
        <use href="#sc-figure" clip-path="url(#sc-window)"/>
      </svg>
    </figure>
    <dialog class="method-dialog" aria-label="Expanded SKIM figure"></dialog>
  </div>`;
function ua(e, t, o) {
  const n = e.layer.parentElement;
  n.id = "sc-figure";
  const a = t.querySelector("rect"), s = (d) => Math.min(1, Math.max(0, d)), r = (d, k, y) => {
    const L = s((d - k) / (y - k));
    return L * L * (3 - 2 * L);
  }, l = (d, k, y, L, g) => r(d, k, y) * (1 - r(d, L, g)), c = (d, k, y) => d + (k - d) * y, h = [], i = (d, k, y) => {
    const L = Y(k, y);
    return d.append(L), L;
  }, b = i(n, "g", { "aria-hidden": "true", "pointer-events": "none" }), m = i(n, "g", { "aria-hidden": "true", "pointer-events": "none" }), v = (d, k) => {
    const y = s(k).toFixed(3);
    d.getAttribute("opacity") !== y && d.setAttribute("opacity", y);
  }, p = "#117560", f = "#c02943", x = "#226b9d", w = "#983b88", S = (d) => 0.81 * l(d, oe, oe + 0.38, le - 0.65, le - 0.05), q = (d) => e.layer.querySelector('[data-source-id="' + d + '"]'), A = ([d, k, y, L], g = 0) => ({ x: d - g, y: k - g, width: y + g * 2, height: L + g * 2 });
  function $(d, k) {
    const y = i(b, "rect", { ...A(d), fill: "white" });
    h.push((L) => v(y, S(L) * (1 - k(L))));
  }
  function T(d, k, y = p, L = 3, g = 5, N = 12) {
    const j = i(m, "rect", { ...A(d, L), rx: N, fill: "none", stroke: y, "stroke-width": g });
    h.push((H) => v(j, k(H)));
  }
  function F(d, k, y, L) {
    const g = i(m, "g", { fill: L }), N = i(g, "path", { d, fill: "none", stroke: L, "stroke-width": 5.5, "stroke-linecap": "round", pathLength: 1, "stroke-dasharray": "1 1" }), j = i(g, "circle", { r: 8.5, stroke: "white", "stroke-width": 2.5 }), H = N.getTotalLength();
    h.push((W) => {
      const K = l(W, k - 0.04, k + 0.1, y, y + 0.32);
      if (v(g, o.matches ? 0 : K), !K || o.matches) return;
      const Z = r(W, k, y);
      N.setAttribute("stroke-dashoffset", String(1 - Z));
      const U = N.getPointAtLength(H * Z);
      j.setAttribute("cx", String(U.x)), j.setAttribute("cy", String(U.y));
    });
  }
  function I(d, k, y, L) {
    const g = e.pictures.get(String(d)), N = e.pictures.get(String(k)), j = i(m, "g", {}), H = g.projection.cloneNode(!0);
    H.querySelector("image").setAttribute("opacity", String(1));
    const W = H.querySelector(".method-photo-edge") || i(H, "rect", { fill: "none", width: g.width, height: g.height });
    W.setAttribute("stroke", p), W.setAttribute("stroke-width", String(4)), j.append(H), h.push((K) => {
      v(N.group, 1 - 0.92 * l(K, oe, oe + 0.4, L - 0.24, L));
      const Z = l(K, y - 0.22, y + 0.04, L - 0.1, L + 0.08);
      if (v(j, o.matches ? 0 : Z), !Z || o.matches) return;
      const U = r(K, y, L), u = c(g.width, N.width, U), R = c(g.height, N.height, U), D = 1 - 0.36 * Math.sin(Math.PI * U), Q = c(g.x, N.x, U) + u * (1 - D) / 2, ae = c(g.y, N.y, U) + R * (1 - D) / 2;
      j.setAttribute("transform", "translate(" + Q + " " + ae + ") scale(" + u * D / g.width + " " + R * D / g.height + ")");
    });
  }
  function V({ from: d, to: k, at: y, dest: L }, g) {
    const [N, j, H, W] = y, [K, Z, U, u] = L, R = d.map(q), D = k.map(q), Q = i(m, "g", {}), ae = i(Q, "rect", { rx: 5, fill: "#e2f6eb", stroke: p, "stroke-width": 3 }), te = i(Q, "g", {});
    R.forEach((ce) => te.append(ce.cloneNode(!0)));
    const de = te.getBBox(), pe = Math.min(1, (H - 9) / de.width, (W - 5) / de.height), he = (H - de.width * pe) / 2 - de.x * pe, Le = (W - de.height * pe) / 2 - de.y * pe;
    te.setAttribute("transform", "translate(" + he + " " + Le + ") scale(" + pe + ")");
    const se = g + 0.95;
    h.push((ce) => {
      const tt = l(ce, g - 0.42, g - 0.17, se + 0.07, se + 0.39), Ot = r(ce, se - 0.2, se + 0.03), Ft = l(ce, g - 0.42, g - 0.17, g + 0.2, g + 0.53);
      if (R.forEach((Te) => v(Te, 1 - Ft)), D.forEach((Te) => v(Te, 1 - l(ce, oe, oe + 0.38, se - 0.2, se + 0.03))), v(Q, tt), !tt) return;
      const Me = o.matches ? +(ce > se - 0.16) : r(ce, g, se), Ce = 1 - 0.19 * Math.sin(Me * Math.PI), at = o.matches ? Me : r(ce, se - 0.31, se), ot = c(H, U, at), nt = c(W, u, at), Bt = c(N + H / 2, K + U / 2, Me), Ht = c(j + W / 2, Z + u / 2, Me);
      Q.setAttribute("transform", "translate(" + (Bt - Ce * ot / 2) + " " + (Ht - Ce * nt / 2) + ") scale(" + Ce + ")"), ae.setAttribute("width", String(ot)), ae.setAttribute("height", String(nt)), ae.setAttribute("fill-opacity", String(1 - 0.9 * Ot)), v(te, 1 - r(ce, se - 0.32, se - 0.1));
    });
  }
  const E = [
    {
      start: oe,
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
      start: ee,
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
  ], O = (d) => (k) => Math.max(d(k - oe), d(k - ee)), P = (d, k) => l(d, k, k + 0.36, 8.08, 8.48);
  $([85, 90, 291, 43], (d) => 1 - r(d, re - 0.3, re + 0.2)), $([747, 94, 27, 44], (d) => l(d, J, J + 0.35, ee, ee + 0.35)), $([747, 138, 26, 584], (d) => 0.12), $([88, 336, 286, 51], (d) => l(d, J - 0.15, J + 0.16, J + 0.56, J + 0.95)), $([88, 387, 286, 203], (d) => l(d, J + 0.05, J + 0.47, ee - 0.1, ee + 0.28)), T([91, 391, 279, 195], (d) => l(d, J + 0.05, J + 0.47, ee - 0.1, ee + 0.28)), $([88, 590, 286, 51], (d) => l(d, J + 0.61, J + 0.98, ee, ee + 0.32)), F("M230 340 V382", J - 0.13, J + 0.39, f), F("M230 595 V637", J + 0.87, ee + 0.11, f);
  for (const { start: d, taskY: k, x: y, w: L, center: g, images: N, records: j, skipped: H, route: W } of E) {
    const K = (u) => (R) => u(R - d), Z = K((u) => P(u, 0));
    $([88, k - 4, 286, 203], Z), T([91, k, 279, 195], Z), $([y - 1, 91, L + 1, 45], Z), $([y - 1, 136, L + 1, 259], K((u) => P(u, 0) * (1 - 0.7 * r(u, 2.2, 3.72)))), T([y, 100, L, 294], K((u) => l(u, 0, 0.36, 1.34, 1.94))), $([y - 1, 395, L + 1, 60], K((u) => l(u, 1, 1.35, 3.46, 4.1))), T([g - 97, 408, 194, 34], K((u) => l(u, 1.1, 1.43, 2.98, 3.54)), f, 2, 4, 10), $([y - 1, 455, L + 1, 269], K((u) => P(u, 1.99) * (1 - 0.36 * r(u, 5.32, 6.16)))), T([y, 457, L, 264], K((u) => l(u, 3.19, 3.57, 4.19, 4.68))), N.forEach(([u, R], D) => {
      const Q = d + 1.68 + D * 0.185;
      I(u, R, Q, Q + 1.05);
    });
    const U = H.map(q);
    h.push((u) => {
      const R = 1 - 0.84 * l(u - d, 1.24, 1.69, 3.27, 3.9);
      U.forEach((D) => v(D, R));
    }), j.forEach((u) => V(u, d + u.delay)), F(W, d + 4.08, d + 4.95, x), F("M1466 765 H1535", d + 5.92, d + 6.42, w), F("M1626 786 V805", d + 6.6, d + 7.06, w);
  }
  $([390, 724, 1075, 34], O((d) => P(d, 4.03))), $([390, 758, 326, 95], O((d) => P(d, 3.78))), $([716, 758, 49, 95], O((d) => P(d, 4.28))), $([765, 758, 308, 95], O((d) => P(d, 4.57))), $([1073, 758, 50, 95], O((d) => P(d, 4.99))), $([1123, 758, 342, 95], O((d) => P(d, 5.17)));
  for (const [d, k, y] of [[400, 305, 3.78], [774, 289, 4.57], [1134, 317, 5.17]])
    T([d, 764, k, 62], O((L) => l(L, y, y + 0.31, y + 0.64, y + 1)), x, 2, 5, 10);
  T([391, 742, 1071, 107], O((d) => l(d, 5.56, 5.91, 6.22, 6.62)), x, 1, 4), $([1465, 736, 70, 57], O((d) => P(d, 5.84))), $([1535, 736, 189, 52], O((d) => P(d, 6.15))), $([1535, 788, 189, 15], O((d) => P(d, 6.53))), $([1535, 803, 189, 55], O((d) => P(d, 6.85))), T([1538, 744, 175, 41], O((d) => l(d, 6.12, 6.44, 6.72, 7)), w), T([1538, 806, 174, 40], O((d) => l(d, 6.86, 7.17, 8.08, 8.42)), p), $([1476, 90, 303, 81], (d) => r(d, re, re + 0.34)), $([1476, 443, 303, 9], (d) => r(d, re, re + 0.34));
  for (const [d, k, y, L] of [[175, re, 63, 453], [456, Ie, 459, 466]]) {
    $([1476, d - 4, 303, 272], (U) => r(U, k, k + 0.42)), T([1484, d, 283, 262], (U) => l(U, k, k + 0.41, k + 1.53, k + 1.9), p, 3, 4);
    const g = q(y).querySelector("[data-swoosh]"), N = q(L), [j, H, W, K] = g.getAttribute("data-swoosh").split(" ").map(Number);
    let Z = 1;
    h.push((U) => {
      const u = 1 - r(U, oe, oe + 0.38), R = U < k ? 1 : r(U, k + 0.3, k + 1.23), D = Math.max(u, r(U, k + 0.32, k + 0.52));
      v(g, D), v(N, Math.max(u, r(U, k + 1.23, k + 1.43)));
      const Q = o.matches ? 1 : R;
      Z !== Q && (g.setAttribute("d", yt(j, H, W, K, Q)), Z = Q);
    });
  }
  function M(d) {
    if (d < oe || d >= le - 0.35) return ["SKIM", "Overview", 0];
    if (d >= re) return ["Task cost", d < Ie ? "Input Tokens" : "Wall-Clock Latency", 3];
    if (d >= J && d < ee) return ["Mid", "Task progress", -1];
    const k = d >= ee, y = d - (k ? ee : oe), L = y < 1.1 ? "Full History" : y < 3.22 ? "SKIM Select" : y < 3.78 ? "SKIM Context" : y < 4.57 ? "Stable Prefix" : y < 5.17 ? "Selected History" : y < 6.12 ? "Current Observation" : y < 6.86 ? "Agent" : "Next Action";
    return [k ? "Late" : "Early", L, k ? 2 : 1];
  }
  function B(d, k) {
    const y = d >= oe && d < le - 0.35;
    if (t.hasAttribute("data-active") !== y && t.toggleAttribute("data-active", y), !y || !k) return;
    let L;
    if (d >= re) L = [1473, d < Ie ? 162 : 444, 308, 286];
    else if (d >= J && d < ee) L = [75, 378, 312, 223];
    else {
      const { x: N, w: j, start: H } = E[d >= ee ? 1 : 0], W = d - H;
      if (W < 3.86) {
        const K = o.matches ? +(W >= 2.5) : r(W, 1.55, 3.25);
        L = [N - 10, 90 + K * 324, j + 20, 322];
      } else W < 6.09 ? L = [379 + 378 * (o.matches ? +(W >= 5.16) : r(W, 4.15, 5.69)), 717, 712, 142] : L = [1464, 729, 266, 134];
    }
    const g = L.join(" ");
    if (t.getAttribute("viewBox") !== g) {
      t.setAttribute("viewBox", g);
      for (const [N, j] of Object.entries(A(L))) a.setAttribute(N, String(j));
    }
  }
  return {
    magnify: B,
    draw(d, k) {
      return h.forEach((y) => y(d)), B(d, k), M(d);
    }
  };
}
const st = (e) => "0:" + String(Math.floor(e)).padStart(2, "0");
function pa(e) {
  const t = e.querySelector("#method-figure"), o = t.querySelector("figure"), n = o.querySelector(".method-scene"), a = o.querySelector(".method-loading"), s = matchMedia("(prefers-reduced-motion: reduce)");
  ia(n).then((r) => {
    const l = ua(r, o.querySelector(".method-focus"), s), c = o.querySelector("[data-figure-play]"), h = o.querySelectorAll(".chapters button"), i = o.querySelector(".scrub input"), b = o.querySelector(".scrub span"), m = o.querySelector(".figure-stage b"), v = o.querySelector(".figure-stage span"), p = o.querySelector("[data-figure-expand]"), f = t.querySelector("dialog");
    let x = 0, w = 0, S = 0, q = !1, A = !1, $ = o.clientWidth <= 710, T = !0, F = 0;
    function I() {
      const [M, B, d] = l.draw(x, $);
      i.value = x.toFixed(2);
      const k = st(x) + " / " + st(le);
      b.textContent !== k && (b.textContent = k), m.textContent !== M && (m.textContent = M), v.textContent !== " · " + B && (v.textContent = " · " + B), F !== d && (h.forEach((y, L) => y.setAttribute("aria-pressed", String(L === d))), F = d);
    }
    function V(M) {
      !q || !o.isConnected || (w && (x = Math.min(le, x + (M - w) / 1e3)), w = M, I(), x >= le ? (T = !1, E(!1)) : S = requestAnimationFrame(V));
    }
    function E(M) {
      cancelAnimationFrame(S), w = 0, q = M, c.querySelector("span").textContent = M ? "Pause" : x >= le ? "Replay" : "Play", c.querySelector("path").setAttribute("d", M ? la : St), M && !document.hidden && (S = requestAnimationFrame(V));
    }
    function O(M, B) {
      T = B, x = M, I(), E(B);
    }
    function P() {
      const M = A && !document.hidden && !s.matches && e.dataset.motion !== "paused";
      E(T && M);
    }
    c.addEventListener("click", () => O(x >= le ? 0 : x, !q)), h.forEach((M, B) => M.addEventListener("click", () => O(wt[B][1], B !== 0))), i.addEventListener("input", () => O(i.valueAsNumber, !1)), p.addEventListener("click", () => {
      if (f.open) {
        f.close();
        return;
      }
      t.style.minHeight = t.offsetHeight + "px", f.append(o), f.showModal(), p.setAttribute("aria-label", "Close expanded figure"), p.querySelector("path").setAttribute("d", ca), p.focus({ preventScroll: !0 });
    }), f.addEventListener("close", () => {
      t.prepend(o), t.style.removeProperty("min-height"), p.setAttribute("aria-label", "Expand figure"), p.querySelector("path").setAttribute("d", xt), p.focus({ preventScroll: !0 });
    }), new ResizeObserver(([M]) => {
      $ = M.contentRect.width <= 710, l.magnify(x, $);
    }).observe(o), "IntersectionObserver" in window && new IntersectionObserver(([d]) => {
      if (d.intersectionRatio >= 0.6) A = !0;
      else if (d.intersectionRatio < 0.1) A = !1;
      else return;
      P();
    }, { threshold: [0, 0.1, 0.6], rootMargin: "-70px 0px 0px" }).observe(o), document.addEventListener("visibilitychange", P), new MutationObserver(P).observe(e, { attributes: !0, attributeFilter: ["data-motion"] }), a.hidden = !0, o.querySelectorAll("button,input").forEach((M) => M.removeAttribute("disabled")), I();
  }).catch((r) => {
    a.textContent = "The figure could not load. Reload the page to try again.", console.error(r);
  });
}
function Re(e, t, o, n) {
  return `<header class="section-head">
    <p class="eyebrow">${t}</p>
    <h2 id="${e}-title">${o}</h2>
  </header>`;
}
function ha() {
  const e = document.querySelector(".section-nav"), t = [...e.querySelectorAll("a")].map((s) => ({
    link: s,
    target: document.getElementById(s.hash.slice(1))
  })), o = document.querySelector("#paper-abstract");
  let n;
  function a() {
    const s = t[0].target.getBoundingClientRect().top > 1;
    if (e.hidden !== s && (e.hidden = s), s) return;
    const r = Math.min(116, innerHeight * 0.25);
    let l = t[0];
    for (const c of t) {
      if (c.target.getBoundingClientRect().top > r) break;
      l = c;
    }
    scrollY + innerHeight >= document.documentElement.scrollHeight - 2 && (location.hash === "#results" && document.getElementById("results").getBoundingClientRect().top >= -1 || (l = t[t.length - 1])), n !== l.link && (n == null || n.removeAttribute("aria-current"), n = l.link, n.setAttribute("aria-current", "location"));
  }
  e.querySelector('a[href="#paper-abstract"]').addEventListener("click", () => {
    o.open = !0;
  }), window.addEventListener("scroll", a, { passive: !0 }), window.addEventListener("resize", a), window.addEventListener("hashchange", a), new ResizeObserver(a).observe(document.body), a();
}
const me = (e) => {
  const t = Math.floor(e * 10 + 1e-3);
  return `${Math.floor(t / 600)}:${(t % 600 / 10).toFixed(1).padStart(4, "0")}`;
}, ue = matchMedia("(prefers-reduced-motion: reduce)");
function Mt(e, t, o, n) {
  if (typeof IntersectionObserver > "u") return;
  let a = !1, s = !1;
  const r = new IntersectionObserver((c) => {
    a = c.some((h) => h.isIntersecting && h.intersectionRatio >= 0.35), l();
  }, { threshold: 0.35, rootMargin: "-70px 0px 0px" });
  function l() {
    s || !a || document.hidden || e.closest("[hidden]") || o.disabled || o.getAttribute("aria-pressed") === "true" || t.some((c) => c.readyState < 1 || c.error) || ue.matches || (s = !0, r.disconnect(), n());
  }
  t.forEach((c) => {
    c.addEventListener("loadedmetadata", l), c.addEventListener("play", () => {
      s = !0, r.disconnect();
    }, { once: !0 });
  }), document.addEventListener("visibilitychange", l), ue.addEventListener("change", l), r.observe(t[0]);
}
const At = `
  <div class="replay-video-retry" data-video-retry hidden>
    <p class="replay-note" role="status">A recording could not load.</p>
    <button class="button" type="button">Reload video</button>
  </div>`;
function qt(e, t, o) {
  const n = e.querySelector("[data-video-retry]");
  function a() {
    n.hidden = !t.some((s) => s.error);
  }
  t.forEach((s) => {
    s.addEventListener("error", () => {
      o(), a();
    }), s.addEventListener("loadedmetadata", a);
  }), n.querySelector("button").addEventListener("click", () => {
    o();
    const s = String(Date.now());
    for (const r of t.filter((l) => l.error)) {
      const l = new URL(r.src);
      l.searchParams.set("reload", s), r.preload = "metadata", r.src = l.href;
    }
    a();
  }), a();
}
const De = 208, Ge = 122, ma = 65, fa = 48, be = 8, ga = Array.from(
  { length: Math.ceil(Ge / be) },
  (e, t) => Array.from({ length: De / be }, (o, n) => {
    const a = n * be, s = t * be, r = (t * 37 + n * 17) % 43 / 42;
    return {
      x: a,
      y: s,
      height: Math.min(be, Ge - s),
      delay: (1 - a / De) * 0.26 + r * 0.18,
      driftX: 12 + r * 51,
      driftY: -14 - (t * 19 + n * 29) % 34,
      spark: (t * 3 + n * 7) % 13 === 0
    };
  })
).flat();
function rt(e, t, o) {
  const n = e.getContext("2d");
  n.clearRect(0, 0, e.width, e.height), n.fillStyle = "#7fe9d6";
  const a = (t instanceof HTMLImageElement ? t.naturalWidth : t.width) / De, s = (t instanceof HTMLImageElement ? t.naturalHeight : t.height) / Ge;
  for (const r of ga) {
    const l = Math.max(0, (o - r.delay) / (1 - r.delay)), c = l * (0.55 + l * 0.45), h = Math.round(ma + r.x + r.driftX * c), i = Math.round(fa + r.y + r.driftY * c), b = 1 - 0.7 * l;
    n.globalAlpha = 1 - l, n.drawImage(t, r.x * a, r.y * s, be * a, r.height * s, h, i, Math.ceil(be * b), Math.ceil(r.height * b)), r.spark && l > 0.06 && (n.globalAlpha = (1 - l) * 0.55, n.fillRect(h, i, Math.ceil(4 * b), Math.ceil(4 * b)));
  }
  n.globalAlpha = 1;
}
const it = { pending: "Not yet observed", kept: "Included in model input", dropped: "Not included in model input", current: "Latest step, included in model input" };
function ba(e, t, o, n) {
  return `<section class="memory-flow-method" aria-labelledby="replay-memory-${o}">
    <header><h4 id="replay-memory-${o}">${t}</h4><span class="memory-flow-budget"></span><span class="memory-flow-count"></span></header>
    <div class="memory-flow-board" data-phase="timeline">
      <ol class="memory-flow-grid" aria-label="Sampled visual observations in step order">${e.steps.map((a) => `<li class="memory-flow-record" data-state="pending">
        <div class="memory-flow-slot"><img src="${n(a)}" width="208" height="122" alt=""><canvas width="338" height="218" aria-hidden="true" hidden></canvas></div>
        <span class="replay-memory-label">Step ${a}</span></li>`).join("")}</ol>
      <div class="memory-flow-stack" aria-hidden="true" hidden><div class="memory-flow-deck"></div></div>
    </div></section>`;
}
function ya(e, t) {
  const o = e.querySelector(".memory-flow-board"), n = e.querySelector(".memory-flow-stack"), a = e.querySelector(".memory-flow-deck"), s = e.querySelector(".memory-flow-count"), r = e.querySelector(".memory-flow-budget"), l = [...e.querySelectorAll(".memory-flow-record")].map((m) => ({ element: m, image: m.querySelector("img"), canvas: m.querySelector("canvas"), state: "pending" }));
  let c = -1, h = !1, i = 0;
  function b() {
    cancelAnimationFrame(i), l.forEach(({ element: m, canvas: v }) => {
      v.hidden = !0, m.classList.remove("is-dissolving");
    });
  }
  return (m, v, p, f, x, w) => {
    if (c === m && h === f && !w) return;
    b();
    const S = o.getBoundingClientRect();
    x && (x = S.bottom > 0 && S.top < innerHeight);
    const q = t.requests[m - 1], A = [], $ = [];
    if (l.forEach((T, F) => {
      const I = t.steps[F], V = (q == null ? void 0 : q.states[F]) ?? "pending", E = V === "kept" && I === v && !f ? "current" : V;
      E === "dropped" && (T.state === "kept" || T.state === "current") && T.image.naturalWidth && A.push(T), (E === "kept" || E === "current") && $.push(T), T.state = E, T.element.dataset.state = E, T.element.setAttribute("aria-label", `Step ${I} · ${it[E]}`), T.element.title = it[E];
    }), r.textContent = p === void 0 ? "—" : `${p.toLocaleString("en-US")} input tokens`, s.textContent = q ? `${q.images} / ${q.candidates} images sent · ${$.length} / ${l.length} sample cards included` : "Waiting for first request", n.hidden = !f || !$.length, f && $.length && !h) {
      const T = a.getBoundingClientRect();
      a.replaceChildren(...$.map(({ image: F }, I) => {
        const V = document.createElement("img");
        V.className = "memory-flow-layer", V.src = F.src, V.alt = "";
        const E = I - ($.length - 1) / 2;
        if (V.style.setProperty("--pile-layer", String($.length - I)), V.style.setProperty("--pile-rest", `translate(${E * 7}px, ${E * 3}px) rotate(${E * 2}deg)`), x && T.width) {
          const O = F.getBoundingClientRect();
          V.style.setProperty("--pile-start", `translate(${O.left - T.left}px, ${O.top - T.top}px) scale(${O.width / T.width})`), V.style.setProperty("--pile-delay", `${I * 35}ms`), V.classList.add("memory-flow-layer-in");
        }
        return V;
      }));
    } else f || a.replaceChildren();
    if (o.dataset.phase = n.hidden ? "timeline" : "stack", x && !f && m > c && A.length) {
      const T = performance.now();
      for (const { element: I, canvas: V, image: E } of A)
        I.classList.add("is-dissolving"), rt(V, E, 0), V.hidden = !1;
      const F = (I) => {
        const V = (I - T) / 520;
        if (V >= 1) {
          b();
          return;
        }
        for (const { canvas: E, image: O } of A) rt(E, O, V);
        i = requestAnimationFrame(F);
      };
      i = requestAnimationFrame(F);
    }
    c = m, h = f;
  };
}
const Ke = {
  input: "Input tokens",
  cached: "Cached tokens",
  latency: "Request Latency"
}, ke = [
  { name: "Full History", color: "var(--full)" },
  { name: "SKIM", color: "var(--skim)" }
], Et = { time: 0, requests: 0, input: 0, cached: 0, latency: 0 };
function Ue(e, t = !1) {
  const o = t ? Math.floor(e * 10 + 1e-3) / 10 : Math.floor(e);
  return `${Math.floor(o / 60)}:${(o % 60).toFixed(t ? 1 : 0).padStart(t ? 4 : 2, "0")}`;
}
function va(e, t) {
  let o = Et;
  return e.map((n, a) => o = {
    time: t[a],
    requests: a + 1,
    input: o.input + (n.input ?? 0),
    cached: o.cached + (n.cached ?? 0),
    latency: o.latency + (n.latency ?? 0)
  });
}
function $a(e, t) {
  for (let o = e.length - 1; o >= 0; o--)
    if (e[o].time <= t + 1e-3) return e[o];
  return Et;
}
const ka = new Intl.NumberFormat("en", { notation: "compact", maximumFractionDigits: 1 }), wa = new Intl.NumberFormat("en", { notation: "compact", maximumFractionDigits: 2 });
function Sa(e) {
  const t = e.slice(1).map((a, s) => (a.y - e[s].y) / (a.x - e[s].x)), o = e.map((a, s) => {
    const r = t[s - 1], l = t[s];
    return s ? s === t.length ? r : r * l > 0 ? 2 * r * l / (r + l) : 0 : l;
  });
  let n = `M${e[0].x} ${e[0].y}`;
  for (let a = 1; a < e.length; a++) {
    const s = e[a - 1], r = e[a], l = (r.x - s.x) / 3;
    n += `C${s.x + l} ${s.y + l * o[a - 1]} ${r.x - l} ${r.y - l * o[a]} ${r.x} ${r.y}`;
  }
  return n;
}
function Rt(e, t, o, n = "real") {
  const a = n === "simulation", s = Math.max(...t.map((p) => p.cuts.length)), r = t.map(({ cuts: p, points: f }) => p.map((x) => $a(f, x))), l = e.closest(".experiment-panel").id;
  e.innerHTML = `
    <div class="robot-plot-head">
      <div role="group" aria-label="Chart metric">
        ${Object.entries(Ke).map(([p, f]) => `<button type="button" data-log-metric="${p}" aria-pressed="${p === "input"}">${f}</button>`).join("")}
      </div>
      <span data-difference hidden></span>
    </div>
    <svg role="img"></svg>
    <div class="robot-axis">Task progress · ${o === "Steps" ? "steps completed" : "objects handled"}</div>`;
  const c = e.querySelector("svg"), h = e.querySelector("[data-difference]"), i = [...e.querySelectorAll("button")];
  let b = "input", m = [0, 0];
  function v() {
    const p = c.clientWidth;
    if (!p) return;
    const f = p < 455, x = f ? 37 : 46, w = p - 12, S = c.clientHeight - 25, q = r.map((g) => [0, ...g.map((N) => N[b])]), A = Math.max(...q.map((g) => g.at(-1))), $ = a ? b === "latency" ? 10 : 1e4 : b === "latency" ? 60 : 1e5, T = Math.max(1, Math.ceil(A / (3 * $))) * 3 * $, F = (g) => x + g / s * (w - x), I = (g) => S - g / T * (S - 25), V = (g) => b !== "latency" ? (a && g < 1e6 ? ka : wa).format(g) : !a && g >= 60 ? `${+(g / 60).toFixed(1)}m` : `${+g.toFixed(1)}s`, E = (g, N, j, H = "middle") => `<text x="${g}" y="${N}" text-anchor="${H}">${j}</text>`;
    let O = "";
    for (let g = 0; g <= 3; g++) {
      const N = g * T / 3;
      O += `<path d="M${x} ${I(N)}H${w}" stroke="var(--line)" opacity="${g ? 0.55 : 1}"/>`, O += E(x - 6, I(N) + 4, V(N), "end");
    }
    const P = f && s > (a ? 9 : 6) ? s === 12 ? 2 : 3 : 1;
    for (let g = 0; g <= s; g++)
      g !== s && g % P || (O += E(F(g), S + 18, String(g)));
    const M = Math.min(...m), [B, d] = q.map((g) => g[M]);
    if (h.hidden = M === 0 || B === 0, h.hidden)
      h.textContent = "";
    else {
      const g = Math.round(1e3 * (d / B - 1)) / 10, N = o === "Steps" ? `step ${M}` : o === "Placed" ? `${M} placed` : `${M}/${s} ${o.toLowerCase()}`;
      h.innerHTML = `<strong>${g > 0 ? "+" : ""}${g.toFixed(1)}%</strong> at ${N}`, h.style.color = g < 0 ? "var(--signal)" : "var(--ink)", a || (O += `<path d="M${F(M)} ${I(B)}V${I(d)}" stroke="var(--muted)" stroke-dasharray="3 3"/>`);
    }
    const k = q.map((g, N) => {
      const { color: j } = t[N], H = m[N], W = g.slice(0, H + 1).map((R, D) => ({ x: F(D), y: I(R) })), K = Sa(W), Z = `${l}-wash-${N}`;
      O += `<defs><linearGradient id="${Z}" x2="0" y2="1"><stop stop-color="${j}" stop-opacity=".1"/><stop offset="1" stop-color="${j}" stop-opacity="0"/></linearGradient></defs>
        <path d="${K}V${S}H${x}Z" fill="url(#${Z})"/>
        <path d="${K}" stroke="${j}" stroke-width="2.6" fill="none" stroke-linecap="round"/>`, M && M < H && (O += `<circle cx="${F(M)}" cy="${I(g[M])}" r="3" fill="var(--tile)" stroke="${j}" stroke-width="2"/>`);
      const U = N === 0 ? f ? 120 : 144 : 102, u = W[H].x > w - U;
      return { ...W[H], text: `${ke[N].name}  ${V(g[H])}`, color: j, labelWidth: U, alignRight: u };
    }), y = k.map((g, N) => {
      const j = I(q[1 - N][M]);
      if (g.x > k[1 - N].x || g.y <= j) return g.y - 11;
      if (a && g.alignRight) {
        const H = Math.max(0, Math.floor((g.x - g.labelWidth - x) * s / (w - x)));
        return Math.min(S - 5, I(q[N][H]) + 18);
      }
      return g.alignRight && g.y + 30 < S ? g.y + 27 : g.y + 20 < S ? g.y + 17 : j - 11;
    }), L = k[1].y >= k[0].y ? 1 : 0;
    Math.abs(k[0].x - k[1].x) < 160 && Math.abs(y[0] - y[1]) < 17 && (y[1 - L] = Math.max(12, y[L] - 17), y[L] = Math.max(y[L], y[1 - L] + 17)), k.forEach((g, N) => {
      const { alignRight: j } = g;
      O += `<circle cx="${g.x}" cy="${g.y}" r="4.5" fill="${g.color}" stroke="var(--tile)" stroke-width="1.5"/>
        <g fill="${g.color}" font-weight="650">${E(g.x + (j ? -5 : 5), y[N], g.text, j ? "end" : "start")}</g>`;
    }), c.innerHTML = O, c.setAttribute("aria-label", `${Ke[b]} · ${k.map((g) => g.text).join(", ")}`);
  }
  return i.forEach((p) => p.addEventListener("click", () => {
    b = p.dataset.logMetric, i.forEach((f) => f.setAttribute("aria-pressed", String(f === p))), v();
  })), new ResizeObserver(v).observe(c), (p) => {
    p.every((f, x) => f === m[x]) || (m = p, v());
  };
}
const xa = { label: "LIBERO · Fill the basket", title: "Pack the cream cheese and tomato sauce.", eyebrow: "LIBERO-PRO · 10-Task · Task 00 · Agent-as-Policy · Seed 0", chapters: [0, 4, 7.95, 11.95, 15.95, 19.9, 23.9] }, Ma = {
  libero: xa,
  "libero-mug": { label: "LIBERO-PRO · Moka Pot", title: "Moka pot on the stove.", eyebrow: "LIBERO-PRO · 10-Swap · Task 02 · Agent-as-Policy · Seed 1", chapters: [0, 3.05, 6.1, 9.15, 12.2, 15.25, 18.3] },
  "libero-bowl": { label: "LIBERO · Bowl on plate", title: "Move the black bowl from the cabinet.", eyebrow: "LIBERO-PRO · Spatial-Task · Task 07 · Agent-as-Policy · Seed 2", chapters: [0, 2.5, 5.05, 7.6, 10.1, 12.6, 15.15] },
  "libero-drawer": { label: "LIBERO · Top drawer", title: "Store the cream cheese.", eyebrow: "LIBERO-PRO · Goal-Task · Task 03 · Agent-as-Policy · Seed 2", chapters: [0, 3.95, 7.9, 11.9, 15.85, 19.8, 23.75] },
  "libero-pudding": { label: "LIBERO · Pudding in basket", title: "Put away the chocolate pudding.", eyebrow: "LIBERO-PRO · Object-Task · Task 09 · Agent-as-Policy · Seed 1", chapters: [0, 1.2, 2.35, 3.5, 4.7, 5.9, 7.05] },
  "libero-cabinet": { label: "LIBERO · Bowl on cabinet", title: "Place the bowl on top of the drawer unit.", eyebrow: "LIBERO-PRO · Goal-Swap · Task 04 · Agent + VLA · Seed 2", chapters: [0, 2.25, 4.5, 6.8, 9.05, 11.3, 13.55] },
  "robocasa-toast": { label: "RoboCasa · Toast & serve", title: "Toast the bread and serve it.", eyebrow: "RoboCasa · Composite-Seen · Agent-as-Policy · Seed 3", chapters: [0, 17.4, 34.85, 52.3, 69.7, 87.1, 104.55] },
  "robocasa-scrub": { label: "RoboCasa · Cutting board", title: "Scrub the cutting board.", eyebrow: "RoboCasa · Composite-Seen · Agent-as-Policy · Seed 5", chapters: [0, 18.8, 37.55, 56.3, 75.1, 93.9, 112.65] },
  "robocasa-microwave": { label: "RoboCasa · Microwave", title: "Start the microwave.", eyebrow: "RoboCasa · Atomic · Agent-as-Policy · Seed 1", chapters: [0, 3.15, 6.35, 9.5, 12.65, 15.85, 19] },
  "robocasa-fridge": { label: "RoboCasa365 · Fridge Door", title: "Close the fridge door.", eyebrow: "RoboCasa365 · Atomic · Agent-as-Policy · Seed 2", chapters: [0, 4.95, 9.9, 14.85, 19.8, 24.75, 29.7] }
}, ve = ke.map((e) => e.name), Ye = new Intl.NumberFormat("en-US"), lt = (e) => `${e.toFixed(2)} s`, Oe = (e) => e === null ? "Not reported" : Ye.format(e), Fe = (e, t) => e.requests.reduce((o, n) => o + (n[t] ?? 0), 0), Pe = Ma, ct = new URL(import.meta.url).searchParams.get("v"), Aa = ct ? "?v=" + encodeURIComponent(ct) : "";
function qa(e, t) {
  return `./assets/replays/${e}/${t}${Aa}`;
}
async function Pt(e, t) {
  const { eyebrow: o, chapters: n } = Pe[t], a = (u) => qa(t, u), [s, r, l] = await Promise.all(
    ["episode.json", "frame-map.json", "memory.json"].map((u) => fetch(a(u)))
  );
  if (!s.ok || !r.ok || !l.ok) throw new Error("Could not load the local replay data.");
  const c = await s.json(), h = await r.json(), i = await l.json(), b = c.runs.map((u) => h[u.mode]), m = b.map(({ fps: u, endFrames: R }) => R[R.length - 1] / u), v = Math.max(...m), p = c.runs.reduce((u, R) => u + R.requests.length, 0), f = c.runs.map((u) => u.requests.filter((R) => R.input !== null).length), x = c.runs.some((u, R) => f[R] < u.requests.length), w = b.some((u) => u.alignment === "estimated");
  e.innerHTML = `
    <div class="replay-panel">
      <header class="experiment-case-heading">
        <h3 id="${t}-title" data-instruction></h3>
        <button type="button" data-information-open aria-haspopup="dialog" aria-controls="${t}-information">Run details</button>
      </header>
      <div class="experiment-media replay-sim-pair">
        ${c.runs.map((u, R) => `
          <figure style="--run-color:${ke[R].color}">
            <figcaption><strong>${ve[R]}</strong><small><span data-step-count>0</span> / ${u.steps} steps</small></figcaption>
            <div class="replay-frame">
              <video muted playsinline preload="metadata" aria-label="${ve[R]} simulation recording" poster="${a(R === 0 ? "cover.webp" : "nc-cover.webp")}" src="${a(u.mode + ".mp4")}"></video>
              <span class="clip-end" hidden>✓<span> Done</span></span>
            </div>
          </figure>`).join("")}
      </div>
      <div class="replay-scrub">
        <button class="button replay-play" id="${t}-stats-play" type="button" aria-label="播放" aria-pressed="false" disabled></button>
        <input id="${t}-time" type="range" min="0" max="${v}" step="0.05" value="0" aria-label="播放进度" disabled>
        <label for="${t}-time"><output id="${t}-clock">0:00.0 / ${me(v)}</output></label>
      </div>
      <p class="replay-note" data-sync-error role="status" hidden></p>
      ${At}
      <div class="robot-log"></div>
      <dialog class="replay-information-dialog" id="${t}-information" aria-labelledby="${t}-information-title">
      <header class="replay-information-header"><h3 id="${t}-information-title">Run details</h3><button class="button replay-information-close" type="button" data-information-close aria-label="关闭" autofocus><span aria-hidden="true">×</span></button></header>
      <div class="replay-information-content">
      <div>
        <p class="eyebrow">${o}</p>
        ${c.model ? `<p class="replay-note">Model · ${c.model}</p>` : ""}
        <p class="replay-note">${w ? "Video alignment is estimated from the logged motion counts and recording length. " : ""}The chart starts at zero. Step 1 includes setup and step 0 requests. The percentage compares cumulative SKIM usage with Full History at the latest step both runs have completed. Episode totals include every step. Request latency is the sum of model request times. The recordings omit model waiting time.</p>
        ${x ? `<p class="replay-note">Token usage reported: ${c.runs.map((u, R) => `${ve[R]} ${f[R]}/${u.requests.length}`).join(" · ")}. Request latency includes all requests.</p>` : ""}
      </div>
      <div>
      <section class="memory-flow replay-memory" aria-labelledby="${t}-memory-title">
        <header class="memory-flow-header"><h3 id="${t}-memory-title">Memory over time</h3><span class="replay-tag">Synced to playback</span></header>
        <p class="replay-note">Up to 12 sampled image groups per run, labeled by the step where they first appear in the request log. A card stays visible when the current request includes an image from that group. Omitted cards dissolve, and the final request’s retained groups form a stack. Thumbnails use corresponding video stills.</p>
        <ul class="replay-memory-key"><li>◇ Not yet observed</li><li>▣ Included</li><li>▧ Not included</li></ul>
        <div class="memory-flow-methods">${c.runs.map((u, R) => ba(i[u.mode], ve[R], `${t}-${R}`, (D) => a(`${u.mode}-obs-${D}.jpg`))).join("")}</div>
        <p class="replay-note">The token badge shows the current request. The main chart shows cumulative usage.</p>
      </section>
      <div class="replay-head replay-history"><div><p class="eyebrow">Task History</p><h3>Jump to a recorded moment</h3></div><span class="replay-tag">Full History thumbnails · shared video clock</span></div>
      <div class="replay-frames">${n.map((u, R) => `<button type="button" data-chapter="${u}" aria-pressed="${R === 0}" disabled><img width="256" height="256" src="${a("frame-" + u + ".jpg")}" alt="" loading="lazy"><span>${u === 0 ? "Initial scene" : R === n.length - 1 ? "Final scene" : `Checkpoint ${String(R).padStart(2, "0")}`} <b>${Ue(u)}</b></span></button>`).join("")}</div>
      </div>
      <section aria-labelledby="${t}-request-log"><h3 id="${t}-request-log">Request data (${p} rows)</h3><div class="cost-scroll" role="region" aria-label="Request data" tabindex="0">
      <table class="cost-table"><thead><tr>${["Run", "Request", "Latest step", w ? "Estimated video time" : "Video time", "Input tokens", "Cached input", "Output tokens", Ke.latency].map((u) => `<th scope="col">${u}</th>`).join("")}</tr></thead><tbody>${c.runs.map((u, R) => u.requests.map((D, Q) => `<tr><th scope="row">${ve[R]}</th><td>${Q + 1}</td><td>${D.step ?? "—"}</td><td>${D.step === null ? "Setup" : `${(b[R].endFrames[D.step] / b[R].fps).toFixed(2)} s`}</td><td>${Oe(D.input)}</td><td>${Oe(D.cached)}</td><td>${Oe(D.output)}</td><td>${lt(D.latency)}</td></tr>`).join("")).join("")}</tbody></table></div></section>
      <section aria-labelledby="${t}-totals-title"><h3 id="${t}-totals-title">Episode totals</h3>
      <div class="cost-scroll" role="region" aria-label="Episode totals" tabindex="0"><table class="cost-table"><thead><tr><th scope="col">Metric</th>${ve.map((u) => `<th scope="col">${u}</th>`).join("")}</tr></thead><tbody>${[
    ["Task outcome", ...c.runs.map((u) => u.success ? "Success" : "Failure")],
    ["Steps completed", ...c.runs.map((u) => u.steps)],
    ["Model requests", ...c.runs.map((u) => u.requests.length)],
    ["Total input tokens (incl. cached)", ...c.runs.map((u) => Ye.format(Fe(u, "input")))],
    ["Total cached input tokens", ...c.runs.map((u) => Ye.format(Fe(u, "cached")))],
    ["Summed model request latency", ...c.runs.map((u) => lt(Fe(u, "latency")))],
    ...c.runs.every((u) => u.elapsed !== void 0) ? [["Total run elapsed", ...c.runs.map((u) => `${u.elapsed.toFixed(1)} s`)]] : [],
    ["Task wall-clock duration", ...c.runs.map((u) => `${u.duration.toFixed(2)} s`)]
  ].map(([u, R, D]) => `<tr><th scope="row">${u}</th><td>${R}</td><td>${D}</td></tr>`).join("")}</tbody></table></div>
      <p class="replay-note">Both runs start with the same task and seed. Totals reflect each run’s request count and usage per request.</p>
      </section>
      </div>
      </dialog>
    </div>`, e.querySelector("[data-instruction]").textContent = c.task.endsWith(".") ? c.task : c.task + ".";
  const S = [...e.querySelectorAll("video")], q = S[m.indexOf(v)], A = [...e.querySelectorAll("[data-chapter]")], $ = e.querySelector(`#${t}-time`), T = e.querySelector(`#${t}-clock`), F = e.querySelector(`#${t}-stats-play`), I = e.querySelector(".replay-information-dialog"), V = e.querySelector("[data-information-open]"), E = e.querySelector("[data-sync-error]"), O = [...e.querySelectorAll(".replay-memory .memory-flow-method")].map((u, R) => ya(u, i[c.runs[R].mode])), P = b.map((u) => u.endFrames.map((R) => R / u.fps)), M = c.runs.map((u, R) => u.requests.map((D) => D.step === null ? 0 : P[R][D.step])), B = [...e.querySelectorAll("[data-step-count]")], d = [...e.querySelectorAll(".clip-end")], k = Rt(e.querySelector(".robot-log"), c.runs.map((u, R) => ({
    color: ke[R].color,
    cuts: P[R].slice(1),
    points: va(u.requests, M[R])
  })), "Steps", "simulation");
  let y = 0, L = !1, g = 0;
  function N(u = !1, R = !1) {
    $.value = String(y), T.value = `${me(y)} / ${me(v)}`, F.setAttribute("aria-pressed", String(L)), F.setAttribute("aria-label", L ? "暂停" : y >= v ? "重新播放" : "播放");
    const D = n.filter((ae) => ae <= y + 1e-3).length - 1;
    A.forEach((ae, te) => ae.setAttribute("aria-pressed", String(te === D)));
    const Q = P.map((ae) => ae.filter((te) => te <= y + 1e-3).length - 1);
    k(Q), c.runs.forEach((ae, te) => {
      const de = M[te].filter((Le) => Le <= y + 1e-3).length, pe = y >= m[te];
      B[te].textContent = String(Q[te]), d[te].hidden = !pe || !ae.success;
      const he = ae.requests[de - 1];
      O[te](de, (he == null ? void 0 : he.step) ?? null, (he == null ? void 0 : he.input) ?? void 0, pe, u && !ue.matches, R || !u);
    });
  }
  function j() {
    g++, L = !1, S.forEach((u) => u.pause());
  }
  function H(u) {
    j(), y = Math.max(0, Math.min(u, v)), S.forEach((R, D) => {
      R.currentTime = Math.min(y, m[D]);
    }), N(!1, !0);
  }
  function W(u) {
    E.hidden = !1, E.textContent = u;
  }
  function K(u) {
    F.disabled = $.disabled = !u, A.forEach((R) => {
      R.disabled = !u;
    });
  }
  async function Z() {
    if (L) {
      y = q.currentTime, H(y);
      return;
    }
    y >= v ? H(0) : H(y), E.hidden = !0;
    const u = g;
    L = !0, N();
    try {
      await Promise.all(S.map((R, D) => y < m[D] ? R.play() : Promise.resolve()));
    } catch {
      u === g && (j(), N(), W("Playback could not start. Try playing again."));
    }
  }
  F.addEventListener("click", () => {
    Z();
  }), q.addEventListener("timeupdate", () => {
    L && (y = q.currentTime, S.forEach((u, R) => {
      u !== q && (y >= m[R] ? (u.paused || u.pause(), u.currentTime !== m[R] && (u.currentTime = m[R])) : !u.seeking && Math.abs(u.currentTime - y) > 0.15 && (u.currentTime = y));
    }), N(!0));
  }), q.addEventListener("ended", () => {
    L && (j(), y = v, N(!0, !0));
  });
  function U() {
    if (!S.some((u) => u.readyState < 1)) {
      if (S.some((u, R) => Math.abs(u.duration - m[R]) >= 0.05)) {
        W("The recording lengths do not match the local step timings.");
        return;
      }
      E.hidden = !0, K(!0), y > 0 && H(y);
    }
  }
  return S.forEach((u) => u.addEventListener("loadedmetadata", U)), qt(e, S, () => {
    j(), K(!1), E.hidden = !0, N();
  }), $.addEventListener("input", () => H($.valueAsNumber)), A.forEach((u) => u.addEventListener("click", () => H(Number(u.dataset.chapter)))), V.addEventListener("click", () => {
    I.open || (I.showModal(), N(!1, !0));
  }), I.querySelector("[data-information-close]").addEventListener("click", () => I.close()), I.addEventListener("click", (u) => {
    if (u.target !== I) return;
    const R = I.getBoundingClientRect();
    (u.clientX < R.left || u.clientX > R.right || u.clientY < R.top || u.clientY > R.bottom) && I.close();
  }), ue.addEventListener("change", () => {
    ue.matches && L ? H(q.currentTime) : N();
  }), document.addEventListener("visibilitychange", () => {
    document.hidden && L && H(q.currentTime);
  }), N(), U(), Mt(e, S, F, Z), {
    stop: () => {
      L && H(q.currentTime), I.close();
    }
  };
}
const $e = 25;
function Ea(e, t, o) {
  const n = e.querySelector(".experiment-media"), a = [...n.querySelectorAll("video")], s = e.querySelector(".replay-play"), r = e.querySelector(".replay-scrub input"), l = e.querySelector(".replay-scrub output"), c = e.querySelector("[data-playback-error]"), h = a.map((P) => P.parentElement.querySelector(".clip-end")), i = a.map((P) => P.parentElement.querySelector(".recording-speed"));
  let b = a.map(() => 0), m = 1, v = 0, p = !1, f = !1, x = !0, w = !1, S = 0;
  function q(P) {
    return b[P] > 0 && a[P].currentTime >= b[P] - 1e-3;
  }
  function A() {
    const P = b[v], M = Math.min(P, a[v].currentTime), B = b.map((k) => Math.min(k, M));
    r.value = String(M / m), l.value = `${me(M / m)} / ${me($e)}`, r.setAttribute("aria-valuetext", l.value);
    const d = q(v);
    s.setAttribute("aria-pressed", String(p)), s.setAttribute("aria-label", p ? "暂停" : d ? "重新播放" : "播放"), h.forEach((k, y) => {
      k.hidden = !q(y), i[y].hidden = !k.hidden;
    }), t(B);
  }
  function $(P = !1) {
    x = P, S++, p = f = !1, a.forEach((M) => M.pause()), A();
  }
  function T(P) {
    a.forEach((M, B) => {
      M.currentTime = Math.min(P, b[B]);
    }), A();
  }
  async function F() {
    if (s.disabled || p || e.hidden) return;
    x = !0, q(v) && T(0), c.hidden = !0;
    const P = ++S;
    p = !0, A();
    try {
      await Promise.all(a.map((M, B) => q(B) ? void 0 : M.play()));
    } catch {
      if (S !== P) return;
      $(), c.textContent = "Playback could not start. Try playing again.", c.hidden = !1;
    }
  }
  function I(P) {
    s.disabled = r.disabled = !P;
  }
  function V() {
    if (!a.some((P) => P.readyState < 1 || P.error)) {
      if (b = a.map((P) => P.duration), o.some((P, M) => Math.abs(P - b[M]) >= 0.05)) {
        c.textContent = "The recording lengths do not match the timing data.", c.hidden = !1;
        return;
      }
      v = b.indexOf(Math.max(...b)), m = b[v] / $e, a.forEach((P) => {
        P.defaultPlaybackRate = P.playbackRate = m;
      }), r.max = String($e), I(!0), A(), O();
    }
  }
  a.forEach((P, M) => {
    P.addEventListener("loadedmetadata", V), P.addEventListener("timeupdate", () => {
      !p || M !== v || P.seeking || (a.forEach((B, d) => {
        if (M === d || B.seeking) return;
        const k = Math.min(b[d], P.currentTime);
        k >= b[d] && !B.paused && B.pause(), (Math.abs(B.currentTime - k) > 0.1 * m || k === b[d] && !q(d)) && (B.currentTime = k);
      }), A());
    }), P.addEventListener("ended", () => {
      M === v && P.ended && p ? $() : A();
    });
  });
  function E() {
    const P = n.getBoundingClientRect();
    (P.top < 70 || P.bottom > innerHeight) && n.scrollIntoView({ block: "start", behavior: "instant" }), F();
  }
  s.addEventListener("click", () => p ? $() : E()), r.addEventListener("input", () => {
    const P = r.valueAsNumber;
    p && ($(), f = !0), x = !1, T(P * m);
  }), r.addEventListener("change", () => {
    f && !q(v) && F(), f = !1;
  }), qt(e, a, () => {
    $(), I(!1), c.hidden = !0;
  });
  function O() {
    w && !document.hidden && x && !ue.matches && F();
  }
  return typeof IntersectionObserver < "u" && new IntersectionObserver(() => {
    const M = n.getBoundingClientRect(), B = Math.min(innerHeight, M.bottom) - Math.max(70, M.top);
    w = M.height > 0 && B >= 0.35 * M.height, B < 0.1 * M.height && p ? $(!0) : O();
  }, { threshold: [0, 0.1, 0.35], rootMargin: "-70px 0px 0px" }).observe(n), document.addEventListener("visibilitychange", () => {
    document.hidden && p ? $(!0) : O();
  }), ue.addEventListener("change", () => {
    p && ue.matches ? $(!0) : O();
  }), I(!1), V(), () => {
    (p || f) && $(!0);
  };
}
const Ra = "Clear Workspace", Pa = [993.3, 2986.9], La = 50, Be = {
  title: Ra,
  seconds: Pa,
  rate: La
}, Ca = "Arrange Objects", Ta = [1296.066667, 4908.745], Ia = 82, He = {
  title: Ca,
  seconds: Ta,
  rate: Ia
}, Oa = "Organize Tabletop", Fa = [1292.1, 3009.966], Ba = 51, je = {
  title: Oa,
  seconds: Fa,
  rate: Ba
}, Ha = "Sort Bottles", ja = [593.533333, 800.2], Na = 14, dt = {
  title: Ha,
  seconds: ja,
  rate: Na
}, Va = [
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
], xe = {
  "robot-yam-double-bottle": {
    ...dt,
    folder: "bottles",
    robot: "YAM",
    short: "Bottles",
    unit: "Bottles",
    // Charge the return home to the second bottle so the last point covers the whole trial.
    cuts: Va.map((e, t) => [e.cuts[1], dt.seconds[t]])
  },
  "robot-desk": {
    ...je,
    folder: "desktop",
    robot: "AGIBOT G2",
    short: "Tabletop",
    unit: "Items",
    // Cumulative durations of the original robot-desk chapters: marker, tissue, laptop, pen case.
    cuts: [
      [358.333333, 583.333333, 900, je.seconds[0]],
      [500, 1016.666667, 1650, je.seconds[1]]
    ]
  },
  // Franka camera-time boundaries from assets/real-world/sections/分段对照表.csv.
  "real-robot": {
    ...Be,
    folder: "handoff",
    robot: "Dual-Franka",
    short: "Clear",
    unit: "Objects",
    cuts: [
      [223.3, 436.933333, 785.9, 870, 906.733333, 930.9, 954.1, 965.7, Be.seconds[0]],
      [205, 486, 2009, 2099, 2139, 2189, 2248, 2887, Be.seconds[1]]
    ]
  },
  "robot-packing": {
    ...He,
    folder: "packing",
    robot: "Dual-Franka",
    short: "Arrange",
    unit: "Placed",
    cuts: [
      [121.8, 197.2, 282.266667, 376.033334, 463.033334, 551.966667, 648.633334, 773.333334, 899, 1018.866667, 1133.900001, He.seconds[0]],
      [170.871667, 463.126667, 866.495, 1620.008333, 1962.685, 2265.21, 2740.475, 3482.785, 3877.75, 4308.195, 4564.035, He.seconds[1]]
    ]
  }
}, za = [
  { ...ke[0], file: "full", index: 1 },
  { ...ke[1], file: "skim", index: 0 }
];
function Wa(e, t) {
  const { folder: o, title: n, robot: a, seconds: s, rate: r, cuts: l, unit: c } = xe[t], h = `./assets/replays/complete/${o}/`, i = za.map((S) => ({ ...S, duration: s[S.index], cuts: l[S.index] })), b = Math.round(Math.max(...s) / $e), m = l[0].length;
  e.innerHTML = `
    <h3 class="robot-title" id="${t}-title"><span>${a}</span> ${n}${o === "handoff" || o === "packing" ? " (Hard)" : ""}</h3>
    <div class="real-replay-videos experiment-media" data-robot="${a}">
      ${i.map(({ name: S, file: q, color: A, duration: $ }) => `
        <figure class="replay-frame" style="--run-color:${A}" ${q === "full" ? `id="${t}-full"` : ""}>
          <div class="robot-flags">
            <strong>${S}</strong>
            <span class="recording-speed">${b}×</span>
            <span class="clip-end" hidden>✓ Done</span>
          </div>
          <video muted playsinline preload="metadata" poster="${h}${q === "full" ? "full-" : ""}cover.webp"
            aria-label="${S} · ${n} · ${b}×" src="${h}${q}.mp4?v=${r}x"></video>
          <figcaption>
            <small>${c}</small><b data-progress>0 / ${m}</b>
            <span class="robot-progress" aria-hidden="true">${"<i></i>".repeat(m)}</span>
            <small>Time</small><output aria-live="off" data-original-time aria-label="Camera time of ${Ue($)}">0:00</output>
          </figcaption>
        </figure>`).join("")}
    </div>
    <div class="replay-scrub">
      <button class="button replay-play" id="${t}-stats-play" type="button" aria-label="播放" aria-pressed="false" disabled></button>
      <input id="${t}-time" type="range" min="0" max="${$e}" step="any" value="0" aria-label="播放进度" disabled>
      <label for="${t}-time"><output id="${t}-clock">0:00.0 / ${me($e)}</output></label>
    </div>
    <p class="replay-note" data-playback-error role="status" hidden></p>
    ${At}
    <div class="robot-log"><p role="status">Loading request log…</p></div>`;
  const v = [...e.querySelectorAll("figure")].map((S) => ({
    video: S.querySelector("video"),
    time: S.querySelector("[data-original-time]"),
    progress: S.querySelector("[data-progress]"),
    bars: [...S.querySelectorAll(".robot-progress i")]
  }));
  let p, f = [0, 0];
  const x = Ea(e, (S) => {
    f = i.map(({ duration: q, cuts: A }, $) => {
      const T = v[$], F = S[$] >= T.video.duration - 1e-3 ? q : Math.min(q, S[$] * r);
      T.time.value = Ue(F);
      const I = A.filter((V) => V <= F).length;
      return T.progress.textContent = `${I} / ${m}`, T.bars.forEach((V, E) => V.classList.toggle("filled", E < I)), I;
    }), p == null || p(f);
  }, i.map((S) => S.duration / r)), w = e.querySelector(".robot-log");
  return fetch(h + "request-log.json").then(async (S) => {
    if (!S.ok) throw new Error("Request log unavailable");
    const q = await S.json();
    p = Rt(w, i.map((A) => ({ ...A, points: q[A.index].points })), c), p(f);
  }).catch(() => {
    w.innerHTML = '<p role="status">The request log could not load. Refresh the page to retry.</p>';
  }), x;
}
const Da = [
  {
    id: "libero-po-1",
    benchmark: "LIBERO-PRO",
    paradigm: "Policy Orchestration",
    label: "Spatial · Task 1",
    instruction: "Pick the akita black bowl next to the cookie box and place it on the plate",
    speed: 5,
    requests: [
      16,
      9
    ],
    tokens: [
      533716,
      160535
    ],
    time: [
      146.8,
      67.6
    ]
  },
  {
    id: "libero-po-2",
    benchmark: "LIBERO-PRO",
    paradigm: "Policy Orchestration",
    label: "Object · Task 1",
    instruction: "Pick the alphabet soup and place it in the basket",
    speed: 8,
    requests: [
      16,
      10
    ],
    tokens: [
      494484,
      185867
    ],
    time: [
      184,
      96.2
    ]
  },
  {
    id: "libero-po-3",
    benchmark: "LIBERO-PRO",
    paradigm: "Policy Orchestration",
    label: "Spatial · Task 9",
    instruction: "Pick the akita black bowl on the stove and place it on the plate",
    speed: 5,
    requests: [
      16,
      10
    ],
    tokens: [
      531535,
      179311
    ],
    time: [
      145.6,
      85.9
    ]
  },
  {
    id: "libero-aap-1",
    benchmark: "LIBERO-PRO",
    paradigm: "Agent-as-Policy",
    label: "LIBERO-10 · Task 4",
    instruction: "put the yellow and white mug on the left plate and put the white mug on the right plate",
    speed: 36,
    requests: [
      66,
      36
    ],
    tokens: [
      5936764,
      729103
    ],
    time: [
      659.7,
      164.8
    ]
  },
  {
    id: "libero-aap-2",
    benchmark: "LIBERO-PRO",
    paradigm: "Agent-as-Policy",
    label: "Spatial · Task 2",
    instruction: "Pick the akita black bowl next to the plate and place it on the plate",
    speed: 9,
    requests: [
      40,
      19
    ],
    tokens: [
      2224325,
      330722
    ],
    time: [
      275.4,
      69.9
    ]
  },
  {
    id: "libero-aap-3",
    benchmark: "LIBERO-PRO",
    paradigm: "Agent-as-Policy",
    label: "Goal · Task 0",
    instruction: "open the bottom drawer of the cabinet",
    speed: 6,
    requests: [
      21,
      11
    ],
    tokens: [
      739155,
      159450
    ],
    time: [
      138.2,
      42.6
    ]
  },
  {
    id: "libero-cap-1",
    benchmark: "LIBERO-PRO",
    paradigm: "Code-as-Policy",
    label: "Goal (swap) · Task 6",
    instruction: "Put the cream cheese on the bowl",
    speed: 28,
    requests: [
      22,
      5
    ],
    tokens: [
      1262953,
      119838
    ],
    time: [
      871.4,
      92
    ]
  },
  {
    id: "libero-cap-2",
    benchmark: "LIBERO-PRO",
    paradigm: "Code-as-Policy",
    label: "LIBERO-10 (swap) · Task 3",
    instruction: "put the black bowl in the bottom drawer of the cabinet and close it",
    speed: 18,
    requests: [
      37,
      15
    ],
    tokens: [
      3028195,
      384720
    ],
    time: [
      981.2,
      216
    ]
  },
  {
    id: "libero-cap-3",
    benchmark: "LIBERO-PRO",
    paradigm: "Code-as-Policy",
    label: "Object (swap) · Task 9",
    instruction: "Pick the orange juice and place it in the basket",
    speed: 22,
    requests: [
      14,
      6
    ],
    tokens: [
      552582,
      144042
    ],
    time: [
      460.2,
      110.3
    ]
  },
  {
    id: "robocasa-po-1",
    benchmark: "RoboCasa365",
    paradigm: "Policy Orchestration",
    label: "Close Toaster Oven Door",
    instruction: "Close the toaster oven door.",
    speed: 7,
    requests: [
      20,
      13
    ],
    tokens: [
      220272,
      124206
    ],
    time: [
      243.2,
      134.6
    ]
  },
  {
    id: "robocasa-aap-1",
    benchmark: "RoboCasa365",
    paradigm: "Agent-as-Policy",
    label: "Navigate Kitchen",
    instruction: "Navigate to the fridge.",
    speed: 26,
    requests: [
      44,
      23
    ],
    tokens: [
      1372488,
      384247
    ],
    time: [
      502.9,
      162.5
    ]
  },
  {
    id: "robocasa-aap-2",
    benchmark: "RoboCasa365",
    paradigm: "Agent-as-Policy",
    label: "Pick Place Sink to Counter",
    instruction: "Pick the egg from the sink and place it on the plate located on the counter.",
    speed: 8,
    requests: [
      33,
      18
    ],
    tokens: [
      763214,
      259450
    ],
    time: [
      170.7,
      86.6
    ]
  },
  {
    id: "robocasa-aap-3",
    benchmark: "RoboCasa365",
    paradigm: "Agent-as-Policy",
    label: "Scrub Cutting Board",
    instruction: "Pick up the sponge from the counter and clean the cutting board by briefly scrubbing or pressing down on the cutting board. Once finished, release the sponge.",
    speed: 13,
    requests: [
      39,
      32
    ],
    tokens: [
      1076567,
      552713
    ],
    time: [
      349.8,
      238.8
    ]
  },
  {
    id: "robocasa-cap-1",
    benchmark: "RoboCasa365",
    paradigm: "Code-as-Policy",
    label: "Set Up Cutting Station",
    instruction: "Pick up the knife from the drawer and place it on the cutting board. Then place the meat from the plate to the cutting board.",
    speed: 20,
    requests: [
      36,
      6
    ],
    tokens: [
      1780979,
      166426
    ],
    time: [
      1185.6,
      287.7
    ]
  },
  {
    id: "robocasa-cap-2",
    benchmark: "RoboCasa365",
    paradigm: "Code-as-Policy",
    label: "Open Cabinet",
    instruction: "Open the cabinet door.",
    speed: 16,
    requests: [
      14,
      5
    ],
    tokens: [
      459119,
      129568
    ],
    time: [
      770.9,
      95.4
    ]
  },
  {
    id: "robocasa-cap-3",
    benchmark: "RoboCasa365",
    paradigm: "Code-as-Policy",
    label: "Pre-Soak Pan",
    instruction: "Pick the pan and sponge and place them into the sink. Then turn on the water.",
    speed: 16,
    requests: [
      13,
      5
    ],
    tokens: [
      470581,
      139575
    ],
    time: [
      690.3,
      173.9
    ]
  }
], Lt = Da, we = [{ key: "full", name: "Full History", color: "var(--full)" }, { key: "nc", name: "SKIM-Zero", color: "var(--skim)" }], ut = new URL(import.meta.url).searchParams.get("v"), Ne = (e, t) => `./assets/realtime/${e}/${t}${ut ? "?v=" + encodeURIComponent(ut) : ""}`, Ze = ([e, t]) => (1 - t / e) * 100, _e = (e) => `−${e.toFixed(1)}%`, Ga = (e) => e >= 1e6 ? `${(e / 1e6).toFixed(2)}M` : `${Math.round(e / 1e3)}k`, pt = (e) => `${Math.floor(e / 60)}:${String(Math.floor(e % 60)).padStart(2, "0")}`, Ae = [
  { key: "tokens", label: "Input tokens", total: (e) => e.tokens },
  { key: "time", label: "Wall-clock time", total: (e) => e.time }
], Ka = `
    <div class="realtime-stage">
      <h3 class="robot-title"><span data-benchmark></span> <span data-task></span></h3>
      <p class="realtime-instruction" data-instruction></p>
      <div class="real-replay-videos experiment-media realtime-pair">
        ${we.map((e) => `
          <figure class="replay-frame" style="--run-color:${e.color}">
            <div class="robot-flags">
              <strong>${e.name}</strong>
              <span class="realtime-state" data-state></span>
              <span class="recording-speed" data-speed></span>
              <span class="clip-end" hidden>✓ Done</span>
            </div>
            <video muted playsinline preload="metadata" aria-label="${e.name} simulation recording"></video>
            <figcaption>
              <small>Requests</small><b data-request-now>0</b>
              <span class="robot-progress" aria-hidden="true" data-progress-bar></span>
              <small>Time</small><output data-clock>0:00</output>
            </figcaption>
          </figure>`).join("")}
      </div>
      <div class="replay-scrub">
        <button class="button replay-play" type="button" aria-label="播放" aria-pressed="false" disabled></button>
        <input type="range" min="0" max="1" step="0.05" value="0" aria-label="播放进度" disabled>
        <output data-progress>0:00.0</output>
      </div>
      <div class="realtime-meters">
        ${Ae.map((e) => `
          <div class="realtime-meter" data-meter="${e.key}">
            <p><span>${e.label}</span><b data-cut></b></p>
            ${we.map((t) => `
              <div class="realtime-bar" style="--run-color:${t.color}">
                <span>${t.name}</span>
                <div class="realtime-track"><i data-bar></i></div>
                <output data-value>0</output>
                <small data-request></small>
              </div>`).join("")}
          </div>`).join("")}
      </div>
      <p class="replay-note realtime-note">Same task and seed; both runs succeed. Both recordings follow one shared clock, slowed while a robot moves and fast-forwarded while both runs only think (the ▸▸ pill shows the current speed; the pill beside it shows whether that robot is thinking or acting), so the two clocks always match. Each bar grows with playback; its full width is the Full History total. The tag beside each value names the model request it has reached: tokens are counted once a request returns, and time belongs to the request in progress.</p>
    </div>`;
function Ua(e) {
  const t = [...e.querySelectorAll(".realtime-pair video")], o = [...e.querySelectorAll(".realtime-pair figure")], n = e.querySelector(".replay-play"), a = e.querySelector(".replay-scrub input"), s = e.querySelector("[data-progress]"), r = e.querySelector("[data-instruction]"), l = [...e.querySelectorAll("[data-speed]")], c = [...e.querySelectorAll("[data-state]")], h = e.querySelector("[data-benchmark]"), i = e.querySelector("[data-task]"), b = Ae.map((E) => e.querySelector(`[data-meter="${E.key}"]`)), m = /* @__PURE__ */ new Map();
  let v, p, f = 0, x = !1, w = 0, S = 0;
  const q = (E) => (m.has(E) || m.set(E, fetch(Ne(E, "timeline.json")).then((O) => {
    if (!O.ok) throw new Error("Could not load the episode timing.");
    return O.json();
  })), m.get(E));
  function A() {
    if (a.value = String(f), s.value = `${me(f)} / ${me((p == null ? void 0 : p.duration) ?? 0)}`, n.setAttribute("aria-pressed", String(x)), n.setAttribute("aria-label", x ? "暂停" : p && f >= p.duration - 0.05 ? "重新播放" : "播放"), !p) return;
    const E = p.clock;
    let O = 1;
    for (; O < E.length - 1 && E[O][0] < f; ) O++;
    const [P, M] = E[O - 1], [B, d] = E[O], k = (f >= B ? d : M + (d - M) * (B > P ? (f - P) / (B - P) : 1)) + 1e-3, y = we.map((j) => p[j.key]), L = y.map((j) => {
      if (k >= j.time) return { tokens: j.tokens, time: j.time, requests: j.requests };
      const H = j.reqs.filter((W) => W[0] <= k);
      return { tokens: H.reduce((W, K) => W + K[1], 0), time: k, requests: H.length };
    }), g = y.map((j) => k < j.time && j.acts.some(([H, W]) => k >= H && k <= W)), N = g.some(Boolean) ? p.motion : p.thinking;
    y.forEach((j, H) => {
      const W = k >= j.time;
      c[H].textContent = g[H] ? "Acting" : "Thinking", c[H].classList.toggle("is-acting", g[H]), c[H].hidden = W, l[H].textContent = `${N}×`, l[H].hidden = W, o[H].querySelector(".clip-end").hidden = !W, o[H].querySelector("[data-clock]").textContent = pt(L[H].time);
      const K = W ? j.requests : Math.min(j.requests, L[H].requests + 1);
      o[H].querySelector("[data-request-now]").textContent = `${K} / ${j.requests}`;
      const Z = o[H].querySelectorAll("[data-progress-bar] i");
      Z.forEach((U, u) => U.classList.toggle("filled", (u + 1) / Z.length <= L[H].requests / j.requests + 1e-9)), o[H].classList.toggle("is-done", W);
    }), Ae.forEach((j, H) => {
      const W = y[0][j.key], K = b[H].querySelectorAll("[data-bar]"), Z = b[H].querySelectorAll("[data-value]"), U = b[H].querySelectorAll("[data-request]");
      L.forEach((u, R) => {
        K[R].style.width = `${Math.min(100, u[j.key] / W * 100)}%`, Z[R].value = j.key === "tokens" ? Ga(u.tokens) : pt(u.time);
        const D = j.key === "tokens" || u.requests === y[R].requests ? u.requests : u.requests + 1;
        U[R].innerHTML = D ? `<span>Request </span>${D}/${y[R].requests}` : "", K[R].closest(".realtime-bar").classList.toggle("is-done", k >= y[R].time);
      });
    });
  }
  function $() {
    if (!x) return;
    f = t[0].currentTime;
    const E = t[1], O = f - E.currentTime;
    Math.abs(O) > 0.5 ? E.seeking || (E.currentTime = f) : E.playbackRate = Math.max(0.9, Math.min(1.1, 1 + O * 2)), A(), w = requestAnimationFrame($);
  }
  function T() {
    S++, x = !1, cancelAnimationFrame(w), t.forEach((E) => {
      E.pause(), E.playbackRate = 1;
    });
  }
  function F(E) {
    T(), f = Math.max(0, Math.min(E, (p == null ? void 0 : p.duration) ?? 0)), t.forEach((O) => {
      O.readyState && (O.currentTime = f);
    }), A();
  }
  async function I() {
    if (x) {
      F(t[0].currentTime);
      return;
    }
    if (!p) return;
    F(f >= p.duration - 0.05 ? 0 : f);
    const E = S;
    x = !0, A();
    try {
      await Promise.all(t.map((O) => O.play())), E === S && (w = requestAnimationFrame($));
    } catch {
      E === S && (T(), A());
    }
  }
  async function V(E, O) {
    T(), v = E, r.textContent = `“${E.instruction.replace(/\.$/, "")}”`, h.textContent = E.benchmark, i.textContent = E.label, Ae.forEach((M, B) => {
      b[B].querySelector("[data-cut]").textContent = _e(Ze(M.total(E)));
    }), n.disabled = a.disabled = !0, p = void 0, f = 0, A(), t.forEach((M, B) => {
      M.poster = Ne(E.id, B ? "nc-cover.webp" : "cover.webp"), M.src = Ne(E.id, we[B].key + ".mp4");
    });
    const P = await q(E.id);
    v === E && (p = P, a.max = String(P.duration), we.forEach((M, B) => {
      const d = Math.min(P[M.key].requests, 40);
      o[B].querySelector("[data-progress-bar]").innerHTML = "<i></i>".repeat(d);
    }), A(), await Promise.all(t.map((M) => M.readyState ? null : new Promise((B) => M.addEventListener("loadedmetadata", B, { once: !0 })))), v === E && (n.disabled = a.disabled = !1, A(), O && !ue.matches && I()));
  }
  return n.addEventListener("click", () => {
    I();
  }), a.addEventListener("input", () => F(a.valueAsNumber)), t[0].addEventListener("ended", () => {
    x && (T(), f = (p == null ? void 0 : p.duration) ?? f, A());
  }), document.addEventListener("visibilitychange", () => {
    document.hidden && x && F(t[0].currentTime);
  }), Mt(e, t, n, I), {
    select: (E, O) => {
      E !== v && V(E, O);
    },
    stop: () => {
      x && F(t[0].currentTime);
    }
  };
}
const ie = ["libero-mug", "robocasa-fridge"].map((e) => ({
  id: e,
  kind: "Simulation",
  label: Pe[e].label
})), Xe = Object.keys(xe).map((e) => ({
  id: e,
  kind: "Real robot",
  label: xe[e].title
})), Ct = ["Policy Orchestration", "Agent-as-Policy", "Code-as-Policy"], ge = [
  ...Lt.map((e) => ({
    id: e.id,
    benchmark: e.benchmark,
    paradigm: e.paradigm,
    featured: !1,
    label: `${e.label} (${_e(Ze(e.tokens))} tokens, ${_e(Ze(e.time))} time)`
  })),
  ...ie.map(({ id: e, label: t }) => ({
    id: e,
    featured: !0,
    benchmark: t.split(" · ")[0],
    paradigm: Ct.find((o) => Pe[e].eyebrow.includes(o)),
    label: `${t.split(" · ")[1]} (step-by-step replay)`
  }))
], Ya = [...new Set(ge.map((e) => e.benchmark))], ht = {
  ...Object.fromEntries(["blue-bowl", "blue-package", "biscuit", "bottle", "sponge", "pink-plate"].map((e) => ["robot-" + e, "real-robot"])),
  "robot-desk-marker": "robot-desk",
  "robot-desk-tissue": "robot-desk",
  "robot-desk-laptop": "robot-desk",
  "robot-desk-pens": "robot-desk",
  "robot-yam-coca-cola": "robot-yam-double-bottle",
  "robot-yam-home": "robot-yam-double-bottle"
};
function qe(e, t) {
  var o;
  return ((o = e.map(({ id: n }, a) => ({ id: n, index: a })).sort((n, a) => a.id.length - n.id.length).find(({ id: n }) => t === n || t.startsWith(`${n}-`))) == null ? void 0 : o.index) ?? -1;
}
function mt(e) {
  return e.map(({ id: t, label: o, kind: n }, a) => `<div class="experiment-panel${n === "Simulation" ? " recorded-replay" : ""}" id="${t}" ${n === "Simulation" ? `role="region" aria-label="${o}" hidden` : `role="tabpanel" aria-labelledby="${t}-tab"${a ? " hidden" : ""}`} tabindex="0">
    <p data-replay-loading role="status">Loading ${o} recording…</p>
  </div>`).join("");
}
const Za = `
  <section class="shell section" id="experiments" aria-labelledby="experiments-title">
    ${Re("experiments", "Experiments", "<em>SKIM</em> in real-world and simulation tasks.")}
    <h3 class="experiment-group-title">Real-world experiments</h3>
    <div class="robot-workspace" id="robot-tasks">
      <div class="experiment-tabs robot-tabs" role="tablist" aria-label="Real-world tasks">
        ${Xe.map(({ id: e, label: t }, o) => `
          <button id="${e}-tab" type="button" role="tab" aria-controls="${e}" aria-label="${t}" aria-selected="${o === 0}" tabindex="${o === 0 ? 0 : -1}">
            <img src="./assets/replays/complete/${xe[e].folder}/cover.webp" alt="" loading="lazy" decoding="async">
            <span>${t}</span><span>${xe[e].short}</span>
          </button>`).join("")}
      </div>
      ${mt(Xe)}
    </div>
    <h3 class="experiment-group-title" id="simulation-tasks">Simulation</h3>
    <div class="experiment-workspace">
      <div class="simulation-picker">
        <label><span>Benchmark</span><select data-simulation="benchmark"></select></label>
        <label><span>Paradigm</span><select data-simulation="paradigm"></select></label>
        <label><span>Task</span><select data-simulation="task"></select></label>
      </div>
      ${mt(ie)}
      <div class="experiment-panel realtime-panel" id="simulation-realtime" role="region" aria-label="Real-time comparison" tabindex="0">${Ka}</div>
    </div>
  </section>`;
function _a(e, t, o) {
  const n = t.map(({ id: i }) => e.querySelector(`#${i}-tab`)), a = t.map(({ id: i }) => e.querySelector(`#${i}`)), s = a.map(() => {
  }), r = a.map(() => !1);
  let l = 0;
  function c(i) {
    if (r[i]) return;
    r[i] = !0;
    const b = t[i], m = a[i];
    if (b.kind === "Real robot") {
      s[i] = Wa(m, b.id);
      return;
    }
    const v = qe(t, location.hash.slice(1)) === i;
    Pt(m, b.id).then(({ stop: p }) => {
      s[i] = p, l !== i && p(), v && qe(t, location.hash.slice(1)) === i && o();
    }).catch(() => {
      r[i] = !1, m.innerHTML = `<p role="status">The ${b.label} recording could not load.</p><button class="button" type="button">Retry loading</button>`, m.querySelector("button").addEventListener("click", () => c(i));
    });
  }
  const h = Tt(n, a, (i) => {
    var b;
    i !== l && ((b = s[l]) == null || b.call(s)), l = i, c(i);
  });
  return (i, b = !1) => {
    const m = qe(t, i);
    m >= 0 ? h(m) : b && h(0);
  };
}
function Xa(e, t) {
  const [o, n, a] = ["benchmark", "paradigm", "task"].map((f) => e.querySelector(`[data-simulation="${f}"]`)), s = ie.map(({ id: f }) => e.querySelector(`#${f}`)), r = e.querySelector("#simulation-realtime"), l = Ua(r), c = ie.map(() => {
  }), h = ie.map(() => !1);
  let i;
  const b = (f, x, w) => {
    f.innerHTML = x.map((S) => `<option value="${S.value}">${S.label}</option>`).join(""), f.value = w;
  };
  function m(f) {
    if (h[f]) return;
    h[f] = !0;
    const { id: x, label: w } = ie[f], S = s[f], q = location.hash.slice(1).startsWith(x);
    Pt(S, x).then(({ stop: A }) => {
      c[f] = A, (i == null ? void 0 : i.id) !== x && A(), q && t();
    }).catch(() => {
      h[f] = !1, S.innerHTML = `<p role="status">The ${w} recording could not load.</p><button class="button" type="button">Retry loading</button>`, S.querySelector("button").addEventListener("click", () => m(f));
    });
  }
  function v(f, x) {
    var q;
    const w = ge.find((A) => A.id === f);
    if (b(o, Ya.map((A) => ({ value: A, label: A })), w.benchmark), b(n, Ct.filter((A) => ge.some(($) => $.benchmark === w.benchmark && $.paradigm === A)).map((A) => ({ value: A, label: A })), w.paradigm), b(a, ge.filter((A) => A.benchmark === w.benchmark && A.paradigm === w.paradigm).map((A) => ({ value: A.id, label: A.label })), w.id), (i == null ? void 0 : i.id) === f) return;
    if (i) {
      const A = ie.findIndex(($) => $.id === i.id);
      A >= 0 ? (q = c[A]) == null || q.call(c) : l.stop();
    }
    i = w;
    const S = ie.findIndex((A) => A.id === f);
    s.forEach((A, $) => {
      A.hidden = $ !== S;
    }), r.hidden = S >= 0, S >= 0 ? m(S) : l.select(Lt.find((A) => A.id === f), x);
  }
  const p = (f, x) => (ge.find((w) => w.benchmark === f && w.paradigm === x) ?? ge.find((w) => w.benchmark === f)).id;
  return o.addEventListener("change", () => v(p(o.value, n.value), !0)), n.addEventListener("change", () => v(p(o.value, n.value), !0)), a.addEventListener("change", () => v(a.value, !0)), (f, x = !1) => {
    const w = qe(ie, f);
    w >= 0 ? v(ie[w].id, !1) : x && v(ge[0].id, !1);
  };
}
function Tt(e, t, o) {
  function n(a) {
    t.forEach((s, r) => {
      s.hidden = r !== a;
    }), e.forEach((s, r) => {
      s.setAttribute("aria-selected", String(r === a)), s.tabIndex = r === a ? 0 : -1;
    }), o == null || o(a);
  }
  return e.forEach((a, s) => {
    function r(l) {
      n(l), history.replaceState(null, "", `#${t[l].id}`);
    }
    a.addEventListener("click", () => r(s)), a.addEventListener("keydown", (l) => {
      const c = l.key;
      if (!["ArrowRight", "ArrowLeft", "Home", "End"].includes(c)) return;
      l.preventDefault();
      const h = c === "Home" ? 0 : c === "End" ? e.length - 1 : (s + (c === "ArrowRight" ? 1 : -1) + e.length) % e.length;
      r(h), e[h].focus({ preventScroll: !0 });
    });
  }), n;
}
function Qa(e, t) {
  const o = _a(e, Xe, t), n = Xa(e, t);
  function a(s, r = !1) {
    const l = Object.keys(ht).find((h) => s === h || s.startsWith(h + "-")), c = Object.keys(Pe).find((h) => !ie.some((i) => i.id === h) && (s === h || h !== "libero" && s.startsWith(h + "-")));
    if (l || c) {
      s = l ? ht[l] : c != null && c.startsWith("libero") ? "libero-mug" : "robocasa-fridge", history.replaceState(null, "", "#" + s);
      const h = document.getElementById(s);
      requestAnimationFrame(() => h == null ? void 0 : h.scrollIntoView({ behavior: "instant" }));
    }
    o(s, r), n(s, r);
  }
  return a(location.hash.slice(1), !0), a;
}
const Ja = [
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
], eo = [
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
], Se = [
  { id: "figure-5", title: "Real world", group: "Platform", label: "Task", unit: "M", groups: eo },
  { id: "table-1", title: "Simulation", group: "Suite", label: "Paradigm", unit: "k", groups: Ja }
];
function to([e, t, o], n) {
  const a = n === 0, s = o ?? (a ? t - e : (t - e) / e * 100), r = a ? s : -s, l = s < 0 ? "−" : "+", c = s === 0 ? "" : `${l}${Math.abs(s).toFixed(2)}${a ? " pp" : "%"}`, h = (i, b) => b ? `<strong>${i.toFixed(2)}</strong>` : i.toFixed(2);
  return [
    `<td>${h(e, r <= 0)}</td>`,
    `<td class="result-skim">${h(t, r >= 0)}<span class="result-change${r < 0 ? " is-worse" : ""}">${c}</span></td>`
  ];
}
function ft({ id: e, group: t, label: o, unit: n, groups: a }, s) {
  const r = ["Success rate (%) ↑", `Input tokens (${n}) ↓`, "Latency (s) ↓"], l = s ? `
    <tr><th scope="col">${o}</th><th scope="col">Method</th>
      <th scope="col">Success<br>(%) ↑</th><th scope="col">Tokens<br>(${n}) ↓</th><th scope="col">Latency<br>(s) ↓</th></tr>` : `
    <tr><th scope="col" rowspan="2">${t}</th><th scope="col" rowspan="2">${o}</th>
      ${r.map((h) => `<th scope="colgroup" colspan="2">${h}</th>`).join("")}</tr>
    <tr>${r.map(() => '<th scope="col">Full History</th><th scope="col" class="result-skim">SKIM-Zero</th>').join("")}</tr>`, c = a.map(({ name: h, benchmark: i, results: b }, m) => {
    var f;
    const v = s ? [i, h].filter(Boolean).join(" · ") : i !== ((f = a[m - 1]) == null ? void 0 : f.benchmark) ? i : "", p = b.map(([x, ...w], S) => {
      const q = w.map(to);
      return s ? `<tr${S ? ' class="result-break"' : ""}>
          <th scope="rowgroup" rowspan="2">${x}</th><th scope="row">Full History</th>
          ${q.map((A) => A[0]).join("")}</tr>
          <tr><th scope="row" class="result-skim">SKIM-Zero</th>${q.map((A) => A[1]).join("")}</tr>` : `<tr${m && !S && !v ? ' class="result-break"' : ""}>
        ${S ? "" : `<th scope="rowgroup" rowspan="${b.length}">${h}</th>`}
        <th scope="row">${x}</th>${q.flat().join("")}</tr>`;
    }).join("");
    return `<tbody>${v ? `<tr class="result-band"><th scope="rowgroup" colspan="${s ? 5 : 8}">${v}</th></tr>` : ""}${p}</tbody>`;
  }).join("");
  return `<table class="result-table ${s ? "compact" : "wide"}" aria-labelledby="${e}-tab">
    ${s ? "" : `<colgroup><col><col></colgroup>${r.map(() => '<colgroup><col class="result-full"><col></colgroup>').join("")}`}
    <thead>${l}</thead>${c}
  </table>`;
}
const ao = `
  <section class="shell section section-tint" id="results" aria-labelledby="results-title">
    ${Re("results", "Results", "<em>SKIM-Zero</em> vs. Full History.")}
    <div class="results-view">
      <div class="experiment-tabs result-tabs" role="tablist" aria-label="Results">
        ${Se.map(({ id: e, title: t }, o) => `<button id="${e}-tab" type="button" role="tab" aria-controls="${e}"
          aria-selected="${o === 0}" tabindex="${o ? -1 : 0}">${t}</button>`).join("")}
      </div>
      ${Se.map((e, t) => `<div id="${e.id}" role="tabpanel" aria-labelledby="${e.id}-tab" tabindex="0"${t ? " hidden" : ""}>
        ${ft(e, !1)}${ft(e, !0)}
      </div>`).join("")}
    </div>
  </section>`;
function oo(e) {
  const t = Se.map(({ id: a }) => e.querySelector(`#${a}-tab`)), o = Se.map(({ id: a }) => e.querySelector(`#${a}`)), n = Tt(t, o);
  return (a) => {
    const s = a === "results" ? 0 : Se.findIndex(({ id: r }) => r === a);
    s >= 0 && n(s);
  };
}
const Je = (e, t = 0, o = 1) => Math.max(t, Math.min(o, e)), no = (e) => {
  const t = Je(e);
  return t * t * (3 - 2 * t);
};
function so(e) {
  var b;
  const t = matchMedia("(prefers-reduced-motion: reduce)"), o = /* @__PURE__ */ new Map();
  let n = 0, a = 0, s = 0;
  function r(m) {
    n = 0;
    const v = a ? Math.min(0.08, (m - a) / 1e3) : 0;
    if (a && m - a < 32 && !l()) {
      n = requestAnimationFrame(r);
      return;
    }
    a = m, l() || (s += v), o.forEach((p) => {
      p.visible && p.draw(s, l() ? 0 : v);
    }), !l() && [...o.values()].some((p) => p.visible) && (n = requestAnimationFrame(r));
  }
  function l() {
    return t.matches || document.hidden || !i;
  }
  function c() {
    n || (a = 0, n = requestAnimationFrame(r));
  }
  function h() {
    e.dataset.motion = l() ? "paused" : "running", c();
  }
  const i = typeof IntersectionObserver > "u" ? null : new IntersectionObserver((m) => {
    m.forEach((v) => {
      const p = o.get(v.target);
      p && (p.visible = v.isIntersecting);
    }), c();
  }, { rootMargin: "60px 0px" });
  return (b = t.addEventListener) == null || b.call(t, "change", h), document.addEventListener("visibilitychange", h), h(), {
    get reduced() {
      return t.matches || !i;
    },
    get paused() {
      return l();
    },
    refresh: c,
    watch(m, v) {
      o.set(m, { draw: v, visible: !i }), i == null || i.observe(m), v(s, 0);
    }
  };
}
function ro(e, t) {
  const o = (n) => {
    const a = Math.sin(n * 127.1 + 311.7) * 43758.5453;
    return a - Math.floor(a);
  };
  ["context", "results"].forEach((n) => {
    const a = e.querySelector(`#${n} .section-head`), s = document.createElement("canvas");
    s.width = 360, s.height = 240, s.className = "particle-glyph", s.setAttribute("aria-hidden", "true"), a.append(s), a.classList.add("has-glyph");
    const r = document.createElement("canvas");
    r.width = 60, r.height = 40;
    const l = r.getContext("2d");
    l.strokeStyle = "#fff", l.fillStyle = "#fff", l.lineWidth = 2, [10, 23, 36, 49].forEach((v, p) => l.fillRect(v, 32 - (p + 1) * 6, 6, (p + 1) * 6)), l.fillRect(7, 34, 50, 1);
    const c = l.getImageData(0, 0, 60, 40).data, h = [];
    for (let v = 0; v < 40; v++) for (let p = 0; p < 60; p++) {
      if (c[(v * 60 + p) * 4 + 3] < 100) continue;
      const f = v * 60 + p, x = Math.sqrt(-2 * Math.log(Math.max(1e-4, o(f + 1)))) * 90, w = o(f + 2) * Math.PI * 2;
      h.push({ x: p * 6, y: v * 6, x0: 180 + Math.cos(w) * x, y0: 120 + Math.sin(w) * x, delay: o(f + 3) * 0.24 });
    }
    const i = s.getContext("2d"), b = getComputedStyle(a).getPropertyValue("--ink").trim() || "#eef0ff";
    let m = 0;
    t.watch(a, (v, p) => {
      const f = s.getBoundingClientRect().top, x = t.reduced ? 1 : Je((innerHeight * 0.95 - f) / Math.max(1, innerHeight * 0.6));
      m += (x - m) * (p ? 1 - Math.exp(-p / 0.14) : 1), i.clearRect(0, 0, 360, 240), i.fillStyle = b;
      for (let w = 0; w < 180; w++) {
        const S = o(w + Math.floor(v * 2) * 53);
        S < 0.65 || (i.globalAlpha = (0.08 + S * 0.1) * (1 - m * 0.6), i.fillRect(Math.floor(o(w) * 60) * 6, Math.floor(o(w + 9) * 40) * 6, 3, 3));
      }
      h.forEach((w, S) => {
        const q = no((m - w.delay) / (1 - w.delay)), A = w.x0 + (w.x - w.x0) * q, $ = w.y0 + (w.y - w.y0) * q;
        i.fillStyle = S % 11 === 0 ? "#0f9d87" : b, i.globalAlpha = 0.35 + q * 0.6, i.fillRect(A, $, 1.5 + q * 2, 1.5 + q * 2), q > 0 && q < 0.95 && (i.strokeStyle = "#0f9d87", i.globalAlpha = 0.1 * Math.sin(q * Math.PI), i.beginPath(), i.moveTo(w.x0, w.y0), i.lineTo(A, $), i.stroke());
      }), i.globalAlpha = 1, s.dataset.progress = m.toFixed(2);
    });
  });
}
function io(e, t) {
  if (typeof IntersectionObserver > "u") return;
  const o = new IntersectionObserver((n) => n.forEach((a) => {
    a.isIntersecting && (a.target.classList.add("is-revealed"), o.unobserve(a.target), a.target.matches(".results") && a.target.querySelectorAll("dd").forEach((s) => {
      const r = s.textContent, l = r.match(/^([−+]?)(\d+(?:\.\d+)?)(.*)$/);
      if (!l || r.includes("→") || t.reduced || t.paused) return;
      const c = performance.now(), h = l[2].includes(".") ? 1 : 0;
      function i(b) {
        const m = t.paused ? 1 : Je((b - c) / 1100);
        s.textContent = l[1] + (Number(l[2]) * (1 - Math.pow(1 - m, 3))).toFixed(h) + l[3], m < 1 ? requestAnimationFrame(i) : s.textContent = r;
      }
      requestAnimationFrame(i);
    }));
  }), { threshold: 0.16 });
  e.querySelectorAll(".section-head h2, .results").forEach((n) => {
    if (n.matches("h2")) {
      const a = document.createElement("span");
      a.className = "reveal-line";
      const s = document.createElement("span");
      s.append(...n.childNodes), a.append(s), n.append(a);
    }
    n.classList.add("scroll-reveal"), o.observe(n);
  });
}
function lo(e) {
  const t = so(e);
  ro(e, t), io(e, t);
}
function co(e) {
  if (typeof IntersectionObserver > "u" || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const t = [
    [".method-film", "rise"],
    [".experiment-workspace", "rise"],
    [".simulation-results", "rise"],
    [".paper-results", "rise"],
    [".citation", "rise"],
    [".footer", "rise"]
  ], o = new IntersectionObserver((n) => n.forEach((a) => {
    a.isIntersecting && (a.target.classList.add("is-in"), o.unobserve(a.target));
  }), { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });
  for (const [n, a] of t)
    e.querySelectorAll(n).forEach((s, r) => {
      var l;
      s.getBoundingClientRect().top < innerHeight || (s.classList.add("enter", `enter-${a}`), (l = s.parentElement) != null && l.classList.contains("grid") && s.style.setProperty("--enter-delay", `${r * 90}ms`), o.observe(s));
    });
}
const ne = document.querySelector("#app");
if (!ne) throw new Error("Missing #app root element.");
const uo = {
  tokens: { label: "Input tokens", values: [20.1, 4.3], unit: "M", reduction: "78.6%" },
  latency: { label: "Latency", values: [81.7, 20.2], unit: " min", reduction: "75.3%" }
};
ne.innerHTML = `
  <section class="shell section" id="glance" aria-labelledby="glance-title">
    ${Re("glance", "At a Glance", "From multimodal history to a <em>compact decision state.</em>")}
    ${da}
  </section>
  <section class="shell section section-tint" id="method" aria-labelledby="method-title">
    ${Re("method", "Method", "How SKIM <em>scores and selects</em> records.")}
    ${Nt}
  </section>
  ${Za}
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
  ${ao}
  <section class="shell section citation" id="citation" aria-labelledby="citation-title">
    <h2 id="citation-title">BibTeX</h2>
    <p>Camera-ready citation pending.</p>
  </section>
  <footer class="shell footer"><a class="wordmark" href="#top">SKIM<span>.</span></a><a href="#top">Back to top ↑</a></footer>
`;
lo(ne);
ha();
pa(ne);
Vt(ne);
co(ne);
const po = ne.querySelector("#comparison");
function It(e) {
  const { label: t, values: o, unit: n, reduction: a } = uo[e];
  po.innerHTML = `
    <p class="chart-summary"><strong>${a} lower</strong> <span>${t.toLowerCase()} with SKIM</span></p>
    ${o.map((s, r) => `
      <div class="bar-row">
        <span>${r === 0 ? "Full History" : "SKIM"}</span><strong>${s.toFixed(1)}${n}</strong>
        <div class="track" aria-hidden="true"><div class="bar ${r === 1 ? "skim-bar" : ""}" style="width:${s / Math.max(...o) * 100}%"></div></div>
      </div>`).join("")}`;
}
const gt = ne.querySelectorAll("[data-metric]");
gt.forEach((e) => e.addEventListener("click", () => {
  gt.forEach((t) => t.setAttribute("aria-pressed", String(t === e))), It(e.dataset.metric === "latency" ? "latency" : "tokens");
}));
const ho = Qa(ne, et), mo = oo(ne);
It("tokens");
function et() {
  var n, a;
  const e = location.hash.slice(1);
  ho(e), mo(e);
  const t = document.getElementById(e);
  if (!t || !(ne != null && ne.contains(t))) return;
  const o = t.closest(".replay-information-dialog");
  o && !o.open && ((a = (n = o.parentElement) == null ? void 0 : n.querySelector("[data-information-open]")) == null || a.click());
  for (let s = t.parentElement; s && s !== ne; s = s.parentElement)
    s instanceof HTMLDetailsElement && (s.open = !0);
  requestAnimationFrame(() => t.scrollIntoView({ behavior: "instant" }));
}
et();
window.addEventListener("hashchange", et);
