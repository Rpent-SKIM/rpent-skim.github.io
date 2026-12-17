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
  var R;
  const t = e.querySelector("[data-method-film]"), o = (v) => t.querySelector(v), n = o(".mf-window"), a = o("video"), s = [...t.querySelectorAll("[data-film-chapter]")], r = matchMedia("(prefers-reduced-motion: reduce)"), l = (R = navigator.connection) == null ? void 0 : R.saveData;
  let c = -1, m = 0, i = null, y = !1, f = !r.matches && !l;
  const g = (v, I, H) => Math.max(I, Math.min(v, H)), u = () => i ?? g(Math.floor(a.currentTime * 60 + 1e-3), 0, 4135);
  function b() {
    const v = u(), I = ze.reduce((H, F, A) => v >= Ve(F.at) ? A : H, 0);
    c !== I && (c = I, s.forEach((H, F) => F === c ? H.setAttribute("aria-current", "step") : H.removeAttribute("aria-current")));
  }
  function E() {
    cancelAnimationFrame(m);
    const v = () => {
      b(), a.paused || (m = requestAnimationFrame(v));
    };
    v();
  }
  function k(v) {
    i = g(Math.round(v), 0, 4135), a.readyState >= 1 ? (a.currentTime = i / 60, i = null) : a.preload === "none" && (a.preload = "auto", a.load()), b();
  }
  async function M() {
    a.ended && k(0), f = !1;
    try {
      await a.play();
    } catch {
      E();
    }
  }
  a.addEventListener("loadedmetadata", () => {
    i !== null && k(i), o(".mf-error").hidden = !0;
  }), a.addEventListener("error", () => {
    o(".mf-error").hidden = !1;
  });
  for (const v of ["play", "pause", "ended"]) a.addEventListener(v, E);
  a.addEventListener("seeked", b), s.forEach((v, I) => v.onclick = () => {
    k(Ve(ze[I].at)), M();
  });
  function x() {
    document.hidden || !y ? a.paused || (f = !0, a.pause()) : f && M();
  }
  "IntersectionObserver" in window && (new IntersectionObserver(([v]) => {
    y = v.intersectionRatio >= 0.5 || v.intersectionRect.height >= innerHeight * 0.65, x();
  }, { threshold: [0, 0.25, 0.5, 0.75, 1] }).observe(n), document.addEventListener("visibilitychange", x)), E();
}
const bt = "./assets/method-source/", C = {
  presentation: "http://schemas.openxmlformats.org/presentationml/2006/main",
  drawing: "http://schemas.openxmlformats.org/drawingml/2006/main",
  relationships: "http://schemas.openxmlformats.org/officeDocument/2006/relationships",
  packageRelationships: "http://schemas.openxmlformats.org/package/2006/relationships",
  chart: "http://schemas.openxmlformats.org/drawingml/2006/chart"
}, _ = (e) => e / 12700, zt = "http://www.w3.org/2000/svg", fe = {};
function Z(e, t = {}) {
  const o = document.createElementNS(zt, e);
  for (const [n, a] of Object.entries(t)) o.setAttribute(n, String(a));
  return o;
}
function V(e, t, o) {
  if (!e) return null;
  for (const n of Array.from(e.children))
    if (n.namespaceURI === t && n.localName === o) return n;
  return null;
}
function X(e, t, o) {
  return (e == null ? void 0 : e.getElementsByTagNameNS(t, o).item(0)) ?? null;
}
function D(e, t, o = 0) {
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
  if (t === "group") o = V(e, C.presentation, "grpSpPr");
  else {
    if (t === "frame") return V(e, C.presentation, "xfrm");
    o = V(e, C.presentation, "spPr");
  }
  return V(o, C.drawing, "xfrm");
}
function Gt(e) {
  const t = V(e, C.drawing, "off") ?? V(e, C.presentation, "off"), o = V(e, C.drawing, "ext") ?? V(e, C.presentation, "ext");
  return {
    x: _(D(t, "x")),
    y: _(D(t, "y")),
    width: _(D(o, "cx")),
    height: _(D(o, "cy"))
  };
}
function Kt(e) {
  const t = V(e, C.presentation, {
    sp: "nvSpPr",
    pic: "nvPicPr",
    cxnSp: "nvCxnSpPr",
    grpSp: "nvGrpSpPr",
    graphicFrame: "nvGraphicFramePr"
  }[e.localName] ?? "nvSpPr");
  return V(t, C.presentation, "cNvPr");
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
  const t = (e == null ? void 0 : e.getAttribute("val")) ?? "", o = ((e == null ? void 0 : e.localName) === "schemeClr" ? fe[t] : t) || "000000", n = [0, 2, 4].map((m) => parseInt(o.slice(m, m + 2), 16) / 255), a = (m, i) => D(V(e, C.drawing, m), "val", i * 1e5) / 1e5, s = (Math.min(...n) + Math.max(...n)) / 2, r = Math.max(0, Math.min(1, s * a("lumMod", 1) + a("lumOff", 0))), l = Math.min(r, 1 - r) / (Math.min(s, 1 - s) || 1);
  return { color: "#" + n.map((m) => {
    const i = Number.isFinite(m) ? r + l * (m - s) : 0;
    return Math.round(255 * Math.max(0, Math.min(1, i))).toString(16).padStart(2, "0");
  }).join(""), opacity: a("alpha", 1) };
}
function ye(e) {
  const t = V(e, C.drawing, "solidFill");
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
  const s = V(e, C.drawing, "gradFill");
  if (s) {
    const c = `ppt-gradient-${o}`, m = V(s, C.drawing, "lin"), i = D(m, "ang") / 6e4 * Math.PI / 180, y = Math.cos(i) * 0.5, f = Math.sin(i) * 0.5, g = Z("linearGradient", {
      id: c,
      x1: `${50 - y * 100}%`,
      y1: `${50 - f * 100}%`,
      x2: `${50 + y * 100}%`,
      y2: `${50 + f * 100}%`
    }), u = V(s, C.drawing, "gsLst");
    for (const b of Array.from((u == null ? void 0 : u.children) ?? []).sort((E, k) => D(E, "pos") - D(k, "pos"))) {
      const E = D(b, "pos") / 1e3, k = Array.from(b.children).find((x) => x.namespaceURI === C.drawing) ?? null, M = We(k);
      g.append(Z("stop", { offset: `${E}%`, "stop-color": M.color, "stop-opacity": M.opacity }));
    }
    t.append(g), n.fill = `url(#${c})`;
  }
  const r = V(e, C.drawing, "ln");
  if (r) {
    const c = V(r, C.drawing, "noFill"), m = X(e.parentElement, C.drawing, "lnRef"), i = ye(r) ?? (!c && m && We(m.firstElementChild));
    if (i) {
      n.stroke = i.color, n["stroke-width"] = String(_(D(r, "w", 9525))), n["stroke-linecap"] = r.getAttribute("cap") === "rnd" ? "round" : "butt", n["stroke-linejoin"] = "round", i.opacity < 1 && (n["stroke-opacity"] = String(i.opacity));
      const y = (l = V(r, C.drawing, "prstDash")) == null ? void 0 : l.getAttribute("val");
      if (y && y !== "solid") {
        const f = Number(n["stroke-width"]);
        n["stroke-dasharray"] = y === "sysDash" ? `${3 * f} ${f}` : `${4 * f} ${3 * f}`;
      }
    } else c && (n.stroke = "none");
  }
  return n;
}
function yt(e, t, o, n, a) {
  const s = (I, H, F) => {
    const A = a * I, O = t + a * (H - t);
    return [A, O, 2 * (1 - a) * A + a * a * (e - n), O * (1 - a) + a * (H + a * (F - H))];
  }, [r, l, c, m] = s(0.24 * e, 0.16 * o, o / 2), [i, y, f, g] = s(0.31 * e, 1.14 * o, 1.5 * o), u = Math.atan2((o - t) * (1 - a), 0.275 * e * (1 - a) + (e - n - 0.275 * e) * a), b = Math.cos(u), E = Math.sin(u), k = Math.sqrt(a), M = n * Math.tan(Math.PI / 30), x = (c + f) / 2, R = (m + g) / 2 + M * a, v = (o + M) * k;
  return `M0 ${t} Q${r} ${l} ${c} ${m} L${x + E * v} ${R - b * v} ${x + b * n * k} ${R + E * n * k} ${x - E * v} ${R + b * v} ${f} ${g} Q${i} ${y} 0 ${t}Z`;
}
function Yt(e, t, o) {
  const n = V(V(e, C.presentation, "spPr"), C.drawing, "prstGeom"), a = (n == null ? void 0 : n.getAttribute("prst")) ?? "rect", { width: s, height: r } = t, l = Math.min(s, r), c = (i, y) => {
    var g, u;
    const f = Array.from(((g = V(n, C.drawing, "avLst")) == null ? void 0 : g.children) ?? []).find((b) => b.getAttribute("name") === i);
    return f ? Number((u = f.getAttribute("fmla")) == null ? void 0 : u.split(" ")[1]) / 1e5 : y;
  }, m = (i) => Z("path", { d: i, ...o });
  if (a === "line") return Z("line", { x1: 0, y1: 0, x2: s, y2: r, ...o });
  if (a === "ellipse") return Z("ellipse", { cx: s / 2, cy: r / 2, rx: s / 2, ry: r / 2, ...o });
  if (a === "downArrow") {
    const i = s * (1 - c("adj1", 0.5)) / 2, y = Math.max(0, r - l * c("adj2", 0.5));
    return m(`M${i} 0 H${s - i} V${y} H${s} L${s / 2} ${r} 0 ${y} H${i}Z`);
  }
  if (a === "plus") {
    const i = l * c("adj", 0.25);
    return m(`M${i} 0H${s - i}V${i}H${s}V${r - i}H${s - i}V${r}H${i}V${r - i}H0V${i}H${i}Z`);
  }
  if (a === "swooshArrow") {
    const i = l * c("adj1", 0.25), y = l * c("adj2", 0.25), f = m(yt(s, r, i, y, 1));
    return f.setAttribute("data-swoosh", [s, r, i, y].join(" ")), f;
  }
  if (a === "round2SameRect") {
    const i = l * c("adj1", 0.16667);
    return m(`M0 ${r}V${i}A${i} ${i} 0 0 1 ${i} 0H${s - i}A${i} ${i} 0 0 1 ${s} ${i}V${r}Z`);
  }
  return Z("rect", { width: s, height: r, rx: a === "roundRect" ? l * c("adj", 0.16667) : 0, ...o });
}
function Zt(e, t) {
  const o = D(e, "rot") / 6e4, n = (e == null ? void 0 : e.getAttribute("flipH")) === "1" ? -1 : 1, a = (e == null ? void 0 : e.getAttribute("flipV")) === "1" ? -1 : 1, s = t.width / 2, r = t.height / 2;
  return `translate(${t.x} ${t.y}) translate(${s} ${r}) rotate(${o}) scale(${n} ${a}) translate(${-s} ${-r})`;
}
function _t(e, t) {
  const o = V(e, C.drawing, "chOff"), n = V(e, C.drawing, "chExt"), a = n && _(D(n, "cx")) ? t.width / _(D(n, "cx")) : 1, s = n && _(D(n, "cy")) ? t.height / _(D(n, "cy")) : 1, r = D(e, "rot") / 6e4, l = (e == null ? void 0 : e.getAttribute("flipH")) === "1" ? -1 : 1, c = (e == null ? void 0 : e.getAttribute("flipV")) === "1" ? -1 : 1, m = t.width / 2, i = t.height / 2;
  return `translate(${t.x} ${t.y}) translate(${m} ${i}) rotate(${r}) scale(${l} ${c}) translate(${-m} ${-i}) scale(${a} ${s}) translate(${-_(D(o, "x"))} ${-_(D(o, "y"))})`;
}
function Xt({ x: e, y: t, width: o, height: n }, a) {
  const s = e + o / 2, r = t + n / 2;
  return ["572", "546", "749", "570", "4", "3"].includes(a) ? "paper" : s < 390 ? "task" : r > 730 ? s < 1464 ? "request" : "agent" : s > 1464 ? "cost" : s < 761 ? r < 395 ? "early-history" : "early-selection" : r < 395 ? "late-history" : "late-selection";
}
function vt(e, t) {
  const o = V(V(e, C.drawing, "effectLst"), C.drawing, "outerShdw");
  if (!o) return "";
  const n = _(D(o, "blurRad")) / 2, a = _(D(o, "dist")), s = D(o, "dir"), r = s / 6e4 * Math.PI / 180, l = D(X(o, C.drawing, "alpha"), "val", 4e4) / 1e5, c = "ppt-shadow-" + [n, a, s, l].join("-").replaceAll(".", "_");
  if (!t.querySelector("#" + c)) {
    const m = Z("filter", {
      id: c,
      x: "-36%",
      y: "-65%",
      width: "172%",
      height: "230%",
      "color-interpolation-filters": "sRGB"
    });
    m.append(Z("feDropShadow", {
      dx: a * Math.cos(r),
      dy: a * Math.sin(r),
      stdDeviation: n,
      "flood-color": "#000",
      "flood-opacity": l
    })), t.append(m);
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
function qe(e, t = e.value) {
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
      n && n + qe(a, r.trimEnd()) > t + 0.4 && r.trim() && (o.push([]), n = 0);
      const l = o.at(-1), c = l.at(-1);
      c && c.bold === a.bold && c.size === a.size && c.color === a.color && c.shadow === a.shadow ? c.value += r : l.push({ ...a, value: r }), n += qe(a, r);
    }
  }
  return o.filter((a) => a.length);
}
function ea(e, t, o, n, a, s) {
  var x, R, v, I;
  const r = V(e, C.presentation, "txBody");
  if (!r || !X(r, C.drawing, "t")) return;
  const l = V(r, C.drawing, "bodyPr"), c = V(r, C.drawing, "lstStyle"), m = V(c, C.drawing, "lvl1pPr") ?? V(c, C.drawing, "defPPr"), i = ((x = X(e, C.drawing, "prstGeom")) == null ? void 0 : x.getAttribute("prst")) === "ellipse", y = Z("g", { class: "method-source-text", transform: `scale(${1 / a} ${1 / s})` }), f = o.width * a, g = o.height * s, u = _(D(l, "lIns", 91440)), b = _(D(l, "rIns", 91440)), E = _(D(l, "tIns", 45720)), k = (l == null ? void 0 : l.getAttribute("wrap")) === "square" ? f - u - b : 1 / 0;
  let M = E;
  for (const H of Array.from(r.children).filter((F) => F.localName === "p")) {
    const F = V(H, C.drawing, "pPr"), A = V(F, C.drawing, "defRPr") ?? V(m, C.drawing, "defRPr"), O = (F == null ? void 0 : F.getAttribute("algn")) ?? (m == null ? void 0 : m.getAttribute("algn")) ?? "l", j = D(X(V(F, C.drawing, "lnSpc"), C.drawing, "spcPct"), "val", 1e5) / 1e5, P = [[]];
    for (const S of Array.from(H.children)) {
      if (S.localName === "br") {
        P.push([]);
        continue;
      }
      const B = (R = V(S, C.drawing, "t")) == null ? void 0 : R.textContent;
      if (!B) continue;
      const d = V(S, C.drawing, "rPr"), w = {
        value: B,
        size: D(d, "sz", D(A, "sz", 1880)) / 100,
        bold: ((d == null ? void 0 : d.getAttribute("b")) ?? (A == null ? void 0 : A.getAttribute("b"))) === "1",
        color: ((v = ye(d)) == null ? void 0 : v.color) ?? ((I = ye(A)) == null ? void 0 : I.color) ?? (i ? "#fff" : "#000"),
        shadow: vt(d, n)
      }, $ = P.at(-1).at(-1);
      $ && $.size === w.size && $.bold === w.bold && $.color === w.color && $.shadow === w.shadow ? $.value += B : P.at(-1).push(w);
    }
    for (const S of P.flatMap((B) => Jt(B, k))) {
      const B = Math.max(...S.map((h) => h.size)), d = B * 1.2 * j, w = S.reduce((h, T) => h + qe(T), 0);
      let $ = O === "ctr" ? (f - w) / 2 : O === "r" ? f - b - w : u;
      const q = i ? g / 2 + B * 0.345 : M + B * (0.955 + (j - 1) * 0.72);
      for (const h of S) {
        const T = qe(h);
        if (h.value.trim()) {
          const N = Z("text", {
            x: $,
            y: q,
            "font-family": $t,
            "font-size": h.size,
            "font-weight": h.bold ? "bold" : "normal",
            "xml:space": "preserve",
            fill: h.color,
            textLength: T,
            lengthAdjust: "spacingAndGlyphs"
          });
          h.shadow && N.setAttribute("filter", h.shadow), N.textContent = h.value, y.append(N);
        }
        $ += T;
      }
      M += d;
    }
  }
  t.append(y);
}
function ta(e, t, o, n, a) {
  var R, v, I;
  const s = X(t, C.drawing, "blip"), r = (s == null ? void 0 : s.getAttributeNS(C.relationships, "embed")) ?? ((R = t.getElementsByTagNameNS("*", "svgBlip")[0]) == null ? void 0 : R.getAttributeNS(C.relationships, "embed")), l = (v = e.relationships.get(r ?? "")) == null ? void 0 : v.split("/").at(-1);
  if (!l) throw new Error("Missing slide image " + a);
  const c = V(t, C.presentation, "spPr"), m = (I = X(c, C.drawing, "camera")) == null ? void 0 : I.getAttribute("prst"), i = Z("g", { class: "method-photo" }), { width: y, height: f } = n;
  if (m === "isometricRightUp") {
    const H = Math.SQRT1_2, F = Math.sqrt(1 / 6), A = Math.sqrt(2 / 3);
    i.dataset.projection = m, i.setAttribute(
      "transform",
      `matrix(${H} ${-F} 0 ${A} ${y * (1 - H) / 2} ${(f * (1 - A) + y * F) / 2})`
    );
  }
  const g = X(t, C.drawing, "srcRect"), u = (H) => D(g, H) / 1e5, b = y / (1 - u("l") - u("r")), E = f / (1 - u("t") - u("b")), k = D(V(s, C.drawing, "alphaModFix"), "amt", 1e5) / 1e5, M = Z("image", {
    href: bt + "media/" + l,
    preserveAspectRatio: "none",
    x: -b * u("l"),
    y: -E * u("t"),
    width: b,
    height: E,
    opacity: k
  });
  if (g) {
    const H = Z("clipPath", { id: "ppt-crop-" + a });
    H.append(Z("rect", { width: y, height: f })), e.defs.append(H), M.setAttribute("clip-path", "url(#ppt-crop-" + a + ")");
  }
  const x = Qe(c, e.defs, a);
  x.fill !== "none" && i.append(Z("rect", { width: y, height: f, fill: x.fill })), i.append(M), x.stroke !== "none" && i.append(Z("rect", { width: y, height: f, ...x, fill: "none", class: "method-photo-edge" })), o.append(i), e.pictures.set(a, { ...n, group: o, projection: i, image: M });
}
function aa(e, t, o, n, a) {
  const s = V(e, C.presentation, "spPr"), r = Qe(s, t.defs, a), l = X(s, C.drawing, "tailEnd");
  let c = 0;
  if ((l == null ? void 0 : l.getAttribute("type")) === "triangle") {
    c = 3 * Number(r["stroke-width"]);
    const i = Z("marker", {
      id: "ppt-tip-" + a,
      markerWidth: 3,
      markerHeight: 3,
      refX: 0,
      refY: 1.5,
      orient: "auto"
    });
    i.append(Z("path", { d: "M0 0L3 1.5L0 3Z", fill: r.stroke })), t.defs.append(i), r["marker-end"] = "url(#ppt-tip-" + a + ")";
  }
  const m = 1 - c / Math.max(1, Math.hypot(n.width, n.height));
  o.append(Z("line", { x1: 0, y1: 0, x2: n.width * m, y2: n.height * m, ...r }));
}
function oa(e, t, o, n) {
  var A, O, j, P;
  const a = (A = X(e, C.chart, "chart")) == null ? void 0 : A.getAttributeNS(C.relationships, "id"), s = (O = t.relationships.get(a ?? "")) == null ? void 0 : O.split("/").at(-1), r = t.charts.get(s ?? "");
  if (!r) throw new Error("Missing chart data");
  const l = X(r, C.chart, "ser"), c = Array.from(V(l, C.chart, "val").getElementsByTagNameNS(C.chart, "v"), (S) => Number(S.textContent)), m = Array.from(l.getElementsByTagNameNS(C.chart, "dPt"), (S) => {
    var B;
    return ((B = ye(V(S, C.chart, "spPr"))) == null ? void 0 : B.color) ?? "#a9cdeb";
  }), i = Math.max(...c) < 30 ? 5 : 20, y = Math.ceil(Math.max(...c) / i) * i, f = D(X(r, C.chart, "gapWidth"), "val") / 100, g = X(r, C.chart, "manualLayout"), u = (S) => D(V(g, C.chart, S), "val"), b = 33.3, E = n.height * u("y"), k = n.height * u("h"), M = Math.min(n.width * u("w"), n.width - b - 1.8), x = M / c.length, R = x / (1 + f), v = X(r, C.chart, "valAx"), I = X(V(v, C.chart, "majorGridlines"), C.drawing, "ln"), H = X(v, C.drawing, "defRPr"), F = D(H, "sz", 1400) / 100;
  for (let S = 0; S <= y; S += i) {
    const B = E + k * (1 - S / y);
    o.append(Z("line", {
      x1: b,
      x2: b + M,
      y1: B,
      y2: B,
      stroke: ((j = ye(I)) == null ? void 0 : j.color) ?? "#d9d9d9",
      "stroke-width": _(D(I, "w", 9525))
    }));
    const d = Z("text", {
      x: b - 14,
      y: B + F * 0.32,
      "text-anchor": "end",
      fill: ((P = ye(H)) == null ? void 0 : P.color) ?? "#595959",
      "font-size": F,
      "font-family": $t
    });
    d.textContent = String(S), o.append(d);
  }
  c.forEach((S, B) => {
    const d = k * S / y;
    o.append(Z("rect", {
      class: "method-bar",
      "data-value": S,
      fill: m[B],
      x: b + (B + 0.5) * x - R / 2,
      y: E + k - d,
      width: R,
      height: d
    }));
  });
}
function kt(e, t, o, n, a = 1, s = 1) {
  for (const r of Wt(e)) {
    const l = r.localName;
    if (!["sp", "pic", "cxnSp", "grpSp", "graphicFrame"].includes(l)) continue;
    const c = Kt(r), m = c.getAttribute("id"), i = l === "grpSp", y = Dt(r, i ? "group" : l === "graphicFrame" ? "frame" : "shape"), f = Gt(y), g = n ?? Xt(f, m), u = Z("g", {
      "data-source-id": m,
      "data-source-type": l,
      "data-source-name": c.getAttribute("name") || l,
      "data-region": g,
      transform: i ? _t(y, f) : Zt(y, f)
    }), b = V(r, C.presentation, "spPr"), E = vt(b, o.defs);
    if (E && u.setAttribute("filter", E), i) {
      const k = V(y, C.drawing, "chExt");
      kt(r, u, o, g, a * f.width / _(D(k, "cx")), s * f.height / _(D(k, "cy")));
    } else if (l === "pic") ta(o, r, u, f, m);
    else if (l === "graphicFrame") oa(r, o, u, f);
    else if (l === "cxnSp") aa(r, o, u, f, m);
    else {
      const k = Qe(b, o.defs, m);
      (k.fill !== "none" || k.stroke !== "none") && u.append(Yt(r, f, k)), ea(r, u, f, o.defs, a, s);
    }
    t.append(u);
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
  ].map((E) => ra(bt + E).then(sa)));
  Ut(a);
  const l = X(n, C.presentation, "sldSz"), c = _(D(l, "cx")), m = _(D(l, "cy")), i = {
    relationships: na(o),
    pictures: /* @__PURE__ */ new Map(),
    defs: Z("defs"),
    charts: /* @__PURE__ */ new Map([["chart1.xml", s], ["chart2.xml", r]])
  }, y = X(t, C.presentation, "spTree");
  if (!y || !c || !m) throw new Error("Invalid PowerPoint slide");
  e.setAttribute("viewBox", `0 0 ${c} ${m}`), e.setAttribute("width", String(c)), e.setAttribute("height", String(m));
  const f = Z("g", { class: "method-slide" });
  kt(y, f, i);
  const g = Z("clipPath", { id: "method-window" }), u = Z("rect", { width: c, height: m });
  g.append(u), i.defs.append(g);
  const b = Z("g", { "clip-path": "url(#method-window)" });
  return b.append(f), e.replaceChildren(i.defs, b), { width: c, height: m, layer: f, crop: u, pictures: i.pictures };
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
  const a = t.querySelector("rect"), s = (d) => Math.min(1, Math.max(0, d)), r = (d, w, $) => {
    const q = s((d - w) / ($ - w));
    return q * q * (3 - 2 * q);
  }, l = (d, w, $, q, h) => r(d, w, $) * (1 - r(d, q, h)), c = (d, w, $) => d + (w - d) * $, m = [], i = (d, w, $) => {
    const q = Z(w, $);
    return d.append(q), q;
  }, y = i(n, "g", { "aria-hidden": "true", "pointer-events": "none" }), f = i(n, "g", { "aria-hidden": "true", "pointer-events": "none" }), g = (d, w) => {
    const $ = s(w).toFixed(3);
    d.getAttribute("opacity") !== $ && d.setAttribute("opacity", $);
  }, u = "#117560", b = "#c02943", E = "#226b9d", k = "#983b88", M = (d) => 0.81 * l(d, oe, oe + 0.38, le - 0.65, le - 0.05), x = (d) => e.layer.querySelector('[data-source-id="' + d + '"]'), R = ([d, w, $, q], h = 0) => ({ x: d - h, y: w - h, width: $ + h * 2, height: q + h * 2 });
  function v(d, w) {
    const $ = i(y, "rect", { ...R(d), fill: "white" });
    m.push((q) => g($, M(q) * (1 - w(q))));
  }
  function I(d, w, $ = u, q = 3, h = 5, T = 12) {
    const N = i(f, "rect", { ...R(d, q), rx: T, fill: "none", stroke: $, "stroke-width": h });
    m.push((z) => g(N, w(z)));
  }
  function H(d, w, $, q) {
    const h = i(f, "g", { fill: q }), T = i(h, "path", { d, fill: "none", stroke: q, "stroke-width": 5.5, "stroke-linecap": "round", pathLength: 1, "stroke-dasharray": "1 1" }), N = i(h, "circle", { r: 8.5, stroke: "white", "stroke-width": 2.5 }), z = T.getTotalLength();
    m.push((K) => {
      const W = l(K, w - 0.04, w + 0.1, $, $ + 0.32);
      if (g(h, o.matches ? 0 : W), !W || o.matches) return;
      const U = r(K, w, $);
      T.setAttribute("stroke-dashoffset", String(1 - U));
      const Y = T.getPointAtLength(z * U);
      N.setAttribute("cx", String(Y.x)), N.setAttribute("cy", String(Y.y));
    });
  }
  function F(d, w, $, q) {
    const h = e.pictures.get(String(d)), T = e.pictures.get(String(w)), N = i(f, "g", {}), z = h.projection.cloneNode(!0);
    z.querySelector("image").setAttribute("opacity", String(1));
    const K = z.querySelector(".method-photo-edge") || i(z, "rect", { fill: "none", width: h.width, height: h.height });
    K.setAttribute("stroke", u), K.setAttribute("stroke-width", String(4)), N.append(z), m.push((W) => {
      g(T.group, 1 - 0.92 * l(W, oe, oe + 0.4, q - 0.24, q));
      const U = l(W, $ - 0.22, $ + 0.04, q - 0.1, q + 0.08);
      if (g(N, o.matches ? 0 : U), !U || o.matches) return;
      const Y = r(W, $, q), p = c(h.width, T.width, Y), L = c(h.height, T.height, Y), G = 1 - 0.36 * Math.sin(Math.PI * Y), Q = c(h.x, T.x, Y) + p * (1 - G) / 2, ae = c(h.y, T.y, Y) + L * (1 - G) / 2;
      N.setAttribute("transform", "translate(" + Q + " " + ae + ") scale(" + p * G / h.width + " " + L * G / h.height + ")");
    });
  }
  function A({ from: d, to: w, at: $, dest: q }, h) {
    const [T, N, z, K] = $, [W, U, Y, p] = q, L = d.map(x), G = w.map(x), Q = i(f, "g", {}), ae = i(Q, "rect", { rx: 5, fill: "#e2f6eb", stroke: u, "stroke-width": 3 }), te = i(Q, "g", {});
    L.forEach((ce) => te.append(ce.cloneNode(!0)));
    const de = te.getBBox(), pe = Math.min(1, (z - 9) / de.width, (K - 5) / de.height), he = (z - de.width * pe) / 2 - de.x * pe, Le = (K - de.height * pe) / 2 - de.y * pe;
    te.setAttribute("transform", "translate(" + he + " " + Le + ") scale(" + pe + ")");
    const se = h + 0.95;
    m.push((ce) => {
      const tt = l(ce, h - 0.42, h - 0.17, se + 0.07, se + 0.39), Ot = r(ce, se - 0.2, se + 0.03), Ft = l(ce, h - 0.42, h - 0.17, h + 0.2, h + 0.53);
      if (L.forEach((Te) => g(Te, 1 - Ft)), G.forEach((Te) => g(Te, 1 - l(ce, oe, oe + 0.38, se - 0.2, se + 0.03))), g(Q, tt), !tt) return;
      const Me = o.matches ? +(ce > se - 0.16) : r(ce, h, se), Ce = 1 - 0.19 * Math.sin(Me * Math.PI), at = o.matches ? Me : r(ce, se - 0.31, se), ot = c(z, Y, at), nt = c(K, p, at), Ht = c(T + z / 2, W + Y / 2, Me), Bt = c(N + K / 2, U + p / 2, Me);
      Q.setAttribute("transform", "translate(" + (Ht - Ce * ot / 2) + " " + (Bt - Ce * nt / 2) + ") scale(" + Ce + ")"), ae.setAttribute("width", String(ot)), ae.setAttribute("height", String(nt)), ae.setAttribute("fill-opacity", String(1 - 0.9 * Ot)), g(te, 1 - r(ce, se - 0.32, se - 0.1));
    });
  }
  const O = [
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
  ], j = (d) => (w) => Math.max(d(w - oe), d(w - ee)), P = (d, w) => l(d, w, w + 0.36, 8.08, 8.48);
  v([85, 90, 291, 43], (d) => 1 - r(d, re - 0.3, re + 0.2)), v([747, 94, 27, 44], (d) => l(d, J, J + 0.35, ee, ee + 0.35)), v([747, 138, 26, 584], (d) => 0.12), v([88, 336, 286, 51], (d) => l(d, J - 0.15, J + 0.16, J + 0.56, J + 0.95)), v([88, 387, 286, 203], (d) => l(d, J + 0.05, J + 0.47, ee - 0.1, ee + 0.28)), I([91, 391, 279, 195], (d) => l(d, J + 0.05, J + 0.47, ee - 0.1, ee + 0.28)), v([88, 590, 286, 51], (d) => l(d, J + 0.61, J + 0.98, ee, ee + 0.32)), H("M230 340 V382", J - 0.13, J + 0.39, b), H("M230 595 V637", J + 0.87, ee + 0.11, b);
  for (const { start: d, taskY: w, x: $, w: q, center: h, images: T, records: N, skipped: z, route: K } of O) {
    const W = (p) => (L) => p(L - d), U = W((p) => P(p, 0));
    v([88, w - 4, 286, 203], U), I([91, w, 279, 195], U), v([$ - 1, 91, q + 1, 45], U), v([$ - 1, 136, q + 1, 259], W((p) => P(p, 0) * (1 - 0.7 * r(p, 2.2, 3.72)))), I([$, 100, q, 294], W((p) => l(p, 0, 0.36, 1.34, 1.94))), v([$ - 1, 395, q + 1, 60], W((p) => l(p, 1, 1.35, 3.46, 4.1))), I([h - 97, 408, 194, 34], W((p) => l(p, 1.1, 1.43, 2.98, 3.54)), b, 2, 4, 10), v([$ - 1, 455, q + 1, 269], W((p) => P(p, 1.99) * (1 - 0.36 * r(p, 5.32, 6.16)))), I([$, 457, q, 264], W((p) => l(p, 3.19, 3.57, 4.19, 4.68))), T.forEach(([p, L], G) => {
      const Q = d + 1.68 + G * 0.185;
      F(p, L, Q, Q + 1.05);
    });
    const Y = z.map(x);
    m.push((p) => {
      const L = 1 - 0.84 * l(p - d, 1.24, 1.69, 3.27, 3.9);
      Y.forEach((G) => g(G, L));
    }), N.forEach((p) => A(p, d + p.delay)), H(K, d + 4.08, d + 4.95, E), H("M1466 765 H1535", d + 5.92, d + 6.42, k), H("M1626 786 V805", d + 6.6, d + 7.06, k);
  }
  v([390, 724, 1075, 34], j((d) => P(d, 4.03))), v([390, 758, 326, 95], j((d) => P(d, 3.78))), v([716, 758, 49, 95], j((d) => P(d, 4.28))), v([765, 758, 308, 95], j((d) => P(d, 4.57))), v([1073, 758, 50, 95], j((d) => P(d, 4.99))), v([1123, 758, 342, 95], j((d) => P(d, 5.17)));
  for (const [d, w, $] of [[400, 305, 3.78], [774, 289, 4.57], [1134, 317, 5.17]])
    I([d, 764, w, 62], j((q) => l(q, $, $ + 0.31, $ + 0.64, $ + 1)), E, 2, 5, 10);
  I([391, 742, 1071, 107], j((d) => l(d, 5.56, 5.91, 6.22, 6.62)), E, 1, 4), v([1465, 736, 70, 57], j((d) => P(d, 5.84))), v([1535, 736, 189, 52], j((d) => P(d, 6.15))), v([1535, 788, 189, 15], j((d) => P(d, 6.53))), v([1535, 803, 189, 55], j((d) => P(d, 6.85))), I([1538, 744, 175, 41], j((d) => l(d, 6.12, 6.44, 6.72, 7)), k), I([1538, 806, 174, 40], j((d) => l(d, 6.86, 7.17, 8.08, 8.42)), u), v([1476, 90, 303, 81], (d) => r(d, re, re + 0.34)), v([1476, 443, 303, 9], (d) => r(d, re, re + 0.34));
  for (const [d, w, $, q] of [[175, re, 63, 453], [456, Ie, 459, 466]]) {
    v([1476, d - 4, 303, 272], (Y) => r(Y, w, w + 0.42)), I([1484, d, 283, 262], (Y) => l(Y, w, w + 0.41, w + 1.53, w + 1.9), u, 3, 4);
    const h = x($).querySelector("[data-swoosh]"), T = x(q), [N, z, K, W] = h.getAttribute("data-swoosh").split(" ").map(Number);
    let U = 1;
    m.push((Y) => {
      const p = 1 - r(Y, oe, oe + 0.38), L = Y < w ? 1 : r(Y, w + 0.3, w + 1.23), G = Math.max(p, r(Y, w + 0.32, w + 0.52));
      g(h, G), g(T, Math.max(p, r(Y, w + 1.23, w + 1.43)));
      const Q = o.matches ? 1 : L;
      U !== Q && (h.setAttribute("d", yt(N, z, K, W, Q)), U = Q);
    });
  }
  function S(d) {
    if (d < oe || d >= le - 0.35) return ["SKIM", "Overview", 0];
    if (d >= re) return ["Task cost", d < Ie ? "Input Tokens" : "Wall-Clock Latency", 3];
    if (d >= J && d < ee) return ["Mid", "Task progress", -1];
    const w = d >= ee, $ = d - (w ? ee : oe), q = $ < 1.1 ? "Full History" : $ < 3.22 ? "SKIM Select" : $ < 3.78 ? "SKIM Context" : $ < 4.57 ? "Stable Prefix" : $ < 5.17 ? "Selected History" : $ < 6.12 ? "Current Observation" : $ < 6.86 ? "Agent" : "Next Action";
    return [w ? "Late" : "Early", q, w ? 2 : 1];
  }
  function B(d, w) {
    const $ = d >= oe && d < le - 0.35;
    if (t.hasAttribute("data-active") !== $ && t.toggleAttribute("data-active", $), !$ || !w) return;
    let q;
    if (d >= re) q = [1473, d < Ie ? 162 : 444, 308, 286];
    else if (d >= J && d < ee) q = [75, 378, 312, 223];
    else {
      const { x: T, w: N, start: z } = O[d >= ee ? 1 : 0], K = d - z;
      if (K < 3.86) {
        const W = o.matches ? +(K >= 2.5) : r(K, 1.55, 3.25);
        q = [T - 10, 90 + W * 324, N + 20, 322];
      } else K < 6.09 ? q = [379 + 378 * (o.matches ? +(K >= 5.16) : r(K, 4.15, 5.69)), 717, 712, 142] : q = [1464, 729, 266, 134];
    }
    const h = q.join(" ");
    if (t.getAttribute("viewBox") !== h) {
      t.setAttribute("viewBox", h);
      for (const [T, N] of Object.entries(R(q))) a.setAttribute(T, String(N));
    }
  }
  return {
    magnify: B,
    draw(d, w) {
      return m.forEach(($) => $(d)), B(d, w), S(d);
    }
  };
}
const st = (e) => "0:" + String(Math.floor(e)).padStart(2, "0");
function pa(e) {
  const t = e.querySelector("#method-figure"), o = t.querySelector("figure"), n = o.querySelector(".method-scene"), a = o.querySelector(".method-loading"), s = matchMedia("(prefers-reduced-motion: reduce)");
  ia(n).then((r) => {
    const l = ua(r, o.querySelector(".method-focus"), s), c = o.querySelector("[data-figure-play]"), m = o.querySelectorAll(".chapters button"), i = o.querySelector(".scrub input"), y = o.querySelector(".scrub span"), f = o.querySelector(".figure-stage b"), g = o.querySelector(".figure-stage span"), u = o.querySelector("[data-figure-expand]"), b = t.querySelector("dialog");
    let E = 0, k = 0, M = 0, x = !1, R = !1, v = o.clientWidth <= 710, I = !0, H = 0;
    function F() {
      const [S, B, d] = l.draw(E, v);
      i.value = E.toFixed(2);
      const w = st(E) + " / " + st(le);
      y.textContent !== w && (y.textContent = w), f.textContent !== S && (f.textContent = S), g.textContent !== " · " + B && (g.textContent = " · " + B), H !== d && (m.forEach(($, q) => $.setAttribute("aria-pressed", String(q === d))), H = d);
    }
    function A(S) {
      !x || !o.isConnected || (k && (E = Math.min(le, E + (S - k) / 1e3)), k = S, F(), E >= le ? (I = !1, O(!1)) : M = requestAnimationFrame(A));
    }
    function O(S) {
      cancelAnimationFrame(M), k = 0, x = S, c.querySelector("span").textContent = S ? "Pause" : E >= le ? "Replay" : "Play", c.querySelector("path").setAttribute("d", S ? la : St), S && !document.hidden && (M = requestAnimationFrame(A));
    }
    function j(S, B) {
      I = B, E = S, F(), O(B);
    }
    function P() {
      const S = R && !document.hidden && !s.matches && e.dataset.motion !== "paused";
      O(I && S);
    }
    c.addEventListener("click", () => j(E >= le ? 0 : E, !x)), m.forEach((S, B) => S.addEventListener("click", () => j(wt[B][1], B !== 0))), i.addEventListener("input", () => j(i.valueAsNumber, !1)), u.addEventListener("click", () => {
      if (b.open) {
        b.close();
        return;
      }
      t.style.minHeight = t.offsetHeight + "px", b.append(o), b.showModal(), u.setAttribute("aria-label", "Close expanded figure"), u.querySelector("path").setAttribute("d", ca), u.focus({ preventScroll: !0 });
    }), b.addEventListener("close", () => {
      t.prepend(o), t.style.removeProperty("min-height"), u.setAttribute("aria-label", "Expand figure"), u.querySelector("path").setAttribute("d", xt), u.focus({ preventScroll: !0 });
    }), new ResizeObserver(([S]) => {
      v = S.contentRect.width <= 710, l.magnify(E, v);
    }).observe(o), "IntersectionObserver" in window && new IntersectionObserver(([d]) => {
      if (d.intersectionRatio >= 0.6) R = !0;
      else if (d.intersectionRatio < 0.1) R = !1;
      else return;
      P();
    }, { threshold: [0, 0.1, 0.6], rootMargin: "-70px 0px 0px" }).observe(o), document.addEventListener("visibilitychange", P), new MutationObserver(P).observe(e, { attributes: !0, attributeFilter: ["data-motion"] }), a.hidden = !0, o.querySelectorAll("button,input").forEach((S) => S.removeAttribute("disabled")), F();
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
    a = c.some((m) => m.isIntersecting && m.intersectionRatio >= 0.35), l();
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
function Et(e, t, o) {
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
    const l = Math.max(0, (o - r.delay) / (1 - r.delay)), c = l * (0.55 + l * 0.45), m = Math.round(ma + r.x + r.driftX * c), i = Math.round(fa + r.y + r.driftY * c), y = 1 - 0.7 * l;
    n.globalAlpha = 1 - l, n.drawImage(t, r.x * a, r.y * s, be * a, r.height * s, m, i, Math.ceil(be * y), Math.ceil(r.height * y)), r.spark && l > 0.06 && (n.globalAlpha = (1 - l) * 0.55, n.fillRect(m, i, Math.ceil(4 * y), Math.ceil(4 * y)));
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
  const o = e.querySelector(".memory-flow-board"), n = e.querySelector(".memory-flow-stack"), a = e.querySelector(".memory-flow-deck"), s = e.querySelector(".memory-flow-count"), r = e.querySelector(".memory-flow-budget"), l = [...e.querySelectorAll(".memory-flow-record")].map((f) => ({ element: f, image: f.querySelector("img"), canvas: f.querySelector("canvas"), state: "pending" }));
  let c = -1, m = !1, i = 0;
  function y() {
    cancelAnimationFrame(i), l.forEach(({ element: f, canvas: g }) => {
      g.hidden = !0, f.classList.remove("is-dissolving");
    });
  }
  return (f, g, u, b, E, k) => {
    if (c === f && m === b && !k) return;
    y();
    const M = o.getBoundingClientRect();
    E && (E = M.bottom > 0 && M.top < innerHeight);
    const x = t.requests[f - 1], R = [], v = [];
    if (l.forEach((I, H) => {
      const F = t.steps[H], A = (x == null ? void 0 : x.states[H]) ?? "pending", O = A === "kept" && F === g && !b ? "current" : A;
      O === "dropped" && (I.state === "kept" || I.state === "current") && I.image.naturalWidth && R.push(I), (O === "kept" || O === "current") && v.push(I), I.state = O, I.element.dataset.state = O, I.element.setAttribute("aria-label", `Step ${F} · ${it[O]}`), I.element.title = it[O];
    }), r.textContent = u === void 0 ? "—" : `${u.toLocaleString("en-US")} input tokens`, s.textContent = x ? `${x.images} / ${x.candidates} images sent · ${v.length} / ${l.length} sample cards included` : "Waiting for first request", n.hidden = !b || !v.length, b && v.length && !m) {
      const I = a.getBoundingClientRect();
      a.replaceChildren(...v.map(({ image: H }, F) => {
        const A = document.createElement("img");
        A.className = "memory-flow-layer", A.src = H.src, A.alt = "";
        const O = F - (v.length - 1) / 2;
        if (A.style.setProperty("--pile-layer", String(v.length - F)), A.style.setProperty("--pile-rest", `translate(${O * 7}px, ${O * 3}px) rotate(${O * 2}deg)`), E && I.width) {
          const j = H.getBoundingClientRect();
          A.style.setProperty("--pile-start", `translate(${j.left - I.left}px, ${j.top - I.top}px) scale(${j.width / I.width})`), A.style.setProperty("--pile-delay", `${F * 35}ms`), A.classList.add("memory-flow-layer-in");
        }
        return A;
      }));
    } else b || a.replaceChildren();
    if (o.dataset.phase = n.hidden ? "timeline" : "stack", E && !b && f > c && R.length) {
      const I = performance.now();
      for (const { element: F, canvas: A, image: O } of R)
        F.classList.add("is-dissolving"), rt(A, O, 0), A.hidden = !1;
      const H = (F) => {
        const A = (F - I) / 520;
        if (A >= 1) {
          y();
          return;
        }
        for (const { canvas: O, image: j } of R) rt(O, j, A);
        i = requestAnimationFrame(H);
      };
      i = requestAnimationFrame(H);
    }
    c = f, m = b;
  };
}
const Ke = {
  input: "Input tokens",
  cached: "Cached tokens",
  latency: "Request Latency"
}, ke = [
  { name: "Full History", color: "var(--full)" },
  { name: "SKIM", color: "var(--skim)" }
], qt = { time: 0, requests: 0, input: 0, cached: 0, latency: 0 };
function Ue(e, t = !1) {
  const o = t ? Math.floor(e * 10 + 1e-3) / 10 : Math.floor(e);
  return `${Math.floor(o / 60)}:${(o % 60).toFixed(t ? 1 : 0).padStart(t ? 4 : 2, "0")}`;
}
function va(e, t) {
  let o = qt;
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
  return qt;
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
  const a = n === "simulation", s = Math.max(...t.map((u) => u.cuts.length)), r = t.map(({ cuts: u, points: b }) => u.map((E) => $a(b, E))), l = e.closest(".experiment-panel").id;
  e.innerHTML = `
    <div class="robot-plot-head">
      <div role="group" aria-label="Chart metric">
        ${Object.entries(Ke).map(([u, b]) => `<button type="button" data-log-metric="${u}" aria-pressed="${u === "input"}">${b}</button>`).join("")}
      </div>
      <span data-difference hidden></span>
    </div>
    <svg role="img"></svg>
    <div class="robot-axis">Task progress · ${o === "Steps" ? "steps completed" : "objects handled"}</div>`;
  const c = e.querySelector("svg"), m = e.querySelector("[data-difference]"), i = [...e.querySelectorAll("button")];
  let y = "input", f = [0, 0];
  function g() {
    const u = c.clientWidth;
    if (!u) return;
    const b = u < 455, E = b ? 37 : 46, k = u - 12, M = c.clientHeight - 25, x = r.map((h) => [0, ...h.map((T) => T[y])]), R = Math.max(...x.map((h) => h.at(-1))), v = a ? y === "latency" ? 10 : 1e4 : y === "latency" ? 60 : 1e5, I = Math.max(1, Math.ceil(R / (3 * v))) * 3 * v, H = (h) => E + h / s * (k - E), F = (h) => M - h / I * (M - 25), A = (h) => y !== "latency" ? (a && h < 1e6 ? ka : wa).format(h) : !a && h >= 60 ? `${+(h / 60).toFixed(1)}m` : `${+h.toFixed(1)}s`, O = (h, T, N, z = "middle") => `<text x="${h}" y="${T}" text-anchor="${z}">${N}</text>`;
    let j = "";
    for (let h = 0; h <= 3; h++) {
      const T = h * I / 3;
      j += `<path d="M${E} ${F(T)}H${k}" stroke="var(--line)" opacity="${h ? 0.55 : 1}"/>`, j += O(E - 6, F(T) + 4, A(T), "end");
    }
    const P = b && s > (a ? 9 : 6) ? s === 12 ? 2 : 3 : 1;
    for (let h = 0; h <= s; h++)
      h !== s && h % P || (j += O(H(h), M + 18, String(h)));
    const S = Math.min(...f), [B, d] = x.map((h) => h[S]);
    if (m.hidden = S === 0 || B === 0, m.hidden)
      m.textContent = "";
    else {
      const h = Math.round(1e3 * (d / B - 1)) / 10, T = o === "Steps" ? `step ${S}` : o === "Placed" ? `${S} placed` : `${S}/${s} ${o.toLowerCase()}`;
      m.innerHTML = `<strong>${h > 0 ? "+" : ""}${h.toFixed(1)}%</strong> at ${T}`, m.style.color = h < 0 ? "var(--signal)" : "var(--ink)", a || (j += `<path d="M${H(S)} ${F(B)}V${F(d)}" stroke="var(--muted)" stroke-dasharray="3 3"/>`);
    }
    const w = x.map((h, T) => {
      const { color: N } = t[T], z = f[T], K = h.slice(0, z + 1).map((L, G) => ({ x: H(G), y: F(L) })), W = Sa(K), U = `${l}-wash-${T}`;
      j += `<defs><linearGradient id="${U}" x2="0" y2="1"><stop stop-color="${N}" stop-opacity=".1"/><stop offset="1" stop-color="${N}" stop-opacity="0"/></linearGradient></defs>
        <path d="${W}V${M}H${E}Z" fill="url(#${U})"/>
        <path d="${W}" stroke="${N}" stroke-width="2.6" fill="none" stroke-linecap="round"/>`, S && S < z && (j += `<circle cx="${H(S)}" cy="${F(h[S])}" r="3" fill="var(--tile)" stroke="${N}" stroke-width="2"/>`);
      const Y = T === 0 ? b ? 120 : 144 : 102, p = K[z].x > k - Y;
      return { ...K[z], text: `${ke[T].name}  ${A(h[z])}`, color: N, labelWidth: Y, alignRight: p };
    }), $ = w.map((h, T) => {
      const N = F(x[1 - T][S]);
      if (h.x > w[1 - T].x || h.y <= N) return h.y - 11;
      if (a && h.alignRight) {
        const z = Math.max(0, Math.floor((h.x - h.labelWidth - E) * s / (k - E)));
        return Math.min(M - 5, F(x[T][z]) + 18);
      }
      return h.alignRight && h.y + 30 < M ? h.y + 27 : h.y + 20 < M ? h.y + 17 : N - 11;
    }), q = w[1].y >= w[0].y ? 1 : 0;
    Math.abs(w[0].x - w[1].x) < 160 && Math.abs($[0] - $[1]) < 17 && ($[1 - q] = Math.max(12, $[q] - 17), $[q] = Math.max($[q], $[1 - q] + 17)), w.forEach((h, T) => {
      const { alignRight: N } = h;
      j += `<circle cx="${h.x}" cy="${h.y}" r="4.5" fill="${h.color}" stroke="var(--tile)" stroke-width="1.5"/>
        <g fill="${h.color}" font-weight="650">${O(h.x + (N ? -5 : 5), $[T], h.text, N ? "end" : "start")}</g>`;
    }), c.innerHTML = j, c.setAttribute("aria-label", `${Ke[y]} · ${w.map((h) => h.text).join(", ")}`);
  }
  return i.forEach((u) => u.addEventListener("click", () => {
    y = u.dataset.logMetric, i.forEach((b) => b.setAttribute("aria-pressed", String(b === u))), g();
  })), new ResizeObserver(g).observe(c), (u) => {
    u.every((b, E) => b === f[E]) || (f = u, g());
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
function Ea(e, t) {
  return `./assets/replays/${e}/${t}${Aa}`;
}
async function Pt(e, t) {
  const { eyebrow: o, chapters: n } = Pe[t], a = (p) => Ea(t, p), [s, r, l] = await Promise.all(
    ["episode.json", "frame-map.json", "memory.json"].map((p) => fetch(a(p)))
  );
  if (!s.ok || !r.ok || !l.ok) throw new Error("Could not load the local replay data.");
  const c = await s.json(), m = await r.json(), i = await l.json(), y = c.runs.map((p) => m[p.mode]), f = y.map(({ fps: p, endFrames: L }) => L[L.length - 1] / p), g = Math.max(...f), u = c.runs.reduce((p, L) => p + L.requests.length, 0), b = c.runs.map((p) => p.requests.filter((L) => L.input !== null).length), E = c.runs.some((p, L) => b[L] < p.requests.length), k = y.some((p) => p.alignment === "estimated");
  e.innerHTML = `
    <div class="replay-panel">
      <header class="experiment-case-heading">
        <h3 id="${t}-title" data-instruction></h3>
        <button type="button" data-information-open aria-haspopup="dialog" aria-controls="${t}-information">Run details</button>
      </header>
      <div class="experiment-media replay-sim-pair">
        ${c.runs.map((p, L) => `
          <figure style="--run-color:${ke[L].color}">
            <figcaption><strong>${ve[L]}</strong><small><span data-step-count>0</span> / ${p.steps} steps</small></figcaption>
            <div class="replay-frame">
              <video muted playsinline preload="metadata" aria-label="${ve[L]} simulation recording" poster="${a(L === 0 ? "cover.webp" : "nc-cover.webp")}" src="${a(p.mode + ".mp4")}"></video>
              <span class="clip-end" hidden>✓<span> Done</span></span>
            </div>
          </figure>`).join("")}
      </div>
      <div class="replay-scrub">
        <button class="button replay-play" id="${t}-stats-play" type="button" aria-label="播放" aria-pressed="false" disabled></button>
        <input id="${t}-time" type="range" min="0" max="${g}" step="0.05" value="0" aria-label="播放进度" disabled>
        <label for="${t}-time"><output id="${t}-clock">0:00.0 / ${me(g)}</output></label>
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
        <p class="replay-note">${k ? "Video alignment is estimated from the logged motion counts and recording length. " : ""}The chart starts at zero. Step 1 includes setup and step 0 requests. The percentage compares cumulative SKIM usage with Full History at the latest step both runs have completed. Episode totals include every step. Request latency is the sum of model request times. The recordings omit model waiting time.</p>
        ${E ? `<p class="replay-note">Token usage reported: ${c.runs.map((p, L) => `${ve[L]} ${b[L]}/${p.requests.length}`).join(" · ")}. Request latency includes all requests.</p>` : ""}
      </div>
      <div>
      <section class="memory-flow replay-memory" aria-labelledby="${t}-memory-title">
        <header class="memory-flow-header"><h3 id="${t}-memory-title">Memory over time</h3><span class="replay-tag">Synced to playback</span></header>
        <p class="replay-note">Up to 12 sampled image groups per run, labeled by the step where they first appear in the request log. A card stays visible when the current request includes an image from that group. Omitted cards dissolve, and the final request’s retained groups form a stack. Thumbnails use corresponding video stills.</p>
        <ul class="replay-memory-key"><li>◇ Not yet observed</li><li>▣ Included</li><li>▧ Not included</li></ul>
        <div class="memory-flow-methods">${c.runs.map((p, L) => ba(i[p.mode], ve[L], `${t}-${L}`, (G) => a(`${p.mode}-obs-${G}.jpg`))).join("")}</div>
        <p class="replay-note">The token badge shows the current request. The main chart shows cumulative usage.</p>
      </section>
      <div class="replay-head replay-history"><div><p class="eyebrow">Task History</p><h3>Jump to a recorded moment</h3></div><span class="replay-tag">Full History thumbnails · shared video clock</span></div>
      <div class="replay-frames">${n.map((p, L) => `<button type="button" data-chapter="${p}" aria-pressed="${L === 0}" disabled><img width="256" height="256" src="${a("frame-" + p + ".jpg")}" alt="" loading="lazy"><span>${p === 0 ? "Initial scene" : L === n.length - 1 ? "Final scene" : `Checkpoint ${String(L).padStart(2, "0")}`} <b>${Ue(p)}</b></span></button>`).join("")}</div>
      </div>
      <section aria-labelledby="${t}-request-log"><h3 id="${t}-request-log">Request data (${u} rows)</h3><div class="cost-scroll" role="region" aria-label="Request data" tabindex="0">
      <table class="cost-table"><thead><tr>${["Run", "Request", "Latest step", k ? "Estimated video time" : "Video time", "Input tokens", "Cached input", "Output tokens", Ke.latency].map((p) => `<th scope="col">${p}</th>`).join("")}</tr></thead><tbody>${c.runs.map((p, L) => p.requests.map((G, Q) => `<tr><th scope="row">${ve[L]}</th><td>${Q + 1}</td><td>${G.step ?? "—"}</td><td>${G.step === null ? "Setup" : `${(y[L].endFrames[G.step] / y[L].fps).toFixed(2)} s`}</td><td>${Oe(G.input)}</td><td>${Oe(G.cached)}</td><td>${Oe(G.output)}</td><td>${lt(G.latency)}</td></tr>`).join("")).join("")}</tbody></table></div></section>
      <section aria-labelledby="${t}-totals-title"><h3 id="${t}-totals-title">Episode totals</h3>
      <div class="cost-scroll" role="region" aria-label="Episode totals" tabindex="0"><table class="cost-table"><thead><tr><th scope="col">Metric</th>${ve.map((p) => `<th scope="col">${p}</th>`).join("")}</tr></thead><tbody>${[
    ["Task outcome", ...c.runs.map((p) => p.success ? "Success" : "Failure")],
    ["Steps completed", ...c.runs.map((p) => p.steps)],
    ["Model requests", ...c.runs.map((p) => p.requests.length)],
    ["Total input tokens (incl. cached)", ...c.runs.map((p) => Ye.format(Fe(p, "input")))],
    ["Total cached input tokens", ...c.runs.map((p) => Ye.format(Fe(p, "cached")))],
    ["Summed model request latency", ...c.runs.map((p) => lt(Fe(p, "latency")))],
    ...c.runs.every((p) => p.elapsed !== void 0) ? [["Total run elapsed", ...c.runs.map((p) => `${p.elapsed.toFixed(1)} s`)]] : [],
    ["Task wall-clock duration", ...c.runs.map((p) => `${p.duration.toFixed(2)} s`)]
  ].map(([p, L, G]) => `<tr><th scope="row">${p}</th><td>${L}</td><td>${G}</td></tr>`).join("")}</tbody></table></div>
      <p class="replay-note">Both runs start with the same task and seed. Totals reflect each run’s request count and usage per request.</p>
      </section>
      </div>
      </dialog>
    </div>`, e.querySelector("[data-instruction]").textContent = c.task.endsWith(".") ? c.task : c.task + ".";
  const M = [...e.querySelectorAll("video")], x = M[f.indexOf(g)], R = [...e.querySelectorAll("[data-chapter]")], v = e.querySelector(`#${t}-time`), I = e.querySelector(`#${t}-clock`), H = e.querySelector(`#${t}-stats-play`), F = e.querySelector(".replay-information-dialog"), A = e.querySelector("[data-information-open]"), O = e.querySelector("[data-sync-error]"), j = [...e.querySelectorAll(".replay-memory .memory-flow-method")].map((p, L) => ya(p, i[c.runs[L].mode])), P = y.map((p) => p.endFrames.map((L) => L / p.fps)), S = c.runs.map((p, L) => p.requests.map((G) => G.step === null ? 0 : P[L][G.step])), B = [...e.querySelectorAll("[data-step-count]")], d = [...e.querySelectorAll(".clip-end")], w = Rt(e.querySelector(".robot-log"), c.runs.map((p, L) => ({
    color: ke[L].color,
    cuts: P[L].slice(1),
    points: va(p.requests, S[L])
  })), "Steps", "simulation");
  let $ = 0, q = !1, h = 0;
  function T(p = !1, L = !1) {
    v.value = String($), I.value = `${me($)} / ${me(g)}`, H.setAttribute("aria-pressed", String(q)), H.setAttribute("aria-label", q ? "暂停" : $ >= g ? "重新播放" : "播放");
    const G = n.filter((ae) => ae <= $ + 1e-3).length - 1;
    R.forEach((ae, te) => ae.setAttribute("aria-pressed", String(te === G)));
    const Q = P.map((ae) => ae.filter((te) => te <= $ + 1e-3).length - 1);
    w(Q), c.runs.forEach((ae, te) => {
      const de = S[te].filter((Le) => Le <= $ + 1e-3).length, pe = $ >= f[te];
      B[te].textContent = String(Q[te]), d[te].hidden = !pe || !ae.success;
      const he = ae.requests[de - 1];
      j[te](de, (he == null ? void 0 : he.step) ?? null, (he == null ? void 0 : he.input) ?? void 0, pe, p && !ue.matches, L || !p);
    });
  }
  function N() {
    h++, q = !1, M.forEach((p) => p.pause());
  }
  function z(p) {
    N(), $ = Math.max(0, Math.min(p, g)), M.forEach((L, G) => {
      L.currentTime = Math.min($, f[G]);
    }), T(!1, !0);
  }
  function K(p) {
    O.hidden = !1, O.textContent = p;
  }
  function W(p) {
    H.disabled = v.disabled = !p, R.forEach((L) => {
      L.disabled = !p;
    });
  }
  async function U() {
    if (q) {
      $ = x.currentTime, z($);
      return;
    }
    $ >= g ? z(0) : z($), O.hidden = !0;
    const p = h;
    q = !0, T();
    try {
      await Promise.all(M.map((L, G) => $ < f[G] ? L.play() : Promise.resolve()));
    } catch {
      p === h && (N(), T(), K("Playback could not start. Try playing again."));
    }
  }
  H.addEventListener("click", () => {
    U();
  }), x.addEventListener("timeupdate", () => {
    q && ($ = x.currentTime, M.forEach((p, L) => {
      p !== x && ($ >= f[L] ? (p.paused || p.pause(), p.currentTime !== f[L] && (p.currentTime = f[L])) : !p.seeking && Math.abs(p.currentTime - $) > 0.15 && (p.currentTime = $));
    }), T(!0));
  }), x.addEventListener("ended", () => {
    q && (N(), $ = g, T(!0, !0));
  });
  function Y() {
    if (!M.some((p) => p.readyState < 1)) {
      if (M.some((p, L) => Math.abs(p.duration - f[L]) >= 0.05)) {
        K("The recording lengths do not match the local step timings.");
        return;
      }
      O.hidden = !0, W(!0), $ > 0 && z($);
    }
  }
  return M.forEach((p) => p.addEventListener("loadedmetadata", Y)), Et(e, M, () => {
    N(), W(!1), O.hidden = !0, T();
  }), v.addEventListener("input", () => z(v.valueAsNumber)), R.forEach((p) => p.addEventListener("click", () => z(Number(p.dataset.chapter)))), A.addEventListener("click", () => {
    F.open || (F.showModal(), T(!1, !0));
  }), F.querySelector("[data-information-close]").addEventListener("click", () => F.close()), F.addEventListener("click", (p) => {
    if (p.target !== F) return;
    const L = F.getBoundingClientRect();
    (p.clientX < L.left || p.clientX > L.right || p.clientY < L.top || p.clientY > L.bottom) && F.close();
  }), ue.addEventListener("change", () => {
    ue.matches && q ? z(x.currentTime) : T();
  }), document.addEventListener("visibilitychange", () => {
    document.hidden && q && z(x.currentTime);
  }), T(), Y(), Mt(e, M, H, U), {
    stop: () => {
      q && z(x.currentTime), F.close();
    }
  };
}
const $e = 25;
function qa(e, t, o) {
  const n = e.querySelector(".experiment-media"), a = [...n.querySelectorAll("video")], s = e.querySelector(".replay-play"), r = e.querySelector(".replay-scrub input"), l = e.querySelector(".replay-scrub output"), c = e.querySelector("[data-playback-error]"), m = a.map((P) => P.parentElement.querySelector(".clip-end")), i = a.map((P) => P.parentElement.querySelector(".recording-speed"));
  let y = a.map(() => 0), f = 1, g = 0, u = !1, b = !1, E = !0, k = !1, M = 0;
  function x(P) {
    return y[P] > 0 && a[P].currentTime >= y[P] - 1e-3;
  }
  function R() {
    const P = y[g], S = Math.min(P, a[g].currentTime), B = y.map((w) => Math.min(w, S));
    r.value = String(S / f), l.value = `${me(S / f)} / ${me($e)}`, r.setAttribute("aria-valuetext", l.value);
    const d = x(g);
    s.setAttribute("aria-pressed", String(u)), s.setAttribute("aria-label", u ? "暂停" : d ? "重新播放" : "播放"), m.forEach((w, $) => {
      w.hidden = !x($), i[$].hidden = !w.hidden;
    }), t(B);
  }
  function v(P = !1) {
    E = P, M++, u = b = !1, a.forEach((S) => S.pause()), R();
  }
  function I(P) {
    a.forEach((S, B) => {
      S.currentTime = Math.min(P, y[B]);
    }), R();
  }
  async function H() {
    if (s.disabled || u || e.hidden) return;
    E = !0, x(g) && I(0), c.hidden = !0;
    const P = ++M;
    u = !0, R();
    try {
      await Promise.all(a.map((S, B) => x(B) ? void 0 : S.play()));
    } catch {
      if (M !== P) return;
      v(), c.textContent = "Playback could not start. Try playing again.", c.hidden = !1;
    }
  }
  function F(P) {
    s.disabled = r.disabled = !P;
  }
  function A() {
    if (!a.some((P) => P.readyState < 1 || P.error)) {
      if (y = a.map((P) => P.duration), o.some((P, S) => Math.abs(P - y[S]) >= 0.05)) {
        c.textContent = "The recording lengths do not match the timing data.", c.hidden = !1;
        return;
      }
      g = y.indexOf(Math.max(...y)), f = y[g] / $e, a.forEach((P) => {
        P.defaultPlaybackRate = P.playbackRate = f;
      }), r.max = String($e), F(!0), R(), j();
    }
  }
  a.forEach((P, S) => {
    P.addEventListener("loadedmetadata", A), P.addEventListener("timeupdate", () => {
      !u || S !== g || P.seeking || (a.forEach((B, d) => {
        if (S === d || B.seeking) return;
        const w = Math.min(y[d], P.currentTime);
        w >= y[d] && !B.paused && B.pause(), (Math.abs(B.currentTime - w) > 0.1 * f || w === y[d] && !x(d)) && (B.currentTime = w);
      }), R());
    }), P.addEventListener("ended", () => {
      S === g && P.ended && u ? v() : R();
    });
  });
  function O() {
    const P = n.getBoundingClientRect();
    (P.top < 70 || P.bottom > innerHeight) && n.scrollIntoView({ block: "start", behavior: "instant" }), H();
  }
  s.addEventListener("click", () => u ? v() : O()), r.addEventListener("input", () => {
    const P = r.valueAsNumber;
    u && (v(), b = !0), E = !1, I(P * f);
  }), r.addEventListener("change", () => {
    b && !x(g) && H(), b = !1;
  }), Et(e, a, () => {
    v(), F(!1), c.hidden = !0;
  });
  function j() {
    k && !document.hidden && E && !ue.matches && H();
  }
  return typeof IntersectionObserver < "u" && new IntersectionObserver(() => {
    const S = n.getBoundingClientRect(), B = Math.min(innerHeight, S.bottom) - Math.max(70, S.top);
    k = S.height > 0 && B >= 0.35 * S.height, B < 0.1 * S.height && u ? v(!0) : j();
  }, { threshold: [0, 0.1, 0.35], rootMargin: "-70px 0px 0px" }).observe(n), document.addEventListener("visibilitychange", () => {
    document.hidden && u ? v(!0) : j();
  }), ue.addEventListener("change", () => {
    u && ue.matches ? v(!0) : j();
  }), F(!1), A(), () => {
    (u || b) && v(!0);
  };
}
const Ra = "Clear Workspace", Pa = [993.3, 2986.9], La = 50, He = {
  title: Ra,
  seconds: Pa,
  rate: La
}, Ca = "Arrange Objects", Ta = [1296.066667, 4908.745], Ia = 82, Be = {
  title: Ca,
  seconds: Ta,
  rate: Ia
}, Oa = "Organize Tabletop", Fa = [1292.1, 3009.966], Ha = 51, je = {
  title: Oa,
  seconds: Fa,
  rate: Ha
}, Ba = "Sort Bottles", ja = [593.533333, 800.2], Na = 14, dt = {
  title: Ba,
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
    ...He,
    folder: "handoff",
    robot: "Dual-Franka",
    short: "Clear",
    unit: "Objects",
    cuts: [
      [223.3, 436.933333, 785.9, 870, 906.733333, 930.9, 954.1, 965.7, He.seconds[0]],
      [205, 486, 2009, 2099, 2139, 2189, 2248, 2887, He.seconds[1]]
    ]
  },
  "robot-packing": {
    ...Be,
    folder: "packing",
    robot: "Dual-Franka",
    short: "Arrange",
    unit: "Placed",
    cuts: [
      [121.8, 197.2, 282.266667, 376.033334, 463.033334, 551.966667, 648.633334, 773.333334, 899, 1018.866667, 1133.900001, Be.seconds[0]],
      [170.871667, 463.126667, 866.495, 1620.008333, 1962.685, 2265.21, 2740.475, 3482.785, 3877.75, 4308.195, 4564.035, Be.seconds[1]]
    ]
  }
}, za = [
  { ...ke[0], file: "full", index: 1 },
  { ...ke[1], file: "skim", index: 0 }
];
function Wa(e, t) {
  const { folder: o, title: n, robot: a, seconds: s, rate: r, cuts: l, unit: c } = xe[t], m = `./assets/replays/complete/${o}/`, i = za.map((M) => ({ ...M, duration: s[M.index], cuts: l[M.index] })), y = Math.round(Math.max(...s) / $e), f = l[0].length;
  e.innerHTML = `
    <h3 class="robot-title" id="${t}-title"><span>${a}</span> ${n}${o === "handoff" || o === "packing" ? " (Hard)" : ""}</h3>
    <div class="real-replay-videos experiment-media" data-robot="${a}">
      ${i.map(({ name: M, file: x, color: R, duration: v }) => `
        <figure class="replay-frame" style="--run-color:${R}" ${x === "full" ? `id="${t}-full"` : ""}>
          <div class="robot-flags">
            <strong>${M}</strong>
            <span class="recording-speed">${y}×</span>
            <span class="clip-end" hidden>✓ Done</span>
          </div>
          <video muted playsinline preload="metadata" poster="${m}${x === "full" ? "full-" : ""}cover.webp"
            aria-label="${M} · ${n} · ${y}×" src="${m}${x}.mp4?v=${r}x"></video>
          <figcaption>
            <small>${c}</small><b data-progress>0 / ${f}</b>
            <span class="robot-progress" aria-hidden="true">${"<i></i>".repeat(f)}</span>
            <small>Time</small><output aria-live="off" data-original-time aria-label="Camera time of ${Ue(v)}">0:00</output>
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
  const g = [...e.querySelectorAll("figure")].map((M) => ({
    video: M.querySelector("video"),
    time: M.querySelector("[data-original-time]"),
    progress: M.querySelector("[data-progress]"),
    bars: [...M.querySelectorAll(".robot-progress i")]
  }));
  let u, b = [0, 0];
  const E = qa(e, (M) => {
    b = i.map(({ duration: x, cuts: R }, v) => {
      const I = g[v], H = M[v] >= I.video.duration - 1e-3 ? x : Math.min(x, M[v] * r);
      I.time.value = Ue(H);
      const F = R.filter((A) => A <= H).length;
      return I.progress.textContent = `${F} / ${f}`, I.bars.forEach((A, O) => A.classList.toggle("filled", O < F)), F;
    }), u == null || u(b);
  }, i.map((M) => M.duration / r)), k = e.querySelector(".robot-log");
  return fetch(m + "request-log.json").then(async (M) => {
    if (!M.ok) throw new Error("Request log unavailable");
    const x = await M.json();
    u = Rt(k, i.map((R) => ({ ...R, points: x[R.index].points })), c), u(b);
  }).catch(() => {
    k.innerHTML = '<p role="status">The request log could not load. Refresh the page to retry.</p>';
  }), E;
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
      <p class="replay-note realtime-note">Same task and seed; both runs succeed. Both recordings follow one shared clock, slowed while a robot moves and fast-forwarded while both runs only think (the ▸▸ pill shows the current speed), so the two clocks always match. Each bar grows with playback; its full width is the Full History total. The tag beside each value names the model request it has reached: tokens are counted once a request returns, and time belongs to the request in progress.</p>
    </div>`;
function Ua(e) {
  const t = [...e.querySelectorAll(".realtime-pair video")], o = [...e.querySelectorAll(".realtime-pair figure")], n = e.querySelector(".replay-play"), a = e.querySelector(".replay-scrub input"), s = e.querySelector("[data-progress]"), r = e.querySelector("[data-instruction]"), l = [...e.querySelectorAll("[data-speed]")], c = e.querySelector("[data-benchmark]"), m = e.querySelector("[data-task]"), i = Ae.map((A) => e.querySelector(`[data-meter="${A.key}"]`)), y = /* @__PURE__ */ new Map();
  let f, g, u = 0, b = !1, E = 0, k = 0;
  const M = (A) => (y.has(A) || y.set(A, fetch(Ne(A, "timeline.json")).then((O) => {
    if (!O.ok) throw new Error("Could not load the episode timing.");
    return O.json();
  })), y.get(A));
  function x() {
    if (a.value = String(u), s.value = `${me(u)} / ${me((g == null ? void 0 : g.duration) ?? 0)}`, n.setAttribute("aria-pressed", String(b)), n.setAttribute("aria-label", b ? "暂停" : g && u >= g.duration - 0.05 ? "重新播放" : "播放"), !g) return;
    const A = g.clock;
    let O = 1;
    for (; O < A.length - 1 && A[O][0] < u; ) O++;
    const [j, P] = A[O - 1], [S, B] = A[O], d = (u >= S ? B : P + (B - P) * (S > j ? (u - j) / (S - j) : 1)) + 1e-3, w = we.map((q) => g[q.key]), $ = w.map((q) => {
      if (d >= q.time) return { tokens: q.tokens, time: q.time, requests: q.requests };
      const h = q.reqs.filter((T) => T[0] <= d);
      return { tokens: h.reduce((T, N) => T + N[1], 0), time: d, requests: h.length };
    });
    w.forEach((q, h) => {
      const T = d >= q.time, N = q.acts.some(([W, U]) => d >= W && d <= U);
      l[h].textContent = `${N ? g.motion : g.thinking}×`, l[h].hidden = T, o[h].querySelector(".clip-end").hidden = !T, o[h].querySelector("[data-clock]").textContent = pt($[h].time);
      const z = T ? q.requests : Math.min(q.requests, $[h].requests + 1);
      o[h].querySelector("[data-request-now]").textContent = `${z} / ${q.requests}`;
      const K = o[h].querySelectorAll("[data-progress-bar] i");
      K.forEach((W, U) => W.classList.toggle("filled", (U + 1) / K.length <= $[h].requests / q.requests + 1e-9)), o[h].classList.toggle("is-done", T);
    }), Ae.forEach((q, h) => {
      const T = w[0][q.key], N = i[h].querySelectorAll("[data-bar]"), z = i[h].querySelectorAll("[data-value]"), K = i[h].querySelectorAll("[data-request]");
      $.forEach((W, U) => {
        N[U].style.width = `${Math.min(100, W[q.key] / T * 100)}%`, z[U].value = q.key === "tokens" ? Ga(W.tokens) : pt(W.time);
        const Y = q.key === "tokens" || W.requests === w[U].requests ? W.requests : W.requests + 1;
        K[U].innerHTML = Y ? `<span>Request </span>${Y}/${w[U].requests}` : "", N[U].closest(".realtime-bar").classList.toggle("is-done", d >= w[U].time);
      });
    });
  }
  function R() {
    if (!b) return;
    u = t[0].currentTime;
    const A = t[1], O = u - A.currentTime;
    Math.abs(O) > 0.5 ? A.seeking || (A.currentTime = u) : A.playbackRate = Math.max(0.9, Math.min(1.1, 1 + O * 2)), x(), E = requestAnimationFrame(R);
  }
  function v() {
    k++, b = !1, cancelAnimationFrame(E), t.forEach((A) => {
      A.pause(), A.playbackRate = 1;
    });
  }
  function I(A) {
    v(), u = Math.max(0, Math.min(A, (g == null ? void 0 : g.duration) ?? 0)), t.forEach((O) => {
      O.readyState && (O.currentTime = u);
    }), x();
  }
  async function H() {
    if (b) {
      I(t[0].currentTime);
      return;
    }
    if (!g) return;
    I(u >= g.duration - 0.05 ? 0 : u);
    const A = k;
    b = !0, x();
    try {
      await Promise.all(t.map((O) => O.play())), A === k && (E = requestAnimationFrame(R));
    } catch {
      A === k && (v(), x());
    }
  }
  async function F(A, O) {
    v(), f = A, r.textContent = `“${A.instruction.replace(/\.$/, "")}”`, c.textContent = A.benchmark, m.textContent = A.label, Ae.forEach((P, S) => {
      i[S].querySelector("[data-cut]").textContent = _e(Ze(P.total(A)));
    }), n.disabled = a.disabled = !0, g = void 0, u = 0, x(), t.forEach((P, S) => {
      P.poster = Ne(A.id, S ? "nc-cover.webp" : "cover.webp"), P.src = Ne(A.id, we[S].key + ".mp4");
    });
    const j = await M(A.id);
    f === A && (g = j, a.max = String(j.duration), we.forEach((P, S) => {
      const B = Math.min(j[P.key].requests, 40);
      o[S].querySelector("[data-progress-bar]").innerHTML = "<i></i>".repeat(B);
    }), x(), await Promise.all(t.map((P) => P.readyState ? null : new Promise((S) => P.addEventListener("loadedmetadata", S, { once: !0 })))), f === A && (n.disabled = a.disabled = !1, x(), O && !ue.matches && H()));
  }
  return n.addEventListener("click", () => {
    H();
  }), a.addEventListener("input", () => I(a.valueAsNumber)), t[0].addEventListener("ended", () => {
    b && (v(), u = (g == null ? void 0 : g.duration) ?? u, x());
  }), document.addEventListener("visibilitychange", () => {
    document.hidden && b && I(t[0].currentTime);
  }), Mt(e, t, n, H), {
    select: (A, O) => {
      A !== f && F(A, O);
    },
    stop: () => {
      b && I(t[0].currentTime);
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
function Ee(e, t) {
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
    const y = t[i], f = a[i];
    if (y.kind === "Real robot") {
      s[i] = Wa(f, y.id);
      return;
    }
    const g = Ee(t, location.hash.slice(1)) === i;
    Pt(f, y.id).then(({ stop: u }) => {
      s[i] = u, l !== i && u(), g && Ee(t, location.hash.slice(1)) === i && o();
    }).catch(() => {
      r[i] = !1, f.innerHTML = `<p role="status">The ${y.label} recording could not load.</p><button class="button" type="button">Retry loading</button>`, f.querySelector("button").addEventListener("click", () => c(i));
    });
  }
  const m = Tt(n, a, (i) => {
    var y;
    i !== l && ((y = s[l]) == null || y.call(s)), l = i, c(i);
  });
  return (i, y = !1) => {
    const f = Ee(t, i);
    f >= 0 ? m(f) : y && m(0);
  };
}
function Xa(e, t) {
  const [o, n, a] = ["benchmark", "paradigm", "task"].map((b) => e.querySelector(`[data-simulation="${b}"]`)), s = ie.map(({ id: b }) => e.querySelector(`#${b}`)), r = e.querySelector("#simulation-realtime"), l = Ua(r), c = ie.map(() => {
  }), m = ie.map(() => !1);
  let i;
  const y = (b, E, k) => {
    b.innerHTML = E.map((M) => `<option value="${M.value}">${M.label}</option>`).join(""), b.value = k;
  };
  function f(b) {
    if (m[b]) return;
    m[b] = !0;
    const { id: E, label: k } = ie[b], M = s[b], x = location.hash.slice(1).startsWith(E);
    Pt(M, E).then(({ stop: R }) => {
      c[b] = R, (i == null ? void 0 : i.id) !== E && R(), x && t();
    }).catch(() => {
      m[b] = !1, M.innerHTML = `<p role="status">The ${k} recording could not load.</p><button class="button" type="button">Retry loading</button>`, M.querySelector("button").addEventListener("click", () => f(b));
    });
  }
  function g(b, E) {
    var x;
    const k = ge.find((R) => R.id === b);
    if (y(o, Ya.map((R) => ({ value: R, label: R })), k.benchmark), y(n, Ct.filter((R) => ge.some((v) => v.benchmark === k.benchmark && v.paradigm === R)).map((R) => ({ value: R, label: R })), k.paradigm), y(a, ge.filter((R) => R.benchmark === k.benchmark && R.paradigm === k.paradigm).map((R) => ({ value: R.id, label: R.label })), k.id), (i == null ? void 0 : i.id) === b) return;
    if (i) {
      const R = ie.findIndex((v) => v.id === i.id);
      R >= 0 ? (x = c[R]) == null || x.call(c) : l.stop();
    }
    i = k;
    const M = ie.findIndex((R) => R.id === b);
    s.forEach((R, v) => {
      R.hidden = v !== M;
    }), r.hidden = M >= 0, M >= 0 ? f(M) : l.select(Lt.find((R) => R.id === b), E);
  }
  const u = (b, E) => (ge.find((k) => k.benchmark === b && k.paradigm === E) ?? ge.find((k) => k.benchmark === b)).id;
  return o.addEventListener("change", () => g(u(o.value, n.value), !0)), n.addEventListener("change", () => g(u(o.value, n.value), !0)), a.addEventListener("change", () => g(a.value, !0)), (b, E = !1) => {
    const k = Ee(ie, b);
    k >= 0 ? g(ie[k].id, !1) : E && g(ge[0].id, !1);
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
      const m = c === "Home" ? 0 : c === "End" ? e.length - 1 : (s + (c === "ArrowRight" ? 1 : -1) + e.length) % e.length;
      r(m), e[m].focus({ preventScroll: !0 });
    });
  }), n;
}
function Qa(e, t) {
  const o = _a(e, Xe, t), n = Xa(e, t);
  function a(s, r = !1) {
    const l = Object.keys(ht).find((m) => s === m || s.startsWith(m + "-")), c = Object.keys(Pe).find((m) => !ie.some((i) => i.id === m) && (s === m || m !== "libero" && s.startsWith(m + "-")));
    if (l || c) {
      s = l ? ht[l] : c != null && c.startsWith("libero") ? "libero-mug" : "robocasa-fridge", history.replaceState(null, "", "#" + s);
      const m = document.getElementById(s);
      requestAnimationFrame(() => m == null ? void 0 : m.scrollIntoView({ behavior: "instant" }));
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
  const a = n === 0, s = o ?? (a ? t - e : (t - e) / e * 100), r = a ? s : -s, l = s < 0 ? "−" : "+", c = s === 0 ? "" : `${l}${Math.abs(s).toFixed(2)}${a ? " pp" : "%"}`, m = (i, y) => y ? `<strong>${i.toFixed(2)}</strong>` : i.toFixed(2);
  return [
    `<td>${m(e, r <= 0)}</td>`,
    `<td class="result-skim">${m(t, r >= 0)}<span class="result-change${r < 0 ? " is-worse" : ""}">${c}</span></td>`
  ];
}
function ft({ id: e, group: t, label: o, unit: n, groups: a }, s) {
  const r = ["Success rate (%) ↑", `Input tokens (${n}) ↓`, "Latency (s) ↓"], l = s ? `
    <tr><th scope="col">${o}</th><th scope="col">Method</th>
      <th scope="col">Success<br>(%) ↑</th><th scope="col">Tokens<br>(${n}) ↓</th><th scope="col">Latency<br>(s) ↓</th></tr>` : `
    <tr><th scope="col" rowspan="2">${t}</th><th scope="col" rowspan="2">${o}</th>
      ${r.map((m) => `<th scope="colgroup" colspan="2">${m}</th>`).join("")}</tr>
    <tr>${r.map(() => '<th scope="col">Full History</th><th scope="col" class="result-skim">SKIM-Zero</th>').join("")}</tr>`, c = a.map(({ name: m, benchmark: i, results: y }, f) => {
    var b;
    const g = s ? [i, m].filter(Boolean).join(" · ") : i !== ((b = a[f - 1]) == null ? void 0 : b.benchmark) ? i : "", u = y.map(([E, ...k], M) => {
      const x = k.map(to);
      return s ? `<tr${M ? ' class="result-break"' : ""}>
          <th scope="rowgroup" rowspan="2">${E}</th><th scope="row">Full History</th>
          ${x.map((R) => R[0]).join("")}</tr>
          <tr><th scope="row" class="result-skim">SKIM-Zero</th>${x.map((R) => R[1]).join("")}</tr>` : `<tr${f && !M && !g ? ' class="result-break"' : ""}>
        ${M ? "" : `<th scope="rowgroup" rowspan="${y.length}">${m}</th>`}
        <th scope="row">${E}</th>${x.flat().join("")}</tr>`;
    }).join("");
    return `<tbody>${g ? `<tr class="result-band"><th scope="rowgroup" colspan="${s ? 5 : 8}">${g}</th></tr>` : ""}${u}</tbody>`;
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
  var y;
  const t = matchMedia("(prefers-reduced-motion: reduce)"), o = /* @__PURE__ */ new Map();
  let n = 0, a = 0, s = 0;
  function r(f) {
    n = 0;
    const g = a ? Math.min(0.08, (f - a) / 1e3) : 0;
    if (a && f - a < 32 && !l()) {
      n = requestAnimationFrame(r);
      return;
    }
    a = f, l() || (s += g), o.forEach((u) => {
      u.visible && u.draw(s, l() ? 0 : g);
    }), !l() && [...o.values()].some((u) => u.visible) && (n = requestAnimationFrame(r));
  }
  function l() {
    return t.matches || document.hidden || !i;
  }
  function c() {
    n || (a = 0, n = requestAnimationFrame(r));
  }
  function m() {
    e.dataset.motion = l() ? "paused" : "running", c();
  }
  const i = typeof IntersectionObserver > "u" ? null : new IntersectionObserver((f) => {
    f.forEach((g) => {
      const u = o.get(g.target);
      u && (u.visible = g.isIntersecting);
    }), c();
  }, { rootMargin: "60px 0px" });
  return (y = t.addEventListener) == null || y.call(t, "change", m), document.addEventListener("visibilitychange", m), m(), {
    get reduced() {
      return t.matches || !i;
    },
    get paused() {
      return l();
    },
    refresh: c,
    watch(f, g) {
      o.set(f, { draw: g, visible: !i }), i == null || i.observe(f), g(s, 0);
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
    l.strokeStyle = "#fff", l.fillStyle = "#fff", l.lineWidth = 2, [10, 23, 36, 49].forEach((g, u) => l.fillRect(g, 32 - (u + 1) * 6, 6, (u + 1) * 6)), l.fillRect(7, 34, 50, 1);
    const c = l.getImageData(0, 0, 60, 40).data, m = [];
    for (let g = 0; g < 40; g++) for (let u = 0; u < 60; u++) {
      if (c[(g * 60 + u) * 4 + 3] < 100) continue;
      const b = g * 60 + u, E = Math.sqrt(-2 * Math.log(Math.max(1e-4, o(b + 1)))) * 90, k = o(b + 2) * Math.PI * 2;
      m.push({ x: u * 6, y: g * 6, x0: 180 + Math.cos(k) * E, y0: 120 + Math.sin(k) * E, delay: o(b + 3) * 0.24 });
    }
    const i = s.getContext("2d"), y = getComputedStyle(a).getPropertyValue("--ink").trim() || "#eef0ff";
    let f = 0;
    t.watch(a, (g, u) => {
      const b = s.getBoundingClientRect().top, E = t.reduced ? 1 : Je((innerHeight * 0.95 - b) / Math.max(1, innerHeight * 0.6));
      f += (E - f) * (u ? 1 - Math.exp(-u / 0.14) : 1), i.clearRect(0, 0, 360, 240), i.fillStyle = y;
      for (let k = 0; k < 180; k++) {
        const M = o(k + Math.floor(g * 2) * 53);
        M < 0.65 || (i.globalAlpha = (0.08 + M * 0.1) * (1 - f * 0.6), i.fillRect(Math.floor(o(k) * 60) * 6, Math.floor(o(k + 9) * 40) * 6, 3, 3));
      }
      m.forEach((k, M) => {
        const x = no((f - k.delay) / (1 - k.delay)), R = k.x0 + (k.x - k.x0) * x, v = k.y0 + (k.y - k.y0) * x;
        i.fillStyle = M % 11 === 0 ? "#0f9d87" : y, i.globalAlpha = 0.35 + x * 0.6, i.fillRect(R, v, 1.5 + x * 2, 1.5 + x * 2), x > 0 && x < 0.95 && (i.strokeStyle = "#0f9d87", i.globalAlpha = 0.1 * Math.sin(x * Math.PI), i.beginPath(), i.moveTo(k.x0, k.y0), i.lineTo(R, v), i.stroke());
      }), i.globalAlpha = 1, s.dataset.progress = f.toFixed(2);
    });
  });
}
function io(e, t) {
  if (typeof IntersectionObserver > "u") return;
  const o = new IntersectionObserver((n) => n.forEach((a) => {
    a.isIntersecting && (a.target.classList.add("is-revealed"), o.unobserve(a.target), a.target.matches(".results") && a.target.querySelectorAll("dd").forEach((s) => {
      const r = s.textContent, l = r.match(/^([−+]?)(\d+(?:\.\d+)?)(.*)$/);
      if (!l || r.includes("→") || t.reduced || t.paused) return;
      const c = performance.now(), m = l[2].includes(".") ? 1 : 0;
      function i(y) {
        const f = t.paused ? 1 : Je((y - c) / 1100);
        s.textContent = l[1] + (Number(l[2]) * (1 - Math.pow(1 - f, 3))).toFixed(m) + l[3], f < 1 ? requestAnimationFrame(i) : s.textContent = r;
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
