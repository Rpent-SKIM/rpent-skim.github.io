const Ft = (t) => Math.round((t - 43.9) * 60), qe = (t) => Math.floor(t / 60) + ":" + String(Math.floor(t % 60)).padStart(2, "0"), Ht = [
  { at: 43.9, label: "History" },
  { at: 61.2, label: "Score" },
  { at: 74, label: "Select" },
  { at: 84.8, label: "Render" },
  { at: 96.7, label: "Retention" },
  { at: 104.4, label: "Feedback" }
], Le = `
  <div class="method-film" data-method-film>
    <div class="mf-chapters" role="group" aria-label="Animation chapters">
      ${Ht.map(({ at: t, label: e }, n) => `<button type="button" data-film-chapter="${n}" title="${e} · ${qe(Ft(t) / 60)}"><span>0${n + 1}</span>${e}</button>`).join("")}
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
function Pe(t) {
  var O;
  const e = t.querySelector("[data-method-film]"), n = (y) => e.querySelector(y), a = n(".mf-window"), o = n("video"), s = [...e.querySelectorAll("[data-film-chapter]")], r = matchMedia("(prefers-reduced-motion: reduce)"), c = (O = navigator.connection) == null ? void 0 : O.saveData;
  let l = -1, p = 0, i = null, g = !1, h = !r.matches && !c;
  const $ = (y, C, I) => Math.max(C, Math.min(y, I)), m = () => i ?? $(Math.floor(o.currentTime * 60 + 1e-3), 0, 4135);
  function w() {
    const y = m(), C = Ht.reduce((I, P, H) => y >= Ft(P.at) ? H : I, 0);
    l !== C && (l = C, s.forEach((I, P) => P === l ? I.setAttribute("aria-current", "step") : I.removeAttribute("aria-current")));
  }
  function A() {
    cancelAnimationFrame(p);
    const y = () => {
      w(), o.paused || (p = requestAnimationFrame(y));
    };
    y();
  }
  function E(y) {
    i = $(Math.round(y), 0, 4135), o.readyState >= 1 ? (o.currentTime = i / 60, i = null) : o.preload === "none" && (o.preload = "auto", o.load()), w();
  }
  async function S() {
    o.ended && E(0), h = !1;
    try {
      await o.play();
    } catch {
      A();
    }
  }
  o.addEventListener("loadedmetadata", () => {
    i !== null && E(i), n(".mf-error").hidden = !0;
  }), o.addEventListener("error", () => {
    n(".mf-error").hidden = !1;
  });
  for (const y of ["play", "pause", "ended"]) o.addEventListener(y, A);
  o.addEventListener("seeked", w), s.forEach((y, C) => y.onclick = () => {
    E(Ft(Ht[C].at)), S();
  });
  function x() {
    document.hidden || !g ? o.paused || (h = !0, o.pause()) : h && S();
  }
  "IntersectionObserver" in window && (new IntersectionObserver(([y]) => {
    g = y.intersectionRatio >= 0.5 || y.intersectionRect.height >= innerHeight * 0.65, x();
  }, { threshold: [0, 0.25, 0.5, 0.75, 1] }).observe(a), document.addEventListener("visibilitychange", x)), A();
}
const de = "./assets/method-source/", R = {
  presentation: "http://schemas.openxmlformats.org/presentationml/2006/main",
  drawing: "http://schemas.openxmlformats.org/drawingml/2006/main",
  relationships: "http://schemas.openxmlformats.org/officeDocument/2006/relationships",
  packageRelationships: "http://schemas.openxmlformats.org/package/2006/relationships",
  chart: "http://schemas.openxmlformats.org/drawingml/2006/chart"
}, Z = (t) => t / 12700, Ce = "http://www.w3.org/2000/svg", ht = {};
function K(t, e = {}) {
  const n = document.createElementNS(Ce, t);
  for (const [a, o] of Object.entries(e)) n.setAttribute(a, String(o));
  return n;
}
function B(t, e, n) {
  if (!t) return null;
  for (const a of Array.from(t.children))
    if (a.namespaceURI === e && a.localName === n) return a;
  return null;
}
function X(t, e, n) {
  return (t == null ? void 0 : t.getElementsByTagNameNS(e, n).item(0)) ?? null;
}
function W(t, e, n = 0) {
  const a = t == null ? void 0 : t.getAttribute(e);
  if (a == null || a === "") return n;
  const o = Number(a);
  return Number.isFinite(o) ? o : n;
}
function Ie(t) {
  return Array.from(t.children).filter((e) => e.namespaceURI === R.presentation);
}
function Te(t, e) {
  let n = null;
  if (e === "group") n = B(t, R.presentation, "grpSpPr");
  else {
    if (e === "frame") return B(t, R.presentation, "xfrm");
    n = B(t, R.presentation, "spPr");
  }
  return B(n, R.drawing, "xfrm");
}
function Oe(t) {
  const e = B(t, R.drawing, "off") ?? B(t, R.presentation, "off"), n = B(t, R.drawing, "ext") ?? B(t, R.presentation, "ext");
  return {
    x: Z(W(e, "x")),
    y: Z(W(e, "y")),
    width: Z(W(n, "cx")),
    height: Z(W(n, "cy"))
  };
}
function Fe(t) {
  const e = B(t, R.presentation, {
    sp: "nvSpPr",
    pic: "nvPicPr",
    cxnSp: "nvCxnSpPr",
    grpSp: "nvGrpSpPr",
    graphicFrame: "nvGraphicFramePr"
  }[t.localName] ?? "nvSpPr");
  return B(e, R.presentation, "cNvPr");
}
function He(t) {
  const e = X(t, R.drawing, "clrScheme");
  for (const n of Array.from((e == null ? void 0 : e.children) ?? [])) {
    const a = n.firstElementChild;
    ht[n.localName] = (a == null ? void 0 : a.getAttribute("lastClr")) || (a == null ? void 0 : a.getAttribute("val")) || "000000";
  }
  Object.assign(ht, { tx1: ht.dk1, tx2: ht.dk2, bg1: ht.lt1, bg2: ht.lt2 });
}
function jt(t) {
  const e = (t == null ? void 0 : t.getAttribute("val")) ?? "", n = ((t == null ? void 0 : t.localName) === "schemeClr" ? ht[e] : e) || "000000", a = [0, 2, 4].map((p) => parseInt(n.slice(p, p + 2), 16) / 255), o = (p, i) => W(B(t, R.drawing, p), "val", i * 1e5) / 1e5, s = (Math.min(...a) + Math.max(...a)) / 2, r = Math.max(0, Math.min(1, s * o("lumMod", 1) + o("lumOff", 0))), c = Math.min(r, 1 - r) / (Math.min(s, 1 - s) || 1);
  return { color: "#" + a.map((p) => {
    const i = Number.isFinite(p) ? r + c * (p - s) : 0;
    return Math.round(255 * Math.max(0, Math.min(1, i))).toString(16).padStart(2, "0");
  }).join(""), opacity: o("alpha", 1) };
}
function ft(t) {
  const e = B(t, R.drawing, "solidFill");
  if (!e) return null;
  const n = Array.from(e.children).find((a) => a.namespaceURI === R.drawing) ?? null;
  return jt(n);
}
function Gt(t, e, n) {
  var c;
  const a = { fill: "none", stroke: "none" };
  if (!t) return a;
  const o = ft(t);
  o && (a.fill = o.color, o.opacity < 1 && (a["fill-opacity"] = String(o.opacity)));
  const s = B(t, R.drawing, "gradFill");
  if (s) {
    const l = `ppt-gradient-${n}`, p = B(s, R.drawing, "lin"), i = W(p, "ang") / 6e4 * Math.PI / 180, g = Math.cos(i) * 0.5, h = Math.sin(i) * 0.5, $ = K("linearGradient", {
      id: l,
      x1: `${50 - g * 100}%`,
      y1: `${50 - h * 100}%`,
      x2: `${50 + g * 100}%`,
      y2: `${50 + h * 100}%`
    }), m = B(s, R.drawing, "gsLst");
    for (const w of Array.from((m == null ? void 0 : m.children) ?? []).sort((A, E) => W(A, "pos") - W(E, "pos"))) {
      const A = W(w, "pos") / 1e3, E = Array.from(w.children).find((x) => x.namespaceURI === R.drawing) ?? null, S = jt(E);
      $.append(K("stop", { offset: `${A}%`, "stop-color": S.color, "stop-opacity": S.opacity }));
    }
    e.append($), a.fill = `url(#${l})`;
  }
  const r = B(t, R.drawing, "ln");
  if (r) {
    const l = B(r, R.drawing, "noFill"), p = X(t.parentElement, R.drawing, "lnRef"), i = ft(r) ?? (!l && p && jt(p.firstElementChild));
    if (i) {
      a.stroke = i.color, a["stroke-width"] = String(Z(W(r, "w", 9525))), a["stroke-linecap"] = r.getAttribute("cap") === "rnd" ? "round" : "butt", a["stroke-linejoin"] = "round", i.opacity < 1 && (a["stroke-opacity"] = String(i.opacity));
      const g = (c = B(r, R.drawing, "prstDash")) == null ? void 0 : c.getAttribute("val");
      if (g && g !== "solid") {
        const h = Number(a["stroke-width"]);
        a["stroke-dasharray"] = g === "sysDash" ? `${3 * h} ${h}` : `${4 * h} ${3 * h}`;
      }
    } else l && (a.stroke = "none");
  }
  return a;
}
function ue(t, e, n, a, o) {
  const s = (C, I, P) => {
    const H = o * C, N = e + o * (I - e);
    return [H, N, 2 * (1 - o) * H + o * o * (t - a), N * (1 - o) + o * (I + o * (P - I))];
  }, [r, c, l, p] = s(0.24 * t, 0.16 * n, n / 2), [i, g, h, $] = s(0.31 * t, 1.14 * n, 1.5 * n), m = Math.atan2((n - e) * (1 - o), 0.275 * t * (1 - o) + (t - a - 0.275 * t) * o), w = Math.cos(m), A = Math.sin(m), E = Math.sqrt(o), S = a * Math.tan(Math.PI / 30), x = (l + h) / 2, O = (p + $) / 2 + S * o, y = (n + S) * E;
  return `M0 ${e} Q${r} ${c} ${l} ${p} L${x + A * y} ${O - w * y} ${x + w * a * E} ${O + A * a * E} ${x - A * y} ${O + w * y} ${h} ${$} Q${i} ${g} 0 ${e}Z`;
}
function je(t, e, n) {
  const a = B(B(t, R.presentation, "spPr"), R.drawing, "prstGeom"), o = (a == null ? void 0 : a.getAttribute("prst")) ?? "rect", { width: s, height: r } = e, c = Math.min(s, r), l = (i, g) => {
    var $, m;
    const h = Array.from((($ = B(a, R.drawing, "avLst")) == null ? void 0 : $.children) ?? []).find((w) => w.getAttribute("name") === i);
    return h ? Number((m = h.getAttribute("fmla")) == null ? void 0 : m.split(" ")[1]) / 1e5 : g;
  }, p = (i) => K("path", { d: i, ...n });
  if (o === "line") return K("line", { x1: 0, y1: 0, x2: s, y2: r, ...n });
  if (o === "ellipse") return K("ellipse", { cx: s / 2, cy: r / 2, rx: s / 2, ry: r / 2, ...n });
  if (o === "downArrow") {
    const i = s * (1 - l("adj1", 0.5)) / 2, g = Math.max(0, r - c * l("adj2", 0.5));
    return p(`M${i} 0 H${s - i} V${g} H${s} L${s / 2} ${r} 0 ${g} H${i}Z`);
  }
  if (o === "plus") {
    const i = c * l("adj", 0.25);
    return p(`M${i} 0H${s - i}V${i}H${s}V${r - i}H${s - i}V${r}H${i}V${r - i}H0V${i}H${i}Z`);
  }
  if (o === "swooshArrow") {
    const i = c * l("adj1", 0.25), g = c * l("adj2", 0.25), h = p(ue(s, r, i, g, 1));
    return h.setAttribute("data-swoosh", [s, r, i, g].join(" ")), h;
  }
  if (o === "round2SameRect") {
    const i = c * l("adj1", 0.16667);
    return p(`M0 ${r}V${i}A${i} ${i} 0 0 1 ${i} 0H${s - i}A${i} ${i} 0 0 1 ${s} ${i}V${r}Z`);
  }
  return K("rect", { width: s, height: r, rx: o === "roundRect" ? c * l("adj", 0.16667) : 0, ...n });
}
function Ne(t, e) {
  const n = W(t, "rot") / 6e4, a = (t == null ? void 0 : t.getAttribute("flipH")) === "1" ? -1 : 1, o = (t == null ? void 0 : t.getAttribute("flipV")) === "1" ? -1 : 1, s = e.width / 2, r = e.height / 2;
  return `translate(${e.x} ${e.y}) translate(${s} ${r}) rotate(${n}) scale(${a} ${o}) translate(${-s} ${-r})`;
}
function Be(t, e) {
  const n = B(t, R.drawing, "chOff"), a = B(t, R.drawing, "chExt"), o = a && Z(W(a, "cx")) ? e.width / Z(W(a, "cx")) : 1, s = a && Z(W(a, "cy")) ? e.height / Z(W(a, "cy")) : 1, r = W(t, "rot") / 6e4, c = (t == null ? void 0 : t.getAttribute("flipH")) === "1" ? -1 : 1, l = (t == null ? void 0 : t.getAttribute("flipV")) === "1" ? -1 : 1, p = e.width / 2, i = e.height / 2;
  return `translate(${e.x} ${e.y}) translate(${p} ${i}) rotate(${r}) scale(${c} ${l}) translate(${-p} ${-i}) scale(${o} ${s}) translate(${-Z(W(n, "x"))} ${-Z(W(n, "y"))})`;
}
function Ve({ x: t, y: e, width: n, height: a }, o) {
  const s = t + n / 2, r = e + a / 2;
  return ["572", "546", "749", "570", "4", "3"].includes(o) ? "paper" : s < 390 ? "task" : r > 730 ? s < 1464 ? "request" : "agent" : s > 1464 ? "cost" : s < 761 ? r < 395 ? "early-history" : "early-selection" : r < 395 ? "late-history" : "late-selection";
}
function pe(t, e) {
  const n = B(B(t, R.drawing, "effectLst"), R.drawing, "outerShdw");
  if (!n) return "";
  const a = Z(W(n, "blurRad")) / 2, o = Z(W(n, "dist")), s = W(n, "dir"), r = s / 6e4 * Math.PI / 180, c = W(X(n, R.drawing, "alpha"), "val", 4e4) / 1e5, l = "ppt-shadow-" + [a, o, s, c].join("-").replaceAll(".", "_");
  if (!e.querySelector("#" + l)) {
    const p = K("filter", {
      id: l,
      x: "-36%",
      y: "-65%",
      width: "172%",
      height: "230%",
      "color-interpolation-filters": "sRGB"
    });
    p.append(K("feDropShadow", {
      dx: o * Math.cos(r),
      dy: o * Math.sin(r),
      stdDeviation: a,
      "flood-color": "#000",
      "flood-opacity": c
    })), e.append(p);
  }
  return "url(#" + l + ")";
}
const he = '"Comic Sans MS", "Chalkboard SE", "Comic Neue", "Trebuchet MS", sans-serif', ze = {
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
function xt(t, e = t.value) {
  return Array.from(e).reduce((n, a) => {
    var o;
    return n + (((o = ze[a]) == null ? void 0 : o[t.bold ? 1 : 0]) ?? 540);
  }, 0) * t.size / 1e3;
}
function We(t, e) {
  const n = [[]];
  let a = 0;
  for (const o of t) {
    const s = Number.isFinite(e) ? o.value.split(new RegExp("(?<=\\s|-)", "u")) : [o.value];
    for (const r of s) {
      a && a + xt(o, r.trimEnd()) > e + 0.4 && r.trim() && (n.push([]), a = 0);
      const c = n.at(-1), l = c.at(-1);
      l && l.bold === o.bold && l.size === o.size && l.color === o.color && l.shadow === o.shadow ? l.value += r : c.push({ ...o, value: r }), a += xt(o, r);
    }
  }
  return n.filter((o) => o.length);
}
function De(t, e, n, a, o, s) {
  var x, O, y, C;
  const r = B(t, R.presentation, "txBody");
  if (!r || !X(r, R.drawing, "t")) return;
  const c = B(r, R.drawing, "bodyPr"), l = B(r, R.drawing, "lstStyle"), p = B(l, R.drawing, "lvl1pPr") ?? B(l, R.drawing, "defPPr"), i = ((x = X(t, R.drawing, "prstGeom")) == null ? void 0 : x.getAttribute("prst")) === "ellipse", g = K("g", { class: "method-source-text", transform: `scale(${1 / o} ${1 / s})` }), h = n.width * o, $ = n.height * s, m = Z(W(c, "lIns", 91440)), w = Z(W(c, "rIns", 91440)), A = Z(W(c, "tIns", 45720)), E = (c == null ? void 0 : c.getAttribute("wrap")) === "square" ? h - m - w : 1 / 0;
  let S = A;
  for (const I of Array.from(r.children).filter((P) => P.localName === "p")) {
    const P = B(I, R.drawing, "pPr"), H = B(P, R.drawing, "defRPr") ?? B(p, R.drawing, "defRPr"), N = (P == null ? void 0 : P.getAttribute("algn")) ?? (p == null ? void 0 : p.getAttribute("algn")) ?? "l", j = W(X(B(P, R.drawing, "lnSpc"), R.drawing, "spcPct"), "val", 1e5) / 1e5, q = [[]];
    for (const k of Array.from(I.children)) {
      if (k.localName === "br") {
        q.push([]);
        continue;
      }
      const F = (O = B(k, R.drawing, "t")) == null ? void 0 : O.textContent;
      if (!F) continue;
      const d = B(k, R.drawing, "rPr"), v = {
        value: F,
        size: W(d, "sz", W(H, "sz", 1880)) / 100,
        bold: ((d == null ? void 0 : d.getAttribute("b")) ?? (H == null ? void 0 : H.getAttribute("b"))) === "1",
        color: ((y = ft(d)) == null ? void 0 : y.color) ?? ((C = ft(H)) == null ? void 0 : C.color) ?? (i ? "#fff" : "#000"),
        shadow: pe(d, a)
      }, b = q.at(-1).at(-1);
      b && b.size === v.size && b.bold === v.bold && b.color === v.color && b.shadow === v.shadow ? b.value += F : q.at(-1).push(v);
    }
    for (const k of q.flatMap((F) => We(F, E))) {
      const F = Math.max(...k.map((f) => f.size)), d = F * 1.2 * j, v = k.reduce((f, T) => f + xt(T), 0);
      let b = N === "ctr" ? (h - v) / 2 : N === "r" ? h - w - v : m;
      const L = i ? $ / 2 + F * 0.345 : S + F * (0.955 + (j - 1) * 0.72);
      for (const f of k) {
        const T = xt(f);
        if (f.value.trim()) {
          const V = K("text", {
            x: b,
            y: L,
            "font-family": he,
            "font-size": f.size,
            "font-weight": f.bold ? "bold" : "normal",
            "xml:space": "preserve",
            fill: f.color,
            textLength: T,
            lengthAdjust: "spacingAndGlyphs"
          });
          f.shadow && V.setAttribute("filter", f.shadow), V.textContent = f.value, g.append(V);
        }
        b += T;
      }
      S += d;
    }
  }
  e.append(g);
}
function Ge(t, e, n, a, o) {
  var O, y, C;
  const s = X(e, R.drawing, "blip"), r = (s == null ? void 0 : s.getAttributeNS(R.relationships, "embed")) ?? ((O = e.getElementsByTagNameNS("*", "svgBlip")[0]) == null ? void 0 : O.getAttributeNS(R.relationships, "embed")), c = (y = t.relationships.get(r ?? "")) == null ? void 0 : y.split("/").at(-1);
  if (!c) throw new Error("Missing slide image " + o);
  const l = B(e, R.presentation, "spPr"), p = (C = X(l, R.drawing, "camera")) == null ? void 0 : C.getAttribute("prst"), i = K("g", { class: "method-photo" }), { width: g, height: h } = a;
  if (p === "isometricRightUp") {
    const I = Math.SQRT1_2, P = Math.sqrt(1 / 6), H = Math.sqrt(2 / 3);
    i.dataset.projection = p, i.setAttribute(
      "transform",
      `matrix(${I} ${-P} 0 ${H} ${g * (1 - I) / 2} ${(h * (1 - H) + g * P) / 2})`
    );
  }
  const $ = X(e, R.drawing, "srcRect"), m = (I) => W($, I) / 1e5, w = g / (1 - m("l") - m("r")), A = h / (1 - m("t") - m("b")), E = W(B(s, R.drawing, "alphaModFix"), "amt", 1e5) / 1e5, S = K("image", {
    href: de + "media/" + c,
    preserveAspectRatio: "none",
    x: -w * m("l"),
    y: -A * m("t"),
    width: w,
    height: A,
    opacity: E
  });
  if ($) {
    const I = K("clipPath", { id: "ppt-crop-" + o });
    I.append(K("rect", { width: g, height: h })), t.defs.append(I), S.setAttribute("clip-path", "url(#ppt-crop-" + o + ")");
  }
  const x = Gt(l, t.defs, o);
  x.fill !== "none" && i.append(K("rect", { width: g, height: h, fill: x.fill })), i.append(S), x.stroke !== "none" && i.append(K("rect", { width: g, height: h, ...x, fill: "none", class: "method-photo-edge" })), n.append(i), t.pictures.set(o, { ...a, group: n, projection: i, image: S });
}
function Ke(t, e, n, a, o) {
  const s = B(t, R.presentation, "spPr"), r = Gt(s, e.defs, o), c = X(s, R.drawing, "tailEnd");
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
  const p = 1 - l / Math.max(1, Math.hypot(a.width, a.height));
  n.append(K("line", { x1: 0, y1: 0, x2: a.width * p, y2: a.height * p, ...r }));
}
function Ue(t, e, n, a) {
  var H, N, j, q;
  const o = (H = X(t, R.chart, "chart")) == null ? void 0 : H.getAttributeNS(R.relationships, "id"), s = (N = e.relationships.get(o ?? "")) == null ? void 0 : N.split("/").at(-1), r = e.charts.get(s ?? "");
  if (!r) throw new Error("Missing chart data");
  const c = X(r, R.chart, "ser"), l = Array.from(B(c, R.chart, "val").getElementsByTagNameNS(R.chart, "v"), (k) => Number(k.textContent)), p = Array.from(c.getElementsByTagNameNS(R.chart, "dPt"), (k) => {
    var F;
    return ((F = ft(B(k, R.chart, "spPr"))) == null ? void 0 : F.color) ?? "#a9cdeb";
  }), i = Math.max(...l) < 30 ? 5 : 20, g = Math.ceil(Math.max(...l) / i) * i, h = W(X(r, R.chart, "gapWidth"), "val") / 100, $ = X(r, R.chart, "manualLayout"), m = (k) => W(B($, R.chart, k), "val"), w = 33.3, A = a.height * m("y"), E = a.height * m("h"), S = Math.min(a.width * m("w"), a.width - w - 1.8), x = S / l.length, O = x / (1 + h), y = X(r, R.chart, "valAx"), C = X(B(y, R.chart, "majorGridlines"), R.drawing, "ln"), I = X(y, R.drawing, "defRPr"), P = W(I, "sz", 1400) / 100;
  for (let k = 0; k <= g; k += i) {
    const F = A + E * (1 - k / g);
    n.append(K("line", {
      x1: w,
      x2: w + S,
      y1: F,
      y2: F,
      stroke: ((j = ft(C)) == null ? void 0 : j.color) ?? "#d9d9d9",
      "stroke-width": Z(W(C, "w", 9525))
    }));
    const d = K("text", {
      x: w - 14,
      y: F + P * 0.32,
      "text-anchor": "end",
      fill: ((q = ft(I)) == null ? void 0 : q.color) ?? "#595959",
      "font-size": P,
      "font-family": he
    });
    d.textContent = String(k), n.append(d);
  }
  l.forEach((k, F) => {
    const d = E * k / g;
    n.append(K("rect", {
      class: "method-bar",
      "data-value": k,
      fill: p[F],
      x: w + (F + 0.5) * x - O / 2,
      y: A + E - d,
      width: O,
      height: d
    }));
  });
}
function me(t, e, n, a, o = 1, s = 1) {
  for (const r of Ie(t)) {
    const c = r.localName;
    if (!["sp", "pic", "cxnSp", "grpSp", "graphicFrame"].includes(c)) continue;
    const l = Fe(r), p = l.getAttribute("id"), i = c === "grpSp", g = Te(r, i ? "group" : c === "graphicFrame" ? "frame" : "shape"), h = Oe(g), $ = a ?? Ve(h, p), m = K("g", {
      "data-source-id": p,
      "data-source-type": c,
      "data-source-name": l.getAttribute("name") || c,
      "data-region": $,
      transform: i ? Be(g, h) : Ne(g, h)
    }), w = B(r, R.presentation, "spPr"), A = pe(w, n.defs);
    if (A && m.setAttribute("filter", A), i) {
      const E = B(g, R.drawing, "chExt");
      me(r, m, n, $, o * h.width / Z(W(E, "cx")), s * h.height / Z(W(E, "cy")));
    } else if (c === "pic") Ge(n, r, m, h, p);
    else if (c === "graphicFrame") Ue(r, n, m, h);
    else if (c === "cxnSp") Ke(r, n, m, h, p);
    else {
      const E = Gt(w, n.defs, p);
      (E.fill !== "none" || E.stroke !== "none") && m.append(je(r, h, E)), De(r, m, h, n.defs, o, s);
    }
    e.append(m);
  }
}
function Ye(t) {
  const e = /* @__PURE__ */ new Map();
  for (const n of Array.from(t.getElementsByTagNameNS(R.packageRelationships, "Relationship"))) {
    const a = n.getAttribute("Id"), o = n.getAttribute("Target");
    a && o && e.set(a, o);
  }
  return e;
}
function Ze(t) {
  const e = new DOMParser().parseFromString(t, "application/xml");
  if (e.getElementsByTagName("parsererror").length) throw new Error("The PowerPoint source XML could not be read.");
  return e;
}
async function _e(t) {
  const e = await fetch(t);
  if (!e.ok) throw new Error(`Could not load ${t} (${e.status}).`);
  return e.text();
}
async function Xe(t) {
  const [e, n, a, o, s, r] = await Promise.all([
    "slides/slide1.xml",
    "slides/_rels/slide1.xml.rels",
    "presentation.xml",
    "theme/theme1.xml",
    "charts/chart1.xml",
    "charts/chart2.xml"
  ].map((A) => _e(de + A).then(Ze)));
  He(o);
  const c = X(a, R.presentation, "sldSz"), l = Z(W(c, "cx")), p = Z(W(c, "cy")), i = {
    relationships: Ye(n),
    pictures: /* @__PURE__ */ new Map(),
    defs: K("defs"),
    charts: /* @__PURE__ */ new Map([["chart1.xml", s], ["chart2.xml", r]])
  }, g = X(e, R.presentation, "spTree");
  if (!g || !l || !p) throw new Error("Invalid PowerPoint slide");
  t.setAttribute("viewBox", `0 0 ${l} ${p}`), t.setAttribute("width", String(l)), t.setAttribute("height", String(p));
  const h = K("g", { class: "method-slide" });
  me(g, h, i);
  const $ = K("clipPath", { id: "method-window" }), m = K("rect", { width: l, height: p });
  $.append(m), i.defs.append($);
  const w = K("g", { "clip-path": "url(#method-window)" });
  return w.append(h), t.replaceChildren(i.defs, w), { width: l, height: p, layer: h, crop: m, pictures: i.pictures };
}
const nt = 0.55, J = 8.85, tt = 10.25, rt = 18.55, qt = rt + 1.76, it = 23, fe = [["Overview", 0], ["Early", nt + 0.35], ["Late", tt + 0.35], ["Cost", rt + 0.38]], ge = "M3 1.5 14 8 3 14.5Z", Qe = "M3 2h3.5v12H3zM9.5 2H13v12H9.5z", be = "M9 4H4V9M15 4H20V9M4 15V20H9M20 15V20H15", Je = "M5 5L19 19M5 19L19 5", to = `
  <div class="method-figure" id="method-figure">
    <figure class="method-reader" aria-label="SKIM framework">
      <p class="method-loading" role="status">Loading figure…</p>
      <svg class="method-scene" role="img" aria-label="Early and late in the task, SKIM selects images, text, actions and memories. A stable prefix, selected history and the current observation go to the agent for its next action. The charts compare input tokens and latency." focusable="false"></svg>
      <figcaption class="method-toolbar">
        <button type="button" data-figure-play disabled>
          <svg aria-hidden="true" viewBox="0 0 16 16"><path d="${ge}"/></svg><span>Play</span>
        </button>
        <div class="chapters" role="group" aria-label="Task stage">
          ${fe.map(([t], e) => `<button type="button" aria-pressed="${e === 0}" disabled>${t}</button>`).join("")}
        </div>
        <label class="scrub">
          <input type="range" min="0" max="${it}" step="0.01" value="0" aria-label="Playback position in seconds" disabled>
          <span>0:00 / 0:${it}</span>
        </label>
        <div class="figure-stage" role="status" aria-atomic="true"><b>SKIM</b><span> · Overview</span></div>
        <button type="button" data-figure-expand aria-label="Expand figure" disabled>
          <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="${be}"/></svg>
        </button>
      </figcaption>
      <svg class="method-focus" aria-hidden="true">
        <defs><clipPath id="sc-window"><rect/></clipPath></defs>
        <use href="#sc-figure" clip-path="url(#sc-window)"/>
      </svg>
    </figure>
    <dialog class="method-dialog" aria-label="Expanded SKIM figure"></dialog>
  </div>`;
function eo(t, e, n) {
  const a = t.layer.parentElement;
  a.id = "sc-figure";
  const o = e.querySelector("rect"), s = (d) => Math.min(1, Math.max(0, d)), r = (d, v, b) => {
    const L = s((d - v) / (b - v));
    return L * L * (3 - 2 * L);
  }, c = (d, v, b, L, f) => r(d, v, b) * (1 - r(d, L, f)), l = (d, v, b) => d + (v - d) * b, p = [], i = (d, v, b) => {
    const L = K(v, b);
    return d.append(L), L;
  }, g = i(a, "g", { "aria-hidden": "true", "pointer-events": "none" }), h = i(a, "g", { "aria-hidden": "true", "pointer-events": "none" }), $ = (d, v) => {
    const b = s(v).toFixed(3);
    d.getAttribute("opacity") !== b && d.setAttribute("opacity", b);
  }, m = "#117560", w = "#c02943", A = "#226b9d", E = "#983b88", S = (d) => 0.81 * c(d, nt, nt + 0.38, it - 0.65, it - 0.05), x = (d) => t.layer.querySelector('[data-source-id="' + d + '"]'), O = ([d, v, b, L], f = 0) => ({ x: d - f, y: v - f, width: b + f * 2, height: L + f * 2 });
  function y(d, v) {
    const b = i(g, "rect", { ...O(d), fill: "white" });
    p.push((L) => $(b, S(L) * (1 - v(L))));
  }
  function C(d, v, b = m, L = 3, f = 5, T = 12) {
    const V = i(h, "rect", { ...O(d, L), rx: T, fill: "none", stroke: b, "stroke-width": f });
    p.push((z) => $(V, v(z)));
  }
  function I(d, v, b, L) {
    const f = i(h, "g", { fill: L }), T = i(f, "path", { d, fill: "none", stroke: L, "stroke-width": 5.5, "stroke-linecap": "round", pathLength: 1, "stroke-dasharray": "1 1" }), V = i(f, "circle", { r: 8.5, stroke: "white", "stroke-width": 2.5 }), z = T.getTotalLength();
    p.push((U) => {
      const Y = c(U, v - 0.04, v + 0.1, b, b + 0.32);
      if ($(f, n.matches ? 0 : Y), !Y || n.matches) return;
      const _ = r(U, v, b);
      T.setAttribute("stroke-dashoffset", String(1 - _));
      const G = T.getPointAtLength(z * _);
      V.setAttribute("cx", String(G.x)), V.setAttribute("cy", String(G.y));
    });
  }
  function P(d, v, b, L) {
    const f = t.pictures.get(String(d)), T = t.pictures.get(String(v)), V = i(h, "g", {}), z = f.projection.cloneNode(!0);
    z.querySelector("image").setAttribute("opacity", String(1));
    const U = z.querySelector(".method-photo-edge") || i(z, "rect", { fill: "none", width: f.width, height: f.height });
    U.setAttribute("stroke", m), U.setAttribute("stroke-width", String(4)), V.append(z), p.push((Y) => {
      $(T.group, 1 - 0.92 * c(Y, nt, nt + 0.4, L - 0.24, L));
      const _ = c(Y, b - 0.22, b + 0.04, L - 0.1, L + 0.08);
      if ($(V, n.matches ? 0 : _), !_ || n.matches) return;
      const G = r(Y, b, L), u = l(f.width, T.width, G), M = l(f.height, T.height, G), D = 1 - 0.36 * Math.sin(Math.PI * G), Q = l(f.x, T.x, G) + u * (1 - D) / 2, ot = l(f.y, T.y, G) + M * (1 - D) / 2;
      V.setAttribute("transform", "translate(" + Q + " " + ot + ") scale(" + u * D / f.width + " " + M * D / f.height + ")");
    });
  }
  function H({ from: d, to: v, at: b, dest: L }, f) {
    const [T, V, z, U] = b, [Y, _, G, u] = L, M = d.map(x), D = v.map(x), Q = i(h, "g", {}), ot = i(Q, "rect", { rx: 5, fill: "#e2f6eb", stroke: m, "stroke-width": 3 }), et = i(Q, "g", {});
    M.forEach((ct) => et.append(ct.cloneNode(!0)));
    const lt = et.getBBox(), dt = Math.min(1, (z - 9) / lt.width, (U - 5) / lt.height), ut = (z - lt.width * dt) / 2 - lt.x * dt, At = (U - lt.height * dt) / 2 - lt.y * dt;
    et.setAttribute("transform", "translate(" + ut + " " + At + ") scale(" + dt + ")");
    const st = f + 0.95;
    p.push((ct) => {
      const Zt = c(ct, f - 0.42, f - 0.17, st + 0.07, st + 0.39), Me = r(ct, st - 0.2, st + 0.03), Ae = c(ct, f - 0.42, f - 0.17, f + 0.2, f + 0.53);
      if (M.forEach((Rt) => $(Rt, 1 - Ae)), D.forEach((Rt) => $(Rt, 1 - c(ct, nt, nt + 0.38, st - 0.2, st + 0.03))), $(Q, Zt), !Zt) return;
      const kt = n.matches ? +(ct > st - 0.16) : r(ct, f, st), Et = 1 - 0.19 * Math.sin(kt * Math.PI), _t = n.matches ? kt : r(ct, st - 0.31, st), Xt = l(z, G, _t), Qt = l(U, u, _t), Ee = l(T + z / 2, Y + G / 2, kt), Re = l(V + U / 2, _ + u / 2, kt);
      Q.setAttribute("transform", "translate(" + (Ee - Et * Xt / 2) + " " + (Re - Et * Qt / 2) + ") scale(" + Et + ")"), ot.setAttribute("width", String(Xt)), ot.setAttribute("height", String(Qt)), ot.setAttribute("fill-opacity", String(1 - 0.9 * Me)), $(et, 1 - r(ct, st - 0.32, st - 0.1));
    });
  }
  const N = [
    {
      start: nt,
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
  ], j = (d) => (v) => Math.max(d(v - nt), d(v - tt)), q = (d, v) => c(d, v, v + 0.36, 8.08, 8.48);
  y([85, 90, 291, 43], (d) => 1 - r(d, rt - 0.3, rt + 0.2)), y([747, 94, 27, 44], (d) => c(d, J, J + 0.35, tt, tt + 0.35)), y([747, 138, 26, 584], (d) => 0.12), y([88, 336, 286, 51], (d) => c(d, J - 0.15, J + 0.16, J + 0.56, J + 0.95)), y([88, 387, 286, 203], (d) => c(d, J + 0.05, J + 0.47, tt - 0.1, tt + 0.28)), C([91, 391, 279, 195], (d) => c(d, J + 0.05, J + 0.47, tt - 0.1, tt + 0.28)), y([88, 590, 286, 51], (d) => c(d, J + 0.61, J + 0.98, tt, tt + 0.32)), I("M230 340 V382", J - 0.13, J + 0.39, w), I("M230 595 V637", J + 0.87, tt + 0.11, w);
  for (const { start: d, taskY: v, x: b, w: L, center: f, images: T, records: V, skipped: z, route: U } of N) {
    const Y = (u) => (M) => u(M - d), _ = Y((u) => q(u, 0));
    y([88, v - 4, 286, 203], _), C([91, v, 279, 195], _), y([b - 1, 91, L + 1, 45], _), y([b - 1, 136, L + 1, 259], Y((u) => q(u, 0) * (1 - 0.7 * r(u, 2.2, 3.72)))), C([b, 100, L, 294], Y((u) => c(u, 0, 0.36, 1.34, 1.94))), y([b - 1, 395, L + 1, 60], Y((u) => c(u, 1, 1.35, 3.46, 4.1))), C([f - 97, 408, 194, 34], Y((u) => c(u, 1.1, 1.43, 2.98, 3.54)), w, 2, 4, 10), y([b - 1, 455, L + 1, 269], Y((u) => q(u, 1.99) * (1 - 0.36 * r(u, 5.32, 6.16)))), C([b, 457, L, 264], Y((u) => c(u, 3.19, 3.57, 4.19, 4.68))), T.forEach(([u, M], D) => {
      const Q = d + 1.68 + D * 0.185;
      P(u, M, Q, Q + 1.05);
    });
    const G = z.map(x);
    p.push((u) => {
      const M = 1 - 0.84 * c(u - d, 1.24, 1.69, 3.27, 3.9);
      G.forEach((D) => $(D, M));
    }), V.forEach((u) => H(u, d + u.delay)), I(U, d + 4.08, d + 4.95, A), I("M1466 765 H1535", d + 5.92, d + 6.42, E), I("M1626 786 V805", d + 6.6, d + 7.06, E);
  }
  y([390, 724, 1075, 34], j((d) => q(d, 4.03))), y([390, 758, 326, 95], j((d) => q(d, 3.78))), y([716, 758, 49, 95], j((d) => q(d, 4.28))), y([765, 758, 308, 95], j((d) => q(d, 4.57))), y([1073, 758, 50, 95], j((d) => q(d, 4.99))), y([1123, 758, 342, 95], j((d) => q(d, 5.17)));
  for (const [d, v, b] of [[400, 305, 3.78], [774, 289, 4.57], [1134, 317, 5.17]])
    C([d, 764, v, 62], j((L) => c(L, b, b + 0.31, b + 0.64, b + 1)), A, 2, 5, 10);
  C([391, 742, 1071, 107], j((d) => c(d, 5.56, 5.91, 6.22, 6.62)), A, 1, 4), y([1465, 736, 70, 57], j((d) => q(d, 5.84))), y([1535, 736, 189, 52], j((d) => q(d, 6.15))), y([1535, 788, 189, 15], j((d) => q(d, 6.53))), y([1535, 803, 189, 55], j((d) => q(d, 6.85))), C([1538, 744, 175, 41], j((d) => c(d, 6.12, 6.44, 6.72, 7)), E), C([1538, 806, 174, 40], j((d) => c(d, 6.86, 7.17, 8.08, 8.42)), m), y([1476, 90, 303, 81], (d) => r(d, rt, rt + 0.34)), y([1476, 443, 303, 9], (d) => r(d, rt, rt + 0.34));
  for (const [d, v, b, L] of [[175, rt, 63, 453], [456, qt, 459, 466]]) {
    y([1476, d - 4, 303, 272], (G) => r(G, v, v + 0.42)), C([1484, d, 283, 262], (G) => c(G, v, v + 0.41, v + 1.53, v + 1.9), m, 3, 4);
    const f = x(b).querySelector("[data-swoosh]"), T = x(L), [V, z, U, Y] = f.getAttribute("data-swoosh").split(" ").map(Number);
    let _ = 1;
    p.push((G) => {
      const u = 1 - r(G, nt, nt + 0.38), M = G < v ? 1 : r(G, v + 0.3, v + 1.23), D = Math.max(u, r(G, v + 0.32, v + 0.52));
      $(f, D), $(T, Math.max(u, r(G, v + 1.23, v + 1.43)));
      const Q = n.matches ? 1 : M;
      _ !== Q && (f.setAttribute("d", ue(V, z, U, Y, Q)), _ = Q);
    });
  }
  function k(d) {
    if (d < nt || d >= it - 0.35) return ["SKIM", "Overview", 0];
    if (d >= rt) return ["Task cost", d < qt ? "Input Tokens" : "Wall-Clock Latency", 3];
    if (d >= J && d < tt) return ["Mid", "Task progress", -1];
    const v = d >= tt, b = d - (v ? tt : nt), L = b < 1.1 ? "Full History" : b < 3.22 ? "SKIM Select" : b < 3.78 ? "SKIM Context" : b < 4.57 ? "Stable Prefix" : b < 5.17 ? "Selected History" : b < 6.12 ? "Current Observation" : b < 6.86 ? "Agent" : "Next Action";
    return [v ? "Late" : "Early", L, v ? 2 : 1];
  }
  function F(d, v) {
    const b = d >= nt && d < it - 0.35;
    if (e.hasAttribute("data-active") !== b && e.toggleAttribute("data-active", b), !b || !v) return;
    let L;
    if (d >= rt) L = [1473, d < qt ? 162 : 444, 308, 286];
    else if (d >= J && d < tt) L = [75, 378, 312, 223];
    else {
      const { x: T, w: V, start: z } = N[d >= tt ? 1 : 0], U = d - z;
      if (U < 3.86) {
        const Y = n.matches ? +(U >= 2.5) : r(U, 1.55, 3.25);
        L = [T - 10, 90 + Y * 324, V + 20, 322];
      } else U < 6.09 ? L = [379 + 378 * (n.matches ? +(U >= 5.16) : r(U, 4.15, 5.69)), 717, 712, 142] : L = [1464, 729, 266, 134];
    }
    const f = L.join(" ");
    if (e.getAttribute("viewBox") !== f) {
      e.setAttribute("viewBox", f);
      for (const [T, V] of Object.entries(O(L))) o.setAttribute(T, String(V));
    }
  }
  return {
    magnify: F,
    draw(d, v) {
      return p.forEach((b) => b(d)), F(d, v), k(d);
    }
  };
}
const Jt = (t) => "0:" + String(Math.floor(t)).padStart(2, "0");
function oo(t) {
  const e = t.querySelector("#method-figure"), n = e.querySelector("figure"), a = n.querySelector(".method-scene"), o = n.querySelector(".method-loading"), s = matchMedia("(prefers-reduced-motion: reduce)");
  Xe(a).then((r) => {
    const c = eo(r, n.querySelector(".method-focus"), s), l = n.querySelector("[data-figure-play]"), p = n.querySelectorAll(".chapters button"), i = n.querySelector(".scrub input"), g = n.querySelector(".scrub span"), h = n.querySelector(".figure-stage b"), $ = n.querySelector(".figure-stage span"), m = n.querySelector("[data-figure-expand]"), w = e.querySelector("dialog");
    let A = 0, E = 0, S = 0, x = !1, O = !1, y = n.clientWidth <= 710, C = !0, I = 0;
    function P() {
      const [k, F, d] = c.draw(A, y);
      i.value = A.toFixed(2);
      const v = Jt(A) + " / " + Jt(it);
      g.textContent !== v && (g.textContent = v), h.textContent !== k && (h.textContent = k), $.textContent !== " · " + F && ($.textContent = " · " + F), I !== d && (p.forEach((b, L) => b.setAttribute("aria-pressed", String(L === d))), I = d);
    }
    function H(k) {
      !x || !n.isConnected || (E && (A = Math.min(it, A + (k - E) / 1e3)), E = k, P(), A >= it ? (C = !1, N(!1)) : S = requestAnimationFrame(H));
    }
    function N(k) {
      cancelAnimationFrame(S), E = 0, x = k, l.querySelector("span").textContent = k ? "Pause" : A >= it ? "Replay" : "Play", l.querySelector("path").setAttribute("d", k ? Qe : ge), k && !document.hidden && (S = requestAnimationFrame(H));
    }
    function j(k, F) {
      C = F, A = k, P(), N(F);
    }
    function q() {
      const k = O && !document.hidden && !s.matches && t.dataset.motion !== "paused";
      N(C && k);
    }
    l.addEventListener("click", () => j(A >= it ? 0 : A, !x)), p.forEach((k, F) => k.addEventListener("click", () => j(fe[F][1], F !== 0))), i.addEventListener("input", () => j(i.valueAsNumber, !1)), m.addEventListener("click", () => {
      if (w.open) {
        w.close();
        return;
      }
      e.style.minHeight = e.offsetHeight + "px", w.append(n), w.showModal(), m.setAttribute("aria-label", "Close expanded figure"), m.querySelector("path").setAttribute("d", Je), m.focus({ preventScroll: !0 });
    }), w.addEventListener("close", () => {
      e.prepend(n), e.style.removeProperty("min-height"), m.setAttribute("aria-label", "Expand figure"), m.querySelector("path").setAttribute("d", be), m.focus({ preventScroll: !0 });
    }), new ResizeObserver(([k]) => {
      y = k.contentRect.width <= 710, c.magnify(A, y);
    }).observe(n), "IntersectionObserver" in window && new IntersectionObserver(([d]) => {
      if (d.intersectionRatio >= 0.6) O = !0;
      else if (d.intersectionRatio < 0.1) O = !1;
      else return;
      q();
    }, { threshold: [0, 0.1, 0.6], rootMargin: "-70px 0px 0px" }).observe(n), document.addEventListener("visibilitychange", q), new MutationObserver(q).observe(t, { attributes: !0, attributeFilter: ["data-motion"] }), o.hidden = !0, n.querySelectorAll("button,input").forEach((k) => k.removeAttribute("disabled")), P();
  }).catch((r) => {
    o.textContent = "The figure could not load. Reload the page to try again.", console.error(r);
  });
}
function St(t, e, n, a) {
  return `<header class="section-head">
    <p class="eyebrow">${e}</p>
    <h2 id="${t}-title">${n}</h2>
  </header>`;
}
function no() {
  const t = document.querySelector(".section-nav"), e = [...t.querySelectorAll("a")].map((s) => ({
    link: s,
    target: document.getElementById(s.hash.slice(1))
  })), n = document.querySelector("#paper-abstract");
  let a;
  function o() {
    const s = e[0].target.getBoundingClientRect().top > 1;
    if (t.hidden !== s && (t.hidden = s), s) return;
    const r = Math.min(116, innerHeight * 0.25);
    let c = e[0];
    for (const l of e) {
      if (l.target.getBoundingClientRect().top > r) break;
      c = l;
    }
    scrollY + innerHeight >= document.documentElement.scrollHeight - 2 && (location.hash === "#results" && document.getElementById("results").getBoundingClientRect().top >= -1 || (c = e[e.length - 1])), a !== c.link && (a == null || a.removeAttribute("aria-current"), a = c.link, a.setAttribute("aria-current", "location"));
  }
  t.querySelector('a[href="#paper-abstract"]').addEventListener("click", () => {
    n.open = !0;
  }), window.addEventListener("scroll", o, { passive: !0 }), window.addEventListener("resize", o), window.addEventListener("hashchange", o), new ResizeObserver(o).observe(document.body), o();
}
const bt = (t) => {
  const e = Math.floor(t * 10 + 1e-3);
  return `${Math.floor(e / 600)}:${(e % 600 / 10).toFixed(1).padStart(4, "0")}`;
}, pt = matchMedia("(prefers-reduced-motion: reduce)");
function ao(t, e, n, a) {
  if (typeof IntersectionObserver > "u") return;
  let o = !1, s = !1;
  const r = new IntersectionObserver((l) => {
    o = l.some((p) => p.isIntersecting && p.intersectionRatio >= 0.35), c();
  }, { threshold: 0.35, rootMargin: "-70px 0px 0px" });
  function c() {
    s || !o || document.hidden || t.closest("[hidden]") || n.disabled || n.getAttribute("aria-pressed") === "true" || e.some((l) => l.readyState < 1 || l.error) || pt.matches || (s = !0, r.disconnect(), a());
  }
  e.forEach((l) => {
    l.addEventListener("loadedmetadata", c), l.addEventListener("play", () => {
      s = !0, r.disconnect();
    }, { once: !0 });
  }), document.addEventListener("visibilitychange", c), pt.addEventListener("change", c), r.observe(e[0]);
}
const ye = `
  <div class="replay-video-retry" data-video-retry hidden>
    <p class="replay-note" role="status">A recording could not load.</p>
    <button class="button" type="button">Reload video</button>
  </div>`;
function $e(t, e, n) {
  const a = t.querySelector("[data-video-retry]");
  function o() {
    a.hidden = !e.some((s) => s.error);
  }
  e.forEach((s) => {
    s.addEventListener("error", () => {
      n(), o();
    }), s.addEventListener("loadedmetadata", o);
  }), a.querySelector("button").addEventListener("click", () => {
    n();
    const s = String(Date.now());
    for (const r of e.filter((c) => c.error)) {
      const c = new URL(r.src);
      c.searchParams.set("reload", s), r.preload = "metadata", r.src = c.href;
    }
    o();
  }), o();
}
const Nt = 208, Bt = 122, so = 65, ro = 48, mt = 8, io = Array.from(
  { length: Math.ceil(Bt / mt) },
  (t, e) => Array.from({ length: Nt / mt }, (n, a) => {
    const o = a * mt, s = e * mt, r = (e * 37 + a * 17) % 43 / 42;
    return {
      x: o,
      y: s,
      height: Math.min(mt, Bt - s),
      delay: (1 - o / Nt) * 0.26 + r * 0.18,
      driftX: 12 + r * 51,
      driftY: -14 - (e * 19 + a * 29) % 34,
      spark: (e * 3 + a * 7) % 13 === 0
    };
  })
).flat();
function te(t, e, n) {
  const a = t.getContext("2d");
  a.clearRect(0, 0, t.width, t.height), a.fillStyle = "#7fe9d6";
  const o = (e instanceof HTMLImageElement ? e.naturalWidth : e.width) / Nt, s = (e instanceof HTMLImageElement ? e.naturalHeight : e.height) / Bt;
  for (const r of io) {
    const c = Math.max(0, (n - r.delay) / (1 - r.delay)), l = c * (0.55 + c * 0.45), p = Math.round(so + r.x + r.driftX * l), i = Math.round(ro + r.y + r.driftY * l), g = 1 - 0.7 * c;
    a.globalAlpha = 1 - c, a.drawImage(e, r.x * o, r.y * s, mt * o, r.height * s, p, i, Math.ceil(mt * g), Math.ceil(r.height * g)), r.spark && c > 0.06 && (a.globalAlpha = (1 - c) * 0.55, a.fillRect(p, i, Math.ceil(4 * g), Math.ceil(4 * g)));
  }
  a.globalAlpha = 1;
}
const ee = { pending: "Not yet observed", kept: "Included in model input", dropped: "Not included in model input", current: "Latest step, included in model input" };
function co(t, e, n, a) {
  return `<section class="memory-flow-method" aria-labelledby="replay-memory-${n}">
    <header><h4 id="replay-memory-${n}">${e}</h4><span class="memory-flow-budget"></span><span class="memory-flow-count"></span></header>
    <div class="memory-flow-board" data-phase="timeline">
      <ol class="memory-flow-grid" aria-label="Sampled visual observations in step order">${t.steps.map((o) => `<li class="memory-flow-record" data-state="pending">
        <div class="memory-flow-slot"><img src="${a(o)}" width="208" height="122" alt=""><canvas width="338" height="218" aria-hidden="true" hidden></canvas></div>
        <span class="replay-memory-label">Step ${o}</span></li>`).join("")}</ol>
      <div class="memory-flow-stack" aria-hidden="true" hidden><div class="memory-flow-deck"></div></div>
    </div></section>`;
}
function lo(t, e) {
  const n = t.querySelector(".memory-flow-board"), a = t.querySelector(".memory-flow-stack"), o = t.querySelector(".memory-flow-deck"), s = t.querySelector(".memory-flow-count"), r = t.querySelector(".memory-flow-budget"), c = [...t.querySelectorAll(".memory-flow-record")].map((h) => ({ element: h, image: h.querySelector("img"), canvas: h.querySelector("canvas"), state: "pending" }));
  let l = -1, p = !1, i = 0;
  function g() {
    cancelAnimationFrame(i), c.forEach(({ element: h, canvas: $ }) => {
      $.hidden = !0, h.classList.remove("is-dissolving");
    });
  }
  return (h, $, m, w, A, E) => {
    if (l === h && p === w && !E) return;
    g();
    const S = n.getBoundingClientRect();
    A && (A = S.bottom > 0 && S.top < innerHeight);
    const x = e.requests[h - 1], O = [], y = [];
    if (c.forEach((C, I) => {
      const P = e.steps[I], H = (x == null ? void 0 : x.states[I]) ?? "pending", N = H === "kept" && P === $ && !w ? "current" : H;
      N === "dropped" && (C.state === "kept" || C.state === "current") && C.image.naturalWidth && O.push(C), (N === "kept" || N === "current") && y.push(C), C.state = N, C.element.dataset.state = N, C.element.setAttribute("aria-label", `Step ${P} · ${ee[N]}`), C.element.title = ee[N];
    }), r.textContent = m === void 0 ? "—" : `${m.toLocaleString("en-US")} input tokens`, s.textContent = x ? `${x.images} / ${x.candidates} images sent · ${y.length} / ${c.length} sample cards included` : "Waiting for first request", a.hidden = !w || !y.length, w && y.length && !p) {
      const C = o.getBoundingClientRect();
      o.replaceChildren(...y.map(({ image: I }, P) => {
        const H = document.createElement("img");
        H.className = "memory-flow-layer", H.src = I.src, H.alt = "";
        const N = P - (y.length - 1) / 2;
        if (H.style.setProperty("--pile-layer", String(y.length - P)), H.style.setProperty("--pile-rest", `translate(${N * 7}px, ${N * 3}px) rotate(${N * 2}deg)`), A && C.width) {
          const j = I.getBoundingClientRect();
          H.style.setProperty("--pile-start", `translate(${j.left - C.left}px, ${j.top - C.top}px) scale(${j.width / C.width})`), H.style.setProperty("--pile-delay", `${P * 35}ms`), H.classList.add("memory-flow-layer-in");
        }
        return H;
      }));
    } else w || o.replaceChildren();
    if (n.dataset.phase = a.hidden ? "timeline" : "stack", A && !w && h > l && O.length) {
      const C = performance.now();
      for (const { element: P, canvas: H, image: N } of O)
        P.classList.add("is-dissolving"), te(H, N, 0), H.hidden = !1;
      const I = (P) => {
        const H = (P - C) / 520;
        if (H >= 1) {
          g();
          return;
        }
        for (const { canvas: N, image: j } of O) te(N, j, H);
        i = requestAnimationFrame(I);
      };
      i = requestAnimationFrame(I);
    }
    l = h, p = w;
  };
}
const Vt = {
  input: "Input tokens",
  cached: "Cached tokens",
  latency: "Request Latency"
}, $t = [
  { name: "Full History", color: "var(--full)" },
  { name: "SKIM", color: "var(--skim)" }
], ve = { time: 0, requests: 0, input: 0, cached: 0, latency: 0 };
function zt(t, e = !1) {
  const n = e ? Math.floor(t * 10 + 1e-3) / 10 : Math.floor(t);
  return `${Math.floor(n / 60)}:${(n % 60).toFixed(e ? 1 : 0).padStart(e ? 4 : 2, "0")}`;
}
function uo(t, e) {
  let n = ve;
  return t.map((a, o) => n = {
    time: e[o],
    requests: o + 1,
    input: n.input + (a.input ?? 0),
    cached: n.cached + (a.cached ?? 0),
    latency: n.latency + (a.latency ?? 0)
  });
}
function po(t, e) {
  for (let n = t.length - 1; n >= 0; n--)
    if (t[n].time <= e + 1e-3) return t[n];
  return ve;
}
const ho = new Intl.NumberFormat("en", { notation: "compact", maximumFractionDigits: 1 }), mo = new Intl.NumberFormat("en", { notation: "compact", maximumFractionDigits: 2 });
function fo(t) {
  const e = t.slice(1).map((o, s) => (o.y - t[s].y) / (o.x - t[s].x)), n = t.map((o, s) => {
    const r = e[s - 1], c = e[s];
    return s ? s === e.length ? r : r * c > 0 ? 2 * r * c / (r + c) : 0 : c;
  });
  let a = `M${t[0].x} ${t[0].y}`;
  for (let o = 1; o < t.length; o++) {
    const s = t[o - 1], r = t[o], c = (r.x - s.x) / 3;
    a += `C${s.x + c} ${s.y + c * n[o - 1]} ${r.x - c} ${r.y - c * n[o]} ${r.x} ${r.y}`;
  }
  return a;
}
function we(t, e, n, a = "real") {
  const o = a === "simulation", s = Math.max(...e.map((m) => m.cuts.length)), r = e.map(({ cuts: m, points: w }) => m.map((A) => po(w, A))), c = t.closest(".experiment-panel").id;
  t.innerHTML = `
    <div class="robot-plot-head">
      <div role="group" aria-label="Chart metric">
        ${Object.entries(Vt).map(([m, w]) => `<button type="button" data-log-metric="${m}" aria-pressed="${m === "input"}">${w}</button>`).join("")}
      </div>
      <span data-difference hidden></span>
    </div>
    <svg role="img"></svg>
    <div class="robot-axis">Task progress · ${n === "Steps" ? "steps completed" : "objects handled"}</div>`;
  const l = t.querySelector("svg"), p = t.querySelector("[data-difference]"), i = [...t.querySelectorAll("button")];
  let g = "input", h = [0, 0];
  function $() {
    const m = l.clientWidth;
    if (!m) return;
    const w = m < 455, A = w ? 37 : 46, E = m - 12, S = l.clientHeight - 25, x = r.map((f) => [0, ...f.map((T) => T[g])]), O = Math.max(...x.map((f) => f.at(-1))), y = o ? g === "latency" ? 10 : 1e4 : g === "latency" ? 60 : 1e5, C = Math.max(1, Math.ceil(O / (3 * y))) * 3 * y, I = (f) => A + f / s * (E - A), P = (f) => S - f / C * (S - 25), H = (f) => g !== "latency" ? (o && f < 1e6 ? ho : mo).format(f) : !o && f >= 60 ? `${+(f / 60).toFixed(1)}m` : `${+f.toFixed(1)}s`, N = (f, T, V, z = "middle") => `<text x="${f}" y="${T}" text-anchor="${z}">${V}</text>`;
    let j = "";
    for (let f = 0; f <= 3; f++) {
      const T = f * C / 3;
      j += `<path d="M${A} ${P(T)}H${E}" stroke="var(--line)" opacity="${f ? 0.55 : 1}"/>`, j += N(A - 6, P(T) + 4, H(T), "end");
    }
    const q = w && s > (o ? 9 : 6) ? s === 12 ? 2 : 3 : 1;
    for (let f = 0; f <= s; f++)
      f !== s && f % q || (j += N(I(f), S + 18, String(f)));
    const k = Math.min(...h), [F, d] = x.map((f) => f[k]);
    if (p.hidden = k === 0 || F === 0, p.hidden)
      p.textContent = "";
    else {
      const f = Math.round(1e3 * (d / F - 1)) / 10, T = n === "Steps" ? `step ${k}` : n === "Placed" ? `${k} placed` : `${k}/${s} ${n.toLowerCase()}`;
      p.innerHTML = `<strong>${f > 0 ? "+" : ""}${f.toFixed(1)}%</strong> at ${T}`, p.style.color = f < 0 ? "var(--signal)" : "var(--ink)", o || (j += `<path d="M${I(k)} ${P(F)}V${P(d)}" stroke="var(--muted)" stroke-dasharray="3 3"/>`);
    }
    const v = x.map((f, T) => {
      const { color: V } = e[T], z = h[T], U = f.slice(0, z + 1).map((M, D) => ({ x: I(D), y: P(M) })), Y = fo(U), _ = `${c}-wash-${T}`;
      j += `<defs><linearGradient id="${_}" x2="0" y2="1"><stop stop-color="${V}" stop-opacity=".1"/><stop offset="1" stop-color="${V}" stop-opacity="0"/></linearGradient></defs>
        <path d="${Y}V${S}H${A}Z" fill="url(#${_})"/>
        <path d="${Y}" stroke="${V}" stroke-width="2.6" fill="none" stroke-linecap="round"/>`, k && k < z && (j += `<circle cx="${I(k)}" cy="${P(f[k])}" r="3" fill="var(--tile)" stroke="${V}" stroke-width="2"/>`);
      const G = T === 0 ? w ? 120 : 144 : 102, u = U[z].x > E - G;
      return { ...U[z], text: `${$t[T].name}  ${H(f[z])}`, color: V, labelWidth: G, alignRight: u };
    }), b = v.map((f, T) => {
      const V = P(x[1 - T][k]);
      if (f.x > v[1 - T].x || f.y <= V) return f.y - 11;
      if (o && f.alignRight) {
        const z = Math.max(0, Math.floor((f.x - f.labelWidth - A) * s / (E - A)));
        return Math.min(S - 5, P(x[T][z]) + 18);
      }
      return f.alignRight && f.y + 30 < S ? f.y + 27 : f.y + 20 < S ? f.y + 17 : V - 11;
    }), L = v[1].y >= v[0].y ? 1 : 0;
    Math.abs(v[0].x - v[1].x) < 160 && Math.abs(b[0] - b[1]) < 17 && (b[1 - L] = Math.max(12, b[L] - 17), b[L] = Math.max(b[L], b[1 - L] + 17)), v.forEach((f, T) => {
      const { alignRight: V } = f;
      j += `<circle cx="${f.x}" cy="${f.y}" r="4.5" fill="${f.color}" stroke="var(--tile)" stroke-width="1.5"/>
        <g fill="${f.color}" font-weight="650">${N(f.x + (V ? -5 : 5), b[T], f.text, V ? "end" : "start")}</g>`;
    }), l.innerHTML = j, l.setAttribute("aria-label", `${Vt[g]} · ${v.map((f) => f.text).join(", ")}`);
  }
  return i.forEach((m) => m.addEventListener("click", () => {
    g = m.dataset.logMetric, i.forEach((w) => w.setAttribute("aria-pressed", String(w === m))), $();
  })), new ResizeObserver($).observe(l), (m) => {
    m.every((w, A) => w === h[A]) || (h = m, $());
  };
}
const go = { label: "LIBERO · Fill the basket", title: "Pack the cream cheese and tomato sauce.", eyebrow: "LIBERO-PRO · 10-Task · Task 00 · Agent-as-Policy · Seed 0", chapters: [0, 4, 7.95, 11.95, 15.95, 19.9, 23.9] }, bo = {
  libero: go,
  "libero-mug": { label: "LIBERO-PRO · Moka Pot", title: "Moka pot on the stove.", eyebrow: "LIBERO-PRO · 10-Swap · Task 02 · Agent-as-Policy · Seed 1", chapters: [0, 3.05, 6.1, 9.15, 12.2, 15.25, 18.3] },
  "libero-bowl": { label: "LIBERO · Bowl on plate", title: "Move the black bowl from the cabinet.", eyebrow: "LIBERO-PRO · Spatial-Task · Task 07 · Agent-as-Policy · Seed 2", chapters: [0, 2.5, 5.05, 7.6, 10.1, 12.6, 15.15] },
  "libero-drawer": { label: "LIBERO · Top drawer", title: "Store the cream cheese.", eyebrow: "LIBERO-PRO · Goal-Task · Task 03 · Agent-as-Policy · Seed 2", chapters: [0, 3.95, 7.9, 11.9, 15.85, 19.8, 23.75] },
  "libero-pudding": { label: "LIBERO · Pudding in basket", title: "Put away the chocolate pudding.", eyebrow: "LIBERO-PRO · Object-Task · Task 09 · Agent-as-Policy · Seed 1", chapters: [0, 1.2, 2.35, 3.5, 4.7, 5.9, 7.05] },
  "libero-cabinet": { label: "LIBERO · Bowl on cabinet", title: "Place the bowl on top of the drawer unit.", eyebrow: "LIBERO-PRO · Goal-Swap · Task 04 · Agent + VLA · Seed 2", chapters: [0, 2.25, 4.5, 6.8, 9.05, 11.3, 13.55] },
  "robocasa-toast": { label: "RoboCasa · Toast & serve", title: "Toast the bread and serve it.", eyebrow: "RoboCasa · Composite-Seen · Agent-as-Policy · Seed 3", chapters: [0, 17.4, 34.85, 52.3, 69.7, 87.1, 104.55] },
  "robocasa-scrub": { label: "RoboCasa · Cutting board", title: "Scrub the cutting board.", eyebrow: "RoboCasa · Composite-Seen · Agent-as-Policy · Seed 5", chapters: [0, 18.8, 37.55, 56.3, 75.1, 93.9, 112.65] },
  "robocasa-microwave": { label: "RoboCasa · Microwave", title: "Start the microwave.", eyebrow: "RoboCasa · Atomic · Agent-as-Policy · Seed 1", chapters: [0, 3.15, 6.35, 9.5, 12.65, 15.85, 19] },
  "robocasa-fridge": { label: "RoboCasa365 · Fridge Door", title: "Close the fridge door.", eyebrow: "RoboCasa365 · Atomic · Agent-as-Policy · Seed 2", chapters: [0, 4.95, 9.9, 14.85, 19.8, 24.75, 29.7] }
}, gt = $t.map((t) => t.name), Wt = new Intl.NumberFormat("en-US"), oe = (t) => `${t.toFixed(2)} s`, Lt = (t) => t === null ? "Not reported" : Wt.format(t), Pt = (t, e) => t.requests.reduce((n, a) => n + (a[e] ?? 0), 0), Kt = bo, ne = new URL(import.meta.url).searchParams.get("v"), yo = ne ? "?v=" + encodeURIComponent(ne) : "";
function ke(t, e) {
  return `./assets/replays/${t}/${e}${yo}`;
}
async function $o(t, e) {
  const { eyebrow: n, chapters: a } = Kt[e], o = (u) => ke(e, u), [s, r, c] = await Promise.all(
    ["episode.json", "frame-map.json", "memory.json"].map((u) => fetch(o(u)))
  );
  if (!s.ok || !r.ok || !c.ok) throw new Error("Could not load the local replay data.");
  const l = await s.json(), p = await r.json(), i = await c.json(), g = l.runs.map((u) => p[u.mode]), h = g.map(({ fps: u, endFrames: M }) => M[M.length - 1] / u), $ = Math.max(...h), m = l.runs.reduce((u, M) => u + M.requests.length, 0), w = l.runs.map((u) => u.requests.filter((M) => M.input !== null).length), A = l.runs.some((u, M) => w[M] < u.requests.length), E = g.some((u) => u.alignment === "estimated");
  t.innerHTML = `
    <div class="replay-panel">
      <header class="experiment-case-heading">
        <h3 id="${e}-title" data-instruction></h3>
        <button type="button" data-information-open aria-haspopup="dialog" aria-controls="${e}-information">Run details</button>
      </header>
      <div class="experiment-media replay-sim-pair">
        ${l.runs.map((u, M) => `
          <figure style="--run-color:${$t[M].color}">
            <figcaption><strong>${gt[M]}</strong><small><span data-step-count>0</span> / ${u.steps} steps</small></figcaption>
            <div class="replay-frame">
              <video muted playsinline preload="metadata" aria-label="${gt[M]} simulation recording" poster="${o(M === 0 ? "cover.webp" : "nc-cover.webp")}" src="${o(u.mode + ".mp4")}"></video>
              <span class="clip-end" hidden>✓<span> Done</span></span>
            </div>
          </figure>`).join("")}
      </div>
      <div class="replay-scrub">
        <button class="button replay-play" id="${e}-stats-play" type="button" aria-label="播放" aria-pressed="false" disabled></button>
        <input id="${e}-time" type="range" min="0" max="${$}" step="0.05" value="0" aria-label="播放进度" disabled>
        <label for="${e}-time"><output id="${e}-clock">0:00.0 / ${bt($)}</output></label>
      </div>
      <p class="replay-note" data-sync-error role="status" hidden></p>
      ${ye}
      <div class="robot-log"></div>
      <dialog class="replay-information-dialog" id="${e}-information" aria-labelledby="${e}-information-title">
      <header class="replay-information-header"><h3 id="${e}-information-title">Run details</h3><button class="button replay-information-close" type="button" data-information-close aria-label="关闭" autofocus><span aria-hidden="true">×</span></button></header>
      <div class="replay-information-content">
      <div>
        <p class="eyebrow">${n}</p>
        ${l.model ? `<p class="replay-note">Model · ${l.model}</p>` : ""}
        <p class="replay-note">${E ? "Video alignment is estimated from the logged motion counts and recording length. " : ""}The chart starts at zero. Step 1 includes setup and step 0 requests. The percentage compares cumulative SKIM usage with Full History at the latest step both runs have completed. Episode totals include every step. Request latency is the sum of model request times. The recordings omit model waiting time.</p>
        ${A ? `<p class="replay-note">Token usage reported: ${l.runs.map((u, M) => `${gt[M]} ${w[M]}/${u.requests.length}`).join(" · ")}. Request latency includes all requests.</p>` : ""}
      </div>
      <div>
      <section class="memory-flow replay-memory" aria-labelledby="${e}-memory-title">
        <header class="memory-flow-header"><h3 id="${e}-memory-title">Memory over time</h3><span class="replay-tag">Synced to playback</span></header>
        <p class="replay-note">Up to 12 sampled image groups per run, labeled by the step where they first appear in the request log. A card stays visible when the current request includes an image from that group. Omitted cards dissolve, and the final request’s retained groups form a stack. Thumbnails use corresponding video stills.</p>
        <ul class="replay-memory-key"><li>◇ Not yet observed</li><li>▣ Included</li><li>▧ Not included</li></ul>
        <div class="memory-flow-methods">${l.runs.map((u, M) => co(i[u.mode], gt[M], `${e}-${M}`, (D) => o(`${u.mode}-obs-${D}.jpg`))).join("")}</div>
        <p class="replay-note">The token badge shows the current request. The main chart shows cumulative usage.</p>
      </section>
      <div class="replay-head replay-history"><div><p class="eyebrow">Task History</p><h3>Jump to a recorded moment</h3></div><span class="replay-tag">Full History thumbnails · shared video clock</span></div>
      <div class="replay-frames">${a.map((u, M) => `<button type="button" data-chapter="${u}" aria-pressed="${M === 0}" disabled><img width="256" height="256" src="${o("frame-" + u + ".jpg")}" alt="" loading="lazy"><span>${u === 0 ? "Initial scene" : M === a.length - 1 ? "Final scene" : `Checkpoint ${String(M).padStart(2, "0")}`} <b>${zt(u)}</b></span></button>`).join("")}</div>
      </div>
      <section aria-labelledby="${e}-request-log"><h3 id="${e}-request-log">Request data (${m} rows)</h3><div class="cost-scroll" role="region" aria-label="Request data" tabindex="0">
      <table class="cost-table"><thead><tr>${["Run", "Request", "Latest step", E ? "Estimated video time" : "Video time", "Input tokens", "Cached input", "Output tokens", Vt.latency].map((u) => `<th scope="col">${u}</th>`).join("")}</tr></thead><tbody>${l.runs.map((u, M) => u.requests.map((D, Q) => `<tr><th scope="row">${gt[M]}</th><td>${Q + 1}</td><td>${D.step ?? "—"}</td><td>${D.step === null ? "Setup" : `${(g[M].endFrames[D.step] / g[M].fps).toFixed(2)} s`}</td><td>${Lt(D.input)}</td><td>${Lt(D.cached)}</td><td>${Lt(D.output)}</td><td>${oe(D.latency)}</td></tr>`).join("")).join("")}</tbody></table></div></section>
      <section aria-labelledby="${e}-totals-title"><h3 id="${e}-totals-title">Episode totals</h3>
      <div class="cost-scroll" role="region" aria-label="Episode totals" tabindex="0"><table class="cost-table"><thead><tr><th scope="col">Metric</th>${gt.map((u) => `<th scope="col">${u}</th>`).join("")}</tr></thead><tbody>${[
    ["Task outcome", ...l.runs.map((u) => u.success ? "Success" : "Failure")],
    ["Steps completed", ...l.runs.map((u) => u.steps)],
    ["Model requests", ...l.runs.map((u) => u.requests.length)],
    ["Total input tokens (incl. cached)", ...l.runs.map((u) => Wt.format(Pt(u, "input")))],
    ["Total cached input tokens", ...l.runs.map((u) => Wt.format(Pt(u, "cached")))],
    ["Summed model request latency", ...l.runs.map((u) => oe(Pt(u, "latency")))],
    ...l.runs.every((u) => u.elapsed !== void 0) ? [["Total run elapsed", ...l.runs.map((u) => `${u.elapsed.toFixed(1)} s`)]] : [],
    ["Task wall-clock duration", ...l.runs.map((u) => `${u.duration.toFixed(2)} s`)]
  ].map(([u, M, D]) => `<tr><th scope="row">${u}</th><td>${M}</td><td>${D}</td></tr>`).join("")}</tbody></table></div>
      <p class="replay-note">Both runs start with the same task and seed. Totals reflect each run’s request count and usage per request.</p>
      </section>
      </div>
      </dialog>
    </div>`, t.querySelector("[data-instruction]").textContent = l.task.endsWith(".") ? l.task : l.task + ".";
  const S = [...t.querySelectorAll("video")], x = S[h.indexOf($)], O = [...t.querySelectorAll("[data-chapter]")], y = t.querySelector(`#${e}-time`), C = t.querySelector(`#${e}-clock`), I = t.querySelector(`#${e}-stats-play`), P = t.querySelector(".replay-information-dialog"), H = t.querySelector("[data-information-open]"), N = t.querySelector("[data-sync-error]"), j = [...t.querySelectorAll(".replay-memory .memory-flow-method")].map((u, M) => lo(u, i[l.runs[M].mode])), q = g.map((u) => u.endFrames.map((M) => M / u.fps)), k = l.runs.map((u, M) => u.requests.map((D) => D.step === null ? 0 : q[M][D.step])), F = [...t.querySelectorAll("[data-step-count]")], d = [...t.querySelectorAll(".clip-end")], v = we(t.querySelector(".robot-log"), l.runs.map((u, M) => ({
    color: $t[M].color,
    cuts: q[M].slice(1),
    points: uo(u.requests, k[M])
  })), "Steps", "simulation");
  let b = 0, L = !1, f = 0;
  function T(u = !1, M = !1) {
    y.value = String(b), C.value = `${bt(b)} / ${bt($)}`, I.setAttribute("aria-pressed", String(L)), I.setAttribute("aria-label", L ? "暂停" : b >= $ ? "重新播放" : "播放");
    const D = a.filter((ot) => ot <= b + 1e-3).length - 1;
    O.forEach((ot, et) => ot.setAttribute("aria-pressed", String(et === D)));
    const Q = q.map((ot) => ot.filter((et) => et <= b + 1e-3).length - 1);
    v(Q), l.runs.forEach((ot, et) => {
      const lt = k[et].filter((At) => At <= b + 1e-3).length, dt = b >= h[et];
      F[et].textContent = String(Q[et]), d[et].hidden = !dt || !ot.success;
      const ut = ot.requests[lt - 1];
      j[et](lt, (ut == null ? void 0 : ut.step) ?? null, (ut == null ? void 0 : ut.input) ?? void 0, dt, u && !pt.matches, M || !u);
    });
  }
  function V() {
    f++, L = !1, S.forEach((u) => u.pause());
  }
  function z(u) {
    V(), b = Math.max(0, Math.min(u, $)), S.forEach((M, D) => {
      M.currentTime = Math.min(b, h[D]);
    }), T(!1, !0);
  }
  function U(u) {
    N.hidden = !1, N.textContent = u;
  }
  function Y(u) {
    I.disabled = y.disabled = !u, O.forEach((M) => {
      M.disabled = !u;
    });
  }
  async function _() {
    if (L) {
      b = x.currentTime, z(b);
      return;
    }
    b >= $ ? z(0) : z(b), N.hidden = !0;
    const u = f;
    L = !0, T();
    try {
      await Promise.all(S.map((M, D) => b < h[D] ? M.play() : Promise.resolve()));
    } catch {
      u === f && (V(), T(), U("Playback could not start. Try playing again."));
    }
  }
  I.addEventListener("click", () => {
    _();
  }), x.addEventListener("timeupdate", () => {
    L && (b = x.currentTime, S.forEach((u, M) => {
      u !== x && (b >= h[M] ? (u.paused || u.pause(), u.currentTime !== h[M] && (u.currentTime = h[M])) : !u.seeking && Math.abs(u.currentTime - b) > 0.15 && (u.currentTime = b));
    }), T(!0));
  }), x.addEventListener("ended", () => {
    L && (V(), b = $, T(!0, !0));
  });
  function G() {
    if (!S.some((u) => u.readyState < 1)) {
      if (S.some((u, M) => Math.abs(u.duration - h[M]) >= 0.05)) {
        U("The recording lengths do not match the local step timings.");
        return;
      }
      N.hidden = !0, Y(!0), b > 0 && z(b);
    }
  }
  return S.forEach((u) => u.addEventListener("loadedmetadata", G)), $e(t, S, () => {
    V(), Y(!1), N.hidden = !0, T();
  }), y.addEventListener("input", () => z(y.valueAsNumber)), O.forEach((u) => u.addEventListener("click", () => z(Number(u.dataset.chapter)))), H.addEventListener("click", () => {
    P.open || (P.showModal(), T(!1, !0));
  }), P.querySelector("[data-information-close]").addEventListener("click", () => P.close()), P.addEventListener("click", (u) => {
    if (u.target !== P) return;
    const M = P.getBoundingClientRect();
    (u.clientX < M.left || u.clientX > M.right || u.clientY < M.top || u.clientY > M.bottom) && P.close();
  }), pt.addEventListener("change", () => {
    pt.matches && L ? z(x.currentTime) : T();
  }), document.addEventListener("visibilitychange", () => {
    document.hidden && L && z(x.currentTime);
  }), T(), G(), ao(t, S, I, _), {
    stop: () => {
      L && z(x.currentTime), P.close();
    }
  };
}
const yt = 25;
function vo(t, e, n) {
  const a = t.querySelector(".experiment-media"), o = [...a.querySelectorAll("video")], s = t.querySelector(".replay-play"), r = t.querySelector(".replay-scrub input"), c = t.querySelector(".replay-scrub output"), l = t.querySelector("[data-playback-error]"), p = o.map((q) => q.parentElement.querySelector(".clip-end")), i = o.map((q) => q.parentElement.querySelector(".recording-speed"));
  let g = o.map(() => 0), h = 1, $ = 0, m = !1, w = !1, A = !0, E = !1, S = 0;
  function x(q) {
    return g[q] > 0 && o[q].currentTime >= g[q] - 1e-3;
  }
  function O() {
    const q = g[$], k = Math.min(q, o[$].currentTime), F = g.map((v) => Math.min(v, k));
    r.value = String(k / h), c.value = `${bt(k / h)} / ${bt(yt)}`, r.setAttribute("aria-valuetext", c.value);
    const d = x($);
    s.setAttribute("aria-pressed", String(m)), s.setAttribute("aria-label", m ? "暂停" : d ? "重新播放" : "播放"), p.forEach((v, b) => {
      v.hidden = !x(b), i[b].hidden = !v.hidden;
    }), e(F);
  }
  function y(q = !1) {
    A = q, S++, m = w = !1, o.forEach((k) => k.pause()), O();
  }
  function C(q) {
    o.forEach((k, F) => {
      k.currentTime = Math.min(q, g[F]);
    }), O();
  }
  async function I() {
    if (s.disabled || m || t.hidden) return;
    A = !0, x($) && C(0), l.hidden = !0;
    const q = ++S;
    m = !0, O();
    try {
      await Promise.all(o.map((k, F) => x(F) ? void 0 : k.play()));
    } catch {
      if (S !== q) return;
      y(), l.textContent = "Playback could not start. Try playing again.", l.hidden = !1;
    }
  }
  function P(q) {
    s.disabled = r.disabled = !q;
  }
  function H() {
    if (!o.some((q) => q.readyState < 1 || q.error)) {
      if (g = o.map((q) => q.duration), n.some((q, k) => Math.abs(q - g[k]) >= 0.05)) {
        l.textContent = "The recording lengths do not match the timing data.", l.hidden = !1;
        return;
      }
      $ = g.indexOf(Math.max(...g)), h = g[$] / yt, o.forEach((q) => {
        q.defaultPlaybackRate = q.playbackRate = h;
      }), r.max = String(yt), P(!0), O(), j();
    }
  }
  o.forEach((q, k) => {
    q.addEventListener("loadedmetadata", H), q.addEventListener("timeupdate", () => {
      !m || k !== $ || q.seeking || (o.forEach((F, d) => {
        if (k === d || F.seeking) return;
        const v = Math.min(g[d], q.currentTime);
        v >= g[d] && !F.paused && F.pause(), (Math.abs(F.currentTime - v) > 0.1 * h || v === g[d] && !x(d)) && (F.currentTime = v);
      }), O());
    }), q.addEventListener("ended", () => {
      k === $ && q.ended && m ? y() : O();
    });
  });
  function N() {
    const q = a.getBoundingClientRect();
    (q.top < 70 || q.bottom > innerHeight) && a.scrollIntoView({ block: "start", behavior: "instant" }), I();
  }
  s.addEventListener("click", () => m ? y() : N()), r.addEventListener("input", () => {
    const q = r.valueAsNumber;
    m && (y(), w = !0), A = !1, C(q * h);
  }), r.addEventListener("change", () => {
    w && !x($) && I(), w = !1;
  }), $e(t, o, () => {
    y(), P(!1), l.hidden = !0;
  });
  function j() {
    E && !document.hidden && A && !pt.matches && I();
  }
  return typeof IntersectionObserver < "u" && new IntersectionObserver(() => {
    const k = a.getBoundingClientRect(), F = Math.min(innerHeight, k.bottom) - Math.max(70, k.top);
    E = k.height > 0 && F >= 0.35 * k.height, F < 0.1 * k.height && m ? y(!0) : j();
  }, { threshold: [0, 0.1, 0.35], rootMargin: "-70px 0px 0px" }).observe(a), document.addEventListener("visibilitychange", () => {
    document.hidden && m ? y(!0) : j();
  }), pt.addEventListener("change", () => {
    m && pt.matches ? y(!0) : j();
  }), P(!1), H(), () => {
    (m || w) && y(!0);
  };
}
const wo = "Clear Workspace", ko = [993.3, 2986.9], xo = 50, Ct = {
  title: wo,
  seconds: ko,
  rate: xo
}, So = "Arrange Objects", Mo = [1296.066667, 4908.745], Ao = 82, It = {
  title: So,
  seconds: Mo,
  rate: Ao
}, Eo = "Organize Tabletop", Ro = [1292.1, 3009.966], qo = 51, Tt = {
  title: Eo,
  seconds: Ro,
  rate: qo
}, Lo = "Sort Bottles", Po = [593.533333, 800.2], Co = 14, ae = {
  title: Lo,
  seconds: Po,
  rate: Co
}, Io = [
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
    ...ae,
    folder: "bottles",
    robot: "YAM",
    short: "Bottles",
    unit: "Bottles",
    // Charge the return home to the second bottle so the last point covers the whole trial.
    cuts: Io.map((t, e) => [t.cuts[1], ae.seconds[e]])
  },
  "robot-desk": {
    ...Tt,
    folder: "desktop",
    robot: "AGIBOT G2",
    short: "Tabletop",
    unit: "Items",
    // Cumulative durations of the original robot-desk chapters: marker, tissue, laptop, pen case.
    cuts: [
      [358.333333, 583.333333, 900, Tt.seconds[0]],
      [500, 1016.666667, 1650, Tt.seconds[1]]
    ]
  },
  // Franka camera-time boundaries from assets/real-world/sections/分段对照表.csv.
  "real-robot": {
    ...Ct,
    folder: "handoff",
    robot: "Dual-Franka",
    short: "Clear",
    unit: "Objects",
    cuts: [
      [223.3, 436.933333, 785.9, 870, 906.733333, 930.9, 954.1, 965.7, Ct.seconds[0]],
      [205, 486, 2009, 2099, 2139, 2189, 2248, 2887, Ct.seconds[1]]
    ]
  },
  "robot-packing": {
    ...It,
    folder: "packing",
    robot: "Dual-Franka",
    short: "Arrange",
    unit: "Placed",
    cuts: [
      [121.8, 197.2, 282.266667, 376.033334, 463.033334, 551.966667, 648.633334, 773.333334, 899, 1018.866667, 1133.900001, It.seconds[0]],
      [170.871667, 463.126667, 866.495, 1620.008333, 1962.685, 2265.21, 2740.475, 3482.785, 3877.75, 4308.195, 4564.035, It.seconds[1]]
    ]
  }
}, To = [
  { ...$t[0], file: "full", index: 1 },
  { ...$t[1], file: "skim", index: 0 }
];
function Oo(t, e) {
  const { folder: n, title: a, robot: o, seconds: s, rate: r, cuts: c, unit: l } = wt[e], p = `./assets/replays/complete/${n}/`, i = To.map((S) => ({ ...S, duration: s[S.index], cuts: c[S.index] })), g = Math.round(Math.max(...s) / yt), h = c[0].length;
  t.innerHTML = `
    <h3 class="robot-title" id="${e}-title"><span>${o}</span> ${a}${n === "handoff" || n === "packing" ? " (Hard)" : ""}</h3>
    <div class="real-replay-videos experiment-media" data-robot="${o}">
      ${i.map(({ name: S, file: x, color: O, duration: y }) => `
        <figure class="replay-frame" style="--run-color:${O}" ${x === "full" ? `id="${e}-full"` : ""}>
          <div class="robot-flags">
            <strong>${S}</strong>
            <span class="recording-speed">${g}×</span>
            <span class="clip-end" hidden>✓ Done</span>
          </div>
          <video muted playsinline preload="metadata" poster="${p}${x === "full" ? "full-" : ""}cover.webp"
            aria-label="${S} · ${a} · ${g}×" src="${p}${x}.mp4?v=${r}x"></video>
          <figcaption>
            <small>${l}</small><b data-progress>0 / ${h}</b>
            <span class="robot-progress" aria-hidden="true">${"<i></i>".repeat(h)}</span>
            <small>Time</small><output aria-live="off" data-original-time aria-label="Camera time of ${zt(y)}">0:00</output>
          </figcaption>
        </figure>`).join("")}
    </div>
    <div class="replay-scrub">
      <button class="button replay-play" id="${e}-stats-play" type="button" aria-label="播放" aria-pressed="false" disabled></button>
      <input id="${e}-time" type="range" min="0" max="${yt}" step="any" value="0" aria-label="播放进度" disabled>
      <label for="${e}-time"><output id="${e}-clock">0:00.0 / ${bt(yt)}</output></label>
    </div>
    <p class="replay-note" data-playback-error role="status" hidden></p>
    ${ye}
    <div class="robot-log"><p role="status">Loading request log…</p></div>`;
  const $ = [...t.querySelectorAll("figure")].map((S) => ({
    video: S.querySelector("video"),
    time: S.querySelector("[data-original-time]"),
    progress: S.querySelector("[data-progress]"),
    bars: [...S.querySelectorAll(".robot-progress i")]
  }));
  let m, w = [0, 0];
  const A = vo(t, (S) => {
    w = i.map(({ duration: x, cuts: O }, y) => {
      const C = $[y], I = S[y] >= C.video.duration - 1e-3 ? x : Math.min(x, S[y] * r);
      C.time.value = zt(I);
      const P = O.filter((H) => H <= I).length;
      return C.progress.textContent = `${P} / ${h}`, C.bars.forEach((H, N) => H.classList.toggle("filled", N < P)), P;
    }), m == null || m(w);
  }, i.map((S) => S.duration / r)), E = t.querySelector(".robot-log");
  return fetch(p + "request-log.json").then(async (S) => {
    if (!S.ok) throw new Error("Request log unavailable");
    const x = await S.json();
    m = we(E, i.map((O) => ({ ...O, points: x[O.index].points })), l), m(w);
  }).catch(() => {
    E.innerHTML = '<p role="status">The request log could not load. Refresh the page to retry.</p>';
  }), A;
}
const Mt = ["libero-mug", "robocasa-fridge"].map((t) => ({
  id: t,
  kind: "Simulation",
  label: Kt[t].label
})), Dt = Object.keys(wt).map((t) => ({
  id: t,
  kind: "Real robot",
  label: wt[t].title
})), se = {
  ...Object.fromEntries(["blue-bowl", "blue-package", "biscuit", "bottle", "sponge", "pink-plate"].map((t) => ["robot-" + t, "real-robot"])),
  "robot-desk-marker": "robot-desk",
  "robot-desk-tissue": "robot-desk",
  "robot-desk-laptop": "robot-desk",
  "robot-desk-pens": "robot-desk",
  "robot-yam-coca-cola": "robot-yam-double-bottle",
  "robot-yam-home": "robot-yam-double-bottle"
};
function Ot(t, e) {
  var n;
  return ((n = t.map(({ id: a }, o) => ({ id: a, index: o })).sort((a, o) => o.id.length - a.id.length).find(({ id: a }) => e === a || e.startsWith(`${a}-`))) == null ? void 0 : n.index) ?? -1;
}
function re(t) {
  return t.map(({ id: e, label: n, kind: a }, o) => `<div class="experiment-panel${a === "Simulation" ? " recorded-replay" : ""}" id="${e}" role="tabpanel" aria-labelledby="${e}-tab"${o ? " hidden" : ""} tabindex="0">
    <p data-replay-loading role="status">Loading ${n} recording…</p>
  </div>`).join("");
}
const Fo = `
  <section class="shell section" id="experiments" aria-labelledby="experiments-title">
    ${St("experiments", "Experiments", "<em>SKIM</em> in real-world and simulation tasks.")}
    <h3 class="experiment-group-title">Real-world experiments</h3>
    <div class="robot-workspace" id="robot-tasks">
      <div class="experiment-tabs robot-tabs" role="tablist" aria-label="Real-world tasks">
        ${Dt.map(({ id: t, label: e }, n) => `
          <button id="${t}-tab" type="button" role="tab" aria-controls="${t}" aria-label="${e}" aria-selected="${n === 0}" tabindex="${n === 0 ? 0 : -1}">
            <img src="./assets/replays/complete/${wt[t].folder}/cover.webp" alt="" loading="lazy" decoding="async">
            <span>${e}</span><span>${wt[t].short}</span>
          </button>`).join("")}
      </div>
      ${re(Dt)}
    </div>
    <h3 class="experiment-group-title" id="simulation-tasks">Simulation</h3>
    <div class="experiment-workspace">
      <div class="experiment-tabs simulation-tabs" role="tablist" aria-label="Experiment recordings">
        ${Mt.map(({ id: t, label: e }, n) => {
  const [a, o] = e.split(" · ");
  return `<button id="${t}-tab" type="button" role="tab" aria-label="${e}" aria-controls="${t}" aria-selected="${n === 0}" tabindex="${n === 0 ? 0 : -1}">
            <img src="${ke(t, "cover.webp")}" alt="" loading="lazy" decoding="async">
            <span>${a}</span><b>${o}</b>
          </button>`;
}).join("")}
      </div>
      ${re(Mt)}
    </div>
  </section>`;
function ie(t, e, n) {
  const a = e.map(({ id: i }) => t.querySelector(`#${i}-tab`)), o = e.map(({ id: i }) => t.querySelector(`#${i}`)), s = o.map(() => {
  }), r = o.map(() => !1);
  let c = 0;
  function l(i) {
    if (r[i]) return;
    r[i] = !0;
    const g = e[i], h = o[i];
    if (g.kind === "Real robot") {
      s[i] = Oo(h, g.id);
      return;
    }
    const $ = Ot(e, location.hash.slice(1)) === i;
    $o(h, g.id).then(({ stop: m }) => {
      s[i] = m, c !== i && m(), $ && Ot(e, location.hash.slice(1)) === i && n();
    }).catch(() => {
      r[i] = !1, h.innerHTML = `<p role="status">The ${g.label} recording could not load.</p><button class="button" type="button">Retry loading</button>`, h.querySelector("button").addEventListener("click", () => l(i));
    });
  }
  const p = xe(a, o, (i) => {
    var g;
    i !== c && ((g = s[c]) == null || g.call(s)), c = i, l(i);
  });
  return (i, g = !1) => {
    const h = Ot(e, i);
    h >= 0 ? p(h) : g && p(0);
  };
}
function xe(t, e, n) {
  function a(o) {
    e.forEach((s, r) => {
      s.hidden = r !== o;
    }), t.forEach((s, r) => {
      s.setAttribute("aria-selected", String(r === o)), s.tabIndex = r === o ? 0 : -1;
    }), n == null || n(o);
  }
  return t.forEach((o, s) => {
    function r(c) {
      a(c), history.replaceState(null, "", `#${e[c].id}`);
    }
    o.addEventListener("click", () => r(s)), o.addEventListener("keydown", (c) => {
      const l = c.key;
      if (!["ArrowRight", "ArrowLeft", "Home", "End"].includes(l)) return;
      c.preventDefault();
      const p = l === "Home" ? 0 : l === "End" ? t.length - 1 : (s + (l === "ArrowRight" ? 1 : -1) + t.length) % t.length;
      r(p), t[p].focus({ preventScroll: !0 });
    });
  }), a;
}
function Ho(t, e) {
  const n = ie(t, Dt, e), a = ie(t, Mt, e);
  function o(s, r = !1) {
    const c = Object.keys(se).find((p) => s === p || s.startsWith(p + "-")), l = Object.keys(Kt).find((p) => !Mt.some((i) => i.id === p) && (s === p || p !== "libero" && s.startsWith(p + "-")));
    if (c || l) {
      s = c ? se[c] : l != null && l.startsWith("libero") ? "libero-mug" : "robocasa-fridge", history.replaceState(null, "", "#" + s);
      const p = document.getElementById(s);
      requestAnimationFrame(() => p == null ? void 0 : p.scrollIntoView({ behavior: "instant" }));
    }
    n(s, r), a(s, r);
  }
  return o(location.hash.slice(1), !0), o;
}
const jo = [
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
], No = [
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
], vt = [
  { id: "figure-5", title: "Real world", group: "Platform", label: "Task", unit: "M", groups: No },
  { id: "table-1", title: "Simulation", group: "Suite", label: "Paradigm", unit: "k", groups: jo }
];
function Bo([t, e, n], a) {
  const o = a === 0, s = n ?? (o ? e - t : (e - t) / t * 100), r = o ? s : -s, c = s < 0 ? "−" : "+", l = s === 0 ? "" : `${c}${Math.abs(s).toFixed(2)}${o ? " pp" : "%"}`, p = (i, g) => g ? `<strong>${i.toFixed(2)}</strong>` : i.toFixed(2);
  return [
    `<td>${p(t, r <= 0)}</td>`,
    `<td class="result-skim">${p(e, r >= 0)}<span class="result-change${r < 0 ? " is-worse" : ""}">${l}</span></td>`
  ];
}
function ce({ id: t, group: e, label: n, unit: a, groups: o }, s) {
  const r = ["Success rate (%) ↑", `Input tokens (${a}) ↓`, "Latency (s) ↓"], c = s ? `
    <tr><th scope="col">${n}</th><th scope="col">Method</th>
      <th scope="col">Success<br>(%) ↑</th><th scope="col">Tokens<br>(${a}) ↓</th><th scope="col">Latency<br>(s) ↓</th></tr>` : `
    <tr><th scope="col" rowspan="2">${e}</th><th scope="col" rowspan="2">${n}</th>
      ${r.map((p) => `<th scope="colgroup" colspan="2">${p}</th>`).join("")}</tr>
    <tr>${r.map(() => '<th scope="col">Full History</th><th scope="col" class="result-skim">SKIM-Zero</th>').join("")}</tr>`, l = o.map(({ name: p, benchmark: i, results: g }, h) => {
    var w;
    const $ = s ? [i, p].filter(Boolean).join(" · ") : i !== ((w = o[h - 1]) == null ? void 0 : w.benchmark) ? i : "", m = g.map(([A, ...E], S) => {
      const x = E.map(Bo);
      return s ? `<tr${S ? ' class="result-break"' : ""}>
          <th scope="rowgroup" rowspan="2">${A}</th><th scope="row">Full History</th>
          ${x.map((O) => O[0]).join("")}</tr>
          <tr><th scope="row" class="result-skim">SKIM-Zero</th>${x.map((O) => O[1]).join("")}</tr>` : `<tr${h && !S && !$ ? ' class="result-break"' : ""}>
        ${S ? "" : `<th scope="rowgroup" rowspan="${g.length}">${p}</th>`}
        <th scope="row">${A}</th>${x.flat().join("")}</tr>`;
    }).join("");
    return `<tbody>${$ ? `<tr class="result-band"><th scope="rowgroup" colspan="${s ? 5 : 8}">${$}</th></tr>` : ""}${m}</tbody>`;
  }).join("");
  return `<table class="result-table ${s ? "compact" : "wide"}" aria-labelledby="${t}-tab">
    ${s ? "" : `<colgroup><col><col></colgroup>${r.map(() => '<colgroup><col class="result-full"><col></colgroup>').join("")}`}
    <thead>${c}</thead>${l}
  </table>`;
}
const Vo = `
  <section class="shell section section-tint" id="results" aria-labelledby="results-title">
    ${St("results", "Results", "<em>SKIM-Zero</em> vs. Full History.")}
    <div class="results-view">
      <div class="experiment-tabs result-tabs" role="tablist" aria-label="Results">
        ${vt.map(({ id: t, title: e }, n) => `<button id="${t}-tab" type="button" role="tab" aria-controls="${t}"
          aria-selected="${n === 0}" tabindex="${n ? -1 : 0}">${e}</button>`).join("")}
      </div>
      ${vt.map((t, e) => `<div id="${t.id}" role="tabpanel" aria-labelledby="${t.id}-tab" tabindex="0"${e ? " hidden" : ""}>
        ${ce(t, !1)}${ce(t, !0)}
      </div>`).join("")}
    </div>
  </section>`;
function zo(t) {
  const e = vt.map(({ id: o }) => t.querySelector(`#${o}-tab`)), n = vt.map(({ id: o }) => t.querySelector(`#${o}`)), a = xe(e, n);
  return (o) => {
    const s = o === "results" ? 0 : vt.findIndex(({ id: r }) => r === o);
    s >= 0 && a(s);
  };
}
const Ut = (t, e = 0, n = 1) => Math.max(e, Math.min(n, t)), Wo = (t) => {
  const e = Ut(t);
  return e * e * (3 - 2 * e);
};
function Do(t) {
  var g;
  const e = matchMedia("(prefers-reduced-motion: reduce)"), n = /* @__PURE__ */ new Map();
  let a = 0, o = 0, s = 0;
  function r(h) {
    a = 0;
    const $ = o ? Math.min(0.08, (h - o) / 1e3) : 0;
    if (o && h - o < 32 && !c()) {
      a = requestAnimationFrame(r);
      return;
    }
    o = h, c() || (s += $), n.forEach((m) => {
      m.visible && m.draw(s, c() ? 0 : $);
    }), !c() && [...n.values()].some((m) => m.visible) && (a = requestAnimationFrame(r));
  }
  function c() {
    return e.matches || document.hidden || !i;
  }
  function l() {
    a || (o = 0, a = requestAnimationFrame(r));
  }
  function p() {
    t.dataset.motion = c() ? "paused" : "running", l();
  }
  const i = typeof IntersectionObserver > "u" ? null : new IntersectionObserver((h) => {
    h.forEach(($) => {
      const m = n.get($.target);
      m && (m.visible = $.isIntersecting);
    }), l();
  }, { rootMargin: "60px 0px" });
  return (g = e.addEventListener) == null || g.call(e, "change", p), document.addEventListener("visibilitychange", p), p(), {
    get reduced() {
      return e.matches || !i;
    },
    get paused() {
      return c();
    },
    refresh: l,
    watch(h, $) {
      n.set(h, { draw: $, visible: !i }), i == null || i.observe(h), $(s, 0);
    }
  };
}
function Go(t, e) {
  const n = (a) => {
    const o = Math.sin(a * 127.1 + 311.7) * 43758.5453;
    return o - Math.floor(o);
  };
  ["context", "results"].forEach((a) => {
    const o = t.querySelector(`#${a} .section-head`), s = document.createElement("canvas");
    s.width = 360, s.height = 240, s.className = "particle-glyph", s.setAttribute("aria-hidden", "true"), o.append(s), o.classList.add("has-glyph");
    const r = document.createElement("canvas");
    r.width = 60, r.height = 40;
    const c = r.getContext("2d");
    c.strokeStyle = "#fff", c.fillStyle = "#fff", c.lineWidth = 2, [10, 23, 36, 49].forEach(($, m) => c.fillRect($, 32 - (m + 1) * 6, 6, (m + 1) * 6)), c.fillRect(7, 34, 50, 1);
    const l = c.getImageData(0, 0, 60, 40).data, p = [];
    for (let $ = 0; $ < 40; $++) for (let m = 0; m < 60; m++) {
      if (l[($ * 60 + m) * 4 + 3] < 100) continue;
      const w = $ * 60 + m, A = Math.sqrt(-2 * Math.log(Math.max(1e-4, n(w + 1)))) * 90, E = n(w + 2) * Math.PI * 2;
      p.push({ x: m * 6, y: $ * 6, x0: 180 + Math.cos(E) * A, y0: 120 + Math.sin(E) * A, delay: n(w + 3) * 0.24 });
    }
    const i = s.getContext("2d"), g = getComputedStyle(o).getPropertyValue("--ink").trim() || "#eef0ff";
    let h = 0;
    e.watch(o, ($, m) => {
      const w = s.getBoundingClientRect().top, A = e.reduced ? 1 : Ut((innerHeight * 0.95 - w) / Math.max(1, innerHeight * 0.6));
      h += (A - h) * (m ? 1 - Math.exp(-m / 0.14) : 1), i.clearRect(0, 0, 360, 240), i.fillStyle = g;
      for (let E = 0; E < 180; E++) {
        const S = n(E + Math.floor($ * 2) * 53);
        S < 0.65 || (i.globalAlpha = (0.08 + S * 0.1) * (1 - h * 0.6), i.fillRect(Math.floor(n(E) * 60) * 6, Math.floor(n(E + 9) * 40) * 6, 3, 3));
      }
      p.forEach((E, S) => {
        const x = Wo((h - E.delay) / (1 - E.delay)), O = E.x0 + (E.x - E.x0) * x, y = E.y0 + (E.y - E.y0) * x;
        i.fillStyle = S % 11 === 0 ? "#0f9d87" : g, i.globalAlpha = 0.35 + x * 0.6, i.fillRect(O, y, 1.5 + x * 2, 1.5 + x * 2), x > 0 && x < 0.95 && (i.strokeStyle = "#0f9d87", i.globalAlpha = 0.1 * Math.sin(x * Math.PI), i.beginPath(), i.moveTo(E.x0, E.y0), i.lineTo(O, y), i.stroke());
      }), i.globalAlpha = 1, s.dataset.progress = h.toFixed(2);
    });
  });
}
function Ko(t, e) {
  if (typeof IntersectionObserver > "u") return;
  const n = new IntersectionObserver((a) => a.forEach((o) => {
    o.isIntersecting && (o.target.classList.add("is-revealed"), n.unobserve(o.target), o.target.matches(".results") && o.target.querySelectorAll("dd").forEach((s) => {
      const r = s.textContent, c = r.match(/^([−+]?)(\d+(?:\.\d+)?)(.*)$/);
      if (!c || r.includes("→") || e.reduced || e.paused) return;
      const l = performance.now(), p = c[2].includes(".") ? 1 : 0;
      function i(g) {
        const h = e.paused ? 1 : Ut((g - l) / 1100);
        s.textContent = c[1] + (Number(c[2]) * (1 - Math.pow(1 - h, 3))).toFixed(p) + c[3], h < 1 ? requestAnimationFrame(i) : s.textContent = r;
      }
      requestAnimationFrame(i);
    }));
  }), { threshold: 0.16 });
  t.querySelectorAll(".section-head h2, .results").forEach((a) => {
    if (a.matches("h2")) {
      const o = document.createElement("span");
      o.className = "reveal-line";
      const s = document.createElement("span");
      s.append(...a.childNodes), o.append(s), a.append(o);
    }
    a.classList.add("scroll-reveal"), n.observe(a);
  });
}
function Uo(t) {
  const e = Do(t);
  Go(t, e), Ko(t, e);
}
function Yo(t) {
  if (typeof IntersectionObserver > "u" || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const e = [
    [".method-film", "rise"],
    [".experiment-workspace", "rise"],
    [".simulation-results", "rise"],
    [".paper-results", "rise"],
    [".citation", "rise"],
    [".footer", "rise"]
  ], n = new IntersectionObserver((a) => a.forEach((o) => {
    o.isIntersecting && (o.target.classList.add("is-in"), n.unobserve(o.target));
  }), { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });
  for (const [a, o] of e)
    t.querySelectorAll(a).forEach((s, r) => {
      var c;
      s.getBoundingClientRect().top < innerHeight || (s.classList.add("enter", `enter-${o}`), (c = s.parentElement) != null && c.classList.contains("grid") && s.style.setProperty("--enter-delay", `${r * 90}ms`), n.observe(s));
    });
}
const at = document.querySelector("#app");
if (!at) throw new Error("Missing #app root element.");
const Zo = {
  tokens: { label: "Input tokens", values: [20.1, 4.3], unit: "M", reduction: "78.6%" },
  latency: { label: "Latency", values: [81.7, 20.2], unit: " min", reduction: "75.3%" }
};
at.innerHTML = `
  <section class="shell section" id="glance" aria-labelledby="glance-title">
    ${St("glance", "At a Glance", "From multimodal history to a <em>compact decision state.</em>")}
    ${to}
  </section>
  <section class="shell section section-tint" id="method" aria-labelledby="method-title">
    ${St("method", "Method", "How SKIM <em>scores and selects</em> records.")}
    ${Le}
  </section>
  ${Fo}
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
  ${Vo}
  <section class="shell section citation" id="citation" aria-labelledby="citation-title">
    <h2 id="citation-title">BibTeX</h2>
    <p>Camera-ready citation pending.</p>
  </section>
  <footer class="shell footer"><a class="wordmark" href="#top">SKIM<span>.</span></a><a href="#top">Back to top ↑</a></footer>
`;
Uo(at);
no();
oo(at);
Pe(at);
Yo(at);
const _o = at.querySelector("#comparison");
function Se(t) {
  const { label: e, values: n, unit: a, reduction: o } = Zo[t];
  _o.innerHTML = `
    <p class="chart-summary"><strong>${o} lower</strong> <span>${e.toLowerCase()} with SKIM</span></p>
    ${n.map((s, r) => `
      <div class="bar-row">
        <span>${r === 0 ? "Full History" : "SKIM"}</span><strong>${s.toFixed(1)}${a}</strong>
        <div class="track" aria-hidden="true"><div class="bar ${r === 1 ? "skim-bar" : ""}" style="width:${s / Math.max(...n) * 100}%"></div></div>
      </div>`).join("")}`;
}
const le = at.querySelectorAll("[data-metric]");
le.forEach((t) => t.addEventListener("click", () => {
  le.forEach((e) => e.setAttribute("aria-pressed", String(e === t))), Se(t.dataset.metric === "latency" ? "latency" : "tokens");
}));
const Xo = Ho(at, Yt), Qo = zo(at);
Se("tokens");
function Yt() {
  var a, o;
  const t = location.hash.slice(1);
  Xo(t), Qo(t);
  const e = document.getElementById(t);
  if (!e || !(at != null && at.contains(e))) return;
  const n = e.closest(".replay-information-dialog");
  n && !n.open && ((o = (a = n.parentElement) == null ? void 0 : a.querySelector("[data-information-open]")) == null || o.click());
  for (let s = e.parentElement; s && s !== at; s = s.parentElement)
    s instanceof HTMLDetailsElement && (s.open = !0);
  requestAnimationFrame(() => e.scrollIntoView({ behavior: "instant" }));
}
Yt();
window.addEventListener("hashchange", Yt);
