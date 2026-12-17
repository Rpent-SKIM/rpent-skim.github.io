const Le = (e) => Math.round((e - 43.9) * 60), yt = (e) => Math.floor(e / 60) + ":" + String(Math.floor(e % 60)).padStart(2, "0"), Oe = [
  { at: 43.9, label: "History" },
  { at: 61.2, label: "Score" },
  { at: 74, label: "Select" },
  { at: 84.8, label: "Render" },
  { at: 96.7, label: "Retention" },
  { at: 104.4, label: "Feedback" }
], vt = `
  <div class="method-film" data-method-film>
    <div class="mf-chapters" role="group" aria-label="Animation chapters">
      ${Oe.map(({ at: e, label: t }, n) => `<button type="button" data-film-chapter="${n}" title="${t} · ${yt(Le(e) / 60)}"><span>0${n + 1}</span>${t}</button>`).join("")}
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
function kt(e) {
  var T;
  const t = e.querySelector("[data-method-film]"), n = (k) => t.querySelector(k), o = n(".mf-window"), a = n("video"), r = [...t.querySelectorAll("[data-film-chapter]")], s = matchMedia("(prefers-reduced-motion: reduce)"), i = (T = navigator.connection) == null ? void 0 : T.saveData;
  let d = -1, p = 0, l = null, f = !1, h = !s.matches && !i;
  const v = (k, F, O) => Math.max(F, Math.min(k, O)), u = () => l ?? v(Math.floor(a.currentTime * 60 + 1e-3), 0, 4135);
  function b() {
    const k = u(), F = Oe.reduce((O, H, D) => k >= Le(H.at) ? D : O, 0);
    d !== F && (d = F, r.forEach((O, H) => H === d ? O.setAttribute("aria-current", "step") : O.removeAttribute("aria-current")));
  }
  function w() {
    cancelAnimationFrame(p);
    const k = () => {
      b(), a.paused || (p = requestAnimationFrame(k));
    };
    k();
  }
  function M(k) {
    l = v(Math.round(k), 0, 4135), a.readyState >= 1 ? (a.currentTime = l / 60, l = null) : a.preload === "none" && (a.preload = "auto", a.load()), b();
  }
  async function A() {
    a.ended && M(0), h = !1;
    try {
      await a.play();
    } catch {
      w();
    }
  }
  a.addEventListener("loadedmetadata", () => {
    l !== null && M(l), n(".mf-error").hidden = !0;
  }), a.addEventListener("error", () => {
    n(".mf-error").hidden = !1;
  });
  for (const k of ["play", "pause", "ended"]) a.addEventListener(k, w);
  a.addEventListener("seeked", b), r.forEach((k, F) => k.onclick = () => {
    M(Le(Oe[F].at)), A();
  });
  function E() {
    document.hidden || !f ? a.paused || (h = !0, a.pause()) : h && A();
  }
  "IntersectionObserver" in window && (new IntersectionObserver(([k]) => {
    f = k.intersectionRatio >= 0.5 || k.intersectionRect.height >= innerHeight * 0.65, E();
  }, { threshold: [0, 0.25, 0.5, 0.75, 1] }).observe(o), document.addEventListener("visibilitychange", E)), w();
}
const et = "./assets/method-source/", S = {
  presentation: "http://schemas.openxmlformats.org/presentationml/2006/main",
  drawing: "http://schemas.openxmlformats.org/drawingml/2006/main",
  relationships: "http://schemas.openxmlformats.org/officeDocument/2006/relationships",
  packageRelationships: "http://schemas.openxmlformats.org/package/2006/relationships",
  chart: "http://schemas.openxmlformats.org/drawingml/2006/chart"
}, Q = (e) => e / 12700, $t = "http://www.w3.org/2000/svg", ce = {};
function W(e, t = {}) {
  const n = document.createElementNS($t, e);
  for (const [o, a] of Object.entries(t)) n.setAttribute(o, String(a));
  return n;
}
function N(e, t, n) {
  if (!e) return null;
  for (const o of Array.from(e.children))
    if (o.namespaceURI === t && o.localName === n) return o;
  return null;
}
function Y(e, t, n) {
  return (e == null ? void 0 : e.getElementsByTagNameNS(t, n).item(0)) ?? null;
}
function z(e, t, n = 0) {
  const o = e == null ? void 0 : e.getAttribute(t);
  if (o == null || o === "") return n;
  const a = Number(o);
  return Number.isFinite(a) ? a : n;
}
function wt(e) {
  return Array.from(e.children).filter((t) => t.namespaceURI === S.presentation);
}
function xt(e, t) {
  let n = null;
  if (t === "group") n = N(e, S.presentation, "grpSpPr");
  else {
    if (t === "frame") return N(e, S.presentation, "xfrm");
    n = N(e, S.presentation, "spPr");
  }
  return N(n, S.drawing, "xfrm");
}
function St(e) {
  const t = N(e, S.drawing, "off") ?? N(e, S.presentation, "off"), n = N(e, S.drawing, "ext") ?? N(e, S.presentation, "ext");
  return {
    x: Q(z(t, "x")),
    y: Q(z(t, "y")),
    width: Q(z(n, "cx")),
    height: Q(z(n, "cy"))
  };
}
function Mt(e) {
  const t = N(e, S.presentation, {
    sp: "nvSpPr",
    pic: "nvPicPr",
    cxnSp: "nvCxnSpPr",
    grpSp: "nvGrpSpPr",
    graphicFrame: "nvGraphicFramePr"
  }[e.localName] ?? "nvSpPr");
  return N(t, S.presentation, "cNvPr");
}
function At(e) {
  const t = Y(e, S.drawing, "clrScheme");
  for (const n of Array.from((t == null ? void 0 : t.children) ?? [])) {
    const o = n.firstElementChild;
    ce[n.localName] = (o == null ? void 0 : o.getAttribute("lastClr")) || (o == null ? void 0 : o.getAttribute("val")) || "000000";
  }
  Object.assign(ce, { tx1: ce.dk1, tx2: ce.dk2, bg1: ce.lt1, bg2: ce.lt2 });
}
function Ie(e) {
  const t = (e == null ? void 0 : e.getAttribute("val")) ?? "", n = ((e == null ? void 0 : e.localName) === "schemeClr" ? ce[t] : t) || "000000", o = [0, 2, 4].map((p) => parseInt(n.slice(p, p + 2), 16) / 255), a = (p, l) => z(N(e, S.drawing, p), "val", l * 1e5) / 1e5, r = (Math.min(...o) + Math.max(...o)) / 2, s = Math.max(0, Math.min(1, r * a("lumMod", 1) + a("lumOff", 0))), i = Math.min(s, 1 - s) / (Math.min(r, 1 - r) || 1);
  return { color: "#" + o.map((p) => {
    const l = Number.isFinite(p) ? s + i * (p - r) : 0;
    return Math.round(255 * Math.max(0, Math.min(1, l))).toString(16).padStart(2, "0");
  }).join(""), opacity: a("alpha", 1) };
}
function le(e) {
  const t = N(e, S.drawing, "solidFill");
  if (!t) return null;
  const n = Array.from(t.children).find((o) => o.namespaceURI === S.drawing) ?? null;
  return Ie(n);
}
function Ne(e, t, n) {
  var i;
  const o = { fill: "none", stroke: "none" };
  if (!e) return o;
  const a = le(e);
  a && (o.fill = a.color, a.opacity < 1 && (o["fill-opacity"] = String(a.opacity)));
  const r = N(e, S.drawing, "gradFill");
  if (r) {
    const d = `ppt-gradient-${n}`, p = N(r, S.drawing, "lin"), l = z(p, "ang") / 6e4 * Math.PI / 180, f = Math.cos(l) * 0.5, h = Math.sin(l) * 0.5, v = W("linearGradient", {
      id: d,
      x1: `${50 - f * 100}%`,
      y1: `${50 - h * 100}%`,
      x2: `${50 + f * 100}%`,
      y2: `${50 + h * 100}%`
    }), u = N(r, S.drawing, "gsLst");
    for (const b of Array.from((u == null ? void 0 : u.children) ?? []).sort((w, M) => z(w, "pos") - z(M, "pos"))) {
      const w = z(b, "pos") / 1e3, M = Array.from(b.children).find((E) => E.namespaceURI === S.drawing) ?? null, A = Ie(M);
      v.append(W("stop", { offset: `${w}%`, "stop-color": A.color, "stop-opacity": A.opacity }));
    }
    t.append(v), o.fill = `url(#${d})`;
  }
  const s = N(e, S.drawing, "ln");
  if (s) {
    const d = N(s, S.drawing, "noFill"), p = Y(e.parentElement, S.drawing, "lnRef"), l = le(s) ?? (!d && p && Ie(p.firstElementChild));
    if (l) {
      o.stroke = l.color, o["stroke-width"] = String(Q(z(s, "w", 9525))), o["stroke-linecap"] = s.getAttribute("cap") === "rnd" ? "round" : "butt", o["stroke-linejoin"] = "round", l.opacity < 1 && (o["stroke-opacity"] = String(l.opacity));
      const f = (i = N(s, S.drawing, "prstDash")) == null ? void 0 : i.getAttribute("val");
      if (f && f !== "solid") {
        const h = Number(o["stroke-width"]);
        o["stroke-dasharray"] = f === "sysDash" ? `${3 * h} ${h}` : `${4 * h} ${3 * h}`;
      }
    } else d && (o.stroke = "none");
  }
  return o;
}
function tt(e, t, n, o, a) {
  const r = (F, O, H) => {
    const D = a * F, P = t + a * (O - t);
    return [D, P, 2 * (1 - a) * D + a * a * (e - o), P * (1 - a) + a * (O + a * (H - O))];
  }, [s, i, d, p] = r(0.24 * e, 0.16 * n, n / 2), [l, f, h, v] = r(0.31 * e, 1.14 * n, 1.5 * n), u = Math.atan2((n - t) * (1 - a), 0.275 * e * (1 - a) + (e - o - 0.275 * e) * a), b = Math.cos(u), w = Math.sin(u), M = Math.sqrt(a), A = o * Math.tan(Math.PI / 30), E = (d + h) / 2, T = (p + v) / 2 + A * a, k = (n + A) * M;
  return `M0 ${t} Q${s} ${i} ${d} ${p} L${E + w * k} ${T - b * k} ${E + b * o * M} ${T + w * o * M} ${E - w * k} ${T + b * k} ${h} ${v} Q${l} ${f} 0 ${t}Z`;
}
function Et(e, t, n) {
  const o = N(N(e, S.presentation, "spPr"), S.drawing, "prstGeom"), a = (o == null ? void 0 : o.getAttribute("prst")) ?? "rect", { width: r, height: s } = t, i = Math.min(r, s), d = (l, f) => {
    var v, u;
    const h = Array.from(((v = N(o, S.drawing, "avLst")) == null ? void 0 : v.children) ?? []).find((b) => b.getAttribute("name") === l);
    return h ? Number((u = h.getAttribute("fmla")) == null ? void 0 : u.split(" ")[1]) / 1e5 : f;
  }, p = (l) => W("path", { d: l, ...n });
  if (a === "line") return W("line", { x1: 0, y1: 0, x2: r, y2: s, ...n });
  if (a === "ellipse") return W("ellipse", { cx: r / 2, cy: s / 2, rx: r / 2, ry: s / 2, ...n });
  if (a === "downArrow") {
    const l = r * (1 - d("adj1", 0.5)) / 2, f = Math.max(0, s - i * d("adj2", 0.5));
    return p(`M${l} 0 H${r - l} V${f} H${r} L${r / 2} ${s} 0 ${f} H${l}Z`);
  }
  if (a === "plus") {
    const l = i * d("adj", 0.25);
    return p(`M${l} 0H${r - l}V${l}H${r}V${s - l}H${r - l}V${s}H${l}V${s - l}H0V${l}H${l}Z`);
  }
  if (a === "swooshArrow") {
    const l = i * d("adj1", 0.25), f = i * d("adj2", 0.25), h = p(tt(r, s, l, f, 1));
    return h.setAttribute("data-swoosh", [r, s, l, f].join(" ")), h;
  }
  if (a === "round2SameRect") {
    const l = i * d("adj1", 0.16667);
    return p(`M0 ${s}V${l}A${l} ${l} 0 0 1 ${l} 0H${r - l}A${l} ${l} 0 0 1 ${r} ${l}V${s}Z`);
  }
  return W("rect", { width: r, height: s, rx: a === "roundRect" ? i * d("adj", 0.16667) : 0, ...n });
}
function qt(e, t) {
  const n = z(e, "rot") / 6e4, o = (e == null ? void 0 : e.getAttribute("flipH")) === "1" ? -1 : 1, a = (e == null ? void 0 : e.getAttribute("flipV")) === "1" ? -1 : 1, r = t.width / 2, s = t.height / 2;
  return `translate(${t.x} ${t.y}) translate(${r} ${s}) rotate(${n}) scale(${o} ${a}) translate(${-r} ${-s})`;
}
function Pt(e, t) {
  const n = N(e, S.drawing, "chOff"), o = N(e, S.drawing, "chExt"), a = o && Q(z(o, "cx")) ? t.width / Q(z(o, "cx")) : 1, r = o && Q(z(o, "cy")) ? t.height / Q(z(o, "cy")) : 1, s = z(e, "rot") / 6e4, i = (e == null ? void 0 : e.getAttribute("flipH")) === "1" ? -1 : 1, d = (e == null ? void 0 : e.getAttribute("flipV")) === "1" ? -1 : 1, p = t.width / 2, l = t.height / 2;
  return `translate(${t.x} ${t.y}) translate(${p} ${l}) rotate(${s}) scale(${i} ${d}) translate(${-p} ${-l}) scale(${a} ${r}) translate(${-Q(z(n, "x"))} ${-Q(z(n, "y"))})`;
}
function Rt({ x: e, y: t, width: n, height: o }, a) {
  const r = e + n / 2, s = t + o / 2;
  return ["572", "546", "749", "570", "4", "3"].includes(a) ? "paper" : r < 390 ? "task" : s > 730 ? r < 1464 ? "request" : "agent" : r > 1464 ? "cost" : r < 761 ? s < 395 ? "early-history" : "early-selection" : s < 395 ? "late-history" : "late-selection";
}
function at(e, t) {
  const n = N(N(e, S.drawing, "effectLst"), S.drawing, "outerShdw");
  if (!n) return "";
  const o = Q(z(n, "blurRad")) / 2, a = Q(z(n, "dist")), r = z(n, "dir"), s = r / 6e4 * Math.PI / 180, i = z(Y(n, S.drawing, "alpha"), "val", 4e4) / 1e5, d = "ppt-shadow-" + [o, a, r, i].join("-").replaceAll(".", "_");
  if (!t.querySelector("#" + d)) {
    const p = W("filter", {
      id: d,
      x: "-36%",
      y: "-65%",
      width: "172%",
      height: "230%",
      "color-interpolation-filters": "sRGB"
    });
    p.append(W("feDropShadow", {
      dx: a * Math.cos(s),
      dy: a * Math.sin(s),
      stdDeviation: o,
      "flood-color": "#000",
      "flood-opacity": i
    })), t.append(p);
  }
  return "url(#" + d + ")";
}
const nt = '"Comic Sans MS", "Chalkboard SE", "Comic Neue", "Trebuchet MS", sans-serif', Ct = {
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
function we(e, t = e.value) {
  return Array.from(t).reduce((n, o) => {
    var a;
    return n + (((a = Ct[o]) == null ? void 0 : a[e.bold ? 1 : 0]) ?? 540);
  }, 0) * e.size / 1e3;
}
function Lt(e, t) {
  const n = [[]];
  let o = 0;
  for (const a of e) {
    const r = Number.isFinite(t) ? a.value.split(new RegExp("(?<=\\s|-)", "u")) : [a.value];
    for (const s of r) {
      o && o + we(a, s.trimEnd()) > t + 0.4 && s.trim() && (n.push([]), o = 0);
      const i = n.at(-1), d = i.at(-1);
      d && d.bold === a.bold && d.size === a.size && d.color === a.color && d.shadow === a.shadow ? d.value += s : i.push({ ...a, value: s }), o += we(a, s);
    }
  }
  return n.filter((a) => a.length);
}
function Ot(e, t, n, o, a, r) {
  var E, T, k, F;
  const s = N(e, S.presentation, "txBody");
  if (!s || !Y(s, S.drawing, "t")) return;
  const i = N(s, S.drawing, "bodyPr"), d = N(s, S.drawing, "lstStyle"), p = N(d, S.drawing, "lvl1pPr") ?? N(d, S.drawing, "defPPr"), l = ((E = Y(e, S.drawing, "prstGeom")) == null ? void 0 : E.getAttribute("prst")) === "ellipse", f = W("g", { class: "method-source-text", transform: `scale(${1 / a} ${1 / r})` }), h = n.width * a, v = n.height * r, u = Q(z(i, "lIns", 91440)), b = Q(z(i, "rIns", 91440)), w = Q(z(i, "tIns", 45720)), M = (i == null ? void 0 : i.getAttribute("wrap")) === "square" ? h - u - b : 1 / 0;
  let A = w;
  for (const O of Array.from(s.children).filter((H) => H.localName === "p")) {
    const H = N(O, S.drawing, "pPr"), D = N(H, S.drawing, "defRPr") ?? N(p, S.drawing, "defRPr"), P = (H == null ? void 0 : H.getAttribute("algn")) ?? (p == null ? void 0 : p.getAttribute("algn")) ?? "l", C = z(Y(N(H, S.drawing, "lnSpc"), S.drawing, "spcPct"), "val", 1e5) / 1e5, x = [[]];
    for (const y of Array.from(O.children)) {
      if (y.localName === "br") {
        x.push([]);
        continue;
      }
      const q = (T = N(y, S.drawing, "t")) == null ? void 0 : T.textContent;
      if (!q) continue;
      const c = N(y, S.drawing, "rPr"), g = {
        value: q,
        size: z(c, "sz", z(D, "sz", 1880)) / 100,
        bold: ((c == null ? void 0 : c.getAttribute("b")) ?? (D == null ? void 0 : D.getAttribute("b"))) === "1",
        color: ((k = le(c)) == null ? void 0 : k.color) ?? ((F = le(D)) == null ? void 0 : F.color) ?? (l ? "#fff" : "#000"),
        shadow: at(c, o)
      }, $ = x.at(-1).at(-1);
      $ && $.size === g.size && $.bold === g.bold && $.color === g.color && $.shadow === g.shadow ? $.value += q : x.at(-1).push(g);
    }
    for (const y of x.flatMap((q) => Lt(q, M))) {
      const q = Math.max(...y.map((m) => m.size)), c = q * 1.2 * C, g = y.reduce((m, B) => m + we(B), 0);
      let $ = P === "ctr" ? (h - g) / 2 : P === "r" ? h - b - g : u;
      const R = l ? v / 2 + q * 0.345 : A + q * (0.955 + (C - 1) * 0.72);
      for (const m of y) {
        const B = we(m);
        if (m.value.trim()) {
          const L = W("text", {
            x: $,
            y: R,
            "font-family": nt,
            "font-size": m.size,
            "font-weight": m.bold ? "bold" : "normal",
            "xml:space": "preserve",
            fill: m.color,
            textLength: B,
            lengthAdjust: "spacingAndGlyphs"
          });
          m.shadow && L.setAttribute("filter", m.shadow), L.textContent = m.value, f.append(L);
        }
        $ += B;
      }
      A += c;
    }
  }
  t.append(f);
}
function It(e, t, n, o, a) {
  var T, k, F;
  const r = Y(t, S.drawing, "blip"), s = (r == null ? void 0 : r.getAttributeNS(S.relationships, "embed")) ?? ((T = t.getElementsByTagNameNS("*", "svgBlip")[0]) == null ? void 0 : T.getAttributeNS(S.relationships, "embed")), i = (k = e.relationships.get(s ?? "")) == null ? void 0 : k.split("/").at(-1);
  if (!i) throw new Error("Missing slide image " + a);
  const d = N(t, S.presentation, "spPr"), p = (F = Y(d, S.drawing, "camera")) == null ? void 0 : F.getAttribute("prst"), l = W("g", { class: "method-photo" }), { width: f, height: h } = o;
  if (p === "isometricRightUp") {
    const O = Math.SQRT1_2, H = Math.sqrt(1 / 6), D = Math.sqrt(2 / 3);
    l.dataset.projection = p, l.setAttribute(
      "transform",
      `matrix(${O} ${-H} 0 ${D} ${f * (1 - O) / 2} ${(h * (1 - D) + f * H) / 2})`
    );
  }
  const v = Y(t, S.drawing, "srcRect"), u = (O) => z(v, O) / 1e5, b = f / (1 - u("l") - u("r")), w = h / (1 - u("t") - u("b")), M = z(N(r, S.drawing, "alphaModFix"), "amt", 1e5) / 1e5, A = W("image", {
    href: et + "media/" + i,
    preserveAspectRatio: "none",
    x: -b * u("l"),
    y: -w * u("t"),
    width: b,
    height: w,
    opacity: M
  });
  if (v) {
    const O = W("clipPath", { id: "ppt-crop-" + a });
    O.append(W("rect", { width: f, height: h })), e.defs.append(O), A.setAttribute("clip-path", "url(#ppt-crop-" + a + ")");
  }
  const E = Ne(d, e.defs, a);
  E.fill !== "none" && l.append(W("rect", { width: f, height: h, fill: E.fill })), l.append(A), E.stroke !== "none" && l.append(W("rect", { width: f, height: h, ...E, fill: "none", class: "method-photo-edge" })), n.append(l), e.pictures.set(a, { ...o, group: n, projection: l, image: A });
}
function Tt(e, t, n, o, a) {
  const r = N(e, S.presentation, "spPr"), s = Ne(r, t.defs, a), i = Y(r, S.drawing, "tailEnd");
  let d = 0;
  if ((i == null ? void 0 : i.getAttribute("type")) === "triangle") {
    d = 3 * Number(s["stroke-width"]);
    const l = W("marker", {
      id: "ppt-tip-" + a,
      markerWidth: 3,
      markerHeight: 3,
      refX: 0,
      refY: 1.5,
      orient: "auto"
    });
    l.append(W("path", { d: "M0 0L3 1.5L0 3Z", fill: s.stroke })), t.defs.append(l), s["marker-end"] = "url(#ppt-tip-" + a + ")";
  }
  const p = 1 - d / Math.max(1, Math.hypot(o.width, o.height));
  n.append(W("line", { x1: 0, y1: 0, x2: o.width * p, y2: o.height * p, ...s }));
}
function Ft(e, t, n, o) {
  var D, P, C, x;
  const a = (D = Y(e, S.chart, "chart")) == null ? void 0 : D.getAttributeNS(S.relationships, "id"), r = (P = t.relationships.get(a ?? "")) == null ? void 0 : P.split("/").at(-1), s = t.charts.get(r ?? "");
  if (!s) throw new Error("Missing chart data");
  const i = Y(s, S.chart, "ser"), d = Array.from(N(i, S.chart, "val").getElementsByTagNameNS(S.chart, "v"), (y) => Number(y.textContent)), p = Array.from(i.getElementsByTagNameNS(S.chart, "dPt"), (y) => {
    var q;
    return ((q = le(N(y, S.chart, "spPr"))) == null ? void 0 : q.color) ?? "#a9cdeb";
  }), l = Math.max(...d) < 30 ? 5 : 20, f = Math.ceil(Math.max(...d) / l) * l, h = z(Y(s, S.chart, "gapWidth"), "val") / 100, v = Y(s, S.chart, "manualLayout"), u = (y) => z(N(v, S.chart, y), "val"), b = 33.3, w = o.height * u("y"), M = o.height * u("h"), A = Math.min(o.width * u("w"), o.width - b - 1.8), E = A / d.length, T = E / (1 + h), k = Y(s, S.chart, "valAx"), F = Y(N(k, S.chart, "majorGridlines"), S.drawing, "ln"), O = Y(k, S.drawing, "defRPr"), H = z(O, "sz", 1400) / 100;
  for (let y = 0; y <= f; y += l) {
    const q = w + M * (1 - y / f);
    n.append(W("line", {
      x1: b,
      x2: b + A,
      y1: q,
      y2: q,
      stroke: ((C = le(F)) == null ? void 0 : C.color) ?? "#d9d9d9",
      "stroke-width": Q(z(F, "w", 9525))
    }));
    const c = W("text", {
      x: b - 14,
      y: q + H * 0.32,
      "text-anchor": "end",
      fill: ((x = le(O)) == null ? void 0 : x.color) ?? "#595959",
      "font-size": H,
      "font-family": nt
    });
    c.textContent = String(y), n.append(c);
  }
  d.forEach((y, q) => {
    const c = M * y / f;
    n.append(W("rect", {
      class: "method-bar",
      "data-value": y,
      fill: p[q],
      x: b + (q + 0.5) * E - T / 2,
      y: w + M - c,
      width: T,
      height: c
    }));
  });
}
function ot(e, t, n, o, a = 1, r = 1) {
  for (const s of wt(e)) {
    const i = s.localName;
    if (!["sp", "pic", "cxnSp", "grpSp", "graphicFrame"].includes(i)) continue;
    const d = Mt(s), p = d.getAttribute("id"), l = i === "grpSp", f = xt(s, l ? "group" : i === "graphicFrame" ? "frame" : "shape"), h = St(f), v = o ?? Rt(h, p), u = W("g", {
      "data-source-id": p,
      "data-source-type": i,
      "data-source-name": d.getAttribute("name") || i,
      "data-region": v,
      transform: l ? Pt(f, h) : qt(f, h)
    }), b = N(s, S.presentation, "spPr"), w = at(b, n.defs);
    if (w && u.setAttribute("filter", w), l) {
      const M = N(f, S.drawing, "chExt");
      ot(s, u, n, v, a * h.width / Q(z(M, "cx")), r * h.height / Q(z(M, "cy")));
    } else if (i === "pic") It(n, s, u, h, p);
    else if (i === "graphicFrame") Ft(s, n, u, h);
    else if (i === "cxnSp") Tt(s, n, u, h, p);
    else {
      const M = Ne(b, n.defs, p);
      (M.fill !== "none" || M.stroke !== "none") && u.append(Et(s, h, M)), Ot(s, u, h, n.defs, a, r);
    }
    t.append(u);
  }
}
function Bt(e) {
  const t = /* @__PURE__ */ new Map();
  for (const n of Array.from(e.getElementsByTagNameNS(S.packageRelationships, "Relationship"))) {
    const o = n.getAttribute("Id"), a = n.getAttribute("Target");
    o && a && t.set(o, a);
  }
  return t;
}
function Ht(e) {
  const t = new DOMParser().parseFromString(e, "application/xml");
  if (t.getElementsByTagName("parsererror").length) throw new Error("The PowerPoint source XML could not be read.");
  return t;
}
async function Nt(e) {
  const t = await fetch(e);
  if (!t.ok) throw new Error(`Could not load ${e} (${t.status}).`);
  return t.text();
}
async function jt(e) {
  const [t, n, o, a, r, s] = await Promise.all([
    "slides/slide1.xml",
    "slides/_rels/slide1.xml.rels",
    "presentation.xml",
    "theme/theme1.xml",
    "charts/chart1.xml",
    "charts/chart2.xml"
  ].map((w) => Nt(et + w).then(Ht)));
  At(a);
  const i = Y(o, S.presentation, "sldSz"), d = Q(z(i, "cx")), p = Q(z(i, "cy")), l = {
    relationships: Bt(n),
    pictures: /* @__PURE__ */ new Map(),
    defs: W("defs"),
    charts: /* @__PURE__ */ new Map([["chart1.xml", r], ["chart2.xml", s]])
  }, f = Y(t, S.presentation, "spTree");
  if (!f || !d || !p) throw new Error("Invalid PowerPoint slide");
  e.setAttribute("viewBox", `0 0 ${d} ${p}`), e.setAttribute("width", String(d)), e.setAttribute("height", String(p));
  const h = W("g", { class: "method-slide" });
  ot(f, h, l);
  const v = W("clipPath", { id: "method-window" }), u = W("rect", { width: d, height: p });
  v.append(u), l.defs.append(v);
  const b = W("g", { "clip-path": "url(#method-window)" });
  return b.append(h), e.replaceChildren(l.defs, b), { width: d, height: p, layer: h, crop: u, pictures: l.pictures };
}
const ee = 0.55, X = 8.85, J = 10.25, oe = 18.55, Ee = oe + 1.76, se = 23, st = [["Overview", 0], ["Early", ee + 0.35], ["Late", J + 0.35], ["Cost", oe + 0.38]], rt = "M3 1.5 14 8 3 14.5Z", Vt = "M3 2h3.5v12H3zM9.5 2H13v12H9.5z", it = "M9 4H4V9M15 4H20V9M4 15V20H9M20 15V20H15", zt = "M5 5L19 19M5 19L19 5", Dt = `
  <div class="method-figure" id="method-figure">
    <figure class="method-reader" aria-label="SKIM framework">
      <p class="method-loading" role="status">Loading figure…</p>
      <svg class="method-scene" role="img" aria-label="Early and late in the task, SKIM selects images, text, actions and memories. A stable prefix, selected history and the current observation go to the agent for its next action. The charts compare input tokens and latency." focusable="false"></svg>
      <figcaption class="method-toolbar">
        <button type="button" data-figure-play disabled>
          <svg aria-hidden="true" viewBox="0 0 16 16"><path d="${rt}"/></svg><span>Play</span>
        </button>
        <div class="chapters" role="group" aria-label="Task stage">
          ${st.map(([e], t) => `<button type="button" aria-pressed="${t === 0}" disabled>${e}</button>`).join("")}
        </div>
        <label class="scrub">
          <input type="range" min="0" max="${se}" step="0.01" value="0" aria-label="Playback position in seconds" disabled>
          <span>0:00 / 0:${se}</span>
        </label>
        <div class="figure-stage" role="status" aria-atomic="true"><b>SKIM</b><span> · Overview</span></div>
        <button type="button" data-figure-expand aria-label="Expand figure" disabled>
          <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="${it}"/></svg>
        </button>
      </figcaption>
      <svg class="method-focus" aria-hidden="true">
        <defs><clipPath id="sc-window"><rect/></clipPath></defs>
        <use href="#sc-figure" clip-path="url(#sc-window)"/>
      </svg>
    </figure>
    <dialog class="method-dialog" aria-label="Expanded SKIM figure"></dialog>
  </div>`;
function Gt(e, t, n) {
  const o = e.layer.parentElement;
  o.id = "sc-figure";
  const a = t.querySelector("rect"), r = (c) => Math.min(1, Math.max(0, c)), s = (c, g, $) => {
    const R = r((c - g) / ($ - g));
    return R * R * (3 - 2 * R);
  }, i = (c, g, $, R, m) => s(c, g, $) * (1 - s(c, R, m)), d = (c, g, $) => c + (g - c) * $, p = [], l = (c, g, $) => {
    const R = W(g, $);
    return c.append(R), R;
  }, f = l(o, "g", { "aria-hidden": "true", "pointer-events": "none" }), h = l(o, "g", { "aria-hidden": "true", "pointer-events": "none" }), v = (c, g) => {
    const $ = r(g).toFixed(3);
    c.getAttribute("opacity") !== $ && c.setAttribute("opacity", $);
  }, u = "#911f27", b = "#c02943", w = "#226b9d", M = "#983b88", A = (c) => 0.81 * i(c, ee, ee + 0.38, se - 0.65, se - 0.05), E = (c) => e.layer.querySelector('[data-source-id="' + c + '"]'), T = ([c, g, $, R], m = 0) => ({ x: c - m, y: g - m, width: $ + m * 2, height: R + m * 2 });
  function k(c, g) {
    const $ = l(f, "rect", { ...T(c), fill: "white" });
    p.push((R) => v($, A(R) * (1 - g(R))));
  }
  function F(c, g, $ = u, R = 3, m = 5, B = 12) {
    const L = l(h, "rect", { ...T(c, R), rx: B, fill: "none", stroke: $, "stroke-width": m });
    p.push((I) => v(L, g(I)));
  }
  function O(c, g, $, R) {
    const m = l(h, "g", { fill: R }), B = l(m, "path", { d: c, fill: "none", stroke: R, "stroke-width": 5.5, "stroke-linecap": "round", pathLength: 1, "stroke-dasharray": "1 1" }), L = l(m, "circle", { r: 8.5, stroke: "white", "stroke-width": 2.5 }), I = B.getTotalLength();
    p.push((V) => {
      const G = i(V, g - 0.04, g + 0.1, $, $ + 0.32);
      if (v(m, n.matches ? 0 : G), !G || n.matches) return;
      const Z = s(V, g, $);
      B.setAttribute("stroke-dashoffset", String(1 - Z));
      const K = B.getPointAtLength(I * Z);
      L.setAttribute("cx", String(K.x)), L.setAttribute("cy", String(K.y));
    });
  }
  function H(c, g, $, R) {
    const m = e.pictures.get(String(c)), B = e.pictures.get(String(g)), L = l(h, "g", {}), I = m.projection.cloneNode(!0);
    I.querySelector("image").setAttribute("opacity", String(1));
    const V = I.querySelector(".method-photo-edge") || l(I, "rect", { fill: "none", width: m.width, height: m.height });
    V.setAttribute("stroke", u), V.setAttribute("stroke-width", String(4)), L.append(I), p.push((G) => {
      v(B.group, 1 - 0.92 * i(G, ee, ee + 0.4, R - 0.24, R));
      const Z = i(G, $ - 0.22, $ + 0.04, R - 0.1, R + 0.08);
      if (v(L, n.matches ? 0 : Z), !Z || n.matches) return;
      const K = s(G, $, R), j = d(m.width, B.width, K), U = d(m.height, B.height, K), _ = 1 - 0.36 * Math.sin(Math.PI * K), ae = d(m.x, B.x, K) + j * (1 - _) / 2, he = d(m.y, B.y, K) + U * (1 - _) / 2;
      L.setAttribute("transform", "translate(" + ae + " " + he + ") scale(" + j * _ / m.width + " " + U * _ / m.height + ")");
    });
  }
  function D({ from: c, to: g, at: $, dest: R }, m) {
    const [B, L, I, V] = $, [G, Z, K, j] = R, U = c.map(E), _ = g.map(E), ae = l(h, "g", {}), he = l(ae, "rect", { rx: 5, fill: "#f7d098", stroke: u, "stroke-width": 3 }), ve = l(ae, "g", {});
    U.forEach((re) => ve.append(re.cloneNode(!0)));
    const de = ve.getBBox(), me = Math.min(1, (I - 9) / de.width, (V - 5) / de.height), pt = (I - de.width * me) / 2 - de.x * me, ht = (V - de.height * me) / 2 - de.y * me;
    ve.setAttribute("transform", "translate(" + pt + " " + ht + ") scale(" + me + ")");
    const ne = m + 0.95;
    p.push((re) => {
      const Ve = i(re, m - 0.42, m - 0.17, ne + 0.07, ne + 0.39), mt = s(re, ne - 0.2, ne + 0.03), ft = i(re, m - 0.42, m - 0.17, m + 0.2, m + 0.53);
      if (U.forEach((Ae) => v(Ae, 1 - ft)), _.forEach((Ae) => v(Ae, 1 - i(re, ee, ee + 0.38, ne - 0.2, ne + 0.03))), v(ae, Ve), !Ve) return;
      const ke = n.matches ? +(re > ne - 0.16) : s(re, m, ne), Me = 1 - 0.19 * Math.sin(ke * Math.PI), ze = n.matches ? ke : s(re, ne - 0.31, ne), De = d(I, K, ze), Ge = d(V, j, ze), gt = d(B + I / 2, G + K / 2, ke), bt = d(L + V / 2, Z + j / 2, ke);
      ae.setAttribute("transform", "translate(" + (gt - Me * De / 2) + " " + (bt - Me * Ge / 2) + ") scale(" + Me + ")"), he.setAttribute("width", String(De)), he.setAttribute("height", String(Ge)), he.setAttribute("fill-opacity", String(1 - 0.9 * mt)), v(ve, 1 - s(re, ne - 0.32, ne - 0.1));
    });
  }
  const P = [
    {
      start: ee,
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
  ], C = (c) => (g) => Math.max(c(g - ee), c(g - J)), x = (c, g) => i(c, g, g + 0.36, 8.08, 8.48);
  k([85, 90, 291, 43], (c) => 1 - s(c, oe - 0.3, oe + 0.2)), k([747, 94, 27, 44], (c) => i(c, X, X + 0.35, J, J + 0.35)), k([747, 138, 26, 584], (c) => 0.12), k([88, 336, 286, 51], (c) => i(c, X - 0.15, X + 0.16, X + 0.56, X + 0.95)), k([88, 387, 286, 203], (c) => i(c, X + 0.05, X + 0.47, J - 0.1, J + 0.28)), F([91, 391, 279, 195], (c) => i(c, X + 0.05, X + 0.47, J - 0.1, J + 0.28)), k([88, 590, 286, 51], (c) => i(c, X + 0.61, X + 0.98, J, J + 0.32)), O("M230 340 V382", X - 0.13, X + 0.39, b), O("M230 595 V637", X + 0.87, J + 0.11, b);
  for (const { start: c, taskY: g, x: $, w: R, center: m, images: B, records: L, skipped: I, route: V } of P) {
    const G = (j) => (U) => j(U - c), Z = G((j) => x(j, 0));
    k([88, g - 4, 286, 203], Z), F([91, g, 279, 195], Z), k([$ - 1, 91, R + 1, 45], Z), k([$ - 1, 136, R + 1, 259], G((j) => x(j, 0) * (1 - 0.7 * s(j, 2.2, 3.72)))), F([$, 100, R, 294], G((j) => i(j, 0, 0.36, 1.34, 1.94))), k([$ - 1, 395, R + 1, 60], G((j) => i(j, 1, 1.35, 3.46, 4.1))), F([m - 97, 408, 194, 34], G((j) => i(j, 1.1, 1.43, 2.98, 3.54)), b, 2, 4, 10), k([$ - 1, 455, R + 1, 269], G((j) => x(j, 1.99) * (1 - 0.36 * s(j, 5.32, 6.16)))), F([$, 457, R, 264], G((j) => i(j, 3.19, 3.57, 4.19, 4.68))), B.forEach(([j, U], _) => {
      const ae = c + 1.68 + _ * 0.185;
      H(j, U, ae, ae + 1.05);
    });
    const K = I.map(E);
    p.push((j) => {
      const U = 1 - 0.84 * i(j - c, 1.24, 1.69, 3.27, 3.9);
      K.forEach((_) => v(_, U));
    }), L.forEach((j) => D(j, c + j.delay)), O(V, c + 4.08, c + 4.95, w), O("M1466 765 H1535", c + 5.92, c + 6.42, M), O("M1626 786 V805", c + 6.6, c + 7.06, M);
  }
  k([390, 724, 1075, 34], C((c) => x(c, 4.03))), k([390, 758, 326, 95], C((c) => x(c, 3.78))), k([716, 758, 49, 95], C((c) => x(c, 4.28))), k([765, 758, 308, 95], C((c) => x(c, 4.57))), k([1073, 758, 50, 95], C((c) => x(c, 4.99))), k([1123, 758, 342, 95], C((c) => x(c, 5.17)));
  for (const [c, g, $] of [[400, 305, 3.78], [774, 289, 4.57], [1134, 317, 5.17]])
    F([c, 764, g, 62], C((R) => i(R, $, $ + 0.31, $ + 0.64, $ + 1)), w, 2, 5, 10);
  F([391, 742, 1071, 107], C((c) => i(c, 5.56, 5.91, 6.22, 6.62)), w, 1, 4), k([1465, 736, 70, 57], C((c) => x(c, 5.84))), k([1535, 736, 189, 52], C((c) => x(c, 6.15))), k([1535, 788, 189, 15], C((c) => x(c, 6.53))), k([1535, 803, 189, 55], C((c) => x(c, 6.85))), F([1538, 744, 175, 41], C((c) => i(c, 6.12, 6.44, 6.72, 7)), M), F([1538, 806, 174, 40], C((c) => i(c, 6.86, 7.17, 8.08, 8.42)), u), k([1476, 90, 303, 81], (c) => s(c, oe, oe + 0.34)), k([1476, 443, 303, 9], (c) => s(c, oe, oe + 0.34));
  for (const [c, g, $, R] of [[175, oe, 63, 453], [456, Ee, 459, 466]]) {
    k([1476, c - 4, 303, 272], (K) => s(K, g, g + 0.42)), F([1484, c, 283, 262], (K) => i(K, g, g + 0.41, g + 1.53, g + 1.9), u, 3, 4);
    const m = E($).querySelector("[data-swoosh]"), B = E(R), [L, I, V, G] = m.getAttribute("data-swoosh").split(" ").map(Number);
    let Z = 1;
    p.push((K) => {
      const j = 1 - s(K, ee, ee + 0.38), U = K < g ? 1 : s(K, g + 0.3, g + 1.23), _ = Math.max(j, s(K, g + 0.32, g + 0.52));
      v(m, _), v(B, Math.max(j, s(K, g + 1.23, g + 1.43)));
      const ae = n.matches ? 1 : U;
      Z !== ae && (m.setAttribute("d", tt(L, I, V, G, ae)), Z = ae);
    });
  }
  function y(c) {
    if (c < ee || c >= se - 0.35) return ["SKIM", "Overview", 0];
    if (c >= oe) return ["Task cost", c < Ee ? "Input Tokens" : "Wall-Clock Latency", 3];
    if (c >= X && c < J) return ["Mid", "Task progress", -1];
    const g = c >= J, $ = c - (g ? J : ee), R = $ < 1.1 ? "Full History" : $ < 3.22 ? "SKIM Select" : $ < 3.78 ? "SKIM Context" : $ < 4.57 ? "Stable Prefix" : $ < 5.17 ? "Selected History" : $ < 6.12 ? "Current Observation" : $ < 6.86 ? "Agent" : "Next Action";
    return [g ? "Late" : "Early", R, g ? 2 : 1];
  }
  function q(c, g) {
    const $ = c >= ee && c < se - 0.35;
    if (t.hasAttribute("data-active") !== $ && t.toggleAttribute("data-active", $), !$ || !g) return;
    let R;
    if (c >= oe) R = [1473, c < Ee ? 162 : 444, 308, 286];
    else if (c >= X && c < J) R = [75, 378, 312, 223];
    else {
      const { x: B, w: L, start: I } = P[c >= J ? 1 : 0], V = c - I;
      if (V < 3.86) {
        const G = n.matches ? +(V >= 2.5) : s(V, 1.55, 3.25);
        R = [B - 10, 90 + G * 324, L + 20, 322];
      } else V < 6.09 ? R = [379 + 378 * (n.matches ? +(V >= 5.16) : s(V, 4.15, 5.69)), 717, 712, 142] : R = [1464, 729, 266, 134];
    }
    const m = R.join(" ");
    if (t.getAttribute("viewBox") !== m) {
      t.setAttribute("viewBox", m);
      for (const [B, L] of Object.entries(T(R))) a.setAttribute(B, String(L));
    }
  }
  return {
    magnify: q,
    draw(c, g) {
      return p.forEach(($) => $(c)), q(c, g), y(c);
    }
  };
}
const Ke = (e) => "0:" + String(Math.floor(e)).padStart(2, "0");
function Kt(e) {
  const t = e.querySelector("#method-figure"), n = t.querySelector("figure"), o = n.querySelector(".method-scene"), a = n.querySelector(".method-loading"), r = matchMedia("(prefers-reduced-motion: reduce)");
  jt(o).then((s) => {
    const i = Gt(s, n.querySelector(".method-focus"), r), d = n.querySelector("[data-figure-play]"), p = n.querySelectorAll(".chapters button"), l = n.querySelector(".scrub input"), f = n.querySelector(".scrub span"), h = n.querySelector(".figure-stage b"), v = n.querySelector(".figure-stage span"), u = n.querySelector("[data-figure-expand]"), b = t.querySelector("dialog");
    let w = 0, M = 0, A = 0, E = !1, T = !1, k = n.clientWidth <= 710, F = !0, O = 0;
    function H() {
      const [y, q, c] = i.draw(w, k);
      l.value = w.toFixed(2);
      const g = Ke(w) + " / " + Ke(se);
      f.textContent !== g && (f.textContent = g), h.textContent !== y && (h.textContent = y), v.textContent !== " · " + q && (v.textContent = " · " + q), O !== c && (p.forEach(($, R) => $.setAttribute("aria-pressed", String(R === c))), O = c);
    }
    function D(y) {
      !E || !n.isConnected || (M && (w = Math.min(se, w + (y - M) / 1e3)), M = y, H(), w >= se ? (F = !1, P(!1)) : A = requestAnimationFrame(D));
    }
    function P(y) {
      cancelAnimationFrame(A), M = 0, E = y, d.querySelector("span").textContent = y ? "Pause" : w >= se ? "Replay" : "Play", d.querySelector("path").setAttribute("d", y ? Vt : rt), y && !document.hidden && (A = requestAnimationFrame(D));
    }
    function C(y, q) {
      F = q, w = y, H(), P(q);
    }
    function x() {
      const y = T && !document.hidden && !r.matches && e.dataset.motion !== "paused";
      P(F && y);
    }
    d.addEventListener("click", () => C(w >= se ? 0 : w, !E)), p.forEach((y, q) => y.addEventListener("click", () => C(st[q][1], q !== 0))), l.addEventListener("input", () => C(l.valueAsNumber, !1)), u.addEventListener("click", () => {
      if (b.open) {
        b.close();
        return;
      }
      t.style.minHeight = t.offsetHeight + "px", b.append(n), b.showModal(), u.setAttribute("aria-label", "Close expanded figure"), u.querySelector("path").setAttribute("d", zt), u.focus({ preventScroll: !0 });
    }), b.addEventListener("close", () => {
      t.prepend(n), t.style.removeProperty("min-height"), u.setAttribute("aria-label", "Expand figure"), u.querySelector("path").setAttribute("d", it), u.focus({ preventScroll: !0 });
    }), new ResizeObserver(([y]) => {
      k = y.contentRect.width <= 710, i.magnify(w, k);
    }).observe(n), "IntersectionObserver" in window && new IntersectionObserver(([c]) => {
      if (c.intersectionRatio >= 0.6) T = !0;
      else if (c.intersectionRatio < 0.1) T = !1;
      else return;
      x();
    }, { threshold: [0, 0.1, 0.6], rootMargin: "-70px 0px 0px" }).observe(n), document.addEventListener("visibilitychange", x), new MutationObserver(x).observe(e, { attributes: !0, attributeFilter: ["data-motion"] }), a.hidden = !0, n.querySelectorAll("button,input").forEach((y) => y.removeAttribute("disabled")), H();
  }).catch((s) => {
    a.textContent = "The figure could not load. Reload the page to try again.", console.error(s);
  });
}
function xe(e, t, n, o) {
  return `<header class="section-head">
    <p class="eyebrow">${t}</p>
    <h2 id="${e}-title">${n}</h2>
  </header>`;
}
function Wt() {
  const e = document.querySelector(".section-nav"), t = [...e.querySelectorAll("a")].map((r) => ({
    link: r,
    target: document.getElementById(r.hash.slice(1))
  })), n = document.querySelector("#paper-abstract");
  let o;
  function a() {
    const r = t[0].target.getBoundingClientRect().top > 1;
    if (e.hidden !== r && (e.hidden = r), r) return;
    const s = Math.min(116, innerHeight * 0.25);
    let i = t[0];
    for (const d of t) {
      if (d.target.getBoundingClientRect().top > s) break;
      i = d;
    }
    scrollY + innerHeight >= document.documentElement.scrollHeight - 2 && (location.hash === "#results" && document.getElementById("results").getBoundingClientRect().top >= -1 || (i = t[t.length - 1])), o !== i.link && (o == null || o.removeAttribute("aria-current"), o = i.link, o.setAttribute("aria-current", "location"));
  }
  e.querySelector('a[href="#paper-abstract"]').addEventListener("click", () => {
    n.open = !0;
  }), window.addEventListener("scroll", a, { passive: !0 }), window.addEventListener("resize", a), window.addEventListener("hashchange", a), new ResizeObserver(a).observe(document.body), a();
}
const be = (e) => {
  const t = Math.floor(e * 10 + 1e-3);
  return `${Math.floor(t / 600)}:${(t % 600 / 10).toFixed(1).padStart(4, "0")}`;
}, ue = matchMedia("(prefers-reduced-motion: reduce)");
function Ut(e, t, n, o) {
  if (typeof IntersectionObserver > "u") return;
  let a = !1, r = !1;
  const s = new IntersectionObserver((d) => {
    a = d.some((p) => p.isIntersecting && p.intersectionRatio >= 0.35), i();
  }, { threshold: 0.35, rootMargin: "-70px 0px 0px" });
  function i() {
    r || !a || document.hidden || e.closest("[hidden]") || n.disabled || n.getAttribute("aria-pressed") === "true" || t.some((d) => d.readyState < 1 || d.error) || ue.matches || (r = !0, s.disconnect(), o());
  }
  t.forEach((d) => {
    d.addEventListener("loadedmetadata", i), d.addEventListener("play", () => {
      r = !0, s.disconnect();
    }, { once: !0 });
  }), document.addEventListener("visibilitychange", i), ue.addEventListener("change", i), s.observe(t[0]);
}
const Zt = `
  <div class="replay-video-retry" data-video-retry hidden>
    <p class="replay-note" role="status">A recording could not load.</p>
    <button class="button" type="button">Reload video</button>
  </div>`;
function Qt(e, t, n) {
  const o = e.querySelector("[data-video-retry]");
  function a() {
    o.hidden = !t.some((r) => r.error);
  }
  t.forEach((r) => {
    r.addEventListener("error", () => {
      n(), a();
    }), r.addEventListener("loadedmetadata", a);
  }), o.querySelector("button").addEventListener("click", () => {
    n();
    const r = String(Date.now());
    for (const s of t.filter((i) => i.error)) {
      const i = new URL(s.src);
      i.searchParams.set("reload", r), s.preload = "metadata", s.src = i.href;
    }
    a();
  }), a();
}
const pe = 25;
function Yt(e, t, n) {
  const o = e.querySelector(".experiment-media"), a = [...o.querySelectorAll("video")], r = e.querySelector(".replay-play"), s = e.querySelector(".replay-scrub input"), i = e.querySelector(".replay-scrub output"), d = e.querySelector("[data-playback-error]"), p = a.map((x) => x.parentElement.querySelector(".clip-end")), l = a.map((x) => x.parentElement.querySelector(".recording-speed"));
  let f = a.map(() => 0), h = 1, v = 0, u = !1, b = !1, w = !0, M = !1, A = 0;
  function E(x) {
    return f[x] > 0 && a[x].currentTime >= f[x] - 1e-3;
  }
  function T() {
    const x = f[v], y = Math.min(x, a[v].currentTime), q = f.map((g) => Math.min(g, y));
    s.value = String(y / h), i.value = `${be(y / h)} / ${be(pe)}`, s.setAttribute("aria-valuetext", i.value);
    const c = E(v);
    r.setAttribute("aria-pressed", String(u)), r.setAttribute("aria-label", u ? "暂停" : c ? "重新播放" : "播放"), p.forEach((g, $) => {
      g.hidden = !E($), l[$].hidden = !g.hidden;
    }), t(q);
  }
  function k(x = !1) {
    w = x, A++, u = b = !1, a.forEach((y) => y.pause()), T();
  }
  function F(x) {
    a.forEach((y, q) => {
      y.currentTime = Math.min(x, f[q]);
    }), T();
  }
  async function O() {
    if (r.disabled || u || e.hidden) return;
    w = !0, E(v) && F(0), d.hidden = !0;
    const x = ++A;
    u = !0, T();
    try {
      await Promise.all(a.map((y, q) => E(q) ? void 0 : y.play()));
    } catch {
      if (A !== x) return;
      k(), d.textContent = "Playback could not start. Try playing again.", d.hidden = !1;
    }
  }
  function H(x) {
    r.disabled = s.disabled = !x;
  }
  function D() {
    if (!a.some((x) => x.readyState < 1 || x.error)) {
      if (f = a.map((x) => x.duration), n.some((x, y) => Math.abs(x - f[y]) >= 0.05)) {
        d.textContent = "The recording lengths do not match the timing data.", d.hidden = !1;
        return;
      }
      v = f.indexOf(Math.max(...f)), h = f[v] / pe, a.forEach((x) => {
        x.defaultPlaybackRate = x.playbackRate = h;
      }), s.max = String(pe), H(!0), T(), C();
    }
  }
  a.forEach((x, y) => {
    x.addEventListener("loadedmetadata", D), x.addEventListener("timeupdate", () => {
      !u || y !== v || x.seeking || (a.forEach((q, c) => {
        if (y === c || q.seeking) return;
        const g = Math.min(f[c], x.currentTime);
        g >= f[c] && !q.paused && q.pause(), (Math.abs(q.currentTime - g) > 0.1 * h || g === f[c] && !E(c)) && (q.currentTime = g);
      }), T());
    }), x.addEventListener("ended", () => {
      y === v && x.ended && u ? k() : T();
    });
  });
  function P() {
    const x = o.getBoundingClientRect();
    (x.top < 70 || x.bottom > innerHeight) && o.scrollIntoView({ block: "start", behavior: "instant" }), O();
  }
  r.addEventListener("click", () => u ? k() : P()), s.addEventListener("input", () => {
    const x = s.valueAsNumber;
    u && (k(), b = !0), w = !1, F(x * h);
  }), s.addEventListener("change", () => {
    b && !E(v) && O(), b = !1;
  }), Qt(e, a, () => {
    k(), H(!1), d.hidden = !0;
  });
  function C() {
    M && !document.hidden && w && !ue.matches && O();
  }
  return typeof IntersectionObserver < "u" && new IntersectionObserver(() => {
    const y = o.getBoundingClientRect(), q = Math.min(innerHeight, y.bottom) - Math.max(70, y.top);
    M = y.height > 0 && q >= 0.35 * y.height, q < 0.1 * y.height && u ? k(!0) : C();
  }, { threshold: [0, 0.1, 0.35], rootMargin: "-70px 0px 0px" }).observe(o), document.addEventListener("visibilitychange", () => {
    document.hidden && u ? k(!0) : C();
  }), ue.addEventListener("change", () => {
    u && ue.matches ? k(!0) : C();
  }), H(!1), D(), () => {
    (u || b) && k(!0);
  };
}
const We = {
  input: "Input tokens",
  cached: "Cached tokens",
  latency: "Request Latency"
}, Te = [
  { name: "Full History", color: "var(--full)" },
  { name: "SKIM", color: "var(--skim)" }
], _t = { time: 0, requests: 0, input: 0, cached: 0, latency: 0 };
function Ue(e, t = !1) {
  const n = t ? Math.floor(e * 10 + 1e-3) / 10 : Math.floor(e);
  return `${Math.floor(n / 60)}:${(n % 60).toFixed(t ? 1 : 0).padStart(t ? 4 : 2, "0")}`;
}
function Xt(e, t) {
  for (let n = e.length - 1; n >= 0; n--)
    if (e[n].time <= t + 1e-3) return e[n];
  return _t;
}
const Jt = new Intl.NumberFormat("en", { notation: "compact", maximumFractionDigits: 1 }), ea = new Intl.NumberFormat("en", { notation: "compact", maximumFractionDigits: 2 });
function ta(e) {
  const t = e.slice(1).map((a, r) => (a.y - e[r].y) / (a.x - e[r].x)), n = e.map((a, r) => {
    const s = t[r - 1], i = t[r];
    return r ? r === t.length ? s : s * i > 0 ? 2 * s * i / (s + i) : 0 : i;
  });
  let o = `M${e[0].x} ${e[0].y}`;
  for (let a = 1; a < e.length; a++) {
    const r = e[a - 1], s = e[a], i = (s.x - r.x) / 3;
    o += `C${r.x + i} ${r.y + i * n[a - 1]} ${s.x - i} ${s.y - i * n[a]} ${s.x} ${s.y}`;
  }
  return o;
}
function aa(e, t, n, o = "real") {
  const a = o === "simulation", r = Math.max(...t.map((u) => u.cuts.length)), s = t.map(({ cuts: u, points: b }) => u.map((w) => Xt(b, w))), i = e.closest(".experiment-panel").id;
  e.innerHTML = `
    <div class="robot-plot-head">
      <div role="group" aria-label="Chart metric">
        ${Object.entries(We).map(([u, b]) => `<button type="button" data-log-metric="${u}" aria-pressed="${u === "input"}">${b}</button>`).join("")}
      </div>
      <span data-difference hidden></span>
    </div>
    <svg role="img"></svg>
    <div class="robot-axis">Task progress · ${n === "Steps" ? "steps completed" : "objects handled"}</div>`;
  const d = e.querySelector("svg"), p = e.querySelector("[data-difference]"), l = [...e.querySelectorAll("button")];
  let f = "input", h = [0, 0];
  function v() {
    const u = d.clientWidth;
    if (!u) return;
    const b = u < 455, w = b ? 37 : 46, M = u - 12, A = d.clientHeight - 25, E = s.map((m) => [0, ...m.map((B) => B[f])]), T = Math.max(...E.map((m) => m.at(-1))), k = a ? f === "latency" ? 10 : 1e4 : f === "latency" ? 60 : 1e5, F = Math.max(1, Math.ceil(T / (3 * k))) * 3 * k, O = (m) => w + m / r * (M - w), H = (m) => A - m / F * (A - 25), D = (m) => f !== "latency" ? (a && m < 1e6 ? Jt : ea).format(m) : !a && m >= 60 ? `${+(m / 60).toFixed(1)}m` : `${+m.toFixed(1)}s`, P = (m, B, L, I = "middle") => `<text x="${m}" y="${B}" text-anchor="${I}">${L}</text>`;
    let C = "";
    for (let m = 0; m <= 3; m++) {
      const B = m * F / 3;
      C += `<path d="M${w} ${H(B)}H${M}" stroke="var(--line)" opacity="${m ? 0.55 : 1}"/>`, C += P(w - 6, H(B) + 4, D(B), "end");
    }
    const x = b && r > (a ? 9 : 6) ? r === 12 ? 2 : 3 : 1;
    for (let m = 0; m <= r; m++)
      m !== r && m % x || (C += P(O(m), A + 18, String(m)));
    const y = Math.min(...h), [q, c] = E.map((m) => m[y]);
    if (p.hidden = y === 0 || q === 0, p.hidden)
      p.textContent = "";
    else {
      const m = Math.round(1e3 * (c / q - 1)) / 10, B = n === "Steps" ? `step ${y}` : n === "Placed" ? `${y} placed` : `${y}/${r} ${n.toLowerCase()}`;
      p.innerHTML = `<strong>${m > 0 ? "+" : ""}${m.toFixed(1)}%</strong> at ${B}`, p.style.color = m < 0 ? "var(--signal)" : "var(--ink)", a || (C += `<path d="M${O(y)} ${H(q)}V${H(c)}" stroke="var(--muted)" stroke-dasharray="3 3"/>`);
    }
    const g = E.map((m, B) => {
      const { color: L } = t[B], I = h[B], V = m.slice(0, I + 1).map((U, _) => ({ x: O(_), y: H(U) })), G = ta(V), Z = `${i}-wash-${B}`;
      C += `<defs><linearGradient id="${Z}" x2="0" y2="1"><stop stop-color="${L}" stop-opacity=".1"/><stop offset="1" stop-color="${L}" stop-opacity="0"/></linearGradient></defs>
        <path d="${G}V${A}H${w}Z" fill="url(#${Z})"/>
        <path d="${G}" stroke="${L}" stroke-width="2.6" fill="none" stroke-linecap="round"/>`, y && y < I && (C += `<circle cx="${O(y)}" cy="${H(m[y])}" r="3" fill="var(--tile)" stroke="${L}" stroke-width="2"/>`);
      const K = B === 0 ? b ? 120 : 144 : 102, j = V[I].x > M - K;
      return { ...V[I], text: `${Te[B].name}  ${D(m[I])}`, color: L, labelWidth: K, alignRight: j };
    }), $ = g.map((m, B) => {
      const L = H(E[1 - B][y]);
      if (m.x > g[1 - B].x || m.y <= L) return m.y - 11;
      if (a && m.alignRight) {
        const I = Math.max(0, Math.floor((m.x - m.labelWidth - w) * r / (M - w)));
        return Math.min(A - 5, H(E[B][I]) + 18);
      }
      return m.alignRight && m.y + 30 < A ? m.y + 27 : m.y + 20 < A ? m.y + 17 : L - 11;
    }), R = g[1].y >= g[0].y ? 1 : 0;
    Math.abs(g[0].x - g[1].x) < 160 && Math.abs($[0] - $[1]) < 17 && ($[1 - R] = Math.max(12, $[R] - 17), $[R] = Math.max($[R], $[1 - R] + 17)), g.forEach((m, B) => {
      const { alignRight: L } = m;
      C += `<circle cx="${m.x}" cy="${m.y}" r="4.5" fill="${m.color}" stroke="var(--tile)" stroke-width="1.5"/>
        <g fill="${m.color}" font-weight="650">${P(m.x + (L ? -5 : 5), $[B], m.text, L ? "end" : "start")}</g>`;
    }), d.innerHTML = C, d.setAttribute("aria-label", `${We[f]} · ${g.map((m) => m.text).join(", ")}`);
  }
  return l.forEach((u) => u.addEventListener("click", () => {
    f = u.dataset.logMetric, l.forEach((b) => b.setAttribute("aria-pressed", String(b === u))), v();
  })), new ResizeObserver(v).observe(d), (u) => {
    u.every((b, w) => b === h[w]) || (h = u, v());
  };
}
const na = "Clear Workspace", oa = [993.3, 2986.9], sa = 50, qe = {
  title: na,
  seconds: oa,
  rate: sa
}, ra = "Arrange Objects", ia = [1296.066667, 4908.745], ca = 82, Pe = {
  title: ra,
  seconds: ia,
  rate: ca
}, la = "Organize Tabletop", da = [1292.1, 3009.966], ua = 51, Re = {
  title: la,
  seconds: da,
  rate: ua
}, pa = "Sort Bottles", ha = [593.533333, 800.2], ma = 14, Ze = {
  title: pa,
  seconds: ha,
  rate: ma
}, fa = [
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
], ye = {
  "robot-yam-double-bottle": {
    ...Ze,
    folder: "bottles",
    robot: "YAM",
    short: "Bottles",
    unit: "Bottles",
    // Charge the return home to the second bottle so the last point covers the whole trial.
    cuts: fa.map((e, t) => [e.cuts[1], Ze.seconds[t]])
  },
  "robot-desk": {
    ...Re,
    folder: "desktop",
    robot: "AGIBOT G2",
    short: "Tabletop",
    unit: "Items",
    // Cumulative durations of the original robot-desk chapters: marker, tissue, laptop, pen case.
    cuts: [
      [358.333333, 583.333333, 900, Re.seconds[0]],
      [500, 1016.666667, 1650, Re.seconds[1]]
    ]
  },
  // Franka camera-time boundaries from assets/real-world/sections/分段对照表.csv.
  "real-robot": {
    ...qe,
    folder: "handoff",
    robot: "Dual-Franka",
    short: "Clear",
    unit: "Objects",
    cuts: [
      [223.3, 436.933333, 785.9, 870, 906.733333, 930.9, 954.1, 965.7, qe.seconds[0]],
      [205, 486, 2009, 2099, 2139, 2189, 2248, 2887, qe.seconds[1]]
    ]
  },
  "robot-packing": {
    ...Pe,
    folder: "packing",
    robot: "Dual-Franka",
    short: "Arrange",
    unit: "Placed",
    cuts: [
      [121.8, 197.2, 282.266667, 376.033334, 463.033334, 551.966667, 648.633334, 773.333334, 899, 1018.866667, 1133.900001, Pe.seconds[0]],
      [170.871667, 463.126667, 866.495, 1620.008333, 1962.685, 2265.21, 2740.475, 3482.785, 3877.75, 4308.195, 4564.035, Pe.seconds[1]]
    ]
  }
}, ga = [
  { ...Te[0], file: "full", index: 1 },
  { ...Te[1], file: "skim", index: 0 }
];
function ba(e, t) {
  const { folder: n, title: o, robot: a, seconds: r, rate: s, cuts: i, unit: d } = ye[t], p = `./assets/replays/complete/${n}/`, l = ga.map((A) => ({ ...A, duration: r[A.index], cuts: i[A.index] })), f = Math.round(Math.max(...r) / pe), h = i[0].length;
  e.innerHTML = `
    <h3 class="robot-title" id="${t}-title"><span>${a}</span> ${o}${n === "handoff" || n === "packing" ? " (Hard)" : ""}</h3>
    <div class="real-replay-videos experiment-media" data-robot="${a}">
      ${l.map(({ name: A, file: E, color: T, duration: k }) => `
        <figure class="replay-frame" style="--run-color:${T}" ${E === "full" ? `id="${t}-full"` : ""}>
          <div class="robot-flags">
            <strong>${A}</strong>
            <span class="recording-speed">${f}×</span>
            <span class="clip-end" hidden>✓ Done</span>
          </div>
          <video muted playsinline preload="metadata" poster="${p}${E === "full" ? "full-" : ""}cover.webp"
            aria-label="${A} · ${o} · ${f}×" src="${p}${E}.mp4?v=${s}x"></video>
          <figcaption>
            <small>${d}</small><b data-progress>0 / ${h}</b>
            <span class="robot-progress" aria-hidden="true">${"<i></i>".repeat(h)}</span>
            <small>Time</small><output aria-live="off" data-original-time aria-label="Camera time of ${Ue(k)}">0:00</output>
          </figcaption>
        </figure>`).join("")}
    </div>
    <div class="replay-scrub">
      <button class="button replay-play" id="${t}-stats-play" type="button" aria-label="播放" aria-pressed="false" disabled></button>
      <input id="${t}-time" type="range" min="0" max="${pe}" step="any" value="0" aria-label="播放进度" disabled>
      <label for="${t}-time"><output id="${t}-clock">0:00.0 / ${be(pe)}</output></label>
    </div>
    <p class="replay-note" data-playback-error role="status" hidden></p>
    ${Zt}
    <div class="robot-log"><p role="status">Loading request log…</p></div>`;
  const v = [...e.querySelectorAll("figure")].map((A) => ({
    video: A.querySelector("video"),
    time: A.querySelector("[data-original-time]"),
    progress: A.querySelector("[data-progress]"),
    bars: [...A.querySelectorAll(".robot-progress i")]
  }));
  let u, b = [0, 0];
  const w = Yt(e, (A) => {
    b = l.map(({ duration: E, cuts: T }, k) => {
      const F = v[k], O = A[k] >= F.video.duration - 1e-3 ? E : Math.min(E, A[k] * s);
      F.time.value = Ue(O);
      const H = T.filter((D) => D <= O).length;
      return F.progress.textContent = `${H} / ${h}`, F.bars.forEach((D, P) => D.classList.toggle("filled", P < H)), H;
    }), u == null || u(b);
  }, l.map((A) => A.duration / s)), M = e.querySelector(".robot-log");
  return fetch(p + "request-log.json").then(async (A) => {
    if (!A.ok) throw new Error("Request log unavailable");
    const E = await A.json();
    u = aa(M, l.map((T) => ({ ...T, points: E[T.index].points })), d), u(b);
  }).catch(() => {
    M.innerHTML = '<p role="status">The request log could not load. Refresh the page to retry.</p>';
  }), w;
}
const ya = [
  {
    id: "libero-po-4",
    benchmark: "LIBERO-PRO",
    paradigm: "Policy Orchestration",
    label: "Object · Task 7 · Seed 2",
    instruction: "Pick the butter and place it in the basket",
    speed: 6,
    requests: [
      12,
      12
    ],
    tokens: [
      351920,
      222898
    ],
    time: [
      183.7,
      154.7
    ]
  },
  {
    id: "libero-po-5",
    benchmark: "LIBERO-PRO",
    paradigm: "Policy Orchestration",
    label: "LIBERO-10 · Task 0 · Seed 2",
    instruction: "put both the cream cheese and the tomato sauce in the basket",
    speed: 6,
    requests: [
      16,
      17
    ],
    tokens: [
      581794,
      338550
    ],
    time: [
      150.5,
      142.4
    ]
  },
  {
    id: "libero-po-1",
    benchmark: "LIBERO-PRO",
    paradigm: "Policy Orchestration",
    label: "Spatial · Task 1 · Seed 2",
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
    label: "Object · Task 1 · Seed 2",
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
    label: "Spatial · Task 9 · Seed 2",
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
    id: "libero-aap-4",
    benchmark: "LIBERO-PRO",
    paradigm: "Agent-as-Policy",
    label: "LIBERO-10 · Task 2 · Seed 0",
    instruction: "turn on the stove and put the pan on it",
    speed: 8,
    requests: [
      26,
      26
    ],
    tokens: [
      1087792,
      438920
    ],
    time: [
      256.1,
      152.9
    ]
  },
  {
    id: "libero-aap-5",
    benchmark: "LIBERO-PRO",
    paradigm: "Agent-as-Policy",
    label: "Goal (Swap) · Task 5 · Seed 1",
    instruction: "Push the plate to the front of the stove",
    speed: 26,
    requests: [
      48,
      59
    ],
    tokens: [
      3697972,
      1404341
    ],
    time: [
      559.6,
      431.6
    ]
  },
  {
    id: "libero-aap-6",
    benchmark: "LIBERO-PRO",
    paradigm: "Agent-as-Policy",
    label: "LIBERO-10 (Swap) · Task 8 · Seed 0",
    instruction: "put both moka pots on the stove",
    speed: 31,
    requests: [
      52,
      54
    ],
    tokens: [
      3666035,
      1114097
    ],
    time: [
      598.3,
      395
    ]
  },
  {
    id: "libero-aap-1",
    benchmark: "LIBERO-PRO",
    paradigm: "Agent-as-Policy",
    label: "LIBERO-10 · Task 4 · Seed 1",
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
    label: "Spatial · Task 2 · Seed 2",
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
    label: "Goal · Task 0 · Seed 2",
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
    id: "libero-cap-4",
    benchmark: "LIBERO-PRO",
    paradigm: "Code-as-Policy",
    label: "LIBERO-10 · Task 3 · Seed 1",
    instruction: "put the bottle in the bottom drawer of the cabinet and close it",
    speed: 13,
    requests: [
      10,
      10
    ],
    tokens: [
      347708,
      248770
    ],
    time: [
      325.7,
      286.3
    ]
  },
  {
    id: "libero-cap-1",
    benchmark: "LIBERO-PRO",
    paradigm: "Code-as-Policy",
    label: "Goal (Swap) · Task 6 · Seed 1",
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
    label: "LIBERO-10 (Swap) · Task 3 · Seed 2",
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
    label: "Object (Swap) · Task 9 · Seed 1",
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
    label: "Close Toaster Oven Door · Seed 10",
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
    id: "robocasa-aap-5",
    benchmark: "RoboCasa365",
    paradigm: "Agent-as-Policy",
    label: "Navigate Kitchen · Seed 3",
    instruction: "Navigate to the sink.",
    speed: 11,
    requests: [
      24,
      25
    ],
    tokens: [
      508147,
      389959
    ],
    time: [
      240.9,
      186.4
    ]
  },
  {
    id: "robocasa-aap-6",
    benchmark: "RoboCasa365",
    paradigm: "Agent-as-Policy",
    label: "Scrub Cutting Board · Seed 5",
    instruction: "Pick up the sponge from the counter and clean the cutting board by briefly scrubbing or pressing down on the cutting board. Once finished, release the sponge.",
    speed: 12,
    requests: [
      53,
      55
    ],
    tokens: [
      1808004,
      1141010
    ],
    time: [
      494.2,
      471
    ]
  },
  {
    id: "robocasa-aap-4",
    benchmark: "RoboCasa365",
    paradigm: "Agent-as-Policy",
    label: "Get Toasted Bread · Seed 3",
    instruction: "Start the toaster. Once the lever pops up, take the bread to the plate on the dining counter.",
    speed: 11,
    requests: [
      40,
      38
    ],
    tokens: [
      1085636,
      680991
    ],
    time: [
      330.8,
      288.5
    ]
  },
  {
    id: "robocasa-aap-1",
    benchmark: "RoboCasa365",
    paradigm: "Agent-as-Policy",
    label: "Navigate Kitchen · Seed 7",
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
    label: "Pick Place Sink to Counter · Seed 9",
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
    label: "Scrub Cutting Board · Seed 4",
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
    id: "robocasa-cap-5",
    benchmark: "RoboCasa365",
    paradigm: "Code-as-Policy",
    label: "Close Fridge · Seed 1",
    instruction: "Close the fridge door.",
    speed: 12,
    requests: [
      11,
      12
    ],
    tokens: [
      342806,
      310960
    ],
    time: [
      561.2,
      427.2
    ]
  },
  {
    id: "robocasa-cap-4",
    benchmark: "RoboCasa365",
    paradigm: "Code-as-Policy",
    label: "Close Fridge · Seed 5",
    instruction: "Close the fridge door.",
    speed: 5,
    requests: [
      10,
      8
    ],
    tokens: [
      294907,
      217037
    ],
    time: [
      214.8,
      148.7
    ]
  },
  {
    id: "robocasa-cap-1",
    benchmark: "RoboCasa365",
    paradigm: "Code-as-Policy",
    label: "Set Up Cutting Station · Seed 2",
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
    label: "Open Cabinet · Seed 4",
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
    label: "Pre-Soak Pan · Seed 4",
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
], Se = ya, fe = [{ key: "full", name: "Full History", color: "var(--full)" }, { key: "nc", name: "SKIM-Zero", color: "var(--skim)" }], Qe = new URL(import.meta.url).searchParams.get("v"), Ce = (e, t) => `./assets/realtime/${e}/${t}${Qe ? "?v=" + encodeURIComponent(Qe) : ""}`, Fe = ([e, t]) => (1 - t / e) * 100, Be = (e) => `−${e.toFixed(1)}%`, va = (e) => e >= 1e6 ? `${(e / 1e6).toFixed(2)}M` : `${Math.round(e / 1e3)}k`, Ye = (e) => `${Math.floor(e / 60)}:${String(Math.floor(e % 60)).padStart(2, "0")}`, $e = [
  { key: "tokens", label: "Input tokens", total: (e) => e.tokens },
  { key: "time", label: "Wall-clock time", total: (e) => e.time }
], ka = `
    <div class="realtime-stage">
      <h3 class="robot-title"><span data-benchmark></span> <span data-task></span></h3>
      <p class="realtime-instruction" data-instruction></p>
      <div class="real-replay-videos experiment-media realtime-pair">
        ${fe.map((e) => `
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
        ${$e.map((e) => `
          <div class="realtime-meter" data-meter="${e.key}">
            <p><span>${e.label}</span><b data-cut></b></p>
            ${fe.map((t) => `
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
function $a(e) {
  const t = [...e.querySelectorAll(".realtime-pair video")], n = [...e.querySelectorAll(".realtime-pair figure")], o = e.querySelector(".replay-play"), a = e.querySelector(".replay-scrub input"), r = e.querySelector("[data-progress]"), s = e.querySelector("[data-instruction]"), i = [...e.querySelectorAll("[data-speed]")], d = [...e.querySelectorAll("[data-state]")], p = e.querySelector("[data-benchmark]"), l = e.querySelector("[data-task]"), f = $e.map((P) => e.querySelector(`[data-meter="${P.key}"]`)), h = /* @__PURE__ */ new Map();
  let v, u, b = 0, w = !1, M = 0, A = 0;
  const E = (P) => (h.has(P) || h.set(P, fetch(Ce(P, "timeline.json")).then((C) => {
    if (!C.ok) throw new Error("Could not load the episode timing.");
    return C.json();
  })), h.get(P));
  function T() {
    if (a.value = String(b), r.value = `${be(b)} / ${be((u == null ? void 0 : u.duration) ?? 0)}`, o.setAttribute("aria-pressed", String(w)), o.setAttribute("aria-label", w ? "暂停" : u && b >= u.duration - 0.05 ? "重新播放" : "播放"), !u) return;
    const P = u.clock;
    let C = 1;
    for (; C < P.length - 1 && P[C][0] < b; ) C++;
    const [x, y] = P[C - 1], [q, c] = P[C], g = (b >= q ? c : y + (c - y) * (q > x ? (b - x) / (q - x) : 1)) + 1e-3, $ = fe.map((L) => u[L.key]), R = $.map((L) => {
      if (g >= L.time) return { tokens: L.tokens, time: L.time, requests: L.requests };
      const I = L.reqs.filter((V) => V[0] <= g);
      return { tokens: I.reduce((V, G) => V + G[1], 0), time: g, requests: I.length };
    }), m = $.map((L) => g < L.time && L.acts.some(([I, V]) => g >= I && g <= V)), B = m.some(Boolean) ? u.motion : u.thinking;
    $.forEach((L, I) => {
      const V = g >= L.time;
      d[I].textContent = m[I] ? "Acting" : "Thinking", d[I].classList.toggle("is-acting", m[I]), d[I].hidden = V, i[I].textContent = `${B}×`, i[I].hidden = V, n[I].querySelector(".clip-end").hidden = !V, n[I].querySelector("[data-clock]").textContent = Ye(R[I].time);
      const G = V ? L.requests : Math.min(L.requests, R[I].requests + 1);
      n[I].querySelector("[data-request-now]").textContent = `${G} / ${L.requests}`;
      const Z = n[I].querySelectorAll("[data-progress-bar] i");
      Z.forEach((K, j) => K.classList.toggle("filled", (j + 1) / Z.length <= R[I].requests / L.requests + 1e-9)), n[I].classList.toggle("is-done", V);
    }), $e.forEach((L, I) => {
      const V = $[0][L.key], G = f[I].querySelectorAll("[data-bar]"), Z = f[I].querySelectorAll("[data-value]"), K = f[I].querySelectorAll("[data-request]");
      R.forEach((j, U) => {
        G[U].style.width = `${Math.min(100, j[L.key] / V * 100)}%`, Z[U].value = L.key === "tokens" ? va(j.tokens) : Ye(j.time);
        const _ = L.key === "tokens" || j.requests === $[U].requests ? j.requests : j.requests + 1;
        K[U].innerHTML = _ ? `<span>Request </span>${_}/${$[U].requests}` : "", G[U].closest(".realtime-bar").classList.toggle("is-done", g >= $[U].time);
      });
    });
  }
  function k() {
    if (!w) return;
    b = t[0].currentTime;
    const P = t[1], C = b - P.currentTime;
    Math.abs(C) > 0.5 ? P.seeking || (P.currentTime = b) : P.playbackRate = Math.max(0.9, Math.min(1.1, 1 + C * 2)), T(), M = requestAnimationFrame(k);
  }
  function F() {
    A++, w = !1, cancelAnimationFrame(M), t.forEach((P) => {
      P.pause(), P.playbackRate = 1;
    });
  }
  function O(P) {
    F(), b = Math.max(0, Math.min(P, (u == null ? void 0 : u.duration) ?? 0)), t.forEach((C) => {
      C.readyState && (C.currentTime = b);
    }), T();
  }
  async function H() {
    if (w) {
      O(t[0].currentTime);
      return;
    }
    if (!u) return;
    O(b >= u.duration - 0.05 ? 0 : b);
    const P = A;
    w = !0, T();
    try {
      await Promise.all(t.map((C) => C.play())), P === A && (M = requestAnimationFrame(k));
    } catch {
      P === A && (F(), T());
    }
  }
  async function D(P, C) {
    F(), v = P, s.textContent = `“${P.instruction.replace(/\.$/, "")}”`, p.textContent = P.benchmark, l.textContent = P.label, $e.forEach((y, q) => {
      f[q].querySelector("[data-cut]").textContent = Be(Fe(y.total(P)));
    }), o.disabled = a.disabled = !0, u = void 0, b = 0, T(), t.forEach((y, q) => {
      y.poster = Ce(P.id, q ? "nc-cover.webp" : "cover.webp"), y.src = Ce(P.id, fe[q].key + ".mp4");
    });
    const x = await E(P.id);
    v === P && (u = x, a.max = String(x.duration), fe.forEach((y, q) => {
      const c = Math.min(x[y.key].requests, 40);
      n[q].querySelector("[data-progress-bar]").innerHTML = "<i></i>".repeat(c);
    }), T(), await Promise.all(t.map((y) => y.readyState ? null : new Promise((q) => y.addEventListener("loadedmetadata", q, { once: !0 })))), v === P && (o.disabled = a.disabled = !1, T(), C && !ue.matches && H()));
  }
  return o.addEventListener("click", () => {
    H();
  }), a.addEventListener("input", () => O(a.valueAsNumber)), t[0].addEventListener("ended", () => {
    w && (F(), b = (u == null ? void 0 : u.duration) ?? b, T());
  }), document.addEventListener("visibilitychange", () => {
    document.hidden && w && O(t[0].currentTime);
  }), Ut(e, t, o, H), {
    select: (P, C) => {
      P !== v && D(P, C);
    },
    stop: () => {
      w && O(t[0].currentTime);
    }
  };
}
const He = Object.keys(ye).map((e) => ({
  id: e,
  kind: "Real robot",
  label: ye[e].title
})), wa = ["Policy Orchestration", "Agent-as-Policy", "Code-as-Policy"], ie = Se.map((e) => ({
  id: e.id,
  benchmark: e.benchmark,
  paradigm: e.paradigm,
  label: `${e.label} (${Be(Fe(e.tokens))} tokens, ${Be(Fe(e.time))} time)`
})), xa = [...new Set(ie.map((e) => e.benchmark))], _e = {
  ...Object.fromEntries(["blue-bowl", "blue-package", "biscuit", "bottle", "sponge", "pink-plate"].map((e) => ["robot-" + e, "real-robot"])),
  "robot-desk-marker": "robot-desk",
  "robot-desk-tissue": "robot-desk",
  "robot-desk-laptop": "robot-desk",
  "robot-desk-pens": "robot-desk",
  "robot-yam-coca-cola": "robot-yam-double-bottle",
  "robot-yam-home": "robot-yam-double-bottle"
};
function Sa(e, t) {
  var n;
  return ((n = e.map(({ id: o }, a) => ({ id: o, index: a })).sort((o, a) => a.id.length - o.id.length).find(({ id: o }) => t === o || t.startsWith(`${o}-`))) == null ? void 0 : n.index) ?? -1;
}
function Ma(e) {
  return e.map(({ id: t, label: n }, o) => `<div class="experiment-panel" id="${t}" role="tabpanel" aria-labelledby="${t}-tab"${o ? " hidden" : ""} tabindex="0">
    <p data-replay-loading role="status">Loading ${n} recording…</p>
  </div>`).join("");
}
const Aa = `
  <section class="shell section" id="experiments" aria-labelledby="experiments-title">
    ${xe("experiments", "Experiments", "<em>SKIM</em> in real-world and simulation tasks.")}
    <h3 class="experiment-group-title">Real-world experiments</h3>
    <div class="robot-workspace" id="robot-tasks">
      <div class="experiment-tabs robot-tabs" role="tablist" aria-label="Real-world tasks">
        ${He.map(({ id: e, label: t }, n) => `
          <button id="${e}-tab" type="button" role="tab" aria-controls="${e}" aria-label="${t}" aria-selected="${n === 0}" tabindex="${n === 0 ? 0 : -1}">
            <img src="./assets/replays/complete/${ye[e].folder}/cover.webp" alt="" loading="lazy" decoding="async">
            <span>${t}</span><span>${ye[e].short}</span>
          </button>`).join("")}
      </div>
      ${Ma(He)}
    </div>
    <h3 class="experiment-group-title" id="simulation-tasks">Simulation</h3>
    <div class="experiment-workspace">
      <div class="simulation-picker">
        <label><span>Benchmark</span><select data-simulation="benchmark"></select></label>
        <label><span>Paradigm</span><select data-simulation="paradigm"></select></label>
        <label><span>Task</span><select data-simulation="task"></select></label>
      </div>
      <div class="experiment-panel realtime-panel" id="simulation-realtime" role="region" aria-label="Real-time comparison" tabindex="0">${ka}</div>
    </div>
  </section>`;
function Ea(e, t) {
  const n = t.map(({ id: p }) => e.querySelector(`#${p}-tab`)), o = t.map(({ id: p }) => e.querySelector(`#${p}`)), a = o.map(() => {
  }), r = o.map(() => !1);
  let s = 0;
  function i(p) {
    r[p] || (r[p] = !0, a[p] = ba(o[p], t[p].id));
  }
  const d = lt(n, o, (p) => {
    var l;
    p !== s && ((l = a[s]) == null || l.call(a)), s = p, i(p);
  });
  return (p, l = !1) => {
    const f = Sa(t, p);
    f >= 0 ? d(f) : l && d(0);
  };
}
function ct(e) {
  var o;
  const t = Se.find((a) => e === a.id);
  if (t) return t.id;
  const n = e.startsWith("libero") ? "LIBERO-PRO" : e.startsWith("robocasa") ? "RoboCasa365" : "";
  return n ? (o = ie.find((a) => a.benchmark === n)) == null ? void 0 : o.id : void 0;
}
function qa(e) {
  const [t, n, o] = ["benchmark", "paradigm", "task"].map((p) => e.querySelector(`[data-simulation="${p}"]`)), a = $a(e.querySelector("#simulation-realtime"));
  let r;
  const s = (p, l, f) => {
    p.innerHTML = l.map((h) => `<option value="${h.value}">${h.label}</option>`).join(""), p.value = f;
  };
  function i(p, l) {
    const f = ie.find((h) => h.id === p);
    s(t, xa.map((h) => ({ value: h, label: h })), f.benchmark), s(n, wa.filter((h) => ie.some((v) => v.benchmark === f.benchmark && v.paradigm === h)).map((h) => ({ value: h, label: h })), f.paradigm), s(o, ie.filter((h) => h.benchmark === f.benchmark && h.paradigm === f.paradigm).map((h) => ({ value: h.id, label: h.label })), f.id), (r == null ? void 0 : r.id) !== p && (r = f, a.select(Se.find((h) => h.id === p), l));
  }
  const d = (p, l) => (ie.find((f) => f.benchmark === p && f.paradigm === l) ?? ie.find((f) => f.benchmark === p)).id;
  return t.addEventListener("change", () => i(d(t.value, n.value), !0)), n.addEventListener("change", () => i(d(t.value, n.value), !0)), o.addEventListener("change", () => i(o.value, !0)), (p, l = !1) => {
    const f = ct(p);
    f ? i(f, !1) : l && i(ie[0].id, !1);
  };
}
function lt(e, t, n) {
  function o(a) {
    t.forEach((r, s) => {
      r.hidden = s !== a;
    }), e.forEach((r, s) => {
      r.setAttribute("aria-selected", String(s === a)), r.tabIndex = s === a ? 0 : -1;
    }), n == null || n(a);
  }
  return e.forEach((a, r) => {
    function s(i) {
      o(i), history.replaceState(null, "", `#${t[i].id}`);
    }
    a.addEventListener("click", () => s(r)), a.addEventListener("keydown", (i) => {
      const d = i.key;
      if (!["ArrowRight", "ArrowLeft", "Home", "End"].includes(d)) return;
      i.preventDefault();
      const p = d === "Home" ? 0 : d === "End" ? e.length - 1 : (r + (d === "ArrowRight" ? 1 : -1) + e.length) % e.length;
      s(p), e[p].focus({ preventScroll: !0 });
    });
  }), o;
}
function Pa(e) {
  const t = Ea(e, He), n = qa(e);
  function o(a, r = !1) {
    const s = Object.keys(_e).find((d) => a === d || a.startsWith(d + "-")), i = !s && !Se.some((d) => d.id === a) && ct(a);
    if (s || i) {
      a = s ? _e[s] : a;
      const d = s ? a : "simulation-tasks";
      history.replaceState(null, "", "#" + d);
      const p = document.getElementById(d);
      requestAnimationFrame(() => p == null ? void 0 : p.scrollIntoView({ behavior: "instant" }));
    }
    t(a, r), n(a, r);
  }
  return o(location.hash.slice(1), !0), o;
}
const Ra = [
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
], Ca = [
  {
    name: "(a) Dual-Franka / Policy Orchestration",
    results: [
      ["Object Clearing", [3, 3], [7.26, 1.5, -79.34], [1504, 674.33, -55.16]],
      ["Assisted Manipulation", [1, 2], [0.84, 0.39, -53.57], [265, 245, -7.55]],
      ["Full Task", [2, 2], [11.14, 2.17, -80.52], [1906, 966.5, -49.29]]
    ]
  },
  {
    name: "(b) Dual-Franka / Agent-as-Policy",
    results: [
      ["6-Object Arrangement", [3, 3], [9.46, 2.12, -77.59], [1989.33, 710, -64.31]],
      ["12-Object Arrangement", [1, 3], [20.12, 4.29, -78.68], [4904, 1211.67, -75.29]]
    ]
  },
  {
    name: "(c) YAM / Policy Orchestration",
    results: [
      ["Bottle Sorting", [3, 3], [10.85, 3.65, -66.35], [1523.17, 796.06, -47.74]]
    ]
  },
  {
    name: "(d) AGIBOT G2 / Agent-as-Policy",
    results: [
      ["Tabletop Tidying", [2, 3], [2.21, 0.87, -60.7], [1181.5, 802, -32.12]]
    ]
  }
], ge = [
  { id: "figure-5", title: "Real world", trials: 3, label: "Task", unit: "M", groups: Ca },
  { id: "table-1", title: "Simulation", group: "Suite", label: "Paradigm", unit: "k", groups: Ra }
];
function La([e, t, n], o, a) {
  const r = o === 0, s = r && a !== void 0, i = n ?? (r ? t - e : (t - e) / e * 100), d = r ? i : -i, p = i < 0 ? "−" : "+", l = i === 0 ? "" : `${p}${Math.abs(i).toFixed(2)}${r ? " pp" : "%"}`, f = (v, u) => {
    const b = s ? `${v}/${a}` : v.toFixed(2);
    return u ? `<strong>${b}</strong>` : b;
  }, h = s ? "" : `<span class="result-change${d < 0 ? " is-worse" : ""}">${l}</span>`;
  return [
    `<td>${f(e, d <= 0)}</td>`,
    `<td class="result-skim">${f(t, d >= 0)}${h}</td>`
  ];
}
function Xe({ id: e, group: t, label: n, unit: o, groups: a, trials: r }, s) {
  const i = r ? `n/${r}` : "%", d = [r ? `Success (${i}) ↑` : "Success rate (%) ↑", `Input tokens (${o}) ↓`, "Latency (s) ↓"], p = s ? 5 : t ? 8 : 7, l = s ? `
    <tr><th scope="col">${n}</th><th scope="col">Method</th>
      <th scope="col">Success<br>(${i}) ↑</th><th scope="col">Tokens<br>(${o}) ↓</th><th scope="col">Latency<br>(s) ↓</th></tr>` : `
    <tr>${t ? `<th scope="col" rowspan="2">${t}</th>` : ""}<th scope="col" rowspan="2">${n}</th>
      ${d.map((h) => `<th scope="colgroup" colspan="2">${h}</th>`).join("")}</tr>
    <tr>${d.map(() => '<th scope="col">Full History</th><th scope="col" class="result-skim">SKIM-Zero</th>').join("")}</tr>`, f = a.map(({ name: h, benchmark: v, results: u }, b) => {
    var A;
    const w = s || !t ? [v, h].filter(Boolean).join(" · ") : v !== ((A = a[b - 1]) == null ? void 0 : A.benchmark) ? v : "", M = u.map(([E, ...T], k) => {
      const F = T.map((O, H) => La(O, H, r));
      return s ? `<tr${k ? ' class="result-break"' : ""}>
          <th scope="rowgroup" rowspan="2">${E}</th><th scope="row">Full History</th>
          ${F.map((O) => O[0]).join("")}</tr>
          <tr><th scope="row" class="result-skim">SKIM-Zero</th>${F.map((O) => O[1]).join("")}</tr>` : `<tr${b && !k && !w ? ' class="result-break"' : ""}>
        ${t && !k ? `<th scope="rowgroup" rowspan="${u.length}">${h}</th>` : ""}
        <th scope="row">${E}</th>${F.flat().join("")}</tr>`;
    }).join("");
    return `<tbody>${w ? `<tr class="result-band"><th scope="rowgroup" colspan="${p}">${w}</th></tr>` : ""}${M}</tbody>`;
  }).join("");
  return `<table class="result-table ${s ? "compact" : "wide"}" aria-labelledby="${e}-tab">
    ${s ? "" : `<colgroup>${t ? "<col>" : ""}<col></colgroup>${d.map(() => '<colgroup><col class="result-full"><col></colgroup>').join("")}`}
    <thead>${l}</thead>${f}
  </table>`;
}
const Oa = `
  <section class="shell section section-tint" id="results" aria-labelledby="results-title">
    ${xe("results", "Results", "<em>SKIM-Zero</em> vs. Full History.")}
    <div class="results-view">
      <div class="experiment-tabs result-tabs" role="tablist" aria-label="Results">
        ${ge.map(({ id: e, title: t }, n) => `<button id="${e}-tab" type="button" role="tab" aria-controls="${e}"
          aria-selected="${n === 0}" tabindex="${n ? -1 : 0}">${t}</button>`).join("")}
      </div>
      ${ge.map((e, t) => `<div id="${e.id}" role="tabpanel" aria-labelledby="${e.id}-tab" tabindex="0"${t ? " hidden" : ""}>
        ${Xe(e, !1)}${Xe(e, !0)}
      </div>`).join("")}
    </div>
  </section>`;
function Ia(e) {
  const t = ge.map(({ id: a }) => e.querySelector(`#${a}-tab`)), n = ge.map(({ id: a }) => e.querySelector(`#${a}`)), o = lt(t, n);
  return (a) => {
    const r = a === "results" ? 0 : ge.findIndex(({ id: s }) => s === a);
    r >= 0 && o(r);
  };
}
const je = (e, t = 0, n = 1) => Math.max(t, Math.min(n, e)), Ta = (e) => {
  const t = je(e);
  return t * t * (3 - 2 * t);
};
function Fa(e) {
  var f;
  const t = matchMedia("(prefers-reduced-motion: reduce)"), n = /* @__PURE__ */ new Map();
  let o = 0, a = 0, r = 0;
  function s(h) {
    o = 0;
    const v = a ? Math.min(0.08, (h - a) / 1e3) : 0;
    if (a && h - a < 32 && !i()) {
      o = requestAnimationFrame(s);
      return;
    }
    a = h, i() || (r += v), n.forEach((u) => {
      u.visible && u.draw(r, i() ? 0 : v);
    }), !i() && [...n.values()].some((u) => u.visible) && (o = requestAnimationFrame(s));
  }
  function i() {
    return t.matches || document.hidden || !l;
  }
  function d() {
    o || (a = 0, o = requestAnimationFrame(s));
  }
  function p() {
    e.dataset.motion = i() ? "paused" : "running", d();
  }
  const l = typeof IntersectionObserver > "u" ? null : new IntersectionObserver((h) => {
    h.forEach((v) => {
      const u = n.get(v.target);
      u && (u.visible = v.isIntersecting);
    }), d();
  }, { rootMargin: "60px 0px" });
  return (f = t.addEventListener) == null || f.call(t, "change", p), document.addEventListener("visibilitychange", p), p(), {
    get reduced() {
      return t.matches || !l;
    },
    get paused() {
      return i();
    },
    refresh: d,
    watch(h, v) {
      n.set(h, { draw: v, visible: !l }), l == null || l.observe(h), v(r, 0);
    }
  };
}
function Ba(e, t) {
  const n = (o) => {
    const a = Math.sin(o * 127.1 + 311.7) * 43758.5453;
    return a - Math.floor(a);
  };
  ["context", "results"].forEach((o) => {
    const a = e.querySelector(`#${o} .section-head`), r = document.createElement("canvas");
    r.width = 360, r.height = 240, r.className = "particle-glyph", r.setAttribute("aria-hidden", "true"), a.append(r), a.classList.add("has-glyph");
    const s = document.createElement("canvas");
    s.width = 60, s.height = 40;
    const i = s.getContext("2d");
    i.strokeStyle = "#fff", i.fillStyle = "#fff", i.lineWidth = 2, [10, 23, 36, 49].forEach((v, u) => i.fillRect(v, 32 - (u + 1) * 6, 6, (u + 1) * 6)), i.fillRect(7, 34, 50, 1);
    const d = i.getImageData(0, 0, 60, 40).data, p = [];
    for (let v = 0; v < 40; v++) for (let u = 0; u < 60; u++) {
      if (d[(v * 60 + u) * 4 + 3] < 100) continue;
      const b = v * 60 + u, w = Math.sqrt(-2 * Math.log(Math.max(1e-4, n(b + 1)))) * 90, M = n(b + 2) * Math.PI * 2;
      p.push({ x: u * 6, y: v * 6, x0: 180 + Math.cos(M) * w, y0: 120 + Math.sin(M) * w, delay: n(b + 3) * 0.24 });
    }
    const l = r.getContext("2d"), f = getComputedStyle(a).getPropertyValue("--ink").trim() || "#eef0ff";
    let h = 0;
    t.watch(a, (v, u) => {
      const b = r.getBoundingClientRect().top, w = t.reduced ? 1 : je((innerHeight * 0.95 - b) / Math.max(1, innerHeight * 0.6));
      h += (w - h) * (u ? 1 - Math.exp(-u / 0.14) : 1), l.clearRect(0, 0, 360, 240), l.fillStyle = f;
      for (let M = 0; M < 180; M++) {
        const A = n(M + Math.floor(v * 2) * 53);
        A < 0.65 || (l.globalAlpha = (0.08 + A * 0.1) * (1 - h * 0.6), l.fillRect(Math.floor(n(M) * 60) * 6, Math.floor(n(M + 9) * 40) * 6, 3, 3));
      }
      p.forEach((M, A) => {
        const E = Ta((h - M.delay) / (1 - M.delay)), T = M.x0 + (M.x - M.x0) * E, k = M.y0 + (M.y - M.y0) * E;
        l.fillStyle = A % 11 === 0 ? "#911f27" : f, l.globalAlpha = 0.35 + E * 0.6, l.fillRect(T, k, 1.5 + E * 2, 1.5 + E * 2), E > 0 && E < 0.95 && (l.strokeStyle = "#911f27", l.globalAlpha = 0.1 * Math.sin(E * Math.PI), l.beginPath(), l.moveTo(M.x0, M.y0), l.lineTo(T, k), l.stroke());
      }), l.globalAlpha = 1, r.dataset.progress = h.toFixed(2);
    });
  });
}
function Ha(e, t) {
  if (typeof IntersectionObserver > "u") return;
  const n = new IntersectionObserver((o) => o.forEach((a) => {
    a.isIntersecting && (a.target.classList.add("is-revealed"), n.unobserve(a.target), a.target.matches(".results") && a.target.querySelectorAll("dd").forEach((r) => {
      const s = r.textContent, i = s.match(/^([−+]?)(\d+(?:\.\d+)?)(.*)$/);
      if (!i || s.includes("→") || t.reduced || t.paused) return;
      const d = performance.now(), p = i[2].includes(".") ? 1 : 0;
      function l(f) {
        const h = t.paused ? 1 : je((f - d) / 1100);
        r.textContent = i[1] + (Number(i[2]) * (1 - Math.pow(1 - h, 3))).toFixed(p) + i[3], h < 1 ? requestAnimationFrame(l) : r.textContent = s;
      }
      requestAnimationFrame(l);
    }));
  }), { threshold: 0.16 });
  e.querySelectorAll(".section-head h2, .results").forEach((o) => {
    if (o.matches("h2")) {
      const a = document.createElement("span");
      a.className = "reveal-line";
      const r = document.createElement("span");
      r.append(...o.childNodes), a.append(r), o.append(a);
    }
    o.classList.add("scroll-reveal"), n.observe(o);
  });
}
function Na(e) {
  const t = Fa(e);
  Ba(e, t), Ha(e, t);
}
function ja(e) {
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
    e.querySelectorAll(o).forEach((r, s) => {
      var i;
      r.getBoundingClientRect().top < innerHeight || (r.classList.add("enter", `enter-${a}`), (i = r.parentElement) != null && i.classList.contains("grid") && r.style.setProperty("--enter-delay", `${s * 90}ms`), n.observe(r));
    });
}
const te = document.querySelector("#app");
if (!te) throw new Error("Missing #app root element.");
const Va = {
  tokens: { label: "Input tokens", values: [20.1, 4.3], unit: "M", reduction: "78.6%" },
  latency: { label: "Latency", values: [81.7, 20.2], unit: " min", reduction: "75.3%" }
};
te.innerHTML = `
  <section class="shell section" id="glance" aria-labelledby="glance-title">
    ${xe("glance", "At a Glance", "From multimodal history to a <em>compact decision state.</em>")}
    ${Dt}
  </section>
  <section class="shell section section-tint" id="method" aria-labelledby="method-title">
    ${xe("method", "Method", "How SKIM <em>scores and selects</em> records.")}
    ${vt}
  </section>
  ${Aa}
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
  ${Oa}
  <section class="shell section citation" id="citation" aria-labelledby="citation-title">
    <h2 id="citation-title">BibTeX</h2>
    <p>Camera-ready citation pending.</p>
  </section>
  <footer class="shell footer"><a class="wordmark" href="#top">SKIM<span>.</span></a><a href="#top">Back to top ↑</a></footer>
`;
Na(te);
Wt();
Kt(te);
kt(te);
ja(te);
const za = te.querySelector("#comparison");
function dt(e) {
  const { label: t, values: n, unit: o, reduction: a } = Va[e];
  za.innerHTML = `
    <p class="chart-summary"><strong>${a} lower</strong> <span>${t.toLowerCase()} with SKIM</span></p>
    ${n.map((r, s) => `
      <div class="bar-row">
        <span>${s === 0 ? "Full History" : "SKIM"}</span><strong>${r.toFixed(1)}${o}</strong>
        <div class="track" aria-hidden="true"><div class="bar ${s === 1 ? "skim-bar" : ""}" style="width:${r / Math.max(...n) * 100}%"></div></div>
      </div>`).join("")}`;
}
const Je = te.querySelectorAll("[data-metric]");
Je.forEach((e) => e.addEventListener("click", () => {
  Je.forEach((t) => t.setAttribute("aria-pressed", String(t === e))), dt(e.dataset.metric === "latency" ? "latency" : "tokens");
}));
const Da = Pa(te), Ga = Ia(te);
dt("tokens");
function ut() {
  var o, a;
  const e = location.hash.slice(1);
  Da(e), Ga(e);
  const t = document.getElementById(e);
  if (!t || !(te != null && te.contains(t))) return;
  const n = t.closest(".replay-information-dialog");
  n && !n.open && ((a = (o = n.parentElement) == null ? void 0 : o.querySelector("[data-information-open]")) == null || a.click());
  for (let r = t.parentElement; r && r !== te; r = r.parentElement)
    r instanceof HTMLDetailsElement && (r.open = !0);
  requestAnimationFrame(() => t.scrollIntoView({ behavior: "instant" }));
}
ut();
window.addEventListener("hashchange", ut);
