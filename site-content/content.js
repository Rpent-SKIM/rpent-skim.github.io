const jt = (t) => Math.round((t - 43.9) * 60), Ce = (t) => Math.floor(t / 60) + ":" + String(Math.floor(t % 60)).padStart(2, "0"), Nt = [
  { at: 43.9, label: "History" },
  { at: 61.2, label: "Score" },
  { at: 74, label: "Select" },
  { at: 84.8, label: "Render" },
  { at: 96.7, label: "Retention" },
  { at: 104.4, label: "Feedback" }
], pt = (t) => `<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path d="${t}"/></svg>`, Bt = pt("M6 4L19 12 6 20Z"), Te = pt("M8 5V19M16 5V19"), Oe = pt("M4 10a8 8 0 1 1 2 8M4 4v6h6"), he = pt("M3 9V4h6m6 0h6v5m0 6v5h-6M9 20H3v-5"), Fe = pt("M9 4v5H3m12-5v5h6m0 6h-6v5M9 20v-5H3"), wt = (t, e, n) => `<button type="button" data-mf-${t} aria-label="${e}" title="${e}">${n}</button>`, He = `
  <div class="method-film" data-method-film>
    <div class="mf-player" role="region" aria-label="SKIM Method animation">
      <div class="mf-chapters" role="group" aria-label="Play from a chapter">
        ${Nt.map(({ at: t, label: e }, n) => `<button type="button" data-film-chapter="${n}" title="${e} · ${Ce(jt(t) / 60)}"><span>0${n + 1}</span>${e}</button>`).join("")}
      </div>
      <div class="mf-stage">
        <div class="mf-window" tabindex="0" role="button" aria-label="Play animation">
          <video data-film-video playsinline muted preload="none" width="1920" height="1080"
            poster="./assets/method-robot/method-poster.jpg" src="./assets/method-robot/method-animation.mp4"></video>
          <span class="mf-start">${Bt} Play walkthrough · 1:09</span>
        </div>
        <div class="mf-error" role="alert" hidden>Video unavailable. <button type="button" data-mf-retry>Retry</button></div>
      </div>
      <div class="mf-tools">
        <div class="mf-buttons">
          ${wt("toggle", "Play", Bt)}
          ${wt("prev", "Previous frame (,)", pt("M5 5v14M19 5L9 12l10 7Z"))}
          ${wt("next", "Next frame (.)", pt("M19 5v14M5 5l10 7L5 19Z"))}
          <span class="mf-time">1:09</span>
          <select aria-label="Playback speed" title="Playback speed" data-mf-speed>
            ${[0.5, 0.75, 1, 1.25, 1.5, 2].map((t) => `<option value="${t}" ${t === 1 ? "selected" : ""}>${t}×</option>`).join("")}
          </select>
          ${wt("zoom", "Zoom in 2× and drag to pan", pt("M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0ZM15 15l6 6M7 10h6M10 7v6"))}
          ${wt("full", "Full screen", he)}
        </div>
      </div>
    </div>
  </div>`;
function je(t) {
  var C;
  const e = t.querySelector("[data-method-film]"), n = (b) => e.querySelector(b), s = n(".mf-player"), o = n(".mf-window"), a = n("video"), r = n("[data-mf-toggle]"), i = n("[data-mf-zoom]"), c = n("[data-mf-full]"), p = [...e.querySelectorAll("[data-film-chapter]")], l = matchMedia("(prefers-reduced-motion: reduce)"), g = (C = navigator.connection) == null ? void 0 : C.saveData;
  let m = -1, $ = 0, h = null, k = !1, R = !l.matches && !g, A = !1, M = 0, x = 0;
  const O = (b, H, W) => Math.max(H, Math.min(b, W)), S = () => h ?? O(Math.floor(a.currentTime * 60 + 1e-3), 0, 4135), T = (b, H) => {
    b.title = H, b.setAttribute("aria-label", H);
  };
  function j(b, H) {
    M = O(b, -50, 50), x = O(H, -50, 50), a.style.transform = A ? `translate(${M}%, ${x}%) scale(2)` : "";
  }
  function I() {
    const b = S(), H = Nt.reduce((W, K, Y) => b >= jt(K.at) ? Y : W, 0);
    m !== H && (m = H, p.forEach((W, K) => K === m ? W.setAttribute("aria-current", "step") : W.removeAttribute("aria-current")));
  }
  function N() {
    const b = a.ended ? "Replay" : a.paused ? "Play" : "Pause";
    T(r, b), o.setAttribute("aria-label", b + " animation"), r.innerHTML = a.ended ? Oe : a.paused ? Bt : Te, cancelAnimationFrame($);
    const H = () => {
      I(), a.paused || ($ = requestAnimationFrame(H));
    };
    H();
  }
  function B(b) {
    o.classList.add("mf-started"), h = O(Math.round(b), 0, 4135), a.readyState >= 1 ? (a.currentTime = h / 60, h = null) : a.preload === "none" && (a.preload = "auto", a.load()), I();
  }
  async function V() {
    a.ended && B(0), R = !1;
    try {
      await a.play();
    } catch {
      N();
    }
  }
  function E() {
    R = !1, a.pause();
  }
  function w() {
    a.paused ? V() : E();
  }
  function F(b) {
    E(), B(S() + b);
  }
  a.addEventListener("loadedmetadata", () => {
    h !== null && B(h), n(".mf-error").hidden = !0;
  }), a.addEventListener("playing", () => o.classList.add("mf-started")), a.addEventListener("error", () => {
    n(".mf-error").hidden = !1;
  }), n("[data-mf-retry]").onclick = () => {
    a.load(), V();
  };
  for (const b of ["play", "pause", "ended"]) a.addEventListener(b, N);
  a.addEventListener("seeked", I), r.onclick = w, n("[data-mf-prev]").onclick = () => F(-1), n("[data-mf-next]").onclick = () => F(1);
  const d = n("[data-mf-speed]");
  d.onchange = () => {
    a.defaultPlaybackRate = a.playbackRate = Number(d.value);
  }, p.forEach((b, H) => b.onclick = () => {
    B(jt(Nt[H].at)), V();
  }), i.onclick = () => {
    A = !A, o.classList.toggle("mf-zoom", A), i.setAttribute("aria-pressed", String(A)), T(i, A ? "Restore full view" : "Zoom in 2× and drag to pan");
  };
  let v = null, y = !1;
  o.onpointerdown = (b) => {
    y = !1, !(!A || !b.isPrimary) && (v = { id: b.pointerId, left: b.clientX, top: b.clientY, x: M, y: x }, o.setPointerCapture(b.pointerId));
  }, o.onpointermove = (b) => {
    if (!v || v.id !== b.pointerId) return;
    const H = b.clientX - v.left, W = b.clientY - v.top;
    Math.abs(H) + Math.abs(W) > 4 && (y = !0), y && j(v.x + H * 100 / o.clientWidth, v.y + W * 100 / o.clientHeight);
  }, o.onlostpointercapture = () => {
    v = null;
  }, o.onclick = () => {
    y || w();
  }, s.onkeydown = (b) => {
    if (!(b.altKey || b.ctrlKey || b.metaKey || b.target === d)) {
      if (b.key === "," || b.key === ".") F(b.key === "," ? -1 : 1);
      else if (b.target === o && [" ", "Enter"].includes(b.key)) w();
      else if (b.target === o && b.key.startsWith("Arrow"))
        if (A) j(
          M + (b.key === "ArrowLeft" ? 10 : b.key === "ArrowRight" ? -10 : 0),
          x + (b.key === "ArrowUp" ? 10 : b.key === "ArrowDown" ? -10 : 0)
        );
        else if (["ArrowLeft", "ArrowRight"].includes(b.key)) B(S() + (b.key === "ArrowLeft" ? -5 : 5) * 60);
        else return;
      else return;
      b.preventDefault();
    }
  };
  const P = () => {
    const b = document.fullscreenElement === s || s.classList.contains("mf-expanded");
    T(c, b ? "Exit full screen" : "Full screen"), c.innerHTML = b ? Fe : he;
  };
  document.addEventListener("fullscreenchange", P), c.onclick = async () => {
    if (document.fullscreenElement === s) await document.exitFullscreen();
    else if (s.classList.contains("mf-expanded")) s.classList.remove("mf-expanded");
    else
      try {
        await s.requestFullscreen();
      } catch {
        s.classList.add("mf-expanded");
      }
    P();
  }, document.addEventListener("keydown", (b) => {
    b.key === "Escape" && s.classList.contains("mf-expanded") && c.click();
  });
  function f() {
    document.hidden || !k ? a.paused || (R = !0, a.pause()) : R && V();
  }
  "IntersectionObserver" in window && (new IntersectionObserver(([b]) => {
    k = b.intersectionRatio >= 0.5 || b.intersectionRect.height >= innerHeight * 0.65, f();
  }, { threshold: [0, 0.25, 0.5, 0.75, 1] }).observe(o), document.addEventListener("visibilitychange", f)), N();
}
const me = "./assets/method-source/", L = {
  presentation: "http://schemas.openxmlformats.org/presentationml/2006/main",
  drawing: "http://schemas.openxmlformats.org/drawingml/2006/main",
  relationships: "http://schemas.openxmlformats.org/officeDocument/2006/relationships",
  packageRelationships: "http://schemas.openxmlformats.org/package/2006/relationships",
  chart: "http://schemas.openxmlformats.org/drawingml/2006/chart"
}, X = (t) => t / 12700, Ne = "http://www.w3.org/2000/svg", mt = {};
function U(t, e = {}) {
  const n = document.createElementNS(Ne, t);
  for (const [s, o] of Object.entries(e)) n.setAttribute(s, String(o));
  return n;
}
function z(t, e, n) {
  if (!t) return null;
  for (const s of Array.from(t.children))
    if (s.namespaceURI === e && s.localName === n) return s;
  return null;
}
function _(t, e, n) {
  return (t == null ? void 0 : t.getElementsByTagNameNS(e, n).item(0)) ?? null;
}
function D(t, e, n = 0) {
  const s = t == null ? void 0 : t.getAttribute(e);
  if (s == null || s === "") return n;
  const o = Number(s);
  return Number.isFinite(o) ? o : n;
}
function Be(t) {
  return Array.from(t.children).filter((e) => e.namespaceURI === L.presentation);
}
function Ve(t, e) {
  let n = null;
  if (e === "group") n = z(t, L.presentation, "grpSpPr");
  else {
    if (e === "frame") return z(t, L.presentation, "xfrm");
    n = z(t, L.presentation, "spPr");
  }
  return z(n, L.drawing, "xfrm");
}
function ze(t) {
  const e = z(t, L.drawing, "off") ?? z(t, L.presentation, "off"), n = z(t, L.drawing, "ext") ?? z(t, L.presentation, "ext");
  return {
    x: X(D(e, "x")),
    y: X(D(e, "y")),
    width: X(D(n, "cx")),
    height: X(D(n, "cy"))
  };
}
function We(t) {
  const e = z(t, L.presentation, {
    sp: "nvSpPr",
    pic: "nvPicPr",
    cxnSp: "nvCxnSpPr",
    grpSp: "nvGrpSpPr",
    graphicFrame: "nvGraphicFramePr"
  }[t.localName] ?? "nvSpPr");
  return z(e, L.presentation, "cNvPr");
}
function De(t) {
  const e = _(t, L.drawing, "clrScheme");
  for (const n of Array.from((e == null ? void 0 : e.children) ?? [])) {
    const s = n.firstElementChild;
    mt[n.localName] = (s == null ? void 0 : s.getAttribute("lastClr")) || (s == null ? void 0 : s.getAttribute("val")) || "000000";
  }
  Object.assign(mt, { tx1: mt.dk1, tx2: mt.dk2, bg1: mt.lt1, bg2: mt.lt2 });
}
function Vt(t) {
  const e = (t == null ? void 0 : t.getAttribute("val")) ?? "", n = ((t == null ? void 0 : t.localName) === "schemeClr" ? mt[e] : e) || "000000", s = [0, 2, 4].map((p) => parseInt(n.slice(p, p + 2), 16) / 255), o = (p, l) => D(z(t, L.drawing, p), "val", l * 1e5) / 1e5, a = (Math.min(...s) + Math.max(...s)) / 2, r = Math.max(0, Math.min(1, a * o("lumMod", 1) + o("lumOff", 0))), i = Math.min(r, 1 - r) / (Math.min(a, 1 - a) || 1);
  return { color: "#" + s.map((p) => {
    const l = Number.isFinite(p) ? r + i * (p - a) : 0;
    return Math.round(255 * Math.max(0, Math.min(1, l))).toString(16).padStart(2, "0");
  }).join(""), opacity: o("alpha", 1) };
}
function gt(t) {
  const e = z(t, L.drawing, "solidFill");
  if (!e) return null;
  const n = Array.from(e.children).find((s) => s.namespaceURI === L.drawing) ?? null;
  return Vt(n);
}
function Ut(t, e, n) {
  var i;
  const s = { fill: "none", stroke: "none" };
  if (!t) return s;
  const o = gt(t);
  o && (s.fill = o.color, o.opacity < 1 && (s["fill-opacity"] = String(o.opacity)));
  const a = z(t, L.drawing, "gradFill");
  if (a) {
    const c = `ppt-gradient-${n}`, p = z(a, L.drawing, "lin"), l = D(p, "ang") / 6e4 * Math.PI / 180, g = Math.cos(l) * 0.5, m = Math.sin(l) * 0.5, $ = U("linearGradient", {
      id: c,
      x1: `${50 - g * 100}%`,
      y1: `${50 - m * 100}%`,
      x2: `${50 + g * 100}%`,
      y2: `${50 + m * 100}%`
    }), h = z(a, L.drawing, "gsLst");
    for (const k of Array.from((h == null ? void 0 : h.children) ?? []).sort((R, A) => D(R, "pos") - D(A, "pos"))) {
      const R = D(k, "pos") / 1e3, A = Array.from(k.children).find((x) => x.namespaceURI === L.drawing) ?? null, M = Vt(A);
      $.append(U("stop", { offset: `${R}%`, "stop-color": M.color, "stop-opacity": M.opacity }));
    }
    e.append($), s.fill = `url(#${c})`;
  }
  const r = z(t, L.drawing, "ln");
  if (r) {
    const c = z(r, L.drawing, "noFill"), p = _(t.parentElement, L.drawing, "lnRef"), l = gt(r) ?? (!c && p && Vt(p.firstElementChild));
    if (l) {
      s.stroke = l.color, s["stroke-width"] = String(X(D(r, "w", 9525))), s["stroke-linecap"] = r.getAttribute("cap") === "rnd" ? "round" : "butt", s["stroke-linejoin"] = "round", l.opacity < 1 && (s["stroke-opacity"] = String(l.opacity));
      const g = (i = z(r, L.drawing, "prstDash")) == null ? void 0 : i.getAttribute("val");
      if (g && g !== "solid") {
        const m = Number(s["stroke-width"]);
        s["stroke-dasharray"] = g === "sysDash" ? `${3 * m} ${m}` : `${4 * m} ${3 * m}`;
      }
    } else c && (s.stroke = "none");
  }
  return s;
}
function fe(t, e, n, s, o) {
  const a = (T, j, I) => {
    const N = o * T, B = e + o * (j - e);
    return [N, B, 2 * (1 - o) * N + o * o * (t - s), B * (1 - o) + o * (j + o * (I - j))];
  }, [r, i, c, p] = a(0.24 * t, 0.16 * n, n / 2), [l, g, m, $] = a(0.31 * t, 1.14 * n, 1.5 * n), h = Math.atan2((n - e) * (1 - o), 0.275 * t * (1 - o) + (t - s - 0.275 * t) * o), k = Math.cos(h), R = Math.sin(h), A = Math.sqrt(o), M = s * Math.tan(Math.PI / 30), x = (c + m) / 2, O = (p + $) / 2 + M * o, S = (n + M) * A;
  return `M0 ${e} Q${r} ${i} ${c} ${p} L${x + R * S} ${O - k * S} ${x + k * s * A} ${O + R * s * A} ${x - R * S} ${O + k * S} ${m} ${$} Q${l} ${g} 0 ${e}Z`;
}
function Ge(t, e, n) {
  const s = z(z(t, L.presentation, "spPr"), L.drawing, "prstGeom"), o = (s == null ? void 0 : s.getAttribute("prst")) ?? "rect", { width: a, height: r } = e, i = Math.min(a, r), c = (l, g) => {
    var $, h;
    const m = Array.from((($ = z(s, L.drawing, "avLst")) == null ? void 0 : $.children) ?? []).find((k) => k.getAttribute("name") === l);
    return m ? Number((h = m.getAttribute("fmla")) == null ? void 0 : h.split(" ")[1]) / 1e5 : g;
  }, p = (l) => U("path", { d: l, ...n });
  if (o === "line") return U("line", { x1: 0, y1: 0, x2: a, y2: r, ...n });
  if (o === "ellipse") return U("ellipse", { cx: a / 2, cy: r / 2, rx: a / 2, ry: r / 2, ...n });
  if (o === "downArrow") {
    const l = a * (1 - c("adj1", 0.5)) / 2, g = Math.max(0, r - i * c("adj2", 0.5));
    return p(`M${l} 0 H${a - l} V${g} H${a} L${a / 2} ${r} 0 ${g} H${l}Z`);
  }
  if (o === "plus") {
    const l = i * c("adj", 0.25);
    return p(`M${l} 0H${a - l}V${l}H${a}V${r - l}H${a - l}V${r}H${l}V${r - l}H0V${l}H${l}Z`);
  }
  if (o === "swooshArrow") {
    const l = i * c("adj1", 0.25), g = i * c("adj2", 0.25), m = p(fe(a, r, l, g, 1));
    return m.setAttribute("data-swoosh", [a, r, l, g].join(" ")), m;
  }
  if (o === "round2SameRect") {
    const l = i * c("adj1", 0.16667);
    return p(`M0 ${r}V${l}A${l} ${l} 0 0 1 ${l} 0H${a - l}A${l} ${l} 0 0 1 ${a} ${l}V${r}Z`);
  }
  return U("rect", { width: a, height: r, rx: o === "roundRect" ? i * c("adj", 0.16667) : 0, ...n });
}
function Ke(t, e) {
  const n = D(t, "rot") / 6e4, s = (t == null ? void 0 : t.getAttribute("flipH")) === "1" ? -1 : 1, o = (t == null ? void 0 : t.getAttribute("flipV")) === "1" ? -1 : 1, a = e.width / 2, r = e.height / 2;
  return `translate(${e.x} ${e.y}) translate(${a} ${r}) rotate(${n}) scale(${s} ${o}) translate(${-a} ${-r})`;
}
function Ze(t, e) {
  const n = z(t, L.drawing, "chOff"), s = z(t, L.drawing, "chExt"), o = s && X(D(s, "cx")) ? e.width / X(D(s, "cx")) : 1, a = s && X(D(s, "cy")) ? e.height / X(D(s, "cy")) : 1, r = D(t, "rot") / 6e4, i = (t == null ? void 0 : t.getAttribute("flipH")) === "1" ? -1 : 1, c = (t == null ? void 0 : t.getAttribute("flipV")) === "1" ? -1 : 1, p = e.width / 2, l = e.height / 2;
  return `translate(${e.x} ${e.y}) translate(${p} ${l}) rotate(${r}) scale(${i} ${c}) translate(${-p} ${-l}) scale(${o} ${a}) translate(${-X(D(n, "x"))} ${-X(D(n, "y"))})`;
}
function Ue({ x: t, y: e, width: n, height: s }, o) {
  const a = t + n / 2, r = e + s / 2;
  return ["572", "546", "749", "570", "4", "3"].includes(o) ? "paper" : a < 390 ? "task" : r > 730 ? a < 1464 ? "request" : "agent" : a > 1464 ? "cost" : a < 761 ? r < 395 ? "early-history" : "early-selection" : r < 395 ? "late-history" : "late-selection";
}
function ge(t, e) {
  const n = z(z(t, L.drawing, "effectLst"), L.drawing, "outerShdw");
  if (!n) return "";
  const s = X(D(n, "blurRad")) / 2, o = X(D(n, "dist")), a = D(n, "dir"), r = a / 6e4 * Math.PI / 180, i = D(_(n, L.drawing, "alpha"), "val", 4e4) / 1e5, c = "ppt-shadow-" + [s, o, a, i].join("-").replaceAll(".", "_");
  if (!e.querySelector("#" + c)) {
    const p = U("filter", {
      id: c,
      x: "-36%",
      y: "-65%",
      width: "172%",
      height: "230%",
      "color-interpolation-filters": "sRGB"
    });
    p.append(U("feDropShadow", {
      dx: o * Math.cos(r),
      dy: o * Math.sin(r),
      stdDeviation: s,
      "flood-color": "#000",
      "flood-opacity": i
    })), e.append(p);
  }
  return "url(#" + c + ")";
}
const ye = '"Comic Sans MS", "Chalkboard SE", "Comic Neue", "Trebuchet MS", sans-serif', Ye = {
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
  return Array.from(e).reduce((n, s) => {
    var o;
    return n + (((o = Ye[s]) == null ? void 0 : o[t.bold ? 1 : 0]) ?? 540);
  }, 0) * t.size / 1e3;
}
function Xe(t, e) {
  const n = [[]];
  let s = 0;
  for (const o of t) {
    const a = Number.isFinite(e) ? o.value.split(new RegExp("(?<=\\s|-)", "u")) : [o.value];
    for (const r of a) {
      s && s + St(o, r.trimEnd()) > e + 0.4 && r.trim() && (n.push([]), s = 0);
      const i = n.at(-1), c = i.at(-1);
      c && c.bold === o.bold && c.size === o.size && c.color === o.color && c.shadow === o.shadow ? c.value += r : i.push({ ...o, value: r }), s += St(o, r);
    }
  }
  return n.filter((o) => o.length);
}
function _e(t, e, n, s, o, a) {
  var x, O, S, T;
  const r = z(t, L.presentation, "txBody");
  if (!r || !_(r, L.drawing, "t")) return;
  const i = z(r, L.drawing, "bodyPr"), c = z(r, L.drawing, "lstStyle"), p = z(c, L.drawing, "lvl1pPr") ?? z(c, L.drawing, "defPPr"), l = ((x = _(t, L.drawing, "prstGeom")) == null ? void 0 : x.getAttribute("prst")) === "ellipse", g = U("g", { class: "method-source-text", transform: `scale(${1 / o} ${1 / a})` }), m = n.width * o, $ = n.height * a, h = X(D(i, "lIns", 91440)), k = X(D(i, "rIns", 91440)), R = X(D(i, "tIns", 45720)), A = (i == null ? void 0 : i.getAttribute("wrap")) === "square" ? m - h - k : 1 / 0;
  let M = R;
  for (const j of Array.from(r.children).filter((I) => I.localName === "p")) {
    const I = z(j, L.drawing, "pPr"), N = z(I, L.drawing, "defRPr") ?? z(p, L.drawing, "defRPr"), B = (I == null ? void 0 : I.getAttribute("algn")) ?? (p == null ? void 0 : p.getAttribute("algn")) ?? "l", V = D(_(z(I, L.drawing, "lnSpc"), L.drawing, "spcPct"), "val", 1e5) / 1e5, E = [[]];
    for (const w of Array.from(j.children)) {
      if (w.localName === "br") {
        E.push([]);
        continue;
      }
      const F = (O = z(w, L.drawing, "t")) == null ? void 0 : O.textContent;
      if (!F) continue;
      const d = z(w, L.drawing, "rPr"), v = {
        value: F,
        size: D(d, "sz", D(N, "sz", 1880)) / 100,
        bold: ((d == null ? void 0 : d.getAttribute("b")) ?? (N == null ? void 0 : N.getAttribute("b"))) === "1",
        color: ((S = gt(d)) == null ? void 0 : S.color) ?? ((T = gt(N)) == null ? void 0 : T.color) ?? (l ? "#fff" : "#000"),
        shadow: ge(d, s)
      }, y = E.at(-1).at(-1);
      y && y.size === v.size && y.bold === v.bold && y.color === v.color && y.shadow === v.shadow ? y.value += F : E.at(-1).push(v);
    }
    for (const w of E.flatMap((F) => Xe(F, A))) {
      const F = Math.max(...w.map((f) => f.size)), d = F * 1.2 * V, v = w.reduce((f, C) => f + St(C), 0);
      let y = B === "ctr" ? (m - v) / 2 : B === "r" ? m - k - v : h;
      const P = l ? $ / 2 + F * 0.345 : M + F * (0.955 + (V - 1) * 0.72);
      for (const f of w) {
        const C = St(f);
        if (f.value.trim()) {
          const b = U("text", {
            x: y,
            y: P,
            "font-family": ye,
            "font-size": f.size,
            "font-weight": f.bold ? "bold" : "normal",
            "xml:space": "preserve",
            fill: f.color,
            textLength: C,
            lengthAdjust: "spacingAndGlyphs"
          });
          f.shadow && b.setAttribute("filter", f.shadow), b.textContent = f.value, g.append(b);
        }
        y += C;
      }
      M += d;
    }
  }
  e.append(g);
}
function Qe(t, e, n, s, o) {
  var O, S, T;
  const a = _(e, L.drawing, "blip"), r = (a == null ? void 0 : a.getAttributeNS(L.relationships, "embed")) ?? ((O = e.getElementsByTagNameNS("*", "svgBlip")[0]) == null ? void 0 : O.getAttributeNS(L.relationships, "embed")), i = (S = t.relationships.get(r ?? "")) == null ? void 0 : S.split("/").at(-1);
  if (!i) throw new Error("Missing slide image " + o);
  const c = z(e, L.presentation, "spPr"), p = (T = _(c, L.drawing, "camera")) == null ? void 0 : T.getAttribute("prst"), l = U("g", { class: "method-photo" }), { width: g, height: m } = s;
  if (p === "isometricRightUp") {
    const j = Math.SQRT1_2, I = Math.sqrt(1 / 6), N = Math.sqrt(2 / 3);
    l.dataset.projection = p, l.setAttribute(
      "transform",
      `matrix(${j} ${-I} 0 ${N} ${g * (1 - j) / 2} ${(m * (1 - N) + g * I) / 2})`
    );
  }
  const $ = _(e, L.drawing, "srcRect"), h = (j) => D($, j) / 1e5, k = g / (1 - h("l") - h("r")), R = m / (1 - h("t") - h("b")), A = D(z(a, L.drawing, "alphaModFix"), "amt", 1e5) / 1e5, M = U("image", {
    href: me + "media/" + i,
    preserveAspectRatio: "none",
    x: -k * h("l"),
    y: -R * h("t"),
    width: k,
    height: R,
    opacity: A
  });
  if ($) {
    const j = U("clipPath", { id: "ppt-crop-" + o });
    j.append(U("rect", { width: g, height: m })), t.defs.append(j), M.setAttribute("clip-path", "url(#ppt-crop-" + o + ")");
  }
  const x = Ut(c, t.defs, o);
  x.fill !== "none" && l.append(U("rect", { width: g, height: m, fill: x.fill })), l.append(M), x.stroke !== "none" && l.append(U("rect", { width: g, height: m, ...x, fill: "none", class: "method-photo-edge" })), n.append(l), t.pictures.set(o, { ...s, group: n, projection: l, image: M });
}
function Je(t, e, n, s, o) {
  const a = z(t, L.presentation, "spPr"), r = Ut(a, e.defs, o), i = _(a, L.drawing, "tailEnd");
  let c = 0;
  if ((i == null ? void 0 : i.getAttribute("type")) === "triangle") {
    c = 3 * Number(r["stroke-width"]);
    const l = U("marker", {
      id: "ppt-tip-" + o,
      markerWidth: 3,
      markerHeight: 3,
      refX: 0,
      refY: 1.5,
      orient: "auto"
    });
    l.append(U("path", { d: "M0 0L3 1.5L0 3Z", fill: r.stroke })), e.defs.append(l), r["marker-end"] = "url(#ppt-tip-" + o + ")";
  }
  const p = 1 - c / Math.max(1, Math.hypot(s.width, s.height));
  n.append(U("line", { x1: 0, y1: 0, x2: s.width * p, y2: s.height * p, ...r }));
}
function to(t, e, n, s) {
  var N, B, V, E;
  const o = (N = _(t, L.chart, "chart")) == null ? void 0 : N.getAttributeNS(L.relationships, "id"), a = (B = e.relationships.get(o ?? "")) == null ? void 0 : B.split("/").at(-1), r = e.charts.get(a ?? "");
  if (!r) throw new Error("Missing chart data");
  const i = _(r, L.chart, "ser"), c = Array.from(z(i, L.chart, "val").getElementsByTagNameNS(L.chart, "v"), (w) => Number(w.textContent)), p = Array.from(i.getElementsByTagNameNS(L.chart, "dPt"), (w) => {
    var F;
    return ((F = gt(z(w, L.chart, "spPr"))) == null ? void 0 : F.color) ?? "#a9cdeb";
  }), l = Math.max(...c) < 30 ? 5 : 20, g = Math.ceil(Math.max(...c) / l) * l, m = D(_(r, L.chart, "gapWidth"), "val") / 100, $ = _(r, L.chart, "manualLayout"), h = (w) => D(z($, L.chart, w), "val"), k = 33.3, R = s.height * h("y"), A = s.height * h("h"), M = Math.min(s.width * h("w"), s.width - k - 1.8), x = M / c.length, O = x / (1 + m), S = _(r, L.chart, "valAx"), T = _(z(S, L.chart, "majorGridlines"), L.drawing, "ln"), j = _(S, L.drawing, "defRPr"), I = D(j, "sz", 1400) / 100;
  for (let w = 0; w <= g; w += l) {
    const F = R + A * (1 - w / g);
    n.append(U("line", {
      x1: k,
      x2: k + M,
      y1: F,
      y2: F,
      stroke: ((V = gt(T)) == null ? void 0 : V.color) ?? "#d9d9d9",
      "stroke-width": X(D(T, "w", 9525))
    }));
    const d = U("text", {
      x: k - 14,
      y: F + I * 0.32,
      "text-anchor": "end",
      fill: ((E = gt(j)) == null ? void 0 : E.color) ?? "#595959",
      "font-size": I,
      "font-family": ye
    });
    d.textContent = String(w), n.append(d);
  }
  c.forEach((w, F) => {
    const d = A * w / g;
    n.append(U("rect", {
      class: "method-bar",
      "data-value": w,
      fill: p[F],
      x: k + (F + 0.5) * x - O / 2,
      y: R + A - d,
      width: O,
      height: d
    }));
  });
}
function be(t, e, n, s, o = 1, a = 1) {
  for (const r of Be(t)) {
    const i = r.localName;
    if (!["sp", "pic", "cxnSp", "grpSp", "graphicFrame"].includes(i)) continue;
    const c = We(r), p = c.getAttribute("id"), l = i === "grpSp", g = Ve(r, l ? "group" : i === "graphicFrame" ? "frame" : "shape"), m = ze(g), $ = s ?? Ue(m, p), h = U("g", {
      "data-source-id": p,
      "data-source-type": i,
      "data-source-name": c.getAttribute("name") || i,
      "data-region": $,
      transform: l ? Ze(g, m) : Ke(g, m)
    }), k = z(r, L.presentation, "spPr"), R = ge(k, n.defs);
    if (R && h.setAttribute("filter", R), l) {
      const A = z(g, L.drawing, "chExt");
      be(r, h, n, $, o * m.width / X(D(A, "cx")), a * m.height / X(D(A, "cy")));
    } else if (i === "pic") Qe(n, r, h, m, p);
    else if (i === "graphicFrame") to(r, n, h, m);
    else if (i === "cxnSp") Je(r, n, h, m, p);
    else {
      const A = Ut(k, n.defs, p);
      (A.fill !== "none" || A.stroke !== "none") && h.append(Ge(r, m, A)), _e(r, h, m, n.defs, o, a);
    }
    e.append(h);
  }
}
function eo(t) {
  const e = /* @__PURE__ */ new Map();
  for (const n of Array.from(t.getElementsByTagNameNS(L.packageRelationships, "Relationship"))) {
    const s = n.getAttribute("Id"), o = n.getAttribute("Target");
    s && o && e.set(s, o);
  }
  return e;
}
function oo(t) {
  const e = new DOMParser().parseFromString(t, "application/xml");
  if (e.getElementsByTagName("parsererror").length) throw new Error("The PowerPoint source XML could not be read.");
  return e;
}
async function no(t) {
  const e = await fetch(t);
  if (!e.ok) throw new Error(`Could not load ${t} (${e.status}).`);
  return e.text();
}
async function ao(t) {
  const [e, n, s, o, a, r] = await Promise.all([
    "slides/slide1.xml",
    "slides/_rels/slide1.xml.rels",
    "presentation.xml",
    "theme/theme1.xml",
    "charts/chart1.xml",
    "charts/chart2.xml"
  ].map((R) => no(me + R).then(oo)));
  De(o);
  const i = _(s, L.presentation, "sldSz"), c = X(D(i, "cx")), p = X(D(i, "cy")), l = {
    relationships: eo(n),
    pictures: /* @__PURE__ */ new Map(),
    defs: U("defs"),
    charts: /* @__PURE__ */ new Map([["chart1.xml", a], ["chart2.xml", r]])
  }, g = _(e, L.presentation, "spTree");
  if (!g || !c || !p) throw new Error("Invalid PowerPoint slide");
  t.setAttribute("viewBox", `0 0 ${c} ${p}`), t.setAttribute("width", String(c)), t.setAttribute("height", String(p));
  const m = U("g", { class: "method-slide" });
  be(g, m, l);
  const $ = U("clipPath", { id: "method-window" }), h = U("rect", { width: c, height: p });
  $.append(h), l.defs.append($);
  const k = U("g", { "clip-path": "url(#method-window)" });
  return k.append(m), t.replaceChildren(l.defs, k), { width: c, height: p, layer: m, crop: h, pictures: l.pictures };
}
const nt = 0.55, J = 8.85, tt = 10.25, rt = 18.55, Pt = rt + 1.76, it = 23, ve = [["Overview", 0], ["Early", nt + 0.35], ["Late", tt + 0.35], ["Cost", rt + 0.38]], $e = "M3 1.5 14 8 3 14.5Z", so = "M3 2h3.5v12H3zM9.5 2H13v12H9.5z", we = "M9 4H4V9M15 4H20V9M4 15V20H9M20 15V20H15", ro = "M5 5L19 19M5 19L19 5", io = `
  <div class="method-figure" id="method-figure">
    <figure class="method-reader" aria-label="SKIM framework">
      <p class="method-loading" role="status">Loading figure…</p>
      <svg class="method-scene" role="img" aria-label="Early and late in the task, SKIM selects images, text, actions and memories. A stable prefix, selected history and the current observation go to the agent for its next action. The charts compare input tokens and latency." focusable="false"></svg>
      <figcaption class="method-toolbar">
        <button type="button" data-figure-play disabled>
          <svg aria-hidden="true" viewBox="0 0 16 16"><path d="${$e}"/></svg><span>Play</span>
        </button>
        <div class="chapters" role="group" aria-label="Task stage">
          ${ve.map(([t], e) => `<button type="button" aria-pressed="${e === 0}" disabled>${t}</button>`).join("")}
        </div>
        <label class="scrub">
          <input type="range" min="0" max="${it}" step="0.01" value="0" aria-label="Playback position in seconds" disabled>
          <span>0:00 / 0:${it}</span>
        </label>
        <div class="figure-stage" role="status" aria-atomic="true"><b>SKIM</b><span> · Overview</span></div>
        <button type="button" data-figure-expand aria-label="Expand figure" disabled>
          <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="${we}"/></svg>
        </button>
      </figcaption>
      <svg class="method-focus" aria-hidden="true">
        <defs><clipPath id="sc-window"><rect/></clipPath></defs>
        <use href="#sc-figure" clip-path="url(#sc-window)"/>
      </svg>
    </figure>
    <dialog class="method-dialog" aria-label="Expanded SKIM figure"></dialog>
  </div>`;
function lo(t, e, n) {
  const s = t.layer.parentElement;
  s.id = "sc-figure";
  const o = e.querySelector("rect"), a = (d) => Math.min(1, Math.max(0, d)), r = (d, v, y) => {
    const P = a((d - v) / (y - v));
    return P * P * (3 - 2 * P);
  }, i = (d, v, y, P, f) => r(d, v, y) * (1 - r(d, P, f)), c = (d, v, y) => d + (v - d) * y, p = [], l = (d, v, y) => {
    const P = U(v, y);
    return d.append(P), P;
  }, g = l(s, "g", { "aria-hidden": "true", "pointer-events": "none" }), m = l(s, "g", { "aria-hidden": "true", "pointer-events": "none" }), $ = (d, v) => {
    const y = a(v).toFixed(3);
    d.getAttribute("opacity") !== y && d.setAttribute("opacity", y);
  }, h = "#117560", k = "#c02943", R = "#226b9d", A = "#983b88", M = (d) => 0.81 * i(d, nt, nt + 0.38, it - 0.65, it - 0.05), x = (d) => t.layer.querySelector('[data-source-id="' + d + '"]'), O = ([d, v, y, P], f = 0) => ({ x: d - f, y: v - f, width: y + f * 2, height: P + f * 2 });
  function S(d, v) {
    const y = l(g, "rect", { ...O(d), fill: "white" });
    p.push((P) => $(y, M(P) * (1 - v(P))));
  }
  function T(d, v, y = h, P = 3, f = 5, C = 12) {
    const b = l(m, "rect", { ...O(d, P), rx: C, fill: "none", stroke: y, "stroke-width": f });
    p.push((H) => $(b, v(H)));
  }
  function j(d, v, y, P) {
    const f = l(m, "g", { fill: P }), C = l(f, "path", { d, fill: "none", stroke: P, "stroke-width": 5.5, "stroke-linecap": "round", pathLength: 1, "stroke-dasharray": "1 1" }), b = l(f, "circle", { r: 8.5, stroke: "white", "stroke-width": 2.5 }), H = C.getTotalLength();
    p.push((W) => {
      const K = i(W, v - 0.04, v + 0.1, y, y + 0.32);
      if ($(f, n.matches ? 0 : K), !K || n.matches) return;
      const Y = r(W, v, y);
      C.setAttribute("stroke-dashoffset", String(1 - Y));
      const Z = C.getPointAtLength(H * Y);
      b.setAttribute("cx", String(Z.x)), b.setAttribute("cy", String(Z.y));
    });
  }
  function I(d, v, y, P) {
    const f = t.pictures.get(String(d)), C = t.pictures.get(String(v)), b = l(m, "g", {}), H = f.projection.cloneNode(!0);
    H.querySelector("image").setAttribute("opacity", String(1));
    const W = H.querySelector(".method-photo-edge") || l(H, "rect", { fill: "none", width: f.width, height: f.height });
    W.setAttribute("stroke", h), W.setAttribute("stroke-width", String(4)), b.append(H), p.push((K) => {
      $(C.group, 1 - 0.92 * i(K, nt, nt + 0.4, P - 0.24, P));
      const Y = i(K, y - 0.22, y + 0.04, P - 0.1, P + 0.08);
      if ($(b, n.matches ? 0 : Y), !Y || n.matches) return;
      const Z = r(K, y, P), u = c(f.width, C.width, Z), q = c(f.height, C.height, Z), G = 1 - 0.36 * Math.sin(Math.PI * Z), Q = c(f.x, C.x, Z) + u * (1 - G) / 2, ot = c(f.y, C.y, Z) + q * (1 - G) / 2;
      b.setAttribute("transform", "translate(" + Q + " " + ot + ") scale(" + u * G / f.width + " " + q * G / f.height + ")");
    });
  }
  function N({ from: d, to: v, at: y, dest: P }, f) {
    const [C, b, H, W] = y, [K, Y, Z, u] = P, q = d.map(x), G = v.map(x), Q = l(m, "g", {}), ot = l(Q, "rect", { rx: 5, fill: "#e2f6eb", stroke: h, "stroke-width": 3 }), et = l(Q, "g", {});
    q.forEach((lt) => et.append(lt.cloneNode(!0)));
    const ct = et.getBBox(), dt = Math.min(1, (H - 9) / ct.width, (W - 5) / ct.height), ut = (H - ct.width * dt) / 2 - ct.x * dt, Rt = (W - ct.height * dt) / 2 - ct.y * dt;
    et.setAttribute("transform", "translate(" + ut + " " + Rt + ") scale(" + dt + ")");
    const st = f + 0.95;
    p.push((lt) => {
      const Qt = i(lt, f - 0.42, f - 0.17, st + 0.07, st + 0.39), qe = r(lt, st - 0.2, st + 0.03), Le = i(lt, f - 0.42, f - 0.17, f + 0.2, f + 0.53);
      if (q.forEach((Lt) => $(Lt, 1 - Le)), G.forEach((Lt) => $(Lt, 1 - i(lt, nt, nt + 0.38, st - 0.2, st + 0.03))), $(Q, Qt), !Qt) return;
      const Mt = n.matches ? +(lt > st - 0.16) : r(lt, f, st), qt = 1 - 0.19 * Math.sin(Mt * Math.PI), Jt = n.matches ? Mt : r(lt, st - 0.31, st), te = c(H, Z, Jt), ee = c(W, u, Jt), Pe = c(C + H / 2, K + Z / 2, Mt), Ie = c(b + W / 2, Y + u / 2, Mt);
      Q.setAttribute("transform", "translate(" + (Pe - qt * te / 2) + " " + (Ie - qt * ee / 2) + ") scale(" + qt + ")"), ot.setAttribute("width", String(te)), ot.setAttribute("height", String(ee)), ot.setAttribute("fill-opacity", String(1 - 0.9 * qe)), $(et, 1 - r(lt, st - 0.32, st - 0.1));
    });
  }
  const B = [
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
  ], V = (d) => (v) => Math.max(d(v - nt), d(v - tt)), E = (d, v) => i(d, v, v + 0.36, 8.08, 8.48);
  S([85, 90, 291, 43], (d) => 1 - r(d, rt - 0.3, rt + 0.2)), S([747, 94, 27, 44], (d) => i(d, J, J + 0.35, tt, tt + 0.35)), S([747, 138, 26, 584], (d) => 0.12), S([88, 336, 286, 51], (d) => i(d, J - 0.15, J + 0.16, J + 0.56, J + 0.95)), S([88, 387, 286, 203], (d) => i(d, J + 0.05, J + 0.47, tt - 0.1, tt + 0.28)), T([91, 391, 279, 195], (d) => i(d, J + 0.05, J + 0.47, tt - 0.1, tt + 0.28)), S([88, 590, 286, 51], (d) => i(d, J + 0.61, J + 0.98, tt, tt + 0.32)), j("M230 340 V382", J - 0.13, J + 0.39, k), j("M230 595 V637", J + 0.87, tt + 0.11, k);
  for (const { start: d, taskY: v, x: y, w: P, center: f, images: C, records: b, skipped: H, route: W } of B) {
    const K = (u) => (q) => u(q - d), Y = K((u) => E(u, 0));
    S([88, v - 4, 286, 203], Y), T([91, v, 279, 195], Y), S([y - 1, 91, P + 1, 45], Y), S([y - 1, 136, P + 1, 259], K((u) => E(u, 0) * (1 - 0.7 * r(u, 2.2, 3.72)))), T([y, 100, P, 294], K((u) => i(u, 0, 0.36, 1.34, 1.94))), S([y - 1, 395, P + 1, 60], K((u) => i(u, 1, 1.35, 3.46, 4.1))), T([f - 97, 408, 194, 34], K((u) => i(u, 1.1, 1.43, 2.98, 3.54)), k, 2, 4, 10), S([y - 1, 455, P + 1, 269], K((u) => E(u, 1.99) * (1 - 0.36 * r(u, 5.32, 6.16)))), T([y, 457, P, 264], K((u) => i(u, 3.19, 3.57, 4.19, 4.68))), C.forEach(([u, q], G) => {
      const Q = d + 1.68 + G * 0.185;
      I(u, q, Q, Q + 1.05);
    });
    const Z = H.map(x);
    p.push((u) => {
      const q = 1 - 0.84 * i(u - d, 1.24, 1.69, 3.27, 3.9);
      Z.forEach((G) => $(G, q));
    }), b.forEach((u) => N(u, d + u.delay)), j(W, d + 4.08, d + 4.95, R), j("M1466 765 H1535", d + 5.92, d + 6.42, A), j("M1626 786 V805", d + 6.6, d + 7.06, A);
  }
  S([390, 724, 1075, 34], V((d) => E(d, 4.03))), S([390, 758, 326, 95], V((d) => E(d, 3.78))), S([716, 758, 49, 95], V((d) => E(d, 4.28))), S([765, 758, 308, 95], V((d) => E(d, 4.57))), S([1073, 758, 50, 95], V((d) => E(d, 4.99))), S([1123, 758, 342, 95], V((d) => E(d, 5.17)));
  for (const [d, v, y] of [[400, 305, 3.78], [774, 289, 4.57], [1134, 317, 5.17]])
    T([d, 764, v, 62], V((P) => i(P, y, y + 0.31, y + 0.64, y + 1)), R, 2, 5, 10);
  T([391, 742, 1071, 107], V((d) => i(d, 5.56, 5.91, 6.22, 6.62)), R, 1, 4), S([1465, 736, 70, 57], V((d) => E(d, 5.84))), S([1535, 736, 189, 52], V((d) => E(d, 6.15))), S([1535, 788, 189, 15], V((d) => E(d, 6.53))), S([1535, 803, 189, 55], V((d) => E(d, 6.85))), T([1538, 744, 175, 41], V((d) => i(d, 6.12, 6.44, 6.72, 7)), A), T([1538, 806, 174, 40], V((d) => i(d, 6.86, 7.17, 8.08, 8.42)), h), S([1476, 90, 303, 81], (d) => r(d, rt, rt + 0.34)), S([1476, 443, 303, 9], (d) => r(d, rt, rt + 0.34));
  for (const [d, v, y, P] of [[175, rt, 63, 453], [456, Pt, 459, 466]]) {
    S([1476, d - 4, 303, 272], (Z) => r(Z, v, v + 0.42)), T([1484, d, 283, 262], (Z) => i(Z, v, v + 0.41, v + 1.53, v + 1.9), h, 3, 4);
    const f = x(y).querySelector("[data-swoosh]"), C = x(P), [b, H, W, K] = f.getAttribute("data-swoosh").split(" ").map(Number);
    let Y = 1;
    p.push((Z) => {
      const u = 1 - r(Z, nt, nt + 0.38), q = Z < v ? 1 : r(Z, v + 0.3, v + 1.23), G = Math.max(u, r(Z, v + 0.32, v + 0.52));
      $(f, G), $(C, Math.max(u, r(Z, v + 1.23, v + 1.43)));
      const Q = n.matches ? 1 : q;
      Y !== Q && (f.setAttribute("d", fe(b, H, W, K, Q)), Y = Q);
    });
  }
  function w(d) {
    if (d < nt || d >= it - 0.35) return ["SKIM", "Overview", 0];
    if (d >= rt) return ["Task cost", d < Pt ? "Input Tokens" : "Wall-Clock Latency", 3];
    if (d >= J && d < tt) return ["Mid", "Task progress", -1];
    const v = d >= tt, y = d - (v ? tt : nt), P = y < 1.1 ? "Full History" : y < 3.22 ? "SKIM Select" : y < 3.78 ? "SKIM Context" : y < 4.57 ? "Stable Prefix" : y < 5.17 ? "Selected History" : y < 6.12 ? "Current Observation" : y < 6.86 ? "Agent" : "Next Action";
    return [v ? "Late" : "Early", P, v ? 2 : 1];
  }
  function F(d, v) {
    const y = d >= nt && d < it - 0.35;
    if (e.hasAttribute("data-active") !== y && e.toggleAttribute("data-active", y), !y || !v) return;
    let P;
    if (d >= rt) P = [1473, d < Pt ? 162 : 444, 308, 286];
    else if (d >= J && d < tt) P = [75, 378, 312, 223];
    else {
      const { x: C, w: b, start: H } = B[d >= tt ? 1 : 0], W = d - H;
      if (W < 3.86) {
        const K = n.matches ? +(W >= 2.5) : r(W, 1.55, 3.25);
        P = [C - 10, 90 + K * 324, b + 20, 322];
      } else W < 6.09 ? P = [379 + 378 * (n.matches ? +(W >= 5.16) : r(W, 4.15, 5.69)), 717, 712, 142] : P = [1464, 729, 266, 134];
    }
    const f = P.join(" ");
    if (e.getAttribute("viewBox") !== f) {
      e.setAttribute("viewBox", f);
      for (const [C, b] of Object.entries(O(P))) o.setAttribute(C, String(b));
    }
  }
  return {
    magnify: F,
    draw(d, v) {
      return p.forEach((y) => y(d)), F(d, v), w(d);
    }
  };
}
const oe = (t) => "0:" + String(Math.floor(t)).padStart(2, "0");
function co(t) {
  const e = t.querySelector("#method-figure"), n = e.querySelector("figure"), s = n.querySelector(".method-scene"), o = n.querySelector(".method-loading"), a = matchMedia("(prefers-reduced-motion: reduce)");
  ao(s).then((r) => {
    const i = lo(r, n.querySelector(".method-focus"), a), c = n.querySelector("[data-figure-play]"), p = n.querySelectorAll(".chapters button"), l = n.querySelector(".scrub input"), g = n.querySelector(".scrub span"), m = n.querySelector(".figure-stage b"), $ = n.querySelector(".figure-stage span"), h = n.querySelector("[data-figure-expand]"), k = e.querySelector("dialog");
    let R = 0, A = 0, M = 0, x = !1, O = !1, S = n.clientWidth <= 710, T = !0, j = 0;
    function I() {
      const [w, F, d] = i.draw(R, S);
      l.value = R.toFixed(2);
      const v = oe(R) + " / " + oe(it);
      g.textContent !== v && (g.textContent = v), m.textContent !== w && (m.textContent = w), $.textContent !== " · " + F && ($.textContent = " · " + F), j !== d && (p.forEach((y, P) => y.setAttribute("aria-pressed", String(P === d))), j = d);
    }
    function N(w) {
      !x || !n.isConnected || (A && (R = Math.min(it, R + (w - A) / 1e3)), A = w, I(), R >= it ? (T = !1, B(!1)) : M = requestAnimationFrame(N));
    }
    function B(w) {
      cancelAnimationFrame(M), A = 0, x = w, c.querySelector("span").textContent = w ? "Pause" : R >= it ? "Replay" : "Play", c.querySelector("path").setAttribute("d", w ? so : $e), w && !document.hidden && (M = requestAnimationFrame(N));
    }
    function V(w, F) {
      T = F, R = w, I(), B(F);
    }
    function E() {
      const w = O && !document.hidden && !a.matches && t.dataset.motion !== "paused";
      B(T && w);
    }
    c.addEventListener("click", () => V(R >= it ? 0 : R, !x)), p.forEach((w, F) => w.addEventListener("click", () => V(ve[F][1], F !== 0))), l.addEventListener("input", () => V(l.valueAsNumber, !1)), h.addEventListener("click", () => {
      if (k.open) {
        k.close();
        return;
      }
      e.style.minHeight = e.offsetHeight + "px", k.append(n), k.showModal(), h.setAttribute("aria-label", "Close expanded figure"), h.querySelector("path").setAttribute("d", ro), h.focus({ preventScroll: !0 });
    }), k.addEventListener("close", () => {
      e.prepend(n), e.style.removeProperty("min-height"), h.setAttribute("aria-label", "Expand figure"), h.querySelector("path").setAttribute("d", we), h.focus({ preventScroll: !0 });
    }), new ResizeObserver(([w]) => {
      S = w.contentRect.width <= 710, i.magnify(R, S);
    }).observe(n), "IntersectionObserver" in window && new IntersectionObserver(([d]) => {
      if (d.intersectionRatio >= 0.6) O = !0;
      else if (d.intersectionRatio < 0.1) O = !1;
      else return;
      E();
    }, { threshold: [0, 0.1, 0.6], rootMargin: "-70px 0px 0px" }).observe(n), document.addEventListener("visibilitychange", E), new MutationObserver(E).observe(t, { attributes: !0, attributeFilter: ["data-motion"] }), o.hidden = !0, n.querySelectorAll("button,input").forEach((w) => w.removeAttribute("disabled")), I();
  }).catch((r) => {
    o.textContent = "The figure could not load. Reload the page to try again.", console.error(r);
  });
}
function At(t, e, n, s) {
  return `<header class="section-head">
    <p class="eyebrow">${e}</p>
    <h2 id="${t}-title">${n}</h2>
  </header>`;
}
function uo() {
  const t = document.querySelector(".section-nav"), e = [...t.querySelectorAll("a")].map((a) => ({
    link: a,
    target: document.getElementById(a.hash.slice(1))
  })), n = document.querySelector("#paper-abstract");
  let s;
  function o() {
    const a = e[0].target.getBoundingClientRect().top > 1;
    if (t.hidden !== a && (t.hidden = a), a) return;
    const r = Math.min(116, innerHeight * 0.25);
    let i = e[0];
    for (const c of e) {
      if (c.target.getBoundingClientRect().top > r) break;
      i = c;
    }
    scrollY + innerHeight >= document.documentElement.scrollHeight - 2 && (location.hash === "#results" && document.getElementById("results").getBoundingClientRect().top >= -1 || (i = e[e.length - 1])), s !== i.link && (s == null || s.removeAttribute("aria-current"), s = i.link, s.setAttribute("aria-current", "location"));
  }
  t.querySelector('a[href="#paper-abstract"]').addEventListener("click", () => {
    n.open = !0;
  }), window.addEventListener("scroll", o, { passive: !0 }), window.addEventListener("resize", o), window.addEventListener("hashchange", o), new ResizeObserver(o).observe(document.body), o();
}
const bt = (t) => {
  const e = Math.floor(t * 10 + 1e-3);
  return `${Math.floor(e / 600)}:${(e % 600 / 10).toFixed(1).padStart(4, "0")}`;
}, ht = matchMedia("(prefers-reduced-motion: reduce)");
function po(t, e, n, s) {
  if (typeof IntersectionObserver > "u") return;
  let o = !1, a = !1;
  const r = new IntersectionObserver((c) => {
    o = c.some((p) => p.isIntersecting && p.intersectionRatio >= 0.35), i();
  }, { threshold: 0.35, rootMargin: "-70px 0px 0px" });
  function i() {
    a || !o || document.hidden || t.closest("[hidden]") || n.disabled || n.getAttribute("aria-pressed") === "true" || e.some((c) => c.readyState < 1 || c.error) || ht.matches || (a = !0, r.disconnect(), s());
  }
  e.forEach((c) => {
    c.addEventListener("loadedmetadata", i), c.addEventListener("play", () => {
      a = !0, r.disconnect();
    }, { once: !0 });
  }), document.addEventListener("visibilitychange", i), ht.addEventListener("change", i), r.observe(e[0]);
}
const ke = `
  <div class="replay-video-retry" data-video-retry hidden>
    <p class="replay-note" role="status">A recording could not load.</p>
    <button class="button" type="button">Reload video</button>
  </div>`;
function xe(t, e, n) {
  const s = t.querySelector("[data-video-retry]");
  function o() {
    s.hidden = !e.some((a) => a.error);
  }
  e.forEach((a) => {
    a.addEventListener("error", () => {
      n(), o();
    }), a.addEventListener("loadedmetadata", o);
  }), s.querySelector("button").addEventListener("click", () => {
    n();
    const a = String(Date.now());
    for (const r of e.filter((i) => i.error)) {
      const i = new URL(r.src);
      i.searchParams.set("reload", a), r.preload = "metadata", r.src = i.href;
    }
    o();
  }), o();
}
const zt = 208, Wt = 122, ho = 65, mo = 48, ft = 8, fo = Array.from(
  { length: Math.ceil(Wt / ft) },
  (t, e) => Array.from({ length: zt / ft }, (n, s) => {
    const o = s * ft, a = e * ft, r = (e * 37 + s * 17) % 43 / 42;
    return {
      x: o,
      y: a,
      height: Math.min(ft, Wt - a),
      delay: (1 - o / zt) * 0.26 + r * 0.18,
      driftX: 12 + r * 51,
      driftY: -14 - (e * 19 + s * 29) % 34,
      spark: (e * 3 + s * 7) % 13 === 0
    };
  })
).flat();
function ne(t, e, n) {
  const s = t.getContext("2d");
  s.clearRect(0, 0, t.width, t.height), s.fillStyle = "#7fe9d6";
  const o = (e instanceof HTMLImageElement ? e.naturalWidth : e.width) / zt, a = (e instanceof HTMLImageElement ? e.naturalHeight : e.height) / Wt;
  for (const r of fo) {
    const i = Math.max(0, (n - r.delay) / (1 - r.delay)), c = i * (0.55 + i * 0.45), p = Math.round(ho + r.x + r.driftX * c), l = Math.round(mo + r.y + r.driftY * c), g = 1 - 0.7 * i;
    s.globalAlpha = 1 - i, s.drawImage(e, r.x * o, r.y * a, ft * o, r.height * a, p, l, Math.ceil(ft * g), Math.ceil(r.height * g)), r.spark && i > 0.06 && (s.globalAlpha = (1 - i) * 0.55, s.fillRect(p, l, Math.ceil(4 * g), Math.ceil(4 * g)));
  }
  s.globalAlpha = 1;
}
const ae = { pending: "Not yet observed", kept: "Included in model input", dropped: "Not included in model input", current: "Latest step, included in model input" };
function go(t, e, n, s) {
  return `<section class="memory-flow-method" aria-labelledby="replay-memory-${n}">
    <header><h4 id="replay-memory-${n}">${e}</h4><span class="memory-flow-budget"></span><span class="memory-flow-count"></span></header>
    <div class="memory-flow-board" data-phase="timeline">
      <ol class="memory-flow-grid" aria-label="Sampled visual observations in step order">${t.steps.map((o) => `<li class="memory-flow-record" data-state="pending">
        <div class="memory-flow-slot"><img src="${s(o)}" width="208" height="122" alt=""><canvas width="338" height="218" aria-hidden="true" hidden></canvas></div>
        <span class="replay-memory-label">Step ${o}</span></li>`).join("")}</ol>
      <div class="memory-flow-stack" aria-hidden="true" hidden><div class="memory-flow-deck"></div></div>
    </div></section>`;
}
function yo(t, e) {
  const n = t.querySelector(".memory-flow-board"), s = t.querySelector(".memory-flow-stack"), o = t.querySelector(".memory-flow-deck"), a = t.querySelector(".memory-flow-count"), r = t.querySelector(".memory-flow-budget"), i = [...t.querySelectorAll(".memory-flow-record")].map((m) => ({ element: m, image: m.querySelector("img"), canvas: m.querySelector("canvas"), state: "pending" }));
  let c = -1, p = !1, l = 0;
  function g() {
    cancelAnimationFrame(l), i.forEach(({ element: m, canvas: $ }) => {
      $.hidden = !0, m.classList.remove("is-dissolving");
    });
  }
  return (m, $, h, k, R, A) => {
    if (c === m && p === k && !A) return;
    g();
    const M = n.getBoundingClientRect();
    R && (R = M.bottom > 0 && M.top < innerHeight);
    const x = e.requests[m - 1], O = [], S = [];
    if (i.forEach((T, j) => {
      const I = e.steps[j], N = (x == null ? void 0 : x.states[j]) ?? "pending", B = N === "kept" && I === $ && !k ? "current" : N;
      B === "dropped" && (T.state === "kept" || T.state === "current") && T.image.naturalWidth && O.push(T), (B === "kept" || B === "current") && S.push(T), T.state = B, T.element.dataset.state = B, T.element.setAttribute("aria-label", `Step ${I} · ${ae[B]}`), T.element.title = ae[B];
    }), r.textContent = h === void 0 ? "—" : `${h.toLocaleString("en-US")} input tokens`, a.textContent = x ? `${x.images} / ${x.candidates} images sent · ${S.length} / ${i.length} sample cards included` : "Waiting for first request", s.hidden = !k || !S.length, k && S.length && !p) {
      const T = o.getBoundingClientRect();
      o.replaceChildren(...S.map(({ image: j }, I) => {
        const N = document.createElement("img");
        N.className = "memory-flow-layer", N.src = j.src, N.alt = "";
        const B = I - (S.length - 1) / 2;
        if (N.style.setProperty("--pile-layer", String(S.length - I)), N.style.setProperty("--pile-rest", `translate(${B * 7}px, ${B * 3}px) rotate(${B * 2}deg)`), R && T.width) {
          const V = j.getBoundingClientRect();
          N.style.setProperty("--pile-start", `translate(${V.left - T.left}px, ${V.top - T.top}px) scale(${V.width / T.width})`), N.style.setProperty("--pile-delay", `${I * 35}ms`), N.classList.add("memory-flow-layer-in");
        }
        return N;
      }));
    } else k || o.replaceChildren();
    if (n.dataset.phase = s.hidden ? "timeline" : "stack", R && !k && m > c && O.length) {
      const T = performance.now();
      for (const { element: I, canvas: N, image: B } of O)
        I.classList.add("is-dissolving"), ne(N, B, 0), N.hidden = !1;
      const j = (I) => {
        const N = (I - T) / 520;
        if (N >= 1) {
          g();
          return;
        }
        for (const { canvas: B, image: V } of O) ne(B, V, N);
        l = requestAnimationFrame(j);
      };
      l = requestAnimationFrame(j);
    }
    c = m, p = k;
  };
}
const Dt = {
  input: "Input tokens",
  cached: "Cached tokens",
  latency: "Request Latency"
}, $t = [
  { name: "Full History", color: "var(--full)" },
  { name: "SKIM", color: "var(--skim)" }
], Me = { time: 0, requests: 0, input: 0, cached: 0, latency: 0 };
function Gt(t, e = !1) {
  const n = e ? Math.floor(t * 10 + 1e-3) / 10 : Math.floor(t);
  return `${Math.floor(n / 60)}:${(n % 60).toFixed(e ? 1 : 0).padStart(e ? 4 : 2, "0")}`;
}
function bo(t, e) {
  let n = Me;
  return t.map((s, o) => n = {
    time: e[o],
    requests: o + 1,
    input: n.input + (s.input ?? 0),
    cached: n.cached + (s.cached ?? 0),
    latency: n.latency + (s.latency ?? 0)
  });
}
function vo(t, e) {
  for (let n = t.length - 1; n >= 0; n--)
    if (t[n].time <= e + 1e-3) return t[n];
  return Me;
}
const $o = new Intl.NumberFormat("en", { notation: "compact", maximumFractionDigits: 1 }), wo = new Intl.NumberFormat("en", { notation: "compact", maximumFractionDigits: 2 });
function ko(t) {
  const e = t.slice(1).map((o, a) => (o.y - t[a].y) / (o.x - t[a].x)), n = t.map((o, a) => {
    const r = e[a - 1], i = e[a];
    return a ? a === e.length ? r : r * i > 0 ? 2 * r * i / (r + i) : 0 : i;
  });
  let s = `M${t[0].x} ${t[0].y}`;
  for (let o = 1; o < t.length; o++) {
    const a = t[o - 1], r = t[o], i = (r.x - a.x) / 3;
    s += `C${a.x + i} ${a.y + i * n[o - 1]} ${r.x - i} ${r.y - i * n[o]} ${r.x} ${r.y}`;
  }
  return s;
}
function Se(t, e, n, s = "real") {
  const o = s === "simulation", a = Math.max(...e.map((h) => h.cuts.length)), r = e.map(({ cuts: h, points: k }) => h.map((R) => vo(k, R))), i = t.closest(".experiment-panel").id;
  t.innerHTML = `
    <div class="robot-plot-head">
      <div role="group" aria-label="Chart metric">
        ${Object.entries(Dt).map(([h, k]) => `<button type="button" data-log-metric="${h}" aria-pressed="${h === "input"}">${k}</button>`).join("")}
      </div>
      <span data-difference hidden></span>
    </div>
    <svg role="img"></svg>
    <div class="robot-axis">Task progress · ${n === "Steps" ? "steps completed" : "objects handled"}</div>`;
  const c = t.querySelector("svg"), p = t.querySelector("[data-difference]"), l = [...t.querySelectorAll("button")];
  let g = "input", m = [0, 0];
  function $() {
    const h = c.clientWidth;
    if (!h) return;
    const k = h < 455, R = k ? 37 : 46, A = h - 12, M = c.clientHeight - 25, x = r.map((f) => [0, ...f.map((C) => C[g])]), O = Math.max(...x.map((f) => f.at(-1))), S = o ? g === "latency" ? 10 : 1e4 : g === "latency" ? 60 : 1e5, T = Math.max(1, Math.ceil(O / (3 * S))) * 3 * S, j = (f) => R + f / a * (A - R), I = (f) => M - f / T * (M - 25), N = (f) => g !== "latency" ? (o && f < 1e6 ? $o : wo).format(f) : !o && f >= 60 ? `${+(f / 60).toFixed(1)}m` : `${+f.toFixed(1)}s`, B = (f, C, b, H = "middle") => `<text x="${f}" y="${C}" text-anchor="${H}">${b}</text>`;
    let V = "";
    for (let f = 0; f <= 3; f++) {
      const C = f * T / 3;
      V += `<path d="M${R} ${I(C)}H${A}" stroke="var(--line)" opacity="${f ? 0.55 : 1}"/>`, V += B(R - 6, I(C) + 4, N(C), "end");
    }
    const E = k && a > (o ? 9 : 6) ? a === 12 ? 2 : 3 : 1;
    for (let f = 0; f <= a; f++)
      f !== a && f % E || (V += B(j(f), M + 18, String(f)));
    const w = Math.min(...m), [F, d] = x.map((f) => f[w]);
    if (p.hidden = w === 0 || F === 0, p.hidden)
      p.textContent = "";
    else {
      const f = Math.round(1e3 * (d / F - 1)) / 10, C = n === "Steps" ? `step ${w}` : n === "Placed" ? `${w} placed` : `${w}/${a} ${n.toLowerCase()}`;
      p.innerHTML = `<strong>${f > 0 ? "+" : ""}${f.toFixed(1)}%</strong> at ${C}`, p.style.color = f < 0 ? "var(--signal)" : "var(--ink)", o || (V += `<path d="M${j(w)} ${I(F)}V${I(d)}" stroke="var(--muted)" stroke-dasharray="3 3"/>`);
    }
    const v = x.map((f, C) => {
      const { color: b } = e[C], H = m[C], W = f.slice(0, H + 1).map((q, G) => ({ x: j(G), y: I(q) })), K = ko(W), Y = `${i}-wash-${C}`;
      V += `<defs><linearGradient id="${Y}" x2="0" y2="1"><stop stop-color="${b}" stop-opacity=".1"/><stop offset="1" stop-color="${b}" stop-opacity="0"/></linearGradient></defs>
        <path d="${K}V${M}H${R}Z" fill="url(#${Y})"/>
        <path d="${K}" stroke="${b}" stroke-width="2.6" fill="none" stroke-linecap="round"/>`, w && w < H && (V += `<circle cx="${j(w)}" cy="${I(f[w])}" r="3" fill="var(--tile)" stroke="${b}" stroke-width="2"/>`);
      const Z = C === 0 ? k ? 120 : 144 : 102, u = W[H].x > A - Z;
      return { ...W[H], text: `${$t[C].name}  ${N(f[H])}`, color: b, labelWidth: Z, alignRight: u };
    }), y = v.map((f, C) => {
      const b = I(x[1 - C][w]);
      if (f.x > v[1 - C].x || f.y <= b) return f.y - 11;
      if (o && f.alignRight) {
        const H = Math.max(0, Math.floor((f.x - f.labelWidth - R) * a / (A - R)));
        return Math.min(M - 5, I(x[C][H]) + 18);
      }
      return f.alignRight && f.y + 30 < M ? f.y + 27 : f.y + 20 < M ? f.y + 17 : b - 11;
    }), P = v[1].y >= v[0].y ? 1 : 0;
    Math.abs(v[0].x - v[1].x) < 160 && Math.abs(y[0] - y[1]) < 17 && (y[1 - P] = Math.max(12, y[P] - 17), y[P] = Math.max(y[P], y[1 - P] + 17)), v.forEach((f, C) => {
      const { alignRight: b } = f;
      V += `<circle cx="${f.x}" cy="${f.y}" r="4.5" fill="${f.color}" stroke="var(--tile)" stroke-width="1.5"/>
        <g fill="${f.color}" font-weight="650">${B(f.x + (b ? -5 : 5), y[C], f.text, b ? "end" : "start")}</g>`;
    }), c.innerHTML = V, c.setAttribute("aria-label", `${Dt[g]} · ${v.map((f) => f.text).join(", ")}`);
  }
  return l.forEach((h) => h.addEventListener("click", () => {
    g = h.dataset.logMetric, l.forEach((k) => k.setAttribute("aria-pressed", String(k === h))), $();
  })), new ResizeObserver($).observe(c), (h) => {
    h.every((k, R) => k === m[R]) || (m = h, $());
  };
}
const xo = { label: "LIBERO · Fill the basket", title: "Pack the cream cheese and tomato sauce.", eyebrow: "LIBERO-PRO · 10-Task · Task 00 · Agent-as-Policy · Seed 0", chapters: [0, 4, 7.95, 11.95, 15.95, 19.9, 23.9] }, Mo = {
  libero: xo,
  "libero-mug": { label: "LIBERO-PRO · Moka Pot", title: "Moka pot on the stove.", eyebrow: "LIBERO-PRO · 10-Swap · Task 02 · Agent-as-Policy · Seed 1", chapters: [0, 3.05, 6.1, 9.15, 12.2, 15.25, 18.3] },
  "libero-bowl": { label: "LIBERO · Bowl on plate", title: "Move the black bowl from the cabinet.", eyebrow: "LIBERO-PRO · Spatial-Task · Task 07 · Agent-as-Policy · Seed 2", chapters: [0, 2.5, 5.05, 7.6, 10.1, 12.6, 15.15] },
  "libero-drawer": { label: "LIBERO · Top drawer", title: "Store the cream cheese.", eyebrow: "LIBERO-PRO · Goal-Task · Task 03 · Agent-as-Policy · Seed 2", chapters: [0, 3.95, 7.9, 11.9, 15.85, 19.8, 23.75] },
  "libero-pudding": { label: "LIBERO · Pudding in basket", title: "Put away the chocolate pudding.", eyebrow: "LIBERO-PRO · Object-Task · Task 09 · Agent-as-Policy · Seed 1", chapters: [0, 1.2, 2.35, 3.5, 4.7, 5.9, 7.05] },
  "libero-cabinet": { label: "LIBERO · Bowl on cabinet", title: "Place the bowl on top of the drawer unit.", eyebrow: "LIBERO-PRO · Goal-Swap · Task 04 · Agent + VLA · Seed 2", chapters: [0, 2.25, 4.5, 6.8, 9.05, 11.3, 13.55] },
  "robocasa-toast": { label: "RoboCasa · Toast & serve", title: "Toast the bread and serve it.", eyebrow: "RoboCasa · Composite-Seen · Agent-as-Policy · Seed 3", chapters: [0, 17.4, 34.85, 52.3, 69.7, 87.1, 104.55] },
  "robocasa-scrub": { label: "RoboCasa · Cutting board", title: "Scrub the cutting board.", eyebrow: "RoboCasa · Composite-Seen · Agent-as-Policy · Seed 5", chapters: [0, 18.8, 37.55, 56.3, 75.1, 93.9, 112.65] },
  "robocasa-microwave": { label: "RoboCasa · Microwave", title: "Start the microwave.", eyebrow: "RoboCasa · Atomic · Agent-as-Policy · Seed 1", chapters: [0, 3.15, 6.35, 9.5, 12.65, 15.85, 19] },
  "robocasa-fridge": { label: "RoboCasa365 · Fridge Door", title: "Close the fridge door.", eyebrow: "RoboCasa365 · Atomic · Agent-as-Policy · Seed 2", chapters: [0, 4.95, 9.9, 14.85, 19.8, 24.75, 29.7] }
}, yt = $t.map((t) => t.name), Kt = new Intl.NumberFormat("en-US"), se = (t) => `${t.toFixed(2)} s`, It = (t) => t === null ? "Not reported" : Kt.format(t), Ct = (t, e) => t.requests.reduce((n, s) => n + (s[e] ?? 0), 0), Yt = Mo, re = new URL(import.meta.url).searchParams.get("v"), So = re ? "?v=" + encodeURIComponent(re) : "";
function Ae(t, e) {
  return `./assets/replays/${t}/${e}${So}`;
}
async function Ao(t, e) {
  const { eyebrow: n, chapters: s } = Yt[e], o = (u) => Ae(e, u), [a, r, i] = await Promise.all(
    ["episode.json", "frame-map.json", "memory.json"].map((u) => fetch(o(u)))
  );
  if (!a.ok || !r.ok || !i.ok) throw new Error("Could not load the local replay data.");
  const c = await a.json(), p = await r.json(), l = await i.json(), g = c.runs.map((u) => p[u.mode]), m = g.map(({ fps: u, endFrames: q }) => q[q.length - 1] / u), $ = Math.max(...m), h = c.runs.reduce((u, q) => u + q.requests.length, 0), k = c.runs.map((u) => u.requests.filter((q) => q.input !== null).length), R = c.runs.some((u, q) => k[q] < u.requests.length), A = g.some((u) => u.alignment === "estimated");
  t.innerHTML = `
    <div class="replay-panel">
      <header class="experiment-case-heading">
        <h3 id="${e}-title" data-instruction></h3>
        <button type="button" data-information-open aria-haspopup="dialog" aria-controls="${e}-information">Run details</button>
      </header>
      <div class="experiment-media replay-sim-pair">
        ${c.runs.map((u, q) => `
          <figure style="--run-color:${$t[q].color}">
            <figcaption><strong>${yt[q]}</strong><small><span data-step-count>0</span> / ${u.steps} steps</small></figcaption>
            <div class="replay-frame">
              <video muted playsinline preload="metadata" aria-label="${yt[q]} simulation recording" poster="${o(q === 0 ? "cover.webp" : "nc-cover.webp")}" src="${o(u.mode + ".mp4")}"></video>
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
      ${ke}
      <div class="robot-log"></div>
      <dialog class="replay-information-dialog" id="${e}-information" aria-labelledby="${e}-information-title">
      <header class="replay-information-header"><h3 id="${e}-information-title">Run details</h3><button class="button replay-information-close" type="button" data-information-close aria-label="关闭" autofocus><span aria-hidden="true">×</span></button></header>
      <div class="replay-information-content">
      <div>
        <p class="eyebrow">${n}</p>
        ${c.model ? `<p class="replay-note">Model · ${c.model}</p>` : ""}
        <p class="replay-note">${A ? "Video alignment is estimated from the logged motion counts and recording length. " : ""}The chart starts at zero. Step 1 includes setup and step 0 requests. The percentage compares cumulative SKIM usage with Full History at the latest step both runs have completed. Episode totals include every step. Request latency is the sum of model request times. The recordings omit model waiting time.</p>
        ${R ? `<p class="replay-note">Token usage reported: ${c.runs.map((u, q) => `${yt[q]} ${k[q]}/${u.requests.length}`).join(" · ")}. Request latency includes all requests.</p>` : ""}
      </div>
      <div>
      <section class="memory-flow replay-memory" aria-labelledby="${e}-memory-title">
        <header class="memory-flow-header"><h3 id="${e}-memory-title">Memory over time</h3><span class="replay-tag">Synced to playback</span></header>
        <p class="replay-note">Up to 12 sampled image groups per run, labeled by the step where they first appear in the request log. A card stays visible when the current request includes an image from that group. Omitted cards dissolve, and the final request’s retained groups form a stack. Thumbnails use corresponding video stills.</p>
        <ul class="replay-memory-key"><li>◇ Not yet observed</li><li>▣ Included</li><li>▧ Not included</li></ul>
        <div class="memory-flow-methods">${c.runs.map((u, q) => go(l[u.mode], yt[q], `${e}-${q}`, (G) => o(`${u.mode}-obs-${G}.jpg`))).join("")}</div>
        <p class="replay-note">The token badge shows the current request. The main chart shows cumulative usage.</p>
      </section>
      <div class="replay-head replay-history"><div><p class="eyebrow">Task History</p><h3>Jump to a recorded moment</h3></div><span class="replay-tag">Full History thumbnails · shared video clock</span></div>
      <div class="replay-frames">${s.map((u, q) => `<button type="button" data-chapter="${u}" aria-pressed="${q === 0}" disabled><img width="256" height="256" src="${o("frame-" + u + ".jpg")}" alt="" loading="lazy"><span>${u === 0 ? "Initial scene" : q === s.length - 1 ? "Final scene" : `Checkpoint ${String(q).padStart(2, "0")}`} <b>${Gt(u)}</b></span></button>`).join("")}</div>
      </div>
      <section aria-labelledby="${e}-request-log"><h3 id="${e}-request-log">Request data (${h} rows)</h3><div class="cost-scroll" role="region" aria-label="Request data" tabindex="0">
      <table class="cost-table"><thead><tr>${["Run", "Request", "Latest step", A ? "Estimated video time" : "Video time", "Input tokens", "Cached input", "Output tokens", Dt.latency].map((u) => `<th scope="col">${u}</th>`).join("")}</tr></thead><tbody>${c.runs.map((u, q) => u.requests.map((G, Q) => `<tr><th scope="row">${yt[q]}</th><td>${Q + 1}</td><td>${G.step ?? "—"}</td><td>${G.step === null ? "Setup" : `${(g[q].endFrames[G.step] / g[q].fps).toFixed(2)} s`}</td><td>${It(G.input)}</td><td>${It(G.cached)}</td><td>${It(G.output)}</td><td>${se(G.latency)}</td></tr>`).join("")).join("")}</tbody></table></div></section>
      <section aria-labelledby="${e}-totals-title"><h3 id="${e}-totals-title">Episode totals</h3>
      <div class="cost-scroll" role="region" aria-label="Episode totals" tabindex="0"><table class="cost-table"><thead><tr><th scope="col">Metric</th>${yt.map((u) => `<th scope="col">${u}</th>`).join("")}</tr></thead><tbody>${[
    ["Task outcome", ...c.runs.map((u) => u.success ? "Success" : "Failure")],
    ["Steps completed", ...c.runs.map((u) => u.steps)],
    ["Model requests", ...c.runs.map((u) => u.requests.length)],
    ["Total input tokens (incl. cached)", ...c.runs.map((u) => Kt.format(Ct(u, "input")))],
    ["Total cached input tokens", ...c.runs.map((u) => Kt.format(Ct(u, "cached")))],
    ["Summed model request latency", ...c.runs.map((u) => se(Ct(u, "latency")))],
    ...c.runs.every((u) => u.elapsed !== void 0) ? [["Total run elapsed", ...c.runs.map((u) => `${u.elapsed.toFixed(1)} s`)]] : [],
    ["Task wall-clock duration", ...c.runs.map((u) => `${u.duration.toFixed(2)} s`)]
  ].map(([u, q, G]) => `<tr><th scope="row">${u}</th><td>${q}</td><td>${G}</td></tr>`).join("")}</tbody></table></div>
      <p class="replay-note">Both runs start with the same task and seed. Totals reflect each run’s request count and usage per request.</p>
      </section>
      </div>
      </dialog>
    </div>`, t.querySelector("[data-instruction]").textContent = c.task.endsWith(".") ? c.task : c.task + ".";
  const M = [...t.querySelectorAll("video")], x = M[m.indexOf($)], O = [...t.querySelectorAll("[data-chapter]")], S = t.querySelector(`#${e}-time`), T = t.querySelector(`#${e}-clock`), j = t.querySelector(`#${e}-stats-play`), I = t.querySelector(".replay-information-dialog"), N = t.querySelector("[data-information-open]"), B = t.querySelector("[data-sync-error]"), V = [...t.querySelectorAll(".replay-memory .memory-flow-method")].map((u, q) => yo(u, l[c.runs[q].mode])), E = g.map((u) => u.endFrames.map((q) => q / u.fps)), w = c.runs.map((u, q) => u.requests.map((G) => G.step === null ? 0 : E[q][G.step])), F = [...t.querySelectorAll("[data-step-count]")], d = [...t.querySelectorAll(".clip-end")], v = Se(t.querySelector(".robot-log"), c.runs.map((u, q) => ({
    color: $t[q].color,
    cuts: E[q].slice(1),
    points: bo(u.requests, w[q])
  })), "Steps", "simulation");
  let y = 0, P = !1, f = 0;
  function C(u = !1, q = !1) {
    S.value = String(y), T.value = `${bt(y)} / ${bt($)}`, j.setAttribute("aria-pressed", String(P)), j.setAttribute("aria-label", P ? "暂停" : y >= $ ? "重新播放" : "播放");
    const G = s.filter((ot) => ot <= y + 1e-3).length - 1;
    O.forEach((ot, et) => ot.setAttribute("aria-pressed", String(et === G)));
    const Q = E.map((ot) => ot.filter((et) => et <= y + 1e-3).length - 1);
    v(Q), c.runs.forEach((ot, et) => {
      const ct = w[et].filter((Rt) => Rt <= y + 1e-3).length, dt = y >= m[et];
      F[et].textContent = String(Q[et]), d[et].hidden = !dt || !ot.success;
      const ut = ot.requests[ct - 1];
      V[et](ct, (ut == null ? void 0 : ut.step) ?? null, (ut == null ? void 0 : ut.input) ?? void 0, dt, u && !ht.matches, q || !u);
    });
  }
  function b() {
    f++, P = !1, M.forEach((u) => u.pause());
  }
  function H(u) {
    b(), y = Math.max(0, Math.min(u, $)), M.forEach((q, G) => {
      q.currentTime = Math.min(y, m[G]);
    }), C(!1, !0);
  }
  function W(u) {
    B.hidden = !1, B.textContent = u;
  }
  function K(u) {
    j.disabled = S.disabled = !u, O.forEach((q) => {
      q.disabled = !u;
    });
  }
  async function Y() {
    if (P) {
      y = x.currentTime, H(y);
      return;
    }
    y >= $ ? H(0) : H(y), B.hidden = !0;
    const u = f;
    P = !0, C();
    try {
      await Promise.all(M.map((q, G) => y < m[G] ? q.play() : Promise.resolve()));
    } catch {
      u === f && (b(), C(), W("Playback could not start. Try playing again."));
    }
  }
  j.addEventListener("click", () => {
    Y();
  }), x.addEventListener("timeupdate", () => {
    P && (y = x.currentTime, M.forEach((u, q) => {
      u !== x && (y >= m[q] ? (u.paused || u.pause(), u.currentTime !== m[q] && (u.currentTime = m[q])) : !u.seeking && Math.abs(u.currentTime - y) > 0.15 && (u.currentTime = y));
    }), C(!0));
  }), x.addEventListener("ended", () => {
    P && (b(), y = $, C(!0, !0));
  });
  function Z() {
    if (!M.some((u) => u.readyState < 1)) {
      if (M.some((u, q) => Math.abs(u.duration - m[q]) >= 0.05)) {
        W("The recording lengths do not match the local step timings.");
        return;
      }
      B.hidden = !0, K(!0), y > 0 && H(y);
    }
  }
  return M.forEach((u) => u.addEventListener("loadedmetadata", Z)), xe(t, M, () => {
    b(), K(!1), B.hidden = !0, C();
  }), S.addEventListener("input", () => H(S.valueAsNumber)), O.forEach((u) => u.addEventListener("click", () => H(Number(u.dataset.chapter)))), N.addEventListener("click", () => {
    I.open || (I.showModal(), C(!1, !0));
  }), I.querySelector("[data-information-close]").addEventListener("click", () => I.close()), I.addEventListener("click", (u) => {
    if (u.target !== I) return;
    const q = I.getBoundingClientRect();
    (u.clientX < q.left || u.clientX > q.right || u.clientY < q.top || u.clientY > q.bottom) && I.close();
  }), ht.addEventListener("change", () => {
    ht.matches && P ? H(x.currentTime) : C();
  }), document.addEventListener("visibilitychange", () => {
    document.hidden && P && H(x.currentTime);
  }), C(), Z(), po(t, M, j, Y), {
    stop: () => {
      P && H(x.currentTime), I.close();
    }
  };
}
const vt = 25;
function Eo(t, e, n) {
  const s = t.querySelector(".experiment-media"), o = [...s.querySelectorAll("video")], a = t.querySelector(".replay-play"), r = t.querySelector(".replay-scrub input"), i = t.querySelector(".replay-scrub output"), c = t.querySelector("[data-playback-error]"), p = o.map((E) => E.parentElement.querySelector(".clip-end")), l = o.map((E) => E.parentElement.querySelector(".recording-speed"));
  let g = o.map(() => 0), m = 1, $ = 0, h = !1, k = !1, R = !0, A = !1, M = 0;
  function x(E) {
    return g[E] > 0 && o[E].currentTime >= g[E] - 1e-3;
  }
  function O() {
    const E = g[$], w = Math.min(E, o[$].currentTime), F = g.map((v) => Math.min(v, w));
    r.value = String(w / m), i.value = `${bt(w / m)} / ${bt(vt)}`, r.setAttribute("aria-valuetext", i.value);
    const d = x($);
    a.setAttribute("aria-pressed", String(h)), a.setAttribute("aria-label", h ? "暂停" : d ? "重新播放" : "播放"), p.forEach((v, y) => {
      v.hidden = !x(y), l[y].hidden = !v.hidden;
    }), e(F);
  }
  function S(E = !1) {
    R = E, M++, h = k = !1, o.forEach((w) => w.pause()), O();
  }
  function T(E) {
    o.forEach((w, F) => {
      w.currentTime = Math.min(E, g[F]);
    }), O();
  }
  async function j() {
    if (a.disabled || h || t.hidden) return;
    R = !0, x($) && T(0), c.hidden = !0;
    const E = ++M;
    h = !0, O();
    try {
      await Promise.all(o.map((w, F) => x(F) ? void 0 : w.play()));
    } catch {
      if (M !== E) return;
      S(), c.textContent = "Playback could not start. Try playing again.", c.hidden = !1;
    }
  }
  function I(E) {
    a.disabled = r.disabled = !E;
  }
  function N() {
    if (!o.some((E) => E.readyState < 1 || E.error)) {
      if (g = o.map((E) => E.duration), n.some((E, w) => Math.abs(E - g[w]) >= 0.05)) {
        c.textContent = "The recording lengths do not match the timing data.", c.hidden = !1;
        return;
      }
      $ = g.indexOf(Math.max(...g)), m = g[$] / vt, o.forEach((E) => {
        E.defaultPlaybackRate = E.playbackRate = m;
      }), r.max = String(vt), I(!0), O(), V();
    }
  }
  o.forEach((E, w) => {
    E.addEventListener("loadedmetadata", N), E.addEventListener("timeupdate", () => {
      !h || w !== $ || E.seeking || (o.forEach((F, d) => {
        if (w === d || F.seeking) return;
        const v = Math.min(g[d], E.currentTime);
        v >= g[d] && !F.paused && F.pause(), (Math.abs(F.currentTime - v) > 0.1 * m || v === g[d] && !x(d)) && (F.currentTime = v);
      }), O());
    }), E.addEventListener("ended", () => {
      w === $ && E.ended && h ? S() : O();
    });
  });
  function B() {
    const E = s.getBoundingClientRect();
    (E.top < 70 || E.bottom > innerHeight) && s.scrollIntoView({ block: "start", behavior: "instant" }), j();
  }
  a.addEventListener("click", () => h ? S() : B()), r.addEventListener("input", () => {
    const E = r.valueAsNumber;
    h && (S(), k = !0), R = !1, T(E * m);
  }), r.addEventListener("change", () => {
    k && !x($) && j(), k = !1;
  }), xe(t, o, () => {
    S(), I(!1), c.hidden = !0;
  });
  function V() {
    A && !document.hidden && R && !ht.matches && j();
  }
  return typeof IntersectionObserver < "u" && new IntersectionObserver(() => {
    const w = s.getBoundingClientRect(), F = Math.min(innerHeight, w.bottom) - Math.max(70, w.top);
    A = w.height > 0 && F >= 0.35 * w.height, F < 0.1 * w.height && h ? S(!0) : V();
  }, { threshold: [0, 0.1, 0.35], rootMargin: "-70px 0px 0px" }).observe(s), document.addEventListener("visibilitychange", () => {
    document.hidden && h ? S(!0) : V();
  }), ht.addEventListener("change", () => {
    h && ht.matches ? S(!0) : V();
  }), I(!1), N(), () => {
    (h || k) && S(!0);
  };
}
const Ro = "Clear Workspace", qo = [993.3, 2986.9], Lo = 50, Tt = {
  title: Ro,
  seconds: qo,
  rate: Lo
}, Po = "Arrange Objects", Io = [1296.066667, 4908.745], Co = 82, Ot = {
  title: Po,
  seconds: Io,
  rate: Co
}, To = "Organize Tabletop", Oo = [1292.1, 3009.966], Fo = 51, Ft = {
  title: To,
  seconds: Oo,
  rate: Fo
}, Ho = "Sort Bottles", jo = [593.533333, 800.2], No = 14, ie = {
  title: Ho,
  seconds: jo,
  rate: No
}, Bo = [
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
], xt = {
  "robot-yam-double-bottle": {
    ...ie,
    folder: "bottles",
    robot: "YAM",
    short: "Bottles",
    unit: "Bottles",
    // Charge the return home to the second bottle so the last point covers the whole trial.
    cuts: Bo.map((t, e) => [t.cuts[1], ie.seconds[e]])
  },
  "robot-desk": {
    ...Ft,
    folder: "desktop",
    robot: "AGIBOT G2",
    short: "Tabletop",
    unit: "Items",
    // Cumulative durations of the original robot-desk chapters: marker, tissue, laptop, pen case.
    cuts: [
      [358.333333, 583.333333, 900, Ft.seconds[0]],
      [500, 1016.666667, 1650, Ft.seconds[1]]
    ]
  },
  // Franka camera-time boundaries from assets/real-world/sections/分段对照表.csv.
  "real-robot": {
    ...Tt,
    folder: "handoff",
    robot: "Dual-Franka",
    short: "Clear",
    unit: "Objects",
    cuts: [
      [223.3, 436.933333, 785.9, 870, 906.733333, 930.9, 954.1, 965.7, Tt.seconds[0]],
      [205, 486, 2009, 2099, 2139, 2189, 2248, 2887, Tt.seconds[1]]
    ]
  },
  "robot-packing": {
    ...Ot,
    folder: "packing",
    robot: "Dual-Franka",
    short: "Arrange",
    unit: "Placed",
    cuts: [
      [121.8, 197.2, 282.266667, 376.033334, 463.033334, 551.966667, 648.633334, 773.333334, 899, 1018.866667, 1133.900001, Ot.seconds[0]],
      [170.871667, 463.126667, 866.495, 1620.008333, 1962.685, 2265.21, 2740.475, 3482.785, 3877.75, 4308.195, 4564.035, Ot.seconds[1]]
    ]
  }
}, Vo = [
  { ...$t[0], file: "full", index: 1 },
  { ...$t[1], file: "skim", index: 0 }
];
function zo(t, e) {
  const { folder: n, title: s, robot: o, seconds: a, rate: r, cuts: i, unit: c } = xt[e], p = `./assets/replays/complete/${n}/`, l = Vo.map((M) => ({ ...M, duration: a[M.index], cuts: i[M.index] })), g = Math.round(Math.max(...a) / vt), m = i[0].length;
  t.innerHTML = `
    <h3 class="robot-title" id="${e}-title"><span>${o}</span> ${s}${n === "handoff" || n === "packing" ? " (Hard)" : ""}</h3>
    <div class="real-replay-videos experiment-media" data-robot="${o}">
      ${l.map(({ name: M, file: x, color: O, duration: S }) => `
        <figure class="replay-frame" style="--run-color:${O}" ${x === "full" ? `id="${e}-full"` : ""}>
          <div class="robot-flags">
            <strong>${M}</strong>
            <span class="recording-speed">${g}×</span>
            <span class="clip-end" hidden>✓ Done</span>
          </div>
          <video muted playsinline preload="metadata" poster="${p}${x === "full" ? "full-" : ""}cover.webp"
            aria-label="${M} · ${s} · ${g}×" src="${p}${x}.mp4?v=${r}x"></video>
          <figcaption>
            <small>${c}</small><b data-progress>0 / ${m}</b>
            <span class="robot-progress" aria-hidden="true">${"<i></i>".repeat(m)}</span>
            <small>Time</small><output aria-live="off" data-original-time aria-label="Camera time of ${Gt(S)}">0:00</output>
          </figcaption>
        </figure>`).join("")}
    </div>
    <div class="replay-scrub">
      <button class="button replay-play" id="${e}-stats-play" type="button" aria-label="播放" aria-pressed="false" disabled></button>
      <input id="${e}-time" type="range" min="0" max="${vt}" step="any" value="0" aria-label="播放进度" disabled>
      <label for="${e}-time"><output id="${e}-clock">0:00.0 / ${bt(vt)}</output></label>
    </div>
    <p class="replay-note" data-playback-error role="status" hidden></p>
    ${ke}
    <div class="robot-log"><p role="status">Loading request log…</p></div>`;
  const $ = [...t.querySelectorAll("figure")].map((M) => ({
    video: M.querySelector("video"),
    time: M.querySelector("[data-original-time]"),
    progress: M.querySelector("[data-progress]"),
    bars: [...M.querySelectorAll(".robot-progress i")]
  }));
  let h, k = [0, 0];
  const R = Eo(t, (M) => {
    k = l.map(({ duration: x, cuts: O }, S) => {
      const T = $[S], j = M[S] >= T.video.duration - 1e-3 ? x : Math.min(x, M[S] * r);
      T.time.value = Gt(j);
      const I = O.filter((N) => N <= j).length;
      return T.progress.textContent = `${I} / ${m}`, T.bars.forEach((N, B) => N.classList.toggle("filled", B < I)), I;
    }), h == null || h(k);
  }, l.map((M) => M.duration / r)), A = t.querySelector(".robot-log");
  return fetch(p + "request-log.json").then(async (M) => {
    if (!M.ok) throw new Error("Request log unavailable");
    const x = await M.json();
    h = Se(A, l.map((O) => ({ ...O, points: x[O.index].points })), c), h(k);
  }).catch(() => {
    A.innerHTML = '<p role="status">The request log could not load. Refresh the page to retry.</p>';
  }), R;
}
const Et = ["libero-mug", "robocasa-fridge"].map((t) => ({
  id: t,
  kind: "Simulation",
  label: Yt[t].label
})), Zt = Object.keys(xt).map((t) => ({
  id: t,
  kind: "Real robot",
  label: xt[t].title
})), le = {
  ...Object.fromEntries(["blue-bowl", "blue-package", "biscuit", "bottle", "sponge", "pink-plate"].map((t) => ["robot-" + t, "real-robot"])),
  "robot-desk-marker": "robot-desk",
  "robot-desk-tissue": "robot-desk",
  "robot-desk-laptop": "robot-desk",
  "robot-desk-pens": "robot-desk",
  "robot-yam-coca-cola": "robot-yam-double-bottle",
  "robot-yam-home": "robot-yam-double-bottle"
};
function Ht(t, e) {
  var n;
  return ((n = t.map(({ id: s }, o) => ({ id: s, index: o })).sort((s, o) => o.id.length - s.id.length).find(({ id: s }) => e === s || e.startsWith(`${s}-`))) == null ? void 0 : n.index) ?? -1;
}
function ce(t) {
  return t.map(({ id: e, label: n, kind: s }, o) => `<div class="experiment-panel${s === "Simulation" ? " recorded-replay" : ""}" id="${e}" role="tabpanel" aria-labelledby="${e}-tab"${o ? " hidden" : ""} tabindex="0">
    <p data-replay-loading role="status">Loading ${n} recording…</p>
  </div>`).join("");
}
const Wo = `
  <section class="shell section" id="experiments" aria-labelledby="experiments-title">
    ${At("experiments", "Experiments", "<em>SKIM</em> in real-world and simulation tasks.")}
    <h3 class="experiment-group-title">Real-world experiments</h3>
    <div class="robot-workspace" id="robot-tasks">
      <div class="experiment-tabs robot-tabs" role="tablist" aria-label="Real-world tasks">
        ${Zt.map(({ id: t, label: e }, n) => `
          <button id="${t}-tab" type="button" role="tab" aria-controls="${t}" aria-label="${e}" aria-selected="${n === 0}" tabindex="${n === 0 ? 0 : -1}">
            <img src="./assets/replays/complete/${xt[t].folder}/cover.webp" alt="" loading="lazy" decoding="async">
            <span>${e}</span><span>${xt[t].short}</span>
          </button>`).join("")}
      </div>
      ${ce(Zt)}
    </div>
    <h3 class="experiment-group-title" id="simulation-tasks">Simulation</h3>
    <div class="experiment-workspace">
      <div class="experiment-tabs simulation-tabs" role="tablist" aria-label="Experiment recordings">
        ${Et.map(({ id: t, label: e }, n) => {
  const [s, o] = e.split(" · ");
  return `<button id="${t}-tab" type="button" role="tab" aria-label="${e}" aria-controls="${t}" aria-selected="${n === 0}" tabindex="${n === 0 ? 0 : -1}">
            <img src="${Ae(t, "cover.webp")}" alt="" loading="lazy" decoding="async">
            <span>${s}</span><b>${o}</b>
          </button>`;
}).join("")}
      </div>
      ${ce(Et)}
    </div>
  </section>`;
function de(t, e, n) {
  const s = e.map(({ id: l }) => t.querySelector(`#${l}-tab`)), o = e.map(({ id: l }) => t.querySelector(`#${l}`)), a = o.map(() => {
  }), r = o.map(() => !1);
  let i = 0;
  function c(l) {
    if (r[l]) return;
    r[l] = !0;
    const g = e[l], m = o[l];
    if (g.kind === "Real robot") {
      a[l] = zo(m, g.id);
      return;
    }
    const $ = Ht(e, location.hash.slice(1)) === l;
    Ao(m, g.id).then(({ stop: h }) => {
      a[l] = h, i !== l && h(), $ && Ht(e, location.hash.slice(1)) === l && n();
    }).catch(() => {
      r[l] = !1, m.innerHTML = `<p role="status">The ${g.label} recording could not load.</p><button class="button" type="button">Retry loading</button>`, m.querySelector("button").addEventListener("click", () => c(l));
    });
  }
  const p = Ee(s, o, (l) => {
    var g;
    l !== i && ((g = a[i]) == null || g.call(a)), i = l, c(l);
  });
  return (l, g = !1) => {
    const m = Ht(e, l);
    m >= 0 ? p(m) : g && p(0);
  };
}
function Ee(t, e, n) {
  function s(o) {
    e.forEach((a, r) => {
      a.hidden = r !== o;
    }), t.forEach((a, r) => {
      a.setAttribute("aria-selected", String(r === o)), a.tabIndex = r === o ? 0 : -1;
    }), n == null || n(o);
  }
  return t.forEach((o, a) => {
    function r(i) {
      s(i), history.replaceState(null, "", `#${e[i].id}`);
    }
    o.addEventListener("click", () => r(a)), o.addEventListener("keydown", (i) => {
      const c = i.key;
      if (!["ArrowRight", "ArrowLeft", "Home", "End"].includes(c)) return;
      i.preventDefault();
      const p = c === "Home" ? 0 : c === "End" ? t.length - 1 : (a + (c === "ArrowRight" ? 1 : -1) + t.length) % t.length;
      r(p), t[p].focus({ preventScroll: !0 });
    });
  }), s;
}
function Do(t, e) {
  const n = de(t, Zt, e), s = de(t, Et, e);
  function o(a, r = !1) {
    const i = Object.keys(le).find((p) => a === p || a.startsWith(p + "-")), c = Object.keys(Yt).find((p) => !Et.some((l) => l.id === p) && (a === p || p !== "libero" && a.startsWith(p + "-")));
    if (i || c) {
      a = i ? le[i] : c != null && c.startsWith("libero") ? "libero-mug" : "robocasa-fridge", history.replaceState(null, "", "#" + a);
      const p = document.getElementById(a);
      requestAnimationFrame(() => p == null ? void 0 : p.scrollIntoView({ behavior: "instant" }));
    }
    n(a, r), s(a, r);
  }
  return o(location.hash.slice(1), !0), o;
}
const Go = [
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
], Ko = [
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
], kt = [
  { id: "figure-5", title: "Real world", group: "Platform", label: "Task", unit: "M", groups: Ko },
  { id: "table-1", title: "Simulation", group: "Suite", label: "Paradigm", unit: "k", groups: Go }
];
function Zo([t, e, n], s) {
  const o = s === 0, a = n ?? (o ? e - t : (e - t) / t * 100), r = o ? a : -a, i = a < 0 ? "−" : "+", c = a === 0 ? "" : `${i}${Math.abs(a).toFixed(2)}${o ? " pp" : "%"}`, p = (l, g) => g ? `<strong>${l.toFixed(2)}</strong>` : l.toFixed(2);
  return [
    `<td>${p(t, r <= 0)}</td>`,
    `<td class="result-skim">${p(e, r >= 0)}<span class="result-change${r < 0 ? " is-worse" : ""}">${c}</span></td>`
  ];
}
function ue({ id: t, group: e, label: n, unit: s, groups: o }, a) {
  const r = ["Success rate (%) ↑", `Input tokens (${s}) ↓`, "Latency (s) ↓"], i = a ? `
    <tr><th scope="col">${n}</th><th scope="col">Method</th>
      <th scope="col">Success<br>(%) ↑</th><th scope="col">Tokens<br>(${s}) ↓</th><th scope="col">Latency<br>(s) ↓</th></tr>` : `
    <tr><th scope="col" rowspan="2">${e}</th><th scope="col" rowspan="2">${n}</th>
      ${r.map((p) => `<th scope="colgroup" colspan="2">${p}</th>`).join("")}</tr>
    <tr>${r.map(() => '<th scope="col">Full History</th><th scope="col" class="result-skim">SKIM-Zero</th>').join("")}</tr>`, c = o.map(({ name: p, benchmark: l, results: g }, m) => {
    var k;
    const $ = a ? [l, p].filter(Boolean).join(" · ") : l !== ((k = o[m - 1]) == null ? void 0 : k.benchmark) ? l : "", h = g.map(([R, ...A], M) => {
      const x = A.map(Zo);
      return a ? `<tr${M ? ' class="result-break"' : ""}>
          <th scope="rowgroup" rowspan="2">${R}</th><th scope="row">Full History</th>
          ${x.map((O) => O[0]).join("")}</tr>
          <tr><th scope="row" class="result-skim">SKIM-Zero</th>${x.map((O) => O[1]).join("")}</tr>` : `<tr${m && !M && !$ ? ' class="result-break"' : ""}>
        ${M ? "" : `<th scope="rowgroup" rowspan="${g.length}">${p}</th>`}
        <th scope="row">${R}</th>${x.flat().join("")}</tr>`;
    }).join("");
    return `<tbody>${$ ? `<tr class="result-band"><th scope="rowgroup" colspan="${a ? 5 : 8}">${$}</th></tr>` : ""}${h}</tbody>`;
  }).join("");
  return `<table class="result-table ${a ? "compact" : "wide"}" aria-labelledby="${t}-tab">
    ${a ? "" : `<colgroup><col><col></colgroup>${r.map(() => '<colgroup><col class="result-full"><col></colgroup>').join("")}`}
    <thead>${i}</thead>${c}
  </table>`;
}
const Uo = `
  <section class="shell section section-tint" id="results" aria-labelledby="results-title">
    ${At("results", "Results", "<em>SKIM-Zero</em> vs. Full History.")}
    <div class="results-view">
      <div class="experiment-tabs result-tabs" role="tablist" aria-label="Results">
        ${kt.map(({ id: t, title: e }, n) => `<button id="${t}-tab" type="button" role="tab" aria-controls="${t}"
          aria-selected="${n === 0}" tabindex="${n ? -1 : 0}">${e}</button>`).join("")}
      </div>
      ${kt.map((t, e) => `<div id="${t.id}" role="tabpanel" aria-labelledby="${t.id}-tab" tabindex="0"${e ? " hidden" : ""}>
        ${ue(t, !1)}${ue(t, !0)}
      </div>`).join("")}
    </div>
  </section>`;
function Yo(t) {
  const e = kt.map(({ id: o }) => t.querySelector(`#${o}-tab`)), n = kt.map(({ id: o }) => t.querySelector(`#${o}`)), s = Ee(e, n);
  return (o) => {
    const a = o === "results" ? 0 : kt.findIndex(({ id: r }) => r === o);
    a >= 0 && s(a);
  };
}
const Xt = (t, e = 0, n = 1) => Math.max(e, Math.min(n, t)), Xo = (t) => {
  const e = Xt(t);
  return e * e * (3 - 2 * e);
};
function _o(t) {
  var g;
  const e = matchMedia("(prefers-reduced-motion: reduce)"), n = /* @__PURE__ */ new Map();
  let s = 0, o = 0, a = 0;
  function r(m) {
    s = 0;
    const $ = o ? Math.min(0.08, (m - o) / 1e3) : 0;
    if (o && m - o < 32 && !i()) {
      s = requestAnimationFrame(r);
      return;
    }
    o = m, i() || (a += $), n.forEach((h) => {
      h.visible && h.draw(a, i() ? 0 : $);
    }), !i() && [...n.values()].some((h) => h.visible) && (s = requestAnimationFrame(r));
  }
  function i() {
    return e.matches || document.hidden || !l;
  }
  function c() {
    s || (o = 0, s = requestAnimationFrame(r));
  }
  function p() {
    t.dataset.motion = i() ? "paused" : "running", c();
  }
  const l = typeof IntersectionObserver > "u" ? null : new IntersectionObserver((m) => {
    m.forEach(($) => {
      const h = n.get($.target);
      h && (h.visible = $.isIntersecting);
    }), c();
  }, { rootMargin: "60px 0px" });
  return (g = e.addEventListener) == null || g.call(e, "change", p), document.addEventListener("visibilitychange", p), p(), {
    get reduced() {
      return e.matches || !l;
    },
    get paused() {
      return i();
    },
    refresh: c,
    watch(m, $) {
      n.set(m, { draw: $, visible: !l }), l == null || l.observe(m), $(a, 0);
    }
  };
}
function Qo(t, e) {
  const n = (s) => {
    const o = Math.sin(s * 127.1 + 311.7) * 43758.5453;
    return o - Math.floor(o);
  };
  ["context", "results"].forEach((s) => {
    const o = t.querySelector(`#${s} .section-head`), a = document.createElement("canvas");
    a.width = 360, a.height = 240, a.className = "particle-glyph", a.setAttribute("aria-hidden", "true"), o.append(a), o.classList.add("has-glyph");
    const r = document.createElement("canvas");
    r.width = 60, r.height = 40;
    const i = r.getContext("2d");
    i.strokeStyle = "#fff", i.fillStyle = "#fff", i.lineWidth = 2, [10, 23, 36, 49].forEach(($, h) => i.fillRect($, 32 - (h + 1) * 6, 6, (h + 1) * 6)), i.fillRect(7, 34, 50, 1);
    const c = i.getImageData(0, 0, 60, 40).data, p = [];
    for (let $ = 0; $ < 40; $++) for (let h = 0; h < 60; h++) {
      if (c[($ * 60 + h) * 4 + 3] < 100) continue;
      const k = $ * 60 + h, R = Math.sqrt(-2 * Math.log(Math.max(1e-4, n(k + 1)))) * 90, A = n(k + 2) * Math.PI * 2;
      p.push({ x: h * 6, y: $ * 6, x0: 180 + Math.cos(A) * R, y0: 120 + Math.sin(A) * R, delay: n(k + 3) * 0.24 });
    }
    const l = a.getContext("2d"), g = getComputedStyle(o).getPropertyValue("--ink").trim() || "#eef0ff";
    let m = 0;
    e.watch(o, ($, h) => {
      const k = a.getBoundingClientRect().top, R = e.reduced ? 1 : Xt((innerHeight * 0.95 - k) / Math.max(1, innerHeight * 0.6));
      m += (R - m) * (h ? 1 - Math.exp(-h / 0.14) : 1), l.clearRect(0, 0, 360, 240), l.fillStyle = g;
      for (let A = 0; A < 180; A++) {
        const M = n(A + Math.floor($ * 2) * 53);
        M < 0.65 || (l.globalAlpha = (0.08 + M * 0.1) * (1 - m * 0.6), l.fillRect(Math.floor(n(A) * 60) * 6, Math.floor(n(A + 9) * 40) * 6, 3, 3));
      }
      p.forEach((A, M) => {
        const x = Xo((m - A.delay) / (1 - A.delay)), O = A.x0 + (A.x - A.x0) * x, S = A.y0 + (A.y - A.y0) * x;
        l.fillStyle = M % 11 === 0 ? "#0f9d87" : g, l.globalAlpha = 0.35 + x * 0.6, l.fillRect(O, S, 1.5 + x * 2, 1.5 + x * 2), x > 0 && x < 0.95 && (l.strokeStyle = "#0f9d87", l.globalAlpha = 0.1 * Math.sin(x * Math.PI), l.beginPath(), l.moveTo(A.x0, A.y0), l.lineTo(O, S), l.stroke());
      }), l.globalAlpha = 1, a.dataset.progress = m.toFixed(2);
    });
  });
}
function Jo(t, e) {
  if (typeof IntersectionObserver > "u") return;
  const n = new IntersectionObserver((s) => s.forEach((o) => {
    o.isIntersecting && (o.target.classList.add("is-revealed"), n.unobserve(o.target), o.target.matches(".results") && o.target.querySelectorAll("dd").forEach((a) => {
      const r = a.textContent, i = r.match(/^([−+]?)(\d+(?:\.\d+)?)(.*)$/);
      if (!i || r.includes("→") || e.reduced || e.paused) return;
      const c = performance.now(), p = i[2].includes(".") ? 1 : 0;
      function l(g) {
        const m = e.paused ? 1 : Xt((g - c) / 1100);
        a.textContent = i[1] + (Number(i[2]) * (1 - Math.pow(1 - m, 3))).toFixed(p) + i[3], m < 1 ? requestAnimationFrame(l) : a.textContent = r;
      }
      requestAnimationFrame(l);
    }));
  }), { threshold: 0.16 });
  t.querySelectorAll(".section-head h2, .results").forEach((s) => {
    if (s.matches("h2")) {
      const o = document.createElement("span");
      o.className = "reveal-line";
      const a = document.createElement("span");
      a.append(...s.childNodes), o.append(a), s.append(o);
    }
    s.classList.add("scroll-reveal"), n.observe(s);
  });
}
function tn(t) {
  const e = _o(t);
  Qo(t, e), Jo(t, e);
}
function en(t) {
  if (typeof IntersectionObserver > "u" || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const e = [
    [".method-film", "rise"],
    [".experiment-workspace", "rise"],
    [".simulation-results", "rise"],
    [".paper-results", "rise"],
    [".citation", "rise"],
    [".footer", "rise"]
  ], n = new IntersectionObserver((s) => s.forEach((o) => {
    o.isIntersecting && (o.target.classList.add("is-in"), n.unobserve(o.target));
  }), { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });
  for (const [s, o] of e)
    t.querySelectorAll(s).forEach((a, r) => {
      var i;
      a.getBoundingClientRect().top < innerHeight || (a.classList.add("enter", `enter-${o}`), (i = a.parentElement) != null && i.classList.contains("grid") && a.style.setProperty("--enter-delay", `${r * 90}ms`), n.observe(a));
    });
}
const at = document.querySelector("#app");
if (!at) throw new Error("Missing #app root element.");
const on = {
  tokens: { label: "Input tokens", values: [20.1, 4.3], unit: "M", reduction: "78.6%" },
  latency: { label: "Latency", values: [81.7, 20.2], unit: " min", reduction: "75.3%" }
};
at.innerHTML = `
  <section class="shell section" id="glance" aria-labelledby="glance-title">
    ${At("glance", "At a Glance", "From multimodal history to a <em>compact decision state.</em>")}
    ${io}
  </section>
  <section class="shell section section-tint" id="method" aria-labelledby="method-title">
    ${At("method", "Method", "How SKIM <em>scores and selects</em> records.")}
    ${He}
  </section>
  ${Wo}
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
  ${Uo}
  <section class="shell section citation" id="citation" aria-labelledby="citation-title">
    <h2 id="citation-title">BibTeX</h2>
    <p>Camera-ready citation pending.</p>
  </section>
  <footer class="shell footer"><a class="wordmark" href="#top">SKIM<span>.</span></a><a href="#top">Back to top ↑</a></footer>
`;
tn(at);
uo();
co(at);
je(at);
en(at);
const nn = at.querySelector("#comparison");
function Re(t) {
  const { label: e, values: n, unit: s, reduction: o } = on[t];
  nn.innerHTML = `
    <p class="chart-summary"><strong>${o} lower</strong> <span>${e.toLowerCase()} with SKIM</span></p>
    ${n.map((a, r) => `
      <div class="bar-row">
        <span>${r === 0 ? "Full History" : "SKIM"}</span><strong>${a.toFixed(1)}${s}</strong>
        <div class="track" aria-hidden="true"><div class="bar ${r === 1 ? "skim-bar" : ""}" style="width:${a / Math.max(...n) * 100}%"></div></div>
      </div>`).join("")}`;
}
const pe = at.querySelectorAll("[data-metric]");
pe.forEach((t) => t.addEventListener("click", () => {
  pe.forEach((e) => e.setAttribute("aria-pressed", String(e === t))), Re(t.dataset.metric === "latency" ? "latency" : "tokens");
}));
const an = Do(at, _t), sn = Yo(at);
Re("tokens");
function _t() {
  var s, o;
  const t = location.hash.slice(1);
  an(t), sn(t);
  const e = document.getElementById(t);
  if (!e || !(at != null && at.contains(e))) return;
  const n = e.closest(".replay-information-dialog");
  n && !n.open && ((o = (s = n.parentElement) == null ? void 0 : s.querySelector("[data-information-open]")) == null || o.click());
  for (let a = e.parentElement; a && a !== at; a = a.parentElement)
    a instanceof HTMLDetailsElement && (a.open = !0);
  requestAnimationFrame(() => e.scrollIntoView({ behavior: "instant" }));
}
_t();
window.addEventListener("hashchange", _t);
