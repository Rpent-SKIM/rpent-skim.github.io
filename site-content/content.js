const Ct = (t) => Math.round((t - 43.9) * 60), ye = (t) => Math.floor(t / 60) + ":" + String(Math.floor(t % 60)).padStart(2, "0"), It = [
  { at: 43.9, label: "History" },
  { at: 61.2, label: "Score" },
  { at: 74, label: "Select" },
  { at: 84.8, label: "Render" },
  { at: 96.7, label: "Retention" },
  { at: 104.4, label: "Feedback" }
], ve = `
  <div class="method-film" data-method-film>
    <div class="mf-chapters" role="group" aria-label="Animation chapters">
      ${It.map(({ at: t, label: e }, a) => `<button type="button" data-film-chapter="${a}" title="${e} · ${ye(Ct(t) / 60)}"><span>0${a + 1}</span>${e}</button>`).join("")}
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
function ke(t) {
  var I;
  const e = t.querySelector("[data-method-film]"), a = ($) => e.querySelector($), o = a(".mf-window"), n = a("video"), r = [...e.querySelectorAll("[data-film-chapter]")], s = matchMedia("(prefers-reduced-motion: reduce)"), i = (I = navigator.connection) == null ? void 0 : I.saveData;
  let u = -1, d = 0, c = null, f = !1, h = !s.matches && !i;
  const v = ($, H, T) => Math.max(H, Math.min($, T)), p = () => c ?? v(Math.floor(n.currentTime * 60 + 1e-3), 0, 4135);
  function y() {
    const $ = p(), H = It.reduce((T, B, D) => $ >= Ct(B.at) ? D : T, 0);
    u !== H && (u = H, r.forEach((T, B) => B === u ? T.setAttribute("aria-current", "step") : T.removeAttribute("aria-current")));
  }
  function w() {
    cancelAnimationFrame(d);
    const $ = () => {
      y(), n.paused || (d = requestAnimationFrame($));
    };
    $();
  }
  function M($) {
    c = v(Math.round($), 0, 4135), n.readyState >= 1 ? (n.currentTime = c / 60, c = null) : n.preload === "none" && (n.preload = "auto", n.load()), y();
  }
  async function A() {
    n.ended && M(0), h = !1;
    try {
      await n.play();
    } catch {
      w();
    }
  }
  n.addEventListener("loadedmetadata", () => {
    c !== null && M(c), a(".mf-error").hidden = !0;
  }), n.addEventListener("error", () => {
    a(".mf-error").hidden = !1;
  });
  for (const $ of ["play", "pause", "ended"]) n.addEventListener($, w);
  n.addEventListener("seeked", y), r.forEach(($, H) => $.onclick = () => {
    M(Ct(It[H].at)), A();
  });
  function E() {
    document.hidden || !f ? n.paused || (h = !0, n.pause()) : h && A();
  }
  "IntersectionObserver" in window && (new IntersectionObserver(([$]) => {
    f = $.intersectionRatio >= 0.5 || $.intersectionRect.height >= innerHeight * 0.65, E();
  }, { threshold: [0, 0.25, 0.5, 0.75, 1] }).observe(o), document.addEventListener("visibilitychange", E)), w();
}
const te = "./assets/method-source/", S = {
  presentation: "http://schemas.openxmlformats.org/presentationml/2006/main",
  drawing: "http://schemas.openxmlformats.org/drawingml/2006/main",
  relationships: "http://schemas.openxmlformats.org/officeDocument/2006/relationships",
  packageRelationships: "http://schemas.openxmlformats.org/package/2006/relationships",
  chart: "http://schemas.openxmlformats.org/drawingml/2006/chart"
}, Q = (t) => t / 12700, $e = "http://www.w3.org/2000/svg", ct = {};
function K(t, e = {}) {
  const a = document.createElementNS($e, t);
  for (const [o, n] of Object.entries(e)) a.setAttribute(o, String(n));
  return a;
}
function N(t, e, a) {
  if (!t) return null;
  for (const o of Array.from(t.children))
    if (o.namespaceURI === e && o.localName === a) return o;
  return null;
}
function Y(t, e, a) {
  return (t == null ? void 0 : t.getElementsByTagNameNS(e, a).item(0)) ?? null;
}
function z(t, e, a = 0) {
  const o = t == null ? void 0 : t.getAttribute(e);
  if (o == null || o === "") return a;
  const n = Number(o);
  return Number.isFinite(n) ? n : a;
}
function we(t) {
  return Array.from(t.children).filter((e) => e.namespaceURI === S.presentation);
}
function xe(t, e) {
  let a = null;
  if (e === "group") a = N(t, S.presentation, "grpSpPr");
  else {
    if (e === "frame") return N(t, S.presentation, "xfrm");
    a = N(t, S.presentation, "spPr");
  }
  return N(a, S.drawing, "xfrm");
}
function Se(t) {
  const e = N(t, S.drawing, "off") ?? N(t, S.presentation, "off"), a = N(t, S.drawing, "ext") ?? N(t, S.presentation, "ext");
  return {
    x: Q(z(e, "x")),
    y: Q(z(e, "y")),
    width: Q(z(a, "cx")),
    height: Q(z(a, "cy"))
  };
}
function Me(t) {
  const e = N(t, S.presentation, {
    sp: "nvSpPr",
    pic: "nvPicPr",
    cxnSp: "nvCxnSpPr",
    grpSp: "nvGrpSpPr",
    graphicFrame: "nvGraphicFramePr"
  }[t.localName] ?? "nvSpPr");
  return N(e, S.presentation, "cNvPr");
}
function Ae(t) {
  const e = Y(t, S.drawing, "clrScheme");
  for (const a of Array.from((e == null ? void 0 : e.children) ?? [])) {
    const o = a.firstElementChild;
    ct[a.localName] = (o == null ? void 0 : o.getAttribute("lastClr")) || (o == null ? void 0 : o.getAttribute("val")) || "000000";
  }
  Object.assign(ct, { tx1: ct.dk1, tx2: ct.dk2, bg1: ct.lt1, bg2: ct.lt2 });
}
function Ot(t) {
  const e = (t == null ? void 0 : t.getAttribute("val")) ?? "", a = ((t == null ? void 0 : t.localName) === "schemeClr" ? ct[e] : e) || "000000", o = [0, 2, 4].map((d) => parseInt(a.slice(d, d + 2), 16) / 255), n = (d, c) => z(N(t, S.drawing, d), "val", c * 1e5) / 1e5, r = (Math.min(...o) + Math.max(...o)) / 2, s = Math.max(0, Math.min(1, r * n("lumMod", 1) + n("lumOff", 0))), i = Math.min(s, 1 - s) / (Math.min(r, 1 - r) || 1);
  return { color: "#" + o.map((d) => {
    const c = Number.isFinite(d) ? s + i * (d - r) : 0;
    return Math.round(255 * Math.max(0, Math.min(1, c))).toString(16).padStart(2, "0");
  }).join(""), opacity: n("alpha", 1) };
}
function lt(t) {
  const e = N(t, S.drawing, "solidFill");
  if (!e) return null;
  const a = Array.from(e.children).find((o) => o.namespaceURI === S.drawing) ?? null;
  return Ot(a);
}
function Nt(t, e, a) {
  var i;
  const o = { fill: "none", stroke: "none" };
  if (!t) return o;
  const n = lt(t);
  n && (o.fill = n.color, n.opacity < 1 && (o["fill-opacity"] = String(n.opacity)));
  const r = N(t, S.drawing, "gradFill");
  if (r) {
    const u = `ppt-gradient-${a}`, d = N(r, S.drawing, "lin"), c = z(d, "ang") / 6e4 * Math.PI / 180, f = Math.cos(c) * 0.5, h = Math.sin(c) * 0.5, v = K("linearGradient", {
      id: u,
      x1: `${50 - f * 100}%`,
      y1: `${50 - h * 100}%`,
      x2: `${50 + f * 100}%`,
      y2: `${50 + h * 100}%`
    }), p = N(r, S.drawing, "gsLst");
    for (const y of Array.from((p == null ? void 0 : p.children) ?? []).sort((w, M) => z(w, "pos") - z(M, "pos"))) {
      const w = z(y, "pos") / 1e3, M = Array.from(y.children).find((E) => E.namespaceURI === S.drawing) ?? null, A = Ot(M);
      v.append(K("stop", { offset: `${w}%`, "stop-color": A.color, "stop-opacity": A.opacity }));
    }
    e.append(v), o.fill = `url(#${u})`;
  }
  const s = N(t, S.drawing, "ln");
  if (s) {
    const u = N(s, S.drawing, "noFill"), d = Y(t.parentElement, S.drawing, "lnRef"), c = lt(s) ?? (!u && d && Ot(d.firstElementChild));
    if (c) {
      o.stroke = c.color, o["stroke-width"] = String(Q(z(s, "w", 9525))), o["stroke-linecap"] = s.getAttribute("cap") === "rnd" ? "round" : "butt", o["stroke-linejoin"] = "round", c.opacity < 1 && (o["stroke-opacity"] = String(c.opacity));
      const f = (i = N(s, S.drawing, "prstDash")) == null ? void 0 : i.getAttribute("val");
      if (f && f !== "solid") {
        const h = Number(o["stroke-width"]);
        o["stroke-dasharray"] = f === "sysDash" ? `${3 * h} ${h}` : `${4 * h} ${3 * h}`;
      }
    } else u && (o.stroke = "none");
  }
  return o;
}
function ee(t, e, a, o, n) {
  const r = (H, T, B) => {
    const D = n * H, P = e + n * (T - e);
    return [D, P, 2 * (1 - n) * D + n * n * (t - o), P * (1 - n) + n * (T + n * (B - T))];
  }, [s, i, u, d] = r(0.24 * t, 0.16 * a, a / 2), [c, f, h, v] = r(0.31 * t, 1.14 * a, 1.5 * a), p = Math.atan2((a - e) * (1 - n), 0.275 * t * (1 - n) + (t - o - 0.275 * t) * n), y = Math.cos(p), w = Math.sin(p), M = Math.sqrt(n), A = o * Math.tan(Math.PI / 30), E = (u + h) / 2, I = (d + v) / 2 + A * n, $ = (a + A) * M;
  return `M0 ${e} Q${s} ${i} ${u} ${d} L${E + w * $} ${I - y * $} ${E + y * o * M} ${I + w * o * M} ${E - w * $} ${I + y * $} ${h} ${v} Q${c} ${f} 0 ${e}Z`;
}
function Ee(t, e, a) {
  const o = N(N(t, S.presentation, "spPr"), S.drawing, "prstGeom"), n = (o == null ? void 0 : o.getAttribute("prst")) ?? "rect", { width: r, height: s } = e, i = Math.min(r, s), u = (c, f) => {
    var v, p;
    const h = Array.from(((v = N(o, S.drawing, "avLst")) == null ? void 0 : v.children) ?? []).find((y) => y.getAttribute("name") === c);
    return h ? Number((p = h.getAttribute("fmla")) == null ? void 0 : p.split(" ")[1]) / 1e5 : f;
  }, d = (c) => K("path", { d: c, ...a });
  if (n === "line") return K("line", { x1: 0, y1: 0, x2: r, y2: s, ...a });
  if (n === "ellipse") return K("ellipse", { cx: r / 2, cy: s / 2, rx: r / 2, ry: s / 2, ...a });
  if (n === "downArrow") {
    const c = r * (1 - u("adj1", 0.5)) / 2, f = Math.max(0, s - i * u("adj2", 0.5));
    return d(`M${c} 0 H${r - c} V${f} H${r} L${r / 2} ${s} 0 ${f} H${c}Z`);
  }
  if (n === "plus") {
    const c = i * u("adj", 0.25);
    return d(`M${c} 0H${r - c}V${c}H${r}V${s - c}H${r - c}V${s}H${c}V${s - c}H0V${c}H${c}Z`);
  }
  if (n === "swooshArrow") {
    const c = i * u("adj1", 0.25), f = i * u("adj2", 0.25), h = d(ee(r, s, c, f, 1));
    return h.setAttribute("data-swoosh", [r, s, c, f].join(" ")), h;
  }
  if (n === "round2SameRect") {
    const c = i * u("adj1", 0.16667);
    return d(`M0 ${s}V${c}A${c} ${c} 0 0 1 ${c} 0H${r - c}A${c} ${c} 0 0 1 ${r} ${c}V${s}Z`);
  }
  return K("rect", { width: r, height: s, rx: n === "roundRect" ? i * u("adj", 0.16667) : 0, ...a });
}
function qe(t, e) {
  const a = z(t, "rot") / 6e4, o = (t == null ? void 0 : t.getAttribute("flipH")) === "1" ? -1 : 1, n = (t == null ? void 0 : t.getAttribute("flipV")) === "1" ? -1 : 1, r = e.width / 2, s = e.height / 2;
  return `translate(${e.x} ${e.y}) translate(${r} ${s}) rotate(${a}) scale(${o} ${n}) translate(${-r} ${-s})`;
}
function Pe(t, e) {
  const a = N(t, S.drawing, "chOff"), o = N(t, S.drawing, "chExt"), n = o && Q(z(o, "cx")) ? e.width / Q(z(o, "cx")) : 1, r = o && Q(z(o, "cy")) ? e.height / Q(z(o, "cy")) : 1, s = z(t, "rot") / 6e4, i = (t == null ? void 0 : t.getAttribute("flipH")) === "1" ? -1 : 1, u = (t == null ? void 0 : t.getAttribute("flipV")) === "1" ? -1 : 1, d = e.width / 2, c = e.height / 2;
  return `translate(${e.x} ${e.y}) translate(${d} ${c}) rotate(${s}) scale(${i} ${u}) translate(${-d} ${-c}) scale(${n} ${r}) translate(${-Q(z(a, "x"))} ${-Q(z(a, "y"))})`;
}
function Re({ x: t, y: e, width: a, height: o }, n) {
  const r = t + a / 2, s = e + o / 2;
  return ["572", "546", "749", "570", "4", "3"].includes(n) ? "paper" : r < 390 ? "task" : s > 730 ? r < 1464 ? "request" : "agent" : r > 1464 ? "cost" : r < 761 ? s < 395 ? "early-history" : "early-selection" : s < 395 ? "late-history" : "late-selection";
}
function ne(t, e) {
  const a = N(N(t, S.drawing, "effectLst"), S.drawing, "outerShdw");
  if (!a) return "";
  const o = Q(z(a, "blurRad")) / 2, n = Q(z(a, "dist")), r = z(a, "dir"), s = r / 6e4 * Math.PI / 180, i = z(Y(a, S.drawing, "alpha"), "val", 4e4) / 1e5, u = "ppt-shadow-" + [o, n, r, i].join("-").replaceAll(".", "_");
  if (!e.querySelector("#" + u)) {
    const d = K("filter", {
      id: u,
      x: "-36%",
      y: "-65%",
      width: "172%",
      height: "230%",
      "color-interpolation-filters": "sRGB"
    });
    d.append(K("feDropShadow", {
      dx: n * Math.cos(s),
      dy: n * Math.sin(s),
      stdDeviation: o,
      "flood-color": "#000",
      "flood-opacity": i
    })), e.append(d);
  }
  return "url(#" + u + ")";
}
const ae = '"Comic Sans MS", "Chalkboard SE", "Comic Neue", "Trebuchet MS", sans-serif', Le = {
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
function wt(t, e = t.value) {
  return Array.from(e).reduce((a, o) => {
    var n;
    return a + (((n = Le[o]) == null ? void 0 : n[t.bold ? 1 : 0]) ?? 540);
  }, 0) * t.size / 1e3;
}
function Ce(t, e) {
  const a = [[]];
  let o = 0;
  for (const n of t) {
    const r = Number.isFinite(e) ? n.value.split(new RegExp("(?<=\\s|-)", "u")) : [n.value];
    for (const s of r) {
      o && o + wt(n, s.trimEnd()) > e + 0.4 && s.trim() && (a.push([]), o = 0);
      const i = a.at(-1), u = i.at(-1);
      u && u.bold === n.bold && u.size === n.size && u.color === n.color && u.shadow === n.shadow ? u.value += s : i.push({ ...n, value: s }), o += wt(n, s);
    }
  }
  return a.filter((n) => n.length);
}
function Ie(t, e, a, o, n, r) {
  var E, I, $, H;
  const s = N(t, S.presentation, "txBody");
  if (!s || !Y(s, S.drawing, "t")) return;
  const i = N(s, S.drawing, "bodyPr"), u = N(s, S.drawing, "lstStyle"), d = N(u, S.drawing, "lvl1pPr") ?? N(u, S.drawing, "defPPr"), c = ((E = Y(t, S.drawing, "prstGeom")) == null ? void 0 : E.getAttribute("prst")) === "ellipse", f = K("g", { class: "method-source-text", transform: `scale(${1 / n} ${1 / r})` }), h = a.width * n, v = a.height * r, p = Q(z(i, "lIns", 91440)), y = Q(z(i, "rIns", 91440)), w = Q(z(i, "tIns", 45720)), M = (i == null ? void 0 : i.getAttribute("wrap")) === "square" ? h - p - y : 1 / 0;
  let A = w;
  for (const T of Array.from(s.children).filter((B) => B.localName === "p")) {
    const B = N(T, S.drawing, "pPr"), D = N(B, S.drawing, "defRPr") ?? N(d, S.drawing, "defRPr"), P = (B == null ? void 0 : B.getAttribute("algn")) ?? (d == null ? void 0 : d.getAttribute("algn")) ?? "l", L = z(Y(N(B, S.drawing, "lnSpc"), S.drawing, "spcPct"), "val", 1e5) / 1e5, x = [[]];
    for (const b of Array.from(T.children)) {
      if (b.localName === "br") {
        x.push([]);
        continue;
      }
      const q = (I = N(b, S.drawing, "t")) == null ? void 0 : I.textContent;
      if (!q) continue;
      const l = N(b, S.drawing, "rPr"), g = {
        value: q,
        size: z(l, "sz", z(D, "sz", 1880)) / 100,
        bold: ((l == null ? void 0 : l.getAttribute("b")) ?? (D == null ? void 0 : D.getAttribute("b"))) === "1",
        color: (($ = lt(l)) == null ? void 0 : $.color) ?? ((H = lt(D)) == null ? void 0 : H.color) ?? (c ? "#fff" : "#000"),
        shadow: ne(l, o)
      }, k = x.at(-1).at(-1);
      k && k.size === g.size && k.bold === g.bold && k.color === g.color && k.shadow === g.shadow ? k.value += q : x.at(-1).push(g);
    }
    for (const b of x.flatMap((q) => Ce(q, M))) {
      const q = Math.max(...b.map((m) => m.size)), l = q * 1.2 * L, g = b.reduce((m, F) => m + wt(F), 0);
      let k = P === "ctr" ? (h - g) / 2 : P === "r" ? h - y - g : p;
      const R = c ? v / 2 + q * 0.345 : A + q * (0.955 + (L - 1) * 0.72);
      for (const m of b) {
        const F = wt(m);
        if (m.value.trim()) {
          const C = K("text", {
            x: k,
            y: R,
            "font-family": ae,
            "font-size": m.size,
            "font-weight": m.bold ? "bold" : "normal",
            "xml:space": "preserve",
            fill: m.color,
            textLength: F,
            lengthAdjust: "spacingAndGlyphs"
          });
          m.shadow && C.setAttribute("filter", m.shadow), C.textContent = m.value, f.append(C);
        }
        k += F;
      }
      A += l;
    }
  }
  e.append(f);
}
function Oe(t, e, a, o, n) {
  var I, $, H;
  const r = Y(e, S.drawing, "blip"), s = (r == null ? void 0 : r.getAttributeNS(S.relationships, "embed")) ?? ((I = e.getElementsByTagNameNS("*", "svgBlip")[0]) == null ? void 0 : I.getAttributeNS(S.relationships, "embed")), i = ($ = t.relationships.get(s ?? "")) == null ? void 0 : $.split("/").at(-1);
  if (!i) throw new Error("Missing slide image " + n);
  const u = N(e, S.presentation, "spPr"), d = (H = Y(u, S.drawing, "camera")) == null ? void 0 : H.getAttribute("prst"), c = K("g", { class: "method-photo" }), { width: f, height: h } = o;
  if (d === "isometricRightUp") {
    const T = Math.SQRT1_2, B = Math.sqrt(1 / 6), D = Math.sqrt(2 / 3);
    c.dataset.projection = d, c.setAttribute(
      "transform",
      `matrix(${T} ${-B} 0 ${D} ${f * (1 - T) / 2} ${(h * (1 - D) + f * B) / 2})`
    );
  }
  const v = Y(e, S.drawing, "srcRect"), p = (T) => z(v, T) / 1e5, y = f / (1 - p("l") - p("r")), w = h / (1 - p("t") - p("b")), M = z(N(r, S.drawing, "alphaModFix"), "amt", 1e5) / 1e5, A = K("image", {
    href: te + "media/" + i,
    preserveAspectRatio: "none",
    x: -y * p("l"),
    y: -w * p("t"),
    width: y,
    height: w,
    opacity: M
  });
  if (v) {
    const T = K("clipPath", { id: "ppt-crop-" + n });
    T.append(K("rect", { width: f, height: h })), t.defs.append(T), A.setAttribute("clip-path", "url(#ppt-crop-" + n + ")");
  }
  const E = Nt(u, t.defs, n);
  E.fill !== "none" && c.append(K("rect", { width: f, height: h, fill: E.fill })), c.append(A), E.stroke !== "none" && c.append(K("rect", { width: f, height: h, ...E, fill: "none", class: "method-photo-edge" })), a.append(c), t.pictures.set(n, { ...o, group: a, projection: c, image: A });
}
function Te(t, e, a, o, n) {
  const r = N(t, S.presentation, "spPr"), s = Nt(r, e.defs, n), i = Y(r, S.drawing, "tailEnd");
  let u = 0;
  if ((i == null ? void 0 : i.getAttribute("type")) === "triangle") {
    u = 3 * Number(s["stroke-width"]);
    const c = K("marker", {
      id: "ppt-tip-" + n,
      markerWidth: 3,
      markerHeight: 3,
      refX: 0,
      refY: 1.5,
      orient: "auto"
    });
    c.append(K("path", { d: "M0 0L3 1.5L0 3Z", fill: s.stroke })), e.defs.append(c), s["marker-end"] = "url(#ppt-tip-" + n + ")";
  }
  const d = 1 - u / Math.max(1, Math.hypot(o.width, o.height));
  a.append(K("line", { x1: 0, y1: 0, x2: o.width * d, y2: o.height * d, ...s }));
}
function Fe(t, e, a, o) {
  var D, P, L, x;
  const n = (D = Y(t, S.chart, "chart")) == null ? void 0 : D.getAttributeNS(S.relationships, "id"), r = (P = e.relationships.get(n ?? "")) == null ? void 0 : P.split("/").at(-1), s = e.charts.get(r ?? "");
  if (!s) throw new Error("Missing chart data");
  const i = Y(s, S.chart, "ser"), u = Array.from(N(i, S.chart, "val").getElementsByTagNameNS(S.chart, "v"), (b) => Number(b.textContent)), d = Array.from(i.getElementsByTagNameNS(S.chart, "dPt"), (b) => {
    var q;
    return ((q = lt(N(b, S.chart, "spPr"))) == null ? void 0 : q.color) ?? "#a9cdeb";
  }), c = Math.max(...u) < 30 ? 5 : 20, f = Math.ceil(Math.max(...u) / c) * c, h = z(Y(s, S.chart, "gapWidth"), "val") / 100, v = Y(s, S.chart, "manualLayout"), p = (b) => z(N(v, S.chart, b), "val"), y = 33.3, w = o.height * p("y"), M = o.height * p("h"), A = Math.min(o.width * p("w"), o.width - y - 1.8), E = A / u.length, I = E / (1 + h), $ = Y(s, S.chart, "valAx"), H = Y(N($, S.chart, "majorGridlines"), S.drawing, "ln"), T = Y($, S.drawing, "defRPr"), B = z(T, "sz", 1400) / 100;
  for (let b = 0; b <= f; b += c) {
    const q = w + M * (1 - b / f);
    a.append(K("line", {
      x1: y,
      x2: y + A,
      y1: q,
      y2: q,
      stroke: ((L = lt(H)) == null ? void 0 : L.color) ?? "#d9d9d9",
      "stroke-width": Q(z(H, "w", 9525))
    }));
    const l = K("text", {
      x: y - 14,
      y: q + B * 0.32,
      "text-anchor": "end",
      fill: ((x = lt(T)) == null ? void 0 : x.color) ?? "#595959",
      "font-size": B,
      "font-family": ae
    });
    l.textContent = String(b), a.append(l);
  }
  u.forEach((b, q) => {
    const l = M * b / f;
    a.append(K("rect", {
      class: "method-bar",
      "data-value": b,
      fill: d[q],
      x: y + (q + 0.5) * E - I / 2,
      y: w + M - l,
      width: I,
      height: l
    }));
  });
}
function oe(t, e, a, o, n = 1, r = 1) {
  for (const s of we(t)) {
    const i = s.localName;
    if (!["sp", "pic", "cxnSp", "grpSp", "graphicFrame"].includes(i)) continue;
    const u = Me(s), d = u.getAttribute("id"), c = i === "grpSp", f = xe(s, c ? "group" : i === "graphicFrame" ? "frame" : "shape"), h = Se(f), v = o ?? Re(h, d), p = K("g", {
      "data-source-id": d,
      "data-source-type": i,
      "data-source-name": u.getAttribute("name") || i,
      "data-region": v,
      transform: c ? Pe(f, h) : qe(f, h)
    }), y = N(s, S.presentation, "spPr"), w = ne(y, a.defs);
    if (w && p.setAttribute("filter", w), c) {
      const M = N(f, S.drawing, "chExt");
      oe(s, p, a, v, n * h.width / Q(z(M, "cx")), r * h.height / Q(z(M, "cy")));
    } else if (i === "pic") Oe(a, s, p, h, d);
    else if (i === "graphicFrame") Fe(s, a, p, h);
    else if (i === "cxnSp") Te(s, a, p, h, d);
    else {
      const M = Nt(y, a.defs, d);
      (M.fill !== "none" || M.stroke !== "none") && p.append(Ee(s, h, M)), Ie(s, p, h, a.defs, n, r);
    }
    e.append(p);
  }
}
function He(t) {
  const e = /* @__PURE__ */ new Map();
  for (const a of Array.from(t.getElementsByTagNameNS(S.packageRelationships, "Relationship"))) {
    const o = a.getAttribute("Id"), n = a.getAttribute("Target");
    o && n && e.set(o, n);
  }
  return e;
}
function Be(t) {
  const e = new DOMParser().parseFromString(t, "application/xml");
  if (e.getElementsByTagName("parsererror").length) throw new Error("The PowerPoint source XML could not be read.");
  return e;
}
async function Ne(t) {
  const e = await fetch(t);
  if (!e.ok) throw new Error(`Could not load ${t} (${e.status}).`);
  return e.text();
}
async function je(t) {
  const [e, a, o, n, r, s] = await Promise.all([
    "slides/slide1.xml",
    "slides/_rels/slide1.xml.rels",
    "presentation.xml",
    "theme/theme1.xml",
    "charts/chart1.xml",
    "charts/chart2.xml"
  ].map((w) => Ne(te + w).then(Be)));
  Ae(n);
  const i = Y(o, S.presentation, "sldSz"), u = Q(z(i, "cx")), d = Q(z(i, "cy")), c = {
    relationships: He(a),
    pictures: /* @__PURE__ */ new Map(),
    defs: K("defs"),
    charts: /* @__PURE__ */ new Map([["chart1.xml", r], ["chart2.xml", s]])
  }, f = Y(e, S.presentation, "spTree");
  if (!f || !u || !d) throw new Error("Invalid PowerPoint slide");
  t.setAttribute("viewBox", `0 0 ${u} ${d}`), t.setAttribute("width", String(u)), t.setAttribute("height", String(d));
  const h = K("g", { class: "method-slide" });
  oe(f, h, c);
  const v = K("clipPath", { id: "method-window" }), p = K("rect", { width: u, height: d });
  v.append(p), c.defs.append(v);
  const y = K("g", { "clip-path": "url(#method-window)" });
  return y.append(h), t.replaceChildren(c.defs, y), { width: u, height: d, layer: h, crop: p, pictures: c.pictures };
}
const tt = 0.55, X = 8.85, J = 10.25, ot = 18.55, Et = ot + 1.76, rt = 23, re = [["Overview", 0], ["Early", tt + 0.35], ["Late", J + 0.35], ["Cost", ot + 0.38]], se = "M3 1.5 14 8 3 14.5Z", Ve = "M3 2h3.5v12H3zM9.5 2H13v12H9.5z", ie = "M9 4H4V9M15 4H20V9M4 15V20H9M20 15V20H15", ze = "M5 5L19 19M5 19L19 5", De = `
  <div class="method-figure" id="method-figure">
    <figure class="method-reader" aria-label="SKIM framework">
      <p class="method-loading" role="status">Loading figure…</p>
      <svg class="method-scene" role="img" aria-label="Early and late in the task, SKIM selects images, text, actions and memories. A stable prefix, selected history and the current observation go to the agent for its next action. The charts compare input tokens and latency." focusable="false"></svg>
      <figcaption class="method-toolbar">
        <button type="button" data-figure-play disabled>
          <svg aria-hidden="true" viewBox="0 0 16 16"><path d="${se}"/></svg><span>Play</span>
        </button>
        <div class="chapters" role="group" aria-label="Task stage">
          ${re.map(([t], e) => `<button type="button" aria-pressed="${e === 0}" disabled>${t}</button>`).join("")}
        </div>
        <label class="scrub">
          <input type="range" min="0" max="${rt}" step="0.01" value="0" aria-label="Playback position in seconds" disabled>
          <span>0:00 / 0:${rt}</span>
        </label>
        <div class="figure-stage" role="status" aria-atomic="true"><b>SKIM</b><span> · Overview</span></div>
        <button type="button" data-figure-expand aria-label="Expand figure" disabled>
          <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="${ie}"/></svg>
        </button>
      </figcaption>
      <svg class="method-focus" aria-hidden="true">
        <defs><clipPath id="sc-window"><rect/></clipPath></defs>
        <use href="#sc-figure" clip-path="url(#sc-window)"/>
      </svg>
    </figure>
    <dialog class="method-dialog" aria-label="Expanded SKIM figure"></dialog>
  </div>`;
function Ge(t, e, a) {
  const o = t.layer.parentElement;
  o.id = "sc-figure";
  const n = e.querySelector("rect"), r = (l) => Math.min(1, Math.max(0, l)), s = (l, g, k) => {
    const R = r((l - g) / (k - g));
    return R * R * (3 - 2 * R);
  }, i = (l, g, k, R, m) => s(l, g, k) * (1 - s(l, R, m)), u = (l, g, k) => l + (g - l) * k, d = [], c = (l, g, k) => {
    const R = K(g, k);
    return l.append(R), R;
  }, f = c(o, "g", { "aria-hidden": "true", "pointer-events": "none" }), h = c(o, "g", { "aria-hidden": "true", "pointer-events": "none" }), v = (l, g) => {
    const k = r(g).toFixed(3);
    l.getAttribute("opacity") !== k && l.setAttribute("opacity", k);
  }, p = "#117560", y = "#c02943", w = "#226b9d", M = "#983b88", A = (l) => 0.81 * i(l, tt, tt + 0.38, rt - 0.65, rt - 0.05), E = (l) => t.layer.querySelector('[data-source-id="' + l + '"]'), I = ([l, g, k, R], m = 0) => ({ x: l - m, y: g - m, width: k + m * 2, height: R + m * 2 });
  function $(l, g) {
    const k = c(f, "rect", { ...I(l), fill: "white" });
    d.push((R) => v(k, A(R) * (1 - g(R))));
  }
  function H(l, g, k = p, R = 3, m = 5, F = 12) {
    const C = c(h, "rect", { ...I(l, R), rx: F, fill: "none", stroke: k, "stroke-width": m });
    d.push((O) => v(C, g(O)));
  }
  function T(l, g, k, R) {
    const m = c(h, "g", { fill: R }), F = c(m, "path", { d: l, fill: "none", stroke: R, "stroke-width": 5.5, "stroke-linecap": "round", pathLength: 1, "stroke-dasharray": "1 1" }), C = c(m, "circle", { r: 8.5, stroke: "white", "stroke-width": 2.5 }), O = F.getTotalLength();
    d.push((V) => {
      const G = i(V, g - 0.04, g + 0.1, k, k + 0.32);
      if (v(m, a.matches ? 0 : G), !G || a.matches) return;
      const Z = s(V, g, k);
      F.setAttribute("stroke-dashoffset", String(1 - Z));
      const W = F.getPointAtLength(O * Z);
      C.setAttribute("cx", String(W.x)), C.setAttribute("cy", String(W.y));
    });
  }
  function B(l, g, k, R) {
    const m = t.pictures.get(String(l)), F = t.pictures.get(String(g)), C = c(h, "g", {}), O = m.projection.cloneNode(!0);
    O.querySelector("image").setAttribute("opacity", String(1));
    const V = O.querySelector(".method-photo-edge") || c(O, "rect", { fill: "none", width: m.width, height: m.height });
    V.setAttribute("stroke", p), V.setAttribute("stroke-width", String(4)), C.append(O), d.push((G) => {
      v(F.group, 1 - 0.92 * i(G, tt, tt + 0.4, R - 0.24, R));
      const Z = i(G, k - 0.22, k + 0.04, R - 0.1, R + 0.08);
      if (v(C, a.matches ? 0 : Z), !Z || a.matches) return;
      const W = s(G, k, R), j = u(m.width, F.width, W), U = u(m.height, F.height, W), _ = 1 - 0.36 * Math.sin(Math.PI * W), nt = u(m.x, F.x, W) + j * (1 - _) / 2, ht = u(m.y, F.y, W) + U * (1 - _) / 2;
      C.setAttribute("transform", "translate(" + nt + " " + ht + ") scale(" + j * _ / m.width + " " + U * _ / m.height + ")");
    });
  }
  function D({ from: l, to: g, at: k, dest: R }, m) {
    const [F, C, O, V] = k, [G, Z, W, j] = R, U = l.map(E), _ = g.map(E), nt = c(h, "g", {}), ht = c(nt, "rect", { rx: 5, fill: "#e2f6eb", stroke: p, "stroke-width": 3 }), vt = c(nt, "g", {});
    U.forEach((st) => vt.append(st.cloneNode(!0)));
    const dt = vt.getBBox(), mt = Math.min(1, (O - 9) / dt.width, (V - 5) / dt.height), pe = (O - dt.width * mt) / 2 - dt.x * mt, he = (V - dt.height * mt) / 2 - dt.y * mt;
    vt.setAttribute("transform", "translate(" + pe + " " + he + ") scale(" + mt + ")");
    const at = m + 0.95;
    d.push((st) => {
      const Vt = i(st, m - 0.42, m - 0.17, at + 0.07, at + 0.39), me = s(st, at - 0.2, at + 0.03), fe = i(st, m - 0.42, m - 0.17, m + 0.2, m + 0.53);
      if (U.forEach((At) => v(At, 1 - fe)), _.forEach((At) => v(At, 1 - i(st, tt, tt + 0.38, at - 0.2, at + 0.03))), v(nt, Vt), !Vt) return;
      const kt = a.matches ? +(st > at - 0.16) : s(st, m, at), Mt = 1 - 0.19 * Math.sin(kt * Math.PI), zt = a.matches ? kt : s(st, at - 0.31, at), Dt = u(O, W, zt), Gt = u(V, j, zt), ge = u(F + O / 2, G + W / 2, kt), be = u(C + V / 2, Z + j / 2, kt);
      nt.setAttribute("transform", "translate(" + (ge - Mt * Dt / 2) + " " + (be - Mt * Gt / 2) + ") scale(" + Mt + ")"), ht.setAttribute("width", String(Dt)), ht.setAttribute("height", String(Gt)), ht.setAttribute("fill-opacity", String(1 - 0.9 * me)), v(vt, 1 - s(st, at - 0.32, at - 0.1));
    });
  }
  const P = [
    {
      start: tt,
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
      start: J,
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
  ], L = (l) => (g) => Math.max(l(g - tt), l(g - J)), x = (l, g) => i(l, g, g + 0.36, 8.08, 8.48);
  $([85, 90, 291, 43], (l) => 1 - s(l, ot - 0.3, ot + 0.2)), $([747, 94, 27, 44], (l) => i(l, X, X + 0.35, J, J + 0.35)), $([747, 138, 26, 584], (l) => 0.12), $([88, 336, 286, 51], (l) => i(l, X - 0.15, X + 0.16, X + 0.56, X + 0.95)), $([88, 387, 286, 203], (l) => i(l, X + 0.05, X + 0.47, J - 0.1, J + 0.28)), H([91, 391, 279, 195], (l) => i(l, X + 0.05, X + 0.47, J - 0.1, J + 0.28)), $([88, 590, 286, 51], (l) => i(l, X + 0.61, X + 0.98, J, J + 0.32)), T("M230 340 V382", X - 0.13, X + 0.39, y), T("M230 595 V637", X + 0.87, J + 0.11, y);
  for (const { start: l, taskY: g, x: k, w: R, center: m, images: F, records: C, skipped: O, route: V } of P) {
    const G = (j) => (U) => j(U - l), Z = G((j) => x(j, 0));
    $([88, g - 4, 286, 203], Z), H([91, g, 279, 195], Z), $([k - 1, 91, R + 1, 45], Z), $([k - 1, 136, R + 1, 259], G((j) => x(j, 0) * (1 - 0.7 * s(j, 2.2, 3.72)))), H([k, 100, R, 294], G((j) => i(j, 0, 0.36, 1.34, 1.94))), $([k - 1, 395, R + 1, 60], G((j) => i(j, 1, 1.35, 3.46, 4.1))), H([m - 97, 408, 194, 34], G((j) => i(j, 1.1, 1.43, 2.98, 3.54)), y, 2, 4, 10), $([k - 1, 455, R + 1, 269], G((j) => x(j, 1.99) * (1 - 0.36 * s(j, 5.32, 6.16)))), H([k, 457, R, 264], G((j) => i(j, 3.19, 3.57, 4.19, 4.68))), F.forEach(([j, U], _) => {
      const nt = l + 1.68 + _ * 0.185;
      B(j, U, nt, nt + 1.05);
    });
    const W = O.map(E);
    d.push((j) => {
      const U = 1 - 0.84 * i(j - l, 1.24, 1.69, 3.27, 3.9);
      W.forEach((_) => v(_, U));
    }), C.forEach((j) => D(j, l + j.delay)), T(V, l + 4.08, l + 4.95, w), T("M1466 765 H1535", l + 5.92, l + 6.42, M), T("M1626 786 V805", l + 6.6, l + 7.06, M);
  }
  $([390, 724, 1075, 34], L((l) => x(l, 4.03))), $([390, 758, 326, 95], L((l) => x(l, 3.78))), $([716, 758, 49, 95], L((l) => x(l, 4.28))), $([765, 758, 308, 95], L((l) => x(l, 4.57))), $([1073, 758, 50, 95], L((l) => x(l, 4.99))), $([1123, 758, 342, 95], L((l) => x(l, 5.17)));
  for (const [l, g, k] of [[400, 305, 3.78], [774, 289, 4.57], [1134, 317, 5.17]])
    H([l, 764, g, 62], L((R) => i(R, k, k + 0.31, k + 0.64, k + 1)), w, 2, 5, 10);
  H([391, 742, 1071, 107], L((l) => i(l, 5.56, 5.91, 6.22, 6.62)), w, 1, 4), $([1465, 736, 70, 57], L((l) => x(l, 5.84))), $([1535, 736, 189, 52], L((l) => x(l, 6.15))), $([1535, 788, 189, 15], L((l) => x(l, 6.53))), $([1535, 803, 189, 55], L((l) => x(l, 6.85))), H([1538, 744, 175, 41], L((l) => i(l, 6.12, 6.44, 6.72, 7)), M), H([1538, 806, 174, 40], L((l) => i(l, 6.86, 7.17, 8.08, 8.42)), p), $([1476, 90, 303, 81], (l) => s(l, ot, ot + 0.34)), $([1476, 443, 303, 9], (l) => s(l, ot, ot + 0.34));
  for (const [l, g, k, R] of [[175, ot, 63, 453], [456, Et, 459, 466]]) {
    $([1476, l - 4, 303, 272], (W) => s(W, g, g + 0.42)), H([1484, l, 283, 262], (W) => i(W, g, g + 0.41, g + 1.53, g + 1.9), p, 3, 4);
    const m = E(k).querySelector("[data-swoosh]"), F = E(R), [C, O, V, G] = m.getAttribute("data-swoosh").split(" ").map(Number);
    let Z = 1;
    d.push((W) => {
      const j = 1 - s(W, tt, tt + 0.38), U = W < g ? 1 : s(W, g + 0.3, g + 1.23), _ = Math.max(j, s(W, g + 0.32, g + 0.52));
      v(m, _), v(F, Math.max(j, s(W, g + 1.23, g + 1.43)));
      const nt = a.matches ? 1 : U;
      Z !== nt && (m.setAttribute("d", ee(C, O, V, G, nt)), Z = nt);
    });
  }
  function b(l) {
    if (l < tt || l >= rt - 0.35) return ["SKIM", "Overview", 0];
    if (l >= ot) return ["Task cost", l < Et ? "Input Tokens" : "Wall-Clock Latency", 3];
    if (l >= X && l < J) return ["Mid", "Task progress", -1];
    const g = l >= J, k = l - (g ? J : tt), R = k < 1.1 ? "Full History" : k < 3.22 ? "SKIM Select" : k < 3.78 ? "SKIM Context" : k < 4.57 ? "Stable Prefix" : k < 5.17 ? "Selected History" : k < 6.12 ? "Current Observation" : k < 6.86 ? "Agent" : "Next Action";
    return [g ? "Late" : "Early", R, g ? 2 : 1];
  }
  function q(l, g) {
    const k = l >= tt && l < rt - 0.35;
    if (e.hasAttribute("data-active") !== k && e.toggleAttribute("data-active", k), !k || !g) return;
    let R;
    if (l >= ot) R = [1473, l < Et ? 162 : 444, 308, 286];
    else if (l >= X && l < J) R = [75, 378, 312, 223];
    else {
      const { x: F, w: C, start: O } = P[l >= J ? 1 : 0], V = l - O;
      if (V < 3.86) {
        const G = a.matches ? +(V >= 2.5) : s(V, 1.55, 3.25);
        R = [F - 10, 90 + G * 324, C + 20, 322];
      } else V < 6.09 ? R = [379 + 378 * (a.matches ? +(V >= 5.16) : s(V, 4.15, 5.69)), 717, 712, 142] : R = [1464, 729, 266, 134];
    }
    const m = R.join(" ");
    if (e.getAttribute("viewBox") !== m) {
      e.setAttribute("viewBox", m);
      for (const [F, C] of Object.entries(I(R))) n.setAttribute(F, String(C));
    }
  }
  return {
    magnify: q,
    draw(l, g) {
      return d.forEach((k) => k(l)), q(l, g), b(l);
    }
  };
}
const Wt = (t) => "0:" + String(Math.floor(t)).padStart(2, "0");
function We(t) {
  const e = t.querySelector("#method-figure"), a = e.querySelector("figure"), o = a.querySelector(".method-scene"), n = a.querySelector(".method-loading"), r = matchMedia("(prefers-reduced-motion: reduce)");
  je(o).then((s) => {
    const i = Ge(s, a.querySelector(".method-focus"), r), u = a.querySelector("[data-figure-play]"), d = a.querySelectorAll(".chapters button"), c = a.querySelector(".scrub input"), f = a.querySelector(".scrub span"), h = a.querySelector(".figure-stage b"), v = a.querySelector(".figure-stage span"), p = a.querySelector("[data-figure-expand]"), y = e.querySelector("dialog");
    let w = 0, M = 0, A = 0, E = !1, I = !1, $ = a.clientWidth <= 710, H = !0, T = 0;
    function B() {
      const [b, q, l] = i.draw(w, $);
      c.value = w.toFixed(2);
      const g = Wt(w) + " / " + Wt(rt);
      f.textContent !== g && (f.textContent = g), h.textContent !== b && (h.textContent = b), v.textContent !== " · " + q && (v.textContent = " · " + q), T !== l && (d.forEach((k, R) => k.setAttribute("aria-pressed", String(R === l))), T = l);
    }
    function D(b) {
      !E || !a.isConnected || (M && (w = Math.min(rt, w + (b - M) / 1e3)), M = b, B(), w >= rt ? (H = !1, P(!1)) : A = requestAnimationFrame(D));
    }
    function P(b) {
      cancelAnimationFrame(A), M = 0, E = b, u.querySelector("span").textContent = b ? "Pause" : w >= rt ? "Replay" : "Play", u.querySelector("path").setAttribute("d", b ? Ve : se), b && !document.hidden && (A = requestAnimationFrame(D));
    }
    function L(b, q) {
      H = q, w = b, B(), P(q);
    }
    function x() {
      const b = I && !document.hidden && !r.matches && t.dataset.motion !== "paused";
      P(H && b);
    }
    u.addEventListener("click", () => L(w >= rt ? 0 : w, !E)), d.forEach((b, q) => b.addEventListener("click", () => L(re[q][1], q !== 0))), c.addEventListener("input", () => L(c.valueAsNumber, !1)), p.addEventListener("click", () => {
      if (y.open) {
        y.close();
        return;
      }
      e.style.minHeight = e.offsetHeight + "px", y.append(a), y.showModal(), p.setAttribute("aria-label", "Close expanded figure"), p.querySelector("path").setAttribute("d", ze), p.focus({ preventScroll: !0 });
    }), y.addEventListener("close", () => {
      e.prepend(a), e.style.removeProperty("min-height"), p.setAttribute("aria-label", "Expand figure"), p.querySelector("path").setAttribute("d", ie), p.focus({ preventScroll: !0 });
    }), new ResizeObserver(([b]) => {
      $ = b.contentRect.width <= 710, i.magnify(w, $);
    }).observe(a), "IntersectionObserver" in window && new IntersectionObserver(([l]) => {
      if (l.intersectionRatio >= 0.6) I = !0;
      else if (l.intersectionRatio < 0.1) I = !1;
      else return;
      x();
    }, { threshold: [0, 0.1, 0.6], rootMargin: "-70px 0px 0px" }).observe(a), document.addEventListener("visibilitychange", x), new MutationObserver(x).observe(t, { attributes: !0, attributeFilter: ["data-motion"] }), n.hidden = !0, a.querySelectorAll("button,input").forEach((b) => b.removeAttribute("disabled")), B();
  }).catch((s) => {
    n.textContent = "The figure could not load. Reload the page to try again.", console.error(s);
  });
}
function xt(t, e, a, o) {
  return `<header class="section-head">
    <p class="eyebrow">${e}</p>
    <h2 id="${t}-title">${a}</h2>
  </header>`;
}
function Ke() {
  const t = document.querySelector(".section-nav"), e = [...t.querySelectorAll("a")].map((r) => ({
    link: r,
    target: document.getElementById(r.hash.slice(1))
  })), a = document.querySelector("#paper-abstract");
  let o;
  function n() {
    const r = e[0].target.getBoundingClientRect().top > 1;
    if (t.hidden !== r && (t.hidden = r), r) return;
    const s = Math.min(116, innerHeight * 0.25);
    let i = e[0];
    for (const u of e) {
      if (u.target.getBoundingClientRect().top > s) break;
      i = u;
    }
    scrollY + innerHeight >= document.documentElement.scrollHeight - 2 && (location.hash === "#results" && document.getElementById("results").getBoundingClientRect().top >= -1 || (i = e[e.length - 1])), o !== i.link && (o == null || o.removeAttribute("aria-current"), o = i.link, o.setAttribute("aria-current", "location"));
  }
  t.querySelector('a[href="#paper-abstract"]').addEventListener("click", () => {
    a.open = !0;
  }), window.addEventListener("scroll", n, { passive: !0 }), window.addEventListener("resize", n), window.addEventListener("hashchange", n), new ResizeObserver(n).observe(document.body), n();
}
const bt = (t) => {
  const e = Math.floor(t * 10 + 1e-3);
  return `${Math.floor(e / 600)}:${(e % 600 / 10).toFixed(1).padStart(4, "0")}`;
}, ut = matchMedia("(prefers-reduced-motion: reduce)");
function Ue(t, e, a, o) {
  if (typeof IntersectionObserver > "u") return;
  let n = !1, r = !1;
  const s = new IntersectionObserver((u) => {
    n = u.some((d) => d.isIntersecting && d.intersectionRatio >= 0.35), i();
  }, { threshold: 0.35, rootMargin: "-70px 0px 0px" });
  function i() {
    r || !n || document.hidden || t.closest("[hidden]") || a.disabled || a.getAttribute("aria-pressed") === "true" || e.some((u) => u.readyState < 1 || u.error) || ut.matches || (r = !0, s.disconnect(), o());
  }
  e.forEach((u) => {
    u.addEventListener("loadedmetadata", i), u.addEventListener("play", () => {
      r = !0, s.disconnect();
    }, { once: !0 });
  }), document.addEventListener("visibilitychange", i), ut.addEventListener("change", i), s.observe(e[0]);
}
const Ze = `
  <div class="replay-video-retry" data-video-retry hidden>
    <p class="replay-note" role="status">A recording could not load.</p>
    <button class="button" type="button">Reload video</button>
  </div>`;
function Qe(t, e, a) {
  const o = t.querySelector("[data-video-retry]");
  function n() {
    o.hidden = !e.some((r) => r.error);
  }
  e.forEach((r) => {
    r.addEventListener("error", () => {
      a(), n();
    }), r.addEventListener("loadedmetadata", n);
  }), o.querySelector("button").addEventListener("click", () => {
    a();
    const r = String(Date.now());
    for (const s of e.filter((i) => i.error)) {
      const i = new URL(s.src);
      i.searchParams.set("reload", r), s.preload = "metadata", s.src = i.href;
    }
    n();
  }), n();
}
const pt = 25;
function Ye(t, e, a) {
  const o = t.querySelector(".experiment-media"), n = [...o.querySelectorAll("video")], r = t.querySelector(".replay-play"), s = t.querySelector(".replay-scrub input"), i = t.querySelector(".replay-scrub output"), u = t.querySelector("[data-playback-error]"), d = n.map((x) => x.parentElement.querySelector(".clip-end")), c = n.map((x) => x.parentElement.querySelector(".recording-speed"));
  let f = n.map(() => 0), h = 1, v = 0, p = !1, y = !1, w = !0, M = !1, A = 0;
  function E(x) {
    return f[x] > 0 && n[x].currentTime >= f[x] - 1e-3;
  }
  function I() {
    const x = f[v], b = Math.min(x, n[v].currentTime), q = f.map((g) => Math.min(g, b));
    s.value = String(b / h), i.value = `${bt(b / h)} / ${bt(pt)}`, s.setAttribute("aria-valuetext", i.value);
    const l = E(v);
    r.setAttribute("aria-pressed", String(p)), r.setAttribute("aria-label", p ? "暂停" : l ? "重新播放" : "播放"), d.forEach((g, k) => {
      g.hidden = !E(k), c[k].hidden = !g.hidden;
    }), e(q);
  }
  function $(x = !1) {
    w = x, A++, p = y = !1, n.forEach((b) => b.pause()), I();
  }
  function H(x) {
    n.forEach((b, q) => {
      b.currentTime = Math.min(x, f[q]);
    }), I();
  }
  async function T() {
    if (r.disabled || p || t.hidden) return;
    w = !0, E(v) && H(0), u.hidden = !0;
    const x = ++A;
    p = !0, I();
    try {
      await Promise.all(n.map((b, q) => E(q) ? void 0 : b.play()));
    } catch {
      if (A !== x) return;
      $(), u.textContent = "Playback could not start. Try playing again.", u.hidden = !1;
    }
  }
  function B(x) {
    r.disabled = s.disabled = !x;
  }
  function D() {
    if (!n.some((x) => x.readyState < 1 || x.error)) {
      if (f = n.map((x) => x.duration), a.some((x, b) => Math.abs(x - f[b]) >= 0.05)) {
        u.textContent = "The recording lengths do not match the timing data.", u.hidden = !1;
        return;
      }
      v = f.indexOf(Math.max(...f)), h = f[v] / pt, n.forEach((x) => {
        x.defaultPlaybackRate = x.playbackRate = h;
      }), s.max = String(pt), B(!0), I(), L();
    }
  }
  n.forEach((x, b) => {
    x.addEventListener("loadedmetadata", D), x.addEventListener("timeupdate", () => {
      !p || b !== v || x.seeking || (n.forEach((q, l) => {
        if (b === l || q.seeking) return;
        const g = Math.min(f[l], x.currentTime);
        g >= f[l] && !q.paused && q.pause(), (Math.abs(q.currentTime - g) > 0.1 * h || g === f[l] && !E(l)) && (q.currentTime = g);
      }), I());
    }), x.addEventListener("ended", () => {
      b === v && x.ended && p ? $() : I();
    });
  });
  function P() {
    const x = o.getBoundingClientRect();
    (x.top < 70 || x.bottom > innerHeight) && o.scrollIntoView({ block: "start", behavior: "instant" }), T();
  }
  r.addEventListener("click", () => p ? $() : P()), s.addEventListener("input", () => {
    const x = s.valueAsNumber;
    p && ($(), y = !0), w = !1, H(x * h);
  }), s.addEventListener("change", () => {
    y && !E(v) && T(), y = !1;
  }), Qe(t, n, () => {
    $(), B(!1), u.hidden = !0;
  });
  function L() {
    M && !document.hidden && w && !ut.matches && T();
  }
  return typeof IntersectionObserver < "u" && new IntersectionObserver(() => {
    const b = o.getBoundingClientRect(), q = Math.min(innerHeight, b.bottom) - Math.max(70, b.top);
    M = b.height > 0 && q >= 0.35 * b.height, q < 0.1 * b.height && p ? $(!0) : L();
  }, { threshold: [0, 0.1, 0.35], rootMargin: "-70px 0px 0px" }).observe(o), document.addEventListener("visibilitychange", () => {
    document.hidden && p ? $(!0) : L();
  }), ut.addEventListener("change", () => {
    p && ut.matches ? $(!0) : L();
  }), B(!1), D(), () => {
    (p || y) && $(!0);
  };
}
const Kt = {
  input: "Input tokens",
  cached: "Cached tokens",
  latency: "Request Latency"
}, Tt = [
  { name: "Full History", color: "var(--full)" },
  { name: "SKIM", color: "var(--skim)" }
], _e = { time: 0, requests: 0, input: 0, cached: 0, latency: 0 };
function Ut(t, e = !1) {
  const a = e ? Math.floor(t * 10 + 1e-3) / 10 : Math.floor(t);
  return `${Math.floor(a / 60)}:${(a % 60).toFixed(e ? 1 : 0).padStart(e ? 4 : 2, "0")}`;
}
function Xe(t, e) {
  for (let a = t.length - 1; a >= 0; a--)
    if (t[a].time <= e + 1e-3) return t[a];
  return _e;
}
const Je = new Intl.NumberFormat("en", { notation: "compact", maximumFractionDigits: 1 }), tn = new Intl.NumberFormat("en", { notation: "compact", maximumFractionDigits: 2 });
function en(t) {
  const e = t.slice(1).map((n, r) => (n.y - t[r].y) / (n.x - t[r].x)), a = t.map((n, r) => {
    const s = e[r - 1], i = e[r];
    return r ? r === e.length ? s : s * i > 0 ? 2 * s * i / (s + i) : 0 : i;
  });
  let o = `M${t[0].x} ${t[0].y}`;
  for (let n = 1; n < t.length; n++) {
    const r = t[n - 1], s = t[n], i = (s.x - r.x) / 3;
    o += `C${r.x + i} ${r.y + i * a[n - 1]} ${s.x - i} ${s.y - i * a[n]} ${s.x} ${s.y}`;
  }
  return o;
}
function nn(t, e, a, o = "real") {
  const n = o === "simulation", r = Math.max(...e.map((p) => p.cuts.length)), s = e.map(({ cuts: p, points: y }) => p.map((w) => Xe(y, w))), i = t.closest(".experiment-panel").id;
  t.innerHTML = `
    <div class="robot-plot-head">
      <div role="group" aria-label="Chart metric">
        ${Object.entries(Kt).map(([p, y]) => `<button type="button" data-log-metric="${p}" aria-pressed="${p === "input"}">${y}</button>`).join("")}
      </div>
      <span data-difference hidden></span>
    </div>
    <svg role="img"></svg>
    <div class="robot-axis">Task progress · ${a === "Steps" ? "steps completed" : "objects handled"}</div>`;
  const u = t.querySelector("svg"), d = t.querySelector("[data-difference]"), c = [...t.querySelectorAll("button")];
  let f = "input", h = [0, 0];
  function v() {
    const p = u.clientWidth;
    if (!p) return;
    const y = p < 455, w = y ? 37 : 46, M = p - 12, A = u.clientHeight - 25, E = s.map((m) => [0, ...m.map((F) => F[f])]), I = Math.max(...E.map((m) => m.at(-1))), $ = n ? f === "latency" ? 10 : 1e4 : f === "latency" ? 60 : 1e5, H = Math.max(1, Math.ceil(I / (3 * $))) * 3 * $, T = (m) => w + m / r * (M - w), B = (m) => A - m / H * (A - 25), D = (m) => f !== "latency" ? (n && m < 1e6 ? Je : tn).format(m) : !n && m >= 60 ? `${+(m / 60).toFixed(1)}m` : `${+m.toFixed(1)}s`, P = (m, F, C, O = "middle") => `<text x="${m}" y="${F}" text-anchor="${O}">${C}</text>`;
    let L = "";
    for (let m = 0; m <= 3; m++) {
      const F = m * H / 3;
      L += `<path d="M${w} ${B(F)}H${M}" stroke="var(--line)" opacity="${m ? 0.55 : 1}"/>`, L += P(w - 6, B(F) + 4, D(F), "end");
    }
    const x = y && r > (n ? 9 : 6) ? r === 12 ? 2 : 3 : 1;
    for (let m = 0; m <= r; m++)
      m !== r && m % x || (L += P(T(m), A + 18, String(m)));
    const b = Math.min(...h), [q, l] = E.map((m) => m[b]);
    if (d.hidden = b === 0 || q === 0, d.hidden)
      d.textContent = "";
    else {
      const m = Math.round(1e3 * (l / q - 1)) / 10, F = a === "Steps" ? `step ${b}` : a === "Placed" ? `${b} placed` : `${b}/${r} ${a.toLowerCase()}`;
      d.innerHTML = `<strong>${m > 0 ? "+" : ""}${m.toFixed(1)}%</strong> at ${F}`, d.style.color = m < 0 ? "var(--signal)" : "var(--ink)", n || (L += `<path d="M${T(b)} ${B(q)}V${B(l)}" stroke="var(--muted)" stroke-dasharray="3 3"/>`);
    }
    const g = E.map((m, F) => {
      const { color: C } = e[F], O = h[F], V = m.slice(0, O + 1).map((U, _) => ({ x: T(_), y: B(U) })), G = en(V), Z = `${i}-wash-${F}`;
      L += `<defs><linearGradient id="${Z}" x2="0" y2="1"><stop stop-color="${C}" stop-opacity=".1"/><stop offset="1" stop-color="${C}" stop-opacity="0"/></linearGradient></defs>
        <path d="${G}V${A}H${w}Z" fill="url(#${Z})"/>
        <path d="${G}" stroke="${C}" stroke-width="2.6" fill="none" stroke-linecap="round"/>`, b && b < O && (L += `<circle cx="${T(b)}" cy="${B(m[b])}" r="3" fill="var(--tile)" stroke="${C}" stroke-width="2"/>`);
      const W = F === 0 ? y ? 120 : 144 : 102, j = V[O].x > M - W;
      return { ...V[O], text: `${Tt[F].name}  ${D(m[O])}`, color: C, labelWidth: W, alignRight: j };
    }), k = g.map((m, F) => {
      const C = B(E[1 - F][b]);
      if (m.x > g[1 - F].x || m.y <= C) return m.y - 11;
      if (n && m.alignRight) {
        const O = Math.max(0, Math.floor((m.x - m.labelWidth - w) * r / (M - w)));
        return Math.min(A - 5, B(E[F][O]) + 18);
      }
      return m.alignRight && m.y + 30 < A ? m.y + 27 : m.y + 20 < A ? m.y + 17 : C - 11;
    }), R = g[1].y >= g[0].y ? 1 : 0;
    Math.abs(g[0].x - g[1].x) < 160 && Math.abs(k[0] - k[1]) < 17 && (k[1 - R] = Math.max(12, k[R] - 17), k[R] = Math.max(k[R], k[1 - R] + 17)), g.forEach((m, F) => {
      const { alignRight: C } = m;
      L += `<circle cx="${m.x}" cy="${m.y}" r="4.5" fill="${m.color}" stroke="var(--tile)" stroke-width="1.5"/>
        <g fill="${m.color}" font-weight="650">${P(m.x + (C ? -5 : 5), k[F], m.text, C ? "end" : "start")}</g>`;
    }), u.innerHTML = L, u.setAttribute("aria-label", `${Kt[f]} · ${g.map((m) => m.text).join(", ")}`);
  }
  return c.forEach((p) => p.addEventListener("click", () => {
    f = p.dataset.logMetric, c.forEach((y) => y.setAttribute("aria-pressed", String(y === p))), v();
  })), new ResizeObserver(v).observe(u), (p) => {
    p.every((y, w) => y === h[w]) || (h = p, v());
  };
}
const an = "Clear Workspace", on = [993.3, 2986.9], rn = 50, qt = {
  title: an,
  seconds: on,
  rate: rn
}, sn = "Arrange Objects", cn = [1296.066667, 4908.745], ln = 82, Pt = {
  title: sn,
  seconds: cn,
  rate: ln
}, dn = "Organize Tabletop", un = [1292.1, 3009.966], pn = 51, Rt = {
  title: dn,
  seconds: un,
  rate: pn
}, hn = "Sort Bottles", mn = [593.533333, 800.2], fn = 14, Zt = {
  title: hn,
  seconds: mn,
  rate: fn
}, gn = [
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
], yt = {
  "robot-yam-double-bottle": {
    ...Zt,
    folder: "bottles",
    robot: "YAM",
    short: "Bottles",
    unit: "Bottles",
    // Charge the return home to the second bottle so the last point covers the whole trial.
    cuts: gn.map((t, e) => [t.cuts[1], Zt.seconds[e]])
  },
  "robot-desk": {
    ...Rt,
    folder: "desktop",
    robot: "AGIBOT G2",
    short: "Tabletop",
    unit: "Items",
    // Cumulative durations of the original robot-desk chapters: marker, tissue, laptop, pen case.
    cuts: [
      [358.333333, 583.333333, 900, Rt.seconds[0]],
      [500, 1016.666667, 1650, Rt.seconds[1]]
    ]
  },
  // Franka camera-time boundaries from assets/real-world/sections/分段对照表.csv.
  "real-robot": {
    ...qt,
    folder: "handoff",
    robot: "Dual-Franka",
    short: "Clear",
    unit: "Objects",
    cuts: [
      [223.3, 436.933333, 785.9, 870, 906.733333, 930.9, 954.1, 965.7, qt.seconds[0]],
      [205, 486, 2009, 2099, 2139, 2189, 2248, 2887, qt.seconds[1]]
    ]
  },
  "robot-packing": {
    ...Pt,
    folder: "packing",
    robot: "Dual-Franka",
    short: "Arrange",
    unit: "Placed",
    cuts: [
      [121.8, 197.2, 282.266667, 376.033334, 463.033334, 551.966667, 648.633334, 773.333334, 899, 1018.866667, 1133.900001, Pt.seconds[0]],
      [170.871667, 463.126667, 866.495, 1620.008333, 1962.685, 2265.21, 2740.475, 3482.785, 3877.75, 4308.195, 4564.035, Pt.seconds[1]]
    ]
  }
}, bn = [
  { ...Tt[0], file: "full", index: 1 },
  { ...Tt[1], file: "skim", index: 0 }
];
function yn(t, e) {
  const { folder: a, title: o, robot: n, seconds: r, rate: s, cuts: i, unit: u } = yt[e], d = `./assets/replays/complete/${a}/`, c = bn.map((A) => ({ ...A, duration: r[A.index], cuts: i[A.index] })), f = Math.round(Math.max(...r) / pt), h = i[0].length;
  t.innerHTML = `
    <h3 class="robot-title" id="${e}-title"><span>${n}</span> ${o}${a === "handoff" || a === "packing" ? " (Hard)" : ""}</h3>
    <div class="real-replay-videos experiment-media" data-robot="${n}">
      ${c.map(({ name: A, file: E, color: I, duration: $ }) => `
        <figure class="replay-frame" style="--run-color:${I}" ${E === "full" ? `id="${e}-full"` : ""}>
          <div class="robot-flags">
            <strong>${A}</strong>
            <span class="recording-speed">${f}×</span>
            <span class="clip-end" hidden>✓ Done</span>
          </div>
          <video muted playsinline preload="metadata" poster="${d}${E === "full" ? "full-" : ""}cover.webp"
            aria-label="${A} · ${o} · ${f}×" src="${d}${E}.mp4?v=${s}x"></video>
          <figcaption>
            <small>${u}</small><b data-progress>0 / ${h}</b>
            <span class="robot-progress" aria-hidden="true">${"<i></i>".repeat(h)}</span>
            <small>Time</small><output aria-live="off" data-original-time aria-label="Camera time of ${Ut($)}">0:00</output>
          </figcaption>
        </figure>`).join("")}
    </div>
    <div class="replay-scrub">
      <button class="button replay-play" id="${e}-stats-play" type="button" aria-label="播放" aria-pressed="false" disabled></button>
      <input id="${e}-time" type="range" min="0" max="${pt}" step="any" value="0" aria-label="播放进度" disabled>
      <label for="${e}-time"><output id="${e}-clock">0:00.0 / ${bt(pt)}</output></label>
    </div>
    <p class="replay-note" data-playback-error role="status" hidden></p>
    ${Ze}
    <div class="robot-log"><p role="status">Loading request log…</p></div>`;
  const v = [...t.querySelectorAll("figure")].map((A) => ({
    video: A.querySelector("video"),
    time: A.querySelector("[data-original-time]"),
    progress: A.querySelector("[data-progress]"),
    bars: [...A.querySelectorAll(".robot-progress i")]
  }));
  let p, y = [0, 0];
  const w = Ye(t, (A) => {
    y = c.map(({ duration: E, cuts: I }, $) => {
      const H = v[$], T = A[$] >= H.video.duration - 1e-3 ? E : Math.min(E, A[$] * s);
      H.time.value = Ut(T);
      const B = I.filter((D) => D <= T).length;
      return H.progress.textContent = `${B} / ${h}`, H.bars.forEach((D, P) => D.classList.toggle("filled", P < B)), B;
    }), p == null || p(y);
  }, c.map((A) => A.duration / s)), M = t.querySelector(".robot-log");
  return fetch(d + "request-log.json").then(async (A) => {
    if (!A.ok) throw new Error("Request log unavailable");
    const E = await A.json();
    p = nn(M, c.map((I) => ({ ...I, points: E[I.index].points })), u), p(y);
  }).catch(() => {
    M.innerHTML = '<p role="status">The request log could not load. Refresh the page to retry.</p>';
  }), w;
}
const vn = [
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
], St = vn, ft = [{ key: "full", name: "Full History", color: "var(--full)" }, { key: "nc", name: "SKIM-Zero", color: "var(--skim)" }], Qt = new URL(import.meta.url).searchParams.get("v"), Lt = (t, e) => `./assets/realtime/${t}/${e}${Qt ? "?v=" + encodeURIComponent(Qt) : ""}`, Ft = ([t, e]) => (1 - e / t) * 100, Ht = (t) => `−${t.toFixed(1)}%`, kn = (t) => t >= 1e6 ? `${(t / 1e6).toFixed(2)}M` : `${Math.round(t / 1e3)}k`, Yt = (t) => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, "0")}`, $t = [
  { key: "tokens", label: "Input tokens", total: (t) => t.tokens },
  { key: "time", label: "Wall-clock time", total: (t) => t.time }
], $n = `
    <div class="realtime-stage">
      <h3 class="robot-title"><span data-benchmark></span> <span data-task></span></h3>
      <p class="realtime-instruction" data-instruction></p>
      <div class="real-replay-videos experiment-media realtime-pair">
        ${ft.map((t) => `
          <figure class="replay-frame" style="--run-color:${t.color}">
            <div class="robot-flags">
              <strong>${t.name}</strong>
              <span class="realtime-state" data-state></span>
              <span class="recording-speed" data-speed></span>
              <span class="clip-end" hidden>✓ Done</span>
            </div>
            <video muted playsinline preload="metadata" aria-label="${t.name} simulation recording"></video>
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
        ${$t.map((t) => `
          <div class="realtime-meter" data-meter="${t.key}">
            <p><span>${t.label}</span><b data-cut></b></p>
            ${ft.map((e) => `
              <div class="realtime-bar" style="--run-color:${e.color}">
                <span>${e.name}</span>
                <div class="realtime-track"><i data-bar></i></div>
                <output data-value>0</output>
                <small data-request></small>
              </div>`).join("")}
          </div>`).join("")}
      </div>
      <p class="replay-note realtime-note">Same task and seed; both runs succeed. Both recordings follow one shared clock, slowed while a robot moves and fast-forwarded while both runs only think (the ▸▸ pill shows the current speed; the pill beside it shows whether that robot is thinking or acting), so the two clocks always match. Each bar grows with playback; its full width is the Full History total. The tag beside each value names the model request it has reached: tokens are counted once a request returns, and time belongs to the request in progress.</p>
    </div>`;
function wn(t) {
  const e = [...t.querySelectorAll(".realtime-pair video")], a = [...t.querySelectorAll(".realtime-pair figure")], o = t.querySelector(".replay-play"), n = t.querySelector(".replay-scrub input"), r = t.querySelector("[data-progress]"), s = t.querySelector("[data-instruction]"), i = [...t.querySelectorAll("[data-speed]")], u = [...t.querySelectorAll("[data-state]")], d = t.querySelector("[data-benchmark]"), c = t.querySelector("[data-task]"), f = $t.map((P) => t.querySelector(`[data-meter="${P.key}"]`)), h = /* @__PURE__ */ new Map();
  let v, p, y = 0, w = !1, M = 0, A = 0;
  const E = (P) => (h.has(P) || h.set(P, fetch(Lt(P, "timeline.json")).then((L) => {
    if (!L.ok) throw new Error("Could not load the episode timing.");
    return L.json();
  })), h.get(P));
  function I() {
    if (n.value = String(y), r.value = `${bt(y)} / ${bt((p == null ? void 0 : p.duration) ?? 0)}`, o.setAttribute("aria-pressed", String(w)), o.setAttribute("aria-label", w ? "暂停" : p && y >= p.duration - 0.05 ? "重新播放" : "播放"), !p) return;
    const P = p.clock;
    let L = 1;
    for (; L < P.length - 1 && P[L][0] < y; ) L++;
    const [x, b] = P[L - 1], [q, l] = P[L], g = (y >= q ? l : b + (l - b) * (q > x ? (y - x) / (q - x) : 1)) + 1e-3, k = ft.map((C) => p[C.key]), R = k.map((C) => {
      if (g >= C.time) return { tokens: C.tokens, time: C.time, requests: C.requests };
      const O = C.reqs.filter((V) => V[0] <= g);
      return { tokens: O.reduce((V, G) => V + G[1], 0), time: g, requests: O.length };
    }), m = k.map((C) => g < C.time && C.acts.some(([O, V]) => g >= O && g <= V)), F = m.some(Boolean) ? p.motion : p.thinking;
    k.forEach((C, O) => {
      const V = g >= C.time;
      u[O].textContent = m[O] ? "Acting" : "Thinking", u[O].classList.toggle("is-acting", m[O]), u[O].hidden = V, i[O].textContent = `${F}×`, i[O].hidden = V, a[O].querySelector(".clip-end").hidden = !V, a[O].querySelector("[data-clock]").textContent = Yt(R[O].time);
      const G = V ? C.requests : Math.min(C.requests, R[O].requests + 1);
      a[O].querySelector("[data-request-now]").textContent = `${G} / ${C.requests}`;
      const Z = a[O].querySelectorAll("[data-progress-bar] i");
      Z.forEach((W, j) => W.classList.toggle("filled", (j + 1) / Z.length <= R[O].requests / C.requests + 1e-9)), a[O].classList.toggle("is-done", V);
    }), $t.forEach((C, O) => {
      const V = k[0][C.key], G = f[O].querySelectorAll("[data-bar]"), Z = f[O].querySelectorAll("[data-value]"), W = f[O].querySelectorAll("[data-request]");
      R.forEach((j, U) => {
        G[U].style.width = `${Math.min(100, j[C.key] / V * 100)}%`, Z[U].value = C.key === "tokens" ? kn(j.tokens) : Yt(j.time);
        const _ = C.key === "tokens" || j.requests === k[U].requests ? j.requests : j.requests + 1;
        W[U].innerHTML = _ ? `<span>Request </span>${_}/${k[U].requests}` : "", G[U].closest(".realtime-bar").classList.toggle("is-done", g >= k[U].time);
      });
    });
  }
  function $() {
    if (!w) return;
    y = e[0].currentTime;
    const P = e[1], L = y - P.currentTime;
    Math.abs(L) > 0.5 ? P.seeking || (P.currentTime = y) : P.playbackRate = Math.max(0.9, Math.min(1.1, 1 + L * 2)), I(), M = requestAnimationFrame($);
  }
  function H() {
    A++, w = !1, cancelAnimationFrame(M), e.forEach((P) => {
      P.pause(), P.playbackRate = 1;
    });
  }
  function T(P) {
    H(), y = Math.max(0, Math.min(P, (p == null ? void 0 : p.duration) ?? 0)), e.forEach((L) => {
      L.readyState && (L.currentTime = y);
    }), I();
  }
  async function B() {
    if (w) {
      T(e[0].currentTime);
      return;
    }
    if (!p) return;
    T(y >= p.duration - 0.05 ? 0 : y);
    const P = A;
    w = !0, I();
    try {
      await Promise.all(e.map((L) => L.play())), P === A && (M = requestAnimationFrame($));
    } catch {
      P === A && (H(), I());
    }
  }
  async function D(P, L) {
    H(), v = P, s.textContent = `“${P.instruction.replace(/\.$/, "")}”`, d.textContent = P.benchmark, c.textContent = P.label, $t.forEach((b, q) => {
      f[q].querySelector("[data-cut]").textContent = Ht(Ft(b.total(P)));
    }), o.disabled = n.disabled = !0, p = void 0, y = 0, I(), e.forEach((b, q) => {
      b.poster = Lt(P.id, q ? "nc-cover.webp" : "cover.webp"), b.src = Lt(P.id, ft[q].key + ".mp4");
    });
    const x = await E(P.id);
    v === P && (p = x, n.max = String(x.duration), ft.forEach((b, q) => {
      const l = Math.min(x[b.key].requests, 40);
      a[q].querySelector("[data-progress-bar]").innerHTML = "<i></i>".repeat(l);
    }), I(), await Promise.all(e.map((b) => b.readyState ? null : new Promise((q) => b.addEventListener("loadedmetadata", q, { once: !0 })))), v === P && (o.disabled = n.disabled = !1, I(), L && !ut.matches && B()));
  }
  return o.addEventListener("click", () => {
    B();
  }), n.addEventListener("input", () => T(n.valueAsNumber)), e[0].addEventListener("ended", () => {
    w && (H(), y = (p == null ? void 0 : p.duration) ?? y, I());
  }), document.addEventListener("visibilitychange", () => {
    document.hidden && w && T(e[0].currentTime);
  }), Ue(t, e, o, B), {
    select: (P, L) => {
      P !== v && D(P, L);
    },
    stop: () => {
      w && T(e[0].currentTime);
    }
  };
}
const Bt = Object.keys(yt).map((t) => ({
  id: t,
  kind: "Real robot",
  label: yt[t].title
})), xn = ["Policy Orchestration", "Agent-as-Policy", "Code-as-Policy"], it = St.map((t) => ({
  id: t.id,
  benchmark: t.benchmark,
  paradigm: t.paradigm,
  label: `${t.label} (${Ht(Ft(t.tokens))} tokens, ${Ht(Ft(t.time))} time)`
})), Sn = [...new Set(it.map((t) => t.benchmark))], _t = {
  ...Object.fromEntries(["blue-bowl", "blue-package", "biscuit", "bottle", "sponge", "pink-plate"].map((t) => ["robot-" + t, "real-robot"])),
  "robot-desk-marker": "robot-desk",
  "robot-desk-tissue": "robot-desk",
  "robot-desk-laptop": "robot-desk",
  "robot-desk-pens": "robot-desk",
  "robot-yam-coca-cola": "robot-yam-double-bottle",
  "robot-yam-home": "robot-yam-double-bottle"
};
function Mn(t, e) {
  var a;
  return ((a = t.map(({ id: o }, n) => ({ id: o, index: n })).sort((o, n) => n.id.length - o.id.length).find(({ id: o }) => e === o || e.startsWith(`${o}-`))) == null ? void 0 : a.index) ?? -1;
}
function An(t) {
  return t.map(({ id: e, label: a }, o) => `<div class="experiment-panel" id="${e}" role="tabpanel" aria-labelledby="${e}-tab"${o ? " hidden" : ""} tabindex="0">
    <p data-replay-loading role="status">Loading ${a} recording…</p>
  </div>`).join("");
}
const En = `
  <section class="shell section" id="experiments" aria-labelledby="experiments-title">
    ${xt("experiments", "Experiments", "<em>SKIM</em> in real-world and simulation tasks.")}
    <h3 class="experiment-group-title">Real-world experiments</h3>
    <div class="robot-workspace" id="robot-tasks">
      <div class="experiment-tabs robot-tabs" role="tablist" aria-label="Real-world tasks">
        ${Bt.map(({ id: t, label: e }, a) => `
          <button id="${t}-tab" type="button" role="tab" aria-controls="${t}" aria-label="${e}" aria-selected="${a === 0}" tabindex="${a === 0 ? 0 : -1}">
            <img src="./assets/replays/complete/${yt[t].folder}/cover.webp" alt="" loading="lazy" decoding="async">
            <span>${e}</span><span>${yt[t].short}</span>
          </button>`).join("")}
      </div>
      ${An(Bt)}
    </div>
    <h3 class="experiment-group-title" id="simulation-tasks">Simulation</h3>
    <div class="experiment-workspace">
      <div class="simulation-picker">
        <label><span>Benchmark</span><select data-simulation="benchmark"></select></label>
        <label><span>Paradigm</span><select data-simulation="paradigm"></select></label>
        <label><span>Task</span><select data-simulation="task"></select></label>
      </div>
      <div class="experiment-panel realtime-panel" id="simulation-realtime" role="region" aria-label="Real-time comparison" tabindex="0">${$n}</div>
    </div>
  </section>`;
function qn(t, e) {
  const a = e.map(({ id: d }) => t.querySelector(`#${d}-tab`)), o = e.map(({ id: d }) => t.querySelector(`#${d}`)), n = o.map(() => {
  }), r = o.map(() => !1);
  let s = 0;
  function i(d) {
    r[d] || (r[d] = !0, n[d] = yn(o[d], e[d].id));
  }
  const u = le(a, o, (d) => {
    var c;
    d !== s && ((c = n[s]) == null || c.call(n)), s = d, i(d);
  });
  return (d, c = !1) => {
    const f = Mn(e, d);
    f >= 0 ? u(f) : c && u(0);
  };
}
function ce(t) {
  var o;
  const e = St.find((n) => t === n.id);
  if (e) return e.id;
  const a = t.startsWith("libero") ? "LIBERO-PRO" : t.startsWith("robocasa") ? "RoboCasa365" : "";
  return a ? (o = it.find((n) => n.benchmark === a)) == null ? void 0 : o.id : void 0;
}
function Pn(t) {
  const [e, a, o] = ["benchmark", "paradigm", "task"].map((d) => t.querySelector(`[data-simulation="${d}"]`)), n = wn(t.querySelector("#simulation-realtime"));
  let r;
  const s = (d, c, f) => {
    d.innerHTML = c.map((h) => `<option value="${h.value}">${h.label}</option>`).join(""), d.value = f;
  };
  function i(d, c) {
    const f = it.find((h) => h.id === d);
    s(e, Sn.map((h) => ({ value: h, label: h })), f.benchmark), s(a, xn.filter((h) => it.some((v) => v.benchmark === f.benchmark && v.paradigm === h)).map((h) => ({ value: h, label: h })), f.paradigm), s(o, it.filter((h) => h.benchmark === f.benchmark && h.paradigm === f.paradigm).map((h) => ({ value: h.id, label: h.label })), f.id), (r == null ? void 0 : r.id) !== d && (r = f, n.select(St.find((h) => h.id === d), c));
  }
  const u = (d, c) => (it.find((f) => f.benchmark === d && f.paradigm === c) ?? it.find((f) => f.benchmark === d)).id;
  return e.addEventListener("change", () => i(u(e.value, a.value), !0)), a.addEventListener("change", () => i(u(e.value, a.value), !0)), o.addEventListener("change", () => i(o.value, !0)), (d, c = !1) => {
    const f = ce(d);
    f ? i(f, !1) : c && i(it[0].id, !1);
  };
}
function le(t, e, a) {
  function o(n) {
    e.forEach((r, s) => {
      r.hidden = s !== n;
    }), t.forEach((r, s) => {
      r.setAttribute("aria-selected", String(s === n)), r.tabIndex = s === n ? 0 : -1;
    }), a == null || a(n);
  }
  return t.forEach((n, r) => {
    function s(i) {
      o(i), history.replaceState(null, "", `#${e[i].id}`);
    }
    n.addEventListener("click", () => s(r)), n.addEventListener("keydown", (i) => {
      const u = i.key;
      if (!["ArrowRight", "ArrowLeft", "Home", "End"].includes(u)) return;
      i.preventDefault();
      const d = u === "Home" ? 0 : u === "End" ? t.length - 1 : (r + (u === "ArrowRight" ? 1 : -1) + t.length) % t.length;
      s(d), t[d].focus({ preventScroll: !0 });
    });
  }), o;
}
function Rn(t) {
  const e = qn(t, Bt), a = Pn(t);
  function o(n, r = !1) {
    const s = Object.keys(_t).find((u) => n === u || n.startsWith(u + "-")), i = !s && !St.some((u) => u.id === n) && ce(n);
    if (s || i) {
      n = s ? _t[s] : n;
      const u = s ? n : "simulation-tasks";
      history.replaceState(null, "", "#" + u);
      const d = document.getElementById(u);
      requestAnimationFrame(() => d == null ? void 0 : d.scrollIntoView({ behavior: "instant" }));
    }
    e(n, r), a(n, r);
  }
  return o(location.hash.slice(1), !0), o;
}
const Ln = [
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
], Cn = [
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
], gt = [
  { id: "figure-5", title: "Real world", group: "Platform", label: "Task", unit: "M", groups: Cn },
  { id: "table-1", title: "Simulation", group: "Suite", label: "Paradigm", unit: "k", groups: Ln }
];
function In([t, e, a], o) {
  const n = o === 0, r = a ?? (n ? e - t : (e - t) / t * 100), s = n ? r : -r, i = r < 0 ? "−" : "+", u = r === 0 ? "" : `${i}${Math.abs(r).toFixed(2)}${n ? " pp" : "%"}`, d = (c, f) => f ? `<strong>${c.toFixed(2)}</strong>` : c.toFixed(2);
  return [
    `<td>${d(t, s <= 0)}</td>`,
    `<td class="result-skim">${d(e, s >= 0)}<span class="result-change${s < 0 ? " is-worse" : ""}">${u}</span></td>`
  ];
}
function Xt({ id: t, group: e, label: a, unit: o, groups: n }, r) {
  const s = ["Success rate (%) ↑", `Input tokens (${o}) ↓`, "Latency (s) ↓"], i = r ? `
    <tr><th scope="col">${a}</th><th scope="col">Method</th>
      <th scope="col">Success<br>(%) ↑</th><th scope="col">Tokens<br>(${o}) ↓</th><th scope="col">Latency<br>(s) ↓</th></tr>` : `
    <tr><th scope="col" rowspan="2">${e}</th><th scope="col" rowspan="2">${a}</th>
      ${s.map((d) => `<th scope="colgroup" colspan="2">${d}</th>`).join("")}</tr>
    <tr>${s.map(() => '<th scope="col">Full History</th><th scope="col" class="result-skim">SKIM-Zero</th>').join("")}</tr>`, u = n.map(({ name: d, benchmark: c, results: f }, h) => {
    var y;
    const v = r ? [c, d].filter(Boolean).join(" · ") : c !== ((y = n[h - 1]) == null ? void 0 : y.benchmark) ? c : "", p = f.map(([w, ...M], A) => {
      const E = M.map(In);
      return r ? `<tr${A ? ' class="result-break"' : ""}>
          <th scope="rowgroup" rowspan="2">${w}</th><th scope="row">Full History</th>
          ${E.map((I) => I[0]).join("")}</tr>
          <tr><th scope="row" class="result-skim">SKIM-Zero</th>${E.map((I) => I[1]).join("")}</tr>` : `<tr${h && !A && !v ? ' class="result-break"' : ""}>
        ${A ? "" : `<th scope="rowgroup" rowspan="${f.length}">${d}</th>`}
        <th scope="row">${w}</th>${E.flat().join("")}</tr>`;
    }).join("");
    return `<tbody>${v ? `<tr class="result-band"><th scope="rowgroup" colspan="${r ? 5 : 8}">${v}</th></tr>` : ""}${p}</tbody>`;
  }).join("");
  return `<table class="result-table ${r ? "compact" : "wide"}" aria-labelledby="${t}-tab">
    ${r ? "" : `<colgroup><col><col></colgroup>${s.map(() => '<colgroup><col class="result-full"><col></colgroup>').join("")}`}
    <thead>${i}</thead>${u}
  </table>`;
}
const On = `
  <section class="shell section section-tint" id="results" aria-labelledby="results-title">
    ${xt("results", "Results", "<em>SKIM-Zero</em> vs. Full History.")}
    <div class="results-view">
      <div class="experiment-tabs result-tabs" role="tablist" aria-label="Results">
        ${gt.map(({ id: t, title: e }, a) => `<button id="${t}-tab" type="button" role="tab" aria-controls="${t}"
          aria-selected="${a === 0}" tabindex="${a ? -1 : 0}">${e}</button>`).join("")}
      </div>
      ${gt.map((t, e) => `<div id="${t.id}" role="tabpanel" aria-labelledby="${t.id}-tab" tabindex="0"${e ? " hidden" : ""}>
        ${Xt(t, !1)}${Xt(t, !0)}
      </div>`).join("")}
    </div>
  </section>`;
function Tn(t) {
  const e = gt.map(({ id: n }) => t.querySelector(`#${n}-tab`)), a = gt.map(({ id: n }) => t.querySelector(`#${n}`)), o = le(e, a);
  return (n) => {
    const r = n === "results" ? 0 : gt.findIndex(({ id: s }) => s === n);
    r >= 0 && o(r);
  };
}
const jt = (t, e = 0, a = 1) => Math.max(e, Math.min(a, t)), Fn = (t) => {
  const e = jt(t);
  return e * e * (3 - 2 * e);
};
function Hn(t) {
  var f;
  const e = matchMedia("(prefers-reduced-motion: reduce)"), a = /* @__PURE__ */ new Map();
  let o = 0, n = 0, r = 0;
  function s(h) {
    o = 0;
    const v = n ? Math.min(0.08, (h - n) / 1e3) : 0;
    if (n && h - n < 32 && !i()) {
      o = requestAnimationFrame(s);
      return;
    }
    n = h, i() || (r += v), a.forEach((p) => {
      p.visible && p.draw(r, i() ? 0 : v);
    }), !i() && [...a.values()].some((p) => p.visible) && (o = requestAnimationFrame(s));
  }
  function i() {
    return e.matches || document.hidden || !c;
  }
  function u() {
    o || (n = 0, o = requestAnimationFrame(s));
  }
  function d() {
    t.dataset.motion = i() ? "paused" : "running", u();
  }
  const c = typeof IntersectionObserver > "u" ? null : new IntersectionObserver((h) => {
    h.forEach((v) => {
      const p = a.get(v.target);
      p && (p.visible = v.isIntersecting);
    }), u();
  }, { rootMargin: "60px 0px" });
  return (f = e.addEventListener) == null || f.call(e, "change", d), document.addEventListener("visibilitychange", d), d(), {
    get reduced() {
      return e.matches || !c;
    },
    get paused() {
      return i();
    },
    refresh: u,
    watch(h, v) {
      a.set(h, { draw: v, visible: !c }), c == null || c.observe(h), v(r, 0);
    }
  };
}
function Bn(t, e) {
  const a = (o) => {
    const n = Math.sin(o * 127.1 + 311.7) * 43758.5453;
    return n - Math.floor(n);
  };
  ["context", "results"].forEach((o) => {
    const n = t.querySelector(`#${o} .section-head`), r = document.createElement("canvas");
    r.width = 360, r.height = 240, r.className = "particle-glyph", r.setAttribute("aria-hidden", "true"), n.append(r), n.classList.add("has-glyph");
    const s = document.createElement("canvas");
    s.width = 60, s.height = 40;
    const i = s.getContext("2d");
    i.strokeStyle = "#fff", i.fillStyle = "#fff", i.lineWidth = 2, [10, 23, 36, 49].forEach((v, p) => i.fillRect(v, 32 - (p + 1) * 6, 6, (p + 1) * 6)), i.fillRect(7, 34, 50, 1);
    const u = i.getImageData(0, 0, 60, 40).data, d = [];
    for (let v = 0; v < 40; v++) for (let p = 0; p < 60; p++) {
      if (u[(v * 60 + p) * 4 + 3] < 100) continue;
      const y = v * 60 + p, w = Math.sqrt(-2 * Math.log(Math.max(1e-4, a(y + 1)))) * 90, M = a(y + 2) * Math.PI * 2;
      d.push({ x: p * 6, y: v * 6, x0: 180 + Math.cos(M) * w, y0: 120 + Math.sin(M) * w, delay: a(y + 3) * 0.24 });
    }
    const c = r.getContext("2d"), f = getComputedStyle(n).getPropertyValue("--ink").trim() || "#eef0ff";
    let h = 0;
    e.watch(n, (v, p) => {
      const y = r.getBoundingClientRect().top, w = e.reduced ? 1 : jt((innerHeight * 0.95 - y) / Math.max(1, innerHeight * 0.6));
      h += (w - h) * (p ? 1 - Math.exp(-p / 0.14) : 1), c.clearRect(0, 0, 360, 240), c.fillStyle = f;
      for (let M = 0; M < 180; M++) {
        const A = a(M + Math.floor(v * 2) * 53);
        A < 0.65 || (c.globalAlpha = (0.08 + A * 0.1) * (1 - h * 0.6), c.fillRect(Math.floor(a(M) * 60) * 6, Math.floor(a(M + 9) * 40) * 6, 3, 3));
      }
      d.forEach((M, A) => {
        const E = Fn((h - M.delay) / (1 - M.delay)), I = M.x0 + (M.x - M.x0) * E, $ = M.y0 + (M.y - M.y0) * E;
        c.fillStyle = A % 11 === 0 ? "#0f9d87" : f, c.globalAlpha = 0.35 + E * 0.6, c.fillRect(I, $, 1.5 + E * 2, 1.5 + E * 2), E > 0 && E < 0.95 && (c.strokeStyle = "#0f9d87", c.globalAlpha = 0.1 * Math.sin(E * Math.PI), c.beginPath(), c.moveTo(M.x0, M.y0), c.lineTo(I, $), c.stroke());
      }), c.globalAlpha = 1, r.dataset.progress = h.toFixed(2);
    });
  });
}
function Nn(t, e) {
  if (typeof IntersectionObserver > "u") return;
  const a = new IntersectionObserver((o) => o.forEach((n) => {
    n.isIntersecting && (n.target.classList.add("is-revealed"), a.unobserve(n.target), n.target.matches(".results") && n.target.querySelectorAll("dd").forEach((r) => {
      const s = r.textContent, i = s.match(/^([−+]?)(\d+(?:\.\d+)?)(.*)$/);
      if (!i || s.includes("→") || e.reduced || e.paused) return;
      const u = performance.now(), d = i[2].includes(".") ? 1 : 0;
      function c(f) {
        const h = e.paused ? 1 : jt((f - u) / 1100);
        r.textContent = i[1] + (Number(i[2]) * (1 - Math.pow(1 - h, 3))).toFixed(d) + i[3], h < 1 ? requestAnimationFrame(c) : r.textContent = s;
      }
      requestAnimationFrame(c);
    }));
  }), { threshold: 0.16 });
  t.querySelectorAll(".section-head h2, .results").forEach((o) => {
    if (o.matches("h2")) {
      const n = document.createElement("span");
      n.className = "reveal-line";
      const r = document.createElement("span");
      r.append(...o.childNodes), n.append(r), o.append(n);
    }
    o.classList.add("scroll-reveal"), a.observe(o);
  });
}
function jn(t) {
  const e = Hn(t);
  Bn(t, e), Nn(t, e);
}
function Vn(t) {
  if (typeof IntersectionObserver > "u" || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const e = [
    [".method-film", "rise"],
    [".experiment-workspace", "rise"],
    [".simulation-results", "rise"],
    [".paper-results", "rise"],
    [".citation", "rise"],
    [".footer", "rise"]
  ], a = new IntersectionObserver((o) => o.forEach((n) => {
    n.isIntersecting && (n.target.classList.add("is-in"), a.unobserve(n.target));
  }), { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });
  for (const [o, n] of e)
    t.querySelectorAll(o).forEach((r, s) => {
      var i;
      r.getBoundingClientRect().top < innerHeight || (r.classList.add("enter", `enter-${n}`), (i = r.parentElement) != null && i.classList.contains("grid") && r.style.setProperty("--enter-delay", `${s * 90}ms`), a.observe(r));
    });
}
const et = document.querySelector("#app");
if (!et) throw new Error("Missing #app root element.");
const zn = {
  tokens: { label: "Input tokens", values: [20.1, 4.3], unit: "M", reduction: "78.6%" },
  latency: { label: "Latency", values: [81.7, 20.2], unit: " min", reduction: "75.3%" }
};
et.innerHTML = `
  <section class="shell section" id="glance" aria-labelledby="glance-title">
    ${xt("glance", "At a Glance", "From multimodal history to a <em>compact decision state.</em>")}
    ${De}
  </section>
  <section class="shell section section-tint" id="method" aria-labelledby="method-title">
    ${xt("method", "Method", "How SKIM <em>scores and selects</em> records.")}
    ${ve}
  </section>
  ${En}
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
  ${On}
  <section class="shell section citation" id="citation" aria-labelledby="citation-title">
    <h2 id="citation-title">BibTeX</h2>
    <p>Camera-ready citation pending.</p>
  </section>
  <footer class="shell footer"><a class="wordmark" href="#top">SKIM<span>.</span></a><a href="#top">Back to top ↑</a></footer>
`;
jn(et);
Ke();
We(et);
ke(et);
Vn(et);
const Dn = et.querySelector("#comparison");
function de(t) {
  const { label: e, values: a, unit: o, reduction: n } = zn[t];
  Dn.innerHTML = `
    <p class="chart-summary"><strong>${n} lower</strong> <span>${e.toLowerCase()} with SKIM</span></p>
    ${a.map((r, s) => `
      <div class="bar-row">
        <span>${s === 0 ? "Full History" : "SKIM"}</span><strong>${r.toFixed(1)}${o}</strong>
        <div class="track" aria-hidden="true"><div class="bar ${s === 1 ? "skim-bar" : ""}" style="width:${r / Math.max(...a) * 100}%"></div></div>
      </div>`).join("")}`;
}
const Jt = et.querySelectorAll("[data-metric]");
Jt.forEach((t) => t.addEventListener("click", () => {
  Jt.forEach((e) => e.setAttribute("aria-pressed", String(e === t))), de(t.dataset.metric === "latency" ? "latency" : "tokens");
}));
const Gn = Rn(et), Wn = Tn(et);
de("tokens");
function ue() {
  var o, n;
  const t = location.hash.slice(1);
  Gn(t), Wn(t);
  const e = document.getElementById(t);
  if (!e || !(et != null && et.contains(e))) return;
  const a = e.closest(".replay-information-dialog");
  a && !a.open && ((n = (o = a.parentElement) == null ? void 0 : o.querySelector("[data-information-open]")) == null || n.click());
  for (let r = e.parentElement; r && r !== et; r = r.parentElement)
    r instanceof HTMLDetailsElement && (r.open = !0);
  requestAnimationFrame(() => e.scrollIntoView({ behavior: "instant" }));
}
ue();
window.addEventListener("hashchange", ue);
