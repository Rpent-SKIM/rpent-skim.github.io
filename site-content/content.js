const Xe = "M3 1.5 14 8 3 14.5Z", vt = "M3 2h3.5v12H3zM9.5 2H13v12H9.5z", Je = "M9 4H4V9M15 4H20V9M4 15V20H9M20 15V20H15", kt = "M5 5L19 19M5 19L19 5", Se = (e) => Math.floor(e / 60) + ":" + String(Math.floor(e % 60)).padStart(2, "0");
function et(e, t = "", o = "") {
  return `<figcaption class="method-toolbar">
    <button type="button" data-figure-play disabled>
      <svg aria-hidden="true" viewBox="0 0 16 16"><path d="${Xe}"/></svg><span>Play</span>
    </button>
    ${t}
    <label class="scrub">
      <input type="range" min="0" max="${e}" step="0.01" value="0" aria-label="Playback position in seconds" disabled>
      <span>0:00 / ${Se(e)}</span>
    </label>
    ${o}
    <button type="button" data-figure-expand aria-label="Expand figure" disabled>
      <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="${Je}"/></svg>
    </button>
  </figcaption>`;
}
function tt(e) {
  const t = e.querySelector("figure"), o = t.querySelector(".method-toolbar"), r = o.querySelector("[data-figure-play]"), a = r.querySelector("span"), s = r.querySelector("path"), n = o.querySelector(".scrub input"), i = o.querySelector(".scrub span"), d = o.querySelector("[data-figure-expand]"), l = e.querySelector("dialog"), u = t.querySelector("video") ? "video" : "figure";
  d.setAttribute("aria-label", "Expand " + u), o.querySelectorAll("button,input").forEach((f) => f.removeAttribute("disabled"));
  function b(f) {
    n.value = f.toFixed(2);
    const g = Se(f) + " / " + Se(Number(n.max));
    i.textContent !== g && (i.textContent = g, n.setAttribute("aria-valuetext", g));
  }
  function y(f, g) {
    const M = f ? "Pause" : g ? "Replay" : "Play";
    a.textContent !== M && (a.textContent = M, s.setAttribute("d", f ? vt : Xe));
  }
  function w(f) {
    d.setAttribute("aria-label", (f ? "Close expanded " : "Expand ") + u), d.querySelector("path").setAttribute("d", f ? kt : Je), d.focus({ preventScroll: !0 });
  }
  function m() {
    e.style.minHeight = e.offsetHeight + "px", l.append(t), l.showModal(), w(!0);
  }
  return t.addEventListener("fullscreenchange", () => w(document.fullscreenElement === t)), d.addEventListener("click", () => {
    l.open ? l.close() : document.fullscreenElement === t ? document.exitFullscreen() : u === "video" && document.fullscreenEnabled ? t.requestFullscreen().catch(m) : m();
  }), l.addEventListener("close", () => {
    e.prepend(t), e.style.removeProperty("min-height"), w(!1);
  }), { toolbar: o, play: r, seek: n, showPosition: b, showPlayback: y };
}
const ce = 53, se = [
  { at: 0, label: "History" },
  { at: 17.3, label: "Score" },
  { at: 30.1, label: "Select" },
  { at: 40.9, label: "Render" }
], wt = {
  History: `<g fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round">
    <path d="M5 15H3V5h13"/>
    <path d="M8 12H6V2h13" opacity=".52"/>
    <rect x="9" y="8" width="14" height="10" rx="1.5"/></g>`,
  Score: `<rect x="1" y="10" width="3.5" height="8" rx=".85"/>
    <rect x="6.2" y="3" width="3.5" height="15" rx=".85"/>
    <rect x="11.4" y="7" width="3.5" height="11" rx=".85"/>
    <rect x="16.6" y="12" width="3.5" height="6" rx=".85"/>
    <rect x="21.8" y="5" width="3.5" height="13" rx=".85"/>`,
  Select: `<rect x="1" y="3" width="3.5" height="15" rx=".85"/>
    <rect x="6.2" y="5" width="3.5" height="13" rx=".85"/>
    <rect x="11.4" y="7" width="3.5" height="11" rx=".85"/>
    <g class="faded"><rect x="16.6" y="10" width="3.5" height="8" rx=".85"/>
    <rect x="21.8" y="12" width="3.5" height="6" rx=".85"/></g>`,
  Render: `<rect x="3" y="2" width="16" height="3" rx="1"/>
    <rect x="3" y="6.5" width="16" height="3" rx="1" opacity=".55"/>
    <rect x="8" y="11" width="16" height="3" rx="1"/>
    <rect x="3" y="15.5" width="16" height="3" rx="1" opacity=".55"/>`
}, $t = `
  <div class="method-film" data-method-film>
    <figure class="method-reader" aria-label="SKIM Method animation">
      <div class="mf-chapters" role="group" aria-label="Animation chapters">
        ${se.map(({ at: e, label: t }) => `
          <button type="button" data-film-chapter="${t}" aria-controls="method-video" title="${t} · ${Se(e)}">
            <svg aria-hidden="true" viewBox="0 0 26 20" fill="currentColor">${wt[t]}</svg>
            ${t}
          </button>`).join("")}
      </div>
      <div class="mf-stage">
        <video id="method-video" data-film-video playsinline muted preload="none" width="1920" height="1080"
          aria-label="Scoring and selecting multimodal history, then assembling the agent's decision context"
          poster="./assets/method-robot/method-poster.jpg?v=48ea86c6f345" src="./assets/method-robot/method-animation.mp4?v=54b077a63229"></video>
        <div class="mf-error" role="alert" hidden>
          <span>The video couldn’t load.</span>
          <button type="button">Retry</button>
        </div>
      </div>
      ${et(ce)}
    </figure>
    <dialog class="method-dialog" aria-label="Expanded SKIM video"></dialog>
  </div>`;
function xt(e) {
  var R;
  const t = e.querySelector("[data-method-film]"), o = t.querySelector("figure"), r = o.querySelector("video"), a = o.querySelector(".mf-error"), s = a.querySelector("button"), n = o.querySelectorAll("[data-film-chapter]"), i = e.querySelectorAll("[data-film-jump]"), { play: d, seek: l, toolbar: u, showPosition: b, showPlayback: y } = tt(t), w = matchMedia("(prefers-reduced-motion: reduce)"), m = (R = navigator.connection) == null ? void 0 : R.saveData;
  let f = !w.matches && !m, g = null, M = -1;
  const $ = se.slice(1).map(({ at: h }) => {
    const S = h / ce * 100 + "%", E = `calc(${S} - 1px)`, c = `calc(${S} + 1px)`;
    return `transparent ${E}, white ${E} ${c}, transparent ${c}`;
  });
  l.style.setProperty("--marks", `linear-gradient(to right, ${$.join(", ")})`);
  function L() {
    const h = g ?? r.currentTime;
    b(h), l.style.setProperty("--position", h / ce * 100 + "%");
    const S = se.reduce((E, c, p) => h >= c.at ? p : E, 0);
    M !== S && (M = S, n.forEach((E, c) => c === M ? E.setAttribute("aria-current", "step") : E.removeAttribute("aria-current")), i.forEach((E) => E.toggleAttribute("data-active", E.dataset.filmJump === se[M].label))), y(!r.paused, h >= ce);
  }
  function C(h) {
    r.readyState >= 1 ? (r.currentTime = h, g = null) : (g = h, r.preload === "none" && (r.preload = "auto", r.load())), L();
  }
  async function A() {
    f = !1;
    try {
      await r.play();
    } catch {
      L();
    }
  }
  function F() {
    if (f = !1, !r.paused) {
      r.pause();
      return;
    }
    (g ?? r.currentTime) >= ce && C(0), A();
  }
  function H(h) {
    a.hidden || (a.hidden = !0, d.disabled = l.disabled = !1, r.preload = "auto", r.load()), C(h);
    const S = o.getBoundingClientRect();
    if (S.bottom > innerHeight + 1 || S.top < 0) {
      const E = t.closest("section");
      E && E.offsetHeight + parseFloat(getComputedStyle(E).scrollMarginTop) <= innerHeight ? E.scrollIntoView({ block: "start", behavior: "instant" }) : o.scrollIntoView({ block: "end", behavior: "instant" });
    }
    A();
  }
  n.forEach((h, S) => h.addEventListener("click", () => H(se[S].at))), i.forEach((h) => {
    const S = se.find((E) => E.label === h.dataset.filmJump);
    h.addEventListener("click", (E) => {
      E.preventDefault(), H(S.at);
    }), h.addEventListener("keydown", (E) => {
      E.key === " " && (E.preventDefault(), E.repeat || h.click());
    });
  }), d.addEventListener("click", F), r.addEventListener("click", F), l.addEventListener("input", () => {
    f = !1, C(l.valueAsNumber);
  }), r.addEventListener("loadedmetadata", () => {
    g !== null && C(g);
  }), r.addEventListener("error", () => {
    f = !1, g ?? (g = l.valueAsNumber), a.hidden = !1, d.disabled = l.disabled = !0, y(!1, !1);
  }), s.addEventListener("click", () => {
    H(g !== null && g < ce ? g : 0), d.focus({ preventScroll: !0 });
  });
  for (const h of ["play", "pause", "ended", "timeupdate", "seeked"]) r.addEventListener(h, L);
  let j = 0, D = !1;
  function B() {
    document.hidden || j < 0.1 ? !r.paused && !r.ended && (f = !0, r.pause()) : f && j >= 0.6 && D && !w.matches && !m && A();
  }
  if ("IntersectionObserver" in window) {
    const h = new IntersectionObserver((S) => {
      for (const E of S)
        E.target === u ? D = E.intersectionRatio >= 0.99 : j = E.intersectionRatio;
      B();
    }, { threshold: [0, 0.1, 0.6, 0.99] });
    h.observe(o), h.observe(u), document.addEventListener("visibilitychange", B);
  }
  L();
}
const at = "./assets/method-source/", q = {
  presentation: "http://schemas.openxmlformats.org/presentationml/2006/main",
  drawing: "http://schemas.openxmlformats.org/drawingml/2006/main",
  relationships: "http://schemas.openxmlformats.org/officeDocument/2006/relationships",
  packageRelationships: "http://schemas.openxmlformats.org/package/2006/relationships",
  chart: "http://schemas.openxmlformats.org/drawingml/2006/chart"
}, Z = (e) => e / 12700, St = "http://www.w3.org/2000/svg", pe = {};
function G(e, t = {}) {
  const o = document.createElementNS(St, e);
  for (const [r, a] of Object.entries(t)) o.setAttribute(r, String(a));
  return o;
}
function T(e, t, o) {
  if (!e) return null;
  for (const r of Array.from(e.children))
    if (r.namespaceURI === t && r.localName === o) return r;
  return null;
}
function U(e, t, o) {
  return (e == null ? void 0 : e.getElementsByTagNameNS(t, o).item(0)) ?? null;
}
function N(e, t, o = 0) {
  const r = e == null ? void 0 : e.getAttribute(t);
  if (r == null || r === "") return o;
  const a = Number(r);
  return Number.isFinite(a) ? a : o;
}
function Mt(e) {
  return Array.from(e.children).filter((t) => t.namespaceURI === q.presentation);
}
function Et(e, t) {
  let o = null;
  if (t === "group") o = T(e, q.presentation, "grpSpPr");
  else {
    if (t === "frame") return T(e, q.presentation, "xfrm");
    o = T(e, q.presentation, "spPr");
  }
  return T(o, q.drawing, "xfrm");
}
function At(e) {
  const t = T(e, q.drawing, "off") ?? T(e, q.presentation, "off"), o = T(e, q.drawing, "ext") ?? T(e, q.presentation, "ext");
  return {
    x: Z(N(t, "x")),
    y: Z(N(t, "y")),
    width: Z(N(o, "cx")),
    height: Z(N(o, "cy"))
  };
}
function Pt(e) {
  const t = T(e, q.presentation, {
    sp: "nvSpPr",
    pic: "nvPicPr",
    cxnSp: "nvCxnSpPr",
    grpSp: "nvGrpSpPr",
    graphicFrame: "nvGraphicFramePr"
  }[e.localName] ?? "nvSpPr");
  return T(t, q.presentation, "cNvPr");
}
function Rt(e) {
  const t = U(e, q.drawing, "clrScheme");
  for (const o of Array.from((t == null ? void 0 : t.children) ?? [])) {
    const r = o.firstElementChild;
    pe[o.localName] = (r == null ? void 0 : r.getAttribute("lastClr")) || (r == null ? void 0 : r.getAttribute("val")) || "000000";
  }
  Object.assign(pe, { tx1: pe.dk1, tx2: pe.dk2, bg1: pe.lt1, bg2: pe.lt2 });
}
function Te(e) {
  const t = (e == null ? void 0 : e.getAttribute("val")) ?? "", o = ((e == null ? void 0 : e.localName) === "schemeClr" ? pe[t] : t) || "000000", r = [0, 2, 4].map((l) => parseInt(o.slice(l, l + 2), 16) / 255), a = (l, u) => N(T(e, q.drawing, l), "val", u * 1e5) / 1e5, s = (Math.min(...r) + Math.max(...r)) / 2, n = Math.max(0, Math.min(1, s * a("lumMod", 1) + a("lumOff", 0))), i = Math.min(n, 1 - n) / (Math.min(s, 1 - s) || 1);
  return { color: "#" + r.map((l) => {
    const u = Number.isFinite(l) ? n + i * (l - s) : 0;
    return Math.round(255 * Math.max(0, Math.min(1, u))).toString(16).padStart(2, "0");
  }).join(""), opacity: a("alpha", 1) };
}
function he(e) {
  const t = T(e, q.drawing, "solidFill");
  if (!t) return null;
  const o = Array.from(t.children).find((r) => r.namespaceURI === q.drawing) ?? null;
  return Te(o);
}
function Ne(e, t, o) {
  var i;
  const r = { fill: "none", stroke: "none" };
  if (!e) return r;
  const a = he(e);
  a && (r.fill = a.color, a.opacity < 1 && (r["fill-opacity"] = String(a.opacity)));
  const s = T(e, q.drawing, "gradFill");
  if (s) {
    const d = `ppt-gradient-${o}`, l = T(s, q.drawing, "lin"), u = N(l, "ang") / 6e4 * Math.PI / 180, b = Math.cos(u) * 0.5, y = Math.sin(u) * 0.5, w = G("linearGradient", {
      id: d,
      x1: `${50 - b * 100}%`,
      y1: `${50 - y * 100}%`,
      x2: `${50 + b * 100}%`,
      y2: `${50 + y * 100}%`
    }), m = T(s, q.drawing, "gsLst");
    for (const f of Array.from((m == null ? void 0 : m.children) ?? []).sort((g, M) => N(g, "pos") - N(M, "pos"))) {
      const g = N(f, "pos") / 1e3, M = Array.from(f.children).find((L) => L.namespaceURI === q.drawing) ?? null, $ = Te(M);
      w.append(G("stop", { offset: `${g}%`, "stop-color": $.color, "stop-opacity": $.opacity }));
    }
    t.append(w), r.fill = `url(#${d})`;
  }
  const n = T(e, q.drawing, "ln");
  if (n) {
    const d = T(n, q.drawing, "noFill"), l = U(e.parentElement, q.drawing, "lnRef"), u = he(n) ?? (!d && l && Te(l.firstElementChild));
    if (u) {
      r.stroke = u.color, r["stroke-width"] = String(Z(N(n, "w", 9525))), r["stroke-linecap"] = n.getAttribute("cap") === "rnd" ? "round" : "butt", r["stroke-linejoin"] = "round", u.opacity < 1 && (r["stroke-opacity"] = String(u.opacity));
      const b = (i = T(n, q.drawing, "prstDash")) == null ? void 0 : i.getAttribute("val");
      if (b && b !== "solid") {
        const y = Number(r["stroke-width"]);
        r["stroke-dasharray"] = b === "sysDash" ? `${3 * y} ${y}` : `${4 * y} ${3 * y}`;
      }
    } else d && (r.stroke = "none");
  }
  return r;
}
function nt(e, t, o, r, a) {
  const s = (F, H, j) => {
    const D = a * F, B = t + a * (H - t);
    return [D, B, 2 * (1 - a) * D + a * a * (e - r), B * (1 - a) + a * (H + a * (j - H))];
  }, [n, i, d, l] = s(0.24 * e, 0.16 * o, o / 2), [u, b, y, w] = s(0.31 * e, 1.14 * o, 1.5 * o), m = Math.atan2((o - t) * (1 - a), 0.275 * e * (1 - a) + (e - r - 0.275 * e) * a), f = Math.cos(m), g = Math.sin(m), M = Math.sqrt(a), $ = r * Math.tan(Math.PI / 30), L = (d + y) / 2, C = (l + w) / 2 + $ * a, A = (o + $) * M;
  return `M0 ${t} Q${n} ${i} ${d} ${l} L${L + g * A} ${C - f * A} ${L + f * r * M} ${C + g * r * M} ${L - g * A} ${C + f * A} ${y} ${w} Q${u} ${b} 0 ${t}Z`;
}
function qt(e, t, o) {
  const r = T(T(e, q.presentation, "spPr"), q.drawing, "prstGeom"), a = (r == null ? void 0 : r.getAttribute("prst")) ?? "rect", { width: s, height: n } = t, i = Math.min(s, n), d = (u, b) => {
    var w, m;
    const y = Array.from(((w = T(r, q.drawing, "avLst")) == null ? void 0 : w.children) ?? []).find((f) => f.getAttribute("name") === u);
    return y ? Number((m = y.getAttribute("fmla")) == null ? void 0 : m.split(" ")[1]) / 1e5 : b;
  }, l = (u) => G("path", { d: u, ...o });
  if (a === "line") return G("line", { x1: 0, y1: 0, x2: s, y2: n, ...o });
  if (a === "ellipse") return G("ellipse", { cx: s / 2, cy: n / 2, rx: s / 2, ry: n / 2, ...o });
  if (a === "downArrow") {
    const u = s * (1 - d("adj1", 0.5)) / 2, b = Math.max(0, n - i * d("adj2", 0.5));
    return l(`M${u} 0 H${s - u} V${b} H${s} L${s / 2} ${n} 0 ${b} H${u}Z`);
  }
  if (a === "plus") {
    const u = i * d("adj", 0.25);
    return l(`M${u} 0H${s - u}V${u}H${s}V${n - u}H${s - u}V${n}H${u}V${n - u}H0V${u}H${u}Z`);
  }
  if (a === "swooshArrow") {
    const u = i * d("adj1", 0.25), b = i * d("adj2", 0.25), y = l(nt(s, n, u, b, 1));
    return y.setAttribute("data-swoosh", [s, n, u, b].join(" ")), y;
  }
  if (a === "round2SameRect") {
    const u = i * d("adj1", 0.16667);
    return l(`M0 ${n}V${u}A${u} ${u} 0 0 1 ${u} 0H${s - u}A${u} ${u} 0 0 1 ${s} ${u}V${n}Z`);
  }
  return G("rect", { width: s, height: n, rx: a === "roundRect" ? i * d("adj", 0.16667) : 0, ...o });
}
function Lt(e, t) {
  const o = N(e, "rot") / 6e4, r = (e == null ? void 0 : e.getAttribute("flipH")) === "1" ? -1 : 1, a = (e == null ? void 0 : e.getAttribute("flipV")) === "1" ? -1 : 1, s = t.width / 2, n = t.height / 2;
  return `translate(${t.x} ${t.y}) translate(${s} ${n}) rotate(${o}) scale(${r} ${a}) translate(${-s} ${-n})`;
}
function Ct(e, t) {
  const o = T(e, q.drawing, "chOff"), r = T(e, q.drawing, "chExt"), a = r && Z(N(r, "cx")) ? t.width / Z(N(r, "cx")) : 1, s = r && Z(N(r, "cy")) ? t.height / Z(N(r, "cy")) : 1, n = N(e, "rot") / 6e4, i = (e == null ? void 0 : e.getAttribute("flipH")) === "1" ? -1 : 1, d = (e == null ? void 0 : e.getAttribute("flipV")) === "1" ? -1 : 1, l = t.width / 2, u = t.height / 2;
  return `translate(${t.x} ${t.y}) translate(${l} ${u}) rotate(${n}) scale(${i} ${d}) translate(${-l} ${-u}) scale(${a} ${s}) translate(${-Z(N(o, "x"))} ${-Z(N(o, "y"))})`;
}
function It({ x: e, y: t, width: o, height: r }, a) {
  const s = e + o / 2, n = t + r / 2;
  return ["572", "546", "749", "570", "4", "3"].includes(a) ? "paper" : s < 390 ? "task" : n > 730 ? s < 1464 ? "request" : "agent" : s > 1464 ? "cost" : s < 761 ? n < 395 ? "early-history" : "early-selection" : n < 395 ? "late-history" : "late-selection";
}
function ot(e, t) {
  const o = T(T(e, q.drawing, "effectLst"), q.drawing, "outerShdw");
  if (!o) return "";
  const r = Z(N(o, "blurRad")) / 2, a = Z(N(o, "dist")), s = N(o, "dir"), n = s / 6e4 * Math.PI / 180, i = N(U(o, q.drawing, "alpha"), "val", 4e4) / 1e5, d = "ppt-shadow-" + [r, a, s, i].join("-").replaceAll(".", "_");
  if (!t.querySelector("#" + d)) {
    const l = G("filter", {
      id: d,
      x: "-36%",
      y: "-65%",
      width: "172%",
      height: "230%",
      "color-interpolation-filters": "sRGB"
    });
    l.append(G("feDropShadow", {
      dx: a * Math.cos(n),
      dy: a * Math.sin(n),
      stdDeviation: r,
      "flood-color": "#000",
      "flood-opacity": i
    })), t.append(l);
  }
  return "url(#" + d + ")";
}
const Ot = {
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
function Me(e, t = e.value) {
  return Array.from(t).reduce((o, r) => {
    var a;
    return o + (((a = Ot[r]) == null ? void 0 : a[e.bold ? 1 : 0]) ?? 540);
  }, 0) * e.size / 1e3;
}
function Tt(e, t) {
  const o = [[]];
  let r = 0;
  for (const a of e) {
    const s = Number.isFinite(t) ? a.value.split(new RegExp("(?<=\\s|-)", "u")) : [a.value];
    for (const n of s) {
      r && r + Me(a, n.trimEnd()) > t + 0.4 && n.trim() && (o.push([]), r = 0);
      const i = o.at(-1), d = i.at(-1);
      d && d.bold === a.bold && d.size === a.size && d.color === a.color && d.shadow === a.shadow ? d.value += n : i.push({ ...a, value: n }), r += Me(a, n);
    }
  }
  return o.filter((a) => a.length);
}
const Ht = /* @__PURE__ */ new Set([
  4,
  7,
  229,
  272,
  276,
  87,
  79,
  479,
  // Title and task stages
  94,
  100,
  76,
  104,
  132,
  96,
  64,
  465,
  105,
  75,
  // History and context totals
  21,
  136,
  52,
  121,
  124,
  483,
  309,
  313,
  523,
  474,
  477,
  551,
  // Modality headings
  233,
  237,
  66,
  91,
  556,
  540,
  542,
  // Selection and agent pipeline
  32,
  15,
  28,
  61,
  62,
  453,
  24,
  455,
  456,
  457,
  458,
  466
  // Cost chart labels and values
]);
function Ft(e, t, o, r, a, s) {
  var A, F, H, j;
  const n = T(e, q.presentation, "txBody");
  if (!n || !U(n, q.drawing, "t")) return;
  const i = T(n, q.drawing, "bodyPr"), d = T(n, q.drawing, "lstStyle"), l = T(d, q.drawing, "lvl1pPr") ?? T(d, q.drawing, "defPPr"), u = ((A = U(e, q.drawing, "prstGeom")) == null ? void 0 : A.getAttribute("prst")) === "ellipse", b = G("g", { class: "method-source-text", transform: `scale(${1 / a} ${1 / s})` });
  Ht.has(Number(t.dataset.sourceId)) && b.classList.add("method-display");
  const y = o.width * a, w = o.height * s, m = Z(N(i, "lIns", 91440)), f = Z(N(i, "rIns", 91440)), g = Z(N(i, "tIns", 45720)), M = (i == null ? void 0 : i.getAttribute("wrap")) === "square" ? y - m - f : 1 / 0, $ = t.dataset.sourceId === "534", L = $ || t.dataset.sourceId === "558";
  let C = g;
  for (const D of Array.from(n.children).filter((B) => B.localName === "p")) {
    const B = T(D, q.drawing, "pPr"), R = T(B, q.drawing, "defRPr") ?? T(l, q.drawing, "defRPr"), h = (B == null ? void 0 : B.getAttribute("algn")) ?? (l == null ? void 0 : l.getAttribute("algn")) ?? "l", S = $ ? 1 : N(U(T(B, q.drawing, "lnSpc"), q.drawing, "spcPct"), "val", 1e5) / 1e5, E = [[]];
    for (const c of Array.from(D.children)) {
      if (c.localName === "br") {
        E.push([]);
        continue;
      }
      const p = (F = T(c, q.drawing, "t")) == null ? void 0 : F.textContent;
      if (!p) continue;
      const v = L ? p.replace(/([a-z])-(?=[a-z])/g, "$1") : p, P = T(c, q.drawing, "rPr"), x = {
        value: v,
        size: N(P, "sz", N(R, "sz", 1880)) / 100,
        bold: ((P == null ? void 0 : P.getAttribute("b")) ?? (R == null ? void 0 : R.getAttribute("b"))) === "1",
        color: ((H = he(P)) == null ? void 0 : H.color) ?? ((j = he(R)) == null ? void 0 : j.color) ?? (u ? "#fff" : "#000"),
        shadow: ot(P, r)
      }, I = E.at(-1).at(-1);
      I && I.size === x.size && I.bold === x.bold && I.color === x.color && I.shadow === x.shadow ? I.value += v : E.at(-1).push(x);
    }
    for (const c of E.flatMap((p) => Tt(p, M))) {
      const p = Math.max(...c.map((k) => k.size)), v = p * 1.2 * S, P = c.reduce((k, O) => k + Me(O), 0);
      let x = h === "ctr" ? (y - P) / 2 : h === "r" ? y - f - P : m;
      const I = u ? w / 2 + p * 0.345 : C + p * (0.955 + (S - 1) * 0.72);
      for (const k of c) {
        const O = Me(k);
        if (k.value.trim()) {
          const V = G("text", {
            x,
            y: I,
            "font-size": k.size,
            "font-weight": k.bold ? "bold" : "normal",
            "xml:space": "preserve",
            fill: k.color,
            textLength: O,
            lengthAdjust: "spacingAndGlyphs"
          });
          k.shadow && V.setAttribute("filter", k.shadow), V.textContent = k.value, b.append(V);
        }
        x += O;
      }
      C += v;
    }
  }
  t.append(b);
}
function Bt(e, t, o, r, a) {
  var C, A, F;
  const s = U(t, q.drawing, "blip"), n = (s == null ? void 0 : s.getAttributeNS(q.relationships, "embed")) ?? ((C = t.getElementsByTagNameNS("*", "svgBlip")[0]) == null ? void 0 : C.getAttributeNS(q.relationships, "embed")), i = (A = e.relationships.get(n ?? "")) == null ? void 0 : A.split("/").at(-1);
  if (!i) throw new Error("Missing slide image " + a);
  const d = T(t, q.presentation, "spPr"), l = (F = U(d, q.drawing, "camera")) == null ? void 0 : F.getAttribute("prst"), u = G("g", { class: "method-photo" }), { width: b, height: y } = r;
  if (l === "isometricRightUp") {
    const H = Math.SQRT1_2, j = Math.sqrt(1 / 6), D = Math.sqrt(2 / 3);
    u.dataset.projection = l, u.setAttribute(
      "transform",
      `matrix(${H} ${-j} 0 ${D} ${b * (1 - H) / 2} ${(y * (1 - D) + b * j) / 2})`
    );
  }
  const w = U(t, q.drawing, "srcRect"), m = (H) => N(w, H) / 1e5, f = b / (1 - m("l") - m("r")), g = y / (1 - m("t") - m("b")), M = N(T(s, q.drawing, "alphaModFix"), "amt", 1e5) / 1e5, $ = G("image", {
    href: at + "media/" + i,
    preserveAspectRatio: "none",
    x: -f * m("l"),
    y: -g * m("t"),
    width: f,
    height: g,
    opacity: M
  });
  if (w) {
    const H = G("clipPath", { id: "ppt-crop-" + a });
    H.append(G("rect", { width: b, height: y })), e.defs.append(H), $.setAttribute("clip-path", "url(#ppt-crop-" + a + ")");
  }
  const L = Ne(d, e.defs, a);
  L.fill !== "none" && u.append(G("rect", { width: b, height: y, fill: L.fill })), u.append($), L.stroke !== "none" && u.append(G("rect", { width: b, height: y, ...L, fill: "none", class: "method-photo-edge" })), o.append(u), e.pictures.set(a, { ...r, group: o, projection: u, image: $ });
}
function jt(e, t, o, r, a) {
  const s = T(e, q.presentation, "spPr"), n = Ne(s, t.defs, a), i = U(s, q.drawing, "tailEnd");
  let d = 0;
  if ((i == null ? void 0 : i.getAttribute("type")) === "triangle") {
    d = 3 * Number(n["stroke-width"]);
    const u = G("marker", {
      id: "ppt-tip-" + a,
      markerWidth: 3,
      markerHeight: 3,
      refX: 0,
      refY: 1.5,
      orient: "auto"
    });
    u.append(G("path", { d: "M0 0L3 1.5L0 3Z", fill: n.stroke })), t.defs.append(u), n["marker-end"] = "url(#ppt-tip-" + a + ")";
  }
  const l = 1 - d / Math.max(1, Math.hypot(r.width, r.height));
  o.append(G("line", { x1: 0, y1: 0, x2: r.width * l, y2: r.height * l, ...n }));
}
function Nt(e, t, o, r) {
  var D, B, R, h;
  const a = (D = U(e, q.chart, "chart")) == null ? void 0 : D.getAttributeNS(q.relationships, "id"), s = (B = t.relationships.get(a ?? "")) == null ? void 0 : B.split("/").at(-1), n = t.charts.get(s ?? "");
  if (!n) throw new Error("Missing chart data");
  const i = U(n, q.chart, "ser"), d = Array.from(T(i, q.chart, "val").getElementsByTagNameNS(q.chart, "v"), (S) => Number(S.textContent)), l = Array.from(i.getElementsByTagNameNS(q.chart, "dPt"), (S) => {
    var E;
    return ((E = he(T(S, q.chart, "spPr"))) == null ? void 0 : E.color) ?? "#a9cdeb";
  }), u = Math.max(...d) < 30 ? 5 : 20, b = Math.ceil(Math.max(...d) / u) * u, y = N(U(n, q.chart, "gapWidth"), "val") / 100, w = U(n, q.chart, "manualLayout"), m = (S) => N(T(w, q.chart, S), "val"), f = 33.3, g = r.height * m("y"), M = r.height * m("h"), $ = Math.min(r.width * m("w"), r.width - f - 1.8), L = $ / d.length, C = L / (1 + y), A = U(n, q.chart, "valAx"), F = U(T(A, q.chart, "majorGridlines"), q.drawing, "ln"), H = U(A, q.drawing, "defRPr"), j = N(H, "sz", 1400) / 100;
  for (let S = 0; S <= b; S += u) {
    const E = g + M * (1 - S / b);
    o.append(G("line", {
      x1: f,
      x2: f + $,
      y1: E,
      y2: E,
      stroke: ((R = he(F)) == null ? void 0 : R.color) ?? "#d9d9d9",
      "stroke-width": Z(N(F, "w", 9525))
    }));
    const c = G("text", {
      x: f - 14,
      y: E + j * 0.32,
      "text-anchor": "end",
      fill: ((h = he(H)) == null ? void 0 : h.color) ?? "#595959",
      "font-size": j
    });
    c.textContent = String(S), o.append(c);
  }
  d.forEach((S, E) => {
    const c = M * S / b;
    o.append(G("rect", {
      class: "method-bar",
      "data-value": S,
      fill: l[E],
      x: f + (E + 0.5) * L - C / 2,
      y: g + M - c,
      width: C,
      height: c
    }));
  });
}
function rt(e, t, o, r, a = 1, s = 1) {
  for (const n of Mt(e)) {
    const i = n.localName;
    if (!["sp", "pic", "cxnSp", "grpSp", "graphicFrame"].includes(i)) continue;
    const d = Pt(n), l = d.getAttribute("id"), u = i === "grpSp", b = Et(n, u ? "group" : i === "graphicFrame" ? "frame" : "shape"), y = At(b), w = r ?? It(y, l), m = G("g", {
      "data-source-id": l,
      "data-source-type": i,
      "data-source-name": d.getAttribute("name") || i,
      "data-region": w,
      transform: u ? Ct(b, y) : Lt(b, y)
    }), f = T(n, q.presentation, "spPr"), g = ot(f, o.defs);
    if (g && m.setAttribute("filter", g), u) {
      const M = T(b, q.drawing, "chExt");
      rt(n, m, o, w, a * y.width / Z(N(M, "cx")), s * y.height / Z(N(M, "cy")));
    } else if (i === "pic") Bt(o, n, m, y, l);
    else if (i === "graphicFrame") Nt(n, o, m, y);
    else if (i === "cxnSp") jt(n, o, m, y, l);
    else {
      const M = Ne(f, o.defs, l);
      (M.fill !== "none" || M.stroke !== "none") && m.append(qt(n, y, M)), Ft(n, m, y, o.defs, a, s);
    }
    t.append(m);
  }
}
function Vt(e) {
  const t = /* @__PURE__ */ new Map();
  for (const o of Array.from(e.getElementsByTagNameNS(q.packageRelationships, "Relationship"))) {
    const r = o.getAttribute("Id"), a = o.getAttribute("Target");
    r && a && t.set(r, a);
  }
  return t;
}
function zt(e) {
  const t = new DOMParser().parseFromString(e, "application/xml");
  if (t.getElementsByTagName("parsererror").length) throw new Error("The PowerPoint source XML could not be read.");
  return t;
}
async function Dt(e) {
  const t = await fetch(e);
  if (!t.ok) throw new Error(`Could not load ${e} (${t.status}).`);
  return t.text();
}
async function Gt(e) {
  const [t, o, r, a, s, n] = await Promise.all([
    "slides/slide1.xml",
    "slides/_rels/slide1.xml.rels",
    "presentation.xml",
    "theme/theme1.xml",
    "charts/chart1.xml",
    "charts/chart2.xml"
  ].map((g) => Dt(at + g).then(zt)));
  Rt(a);
  const i = U(r, q.presentation, "sldSz"), d = Z(N(i, "cx")), l = Z(N(i, "cy")), u = {
    relationships: Vt(o),
    pictures: /* @__PURE__ */ new Map(),
    defs: G("defs"),
    charts: /* @__PURE__ */ new Map([["chart1.xml", s], ["chart2.xml", n]])
  }, b = U(t, q.presentation, "spTree");
  if (!b || !d || !l) throw new Error("Invalid PowerPoint slide");
  e.setAttribute("viewBox", `0 0 ${d} ${l}`), e.setAttribute("width", String(d)), e.setAttribute("height", String(l));
  const y = G("g", { class: "method-slide" });
  rt(b, y, u);
  const w = G("clipPath", { id: "method-window" }), m = G("rect", { width: d, height: l });
  w.append(m), u.defs.append(w);
  const f = G("g", { "clip-path": "url(#method-window)" });
  return f.append(y), e.replaceChildren(u.defs, f), { width: d, height: l, layer: y, crop: m, pictures: u.pictures };
}
const ae = 0.55, Q = 8.85, _ = 10.25, oe = 18.55, Re = oe + 1.76, le = 23, Ee = [["Full", 0], ["Early", ae + 0.35], ["Late", _ + 0.35], ["Cost", oe + 0.38]], Wt = `
  <div class="method-figure" id="method-figure">
    <figure class="method-reader" aria-label="SKIM framework">
      <p class="method-loading" role="status">Loading figure…</p>
      <svg class="method-scene" role="img" aria-label="From multimodal history to a compact decision state. Early and late in the task, SKIM selects images, text, actions and memories. A stable prefix, selected history and the current observation go to the agent for its next action. The charts compare input tokens and latency." focusable="false"></svg>
      <svg class="method-focus" aria-hidden="true">
        <defs><clipPath id="sc-window"><rect/></clipPath></defs>
        <use href="#sc-figure" clip-path="url(#sc-window)"/>
      </svg>
      ${et(le, `
        <div class="chapters" role="group" aria-label="Task stage">
          ${Ee.map(([e], t) => `<button type="button" aria-pressed="${t === 0}" disabled>${e}</button>`).join("")}
        </div>`, `
        <div class="figure-stage" role="status" aria-atomic="true"><b>SKIM</b><span> · ${Ee[0][0]}</span></div>`)}
    </figure>
    <dialog class="method-dialog" aria-label="Expanded SKIM figure"></dialog>
  </div>`;
function Kt(e, t, o) {
  const r = e.layer.parentElement;
  r.id = "sc-figure";
  const a = t.querySelector("rect"), s = (c) => Math.min(1, Math.max(0, c)), n = (c, p, v) => {
    const P = s((c - p) / (v - p));
    return P * P * (3 - 2 * P);
  }, i = (c, p, v, P, x) => n(c, p, v) * (1 - n(c, P, x)), d = (c, p, v) => c + (p - c) * v, l = [], u = (c, p, v) => {
    const P = G(p, v);
    return c.append(P), P;
  }, b = u(r, "g", { "aria-hidden": "true", "pointer-events": "none" }), y = u(r, "g", { "aria-hidden": "true", "pointer-events": "none" }), w = (c, p) => {
    const v = s(p).toFixed(3);
    c.getAttribute("opacity") !== v && c.setAttribute("opacity", v);
  }, m = "#117560", f = "#c02943", g = "#226b9d", M = "#983b88", $ = (c) => 0.81 * i(c, ae, ae + 0.38, le - 0.65, le - 0.05), L = (c) => e.layer.querySelector('[data-source-id="' + c + '"]'), C = ([c, p, v, P], x = 0) => ({ x: c - x, y: p - x, width: v + x * 2, height: P + x * 2 });
  function A(c, p) {
    const v = u(b, "rect", { ...C(c), fill: "white" });
    l.push((P) => w(v, $(P) * (1 - p(P))));
  }
  function F(c, p, v = m, P = 3, x = 5, I = 12) {
    const k = u(y, "rect", { ...C(c, P), rx: I, fill: "none", stroke: v, "stroke-width": x });
    l.push((O) => w(k, p(O)));
  }
  function H(c, p, v, P) {
    const x = u(y, "g", { fill: P }), I = u(x, "path", { d: c, fill: "none", stroke: P, "stroke-width": 5.5, "stroke-linecap": "round", pathLength: 1, "stroke-dasharray": "1 1" }), k = u(x, "circle", { r: 8.5, stroke: "white", "stroke-width": 2.5 }), O = I.getTotalLength();
    l.push((V) => {
      const W = i(V, p - 0.04, p + 0.1, v, v + 0.32);
      if (w(x, o.matches ? 0 : W), !W || o.matches) return;
      const Y = n(V, p, v);
      I.setAttribute("stroke-dashoffset", String(1 - Y));
      const K = I.getPointAtLength(O * Y);
      k.setAttribute("cx", String(K.x)), k.setAttribute("cy", String(K.y));
    });
  }
  function j(c, p, v, P) {
    const x = e.pictures.get(String(c)), I = e.pictures.get(String(p)), k = u(y, "g", {}), O = x.projection.cloneNode(!0);
    O.querySelector("image").setAttribute("opacity", String(1));
    const V = O.querySelector(".method-photo-edge") || u(O, "rect", { fill: "none", width: x.width, height: x.height });
    V.setAttribute("stroke", m), V.setAttribute("stroke-width", String(4)), k.append(O), l.push((W) => {
      w(I.group, 1 - 0.92 * i(W, ae, ae + 0.4, P - 0.24, P));
      const Y = i(W, v - 0.22, v + 0.04, P - 0.1, P + 0.08);
      if (w(k, o.matches ? 0 : Y), !Y || o.matches) return;
      const K = n(W, v, P), z = d(x.width, I.width, K), X = d(x.height, I.height, K), te = 1 - 0.36 * Math.sin(Math.PI * K), ee = d(x.x, I.x, K) + z * (1 - te) / 2, ue = d(x.y, I.y, K) + X * (1 - te) / 2;
      k.setAttribute("transform", "translate(" + ee + " " + ue + ") scale(" + z * te / x.width + " " + X * te / x.height + ")");
    });
  }
  function D({ from: c, to: p, at: v, dest: P }, x) {
    const [I, k, O, V] = v, [W, Y, K, z] = P, X = c.map(L), te = p.map(L), ee = u(y, "g", {}), ue = u(ee, "rect", { rx: 5, fill: "#e2f6eb", stroke: m, "stroke-width": 3 }), we = u(ee, "g", {});
    X.forEach((re) => we.append(re.cloneNode(!0)));
    const fe = we.getBBox(), be = Math.min(1, (O - 9) / fe.width, (V - 5) / fe.height), ht = (O - fe.width * be) / 2 - fe.x * be, mt = (V - fe.height * be) / 2 - fe.y * be;
    we.setAttribute("transform", "translate(" + ht + " " + mt + ") scale(" + be + ")");
    const ne = x + 0.95;
    l.push((re) => {
      const ze = i(re, x - 0.42, x - 0.17, ne + 0.07, ne + 0.39), ft = n(re, ne - 0.2, ne + 0.03), gt = i(re, x - 0.42, x - 0.17, x + 0.2, x + 0.53);
      if (X.forEach((Pe) => w(Pe, 1 - gt)), te.forEach((Pe) => w(Pe, 1 - i(re, ae, ae + 0.38, ne - 0.2, ne + 0.03))), w(ee, ze), !ze) return;
      const $e = o.matches ? +(re > ne - 0.16) : n(re, x, ne), Ae = 1 - 0.19 * Math.sin($e * Math.PI), De = o.matches ? $e : n(re, ne - 0.31, ne), Ge = d(O, K, De), We = d(V, z, De), bt = d(I + O / 2, W + K / 2, $e), yt = d(k + V / 2, Y + z / 2, $e);
      ee.setAttribute("transform", "translate(" + (bt - Ae * Ge / 2) + " " + (yt - Ae * We / 2) + ") scale(" + Ae + ")"), ue.setAttribute("width", String(Ge)), ue.setAttribute("height", String(We)), ue.setAttribute("fill-opacity", String(1 - 0.9 * ft)), w(we, 1 - n(re, ne - 0.32, ne - 0.1));
    });
  }
  const B = [
    {
      start: ae,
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
      start: _,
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
  ], R = (c) => (p) => Math.max(c(p - ae), c(p - _)), h = (c, p) => i(c, p, p + 0.36, 8.08, 8.48);
  A([85, 90, 291, 43], (c) => 1 - n(c, oe - 0.3, oe + 0.2)), A([747, 94, 27, 44], (c) => i(c, Q, Q + 0.35, _, _ + 0.35)), A([747, 138, 26, 584], (c) => 0.12), A([88, 336, 286, 51], (c) => i(c, Q - 0.15, Q + 0.16, Q + 0.56, Q + 0.95)), A([88, 387, 286, 203], (c) => i(c, Q + 0.05, Q + 0.47, _ - 0.1, _ + 0.28)), F([91, 391, 279, 195], (c) => i(c, Q + 0.05, Q + 0.47, _ - 0.1, _ + 0.28)), A([88, 590, 286, 51], (c) => i(c, Q + 0.61, Q + 0.98, _, _ + 0.32)), H("M230 340 V382", Q - 0.13, Q + 0.39, f), H("M230 595 V637", Q + 0.87, _ + 0.11, f);
  for (const { start: c, taskY: p, x: v, w: P, center: x, images: I, records: k, skipped: O, route: V } of B) {
    const W = (z) => (X) => z(X - c), Y = W((z) => h(z, 0));
    A([88, p - 4, 286, 203], Y), F([91, p, 279, 195], Y), A([v - 1, 91, P + 1, 45], Y), A([v - 1, 136, P + 1, 259], W((z) => h(z, 0) * (1 - 0.7 * n(z, 2.2, 3.72)))), F([v, 100, P, 294], W((z) => i(z, 0, 0.36, 1.34, 1.94))), A([v - 1, 395, P + 1, 60], W((z) => i(z, 1, 1.35, 3.46, 4.1))), F([x - 97, 408, 194, 34], W((z) => i(z, 1.1, 1.43, 2.98, 3.54)), f, 2, 4, 10), A([v - 1, 455, P + 1, 269], W((z) => h(z, 1.99) * (1 - 0.36 * n(z, 5.32, 6.16)))), F([v, 457, P, 264], W((z) => i(z, 3.19, 3.57, 4.19, 4.68))), I.forEach(([z, X], te) => {
      const ee = c + 1.68 + te * 0.185;
      j(z, X, ee, ee + 1.05);
    });
    const K = O.map(L);
    l.push((z) => {
      const X = 1 - 0.84 * i(z - c, 1.24, 1.69, 3.27, 3.9);
      K.forEach((te) => w(te, X));
    }), k.forEach((z) => D(z, c + z.delay)), H(V, c + 4.08, c + 4.95, g), H("M1466 765 H1535", c + 5.92, c + 6.42, M), H("M1626 786 V805", c + 6.6, c + 7.06, M);
  }
  A([390, 724, 1075, 34], R((c) => h(c, 4.03))), A([390, 758, 326, 95], R((c) => h(c, 3.78))), A([716, 758, 49, 95], R((c) => h(c, 4.28))), A([765, 758, 308, 95], R((c) => h(c, 4.57))), A([1073, 758, 50, 95], R((c) => h(c, 4.99))), A([1123, 758, 342, 95], R((c) => h(c, 5.17)));
  for (const [c, p, v] of [[400, 305, 3.78], [774, 289, 4.57], [1134, 317, 5.17]])
    F([c, 764, p, 62], R((P) => i(P, v, v + 0.31, v + 0.64, v + 1)), g, 2, 5, 10);
  F([391, 742, 1071, 107], R((c) => i(c, 5.56, 5.91, 6.22, 6.62)), g, 1, 4), A([1465, 736, 70, 57], R((c) => h(c, 5.84))), A([1535, 736, 189, 52], R((c) => h(c, 6.15))), A([1535, 788, 189, 15], R((c) => h(c, 6.53))), A([1535, 803, 189, 55], R((c) => h(c, 6.85))), F([1538, 744, 175, 41], R((c) => i(c, 6.12, 6.44, 6.72, 7)), M), F([1538, 806, 174, 40], R((c) => i(c, 6.86, 7.17, 8.08, 8.42)), m), A([1476, 90, 303, 81], (c) => n(c, oe, oe + 0.34)), A([1476, 443, 303, 9], (c) => n(c, oe, oe + 0.34));
  for (const [c, p, v, P] of [[175, oe, 63, 453], [456, Re, 459, 466]]) {
    A([1476, c - 4, 303, 272], (K) => n(K, p, p + 0.42)), F([1484, c, 283, 262], (K) => i(K, p, p + 0.41, p + 1.53, p + 1.9), m, 3, 4);
    const x = L(v).querySelector("[data-swoosh]"), I = L(P), [k, O, V, W] = x.getAttribute("data-swoosh").split(" ").map(Number);
    let Y = 1;
    l.push((K) => {
      const z = 1 - n(K, ae, ae + 0.38), X = K < p ? 1 : n(K, p + 0.3, p + 1.23), te = Math.max(z, n(K, p + 0.32, p + 0.52));
      w(x, te), w(I, Math.max(z, n(K, p + 1.23, p + 1.43)));
      const ee = o.matches ? 1 : X;
      Y !== ee && (x.setAttribute("d", nt(k, O, V, W, ee)), Y = ee);
    });
  }
  function S(c) {
    if (c < ae) return ["SKIM", Ee[0][0], 0];
    if (c >= oe) return ["Task cost", c < Re ? "Input Tokens" : "Wall-Clock Latency", 3];
    if (c >= Q && c < _) return ["Mid", "Task progress", -1];
    const p = c >= _, v = c - (p ? _ : ae), P = v < 1.1 ? "Full History" : v < 3.22 ? "SKIM Select" : v < 3.78 ? "SKIM Context" : v < 4.57 ? "Stable Prefix" : v < 5.17 ? "Selected History" : v < 6.12 ? "Current Observation" : v < 6.86 ? "Agent" : "Next Action";
    return [p ? "Late" : "Early", P, p ? 2 : 1];
  }
  function E(c, p) {
    if (!p) return;
    let v;
    if (c >= oe) v = [1473, c < Re ? 162 : 444, 308, 286];
    else if (c >= Q && c < _) v = [75, 378, 312, 223];
    else {
      const { x, w: I, start: k } = B[c >= _ ? 1 : 0], O = c - k;
      if (O < 3.86) {
        const V = o.matches ? +(O >= 2.5) : n(O, 1.55, 3.25);
        v = [x - 10, 90 + V * 324, I + 20, 322];
      } else O < 6.09 ? v = [379 + 378 * (o.matches ? +(O >= 5.16) : n(O, 4.15, 5.69)), 717, 712, 142] : v = [1464, 729, 266, 134];
    }
    const P = v.join(" ");
    if (t.getAttribute("viewBox") !== P) {
      t.setAttribute("viewBox", P);
      for (const [x, I] of Object.entries(C(v))) a.setAttribute(x, String(I));
    }
  }
  return {
    magnify: E,
    draw(c, p) {
      return l.forEach((v) => v(c)), E(c, p), S(c);
    }
  };
}
function Zt(e) {
  const t = e.querySelector("#method-figure"), o = t.querySelector("figure"), r = o.querySelector(".method-scene"), a = o.querySelector(".method-loading"), s = matchMedia("(prefers-reduced-motion: reduce)");
  Gt(r).then((n) => {
    const i = Kt(n, o.querySelector(".method-focus"), s), { play: d, seek: l, toolbar: u, showPosition: b, showPlayback: y } = tt(t), w = o.querySelectorAll(".chapters button"), m = e.querySelectorAll("[data-figure-selection]"), f = o.querySelector(".figure-stage b"), g = o.querySelector(".figure-stage span");
    let M = 0, $ = 0, L = 0, C = le;
    const A = 0.6, F = 0.1, H = 0.99;
    let j = 0, D = !1, B = !1, R = o.clientWidth <= 710, h = !0, S = 0;
    function E() {
      const [x, I, k] = i.draw(M, R);
      b(M), f.textContent !== x && (f.textContent = x), g.textContent !== " · " + I && (g.textContent = " · " + I), S !== k && (w.forEach((O, V) => O.setAttribute("aria-pressed", String(V === k))), m.forEach((O) => O.toggleAttribute("data-active", O.dataset.figureSelection === x)), S = k);
    }
    function c(x) {
      !B || !o.isConnected || ($ && (M = Math.min(C, M + (x - $) / 1e3)), $ = x, E(), M >= C ? (C = le, h = !1, p(!1)) : L = requestAnimationFrame(c));
    }
    function p(x) {
      cancelAnimationFrame(L), $ = 0, B = x, y(x, M >= le), x && !document.hidden && (L = requestAnimationFrame(c));
    }
    function v(x, I, k = le) {
      C = k, h = I, M = x, E(), p(I);
    }
    function P() {
      const I = (B ? j >= F : j >= A && D) && !document.hidden && !s.matches && e.dataset.motion !== "paused";
      p(h && I);
    }
    if (d.addEventListener("click", () => v(M >= le ? 0 : M, !B, C)), w.forEach((x, I) => x.addEventListener("click", () => v(Ee[I][1], B && I !== 0))), m.forEach((x) => {
      const I = x.dataset.figureSelection === "Early" ? ae : _;
      x.disabled = !1, x.addEventListener("click", () => {
        v(I + 1, !0, I + 3.7), o.scrollIntoView({ block: "nearest" });
      });
    }), l.addEventListener("input", () => v(l.valueAsNumber, !1)), new ResizeObserver(([x]) => {
      R = x.contentRect.width <= 710, i.magnify(M, R);
    }).observe(o), "IntersectionObserver" in window) {
      const x = new IntersectionObserver((I) => {
        for (const k of I)
          k.target === u ? D = k.intersectionRatio >= H : j = k.intersectionRatio;
        P();
      }, { threshold: [0, F, A, H], rootMargin: "-70px 0px 0px" });
      x.observe(o), x.observe(u);
    }
    document.addEventListener("visibilitychange", P), new MutationObserver(P).observe(e, { attributes: !0, attributeFilter: ["data-motion"] }), a.hidden = !0, E();
  }).catch((n) => {
    a.textContent = "The figure could not load. Reload the page to try again.", console.error(n);
  });
}
const ve = (e) => {
  const t = Math.floor(e * 10 + 1e-3);
  return `${Math.floor(t / 600)}:${(t % 600 / 10).toFixed(1).padStart(4, "0")}`;
}, me = matchMedia("(prefers-reduced-motion: reduce)");
function Ut(e, t, o, r) {
  if (typeof IntersectionObserver > "u") return;
  let a = !1, s = !1;
  const n = new IntersectionObserver((d) => {
    a = d.some((l) => l.isIntersecting && l.intersectionRatio >= 0.35), i();
  }, { threshold: 0.35, rootMargin: "-70px 0px 0px" });
  function i() {
    s || !a || document.hidden || e.closest("[hidden]") || o.disabled || o.getAttribute("aria-pressed") === "true" || t.some((d) => d.readyState < 1 || d.error) || me.matches || (s = !0, n.disconnect(), r());
  }
  t.forEach((d) => {
    d.addEventListener("loadedmetadata", i), d.addEventListener("play", () => {
      s = !0, n.disconnect();
    }, { once: !0 });
  }), document.addEventListener("visibilitychange", i), me.addEventListener("change", i), n.observe(t[0]);
}
const Yt = `
  <div class="replay-video-retry" data-video-retry hidden>
    <p class="replay-note" role="status">A recording could not load.</p>
    <button class="button" type="button">Reload video</button>
  </div>`;
function _t(e, t, o) {
  const r = e.querySelector("[data-video-retry]");
  function a() {
    r.hidden = !t.some((s) => s.error);
  }
  t.forEach((s) => {
    s.addEventListener("error", () => {
      o(), a();
    }), s.addEventListener("loadedmetadata", a);
  }), r.querySelector("button").addEventListener("click", () => {
    o();
    const s = String(Date.now());
    for (const n of t.filter((i) => i.error)) {
      const i = new URL(n.src);
      i.searchParams.set("reload", s), n.preload = "metadata", n.src = i.href;
    }
    a();
  }), a();
}
const ge = 25;
function Qt(e, t, o) {
  const r = e.querySelector(".experiment-media"), a = [...r.querySelectorAll("video")], s = e.querySelector(".replay-play"), n = e.querySelector(".replay-scrub input"), i = e.querySelector(".replay-scrub output"), d = e.querySelector("[data-playback-error]"), l = a.map((h) => h.parentElement.querySelector(".clip-end")), u = a.map((h) => h.parentElement.querySelector(".recording-speed"));
  let b = a.map(() => 0), y = 1, w = 0, m = !1, f = !1, g = !0, M = !1, $ = 0;
  function L(h) {
    return b[h] > 0 && a[h].currentTime >= b[h] - 1e-3;
  }
  function C() {
    const h = b[w], S = Math.min(h, a[w].currentTime), E = b.map((p) => Math.min(p, S));
    n.value = String(S / y), i.value = `${ve(S / y)} / ${ve(ge)}`, n.setAttribute("aria-valuetext", i.value);
    const c = L(w);
    s.setAttribute("aria-pressed", String(m)), s.setAttribute("aria-label", m ? "暂停" : c ? "重新播放" : "播放"), l.forEach((p, v) => {
      p.hidden = !L(v), u[v].hidden = !p.hidden;
    }), t(E);
  }
  function A(h = !1) {
    g = h, $++, m = f = !1, a.forEach((S) => S.pause()), C();
  }
  function F(h) {
    a.forEach((S, E) => {
      S.currentTime = Math.min(h, b[E]);
    }), C();
  }
  async function H() {
    if (s.disabled || m || e.hidden) return;
    g = !0, L(w) && F(0), d.hidden = !0;
    const h = ++$;
    m = !0, C();
    try {
      await Promise.all(a.map((S, E) => L(E) ? void 0 : S.play()));
    } catch {
      if ($ !== h) return;
      A(), d.textContent = "Playback could not start. Try playing again.", d.hidden = !1;
    }
  }
  function j(h) {
    s.disabled = n.disabled = !h;
  }
  function D() {
    if (!a.some((h) => h.readyState < 1 || h.error)) {
      if (b = a.map((h) => h.duration), o.some((h, S) => Math.abs(h - b[S]) >= 0.05)) {
        d.textContent = "The recording lengths do not match the timing data.", d.hidden = !1;
        return;
      }
      w = b.indexOf(Math.max(...b)), y = b[w] / ge, a.forEach((h) => {
        h.defaultPlaybackRate = h.playbackRate = y;
      }), n.max = String(ge), j(!0), C(), R();
    }
  }
  a.forEach((h, S) => {
    h.addEventListener("loadedmetadata", D), h.addEventListener("timeupdate", () => {
      !m || S !== w || h.seeking || (a.forEach((E, c) => {
        if (S === c || E.seeking) return;
        const p = Math.min(b[c], h.currentTime);
        p >= b[c] && !E.paused && E.pause(), (Math.abs(E.currentTime - p) > 0.1 * y || p === b[c] && !L(c)) && (E.currentTime = p);
      }), C());
    }), h.addEventListener("ended", () => {
      S === w && h.ended && m ? A() : C();
    });
  });
  function B() {
    const h = r.getBoundingClientRect();
    (h.top < 70 || h.bottom > innerHeight) && r.scrollIntoView({ block: "start", behavior: "instant" }), H();
  }
  s.addEventListener("click", () => m ? A() : B()), n.addEventListener("input", () => {
    const h = n.valueAsNumber;
    m && (A(), f = !0), g = !1, F(h * y);
  }), n.addEventListener("change", () => {
    f && !L(w) && H(), f = !1;
  }), _t(e, a, () => {
    A(), j(!1), d.hidden = !0;
  });
  function R() {
    M && !document.hidden && g && !me.matches && H();
  }
  return typeof IntersectionObserver < "u" && new IntersectionObserver(() => {
    const S = r.getBoundingClientRect(), E = Math.min(innerHeight, S.bottom) - Math.max(70, S.top);
    M = S.height > 0 && E >= 0.35 * S.height, E < 0.1 * S.height && m ? A(!0) : R();
  }, { threshold: [0, 0.1, 0.35], rootMargin: "-70px 0px 0px" }).observe(r), document.addEventListener("visibilitychange", () => {
    document.hidden && m ? A(!0) : R();
  }), me.addEventListener("change", () => {
    m && me.matches ? A(!0) : R();
  }), j(!1), D(), () => {
    (m || f) && A(!0);
  };
}
const qe = {
  input: "Input tokens",
  cached: "Cached tokens",
  latency: "Request Latency"
}, He = [
  { name: "Full History", color: "var(--full)" },
  { name: "SKIM-Zero", color: "var(--skim)" }
], Xt = { time: 0, requests: 0, input: 0, cached: 0, latency: 0 };
function Fe(e, t) {
  return `${t < e ? "−" : t > e ? "+" : ""}${(Math.abs(t - e) / e * 100).toFixed(1)}%`;
}
function st(e, t, o, r) {
  return `Final ${Fe(e, t)} Time ${Fe(o, r)}`;
}
function Ke(e, t = !1) {
  const o = t ? Math.floor(e * 10 + 1e-3) / 10 : Math.floor(e);
  return `${Math.floor(o / 60)}:${(o % 60).toFixed(t ? 1 : 0).padStart(t ? 4 : 2, "0")}`;
}
function Jt(e, t) {
  for (let o = e.length - 1; o >= 0; o--)
    if (e[o].time <= t + 1e-3) return e[o];
  return Xt;
}
const ea = new Intl.NumberFormat("en", { notation: "compact", maximumFractionDigits: 1 }), ta = new Intl.NumberFormat("en", { notation: "compact", maximumFractionDigits: 2 });
function aa(e) {
  const t = e.slice(1).map((a, s) => (a.y - e[s].y) / (a.x - e[s].x)), o = e.map((a, s) => {
    const n = t[s - 1], i = t[s];
    return s ? s === t.length ? n : n * i > 0 ? 2 * n * i / (n + i) : 0 : i;
  });
  let r = `M${e[0].x} ${e[0].y}`;
  for (let a = 1; a < e.length; a++) {
    const s = e[a - 1], n = e[a], i = (n.x - s.x) / 3;
    r += `C${s.x + i} ${s.y + i * o[a - 1]} ${n.x - i} ${n.y - i * o[a]} ${n.x} ${n.y}`;
  }
  return r;
}
function na(e, t, o, r = "real") {
  const a = r === "simulation", s = Math.max(...t.map((g) => g.cuts.length)), n = t.map(({ cuts: g, points: M }) => g.map(($) => Jt(M, $))), [i, d] = t.map((g) => g.cuts.at(-1)), l = e.closest(".experiment-panel").id;
  e.innerHTML = `
    <div class="robot-plot-head">
      ${a ? `
        <div role="group" aria-label="Chart metric">
          ${Object.entries(qe).map(([g, M]) => `<button type="button" data-log-metric="${g}" aria-pressed="${g === "input"}">${M}</button>`).join("")}
        </div>` : `<strong>${qe.input}</strong>`}
      <span data-difference hidden></span>
    </div>
    <svg role="img"></svg>
    <div class="robot-axis">Task progress · ${o === "Steps" ? "steps completed" : "objects handled"}</div>`;
  const u = e.querySelector("svg"), b = e.querySelector("[data-difference]"), y = [...e.querySelectorAll("button")];
  let w = "input", m = [0, 0];
  function f() {
    const g = u.clientWidth;
    if (!g) return;
    const M = g < 455, $ = M ? 37 : 46, L = g - 12, C = u.clientHeight - 25, A = n.map((k) => [0, ...k.map((O) => O[w])]), F = Math.max(...A.map((k) => k.at(-1))), H = a ? w === "latency" ? 10 : 1e4 : w === "latency" ? 60 : 1e5, j = Math.max(1, Math.ceil(F / (3 * H))) * 3 * H, D = (k) => $ + k / s * (L - $), B = (k) => C - k / j * (C - 25), R = (k) => w !== "latency" ? (a && k < 1e6 ? ea : ta).format(k) : !a && k >= 60 ? `${+(k / 60).toFixed(1)}m` : `${+k.toFixed(1)}s`, h = (k, O, V, W = "middle") => `<text x="${k}" y="${O}" text-anchor="${W}">${V}</text>`;
    let S = "";
    for (let k = 0; k <= 3; k++) {
      const O = k * j / 3;
      S += `<path d="M${$} ${B(O)}H${L}" stroke="var(--line)" opacity="${k ? 0.55 : 1}"/>`, S += h($ - 6, B(O) + 4, R(O), "end");
    }
    const E = M && s > (a ? 9 : 6) ? s === 12 ? 2 : 3 : 1;
    for (let k = 0; k <= s; k++)
      k !== s && k % E || (S += h(D(k), C + 18, String(k)));
    const c = Math.min(...m), [p, v] = A.map((k) => k[c]);
    b.hidden = p === 0 || !a && c < s, b.textContent = b.hidden ? "" : a ? `${Fe(p, v)} at step ${c}` : st(p, v, i, d), !a && p > 0 && (S += `<path d="M${D(c)} ${B(p)}V${B(v)}" stroke="var(--muted)" stroke-dasharray="3 3"/>`);
    const P = A.map((k, O) => {
      const { color: V } = t[O], W = m[O], Y = k.slice(0, W + 1).map((ee, ue) => ({ x: D(ue), y: B(ee) })), K = aa(Y), z = `${l}-wash-${O}`;
      S += `<defs><linearGradient id="${z}" x2="0" y2="1"><stop stop-color="${V}" stop-opacity=".1"/><stop offset="1" stop-color="${V}" stop-opacity="0"/></linearGradient></defs>
        <path d="${K}V${C}H${$}Z" fill="url(#${z})"/>
        <path d="${K}" stroke="${V}" stroke-width="2.6" fill="none" stroke-linecap="round"/>`, c && c < W && (S += `<circle cx="${D(c)}" cy="${B(k[c])}" r="3" fill="var(--tile)" stroke="${V}" stroke-width="2"/>`);
      const X = M ? 120 : 144, te = Y[W].x > L - X;
      return { ...Y[W], text: `${He[O].name}  ${R(k[W])}`, color: V, labelWidth: X, alignRight: te };
    }), x = P.map((k, O) => {
      const V = B(A[1 - O][c]);
      if (k.x > P[1 - O].x || k.y <= V) return k.y - 11;
      if (a && k.alignRight) {
        const W = Math.max(0, Math.floor((k.x - k.labelWidth - $) * s / (L - $)));
        return Math.min(C - 5, B(A[O][W]) + 18);
      }
      return k.alignRight && k.y + 20 < C ? Math.min(k.y + (M ? 36 : 27), C - 4) : k.y + 20 < C ? k.y + 17 : V - 11;
    }), I = P[1].y >= P[0].y ? 1 : 0;
    Math.abs(P[0].x - P[1].x) < 160 && Math.abs(x[0] - x[1]) < 17 && (x[1 - I] = Math.max(12, x[I] - 17), x[I] = Math.max(x[I], x[1 - I] + 17)), P.forEach((k, O) => {
      const { alignRight: V } = k;
      S += `<circle cx="${k.x}" cy="${k.y}" r="4.5" fill="${k.color}" stroke="var(--tile)" stroke-width="1.5"/>
        <g fill="${k.color}" font-weight="650">${h(k.x + (V ? -5 : 5), x[O], k.text, V ? "end" : "start")}</g>`;
    }), u.innerHTML = S, u.setAttribute("aria-label", `${qe[w]} · ${P.map((k) => k.text).join(", ")}`);
  }
  return y.forEach((g) => g.addEventListener("click", () => {
    w = g.dataset.logMetric, y.forEach((M) => M.setAttribute("aria-pressed", String(M === g))), f();
  })), new ResizeObserver(f).observe(u), (g) => {
    g.every((M, $) => M === m[$]) || (m = g, f());
  };
}
const oa = "Clear Workspace", ra = [993.3, 2986.9], sa = 50, Le = {
  title: oa,
  seconds: ra,
  rate: sa
}, ia = "Arrange Objects", ca = [1296.066667, 4908.745], la = 82, Ce = {
  title: ia,
  seconds: ca,
  rate: la
}, da = "Organize Tabletop", ua = [1292.1, 3009.966], pa = 51, Ie = {
  title: da,
  seconds: ua,
  rate: pa
}, ha = "Sort Bottles", ma = [593.533333, 800.2], fa = 14, Ze = {
  title: ha,
  seconds: ma,
  rate: fa
}, ga = [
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
], ke = {
  "robot-yam-double-bottle": {
    ...Ze,
    folder: "bottles",
    robot: "YAM",
    short: "Bottles",
    unit: "Bottles",
    // Charge the return home to the second bottle so the last point covers the whole trial.
    cuts: ga.map((e, t) => [e.cuts[1], Ze.seconds[t]])
  },
  "robot-desk": {
    ...Ie,
    folder: "desktop",
    robot: "AGIBOT G2",
    short: "Tabletop",
    unit: "Items",
    // Cumulative durations of the original robot-desk chapters: marker, tissue, laptop, pen case.
    cuts: [
      [358.333333, 583.333333, 900, Ie.seconds[0]],
      [500, 1016.666667, 1650, Ie.seconds[1]]
    ]
  },
  // Franka camera-time boundaries from assets/real-world/sections/分段对照表.csv.
  "real-robot": {
    ...Le,
    folder: "handoff",
    robot: "Dual-Franka",
    short: "Clear",
    unit: "Objects",
    cuts: [
      [223.3, 436.933333, 785.9, 870, 906.733333, 930.9, 954.1, 965.7, Le.seconds[0]],
      [205, 486, 2009, 2099, 2139, 2189, 2248, 2887, Le.seconds[1]]
    ]
  },
  "robot-packing": {
    ...Ce,
    folder: "packing",
    robot: "Dual-Franka",
    short: "Arrange",
    unit: "Placed",
    cuts: [
      [121.8, 197.2, 282.266667, 376.033334, 463.033334, 551.966667, 648.633334, 773.333334, 899, 1018.866667, 1133.900001, Ce.seconds[0]],
      [170.871667, 463.126667, 866.495, 1620.008333, 1962.685, 2265.21, 2740.475, 3482.785, 3877.75, 4308.195, 4564.035, Ce.seconds[1]]
    ]
  }
}, ba = [
  { ...He[0], file: "full", index: 1 },
  { ...He[1], file: "skim", index: 0 }
];
function ya(e, t) {
  const { folder: o, title: r, robot: a, seconds: s, rate: n, cuts: i, unit: d } = ke[t], l = `./assets/replays/complete/${o}/`, u = ba.map(($) => ({ ...$, duration: s[$.index], cuts: i[$.index] })), b = Math.round(Math.max(...s) / ge), y = i[0].length;
  e.innerHTML = `
    <h3 class="robot-title" id="${t}-title"><span>${a}</span> ${r}${o === "handoff" || o === "packing" ? " (Hard)" : ""}</h3>
    <div class="real-replay-videos experiment-media" data-robot="${a}">
      ${u.map(({ name: $, file: L, color: C, duration: A }) => `
        <figure class="replay-frame" style="--run-color:${C}" ${L === "full" ? `id="${t}-full"` : ""}>
          <div class="robot-flags">
            <strong>${$}</strong>
            <span class="recording-speed">${b}×</span>
            <span class="clip-end" hidden>✓ Done</span>
          </div>
          <video muted playsinline preload="metadata" poster="${l}${L === "full" ? "full-" : ""}cover.webp"
            aria-label="${$} · ${r} · ${b}×" src="${l}${L}.mp4?v=${n}x"></video>
          <figcaption>
            <small>${d}</small><b data-progress>0 / ${y}</b>
            <span class="robot-progress" aria-hidden="true">${"<i></i>".repeat(y)}</span>
            <small>Time</small><output aria-live="off" data-original-time aria-label="Camera time of ${Ke(A)}">0:00</output>
          </figcaption>
        </figure>`).join("")}
    </div>
    <div class="replay-scrub">
      <button class="button replay-play" id="${t}-stats-play" type="button" aria-label="播放" aria-pressed="false" disabled></button>
      <input id="${t}-time" type="range" min="0" max="${ge}" step="any" value="0" aria-label="播放进度" disabled>
      <label for="${t}-time"><output id="${t}-clock">0:00.0 / ${ve(ge)}</output></label>
    </div>
    <p class="replay-note" data-playback-error role="status" hidden></p>
    ${Yt}
    <div class="robot-log"><p role="status">Loading request log…</p></div>`;
  const w = [...e.querySelectorAll("figure")].map(($) => ({
    video: $.querySelector("video"),
    time: $.querySelector("[data-original-time]"),
    progress: $.querySelector("[data-progress]"),
    bars: [...$.querySelectorAll(".robot-progress i")]
  }));
  let m, f = [0, 0];
  const g = Qt(e, ($) => {
    f = u.map(({ duration: L, cuts: C }, A) => {
      const F = w[A], H = $[A] >= F.video.duration - 1e-3 ? L : Math.min(L, $[A] * n);
      F.time.value = Ke(H);
      const j = C.filter((D) => D <= H).length;
      return F.progress.textContent = `${j} / ${y}`, F.bars.forEach((D, B) => D.classList.toggle("filled", B < j)), j;
    }), m == null || m(f);
  }, u.map(($) => $.duration / n)), M = e.querySelector(".robot-log");
  return fetch(l + "request-log.json").then(async ($) => {
    if (!$.ok) throw new Error("Request log unavailable");
    const L = await $.json();
    m = na(M, u.map((C) => ({ ...C, points: L[C.index].points })), d), m(f);
  }).catch(() => {
    M.innerHTML = '<p role="status">The request log could not load. Refresh the page to retry.</p>';
  }), g;
}
const va = [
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
], ie = 10, ka = va, ye = [{ key: "full", name: "Full History", color: "var(--full)" }, { key: "nc", name: "SKIM-Zero", color: "var(--skim)" }], Ue = new URL(import.meta.url).searchParams.get("v"), Oe = (e, t) => `./assets/realtime/${e}/${t}${Ue ? "?v=" + encodeURIComponent(Ue) : ""}`, wa = (e) => e === 0 ? "0" : e >= 1e6 ? `${(e / 1e6).toFixed(2)}M` : `${Math.round(e / 1e3)}k`, $a = (e) => `${Math.floor(e / 60)}:${String(Math.floor(e % 60)).padStart(2, "0")}`, xa = `
    <div class="realtime-stage">
      <div class="real-replay-videos experiment-media realtime-pair">
        ${ye.map((e) => `
          <figure class="replay-frame" style="--run-color:${e.color}">
            <div class="robot-flags">
              <strong>${e.name}</strong>
              <span class="realtime-state" data-state></span>
              <span class="recording-speed" data-speed></span>
              <span class="clip-end" hidden>✓ Done</span>
            </div>
            <div class="realtime-screen">
              <canvas width="32" height="18" aria-hidden="true"></canvas>
              <video muted playsinline preload="metadata" aria-label="${e.name} simulation recording"></video>
            </div>
            <figcaption>
              <small>Requests</small><b data-request-now>0</b>
              <span class="robot-progress" aria-hidden="true" data-progress-bar></span>
              <small>Time</small><output data-clock>0:00</output>
            </figcaption>
          </figure>`).join("")}
      </div>
      <div class="replay-scrub">
        <button class="button replay-play" type="button" aria-label="Play" aria-pressed="false" disabled></button>
        <input id="simulation-time" type="range" min="0" max="${ie}" step="0.05" value="0" aria-label="Playback progress" disabled>
        <label for="simulation-time"><output data-progress>0:00.0 / 0:00.0</output></label>
      </div>
      <div class="realtime-meter">
        <div class="realtime-heading">
          <strong>Input tokens</strong>
          <span data-final hidden></span>
        </div>
        ${ye.map((e) => `
          <div class="realtime-bar" style="--run-color:${e.color}">
            <span>${e.name}</span>
            <div class="realtime-track"><i data-bar></i></div>
            <output data-value>0</output>
          </div>`).join("")}
      </div>
    </div>`;
function Sa(e) {
  const t = [...e.querySelectorAll(".realtime-pair video")], o = [...e.querySelectorAll(".realtime-pair figure")], r = o.map((R, h) => {
    const S = R.querySelector("canvas"), E = S.getContext("2d"), c = t[h];
    return c.addEventListener("timeupdate", () => {
      !me.matches && c.readyState >= HTMLMediaElement.HAVE_CURRENT_DATA && (E == null || E.drawImage(c, 0, 0, S.width, S.height));
    }), (p) => {
      E == null || E.clearRect(0, 0, S.width, S.height), S.style.backgroundImage = `url("${p}")`;
    };
  }), a = e.querySelector(".replay-play"), s = e.querySelector(".replay-scrub input"), n = e.querySelector("[data-progress]"), i = [...e.querySelectorAll("[data-speed]")], d = [...e.querySelectorAll("[data-state]")], l = e.querySelectorAll("[data-bar]"), u = e.querySelectorAll("[data-value]"), b = e.querySelector("[data-final]"), y = /* @__PURE__ */ new Map();
  let w, m, f = 0, g = !1, M = 0, $ = 0;
  const L = (R) => (y.has(R) || y.set(R, fetch(Oe(R, "timeline.json")).then((h) => {
    if (!h.ok) throw new Error("Could not load the episode timing.");
    return h.json();
  })), y.get(R));
  function C(R, h) {
    R.forEach((S, E) => {
      l[E].style.width = `${Math.min(100, S / h * 100)}%`, u[E].value = wa(S);
    });
  }
  function A() {
    if (s.value = String(f), n.value = `${ve(f)} / ${ve(ie)}`, a.setAttribute("aria-pressed", String(g)), a.setAttribute("aria-label", g ? "Pause" : f >= ie ? "Replay" : "Play"), !m) return;
    const R = Math.max(m.full.time, m.nc.time), h = f / ie * R;
    b.hidden = f < ie;
    const S = ye.map((p) => m[p.key]), E = S.map((p) => {
      if (h >= p.time) return { tokens: p.tokens, time: p.time, requests: p.requests };
      const v = p.reqs.filter((P) => P[0] <= h);
      return { tokens: v.reduce((P, x) => P + x[1], 0), time: h, requests: v.length };
    }), c = S.map((p) => h < p.time && p.acts.some(([v, P]) => h >= v && h <= P));
    S.forEach((p, v) => {
      const P = h >= p.time;
      d[v].textContent = c[v] ? "Acting" : "Thinking", d[v].classList.toggle("is-acting", c[v]), d[v].hidden = P, i[v].hidden = P, o[v].querySelector(".clip-end").hidden = !P, o[v].querySelector("[data-clock]").textContent = $a(E[v].time);
      const x = P ? p.requests : Math.min(p.requests, E[v].requests + 1);
      o[v].querySelector("[data-request-now]").textContent = `${x} / ${p.requests}`;
      const I = o[v].querySelectorAll("[data-progress-bar] i");
      I.forEach((k, O) => k.classList.toggle("filled", (O + 1) / I.length <= E[v].requests / p.requests + 1e-9)), o[v].classList.toggle("is-done", P);
    }), C([E[0].tokens, E[1].tokens], m.full.tokens);
  }
  function F() {
    if (!g) return;
    f = t[0].currentTime;
    const R = t[1];
    !R.seeking && Math.abs(f - R.currentTime) > 0.08 && (R.currentTime = f), A(), M = requestAnimationFrame(F);
  }
  function H() {
    $++, g = !1, cancelAnimationFrame(M), t.forEach((R) => R.pause());
  }
  function j(R) {
    H(), f = Math.max(0, Math.min(R, ie)), t.forEach((h) => {
      h.readyState && (h.currentTime = f);
    }), A();
  }
  async function D() {
    if (g) {
      j(t[0].currentTime);
      return;
    }
    if (!m) return;
    j(f >= ie ? 0 : f);
    const R = $;
    g = !0, A();
    try {
      await Promise.all(t.map((h) => h.play())), R === $ && (M = requestAnimationFrame(F));
    } catch {
      R === $ && (H(), A());
    }
  }
  async function B(R, h) {
    H(), w = R, b.hidden = !0, b.textContent = st(...R.tokens, ...R.time), C([0, 0], R.tokens[0]), a.disabled = s.disabled = !0, m = void 0, f = 0, A(), t.forEach((c, p) => {
      c.poster = Oe(R.id, p ? "nc-cover.webp" : "cover.webp"), r[p](c.poster), c.src = Oe(R.id, ye[p].key + "-uniform.mp4");
    });
    const S = await L(R.id);
    if (w !== R) return;
    m = S;
    const E = Math.max(S.full.time, S.nc.time) / ie;
    ye.forEach((c, p) => {
      i[p].textContent = `${E.toFixed(1)}×`;
      const v = Math.min(S[c.key].requests, 40);
      o[p].querySelector("[data-progress-bar]").innerHTML = "<i></i>".repeat(v);
    }), A(), await Promise.all(t.map((c) => c.readyState ? null : new Promise((p) => c.addEventListener("loadedmetadata", p, { once: !0 })))), w === R && (a.disabled = s.disabled = !1, A(), h && !me.matches && D());
  }
  return a.addEventListener("click", () => {
    D();
  }), s.addEventListener("input", () => j(s.valueAsNumber)), t[0].addEventListener("ended", () => {
    g && t[0].ended && j(ie);
  }), document.addEventListener("visibilitychange", () => {
    document.hidden && g && j(t[0].currentTime);
  }), Ut(e, t, a, D), {
    select: (R, h) => {
      R !== w && B(R, h);
    },
    stop: () => {
      g && j(t[0].currentTime);
    }
  };
}
const Be = Object.keys(ke).map((e) => ({
  id: e,
  kind: "Real robot",
  label: ke[e].title
})), de = [
  "libero-aap-6",
  "libero-po-4",
  "libero-cap-4",
  // Moka pots, butter, bottle
  "robocasa-cap-5",
  "robocasa-po-1",
  "robocasa-aap-5"
  // Fridge, toaster oven, sink
].map((e) => ka.find((t) => t.id === e)), Ma = ["Policy Orchestration", "Agent-as-Policy", "Code-as-Policy"], Ea = [...new Set(de.map((e) => e.benchmark))], Ye = {
  ...Object.fromEntries(["blue-bowl", "blue-package", "biscuit", "bottle", "sponge", "pink-plate"].map((e) => ["robot-" + e, "real-robot"])),
  "robot-desk-marker": "robot-desk",
  "robot-desk-tissue": "robot-desk",
  "robot-desk-laptop": "robot-desk",
  "robot-desk-pens": "robot-desk",
  "robot-yam-coca-cola": "robot-yam-double-bottle",
  "robot-yam-home": "robot-yam-double-bottle"
};
function Aa(e, t) {
  var o;
  return ((o = e.map(({ id: r }, a) => ({ id: r, index: a })).sort((r, a) => a.id.length - r.id.length).find(({ id: r }) => t === r || t.startsWith(`${r}-`))) == null ? void 0 : o.index) ?? -1;
}
function Pa(e) {
  return e.map(({ id: t, label: o }, r) => `<div class="experiment-panel" id="${t}" role="tabpanel" aria-labelledby="${t}-tab"${r ? " hidden" : ""} tabindex="0">
    <p data-replay-loading role="status">Loading ${o} recording…</p>
  </div>`).join("");
}
const Ra = `
    <h3 class="experiment-group-title" id="simulation-tasks">Simulation experiments</h3>
    <p class="experiment-analysis">
      We evaluate frozen embodied agents on LIBERO-PRO and RoboCasa365 across three paradigms: Policy Orchestration, Agent-as-Policy, and Code-as-Policy.
      Each video pair compares Full History and SKIM-Zero on the same task with the same random seed.
    </p>
    <div class="experiment-workspace">
      <div class="simulation-picker">
        <div class="simulation-options" role="group" aria-label="Benchmark" data-simulation="benchmark">
          ${Ea.map((e) => `<button type="button" value="${e}">${e}</button>`).join("")}
        </div>
        <div class="simulation-options" role="group" aria-label="Paradigm" data-simulation="paradigm">
          ${Ma.map((e) => `<button type="button" value="${e}">${e}</button>`).join("")}
        </div>
        <div id="simulation-instruction" aria-live="polite"></div>
      </div>
      <div class="experiment-panel realtime-panel" id="simulation-realtime" role="region" aria-label="Real-time comparison" tabindex="0">${xa}</div>
    </div>
    <h3 class="experiment-group-title" id="robot-tasks">Real-world experiments</h3>
    <p class="experiment-analysis">
      We conduct paired real-world evaluations of Full History and SKIM-Zero across six task settings on YAM, AGIBOT G2, and Dual-Franka.
      The tasks include bottle sorting, tabletop organization, workspace clearing, and object arrangement.
    </p>
    <div class="robot-workspace">
      <div class="experiment-tabs robot-tabs" role="tablist" aria-label="Real-world tasks">
        ${Be.map(({ id: e, label: t }, o) => `
          <button id="${e}-tab" type="button" role="tab" aria-controls="${e}" aria-label="${t}" aria-selected="${o === 0}" tabindex="${o === 0 ? 0 : -1}">
            <img src="./assets/replays/complete/${ke[e].folder}/cover.webp" alt="" loading="lazy" decoding="async">
            <span>${t}</span><span>${ke[e].short}</span>
          </button>`).join("")}
      </div>
      ${Pa(Be)}
    </div>`;
function qa(e, t) {
  const o = t.map(({ id: l }) => e.querySelector(`#${l}-tab`)), r = t.map(({ id: l }) => e.querySelector(`#${l}`)), a = r.map(() => {
  }), s = r.map(() => !1);
  let n = 0;
  function i(l) {
    s[l] || (s[l] = !0, a[l] = ya(r[l], t[l].id));
  }
  const d = ct(o, r, (l) => {
    var u;
    l !== n && ((u = a[n]) == null || u.call(a)), n = l, i(l);
  });
  return (l, u = !1) => {
    const b = Aa(t, l);
    b >= 0 ? d(b) : u && d(0);
  };
}
function it(e) {
  const t = de.find((r) => r.id === e);
  if (t) return t;
  const o = e.startsWith("libero") ? "LIBERO-PRO" : e.startsWith("robocasa") ? "RoboCasa365" : "";
  return de.find((r) => r.benchmark === o);
}
function La(e) {
  const t = e.querySelectorAll('[data-simulation="benchmark"] button'), o = e.querySelectorAll('[data-simulation="paradigm"] button'), r = e.querySelector("#simulation-instruction"), a = Sa(e.querySelector("#simulation-realtime"));
  let s = de[0];
  function n(i, d) {
    s = i, t.forEach((l) => l.setAttribute("aria-pressed", String(l.value === s.benchmark))), o.forEach((l) => l.setAttribute("aria-pressed", String(l.value === s.paradigm))), r.textContent = s.instruction, a.select(s, d);
  }
  return t.forEach((i) => i.addEventListener("click", () => {
    i.value !== s.benchmark && n(de.find((d) => d.benchmark === i.value), !0);
  })), o.forEach((i) => i.addEventListener("click", () => {
    n(de.find((d) => d.benchmark === s.benchmark && d.paradigm === i.value), !0);
  })), (i, d = !1) => {
    const l = it(i);
    l ? n(l, !1) : d && n(de[0], !1);
  };
}
function ct(e, t, o) {
  function r(a) {
    t.forEach((s, n) => {
      s.hidden = n !== a;
    }), e.forEach((s, n) => {
      s.setAttribute("aria-selected", String(n === a)), s.tabIndex = n === a ? 0 : -1;
    }), o == null || o(a);
  }
  return e.forEach((a, s) => {
    function n(i) {
      r(i), history.replaceState(null, "", `#${t[i].id}`);
    }
    a.addEventListener("click", () => n(s)), a.addEventListener("keydown", (i) => {
      const d = i.key;
      if (!["ArrowRight", "ArrowLeft", "Home", "End"].includes(d)) return;
      i.preventDefault();
      const l = d === "Home" ? 0 : d === "End" ? e.length - 1 : (s + (d === "ArrowRight" ? 1 : -1) + e.length) % e.length;
      n(l), e[l].focus({ preventScroll: !0 });
    });
  }), r;
}
function Ca(e) {
  const t = qa(e, Be), o = La(e);
  function r(a, s = !1) {
    const n = Object.keys(Ye).find((d) => a === d || a.startsWith(d + "-")), i = !n && !de.some((d) => d.id === a) && it(a);
    if (n || i) {
      a = n ? Ye[n] : a;
      const d = n ? a : "simulation-tasks";
      history.replaceState(null, "", "#" + d);
      const l = document.getElementById(d);
      requestAnimationFrame(() => l == null ? void 0 : l.scrollIntoView({ behavior: "instant" }));
    }
    t(a, s), o(a, s);
  }
  return r(location.hash.slice(1), !0), r;
}
const lt = {
  benchmark: "LIBERO-PRO",
  name: "LIBERO-10",
  results: [
    ["Policy Orch.", [61.67, 73.33, 11.67], [819.57, 370.14, -54.84], [299.06, 218.07, -27.08]],
    ["Agent-as-Policy", [80, 80, 0], [1276.13, 472.46, -62.98], [252.34, 178.16, -29.4]],
    ["Code-as-Policy", [51.67, 65, 13.33], [424.43, 249.88, -41.13], [271.01, 225.51, -16.79]]
  ]
}, Ia = [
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
  lt,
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
], je = ["Arrange Objects (Hard)", [30, 70], [18.54, 4.33], [3101.33, 1370.43]], Oa = [
  {
    name: "YAM",
    results: [
      // Both methods succeeded in 3/3 trials. Use the reported reductions before rounding.
      ["Sort Bottles", [100, 100], [10.85, 3.65, -66.35], [1523.17, 796.06, -47.74]]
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
      je
    ]
  }
], xe = [
  {
    id: "table-1",
    title: "Simulation",
    summary: lt,
    group: "Suite",
    label: "Paradigm",
    unit: "k",
    groups: Ia
  },
  {
    id: "figure-5",
    title: "Real World",
    summary: { name: je[0], results: [je] },
    group: "Platform",
    label: "Task",
    unit: "M",
    groups: Oa
  }
];
function dt([e, t, o], r) {
  return o ?? (r ? t - e : (t - e) / e * 100);
}
function Ta(e, t) {
  const [o, r] = e, a = t === 0, s = dt(e, a), n = a ? r - o : o - r, i = n === 0 ? " is-tie" : "", d = s < 0 ? "−" : "+", l = s === 0 ? "" : `${d}${Math.abs(s).toFixed(2)}${a ? " pp" : "%"}`, u = (b, y) => y ? `<strong>${b.toFixed(2)}</strong>` : b.toFixed(2);
  return [
    `<td class="result-full${i}">${u(o, n < 0)}</td>`,
    `<td class="result-skim${n > 0 ? " is-win" : i}">${u(r, n > 0)}<span class="result-change${n < 0 ? " is-worse" : ""}">${l}</span></td>`
  ];
}
function _e({ id: e, group: t, label: o, unit: r, groups: a }, s) {
  const n = ["Success Rate (%) ↑", `Input Tokens (${r}) ↓`, "Latency (s) ↓"], i = s ? `
    <tr><th scope="col">Method</th>
      <th scope="col">Success Rate<br>(%) ↑</th><th scope="col">Input Tokens<br>(${r}) ↓</th><th scope="col">Latency<br>(s) ↓</th></tr>` : `
    <tr><th scope="col" rowspan="2">${t}</th><th scope="col" rowspan="2">${o}</th>
      ${n.map((l) => `<th scope="colgroup" colspan="2">${l}</th>`).join("")}</tr>
    <tr>${n.map(() => '<th scope="col" class="result-full">Full History</th><th scope="col" class="result-skim">SKIM-Zero</th>').join("")}</tr>`, d = a.map(({ name: l, benchmark: u, results: b }, y) => {
    var g;
    const w = u !== ((g = a[y - 1]) == null ? void 0 : g.benchmark) ? u : "", m = b.map(([M, ...$], L) => {
      const C = $.map(Ta);
      return s ? `<tbody>
          <tr class="result-task"><th scope="rowgroup" colspan="4">${l} — ${M}</th></tr>
          <tr><th scope="row" class="result-full">Full History</th>${C.map((A) => A[0]).join("")}</tr>
          <tr><th scope="row" class="result-skim">SKIM-Zero</th>${C.map((A) => A[1]).join("")}</tr>
        </tbody>` : `<tr>
        ${L ? "" : `<th scope="rowgroup" rowspan="${b.length}">${l}</th>`}
        <th scope="row">${M}</th>${C.flat().join("")}</tr>`;
    }).join("");
    return (w ? `<tbody class="result-band"><tr><th colspan="${s ? 4 : 8}">${w}</th></tr></tbody>` : "") + (s ? m : `<tbody>${m}</tbody>`);
  }).join("");
  return `<table class="result-table ${s ? "compact" : "wide"}" aria-labelledby="${e}-title">
    ${s ? "" : `<colgroup><col><col></colgroup>${n.map(() => '<colgroup><col class="result-full"><col></colgroup>').join("")}`}
    <thead>${i}</thead>${d}
  </table>`;
}
function Ha({ title: e, summary: t }) {
  const o = t.results;
  function r(a) {
    const s = a === 1, i = o.reduce((l, u) => l + dt(u[a], s), 0) / o.length;
    return `${i < 0 ? "−" : i > 0 ? "+" : ""}${Math.abs(i).toFixed(1)}${s ? " pp" : "%"}`;
  }
  return `<div class="result-summary">
    <h3>${e} <span>${t.name}</span></h3>
    <dl class="evaluation-metrics">
      <div><dt>Success Rate</dt><dd>${r(1)}</dd></div>
      <div><dt>Input Tokens</dt><dd>${r(2)}</dd></div>
      <div><dt>Wall-Clock Latency</dt><dd>${r(3)}</dd></div>
    </dl>
  </div>`;
}
const Fa = `
  <header class="section-head evaluation">
    <h2 id="experiments-title">Experiments</h2>
    <p class="section-intro">
      We compare <strong class="evaluation-full">Full History</strong> and <strong class="evaluation-skim">SKIM-Zero</strong> using frozen embodied agents across three paradigms.
      In simulation, we evaluate four LIBERO-PRO suites (Object, Spatial, Goal, and LIBERO-10) and two RoboCasa365 suites (Atomic and Composite-seen).
      We also conduct paired trials across six real-world task settings on Dual-Franka, YAM, and AGIBOT G2.
    </p>
  </header>
  <section class="results-view" id="results" aria-label="Experiment results">
    ${xe.map(Ha).join("")}
    <details class="result-details">
      <summary><span>Show table</span><span>Hide table</span></summary>
      <div class="result-tabs" id="results-title" role="tablist" aria-label="Results">
        ${xe.map((e, t) => `
          <button type="button" id="${e.id}-title" role="tab" aria-controls="${e.id}-panel" aria-selected="${t === 0}" tabindex="${t ? -1 : 0}">${e.title}</button>`).join("")}
      </div>
      ${xe.map((e, t) => `<div role="tabpanel" id="${e.id}-panel" aria-labelledby="${e.id}-title" tabindex="0"${t ? " hidden" : ""}>
        <div class="result-group" id="${e.id}">${_e(e, !1)}${_e(e, !0)}</div>
      </div>`).join("")}
    </details>
  </section>`;
function Ba(e) {
  const t = [...e.querySelectorAll('#results [role="tab"]')], o = [...e.querySelectorAll('#results [role="tabpanel"]')], r = ct(t, o);
  return (a) => {
    const s = xe.findIndex(({ id: n }) => a === n || a === n + "-panel" || a === n + "-title");
    s >= 0 && r(s);
  };
}
const Ve = (e, t = 0, o = 1) => Math.max(t, Math.min(o, e)), ja = (e) => {
  const t = Ve(e);
  return t * t * (3 - 2 * t);
};
function Na(e) {
  var b;
  const t = matchMedia("(prefers-reduced-motion: reduce)"), o = /* @__PURE__ */ new Map();
  let r = 0, a = 0, s = 0;
  function n(y) {
    r = 0;
    const w = a ? Math.min(0.08, (y - a) / 1e3) : 0;
    if (a && y - a < 32 && !i()) {
      r = requestAnimationFrame(n);
      return;
    }
    a = y, i() || (s += w), o.forEach((m) => {
      m.visible && m.draw(s, i() ? 0 : w);
    }), !i() && [...o.values()].some((m) => m.visible) && (r = requestAnimationFrame(n));
  }
  function i() {
    return t.matches || document.hidden || !u;
  }
  function d() {
    r || (a = 0, r = requestAnimationFrame(n));
  }
  function l() {
    e.dataset.motion = i() ? "paused" : "running", d();
  }
  const u = typeof IntersectionObserver > "u" ? null : new IntersectionObserver((y) => {
    y.forEach((w) => {
      const m = o.get(w.target);
      m && (m.visible = w.isIntersecting);
    }), d();
  }, { rootMargin: "60px 0px" });
  return (b = t.addEventListener) == null || b.call(t, "change", l), document.addEventListener("visibilitychange", l), l(), {
    get reduced() {
      return t.matches || !u;
    },
    get paused() {
      return i();
    },
    refresh: d,
    watch(y, w) {
      o.set(y, { draw: w, visible: !u }), u == null || u.observe(y), w(s, 0);
    }
  };
}
function Va(e, t) {
  const o = (r) => {
    const a = Math.sin(r * 127.1 + 311.7) * 43758.5453;
    return a - Math.floor(a);
  };
  e.querySelectorAll("#context .section-head").forEach((r) => {
    const a = document.createElement("canvas");
    a.width = 360, a.height = 240, a.className = "particle-glyph", a.setAttribute("aria-hidden", "true"), r.append(a), r.classList.add("has-glyph");
    const s = document.createElement("canvas");
    s.width = 60, s.height = 40;
    const n = s.getContext("2d");
    n.strokeStyle = "#fff", n.fillStyle = "#fff", n.lineWidth = 2, [10, 23, 36, 49].forEach((m, f) => n.fillRect(m, 32 - (f + 1) * 6, 6, (f + 1) * 6)), n.fillRect(7, 34, 50, 1);
    const i = n.getImageData(0, 0, 60, 40).data, d = [];
    for (let m = 0; m < 40; m++) for (let f = 0; f < 60; f++) {
      if (i[(m * 60 + f) * 4 + 3] < 100) continue;
      const g = m * 60 + f, M = Math.sqrt(-2 * Math.log(Math.max(1e-4, o(g + 1)))) * 90, $ = o(g + 2) * Math.PI * 2;
      d.push({ x: f * 6, y: m * 6, x0: 180 + Math.cos($) * M, y0: 120 + Math.sin($) * M, delay: o(g + 3) * 0.24 });
    }
    const l = a.getContext("2d"), u = getComputedStyle(r), b = u.getPropertyValue("--ink").trim(), y = u.getPropertyValue("--signal").trim();
    let w = 0;
    t.watch(r, (m, f) => {
      const g = a.getBoundingClientRect().top, M = t.reduced ? 1 : Ve((innerHeight * 0.95 - g) / Math.max(1, innerHeight * 0.6));
      w += (M - w) * (f ? 1 - Math.exp(-f / 0.14) : 1), l.clearRect(0, 0, 360, 240), l.fillStyle = b;
      for (let $ = 0; $ < 180; $++) {
        const L = o($ + Math.floor(m * 2) * 53);
        L < 0.65 || (l.globalAlpha = (0.08 + L * 0.1) * (1 - w * 0.6), l.fillRect(Math.floor(o($) * 60) * 6, Math.floor(o($ + 9) * 40) * 6, 3, 3));
      }
      d.forEach(($, L) => {
        const C = ja((w - $.delay) / (1 - $.delay)), A = $.x0 + ($.x - $.x0) * C, F = $.y0 + ($.y - $.y0) * C;
        l.fillStyle = L % 11 === 0 ? y : b, l.globalAlpha = 0.35 + C * 0.6, l.fillRect(A, F, 1.5 + C * 2, 1.5 + C * 2), C > 0 && C < 0.95 && (l.strokeStyle = y, l.globalAlpha = 0.1 * Math.sin(C * Math.PI), l.beginPath(), l.moveTo($.x0, $.y0), l.lineTo(A, F), l.stroke());
      }), l.globalAlpha = 1, a.dataset.progress = w.toFixed(2);
    });
  });
}
function za(e, t) {
  if (typeof IntersectionObserver > "u") return;
  const o = new IntersectionObserver((r) => r.forEach((a) => {
    a.isIntersecting && (a.target.classList.add("is-revealed"), o.unobserve(a.target), a.target.matches(".results") && a.target.querySelectorAll("dd").forEach((s) => {
      const n = s.textContent, i = n.match(/^([−+]?)(\d+(?:\.\d+)?)(.*)$/);
      if (!i || n.includes("→") || t.reduced || t.paused) return;
      const d = performance.now(), l = i[2].includes(".") ? 1 : 0;
      function u(b) {
        const y = t.paused ? 1 : Ve((b - d) / 1100);
        s.textContent = i[1] + (Number(i[2]) * (1 - Math.pow(1 - y, 3))).toFixed(l) + i[3], y < 1 ? requestAnimationFrame(u) : s.textContent = n;
      }
      requestAnimationFrame(u);
    }));
  }), { threshold: 0.16 });
  e.querySelectorAll(".section-head h2, .results").forEach((r) => {
    if (r.matches("h2")) {
      const a = document.createElement("span");
      a.className = "reveal-line";
      const s = document.createElement("span");
      s.append(...r.childNodes), a.append(s), r.append(a);
    }
    r.classList.add("scroll-reveal"), o.observe(r);
  });
}
function Da(e) {
  const t = Na(e);
  Va(e, t), za(e, t);
}
function Ga() {
  const e = document.querySelector(".section-nav"), t = [...e.querySelectorAll("a")].map((n) => ({
    link: n,
    target: document.getElementById(n.hash.slice(1))
  })), o = e.querySelector(".section-toggle");
  let r;
  function a() {
    o.getAttribute("aria-expanded") === "true" && o.setAttribute("aria-expanded", "false");
  }
  function s() {
    const n = t[0].target.getBoundingClientRect().top > 1;
    if (e.hidden !== n && (e.hidden = n, a()), n) return;
    const i = (o.offsetHeight ? e.offsetHeight : 0) + 48;
    let d = t[0];
    for (const l of t) {
      if (l.target.getBoundingClientRect().top > i) break;
      d = l;
    }
    scrollY + innerHeight >= document.documentElement.scrollHeight - 2 && (d = t[t.length - 1]), r !== d.link && (r == null || r.removeAttribute("aria-current"), r = d.link, r.setAttribute("aria-current", "location"));
  }
  o.addEventListener("click", () => {
    o.setAttribute("aria-expanded", String(o.getAttribute("aria-expanded") !== "true"));
  }), document.addEventListener("click", (n) => {
    o.contains(n.target) || a();
  }), e.addEventListener("focusout", (n) => {
    e.contains(n.relatedTarget) || a();
  }), e.addEventListener("keydown", (n) => {
    n.key === "Escape" && o.getAttribute("aria-expanded") === "true" && (a(), o.focus());
  }), window.addEventListener("scroll", s, { passive: !0 }), window.addEventListener("resize", s), window.addEventListener("hashchange", s), new ResizeObserver(s).observe(document.body), s();
}
function Wa(e) {
  if (typeof IntersectionObserver > "u" || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const t = [
    ["#overview-title", "rise"],
    ["#overview-video", "rise"],
    ["#paper-abstract", "rise"],
    ["#glance > h3", "rise"],
    ["#glance .glance-intro", "rise"],
    ["#method-figure", "rise"],
    ["#method .section-head", "rise"],
    ["#experiments .section-head", "rise"],
    ["#results", "rise"],
    [".experiment-group-title", "rise"],
    [".experiment-analysis", "rise"],
    [".robot-workspace", "rise"],
    [".method-film", "rise"],
    [".experiment-workspace", "rise"],
    [".simulation-results", "rise"],
    [".paper-results", "rise"],
    [".citation", "rise"],
    [".footer", "rise"]
  ], o = new IntersectionObserver((r) => {
    r.filter((s) => s.isIntersecting).map((s) => s.target).sort((s, n) => s.getBoundingClientRect().top - n.getBoundingClientRect().top).forEach((s, n) => {
      s.style.getPropertyValue("--enter-delay") || s.style.setProperty("--enter-delay", `${Math.min(n, 4) * 90}ms`), s.classList.add("is-in"), o.unobserve(s);
    });
  }, { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });
  for (const [r, a] of t)
    e.querySelectorAll(r).forEach((s, n) => {
      var i;
      s.getBoundingClientRect().top < innerHeight || (s.classList.add("enter", `enter-${a}`), (i = s.parentElement) != null && i.classList.contains("grid") && s.style.setProperty("--enter-delay", `${n * 90}ms`), o.observe(s));
    });
}
function Ka() {
  const e = document.getElementById("section-links");
  if (!e) return;
  const t = document.createElement("span"), o = document.createElement("span"), r = document.createElement("span");
  t.className = "nav-rail", o.className = "nav-rail-fill", r.className = "nav-rail-dot", t.setAttribute("aria-hidden", "true"), t.append(o, r), e.prepend(t);
  const a = [...e.querySelectorAll("a")].map((d) => ({ link: d, target: document.getElementById(d.hash.slice(1)) })).filter((d) => d.target !== null);
  if (!a.length) return;
  let s = !1;
  function n() {
    if (s = !1, !e.offsetParent) return;
    const d = e.getBoundingClientRect(), l = a.map(({ link: f }) => {
      const g = f.getBoundingClientRect();
      return g.top + g.height / 2 - d.top;
    }), u = l[0], b = l[l.length - 1];
    t.style.top = u + "px", t.style.height = b - u + "px";
    const y = innerHeight / 3, w = a.map(({ target: f }) => f.getBoundingClientRect().top);
    let m = u;
    if (scrollY + innerHeight >= document.documentElement.scrollHeight - 2) m = b;
    else for (let f = 0; f < a.length && !(w[f] > y); f++) {
      const g = f + 1 < a.length ? Math.min(1, (y - w[f]) / Math.max(1, w[f + 1] - w[f])) : 0;
      m = l[f] + g * ((f + 1 < l.length ? l[f + 1] : l[f]) - l[f]);
    }
    o.style.height = m - u + "px", r.style.top = m - u + "px";
  }
  const i = () => {
    s || (s = !0, requestAnimationFrame(n));
  };
  addEventListener("scroll", i, { passive: !0 }), addEventListener("resize", i), new ResizeObserver(i).observe(document.body), n();
}
function Za(e) {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const t = e.querySelector("[data-method-film]"), o = t == null ? void 0 : t.querySelector("video"), r = t ? [...t.querySelectorAll("[data-film-chapter]")] : [];
  if (!t || !o || r.length !== se.length) return;
  const a = [...se.map((g) => g.at), ce], s = document.createElement("div"), n = document.createElement("div"), i = document.createElement("p"), d = document.createElement("span");
  s.className = "scrolly", n.className = "scrolly-pin", i.className = "scrolly-step", d.className = "scrolly-text", i.setAttribute("aria-live", "polite"), i.append(d), t.before(s), s.append(n), n.append(i, t);
  let l = !1, u = -1, b = null;
  const y = matchMedia("(min-width: 901px) and (min-height: 600px)");
  function w() {
    n.style.removeProperty("--film-w"), i.hidden = !1;
    const g = t.getBoundingClientRect(), M = i.offsetHeight + 12, $ = Math.min(g.width, (innerHeight - 48 - M) * g.width / g.height);
    if (l = y.matches && $ >= 620, i.hidden = !l, !l) {
      s.style.height = "", n.style.top = "", n.style.position = "static";
      return;
    }
    n.style.position = "", n.style.setProperty("--film-w", $ + "px");
    const L = n.offsetHeight;
    n.style.top = Math.max(24, (innerHeight - L) / 2) + "px", s.style.height = L + innerHeight * 2.6 + "px", f();
  }
  function m(g) {
    d.classList.add("is-out"), setTimeout(() => {
      d.textContent = se[g].label, d.classList.remove("is-out");
    }, u < 0 ? 0 : 200);
  }
  function f() {
    if (!l) return;
    const g = s.getBoundingClientRect(), M = parseFloat(n.style.top) || 0;
    if (g.top > M + 2 && u < 0) {
      d.textContent || m(0);
      return;
    }
    const $ = Math.max(0, Math.min(0.999, (M - g.top) / (s.offsetHeight - n.offsetHeight))), L = Math.floor($ * se.length);
    L !== u && (m(L), u = L, b = a[L + 1], r[L].click());
  }
  o.addEventListener("timeupdate", () => {
    b !== null && b < ce && o.currentTime >= b - 0.12 && (o.pause(), b = null);
  }), r.forEach((g, M) => g.addEventListener("click", ($) => {
    $.isTrusted && (b = null, u = M, m(M));
  })), addEventListener("scroll", f, { passive: !0 }), addEventListener("resize", w), y.addEventListener("change", w), w();
}
const J = document.querySelector("#app");
if (!J) throw new Error("Missing #app root element.");
const Ua = {
  tokens: { label: "Input tokens", values: [20.1, 4.3], unit: "M", reduction: "78.6%" },
  latency: { label: "Latency", values: [81.7, 20.2], unit: " min", reduction: "75.3%" }
};
J.querySelector("#glance").insertAdjacentHTML("beforeend", Wt);
J.insertAdjacentHTML("beforeend", `
  <section class="shell section section-tint" id="method" aria-labelledby="method-title">
    <header class="section-head">
      <h2 id="method-title">Method</h2>
      <p class="method-intro">
        SKIM independently <a href="#method-video" role="button" data-film-jump="Score" aria-controls="method-video" aria-label="scores, play the scoring example">scores</a> historical records across four modalities: visual observations, textual plans, action feedback, and experience memory.
        For each modality, SKIM ranks records by their scores and retains the smallest subset that reaches the target <a href="#method-video" role="button" data-film-jump="Select" aria-controls="method-video" aria-label="cumulative score coverage, play the selection example">cumulative score coverage</a>.
        The selected history is then arranged behind a <a href="#method-video" role="button" data-film-jump="Render" aria-controls="method-video" aria-label="stable prefix, play context rendering">stable prefix</a> and combined with the <strong>intact current observation</strong> to construct a compact decision state for the frozen embodied agent.
      </p>
    </header>
    ${$t}
  </section>
  <section class="shell section" id="experiments" aria-labelledby="experiments-title">
    ${Fa}
    ${Ra}
  </section>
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
  <section class="shell section citation" id="citation" aria-labelledby="citation-title">
    <h2 id="citation-title">BibTeX</h2>
    <p>Camera-ready citation pending.</p>
  </section>
  <footer class="shell footer"><a class="wordmark" href="#top">SKIM<span>.</span></a><a href="#top">Back to top ↑</a></footer>
`);
Da(J);
Ga();
Zt(J);
xt(J);
Wa(J);
Za(J);
Ka();
const Ya = J.querySelector("#comparison");
function ut(e) {
  const { label: t, values: o, unit: r, reduction: a } = Ua[e];
  Ya.innerHTML = `
    <p class="chart-summary"><strong>${a} lower</strong> <span>${t.toLowerCase()} with SKIM</span></p>
    ${o.map((s, n) => `
      <div class="bar-row">
        <span>${n === 0 ? "Full History" : "SKIM"}</span><strong>${s.toFixed(1)}${r}</strong>
        <div class="track" aria-hidden="true"><div class="bar ${n === 1 ? "skim-bar" : ""}" style="width:${s / Math.max(...o) * 100}%"></div></div>
      </div>`).join("")}`;
}
const Qe = J.querySelectorAll("[data-metric]");
Qe.forEach((e) => e.addEventListener("click", () => {
  Qe.forEach((t) => t.setAttribute("aria-pressed", String(t === e))), ut(e.dataset.metric === "latency" ? "latency" : "tokens");
}));
const _a = Ca(J), Qa = Ba(J);
ut("tokens");
function pt() {
  var r, a;
  const e = location.hash.slice(1);
  _a(e), Qa(e);
  const t = document.getElementById(e);
  if (!t || !(J != null && J.contains(t))) return;
  const o = t.closest(".replay-information-dialog");
  o && !o.open && ((a = (r = o.parentElement) == null ? void 0 : r.querySelector("[data-information-open]")) == null || a.click());
  for (let s = t; s && s !== J; s = s.parentElement)
    s instanceof HTMLDetailsElement && (s.open = !0);
  requestAnimationFrame(() => t.scrollIntoView({ behavior: "instant" }));
}
pt();
window.addEventListener("hashchange", pt);
