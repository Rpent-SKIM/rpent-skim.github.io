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
      ${ze.map(({ at: e, label: t }, n) => `<button type="button" data-film-chapter="${n}" title="${t} · ${jt(Ve(e) / 60)}"><span>0${n + 1}</span>${t}</button>`).join("")}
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
  const t = e.querySelector("[data-method-film]"), n = (v) => t.querySelector(v), o = n(".mf-window"), a = n("video"), s = [...t.querySelectorAll("[data-film-chapter]")], r = matchMedia("(prefers-reduced-motion: reduce)"), l = (A = navigator.connection) == null ? void 0 : A.saveData;
  let c = -1, h = 0, i = null, m = !1, u = !r.matches && !l;
  const y = (v, F, w) => Math.max(F, Math.min(v, w)), f = () => i ?? y(Math.floor(a.currentTime * 60 + 1e-3), 0, 4135);
  function b() {
    const v = f(), F = ze.reduce((w, R, B) => v >= Ve(R.at) ? B : w, 0);
    c !== F && (c = F, s.forEach((w, R) => R === c ? w.setAttribute("aria-current", "step") : w.removeAttribute("aria-current")));
  }
  function q() {
    cancelAnimationFrame(h);
    const v = () => {
      b(), a.paused || (h = requestAnimationFrame(v));
    };
    v();
  }
  function k(v) {
    i = y(Math.round(v), 0, 4135), a.readyState >= 1 ? (a.currentTime = i / 60, i = null) : a.preload === "none" && (a.preload = "auto", a.load()), b();
  }
  async function x() {
    a.ended && k(0), u = !1;
    try {
      await a.play();
    } catch {
      q();
    }
  }
  a.addEventListener("loadedmetadata", () => {
    i !== null && k(i), n(".mf-error").hidden = !0;
  }), a.addEventListener("error", () => {
    n(".mf-error").hidden = !1;
  });
  for (const v of ["play", "pause", "ended"]) a.addEventListener(v, q);
  a.addEventListener("seeked", b), s.forEach((v, F) => v.onclick = () => {
    k(Ve(ze[F].at)), x();
  });
  function M() {
    document.hidden || !m ? a.paused || (u = !0, a.pause()) : u && x();
  }
  "IntersectionObserver" in window && (new IntersectionObserver(([v]) => {
    m = v.intersectionRatio >= 0.5 || v.intersectionRect.height >= innerHeight * 0.65, M();
  }, { threshold: [0, 0.25, 0.5, 0.75, 1] }).observe(o), document.addEventListener("visibilitychange", M)), q();
}
const bt = "./assets/method-source/", C = {
  presentation: "http://schemas.openxmlformats.org/presentationml/2006/main",
  drawing: "http://schemas.openxmlformats.org/drawingml/2006/main",
  relationships: "http://schemas.openxmlformats.org/officeDocument/2006/relationships",
  packageRelationships: "http://schemas.openxmlformats.org/package/2006/relationships",
  chart: "http://schemas.openxmlformats.org/drawingml/2006/chart"
}, Z = (e) => e / 12700, zt = "http://www.w3.org/2000/svg", fe = {};
function K(e, t = {}) {
  const n = document.createElementNS(zt, e);
  for (const [o, a] of Object.entries(t)) n.setAttribute(o, String(a));
  return n;
}
function N(e, t, n) {
  if (!e) return null;
  for (const o of Array.from(e.children))
    if (o.namespaceURI === t && o.localName === n) return o;
  return null;
}
function X(e, t, n) {
  return (e == null ? void 0 : e.getElementsByTagNameNS(t, n).item(0)) ?? null;
}
function W(e, t, n = 0) {
  const o = e == null ? void 0 : e.getAttribute(t);
  if (o == null || o === "") return n;
  const a = Number(o);
  return Number.isFinite(a) ? a : n;
}
function Wt(e) {
  return Array.from(e.children).filter((t) => t.namespaceURI === C.presentation);
}
function Dt(e, t) {
  let n = null;
  if (t === "group") n = N(e, C.presentation, "grpSpPr");
  else {
    if (t === "frame") return N(e, C.presentation, "xfrm");
    n = N(e, C.presentation, "spPr");
  }
  return N(n, C.drawing, "xfrm");
}
function Gt(e) {
  const t = N(e, C.drawing, "off") ?? N(e, C.presentation, "off"), n = N(e, C.drawing, "ext") ?? N(e, C.presentation, "ext");
  return {
    x: Z(W(t, "x")),
    y: Z(W(t, "y")),
    width: Z(W(n, "cx")),
    height: Z(W(n, "cy"))
  };
}
function Kt(e) {
  const t = N(e, C.presentation, {
    sp: "nvSpPr",
    pic: "nvPicPr",
    cxnSp: "nvCxnSpPr",
    grpSp: "nvGrpSpPr",
    graphicFrame: "nvGraphicFramePr"
  }[e.localName] ?? "nvSpPr");
  return N(t, C.presentation, "cNvPr");
}
function Ut(e) {
  const t = X(e, C.drawing, "clrScheme");
  for (const n of Array.from((t == null ? void 0 : t.children) ?? [])) {
    const o = n.firstElementChild;
    fe[n.localName] = (o == null ? void 0 : o.getAttribute("lastClr")) || (o == null ? void 0 : o.getAttribute("val")) || "000000";
  }
  Object.assign(fe, { tx1: fe.dk1, tx2: fe.dk2, bg1: fe.lt1, bg2: fe.lt2 });
}
function We(e) {
  const t = (e == null ? void 0 : e.getAttribute("val")) ?? "", n = ((e == null ? void 0 : e.localName) === "schemeClr" ? fe[t] : t) || "000000", o = [0, 2, 4].map((h) => parseInt(n.slice(h, h + 2), 16) / 255), a = (h, i) => W(N(e, C.drawing, h), "val", i * 1e5) / 1e5, s = (Math.min(...o) + Math.max(...o)) / 2, r = Math.max(0, Math.min(1, s * a("lumMod", 1) + a("lumOff", 0))), l = Math.min(r, 1 - r) / (Math.min(s, 1 - s) || 1);
  return { color: "#" + o.map((h) => {
    const i = Number.isFinite(h) ? r + l * (h - s) : 0;
    return Math.round(255 * Math.max(0, Math.min(1, i))).toString(16).padStart(2, "0");
  }).join(""), opacity: a("alpha", 1) };
}
function ye(e) {
  const t = N(e, C.drawing, "solidFill");
  if (!t) return null;
  const n = Array.from(t.children).find((o) => o.namespaceURI === C.drawing) ?? null;
  return We(n);
}
function Qe(e, t, n) {
  var l;
  const o = { fill: "none", stroke: "none" };
  if (!e) return o;
  const a = ye(e);
  a && (o.fill = a.color, a.opacity < 1 && (o["fill-opacity"] = String(a.opacity)));
  const s = N(e, C.drawing, "gradFill");
  if (s) {
    const c = `ppt-gradient-${n}`, h = N(s, C.drawing, "lin"), i = W(h, "ang") / 6e4 * Math.PI / 180, m = Math.cos(i) * 0.5, u = Math.sin(i) * 0.5, y = K("linearGradient", {
      id: c,
      x1: `${50 - m * 100}%`,
      y1: `${50 - u * 100}%`,
      x2: `${50 + m * 100}%`,
      y2: `${50 + u * 100}%`
    }), f = N(s, C.drawing, "gsLst");
    for (const b of Array.from((f == null ? void 0 : f.children) ?? []).sort((q, k) => W(q, "pos") - W(k, "pos"))) {
      const q = W(b, "pos") / 1e3, k = Array.from(b.children).find((M) => M.namespaceURI === C.drawing) ?? null, x = We(k);
      y.append(K("stop", { offset: `${q}%`, "stop-color": x.color, "stop-opacity": x.opacity }));
    }
    t.append(y), o.fill = `url(#${c})`;
  }
  const r = N(e, C.drawing, "ln");
  if (r) {
    const c = N(r, C.drawing, "noFill"), h = X(e.parentElement, C.drawing, "lnRef"), i = ye(r) ?? (!c && h && We(h.firstElementChild));
    if (i) {
      o.stroke = i.color, o["stroke-width"] = String(Z(W(r, "w", 9525))), o["stroke-linecap"] = r.getAttribute("cap") === "rnd" ? "round" : "butt", o["stroke-linejoin"] = "round", i.opacity < 1 && (o["stroke-opacity"] = String(i.opacity));
      const m = (l = N(r, C.drawing, "prstDash")) == null ? void 0 : l.getAttribute("val");
      if (m && m !== "solid") {
        const u = Number(o["stroke-width"]);
        o["stroke-dasharray"] = m === "sysDash" ? `${3 * u} ${u}` : `${4 * u} ${3 * u}`;
      }
    } else c && (o.stroke = "none");
  }
  return o;
}
function yt(e, t, n, o, a) {
  const s = (F, w, R) => {
    const B = a * F, I = t + a * (w - t);
    return [B, I, 2 * (1 - a) * B + a * a * (e - o), I * (1 - a) + a * (w + a * (R - w))];
  }, [r, l, c, h] = s(0.24 * e, 0.16 * n, n / 2), [i, m, u, y] = s(0.31 * e, 1.14 * n, 1.5 * n), f = Math.atan2((n - t) * (1 - a), 0.275 * e * (1 - a) + (e - o - 0.275 * e) * a), b = Math.cos(f), q = Math.sin(f), k = Math.sqrt(a), x = o * Math.tan(Math.PI / 30), M = (c + u) / 2, A = (h + y) / 2 + x * a, v = (n + x) * k;
  return `M0 ${t} Q${r} ${l} ${c} ${h} L${M + q * v} ${A - b * v} ${M + b * o * k} ${A + q * o * k} ${M - q * v} ${A + b * v} ${u} ${y} Q${i} ${m} 0 ${t}Z`;
}
function Yt(e, t, n) {
  const o = N(N(e, C.presentation, "spPr"), C.drawing, "prstGeom"), a = (o == null ? void 0 : o.getAttribute("prst")) ?? "rect", { width: s, height: r } = t, l = Math.min(s, r), c = (i, m) => {
    var y, f;
    const u = Array.from(((y = N(o, C.drawing, "avLst")) == null ? void 0 : y.children) ?? []).find((b) => b.getAttribute("name") === i);
    return u ? Number((f = u.getAttribute("fmla")) == null ? void 0 : f.split(" ")[1]) / 1e5 : m;
  }, h = (i) => K("path", { d: i, ...n });
  if (a === "line") return K("line", { x1: 0, y1: 0, x2: s, y2: r, ...n });
  if (a === "ellipse") return K("ellipse", { cx: s / 2, cy: r / 2, rx: s / 2, ry: r / 2, ...n });
  if (a === "downArrow") {
    const i = s * (1 - c("adj1", 0.5)) / 2, m = Math.max(0, r - l * c("adj2", 0.5));
    return h(`M${i} 0 H${s - i} V${m} H${s} L${s / 2} ${r} 0 ${m} H${i}Z`);
  }
  if (a === "plus") {
    const i = l * c("adj", 0.25);
    return h(`M${i} 0H${s - i}V${i}H${s}V${r - i}H${s - i}V${r}H${i}V${r - i}H0V${i}H${i}Z`);
  }
  if (a === "swooshArrow") {
    const i = l * c("adj1", 0.25), m = l * c("adj2", 0.25), u = h(yt(s, r, i, m, 1));
    return u.setAttribute("data-swoosh", [s, r, i, m].join(" ")), u;
  }
  if (a === "round2SameRect") {
    const i = l * c("adj1", 0.16667);
    return h(`M0 ${r}V${i}A${i} ${i} 0 0 1 ${i} 0H${s - i}A${i} ${i} 0 0 1 ${s} ${i}V${r}Z`);
  }
  return K("rect", { width: s, height: r, rx: a === "roundRect" ? l * c("adj", 0.16667) : 0, ...n });
}
function Zt(e, t) {
  const n = W(e, "rot") / 6e4, o = (e == null ? void 0 : e.getAttribute("flipH")) === "1" ? -1 : 1, a = (e == null ? void 0 : e.getAttribute("flipV")) === "1" ? -1 : 1, s = t.width / 2, r = t.height / 2;
  return `translate(${t.x} ${t.y}) translate(${s} ${r}) rotate(${n}) scale(${o} ${a}) translate(${-s} ${-r})`;
}
function _t(e, t) {
  const n = N(e, C.drawing, "chOff"), o = N(e, C.drawing, "chExt"), a = o && Z(W(o, "cx")) ? t.width / Z(W(o, "cx")) : 1, s = o && Z(W(o, "cy")) ? t.height / Z(W(o, "cy")) : 1, r = W(e, "rot") / 6e4, l = (e == null ? void 0 : e.getAttribute("flipH")) === "1" ? -1 : 1, c = (e == null ? void 0 : e.getAttribute("flipV")) === "1" ? -1 : 1, h = t.width / 2, i = t.height / 2;
  return `translate(${t.x} ${t.y}) translate(${h} ${i}) rotate(${r}) scale(${l} ${c}) translate(${-h} ${-i}) scale(${a} ${s}) translate(${-Z(W(n, "x"))} ${-Z(W(n, "y"))})`;
}
function Xt({ x: e, y: t, width: n, height: o }, a) {
  const s = e + n / 2, r = t + o / 2;
  return ["572", "546", "749", "570", "4", "3"].includes(a) ? "paper" : s < 390 ? "task" : r > 730 ? s < 1464 ? "request" : "agent" : s > 1464 ? "cost" : s < 761 ? r < 395 ? "early-history" : "early-selection" : r < 395 ? "late-history" : "late-selection";
}
function vt(e, t) {
  const n = N(N(e, C.drawing, "effectLst"), C.drawing, "outerShdw");
  if (!n) return "";
  const o = Z(W(n, "blurRad")) / 2, a = Z(W(n, "dist")), s = W(n, "dir"), r = s / 6e4 * Math.PI / 180, l = W(X(n, C.drawing, "alpha"), "val", 4e4) / 1e5, c = "ppt-shadow-" + [o, a, s, l].join("-").replaceAll(".", "_");
  if (!t.querySelector("#" + c)) {
    const h = K("filter", {
      id: c,
      x: "-36%",
      y: "-65%",
      width: "172%",
      height: "230%",
      "color-interpolation-filters": "sRGB"
    });
    h.append(K("feDropShadow", {
      dx: a * Math.cos(r),
      dy: a * Math.sin(r),
      stdDeviation: o,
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
  return Array.from(t).reduce((n, o) => {
    var a;
    return n + (((a = Qt[o]) == null ? void 0 : a[e.bold ? 1 : 0]) ?? 540);
  }, 0) * e.size / 1e3;
}
function Jt(e, t) {
  const n = [[]];
  let o = 0;
  for (const a of e) {
    const s = Number.isFinite(t) ? a.value.split(new RegExp("(?<=\\s|-)", "u")) : [a.value];
    for (const r of s) {
      o && o + Ee(a, r.trimEnd()) > t + 0.4 && r.trim() && (n.push([]), o = 0);
      const l = n.at(-1), c = l.at(-1);
      c && c.bold === a.bold && c.size === a.size && c.color === a.color && c.shadow === a.shadow ? c.value += r : l.push({ ...a, value: r }), o += Ee(a, r);
    }
  }
  return n.filter((a) => a.length);
}
function ea(e, t, n, o, a, s) {
  var M, A, v, F;
  const r = N(e, C.presentation, "txBody");
  if (!r || !X(r, C.drawing, "t")) return;
  const l = N(r, C.drawing, "bodyPr"), c = N(r, C.drawing, "lstStyle"), h = N(c, C.drawing, "lvl1pPr") ?? N(c, C.drawing, "defPPr"), i = ((M = X(e, C.drawing, "prstGeom")) == null ? void 0 : M.getAttribute("prst")) === "ellipse", m = K("g", { class: "method-source-text", transform: `scale(${1 / a} ${1 / s})` }), u = n.width * a, y = n.height * s, f = Z(W(l, "lIns", 91440)), b = Z(W(l, "rIns", 91440)), q = Z(W(l, "tIns", 45720)), k = (l == null ? void 0 : l.getAttribute("wrap")) === "square" ? u - f - b : 1 / 0;
  let x = q;
  for (const w of Array.from(r.children).filter((R) => R.localName === "p")) {
    const R = N(w, C.drawing, "pPr"), B = N(R, C.drawing, "defRPr") ?? N(h, C.drawing, "defRPr"), I = (R == null ? void 0 : R.getAttribute("algn")) ?? (h == null ? void 0 : h.getAttribute("algn")) ?? "l", O = W(X(N(R, C.drawing, "lnSpc"), C.drawing, "spcPct"), "val", 1e5) / 1e5, P = [[]];
    for (const E of Array.from(w.children)) {
      if (E.localName === "br") {
        P.push([]);
        continue;
      }
      const j = (A = N(E, C.drawing, "t")) == null ? void 0 : A.textContent;
      if (!j) continue;
      const d = N(E, C.drawing, "rPr"), S = {
        value: j,
        size: W(d, "sz", W(B, "sz", 1880)) / 100,
        bold: ((d == null ? void 0 : d.getAttribute("b")) ?? (B == null ? void 0 : B.getAttribute("b"))) === "1",
        color: ((v = ye(d)) == null ? void 0 : v.color) ?? ((F = ye(B)) == null ? void 0 : F.color) ?? (i ? "#fff" : "#000"),
        shadow: vt(d, o)
      }, $ = P.at(-1).at(-1);
      $ && $.size === S.size && $.bold === S.bold && $.color === S.color && $.shadow === S.shadow ? $.value += j : P.at(-1).push(S);
    }
    for (const E of P.flatMap((j) => Jt(j, k))) {
      const j = Math.max(...E.map((g) => g.size)), d = j * 1.2 * O, S = E.reduce((g, H) => g + Ee(H), 0);
      let $ = I === "ctr" ? (u - S) / 2 : I === "r" ? u - b - S : f;
      const T = i ? y / 2 + j * 0.345 : x + j * (0.955 + (O - 1) * 0.72);
      for (const g of E) {
        const H = Ee(g);
        if (g.value.trim()) {
          const V = K("text", {
            x: $,
            y: T,
            "font-family": $t,
            "font-size": g.size,
            "font-weight": g.bold ? "bold" : "normal",
            "xml:space": "preserve",
            fill: g.color,
            textLength: H,
            lengthAdjust: "spacingAndGlyphs"
          });
          g.shadow && V.setAttribute("filter", g.shadow), V.textContent = g.value, m.append(V);
        }
        $ += H;
      }
      x += d;
    }
  }
  t.append(m);
}
function ta(e, t, n, o, a) {
  var A, v, F;
  const s = X(t, C.drawing, "blip"), r = (s == null ? void 0 : s.getAttributeNS(C.relationships, "embed")) ?? ((A = t.getElementsByTagNameNS("*", "svgBlip")[0]) == null ? void 0 : A.getAttributeNS(C.relationships, "embed")), l = (v = e.relationships.get(r ?? "")) == null ? void 0 : v.split("/").at(-1);
  if (!l) throw new Error("Missing slide image " + a);
  const c = N(t, C.presentation, "spPr"), h = (F = X(c, C.drawing, "camera")) == null ? void 0 : F.getAttribute("prst"), i = K("g", { class: "method-photo" }), { width: m, height: u } = o;
  if (h === "isometricRightUp") {
    const w = Math.SQRT1_2, R = Math.sqrt(1 / 6), B = Math.sqrt(2 / 3);
    i.dataset.projection = h, i.setAttribute(
      "transform",
      `matrix(${w} ${-R} 0 ${B} ${m * (1 - w) / 2} ${(u * (1 - B) + m * R) / 2})`
    );
  }
  const y = X(t, C.drawing, "srcRect"), f = (w) => W(y, w) / 1e5, b = m / (1 - f("l") - f("r")), q = u / (1 - f("t") - f("b")), k = W(N(s, C.drawing, "alphaModFix"), "amt", 1e5) / 1e5, x = K("image", {
    href: bt + "media/" + l,
    preserveAspectRatio: "none",
    x: -b * f("l"),
    y: -q * f("t"),
    width: b,
    height: q,
    opacity: k
  });
  if (y) {
    const w = K("clipPath", { id: "ppt-crop-" + a });
    w.append(K("rect", { width: m, height: u })), e.defs.append(w), x.setAttribute("clip-path", "url(#ppt-crop-" + a + ")");
  }
  const M = Qe(c, e.defs, a);
  M.fill !== "none" && i.append(K("rect", { width: m, height: u, fill: M.fill })), i.append(x), M.stroke !== "none" && i.append(K("rect", { width: m, height: u, ...M, fill: "none", class: "method-photo-edge" })), n.append(i), e.pictures.set(a, { ...o, group: n, projection: i, image: x });
}
function aa(e, t, n, o, a) {
  const s = N(e, C.presentation, "spPr"), r = Qe(s, t.defs, a), l = X(s, C.drawing, "tailEnd");
  let c = 0;
  if ((l == null ? void 0 : l.getAttribute("type")) === "triangle") {
    c = 3 * Number(r["stroke-width"]);
    const i = K("marker", {
      id: "ppt-tip-" + a,
      markerWidth: 3,
      markerHeight: 3,
      refX: 0,
      refY: 1.5,
      orient: "auto"
    });
    i.append(K("path", { d: "M0 0L3 1.5L0 3Z", fill: r.stroke })), t.defs.append(i), r["marker-end"] = "url(#ppt-tip-" + a + ")";
  }
  const h = 1 - c / Math.max(1, Math.hypot(o.width, o.height));
  n.append(K("line", { x1: 0, y1: 0, x2: o.width * h, y2: o.height * h, ...r }));
}
function na(e, t, n, o) {
  var B, I, O, P;
  const a = (B = X(e, C.chart, "chart")) == null ? void 0 : B.getAttributeNS(C.relationships, "id"), s = (I = t.relationships.get(a ?? "")) == null ? void 0 : I.split("/").at(-1), r = t.charts.get(s ?? "");
  if (!r) throw new Error("Missing chart data");
  const l = X(r, C.chart, "ser"), c = Array.from(N(l, C.chart, "val").getElementsByTagNameNS(C.chart, "v"), (E) => Number(E.textContent)), h = Array.from(l.getElementsByTagNameNS(C.chart, "dPt"), (E) => {
    var j;
    return ((j = ye(N(E, C.chart, "spPr"))) == null ? void 0 : j.color) ?? "#a9cdeb";
  }), i = Math.max(...c) < 30 ? 5 : 20, m = Math.ceil(Math.max(...c) / i) * i, u = W(X(r, C.chart, "gapWidth"), "val") / 100, y = X(r, C.chart, "manualLayout"), f = (E) => W(N(y, C.chart, E), "val"), b = 33.3, q = o.height * f("y"), k = o.height * f("h"), x = Math.min(o.width * f("w"), o.width - b - 1.8), M = x / c.length, A = M / (1 + u), v = X(r, C.chart, "valAx"), F = X(N(v, C.chart, "majorGridlines"), C.drawing, "ln"), w = X(v, C.drawing, "defRPr"), R = W(w, "sz", 1400) / 100;
  for (let E = 0; E <= m; E += i) {
    const j = q + k * (1 - E / m);
    n.append(K("line", {
      x1: b,
      x2: b + x,
      y1: j,
      y2: j,
      stroke: ((O = ye(F)) == null ? void 0 : O.color) ?? "#d9d9d9",
      "stroke-width": Z(W(F, "w", 9525))
    }));
    const d = K("text", {
      x: b - 14,
      y: j + R * 0.32,
      "text-anchor": "end",
      fill: ((P = ye(w)) == null ? void 0 : P.color) ?? "#595959",
      "font-size": R,
      "font-family": $t
    });
    d.textContent = String(E), n.append(d);
  }
  c.forEach((E, j) => {
    const d = k * E / m;
    n.append(K("rect", {
      class: "method-bar",
      "data-value": E,
      fill: h[j],
      x: b + (j + 0.5) * M - A / 2,
      y: q + k - d,
      width: A,
      height: d
    }));
  });
}
function kt(e, t, n, o, a = 1, s = 1) {
  for (const r of Wt(e)) {
    const l = r.localName;
    if (!["sp", "pic", "cxnSp", "grpSp", "graphicFrame"].includes(l)) continue;
    const c = Kt(r), h = c.getAttribute("id"), i = l === "grpSp", m = Dt(r, i ? "group" : l === "graphicFrame" ? "frame" : "shape"), u = Gt(m), y = o ?? Xt(u, h), f = K("g", {
      "data-source-id": h,
      "data-source-type": l,
      "data-source-name": c.getAttribute("name") || l,
      "data-region": y,
      transform: i ? _t(m, u) : Zt(m, u)
    }), b = N(r, C.presentation, "spPr"), q = vt(b, n.defs);
    if (q && f.setAttribute("filter", q), i) {
      const k = N(m, C.drawing, "chExt");
      kt(r, f, n, y, a * u.width / Z(W(k, "cx")), s * u.height / Z(W(k, "cy")));
    } else if (l === "pic") ta(n, r, f, u, h);
    else if (l === "graphicFrame") na(r, n, f, u);
    else if (l === "cxnSp") aa(r, n, f, u, h);
    else {
      const k = Qe(b, n.defs, h);
      (k.fill !== "none" || k.stroke !== "none") && f.append(Yt(r, u, k)), ea(r, f, u, n.defs, a, s);
    }
    t.append(f);
  }
}
function oa(e) {
  const t = /* @__PURE__ */ new Map();
  for (const n of Array.from(e.getElementsByTagNameNS(C.packageRelationships, "Relationship"))) {
    const o = n.getAttribute("Id"), a = n.getAttribute("Target");
    o && a && t.set(o, a);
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
  const [t, n, o, a, s, r] = await Promise.all([
    "slides/slide1.xml",
    "slides/_rels/slide1.xml.rels",
    "presentation.xml",
    "theme/theme1.xml",
    "charts/chart1.xml",
    "charts/chart2.xml"
  ].map((q) => ra(bt + q).then(sa)));
  Ut(a);
  const l = X(o, C.presentation, "sldSz"), c = Z(W(l, "cx")), h = Z(W(l, "cy")), i = {
    relationships: oa(n),
    pictures: /* @__PURE__ */ new Map(),
    defs: K("defs"),
    charts: /* @__PURE__ */ new Map([["chart1.xml", s], ["chart2.xml", r]])
  }, m = X(t, C.presentation, "spTree");
  if (!m || !c || !h) throw new Error("Invalid PowerPoint slide");
  e.setAttribute("viewBox", `0 0 ${c} ${h}`), e.setAttribute("width", String(c)), e.setAttribute("height", String(h));
  const u = K("g", { class: "method-slide" });
  kt(m, u, i);
  const y = K("clipPath", { id: "method-window" }), f = K("rect", { width: c, height: h });
  y.append(f), i.defs.append(y);
  const b = K("g", { "clip-path": "url(#method-window)" });
  return b.append(u), e.replaceChildren(i.defs, b), { width: c, height: h, layer: u, crop: f, pictures: i.pictures };
}
const ne = 0.55, J = 8.85, ee = 10.25, re = 18.55, Ie = re + 1.76, le = 23, wt = [["Overview", 0], ["Early", ne + 0.35], ["Late", ee + 0.35], ["Cost", re + 0.38]], St = "M3 1.5 14 8 3 14.5Z", la = "M3 2h3.5v12H3zM9.5 2H13v12H9.5z", xt = "M9 4H4V9M15 4H20V9M4 15V20H9M20 15V20H15", ca = "M5 5L19 19M5 19L19 5", da = `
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
function ua(e, t, n) {
  const o = e.layer.parentElement;
  o.id = "sc-figure";
  const a = t.querySelector("rect"), s = (d) => Math.min(1, Math.max(0, d)), r = (d, S, $) => {
    const T = s((d - S) / ($ - S));
    return T * T * (3 - 2 * T);
  }, l = (d, S, $, T, g) => r(d, S, $) * (1 - r(d, T, g)), c = (d, S, $) => d + (S - d) * $, h = [], i = (d, S, $) => {
    const T = K(S, $);
    return d.append(T), T;
  }, m = i(o, "g", { "aria-hidden": "true", "pointer-events": "none" }), u = i(o, "g", { "aria-hidden": "true", "pointer-events": "none" }), y = (d, S) => {
    const $ = s(S).toFixed(3);
    d.getAttribute("opacity") !== $ && d.setAttribute("opacity", $);
  }, f = "#117560", b = "#c02943", q = "#226b9d", k = "#983b88", x = (d) => 0.81 * l(d, ne, ne + 0.38, le - 0.65, le - 0.05), M = (d) => e.layer.querySelector('[data-source-id="' + d + '"]'), A = ([d, S, $, T], g = 0) => ({ x: d - g, y: S - g, width: $ + g * 2, height: T + g * 2 });
  function v(d, S) {
    const $ = i(m, "rect", { ...A(d), fill: "white" });
    h.push((T) => y($, x(T) * (1 - S(T))));
  }
  function F(d, S, $ = f, T = 3, g = 5, H = 12) {
    const V = i(u, "rect", { ...A(d, T), rx: H, fill: "none", stroke: $, "stroke-width": g });
    h.push((z) => y(V, S(z)));
  }
  function w(d, S, $, T) {
    const g = i(u, "g", { fill: T }), H = i(g, "path", { d, fill: "none", stroke: T, "stroke-width": 5.5, "stroke-linecap": "round", pathLength: 1, "stroke-dasharray": "1 1" }), V = i(g, "circle", { r: 8.5, stroke: "white", "stroke-width": 2.5 }), z = H.getTotalLength();
    h.push((U) => {
      const Y = l(U, S - 0.04, S + 0.1, $, $ + 0.32);
      if (y(g, n.matches ? 0 : Y), !Y || n.matches) return;
      const _ = r(U, S, $);
      H.setAttribute("stroke-dashoffset", String(1 - _));
      const G = H.getPointAtLength(z * _);
      V.setAttribute("cx", String(G.x)), V.setAttribute("cy", String(G.y));
    });
  }
  function R(d, S, $, T) {
    const g = e.pictures.get(String(d)), H = e.pictures.get(String(S)), V = i(u, "g", {}), z = g.projection.cloneNode(!0);
    z.querySelector("image").setAttribute("opacity", String(1));
    const U = z.querySelector(".method-photo-edge") || i(z, "rect", { fill: "none", width: g.width, height: g.height });
    U.setAttribute("stroke", f), U.setAttribute("stroke-width", String(4)), V.append(z), h.push((Y) => {
      y(H.group, 1 - 0.92 * l(Y, ne, ne + 0.4, T - 0.24, T));
      const _ = l(Y, $ - 0.22, $ + 0.04, T - 0.1, T + 0.08);
      if (y(V, n.matches ? 0 : _), !_ || n.matches) return;
      const G = r(Y, $, T), p = c(g.width, H.width, G), L = c(g.height, H.height, G), D = 1 - 0.36 * Math.sin(Math.PI * G), Q = c(g.x, H.x, G) + p * (1 - D) / 2, ae = c(g.y, H.y, G) + L * (1 - D) / 2;
      V.setAttribute("transform", "translate(" + Q + " " + ae + ") scale(" + p * D / g.width + " " + L * D / g.height + ")");
    });
  }
  function B({ from: d, to: S, at: $, dest: T }, g) {
    const [H, V, z, U] = $, [Y, _, G, p] = T, L = d.map(M), D = S.map(M), Q = i(u, "g", {}), ae = i(Q, "rect", { rx: 5, fill: "#e2f6eb", stroke: f, "stroke-width": 3 }), te = i(Q, "g", {});
    L.forEach((ce) => te.append(ce.cloneNode(!0)));
    const de = te.getBBox(), pe = Math.min(1, (z - 9) / de.width, (U - 5) / de.height), he = (z - de.width * pe) / 2 - de.x * pe, Le = (U - de.height * pe) / 2 - de.y * pe;
    te.setAttribute("transform", "translate(" + he + " " + Le + ") scale(" + pe + ")");
    const se = g + 0.95;
    h.push((ce) => {
      const tt = l(ce, g - 0.42, g - 0.17, se + 0.07, se + 0.39), Ot = r(ce, se - 0.2, se + 0.03), Ft = l(ce, g - 0.42, g - 0.17, g + 0.2, g + 0.53);
      if (L.forEach((Te) => y(Te, 1 - Ft)), D.forEach((Te) => y(Te, 1 - l(ce, ne, ne + 0.38, se - 0.2, se + 0.03))), y(Q, tt), !tt) return;
      const xe = n.matches ? +(ce > se - 0.16) : r(ce, g, se), Ce = 1 - 0.19 * Math.sin(xe * Math.PI), at = n.matches ? xe : r(ce, se - 0.31, se), nt = c(z, G, at), ot = c(U, p, at), Bt = c(H + z / 2, Y + G / 2, xe), Ht = c(V + U / 2, _ + p / 2, xe);
      Q.setAttribute("transform", "translate(" + (Bt - Ce * nt / 2) + " " + (Ht - Ce * ot / 2) + ") scale(" + Ce + ")"), ae.setAttribute("width", String(nt)), ae.setAttribute("height", String(ot)), ae.setAttribute("fill-opacity", String(1 - 0.9 * Ot)), y(te, 1 - r(ce, se - 0.32, se - 0.1));
    });
  }
  const I = [
    {
      start: ne,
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
  ], O = (d) => (S) => Math.max(d(S - ne), d(S - ee)), P = (d, S) => l(d, S, S + 0.36, 8.08, 8.48);
  v([85, 90, 291, 43], (d) => 1 - r(d, re - 0.3, re + 0.2)), v([747, 94, 27, 44], (d) => l(d, J, J + 0.35, ee, ee + 0.35)), v([747, 138, 26, 584], (d) => 0.12), v([88, 336, 286, 51], (d) => l(d, J - 0.15, J + 0.16, J + 0.56, J + 0.95)), v([88, 387, 286, 203], (d) => l(d, J + 0.05, J + 0.47, ee - 0.1, ee + 0.28)), F([91, 391, 279, 195], (d) => l(d, J + 0.05, J + 0.47, ee - 0.1, ee + 0.28)), v([88, 590, 286, 51], (d) => l(d, J + 0.61, J + 0.98, ee, ee + 0.32)), w("M230 340 V382", J - 0.13, J + 0.39, b), w("M230 595 V637", J + 0.87, ee + 0.11, b);
  for (const { start: d, taskY: S, x: $, w: T, center: g, images: H, records: V, skipped: z, route: U } of I) {
    const Y = (p) => (L) => p(L - d), _ = Y((p) => P(p, 0));
    v([88, S - 4, 286, 203], _), F([91, S, 279, 195], _), v([$ - 1, 91, T + 1, 45], _), v([$ - 1, 136, T + 1, 259], Y((p) => P(p, 0) * (1 - 0.7 * r(p, 2.2, 3.72)))), F([$, 100, T, 294], Y((p) => l(p, 0, 0.36, 1.34, 1.94))), v([$ - 1, 395, T + 1, 60], Y((p) => l(p, 1, 1.35, 3.46, 4.1))), F([g - 97, 408, 194, 34], Y((p) => l(p, 1.1, 1.43, 2.98, 3.54)), b, 2, 4, 10), v([$ - 1, 455, T + 1, 269], Y((p) => P(p, 1.99) * (1 - 0.36 * r(p, 5.32, 6.16)))), F([$, 457, T, 264], Y((p) => l(p, 3.19, 3.57, 4.19, 4.68))), H.forEach(([p, L], D) => {
      const Q = d + 1.68 + D * 0.185;
      R(p, L, Q, Q + 1.05);
    });
    const G = z.map(M);
    h.push((p) => {
      const L = 1 - 0.84 * l(p - d, 1.24, 1.69, 3.27, 3.9);
      G.forEach((D) => y(D, L));
    }), V.forEach((p) => B(p, d + p.delay)), w(U, d + 4.08, d + 4.95, q), w("M1466 765 H1535", d + 5.92, d + 6.42, k), w("M1626 786 V805", d + 6.6, d + 7.06, k);
  }
  v([390, 724, 1075, 34], O((d) => P(d, 4.03))), v([390, 758, 326, 95], O((d) => P(d, 3.78))), v([716, 758, 49, 95], O((d) => P(d, 4.28))), v([765, 758, 308, 95], O((d) => P(d, 4.57))), v([1073, 758, 50, 95], O((d) => P(d, 4.99))), v([1123, 758, 342, 95], O((d) => P(d, 5.17)));
  for (const [d, S, $] of [[400, 305, 3.78], [774, 289, 4.57], [1134, 317, 5.17]])
    F([d, 764, S, 62], O((T) => l(T, $, $ + 0.31, $ + 0.64, $ + 1)), q, 2, 5, 10);
  F([391, 742, 1071, 107], O((d) => l(d, 5.56, 5.91, 6.22, 6.62)), q, 1, 4), v([1465, 736, 70, 57], O((d) => P(d, 5.84))), v([1535, 736, 189, 52], O((d) => P(d, 6.15))), v([1535, 788, 189, 15], O((d) => P(d, 6.53))), v([1535, 803, 189, 55], O((d) => P(d, 6.85))), F([1538, 744, 175, 41], O((d) => l(d, 6.12, 6.44, 6.72, 7)), k), F([1538, 806, 174, 40], O((d) => l(d, 6.86, 7.17, 8.08, 8.42)), f), v([1476, 90, 303, 81], (d) => r(d, re, re + 0.34)), v([1476, 443, 303, 9], (d) => r(d, re, re + 0.34));
  for (const [d, S, $, T] of [[175, re, 63, 453], [456, Ie, 459, 466]]) {
    v([1476, d - 4, 303, 272], (G) => r(G, S, S + 0.42)), F([1484, d, 283, 262], (G) => l(G, S, S + 0.41, S + 1.53, S + 1.9), f, 3, 4);
    const g = M($).querySelector("[data-swoosh]"), H = M(T), [V, z, U, Y] = g.getAttribute("data-swoosh").split(" ").map(Number);
    let _ = 1;
    h.push((G) => {
      const p = 1 - r(G, ne, ne + 0.38), L = G < S ? 1 : r(G, S + 0.3, S + 1.23), D = Math.max(p, r(G, S + 0.32, S + 0.52));
      y(g, D), y(H, Math.max(p, r(G, S + 1.23, S + 1.43)));
      const Q = n.matches ? 1 : L;
      _ !== Q && (g.setAttribute("d", yt(V, z, U, Y, Q)), _ = Q);
    });
  }
  function E(d) {
    if (d < ne || d >= le - 0.35) return ["SKIM", "Overview", 0];
    if (d >= re) return ["Task cost", d < Ie ? "Input Tokens" : "Wall-Clock Latency", 3];
    if (d >= J && d < ee) return ["Mid", "Task progress", -1];
    const S = d >= ee, $ = d - (S ? ee : ne), T = $ < 1.1 ? "Full History" : $ < 3.22 ? "SKIM Select" : $ < 3.78 ? "SKIM Context" : $ < 4.57 ? "Stable Prefix" : $ < 5.17 ? "Selected History" : $ < 6.12 ? "Current Observation" : $ < 6.86 ? "Agent" : "Next Action";
    return [S ? "Late" : "Early", T, S ? 2 : 1];
  }
  function j(d, S) {
    const $ = d >= ne && d < le - 0.35;
    if (t.hasAttribute("data-active") !== $ && t.toggleAttribute("data-active", $), !$ || !S) return;
    let T;
    if (d >= re) T = [1473, d < Ie ? 162 : 444, 308, 286];
    else if (d >= J && d < ee) T = [75, 378, 312, 223];
    else {
      const { x: H, w: V, start: z } = I[d >= ee ? 1 : 0], U = d - z;
      if (U < 3.86) {
        const Y = n.matches ? +(U >= 2.5) : r(U, 1.55, 3.25);
        T = [H - 10, 90 + Y * 324, V + 20, 322];
      } else U < 6.09 ? T = [379 + 378 * (n.matches ? +(U >= 5.16) : r(U, 4.15, 5.69)), 717, 712, 142] : T = [1464, 729, 266, 134];
    }
    const g = T.join(" ");
    if (t.getAttribute("viewBox") !== g) {
      t.setAttribute("viewBox", g);
      for (const [H, V] of Object.entries(A(T))) a.setAttribute(H, String(V));
    }
  }
  return {
    magnify: j,
    draw(d, S) {
      return h.forEach(($) => $(d)), j(d, S), E(d);
    }
  };
}
const st = (e) => "0:" + String(Math.floor(e)).padStart(2, "0");
function pa(e) {
  const t = e.querySelector("#method-figure"), n = t.querySelector("figure"), o = n.querySelector(".method-scene"), a = n.querySelector(".method-loading"), s = matchMedia("(prefers-reduced-motion: reduce)");
  ia(o).then((r) => {
    const l = ua(r, n.querySelector(".method-focus"), s), c = n.querySelector("[data-figure-play]"), h = n.querySelectorAll(".chapters button"), i = n.querySelector(".scrub input"), m = n.querySelector(".scrub span"), u = n.querySelector(".figure-stage b"), y = n.querySelector(".figure-stage span"), f = n.querySelector("[data-figure-expand]"), b = t.querySelector("dialog");
    let q = 0, k = 0, x = 0, M = !1, A = !1, v = n.clientWidth <= 710, F = !0, w = 0;
    function R() {
      const [E, j, d] = l.draw(q, v);
      i.value = q.toFixed(2);
      const S = st(q) + " / " + st(le);
      m.textContent !== S && (m.textContent = S), u.textContent !== E && (u.textContent = E), y.textContent !== " · " + j && (y.textContent = " · " + j), w !== d && (h.forEach(($, T) => $.setAttribute("aria-pressed", String(T === d))), w = d);
    }
    function B(E) {
      !M || !n.isConnected || (k && (q = Math.min(le, q + (E - k) / 1e3)), k = E, R(), q >= le ? (F = !1, I(!1)) : x = requestAnimationFrame(B));
    }
    function I(E) {
      cancelAnimationFrame(x), k = 0, M = E, c.querySelector("span").textContent = E ? "Pause" : q >= le ? "Replay" : "Play", c.querySelector("path").setAttribute("d", E ? la : St), E && !document.hidden && (x = requestAnimationFrame(B));
    }
    function O(E, j) {
      F = j, q = E, R(), I(j);
    }
    function P() {
      const E = A && !document.hidden && !s.matches && e.dataset.motion !== "paused";
      I(F && E);
    }
    c.addEventListener("click", () => O(q >= le ? 0 : q, !M)), h.forEach((E, j) => E.addEventListener("click", () => O(wt[j][1], j !== 0))), i.addEventListener("input", () => O(i.valueAsNumber, !1)), f.addEventListener("click", () => {
      if (b.open) {
        b.close();
        return;
      }
      t.style.minHeight = t.offsetHeight + "px", b.append(n), b.showModal(), f.setAttribute("aria-label", "Close expanded figure"), f.querySelector("path").setAttribute("d", ca), f.focus({ preventScroll: !0 });
    }), b.addEventListener("close", () => {
      t.prepend(n), t.style.removeProperty("min-height"), f.setAttribute("aria-label", "Expand figure"), f.querySelector("path").setAttribute("d", xt), f.focus({ preventScroll: !0 });
    }), new ResizeObserver(([E]) => {
      v = E.contentRect.width <= 710, l.magnify(q, v);
    }).observe(n), "IntersectionObserver" in window && new IntersectionObserver(([d]) => {
      if (d.intersectionRatio >= 0.6) A = !0;
      else if (d.intersectionRatio < 0.1) A = !1;
      else return;
      P();
    }, { threshold: [0, 0.1, 0.6], rootMargin: "-70px 0px 0px" }).observe(n), document.addEventListener("visibilitychange", P), new MutationObserver(P).observe(e, { attributes: !0, attributeFilter: ["data-motion"] }), a.hidden = !0, n.querySelectorAll("button,input").forEach((E) => E.removeAttribute("disabled")), R();
  }).catch((r) => {
    a.textContent = "The figure could not load. Reload the page to try again.", console.error(r);
  });
}
function qe(e, t, n, o) {
  return `<header class="section-head">
    <p class="eyebrow">${t}</p>
    <h2 id="${e}-title">${n}</h2>
  </header>`;
}
function ha() {
  const e = document.querySelector(".section-nav"), t = [...e.querySelectorAll("a")].map((s) => ({
    link: s,
    target: document.getElementById(s.hash.slice(1))
  })), n = document.querySelector("#paper-abstract");
  let o;
  function a() {
    const s = t[0].target.getBoundingClientRect().top > 1;
    if (e.hidden !== s && (e.hidden = s), s) return;
    const r = Math.min(116, innerHeight * 0.25);
    let l = t[0];
    for (const c of t) {
      if (c.target.getBoundingClientRect().top > r) break;
      l = c;
    }
    scrollY + innerHeight >= document.documentElement.scrollHeight - 2 && (location.hash === "#results" && document.getElementById("results").getBoundingClientRect().top >= -1 || (l = t[t.length - 1])), o !== l.link && (o == null || o.removeAttribute("aria-current"), o = l.link, o.setAttribute("aria-current", "location"));
  }
  e.querySelector('a[href="#paper-abstract"]').addEventListener("click", () => {
    n.open = !0;
  }), window.addEventListener("scroll", a, { passive: !0 }), window.addEventListener("resize", a), window.addEventListener("hashchange", a), new ResizeObserver(a).observe(document.body), a();
}
const me = (e) => {
  const t = Math.floor(e * 10 + 1e-3);
  return `${Math.floor(t / 600)}:${(t % 600 / 10).toFixed(1).padStart(4, "0")}`;
}, ue = matchMedia("(prefers-reduced-motion: reduce)");
function Mt(e, t, n, o) {
  if (typeof IntersectionObserver > "u") return;
  let a = !1, s = !1;
  const r = new IntersectionObserver((c) => {
    a = c.some((h) => h.isIntersecting && h.intersectionRatio >= 0.35), l();
  }, { threshold: 0.35, rootMargin: "-70px 0px 0px" });
  function l() {
    s || !a || document.hidden || e.closest("[hidden]") || n.disabled || n.getAttribute("aria-pressed") === "true" || t.some((c) => c.readyState < 1 || c.error) || ue.matches || (s = !0, r.disconnect(), o());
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
function Et(e, t, n) {
  const o = e.querySelector("[data-video-retry]");
  function a() {
    o.hidden = !t.some((s) => s.error);
  }
  t.forEach((s) => {
    s.addEventListener("error", () => {
      n(), a();
    }), s.addEventListener("loadedmetadata", a);
  }), o.querySelector("button").addEventListener("click", () => {
    n();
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
  (e, t) => Array.from({ length: De / be }, (n, o) => {
    const a = o * be, s = t * be, r = (t * 37 + o * 17) % 43 / 42;
    return {
      x: a,
      y: s,
      height: Math.min(be, Ge - s),
      delay: (1 - a / De) * 0.26 + r * 0.18,
      driftX: 12 + r * 51,
      driftY: -14 - (t * 19 + o * 29) % 34,
      spark: (t * 3 + o * 7) % 13 === 0
    };
  })
).flat();
function rt(e, t, n) {
  const o = e.getContext("2d");
  o.clearRect(0, 0, e.width, e.height), o.fillStyle = "#7fe9d6";
  const a = (t instanceof HTMLImageElement ? t.naturalWidth : t.width) / De, s = (t instanceof HTMLImageElement ? t.naturalHeight : t.height) / Ge;
  for (const r of ga) {
    const l = Math.max(0, (n - r.delay) / (1 - r.delay)), c = l * (0.55 + l * 0.45), h = Math.round(ma + r.x + r.driftX * c), i = Math.round(fa + r.y + r.driftY * c), m = 1 - 0.7 * l;
    o.globalAlpha = 1 - l, o.drawImage(t, r.x * a, r.y * s, be * a, r.height * s, h, i, Math.ceil(be * m), Math.ceil(r.height * m)), r.spark && l > 0.06 && (o.globalAlpha = (1 - l) * 0.55, o.fillRect(h, i, Math.ceil(4 * m), Math.ceil(4 * m)));
  }
  o.globalAlpha = 1;
}
const it = { pending: "Not yet observed", kept: "Included in model input", dropped: "Not included in model input", current: "Latest step, included in model input" };
function ba(e, t, n, o) {
  return `<section class="memory-flow-method" aria-labelledby="replay-memory-${n}">
    <header><h4 id="replay-memory-${n}">${t}</h4><span class="memory-flow-budget"></span><span class="memory-flow-count"></span></header>
    <div class="memory-flow-board" data-phase="timeline">
      <ol class="memory-flow-grid" aria-label="Sampled visual observations in step order">${e.steps.map((a) => `<li class="memory-flow-record" data-state="pending">
        <div class="memory-flow-slot"><img src="${o(a)}" width="208" height="122" alt=""><canvas width="338" height="218" aria-hidden="true" hidden></canvas></div>
        <span class="replay-memory-label">Step ${a}</span></li>`).join("")}</ol>
      <div class="memory-flow-stack" aria-hidden="true" hidden><div class="memory-flow-deck"></div></div>
    </div></section>`;
}
function ya(e, t) {
  const n = e.querySelector(".memory-flow-board"), o = e.querySelector(".memory-flow-stack"), a = e.querySelector(".memory-flow-deck"), s = e.querySelector(".memory-flow-count"), r = e.querySelector(".memory-flow-budget"), l = [...e.querySelectorAll(".memory-flow-record")].map((u) => ({ element: u, image: u.querySelector("img"), canvas: u.querySelector("canvas"), state: "pending" }));
  let c = -1, h = !1, i = 0;
  function m() {
    cancelAnimationFrame(i), l.forEach(({ element: u, canvas: y }) => {
      y.hidden = !0, u.classList.remove("is-dissolving");
    });
  }
  return (u, y, f, b, q, k) => {
    if (c === u && h === b && !k) return;
    m();
    const x = n.getBoundingClientRect();
    q && (q = x.bottom > 0 && x.top < innerHeight);
    const M = t.requests[u - 1], A = [], v = [];
    if (l.forEach((F, w) => {
      const R = t.steps[w], B = (M == null ? void 0 : M.states[w]) ?? "pending", I = B === "kept" && R === y && !b ? "current" : B;
      I === "dropped" && (F.state === "kept" || F.state === "current") && F.image.naturalWidth && A.push(F), (I === "kept" || I === "current") && v.push(F), F.state = I, F.element.dataset.state = I, F.element.setAttribute("aria-label", `Step ${R} · ${it[I]}`), F.element.title = it[I];
    }), r.textContent = f === void 0 ? "—" : `${f.toLocaleString("en-US")} input tokens`, s.textContent = M ? `${M.images} / ${M.candidates} images sent · ${v.length} / ${l.length} sample cards included` : "Waiting for first request", o.hidden = !b || !v.length, b && v.length && !h) {
      const F = a.getBoundingClientRect();
      a.replaceChildren(...v.map(({ image: w }, R) => {
        const B = document.createElement("img");
        B.className = "memory-flow-layer", B.src = w.src, B.alt = "";
        const I = R - (v.length - 1) / 2;
        if (B.style.setProperty("--pile-layer", String(v.length - R)), B.style.setProperty("--pile-rest", `translate(${I * 7}px, ${I * 3}px) rotate(${I * 2}deg)`), q && F.width) {
          const O = w.getBoundingClientRect();
          B.style.setProperty("--pile-start", `translate(${O.left - F.left}px, ${O.top - F.top}px) scale(${O.width / F.width})`), B.style.setProperty("--pile-delay", `${R * 35}ms`), B.classList.add("memory-flow-layer-in");
        }
        return B;
      }));
    } else b || a.replaceChildren();
    if (n.dataset.phase = o.hidden ? "timeline" : "stack", q && !b && u > c && A.length) {
      const F = performance.now();
      for (const { element: R, canvas: B, image: I } of A)
        R.classList.add("is-dissolving"), rt(B, I, 0), B.hidden = !1;
      const w = (R) => {
        const B = (R - F) / 520;
        if (B >= 1) {
          m();
          return;
        }
        for (const { canvas: I, image: O } of A) rt(I, O, B);
        i = requestAnimationFrame(w);
      };
      i = requestAnimationFrame(w);
    }
    c = u, h = b;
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
  const n = t ? Math.floor(e * 10 + 1e-3) / 10 : Math.floor(e);
  return `${Math.floor(n / 60)}:${(n % 60).toFixed(t ? 1 : 0).padStart(t ? 4 : 2, "0")}`;
}
function va(e, t) {
  let n = qt;
  return e.map((o, a) => n = {
    time: t[a],
    requests: a + 1,
    input: n.input + (o.input ?? 0),
    cached: n.cached + (o.cached ?? 0),
    latency: n.latency + (o.latency ?? 0)
  });
}
function $a(e, t) {
  for (let n = e.length - 1; n >= 0; n--)
    if (e[n].time <= t + 1e-3) return e[n];
  return qt;
}
const ka = new Intl.NumberFormat("en", { notation: "compact", maximumFractionDigits: 1 }), wa = new Intl.NumberFormat("en", { notation: "compact", maximumFractionDigits: 2 });
function Sa(e) {
  const t = e.slice(1).map((a, s) => (a.y - e[s].y) / (a.x - e[s].x)), n = e.map((a, s) => {
    const r = t[s - 1], l = t[s];
    return s ? s === t.length ? r : r * l > 0 ? 2 * r * l / (r + l) : 0 : l;
  });
  let o = `M${e[0].x} ${e[0].y}`;
  for (let a = 1; a < e.length; a++) {
    const s = e[a - 1], r = e[a], l = (r.x - s.x) / 3;
    o += `C${s.x + l} ${s.y + l * n[a - 1]} ${r.x - l} ${r.y - l * n[a]} ${r.x} ${r.y}`;
  }
  return o;
}
function Rt(e, t, n, o = "real") {
  const a = o === "simulation", s = Math.max(...t.map((f) => f.cuts.length)), r = t.map(({ cuts: f, points: b }) => f.map((q) => $a(b, q))), l = e.closest(".experiment-panel").id;
  e.innerHTML = `
    <div class="robot-plot-head">
      <div role="group" aria-label="Chart metric">
        ${Object.entries(Ke).map(([f, b]) => `<button type="button" data-log-metric="${f}" aria-pressed="${f === "input"}">${b}</button>`).join("")}
      </div>
      <span data-difference hidden></span>
    </div>
    <svg role="img"></svg>
    <div class="robot-axis">Task progress · ${n === "Steps" ? "steps completed" : "objects handled"}</div>`;
  const c = e.querySelector("svg"), h = e.querySelector("[data-difference]"), i = [...e.querySelectorAll("button")];
  let m = "input", u = [0, 0];
  function y() {
    const f = c.clientWidth;
    if (!f) return;
    const b = f < 455, q = b ? 37 : 46, k = f - 12, x = c.clientHeight - 25, M = r.map((g) => [0, ...g.map((H) => H[m])]), A = Math.max(...M.map((g) => g.at(-1))), v = a ? m === "latency" ? 10 : 1e4 : m === "latency" ? 60 : 1e5, F = Math.max(1, Math.ceil(A / (3 * v))) * 3 * v, w = (g) => q + g / s * (k - q), R = (g) => x - g / F * (x - 25), B = (g) => m !== "latency" ? (a && g < 1e6 ? ka : wa).format(g) : !a && g >= 60 ? `${+(g / 60).toFixed(1)}m` : `${+g.toFixed(1)}s`, I = (g, H, V, z = "middle") => `<text x="${g}" y="${H}" text-anchor="${z}">${V}</text>`;
    let O = "";
    for (let g = 0; g <= 3; g++) {
      const H = g * F / 3;
      O += `<path d="M${q} ${R(H)}H${k}" stroke="var(--line)" opacity="${g ? 0.55 : 1}"/>`, O += I(q - 6, R(H) + 4, B(H), "end");
    }
    const P = b && s > (a ? 9 : 6) ? s === 12 ? 2 : 3 : 1;
    for (let g = 0; g <= s; g++)
      g !== s && g % P || (O += I(w(g), x + 18, String(g)));
    const E = Math.min(...u), [j, d] = M.map((g) => g[E]);
    if (h.hidden = E === 0 || j === 0, h.hidden)
      h.textContent = "";
    else {
      const g = Math.round(1e3 * (d / j - 1)) / 10, H = n === "Steps" ? `step ${E}` : n === "Placed" ? `${E} placed` : `${E}/${s} ${n.toLowerCase()}`;
      h.innerHTML = `<strong>${g > 0 ? "+" : ""}${g.toFixed(1)}%</strong> at ${H}`, h.style.color = g < 0 ? "var(--signal)" : "var(--ink)", a || (O += `<path d="M${w(E)} ${R(j)}V${R(d)}" stroke="var(--muted)" stroke-dasharray="3 3"/>`);
    }
    const S = M.map((g, H) => {
      const { color: V } = t[H], z = u[H], U = g.slice(0, z + 1).map((L, D) => ({ x: w(D), y: R(L) })), Y = Sa(U), _ = `${l}-wash-${H}`;
      O += `<defs><linearGradient id="${_}" x2="0" y2="1"><stop stop-color="${V}" stop-opacity=".1"/><stop offset="1" stop-color="${V}" stop-opacity="0"/></linearGradient></defs>
        <path d="${Y}V${x}H${q}Z" fill="url(#${_})"/>
        <path d="${Y}" stroke="${V}" stroke-width="2.6" fill="none" stroke-linecap="round"/>`, E && E < z && (O += `<circle cx="${w(E)}" cy="${R(g[E])}" r="3" fill="var(--tile)" stroke="${V}" stroke-width="2"/>`);
      const G = H === 0 ? b ? 120 : 144 : 102, p = U[z].x > k - G;
      return { ...U[z], text: `${ke[H].name}  ${B(g[z])}`, color: V, labelWidth: G, alignRight: p };
    }), $ = S.map((g, H) => {
      const V = R(M[1 - H][E]);
      if (g.x > S[1 - H].x || g.y <= V) return g.y - 11;
      if (a && g.alignRight) {
        const z = Math.max(0, Math.floor((g.x - g.labelWidth - q) * s / (k - q)));
        return Math.min(x - 5, R(M[H][z]) + 18);
      }
      return g.alignRight && g.y + 30 < x ? g.y + 27 : g.y + 20 < x ? g.y + 17 : V - 11;
    }), T = S[1].y >= S[0].y ? 1 : 0;
    Math.abs(S[0].x - S[1].x) < 160 && Math.abs($[0] - $[1]) < 17 && ($[1 - T] = Math.max(12, $[T] - 17), $[T] = Math.max($[T], $[1 - T] + 17)), S.forEach((g, H) => {
      const { alignRight: V } = g;
      O += `<circle cx="${g.x}" cy="${g.y}" r="4.5" fill="${g.color}" stroke="var(--tile)" stroke-width="1.5"/>
        <g fill="${g.color}" font-weight="650">${I(g.x + (V ? -5 : 5), $[H], g.text, V ? "end" : "start")}</g>`;
    }), c.innerHTML = O, c.setAttribute("aria-label", `${Ke[m]} · ${S.map((g) => g.text).join(", ")}`);
  }
  return i.forEach((f) => f.addEventListener("click", () => {
    m = f.dataset.logMetric, i.forEach((b) => b.setAttribute("aria-pressed", String(b === f))), y();
  })), new ResizeObserver(y).observe(c), (f) => {
    f.every((b, q) => b === u[q]) || (u = f, y());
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
}, ve = ke.map((e) => e.name), Ye = new Intl.NumberFormat("en-US"), lt = (e) => `${e.toFixed(2)} s`, Oe = (e) => e === null ? "Not reported" : Ye.format(e), Fe = (e, t) => e.requests.reduce((n, o) => n + (o[t] ?? 0), 0), Pe = Ma, ct = new URL(import.meta.url).searchParams.get("v"), Aa = ct ? "?v=" + encodeURIComponent(ct) : "";
function Ea(e, t) {
  return `./assets/replays/${e}/${t}${Aa}`;
}
async function Pt(e, t) {
  const { eyebrow: n, chapters: o } = Pe[t], a = (p) => Ea(t, p), [s, r, l] = await Promise.all(
    ["episode.json", "frame-map.json", "memory.json"].map((p) => fetch(a(p)))
  );
  if (!s.ok || !r.ok || !l.ok) throw new Error("Could not load the local replay data.");
  const c = await s.json(), h = await r.json(), i = await l.json(), m = c.runs.map((p) => h[p.mode]), u = m.map(({ fps: p, endFrames: L }) => L[L.length - 1] / p), y = Math.max(...u), f = c.runs.reduce((p, L) => p + L.requests.length, 0), b = c.runs.map((p) => p.requests.filter((L) => L.input !== null).length), q = c.runs.some((p, L) => b[L] < p.requests.length), k = m.some((p) => p.alignment === "estimated");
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
        <input id="${t}-time" type="range" min="0" max="${y}" step="0.05" value="0" aria-label="播放进度" disabled>
        <label for="${t}-time"><output id="${t}-clock">0:00.0 / ${me(y)}</output></label>
      </div>
      <p class="replay-note" data-sync-error role="status" hidden></p>
      ${At}
      <div class="robot-log"></div>
      <dialog class="replay-information-dialog" id="${t}-information" aria-labelledby="${t}-information-title">
      <header class="replay-information-header"><h3 id="${t}-information-title">Run details</h3><button class="button replay-information-close" type="button" data-information-close aria-label="关闭" autofocus><span aria-hidden="true">×</span></button></header>
      <div class="replay-information-content">
      <div>
        <p class="eyebrow">${n}</p>
        ${c.model ? `<p class="replay-note">Model · ${c.model}</p>` : ""}
        <p class="replay-note">${k ? "Video alignment is estimated from the logged motion counts and recording length. " : ""}The chart starts at zero. Step 1 includes setup and step 0 requests. The percentage compares cumulative SKIM usage with Full History at the latest step both runs have completed. Episode totals include every step. Request latency is the sum of model request times. The recordings omit model waiting time.</p>
        ${q ? `<p class="replay-note">Token usage reported: ${c.runs.map((p, L) => `${ve[L]} ${b[L]}/${p.requests.length}`).join(" · ")}. Request latency includes all requests.</p>` : ""}
      </div>
      <div>
      <section class="memory-flow replay-memory" aria-labelledby="${t}-memory-title">
        <header class="memory-flow-header"><h3 id="${t}-memory-title">Memory over time</h3><span class="replay-tag">Synced to playback</span></header>
        <p class="replay-note">Up to 12 sampled image groups per run, labeled by the step where they first appear in the request log. A card stays visible when the current request includes an image from that group. Omitted cards dissolve, and the final request’s retained groups form a stack. Thumbnails use corresponding video stills.</p>
        <ul class="replay-memory-key"><li>◇ Not yet observed</li><li>▣ Included</li><li>▧ Not included</li></ul>
        <div class="memory-flow-methods">${c.runs.map((p, L) => ba(i[p.mode], ve[L], `${t}-${L}`, (D) => a(`${p.mode}-obs-${D}.jpg`))).join("")}</div>
        <p class="replay-note">The token badge shows the current request. The main chart shows cumulative usage.</p>
      </section>
      <div class="replay-head replay-history"><div><p class="eyebrow">Task History</p><h3>Jump to a recorded moment</h3></div><span class="replay-tag">Full History thumbnails · shared video clock</span></div>
      <div class="replay-frames">${o.map((p, L) => `<button type="button" data-chapter="${p}" aria-pressed="${L === 0}" disabled><img width="256" height="256" src="${a("frame-" + p + ".jpg")}" alt="" loading="lazy"><span>${p === 0 ? "Initial scene" : L === o.length - 1 ? "Final scene" : `Checkpoint ${String(L).padStart(2, "0")}`} <b>${Ue(p)}</b></span></button>`).join("")}</div>
      </div>
      <section aria-labelledby="${t}-request-log"><h3 id="${t}-request-log">Request data (${f} rows)</h3><div class="cost-scroll" role="region" aria-label="Request data" tabindex="0">
      <table class="cost-table"><thead><tr>${["Run", "Request", "Latest step", k ? "Estimated video time" : "Video time", "Input tokens", "Cached input", "Output tokens", Ke.latency].map((p) => `<th scope="col">${p}</th>`).join("")}</tr></thead><tbody>${c.runs.map((p, L) => p.requests.map((D, Q) => `<tr><th scope="row">${ve[L]}</th><td>${Q + 1}</td><td>${D.step ?? "—"}</td><td>${D.step === null ? "Setup" : `${(m[L].endFrames[D.step] / m[L].fps).toFixed(2)} s`}</td><td>${Oe(D.input)}</td><td>${Oe(D.cached)}</td><td>${Oe(D.output)}</td><td>${lt(D.latency)}</td></tr>`).join("")).join("")}</tbody></table></div></section>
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
  ].map(([p, L, D]) => `<tr><th scope="row">${p}</th><td>${L}</td><td>${D}</td></tr>`).join("")}</tbody></table></div>
      <p class="replay-note">Both runs start with the same task and seed. Totals reflect each run’s request count and usage per request.</p>
      </section>
      </div>
      </dialog>
    </div>`, e.querySelector("[data-instruction]").textContent = c.task.endsWith(".") ? c.task : c.task + ".";
  const x = [...e.querySelectorAll("video")], M = x[u.indexOf(y)], A = [...e.querySelectorAll("[data-chapter]")], v = e.querySelector(`#${t}-time`), F = e.querySelector(`#${t}-clock`), w = e.querySelector(`#${t}-stats-play`), R = e.querySelector(".replay-information-dialog"), B = e.querySelector("[data-information-open]"), I = e.querySelector("[data-sync-error]"), O = [...e.querySelectorAll(".replay-memory .memory-flow-method")].map((p, L) => ya(p, i[c.runs[L].mode])), P = m.map((p) => p.endFrames.map((L) => L / p.fps)), E = c.runs.map((p, L) => p.requests.map((D) => D.step === null ? 0 : P[L][D.step])), j = [...e.querySelectorAll("[data-step-count]")], d = [...e.querySelectorAll(".clip-end")], S = Rt(e.querySelector(".robot-log"), c.runs.map((p, L) => ({
    color: ke[L].color,
    cuts: P[L].slice(1),
    points: va(p.requests, E[L])
  })), "Steps", "simulation");
  let $ = 0, T = !1, g = 0;
  function H(p = !1, L = !1) {
    v.value = String($), F.value = `${me($)} / ${me(y)}`, w.setAttribute("aria-pressed", String(T)), w.setAttribute("aria-label", T ? "暂停" : $ >= y ? "重新播放" : "播放");
    const D = o.filter((ae) => ae <= $ + 1e-3).length - 1;
    A.forEach((ae, te) => ae.setAttribute("aria-pressed", String(te === D)));
    const Q = P.map((ae) => ae.filter((te) => te <= $ + 1e-3).length - 1);
    S(Q), c.runs.forEach((ae, te) => {
      const de = E[te].filter((Le) => Le <= $ + 1e-3).length, pe = $ >= u[te];
      j[te].textContent = String(Q[te]), d[te].hidden = !pe || !ae.success;
      const he = ae.requests[de - 1];
      O[te](de, (he == null ? void 0 : he.step) ?? null, (he == null ? void 0 : he.input) ?? void 0, pe, p && !ue.matches, L || !p);
    });
  }
  function V() {
    g++, T = !1, x.forEach((p) => p.pause());
  }
  function z(p) {
    V(), $ = Math.max(0, Math.min(p, y)), x.forEach((L, D) => {
      L.currentTime = Math.min($, u[D]);
    }), H(!1, !0);
  }
  function U(p) {
    I.hidden = !1, I.textContent = p;
  }
  function Y(p) {
    w.disabled = v.disabled = !p, A.forEach((L) => {
      L.disabled = !p;
    });
  }
  async function _() {
    if (T) {
      $ = M.currentTime, z($);
      return;
    }
    $ >= y ? z(0) : z($), I.hidden = !0;
    const p = g;
    T = !0, H();
    try {
      await Promise.all(x.map((L, D) => $ < u[D] ? L.play() : Promise.resolve()));
    } catch {
      p === g && (V(), H(), U("Playback could not start. Try playing again."));
    }
  }
  w.addEventListener("click", () => {
    _();
  }), M.addEventListener("timeupdate", () => {
    T && ($ = M.currentTime, x.forEach((p, L) => {
      p !== M && ($ >= u[L] ? (p.paused || p.pause(), p.currentTime !== u[L] && (p.currentTime = u[L])) : !p.seeking && Math.abs(p.currentTime - $) > 0.15 && (p.currentTime = $));
    }), H(!0));
  }), M.addEventListener("ended", () => {
    T && (V(), $ = y, H(!0, !0));
  });
  function G() {
    if (!x.some((p) => p.readyState < 1)) {
      if (x.some((p, L) => Math.abs(p.duration - u[L]) >= 0.05)) {
        U("The recording lengths do not match the local step timings.");
        return;
      }
      I.hidden = !0, Y(!0), $ > 0 && z($);
    }
  }
  return x.forEach((p) => p.addEventListener("loadedmetadata", G)), Et(e, x, () => {
    V(), Y(!1), I.hidden = !0, H();
  }), v.addEventListener("input", () => z(v.valueAsNumber)), A.forEach((p) => p.addEventListener("click", () => z(Number(p.dataset.chapter)))), B.addEventListener("click", () => {
    R.open || (R.showModal(), H(!1, !0));
  }), R.querySelector("[data-information-close]").addEventListener("click", () => R.close()), R.addEventListener("click", (p) => {
    if (p.target !== R) return;
    const L = R.getBoundingClientRect();
    (p.clientX < L.left || p.clientX > L.right || p.clientY < L.top || p.clientY > L.bottom) && R.close();
  }), ue.addEventListener("change", () => {
    ue.matches && T ? z(M.currentTime) : H();
  }), document.addEventListener("visibilitychange", () => {
    document.hidden && T && z(M.currentTime);
  }), H(), G(), Mt(e, x, w, _), {
    stop: () => {
      T && z(M.currentTime), R.close();
    }
  };
}
const $e = 25;
function qa(e, t, n) {
  const o = e.querySelector(".experiment-media"), a = [...o.querySelectorAll("video")], s = e.querySelector(".replay-play"), r = e.querySelector(".replay-scrub input"), l = e.querySelector(".replay-scrub output"), c = e.querySelector("[data-playback-error]"), h = a.map((P) => P.parentElement.querySelector(".clip-end")), i = a.map((P) => P.parentElement.querySelector(".recording-speed"));
  let m = a.map(() => 0), u = 1, y = 0, f = !1, b = !1, q = !0, k = !1, x = 0;
  function M(P) {
    return m[P] > 0 && a[P].currentTime >= m[P] - 1e-3;
  }
  function A() {
    const P = m[y], E = Math.min(P, a[y].currentTime), j = m.map((S) => Math.min(S, E));
    r.value = String(E / u), l.value = `${me(E / u)} / ${me($e)}`, r.setAttribute("aria-valuetext", l.value);
    const d = M(y);
    s.setAttribute("aria-pressed", String(f)), s.setAttribute("aria-label", f ? "暂停" : d ? "重新播放" : "播放"), h.forEach((S, $) => {
      S.hidden = !M($), i[$].hidden = !S.hidden;
    }), t(j);
  }
  function v(P = !1) {
    q = P, x++, f = b = !1, a.forEach((E) => E.pause()), A();
  }
  function F(P) {
    a.forEach((E, j) => {
      E.currentTime = Math.min(P, m[j]);
    }), A();
  }
  async function w() {
    if (s.disabled || f || e.hidden) return;
    q = !0, M(y) && F(0), c.hidden = !0;
    const P = ++x;
    f = !0, A();
    try {
      await Promise.all(a.map((E, j) => M(j) ? void 0 : E.play()));
    } catch {
      if (x !== P) return;
      v(), c.textContent = "Playback could not start. Try playing again.", c.hidden = !1;
    }
  }
  function R(P) {
    s.disabled = r.disabled = !P;
  }
  function B() {
    if (!a.some((P) => P.readyState < 1 || P.error)) {
      if (m = a.map((P) => P.duration), n.some((P, E) => Math.abs(P - m[E]) >= 0.05)) {
        c.textContent = "The recording lengths do not match the timing data.", c.hidden = !1;
        return;
      }
      y = m.indexOf(Math.max(...m)), u = m[y] / $e, a.forEach((P) => {
        P.defaultPlaybackRate = P.playbackRate = u;
      }), r.max = String($e), R(!0), A(), O();
    }
  }
  a.forEach((P, E) => {
    P.addEventListener("loadedmetadata", B), P.addEventListener("timeupdate", () => {
      !f || E !== y || P.seeking || (a.forEach((j, d) => {
        if (E === d || j.seeking) return;
        const S = Math.min(m[d], P.currentTime);
        S >= m[d] && !j.paused && j.pause(), (Math.abs(j.currentTime - S) > 0.1 * u || S === m[d] && !M(d)) && (j.currentTime = S);
      }), A());
    }), P.addEventListener("ended", () => {
      E === y && P.ended && f ? v() : A();
    });
  });
  function I() {
    const P = o.getBoundingClientRect();
    (P.top < 70 || P.bottom > innerHeight) && o.scrollIntoView({ block: "start", behavior: "instant" }), w();
  }
  s.addEventListener("click", () => f ? v() : I()), r.addEventListener("input", () => {
    const P = r.valueAsNumber;
    f && (v(), b = !0), q = !1, F(P * u);
  }), r.addEventListener("change", () => {
    b && !M(y) && w(), b = !1;
  }), Et(e, a, () => {
    v(), R(!1), c.hidden = !0;
  });
  function O() {
    k && !document.hidden && q && !ue.matches && w();
  }
  return typeof IntersectionObserver < "u" && new IntersectionObserver(() => {
    const E = o.getBoundingClientRect(), j = Math.min(innerHeight, E.bottom) - Math.max(70, E.top);
    k = E.height > 0 && j >= 0.35 * E.height, j < 0.1 * E.height && f ? v(!0) : O();
  }, { threshold: [0, 0.1, 0.35], rootMargin: "-70px 0px 0px" }).observe(o), document.addEventListener("visibilitychange", () => {
    document.hidden && f ? v(!0) : O();
  }), ue.addEventListener("change", () => {
    f && ue.matches ? v(!0) : O();
  }), R(!1), B(), () => {
    (f || b) && v(!0);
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
], Se = {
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
  const { folder: n, title: o, robot: a, seconds: s, rate: r, cuts: l, unit: c } = Se[t], h = `./assets/replays/complete/${n}/`, i = za.map((x) => ({ ...x, duration: s[x.index], cuts: l[x.index] })), m = Math.round(Math.max(...s) / $e), u = l[0].length;
  e.innerHTML = `
    <h3 class="robot-title" id="${t}-title"><span>${a}</span> ${o}${n === "handoff" || n === "packing" ? " (Hard)" : ""}</h3>
    <div class="real-replay-videos experiment-media" data-robot="${a}">
      ${i.map(({ name: x, file: M, color: A, duration: v }) => `
        <figure class="replay-frame" style="--run-color:${A}" ${M === "full" ? `id="${t}-full"` : ""}>
          <div class="robot-flags">
            <strong>${x}</strong>
            <span class="recording-speed">${m}×</span>
            <span class="clip-end" hidden>✓ Done</span>
          </div>
          <video muted playsinline preload="metadata" poster="${h}${M === "full" ? "full-" : ""}cover.webp"
            aria-label="${x} · ${o} · ${m}×" src="${h}${M}.mp4?v=${r}x"></video>
          <figcaption>
            <small>${c}</small><b data-progress>0 / ${u}</b>
            <span class="robot-progress" aria-hidden="true">${"<i></i>".repeat(u)}</span>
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
  const y = [...e.querySelectorAll("figure")].map((x) => ({
    video: x.querySelector("video"),
    time: x.querySelector("[data-original-time]"),
    progress: x.querySelector("[data-progress]"),
    bars: [...x.querySelectorAll(".robot-progress i")]
  }));
  let f, b = [0, 0];
  const q = qa(e, (x) => {
    b = i.map(({ duration: M, cuts: A }, v) => {
      const F = y[v], w = x[v] >= F.video.duration - 1e-3 ? M : Math.min(M, x[v] * r);
      F.time.value = Ue(w);
      const R = A.filter((B) => B <= w).length;
      return F.progress.textContent = `${R} / ${u}`, F.bars.forEach((B, I) => B.classList.toggle("filled", I < R)), R;
    }), f == null || f(b);
  }, i.map((x) => x.duration / r)), k = e.querySelector(".robot-log");
  return fetch(h + "request-log.json").then(async (x) => {
    if (!x.ok) throw new Error("Request log unavailable");
    const M = await x.json();
    f = Rt(k, i.map((A) => ({ ...A, points: M[A.index].points })), c), f(b);
  }).catch(() => {
    k.innerHTML = '<p role="status">The request log could not load. Refresh the page to retry.</p>';
  }), q;
}
const Da = [
  {
    id: "libero-po-1",
    benchmark: "LIBERO-PRO",
    paradigm: "Policy Orch.",
    label: "Spatial · Task 1",
    instruction: "Pick the akita black bowl next to the cookie box and place it on the plate",
    speed: 4,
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
    paradigm: "Policy Orch.",
    label: "Object · Task 1",
    instruction: "Pick the alphabet soup and place it in the basket",
    speed: 5,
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
    paradigm: "Policy Orch.",
    label: "Spatial · Task 9",
    instruction: "Pick the akita black bowl on the stove and place it on the plate",
    speed: 4,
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
    speed: 20,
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
    speed: 8,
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
    speed: 4,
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
    speed: 25,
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
    speed: 25,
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
    speed: 12,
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
    paradigm: "Policy Orch.",
    label: "Close Toaster Oven Door",
    instruction: "Close the toaster oven door.",
    speed: 8,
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
    speed: 15,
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
    speed: 5,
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
    speed: 10,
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
    speed: 30,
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
    speed: 20,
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
    speed: 20,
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
], Lt = Da, Re = [{ key: "full", name: "Full History", color: "var(--full)" }, { key: "nc", name: "SKIM-Zero", color: "var(--skim)" }], ut = new URL(import.meta.url).searchParams.get("v"), Ne = (e, t) => `./assets/realtime/${e}/${t}${ut ? "?v=" + encodeURIComponent(ut) : ""}`, Ze = ([e, t]) => (1 - t / e) * 100, _e = (e) => `−${e.toFixed(1)}%`, Ga = (e) => e >= 1e6 ? `${(e / 1e6).toFixed(2)}M` : `${Math.round(e / 1e3)}k`, pt = (e) => `${Math.floor(e / 60)}:${String(Math.floor(e % 60)).padStart(2, "0")}`, Me = [
  { key: "tokens", label: "Input tokens", total: (e) => e.tokens },
  { key: "time", label: "Wall-clock time", total: (e) => e.time }
], Ka = `
    <div class="realtime-stage">
      <header class="experiment-case-heading"><h3 data-instruction></h3><span class="replay-tag" data-speed></span></header>
      <div class="experiment-media replay-sim-pair realtime-pair">
        ${Re.map((e) => `
          <figure style="--run-color:${e.color}">
            <figcaption><strong>${e.name}</strong><small data-state>Thinking</small></figcaption>
            <div class="replay-frame">
              <video muted playsinline preload="metadata" aria-label="${e.name} simulation recording"></video>
              <span class="realtime-clock" data-clock>0:00</span>
            </div>
          </figure>`).join("")}
      </div>
      <div class="replay-scrub">
        <button class="button replay-play" type="button" aria-label="播放" aria-pressed="false" disabled></button>
        <input type="range" min="0" max="1" step="0.05" value="0" aria-label="播放进度" disabled>
        <output data-progress>0:00.0</output>
      </div>
      <div class="realtime-meters">
        ${Me.map((e) => `
          <div class="realtime-meter" data-meter="${e.key}">
            <p><span>${e.label}</span><b data-cut></b></p>
            ${Re.map((t) => `
              <div class="realtime-bar" style="--run-color:${t.color}">
                <span>${t.name}</span>
                <div class="realtime-track"><i data-bar></i></div>
                <output data-value>0</output>
                <small data-request></small>
              </div>`).join("")}
          </div>`).join("")}
      </div>
      <p class="replay-note realtime-note">Same task and seed; both runs succeed. Both recordings play in real time at the same speed, so the clocks always match. Each bar grows with playback; its full width is the Full History total. The tag beside each value names the model request it has reached: tokens are counted once a request returns, and time belongs to the request in progress.</p>
    </div>`;
function Ua(e) {
  const t = [...e.querySelectorAll(".realtime-pair video")], n = [...e.querySelectorAll(".realtime-pair figure")], o = e.querySelector(".replay-play"), a = e.querySelector(".replay-scrub input"), s = e.querySelector("[data-progress]"), r = e.querySelector("[data-instruction]"), l = e.querySelector("[data-speed]"), c = Me.map((w) => e.querySelector(`[data-meter="${w.key}"]`)), h = /* @__PURE__ */ new Map();
  let i, m, u = 0, y = !1, f = 0, b = 0;
  const q = (w) => (h.has(w) || h.set(w, fetch(Ne(w, "timeline.json")).then((R) => {
    if (!R.ok) throw new Error("Could not load the episode timing.");
    return R.json();
  })), h.get(w));
  function k() {
    if (a.value = String(u), s.value = `${me(u)} / ${me((m == null ? void 0 : m.duration) ?? 0)}`, o.setAttribute("aria-pressed", String(y)), o.setAttribute("aria-label", y ? "暂停" : m && u >= m.duration - 0.05 ? "重新播放" : "播放"), !m) return;
    const w = u * m.speed + 1e-3, R = Re.map((I) => m[I.key]), B = R.map((I) => {
      const O = I.reqs.filter((P) => P[0] <= w);
      return { tokens: O.reduce((P, E) => P + E[1], 0), time: Math.min(w, I.time), requests: O.length };
    });
    R.forEach((I, O) => {
      const P = w >= I.time, E = I.acts.some(([j, d]) => w >= j && w <= d);
      n[O].querySelector("[data-state]").textContent = P ? "Done" : E ? "Acting" : "Thinking", n[O].querySelector("[data-clock]").textContent = pt(B[O].time), n[O].classList.toggle("is-done", P);
    }), Me.forEach((I, O) => {
      const P = R[0][I.key], E = c[O].querySelectorAll("[data-bar]"), j = c[O].querySelectorAll("[data-value]"), d = c[O].querySelectorAll("[data-request]");
      B.forEach((S, $) => {
        E[$].style.width = `${Math.min(100, S[I.key] / P * 100)}%`, j[$].value = I.key === "tokens" ? Ga(S.tokens) : pt(S.time);
        const T = I.key === "tokens" || S.requests === R[$].requests ? S.requests : S.requests + 1;
        d[$].innerHTML = T ? `<span>Request </span>${T}/${R[$].requests}` : "";
      });
    });
  }
  function x() {
    if (!y) return;
    u = t[0].currentTime;
    const w = t[1];
    !w.seeking && Math.abs(w.currentTime - u) > 0.12 && (w.currentTime = u), k(), f = requestAnimationFrame(x);
  }
  function M() {
    b++, y = !1, cancelAnimationFrame(f), t.forEach((w) => w.pause());
  }
  function A(w) {
    M(), u = Math.max(0, Math.min(w, (m == null ? void 0 : m.duration) ?? 0)), t.forEach((R) => {
      R.readyState && (R.currentTime = u);
    }), k();
  }
  async function v() {
    if (y) {
      A(t[0].currentTime);
      return;
    }
    if (!m) return;
    A(u >= m.duration - 0.05 ? 0 : u);
    const w = b;
    y = !0, k();
    try {
      await Promise.all(t.map((R) => R.play())), w === b && (f = requestAnimationFrame(x));
    } catch {
      w === b && (M(), k());
    }
  }
  async function F(w, R) {
    M(), i = w, r.textContent = w.instruction.endsWith(".") ? w.instruction : w.instruction + ".", l.textContent = `Real time ×${w.speed}`, Me.forEach((I, O) => {
      c[O].querySelector("[data-cut]").textContent = _e(Ze(I.total(w)));
    }), o.disabled = a.disabled = !0, m = void 0, u = 0, k(), t.forEach((I, O) => {
      I.poster = Ne(w.id, O ? "nc-cover.webp" : "cover.webp"), I.src = Ne(w.id, Re[O].key + ".mp4");
    });
    const B = await q(w.id);
    i === w && (m = B, a.max = String(B.duration), k(), await Promise.all(t.map((I) => I.readyState ? null : new Promise((O) => I.addEventListener("loadedmetadata", O, { once: !0 })))), i === w && (o.disabled = a.disabled = !1, k(), R && !ue.matches && v()));
  }
  return o.addEventListener("click", () => {
    v();
  }), a.addEventListener("input", () => A(a.valueAsNumber)), t[0].addEventListener("ended", () => {
    y && (M(), u = (m == null ? void 0 : m.duration) ?? u, k());
  }), document.addEventListener("visibilitychange", () => {
    document.hidden && y && A(t[0].currentTime);
  }), Mt(e, t, o, v), {
    select: (w, R) => {
      w !== i && F(w, R);
    },
    stop: () => {
      y && A(t[0].currentTime);
    }
  };
}
const ie = ["libero-mug", "robocasa-fridge"].map((e) => ({
  id: e,
  kind: "Simulation",
  label: Pe[e].label
})), Xe = Object.keys(Se).map((e) => ({
  id: e,
  kind: "Real robot",
  label: Se[e].title
})), Ct = ["Policy Orch.", "Agent-as-Policy", "Code-as-Policy"], ge = [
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
    paradigm: Ct.find((n) => Pe[e].eyebrow.includes(n)),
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
function Ae(e, t) {
  var n;
  return ((n = e.map(({ id: o }, a) => ({ id: o, index: a })).sort((o, a) => a.id.length - o.id.length).find(({ id: o }) => t === o || t.startsWith(`${o}-`))) == null ? void 0 : n.index) ?? -1;
}
function mt(e) {
  return e.map(({ id: t, label: n, kind: o }, a) => `<div class="experiment-panel${o === "Simulation" ? " recorded-replay" : ""}" id="${t}" ${o === "Simulation" ? `role="region" aria-label="${n}" hidden` : `role="tabpanel" aria-labelledby="${t}-tab"${a ? " hidden" : ""}`} tabindex="0">
    <p data-replay-loading role="status">Loading ${n} recording…</p>
  </div>`).join("");
}
const Za = `
  <section class="shell section" id="experiments" aria-labelledby="experiments-title">
    ${qe("experiments", "Experiments", "<em>SKIM</em> in real-world and simulation tasks.")}
    <h3 class="experiment-group-title">Real-world experiments</h3>
    <div class="robot-workspace" id="robot-tasks">
      <div class="experiment-tabs robot-tabs" role="tablist" aria-label="Real-world tasks">
        ${Xe.map(({ id: e, label: t }, n) => `
          <button id="${e}-tab" type="button" role="tab" aria-controls="${e}" aria-label="${t}" aria-selected="${n === 0}" tabindex="${n === 0 ? 0 : -1}">
            <img src="./assets/replays/complete/${Se[e].folder}/cover.webp" alt="" loading="lazy" decoding="async">
            <span>${t}</span><span>${Se[e].short}</span>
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
function _a(e, t, n) {
  const o = t.map(({ id: i }) => e.querySelector(`#${i}-tab`)), a = t.map(({ id: i }) => e.querySelector(`#${i}`)), s = a.map(() => {
  }), r = a.map(() => !1);
  let l = 0;
  function c(i) {
    if (r[i]) return;
    r[i] = !0;
    const m = t[i], u = a[i];
    if (m.kind === "Real robot") {
      s[i] = Wa(u, m.id);
      return;
    }
    const y = Ae(t, location.hash.slice(1)) === i;
    Pt(u, m.id).then(({ stop: f }) => {
      s[i] = f, l !== i && f(), y && Ae(t, location.hash.slice(1)) === i && n();
    }).catch(() => {
      r[i] = !1, u.innerHTML = `<p role="status">The ${m.label} recording could not load.</p><button class="button" type="button">Retry loading</button>`, u.querySelector("button").addEventListener("click", () => c(i));
    });
  }
  const h = Tt(o, a, (i) => {
    var m;
    i !== l && ((m = s[l]) == null || m.call(s)), l = i, c(i);
  });
  return (i, m = !1) => {
    const u = Ae(t, i);
    u >= 0 ? h(u) : m && h(0);
  };
}
function Xa(e, t) {
  const [n, o, a] = ["benchmark", "paradigm", "task"].map((b) => e.querySelector(`[data-simulation="${b}"]`)), s = ie.map(({ id: b }) => e.querySelector(`#${b}`)), r = e.querySelector("#simulation-realtime"), l = Ua(r), c = ie.map(() => {
  }), h = ie.map(() => !1);
  let i;
  const m = (b, q, k) => {
    b.innerHTML = q.map((x) => `<option value="${x.value}">${x.label}</option>`).join(""), b.value = k;
  };
  function u(b) {
    if (h[b]) return;
    h[b] = !0;
    const { id: q, label: k } = ie[b], x = s[b], M = location.hash.slice(1).startsWith(q);
    Pt(x, q).then(({ stop: A }) => {
      c[b] = A, (i == null ? void 0 : i.id) !== q && A(), M && t();
    }).catch(() => {
      h[b] = !1, x.innerHTML = `<p role="status">The ${k} recording could not load.</p><button class="button" type="button">Retry loading</button>`, x.querySelector("button").addEventListener("click", () => u(b));
    });
  }
  function y(b, q) {
    var M;
    const k = ge.find((A) => A.id === b);
    if (m(n, Ya.map((A) => ({ value: A, label: A })), k.benchmark), m(o, Ct.filter((A) => ge.some((v) => v.benchmark === k.benchmark && v.paradigm === A)).map((A) => ({ value: A, label: A })), k.paradigm), m(a, ge.filter((A) => A.benchmark === k.benchmark && A.paradigm === k.paradigm).map((A) => ({ value: A.id, label: A.label })), k.id), (i == null ? void 0 : i.id) === b) return;
    if (i) {
      const A = ie.findIndex((v) => v.id === i.id);
      A >= 0 ? (M = c[A]) == null || M.call(c) : l.stop();
    }
    i = k;
    const x = ie.findIndex((A) => A.id === b);
    s.forEach((A, v) => {
      A.hidden = v !== x;
    }), r.hidden = x >= 0, x >= 0 ? u(x) : l.select(Lt.find((A) => A.id === b), q);
  }
  const f = (b, q) => (ge.find((k) => k.benchmark === b && k.paradigm === q) ?? ge.find((k) => k.benchmark === b)).id;
  return n.addEventListener("change", () => y(f(n.value, o.value), !0)), o.addEventListener("change", () => y(f(n.value, o.value), !0)), a.addEventListener("change", () => y(a.value, !0)), (b, q = !1) => {
    const k = Ae(ie, b);
    k >= 0 ? y(ie[k].id, !1) : q && y(ge[0].id, !1);
  };
}
function Tt(e, t, n) {
  function o(a) {
    t.forEach((s, r) => {
      s.hidden = r !== a;
    }), e.forEach((s, r) => {
      s.setAttribute("aria-selected", String(r === a)), s.tabIndex = r === a ? 0 : -1;
    }), n == null || n(a);
  }
  return e.forEach((a, s) => {
    function r(l) {
      o(l), history.replaceState(null, "", `#${t[l].id}`);
    }
    a.addEventListener("click", () => r(s)), a.addEventListener("keydown", (l) => {
      const c = l.key;
      if (!["ArrowRight", "ArrowLeft", "Home", "End"].includes(c)) return;
      l.preventDefault();
      const h = c === "Home" ? 0 : c === "End" ? e.length - 1 : (s + (c === "ArrowRight" ? 1 : -1) + e.length) % e.length;
      r(h), e[h].focus({ preventScroll: !0 });
    });
  }), o;
}
function Qa(e, t) {
  const n = _a(e, Xe, t), o = Xa(e, t);
  function a(s, r = !1) {
    const l = Object.keys(ht).find((h) => s === h || s.startsWith(h + "-")), c = Object.keys(Pe).find((h) => !ie.some((i) => i.id === h) && (s === h || h !== "libero" && s.startsWith(h + "-")));
    if (l || c) {
      s = l ? ht[l] : c != null && c.startsWith("libero") ? "libero-mug" : "robocasa-fridge", history.replaceState(null, "", "#" + s);
      const h = document.getElementById(s);
      requestAnimationFrame(() => h == null ? void 0 : h.scrollIntoView({ behavior: "instant" }));
    }
    n(s, r), o(s, r);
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
], en = [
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
], we = [
  { id: "figure-5", title: "Real world", group: "Platform", label: "Task", unit: "M", groups: en },
  { id: "table-1", title: "Simulation", group: "Suite", label: "Paradigm", unit: "k", groups: Ja }
];
function tn([e, t, n], o) {
  const a = o === 0, s = n ?? (a ? t - e : (t - e) / e * 100), r = a ? s : -s, l = s < 0 ? "−" : "+", c = s === 0 ? "" : `${l}${Math.abs(s).toFixed(2)}${a ? " pp" : "%"}`, h = (i, m) => m ? `<strong>${i.toFixed(2)}</strong>` : i.toFixed(2);
  return [
    `<td>${h(e, r <= 0)}</td>`,
    `<td class="result-skim">${h(t, r >= 0)}<span class="result-change${r < 0 ? " is-worse" : ""}">${c}</span></td>`
  ];
}
function ft({ id: e, group: t, label: n, unit: o, groups: a }, s) {
  const r = ["Success rate (%) ↑", `Input tokens (${o}) ↓`, "Latency (s) ↓"], l = s ? `
    <tr><th scope="col">${n}</th><th scope="col">Method</th>
      <th scope="col">Success<br>(%) ↑</th><th scope="col">Tokens<br>(${o}) ↓</th><th scope="col">Latency<br>(s) ↓</th></tr>` : `
    <tr><th scope="col" rowspan="2">${t}</th><th scope="col" rowspan="2">${n}</th>
      ${r.map((h) => `<th scope="colgroup" colspan="2">${h}</th>`).join("")}</tr>
    <tr>${r.map(() => '<th scope="col">Full History</th><th scope="col" class="result-skim">SKIM-Zero</th>').join("")}</tr>`, c = a.map(({ name: h, benchmark: i, results: m }, u) => {
    var b;
    const y = s ? [i, h].filter(Boolean).join(" · ") : i !== ((b = a[u - 1]) == null ? void 0 : b.benchmark) ? i : "", f = m.map(([q, ...k], x) => {
      const M = k.map(tn);
      return s ? `<tr${x ? ' class="result-break"' : ""}>
          <th scope="rowgroup" rowspan="2">${q}</th><th scope="row">Full History</th>
          ${M.map((A) => A[0]).join("")}</tr>
          <tr><th scope="row" class="result-skim">SKIM-Zero</th>${M.map((A) => A[1]).join("")}</tr>` : `<tr${u && !x && !y ? ' class="result-break"' : ""}>
        ${x ? "" : `<th scope="rowgroup" rowspan="${m.length}">${h}</th>`}
        <th scope="row">${q}</th>${M.flat().join("")}</tr>`;
    }).join("");
    return `<tbody>${y ? `<tr class="result-band"><th scope="rowgroup" colspan="${s ? 5 : 8}">${y}</th></tr>` : ""}${f}</tbody>`;
  }).join("");
  return `<table class="result-table ${s ? "compact" : "wide"}" aria-labelledby="${e}-tab">
    ${s ? "" : `<colgroup><col><col></colgroup>${r.map(() => '<colgroup><col class="result-full"><col></colgroup>').join("")}`}
    <thead>${l}</thead>${c}
  </table>`;
}
const an = `
  <section class="shell section section-tint" id="results" aria-labelledby="results-title">
    ${qe("results", "Results", "<em>SKIM-Zero</em> vs. Full History.")}
    <div class="results-view">
      <div class="experiment-tabs result-tabs" role="tablist" aria-label="Results">
        ${we.map(({ id: e, title: t }, n) => `<button id="${e}-tab" type="button" role="tab" aria-controls="${e}"
          aria-selected="${n === 0}" tabindex="${n ? -1 : 0}">${t}</button>`).join("")}
      </div>
      ${we.map((e, t) => `<div id="${e.id}" role="tabpanel" aria-labelledby="${e.id}-tab" tabindex="0"${t ? " hidden" : ""}>
        ${ft(e, !1)}${ft(e, !0)}
      </div>`).join("")}
    </div>
  </section>`;
function nn(e) {
  const t = we.map(({ id: a }) => e.querySelector(`#${a}-tab`)), n = we.map(({ id: a }) => e.querySelector(`#${a}`)), o = Tt(t, n);
  return (a) => {
    const s = a === "results" ? 0 : we.findIndex(({ id: r }) => r === a);
    s >= 0 && o(s);
  };
}
const Je = (e, t = 0, n = 1) => Math.max(t, Math.min(n, e)), on = (e) => {
  const t = Je(e);
  return t * t * (3 - 2 * t);
};
function sn(e) {
  var m;
  const t = matchMedia("(prefers-reduced-motion: reduce)"), n = /* @__PURE__ */ new Map();
  let o = 0, a = 0, s = 0;
  function r(u) {
    o = 0;
    const y = a ? Math.min(0.08, (u - a) / 1e3) : 0;
    if (a && u - a < 32 && !l()) {
      o = requestAnimationFrame(r);
      return;
    }
    a = u, l() || (s += y), n.forEach((f) => {
      f.visible && f.draw(s, l() ? 0 : y);
    }), !l() && [...n.values()].some((f) => f.visible) && (o = requestAnimationFrame(r));
  }
  function l() {
    return t.matches || document.hidden || !i;
  }
  function c() {
    o || (a = 0, o = requestAnimationFrame(r));
  }
  function h() {
    e.dataset.motion = l() ? "paused" : "running", c();
  }
  const i = typeof IntersectionObserver > "u" ? null : new IntersectionObserver((u) => {
    u.forEach((y) => {
      const f = n.get(y.target);
      f && (f.visible = y.isIntersecting);
    }), c();
  }, { rootMargin: "60px 0px" });
  return (m = t.addEventListener) == null || m.call(t, "change", h), document.addEventListener("visibilitychange", h), h(), {
    get reduced() {
      return t.matches || !i;
    },
    get paused() {
      return l();
    },
    refresh: c,
    watch(u, y) {
      n.set(u, { draw: y, visible: !i }), i == null || i.observe(u), y(s, 0);
    }
  };
}
function rn(e, t) {
  const n = (o) => {
    const a = Math.sin(o * 127.1 + 311.7) * 43758.5453;
    return a - Math.floor(a);
  };
  ["context", "results"].forEach((o) => {
    const a = e.querySelector(`#${o} .section-head`), s = document.createElement("canvas");
    s.width = 360, s.height = 240, s.className = "particle-glyph", s.setAttribute("aria-hidden", "true"), a.append(s), a.classList.add("has-glyph");
    const r = document.createElement("canvas");
    r.width = 60, r.height = 40;
    const l = r.getContext("2d");
    l.strokeStyle = "#fff", l.fillStyle = "#fff", l.lineWidth = 2, [10, 23, 36, 49].forEach((y, f) => l.fillRect(y, 32 - (f + 1) * 6, 6, (f + 1) * 6)), l.fillRect(7, 34, 50, 1);
    const c = l.getImageData(0, 0, 60, 40).data, h = [];
    for (let y = 0; y < 40; y++) for (let f = 0; f < 60; f++) {
      if (c[(y * 60 + f) * 4 + 3] < 100) continue;
      const b = y * 60 + f, q = Math.sqrt(-2 * Math.log(Math.max(1e-4, n(b + 1)))) * 90, k = n(b + 2) * Math.PI * 2;
      h.push({ x: f * 6, y: y * 6, x0: 180 + Math.cos(k) * q, y0: 120 + Math.sin(k) * q, delay: n(b + 3) * 0.24 });
    }
    const i = s.getContext("2d"), m = getComputedStyle(a).getPropertyValue("--ink").trim() || "#eef0ff";
    let u = 0;
    t.watch(a, (y, f) => {
      const b = s.getBoundingClientRect().top, q = t.reduced ? 1 : Je((innerHeight * 0.95 - b) / Math.max(1, innerHeight * 0.6));
      u += (q - u) * (f ? 1 - Math.exp(-f / 0.14) : 1), i.clearRect(0, 0, 360, 240), i.fillStyle = m;
      for (let k = 0; k < 180; k++) {
        const x = n(k + Math.floor(y * 2) * 53);
        x < 0.65 || (i.globalAlpha = (0.08 + x * 0.1) * (1 - u * 0.6), i.fillRect(Math.floor(n(k) * 60) * 6, Math.floor(n(k + 9) * 40) * 6, 3, 3));
      }
      h.forEach((k, x) => {
        const M = on((u - k.delay) / (1 - k.delay)), A = k.x0 + (k.x - k.x0) * M, v = k.y0 + (k.y - k.y0) * M;
        i.fillStyle = x % 11 === 0 ? "#0f9d87" : m, i.globalAlpha = 0.35 + M * 0.6, i.fillRect(A, v, 1.5 + M * 2, 1.5 + M * 2), M > 0 && M < 0.95 && (i.strokeStyle = "#0f9d87", i.globalAlpha = 0.1 * Math.sin(M * Math.PI), i.beginPath(), i.moveTo(k.x0, k.y0), i.lineTo(A, v), i.stroke());
      }), i.globalAlpha = 1, s.dataset.progress = u.toFixed(2);
    });
  });
}
function ln(e, t) {
  if (typeof IntersectionObserver > "u") return;
  const n = new IntersectionObserver((o) => o.forEach((a) => {
    a.isIntersecting && (a.target.classList.add("is-revealed"), n.unobserve(a.target), a.target.matches(".results") && a.target.querySelectorAll("dd").forEach((s) => {
      const r = s.textContent, l = r.match(/^([−+]?)(\d+(?:\.\d+)?)(.*)$/);
      if (!l || r.includes("→") || t.reduced || t.paused) return;
      const c = performance.now(), h = l[2].includes(".") ? 1 : 0;
      function i(m) {
        const u = t.paused ? 1 : Je((m - c) / 1100);
        s.textContent = l[1] + (Number(l[2]) * (1 - Math.pow(1 - u, 3))).toFixed(h) + l[3], u < 1 ? requestAnimationFrame(i) : s.textContent = r;
      }
      requestAnimationFrame(i);
    }));
  }), { threshold: 0.16 });
  e.querySelectorAll(".section-head h2, .results").forEach((o) => {
    if (o.matches("h2")) {
      const a = document.createElement("span");
      a.className = "reveal-line";
      const s = document.createElement("span");
      s.append(...o.childNodes), a.append(s), o.append(a);
    }
    o.classList.add("scroll-reveal"), n.observe(o);
  });
}
function cn(e) {
  const t = sn(e);
  rn(e, t), ln(e, t);
}
function dn(e) {
  if (typeof IntersectionObserver > "u" || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const t = [
    [".method-film", "rise"],
    [".experiment-workspace", "rise"],
    [".simulation-results", "rise"],
    [".paper-results", "rise"],
    [".citation", "rise"],
    [".footer", "rise"]
  ], n = new IntersectionObserver((o) => o.forEach((a) => {
    a.isIntersecting && (a.target.classList.add("is-in"), n.unobserve(a.target));
  }), { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });
  for (const [o, a] of t)
    e.querySelectorAll(o).forEach((s, r) => {
      var l;
      s.getBoundingClientRect().top < innerHeight || (s.classList.add("enter", `enter-${a}`), (l = s.parentElement) != null && l.classList.contains("grid") && s.style.setProperty("--enter-delay", `${r * 90}ms`), n.observe(s));
    });
}
const oe = document.querySelector("#app");
if (!oe) throw new Error("Missing #app root element.");
const un = {
  tokens: { label: "Input tokens", values: [20.1, 4.3], unit: "M", reduction: "78.6%" },
  latency: { label: "Latency", values: [81.7, 20.2], unit: " min", reduction: "75.3%" }
};
oe.innerHTML = `
  <section class="shell section" id="glance" aria-labelledby="glance-title">
    ${qe("glance", "At a Glance", "From multimodal history to a <em>compact decision state.</em>")}
    ${da}
  </section>
  <section class="shell section section-tint" id="method" aria-labelledby="method-title">
    ${qe("method", "Method", "How SKIM <em>scores and selects</em> records.")}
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
  ${an}
  <section class="shell section citation" id="citation" aria-labelledby="citation-title">
    <h2 id="citation-title">BibTeX</h2>
    <p>Camera-ready citation pending.</p>
  </section>
  <footer class="shell footer"><a class="wordmark" href="#top">SKIM<span>.</span></a><a href="#top">Back to top ↑</a></footer>
`;
cn(oe);
ha();
pa(oe);
Vt(oe);
dn(oe);
const pn = oe.querySelector("#comparison");
function It(e) {
  const { label: t, values: n, unit: o, reduction: a } = un[e];
  pn.innerHTML = `
    <p class="chart-summary"><strong>${a} lower</strong> <span>${t.toLowerCase()} with SKIM</span></p>
    ${n.map((s, r) => `
      <div class="bar-row">
        <span>${r === 0 ? "Full History" : "SKIM"}</span><strong>${s.toFixed(1)}${o}</strong>
        <div class="track" aria-hidden="true"><div class="bar ${r === 1 ? "skim-bar" : ""}" style="width:${s / Math.max(...n) * 100}%"></div></div>
      </div>`).join("")}`;
}
const gt = oe.querySelectorAll("[data-metric]");
gt.forEach((e) => e.addEventListener("click", () => {
  gt.forEach((t) => t.setAttribute("aria-pressed", String(t === e))), It(e.dataset.metric === "latency" ? "latency" : "tokens");
}));
const hn = Qa(oe, et), mn = nn(oe);
It("tokens");
function et() {
  var o, a;
  const e = location.hash.slice(1);
  hn(e), mn(e);
  const t = document.getElementById(e);
  if (!t || !(oe != null && oe.contains(t))) return;
  const n = t.closest(".replay-information-dialog");
  n && !n.open && ((a = (o = n.parentElement) == null ? void 0 : o.querySelector("[data-information-open]")) == null || a.click());
  for (let s = t.parentElement; s && s !== oe; s = s.parentElement)
    s instanceof HTMLDetailsElement && (s.open = !0);
  requestAnimationFrame(() => t.scrollIntoView({ behavior: "instant" }));
}
et();
window.addEventListener("hashchange", et);
