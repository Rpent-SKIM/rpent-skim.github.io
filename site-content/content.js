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
  const t = e.querySelector("figure"), o = t.querySelector(".method-toolbar"), n = o.querySelector("[data-figure-play]"), a = n.querySelector("span"), s = n.querySelector("path"), r = o.querySelector(".scrub input"), c = o.querySelector(".scrub span"), d = o.querySelector("[data-figure-expand]"), l = e.querySelector("dialog"), u = t.querySelector("video") ? "video" : "figure";
  d.setAttribute("aria-label", "Expand " + u), o.querySelectorAll("button,input").forEach((y) => y.removeAttribute("disabled"));
  function k(y) {
    r.value = y.toFixed(2);
    const v = Se(y) + " / " + Se(Number(r.max));
    c.textContent !== v && (c.textContent = v, r.setAttribute("aria-valuetext", v));
  }
  function b(y, v) {
    const A = y ? "Pause" : v ? "Replay" : "Play";
    a.textContent !== A && (a.textContent = A, s.setAttribute("d", y ? vt : Xe));
  }
  function x(y) {
    d.setAttribute("aria-label", (y ? "Close expanded " : "Expand ") + u), d.querySelector("path").setAttribute("d", y ? kt : Je), d.focus({ preventScroll: !0 });
  }
  function m() {
    e.style.minHeight = e.offsetHeight + "px", l.append(t), l.showModal(), x(!0);
  }
  return t.addEventListener("fullscreenchange", () => x(document.fullscreenElement === t)), d.addEventListener("click", () => {
    l.open ? l.close() : document.fullscreenElement === t ? document.exitFullscreen() : u === "video" && document.fullscreenEnabled ? t.requestFullscreen().catch(m) : m();
  }), l.addEventListener("close", () => {
    e.prepend(t), e.style.removeProperty("min-height"), x(!1);
  }), { toolbar: o, play: n, seek: r, showPosition: k, showPlayback: b };
}
const me = 53, fe = [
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
        ${fe.map(({ at: e, label: t }) => `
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
      ${et(me)}
    </figure>
    <dialog class="method-dialog" aria-label="Expanded SKIM video"></dialog>
  </div>`;
function xt(e) {
  var R;
  const t = e.querySelector("[data-method-film]"), o = t.querySelector("figure"), n = o.querySelector("video"), a = o.querySelector(".mf-error"), s = a.querySelector("button"), r = o.querySelectorAll("[data-film-chapter]"), c = e.querySelectorAll("[data-film-jump]"), { play: d, seek: l, toolbar: u, showPosition: k, showPlayback: b } = tt(t), x = matchMedia("(prefers-reduced-motion: reduce)"), m = (R = navigator.connection) == null ? void 0 : R.saveData;
  let y = !x.matches && !m, v = null, A = -1;
  const $ = fe.slice(1).map(({ at: h }) => {
    const S = h / me * 100 + "%", M = `calc(${S} - 1px)`, i = `calc(${S} + 1px)`;
    return `transparent ${M}, white ${M} ${i}, transparent ${i}`;
  });
  l.style.setProperty("--marks", `linear-gradient(to right, ${$.join(", ")})`);
  function C() {
    const h = v ?? n.currentTime;
    k(h), l.style.setProperty("--position", h / me * 100 + "%");
    const S = fe.reduce((M, i, p) => h >= i.at ? p : M, 0);
    A !== S && (A = S, r.forEach((M, i) => i === A ? M.setAttribute("aria-current", "step") : M.removeAttribute("aria-current")), c.forEach((M) => M.toggleAttribute("data-active", M.dataset.filmJump === fe[A].label))), b(!n.paused, h >= me);
  }
  function L(h) {
    n.readyState >= 1 ? (n.currentTime = h, v = null) : (v = h, n.preload === "none" && (n.preload = "auto", n.load())), C();
  }
  async function E() {
    y = !1;
    try {
      await n.play();
    } catch {
      C();
    }
  }
  function B() {
    if (y = !1, !n.paused) {
      n.pause();
      return;
    }
    (v ?? n.currentTime) >= me && L(0), E();
  }
  function F(h) {
    a.hidden || (a.hidden = !0, d.disabled = l.disabled = !1, n.preload = "auto", n.load()), L(h);
    const S = o.getBoundingClientRect();
    if (S.bottom > innerHeight + 1 || S.top < 0) {
      const M = t.closest("section");
      M && M.offsetHeight + parseFloat(getComputedStyle(M).scrollMarginTop) <= innerHeight ? M.scrollIntoView({ block: "start", behavior: "instant" }) : o.scrollIntoView({ block: "end", behavior: "instant" });
    }
    E();
  }
  r.forEach((h, S) => h.addEventListener("click", () => F(fe[S].at))), c.forEach((h) => {
    const S = fe.find((M) => M.label === h.dataset.filmJump);
    h.addEventListener("click", (M) => {
      M.preventDefault(), F(S.at);
    }), h.addEventListener("keydown", (M) => {
      M.key === " " && (M.preventDefault(), M.repeat || h.click());
    });
  }), d.addEventListener("click", B), n.addEventListener("click", B), l.addEventListener("input", () => {
    y = !1, L(l.valueAsNumber);
  }), n.addEventListener("loadedmetadata", () => {
    v !== null && L(v);
  }), n.addEventListener("error", () => {
    y = !1, v ?? (v = l.valueAsNumber), a.hidden = !1, d.disabled = l.disabled = !0, b(!1, !1);
  }), s.addEventListener("click", () => {
    F(v !== null && v < me ? v : 0), d.focus({ preventScroll: !0 });
  });
  for (const h of ["play", "pause", "ended", "timeupdate", "seeked"]) n.addEventListener(h, C);
  let j = 0, D = !1;
  function H() {
    document.hidden || j < 0.1 ? !n.paused && !n.ended && (y = !0, n.pause()) : y && j >= 0.6 && D && !x.matches && !m && E();
  }
  if ("IntersectionObserver" in window) {
    const h = new IntersectionObserver((S) => {
      for (const M of S)
        M.target === u ? D = M.intersectionRatio >= 0.99 : j = M.intersectionRatio;
      H();
    }, { threshold: [0, 0.1, 0.6, 0.99] });
    h.observe(o), h.observe(u), document.addEventListener("visibilitychange", H);
  }
  C();
}
const at = "./assets/method-source/", q = {
  presentation: "http://schemas.openxmlformats.org/presentationml/2006/main",
  drawing: "http://schemas.openxmlformats.org/drawingml/2006/main",
  relationships: "http://schemas.openxmlformats.org/officeDocument/2006/relationships",
  packageRelationships: "http://schemas.openxmlformats.org/package/2006/relationships",
  chart: "http://schemas.openxmlformats.org/drawingml/2006/chart"
}, Z = (e) => e / 12700, St = "http://www.w3.org/2000/svg", de = {};
function G(e, t = {}) {
  const o = document.createElementNS(St, e);
  for (const [n, a] of Object.entries(t)) o.setAttribute(n, String(a));
  return o;
}
function T(e, t, o) {
  if (!e) return null;
  for (const n of Array.from(e.children))
    if (n.namespaceURI === t && n.localName === o) return n;
  return null;
}
function U(e, t, o) {
  return (e == null ? void 0 : e.getElementsByTagNameNS(t, o).item(0)) ?? null;
}
function N(e, t, o = 0) {
  const n = e == null ? void 0 : e.getAttribute(t);
  if (n == null || n === "") return o;
  const a = Number(n);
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
    const n = o.firstElementChild;
    de[o.localName] = (n == null ? void 0 : n.getAttribute("lastClr")) || (n == null ? void 0 : n.getAttribute("val")) || "000000";
  }
  Object.assign(de, { tx1: de.dk1, tx2: de.dk2, bg1: de.lt1, bg2: de.lt2 });
}
function Te(e) {
  const t = (e == null ? void 0 : e.getAttribute("val")) ?? "", o = ((e == null ? void 0 : e.localName) === "schemeClr" ? de[t] : t) || "000000", n = [0, 2, 4].map((l) => parseInt(o.slice(l, l + 2), 16) / 255), a = (l, u) => N(T(e, q.drawing, l), "val", u * 1e5) / 1e5, s = (Math.min(...n) + Math.max(...n)) / 2, r = Math.max(0, Math.min(1, s * a("lumMod", 1) + a("lumOff", 0))), c = Math.min(r, 1 - r) / (Math.min(s, 1 - s) || 1);
  return { color: "#" + n.map((l) => {
    const u = Number.isFinite(l) ? r + c * (l - s) : 0;
    return Math.round(255 * Math.max(0, Math.min(1, u))).toString(16).padStart(2, "0");
  }).join(""), opacity: a("alpha", 1) };
}
function ue(e) {
  const t = T(e, q.drawing, "solidFill");
  if (!t) return null;
  const o = Array.from(t.children).find((n) => n.namespaceURI === q.drawing) ?? null;
  return Te(o);
}
function Ne(e, t, o) {
  var c;
  const n = { fill: "none", stroke: "none" };
  if (!e) return n;
  const a = ue(e);
  a && (n.fill = a.color, a.opacity < 1 && (n["fill-opacity"] = String(a.opacity)));
  const s = T(e, q.drawing, "gradFill");
  if (s) {
    const d = `ppt-gradient-${o}`, l = T(s, q.drawing, "lin"), u = N(l, "ang") / 6e4 * Math.PI / 180, k = Math.cos(u) * 0.5, b = Math.sin(u) * 0.5, x = G("linearGradient", {
      id: d,
      x1: `${50 - k * 100}%`,
      y1: `${50 - b * 100}%`,
      x2: `${50 + k * 100}%`,
      y2: `${50 + b * 100}%`
    }), m = T(s, q.drawing, "gsLst");
    for (const y of Array.from((m == null ? void 0 : m.children) ?? []).sort((v, A) => N(v, "pos") - N(A, "pos"))) {
      const v = N(y, "pos") / 1e3, A = Array.from(y.children).find((C) => C.namespaceURI === q.drawing) ?? null, $ = Te(A);
      x.append(G("stop", { offset: `${v}%`, "stop-color": $.color, "stop-opacity": $.opacity }));
    }
    t.append(x), n.fill = `url(#${d})`;
  }
  const r = T(e, q.drawing, "ln");
  if (r) {
    const d = T(r, q.drawing, "noFill"), l = U(e.parentElement, q.drawing, "lnRef"), u = ue(r) ?? (!d && l && Te(l.firstElementChild));
    if (u) {
      n.stroke = u.color, n["stroke-width"] = String(Z(N(r, "w", 9525))), n["stroke-linecap"] = r.getAttribute("cap") === "rnd" ? "round" : "butt", n["stroke-linejoin"] = "round", u.opacity < 1 && (n["stroke-opacity"] = String(u.opacity));
      const k = (c = T(r, q.drawing, "prstDash")) == null ? void 0 : c.getAttribute("val");
      if (k && k !== "solid") {
        const b = Number(n["stroke-width"]);
        n["stroke-dasharray"] = k === "sysDash" ? `${3 * b} ${b}` : `${4 * b} ${3 * b}`;
      }
    } else d && (n.stroke = "none");
  }
  return n;
}
function ot(e, t, o, n, a) {
  const s = (B, F, j) => {
    const D = a * B, H = t + a * (F - t);
    return [D, H, 2 * (1 - a) * D + a * a * (e - n), H * (1 - a) + a * (F + a * (j - F))];
  }, [r, c, d, l] = s(0.24 * e, 0.16 * o, o / 2), [u, k, b, x] = s(0.31 * e, 1.14 * o, 1.5 * o), m = Math.atan2((o - t) * (1 - a), 0.275 * e * (1 - a) + (e - n - 0.275 * e) * a), y = Math.cos(m), v = Math.sin(m), A = Math.sqrt(a), $ = n * Math.tan(Math.PI / 30), C = (d + b) / 2, L = (l + x) / 2 + $ * a, E = (o + $) * A;
  return `M0 ${t} Q${r} ${c} ${d} ${l} L${C + v * E} ${L - y * E} ${C + y * n * A} ${L + v * n * A} ${C - v * E} ${L + y * E} ${b} ${x} Q${u} ${k} 0 ${t}Z`;
}
function qt(e, t, o) {
  const n = T(T(e, q.presentation, "spPr"), q.drawing, "prstGeom"), a = (n == null ? void 0 : n.getAttribute("prst")) ?? "rect", { width: s, height: r } = t, c = Math.min(s, r), d = (u, k) => {
    var x, m;
    const b = Array.from(((x = T(n, q.drawing, "avLst")) == null ? void 0 : x.children) ?? []).find((y) => y.getAttribute("name") === u);
    return b ? Number((m = b.getAttribute("fmla")) == null ? void 0 : m.split(" ")[1]) / 1e5 : k;
  }, l = (u) => G("path", { d: u, ...o });
  if (a === "line") return G("line", { x1: 0, y1: 0, x2: s, y2: r, ...o });
  if (a === "ellipse") return G("ellipse", { cx: s / 2, cy: r / 2, rx: s / 2, ry: r / 2, ...o });
  if (a === "downArrow") {
    const u = s * (1 - d("adj1", 0.5)) / 2, k = Math.max(0, r - c * d("adj2", 0.5));
    return l(`M${u} 0 H${s - u} V${k} H${s} L${s / 2} ${r} 0 ${k} H${u}Z`);
  }
  if (a === "plus") {
    const u = c * d("adj", 0.25);
    return l(`M${u} 0H${s - u}V${u}H${s}V${r - u}H${s - u}V${r}H${u}V${r - u}H0V${u}H${u}Z`);
  }
  if (a === "swooshArrow") {
    const u = c * d("adj1", 0.25), k = c * d("adj2", 0.25), b = l(ot(s, r, u, k, 1));
    return b.setAttribute("data-swoosh", [s, r, u, k].join(" ")), b;
  }
  if (a === "round2SameRect") {
    const u = c * d("adj1", 0.16667);
    return l(`M0 ${r}V${u}A${u} ${u} 0 0 1 ${u} 0H${s - u}A${u} ${u} 0 0 1 ${s} ${u}V${r}Z`);
  }
  return G("rect", { width: s, height: r, rx: a === "roundRect" ? c * d("adj", 0.16667) : 0, ...o });
}
function Lt(e, t) {
  const o = N(e, "rot") / 6e4, n = (e == null ? void 0 : e.getAttribute("flipH")) === "1" ? -1 : 1, a = (e == null ? void 0 : e.getAttribute("flipV")) === "1" ? -1 : 1, s = t.width / 2, r = t.height / 2;
  return `translate(${t.x} ${t.y}) translate(${s} ${r}) rotate(${o}) scale(${n} ${a}) translate(${-s} ${-r})`;
}
function Ct(e, t) {
  const o = T(e, q.drawing, "chOff"), n = T(e, q.drawing, "chExt"), a = n && Z(N(n, "cx")) ? t.width / Z(N(n, "cx")) : 1, s = n && Z(N(n, "cy")) ? t.height / Z(N(n, "cy")) : 1, r = N(e, "rot") / 6e4, c = (e == null ? void 0 : e.getAttribute("flipH")) === "1" ? -1 : 1, d = (e == null ? void 0 : e.getAttribute("flipV")) === "1" ? -1 : 1, l = t.width / 2, u = t.height / 2;
  return `translate(${t.x} ${t.y}) translate(${l} ${u}) rotate(${r}) scale(${c} ${d}) translate(${-l} ${-u}) scale(${a} ${s}) translate(${-Z(N(o, "x"))} ${-Z(N(o, "y"))})`;
}
function It({ x: e, y: t, width: o, height: n }, a) {
  const s = e + o / 2, r = t + n / 2;
  return ["572", "546", "749", "570", "4", "3"].includes(a) ? "paper" : s < 390 ? "task" : r > 730 ? s < 1464 ? "request" : "agent" : s > 1464 ? "cost" : s < 761 ? r < 395 ? "early-history" : "early-selection" : r < 395 ? "late-history" : "late-selection";
}
function nt(e, t) {
  const o = T(T(e, q.drawing, "effectLst"), q.drawing, "outerShdw");
  if (!o) return "";
  const n = Z(N(o, "blurRad")) / 2, a = Z(N(o, "dist")), s = N(o, "dir"), r = s / 6e4 * Math.PI / 180, c = N(U(o, q.drawing, "alpha"), "val", 4e4) / 1e5, d = "ppt-shadow-" + [n, a, s, c].join("-").replaceAll(".", "_");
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
      dx: a * Math.cos(r),
      dy: a * Math.sin(r),
      stdDeviation: n,
      "flood-color": "#000",
      "flood-opacity": c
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
  return Array.from(t).reduce((o, n) => {
    var a;
    return o + (((a = Ot[n]) == null ? void 0 : a[e.bold ? 1 : 0]) ?? 540);
  }, 0) * e.size / 1e3;
}
function Tt(e, t) {
  const o = [[]];
  let n = 0;
  for (const a of e) {
    const s = Number.isFinite(t) ? a.value.split(new RegExp("(?<=\\s|-)", "u")) : [a.value];
    for (const r of s) {
      n && n + Me(a, r.trimEnd()) > t + 0.4 && r.trim() && (o.push([]), n = 0);
      const c = o.at(-1), d = c.at(-1);
      d && d.bold === a.bold && d.size === a.size && d.color === a.color && d.shadow === a.shadow ? d.value += r : c.push({ ...a, value: r }), n += Me(a, r);
    }
  }
  return o.filter((a) => a.length);
}
const Ft = /* @__PURE__ */ new Set([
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
function Bt(e, t, o, n, a, s) {
  var E, B, F, j;
  const r = T(e, q.presentation, "txBody");
  if (!r || !U(r, q.drawing, "t")) return;
  const c = T(r, q.drawing, "bodyPr"), d = T(r, q.drawing, "lstStyle"), l = T(d, q.drawing, "lvl1pPr") ?? T(d, q.drawing, "defPPr"), u = ((E = U(e, q.drawing, "prstGeom")) == null ? void 0 : E.getAttribute("prst")) === "ellipse", k = G("g", { class: "method-source-text", transform: `scale(${1 / a} ${1 / s})` });
  Ft.has(Number(t.dataset.sourceId)) && k.classList.add("method-display");
  const b = o.width * a, x = o.height * s, m = Z(N(c, "lIns", 91440)), y = Z(N(c, "rIns", 91440)), v = Z(N(c, "tIns", 45720)), A = (c == null ? void 0 : c.getAttribute("wrap")) === "square" ? b - m - y : 1 / 0, $ = t.dataset.sourceId === "534", C = $ || t.dataset.sourceId === "558";
  let L = v;
  for (const D of Array.from(r.children).filter((H) => H.localName === "p")) {
    const H = T(D, q.drawing, "pPr"), R = T(H, q.drawing, "defRPr") ?? T(l, q.drawing, "defRPr"), h = (H == null ? void 0 : H.getAttribute("algn")) ?? (l == null ? void 0 : l.getAttribute("algn")) ?? "l", S = $ ? 1 : N(U(T(H, q.drawing, "lnSpc"), q.drawing, "spcPct"), "val", 1e5) / 1e5, M = [[]];
    for (const i of Array.from(D.children)) {
      if (i.localName === "br") {
        M.push([]);
        continue;
      }
      const p = (B = T(i, q.drawing, "t")) == null ? void 0 : B.textContent;
      if (!p) continue;
      const f = C ? p.replace(/([a-z])-(?=[a-z])/g, "$1") : p, P = T(i, q.drawing, "rPr"), w = {
        value: f,
        size: N(P, "sz", N(R, "sz", 1880)) / 100,
        bold: ((P == null ? void 0 : P.getAttribute("b")) ?? (R == null ? void 0 : R.getAttribute("b"))) === "1",
        color: ((F = ue(P)) == null ? void 0 : F.color) ?? ((j = ue(R)) == null ? void 0 : j.color) ?? (u ? "#fff" : "#000"),
        shadow: nt(P, n)
      }, I = M.at(-1).at(-1);
      I && I.size === w.size && I.bold === w.bold && I.color === w.color && I.shadow === w.shadow ? I.value += f : M.at(-1).push(w);
    }
    for (const i of M.flatMap((p) => Tt(p, A))) {
      const p = Math.max(...i.map((g) => g.size)), f = p * 1.2 * S, P = i.reduce((g, O) => g + Me(O), 0);
      let w = h === "ctr" ? (b - P) / 2 : h === "r" ? b - y - P : m;
      const I = u ? x / 2 + p * 0.345 : L + p * (0.955 + (S - 1) * 0.72);
      for (const g of i) {
        const O = Me(g);
        if (g.value.trim()) {
          const V = G("text", {
            x: w,
            y: I,
            "font-size": g.size,
            "font-weight": g.bold ? "bold" : "normal",
            "xml:space": "preserve",
            fill: g.color,
            textLength: O,
            lengthAdjust: "spacingAndGlyphs"
          });
          g.shadow && V.setAttribute("filter", g.shadow), V.textContent = g.value, k.append(V);
        }
        w += O;
      }
      L += f;
    }
  }
  t.append(k);
}
function Ht(e, t, o, n, a) {
  var L, E, B;
  const s = U(t, q.drawing, "blip"), r = (s == null ? void 0 : s.getAttributeNS(q.relationships, "embed")) ?? ((L = t.getElementsByTagNameNS("*", "svgBlip")[0]) == null ? void 0 : L.getAttributeNS(q.relationships, "embed")), c = (E = e.relationships.get(r ?? "")) == null ? void 0 : E.split("/").at(-1);
  if (!c) throw new Error("Missing slide image " + a);
  const d = T(t, q.presentation, "spPr"), l = (B = U(d, q.drawing, "camera")) == null ? void 0 : B.getAttribute("prst"), u = G("g", { class: "method-photo" }), { width: k, height: b } = n;
  if (l === "isometricRightUp") {
    const F = Math.SQRT1_2, j = Math.sqrt(1 / 6), D = Math.sqrt(2 / 3);
    u.dataset.projection = l, u.setAttribute(
      "transform",
      `matrix(${F} ${-j} 0 ${D} ${k * (1 - F) / 2} ${(b * (1 - D) + k * j) / 2})`
    );
  }
  const x = U(t, q.drawing, "srcRect"), m = (F) => N(x, F) / 1e5, y = k / (1 - m("l") - m("r")), v = b / (1 - m("t") - m("b")), A = N(T(s, q.drawing, "alphaModFix"), "amt", 1e5) / 1e5, $ = G("image", {
    href: at + "media/" + c,
    preserveAspectRatio: "none",
    x: -y * m("l"),
    y: -v * m("t"),
    width: y,
    height: v,
    opacity: A
  });
  if (x) {
    const F = G("clipPath", { id: "ppt-crop-" + a });
    F.append(G("rect", { width: k, height: b })), e.defs.append(F), $.setAttribute("clip-path", "url(#ppt-crop-" + a + ")");
  }
  const C = Ne(d, e.defs, a);
  C.fill !== "none" && u.append(G("rect", { width: k, height: b, fill: C.fill })), u.append($), C.stroke !== "none" && u.append(G("rect", { width: k, height: b, ...C, fill: "none", class: "method-photo-edge" })), o.append(u), e.pictures.set(a, { ...n, group: o, projection: u, image: $ });
}
function jt(e, t, o, n, a) {
  const s = T(e, q.presentation, "spPr"), r = Ne(s, t.defs, a), c = U(s, q.drawing, "tailEnd");
  let d = 0;
  if ((c == null ? void 0 : c.getAttribute("type")) === "triangle") {
    d = 3 * Number(r["stroke-width"]);
    const u = G("marker", {
      id: "ppt-tip-" + a,
      markerWidth: 3,
      markerHeight: 3,
      refX: 0,
      refY: 1.5,
      orient: "auto"
    });
    u.append(G("path", { d: "M0 0L3 1.5L0 3Z", fill: r.stroke })), t.defs.append(u), r["marker-end"] = "url(#ppt-tip-" + a + ")";
  }
  const l = 1 - d / Math.max(1, Math.hypot(n.width, n.height));
  o.append(G("line", { x1: 0, y1: 0, x2: n.width * l, y2: n.height * l, ...r }));
}
function Nt(e, t, o, n) {
  var D, H, R, h;
  const a = (D = U(e, q.chart, "chart")) == null ? void 0 : D.getAttributeNS(q.relationships, "id"), s = (H = t.relationships.get(a ?? "")) == null ? void 0 : H.split("/").at(-1), r = t.charts.get(s ?? "");
  if (!r) throw new Error("Missing chart data");
  const c = U(r, q.chart, "ser"), d = Array.from(T(c, q.chart, "val").getElementsByTagNameNS(q.chart, "v"), (S) => Number(S.textContent)), l = Array.from(c.getElementsByTagNameNS(q.chart, "dPt"), (S) => {
    var M;
    return ((M = ue(T(S, q.chart, "spPr"))) == null ? void 0 : M.color) ?? "#a9cdeb";
  }), u = Math.max(...d) < 30 ? 5 : 20, k = Math.ceil(Math.max(...d) / u) * u, b = N(U(r, q.chart, "gapWidth"), "val") / 100, x = U(r, q.chart, "manualLayout"), m = (S) => N(T(x, q.chart, S), "val"), y = 33.3, v = n.height * m("y"), A = n.height * m("h"), $ = Math.min(n.width * m("w"), n.width - y - 1.8), C = $ / d.length, L = C / (1 + b), E = U(r, q.chart, "valAx"), B = U(T(E, q.chart, "majorGridlines"), q.drawing, "ln"), F = U(E, q.drawing, "defRPr"), j = N(F, "sz", 1400) / 100;
  for (let S = 0; S <= k; S += u) {
    const M = v + A * (1 - S / k);
    o.append(G("line", {
      x1: y,
      x2: y + $,
      y1: M,
      y2: M,
      stroke: ((R = ue(B)) == null ? void 0 : R.color) ?? "#d9d9d9",
      "stroke-width": Z(N(B, "w", 9525))
    }));
    const i = G("text", {
      x: y - 14,
      y: M + j * 0.32,
      "text-anchor": "end",
      fill: ((h = ue(F)) == null ? void 0 : h.color) ?? "#595959",
      "font-size": j
    });
    i.textContent = String(S), o.append(i);
  }
  d.forEach((S, M) => {
    const i = A * S / k;
    o.append(G("rect", {
      class: "method-bar",
      "data-value": S,
      fill: l[M],
      x: y + (M + 0.5) * C - L / 2,
      y: v + A - i,
      width: L,
      height: i
    }));
  });
}
function rt(e, t, o, n, a = 1, s = 1) {
  for (const r of Mt(e)) {
    const c = r.localName;
    if (!["sp", "pic", "cxnSp", "grpSp", "graphicFrame"].includes(c)) continue;
    const d = Pt(r), l = d.getAttribute("id"), u = c === "grpSp", k = Et(r, u ? "group" : c === "graphicFrame" ? "frame" : "shape"), b = At(k), x = n ?? It(b, l), m = G("g", {
      "data-source-id": l,
      "data-source-type": c,
      "data-source-name": d.getAttribute("name") || c,
      "data-region": x,
      transform: u ? Ct(k, b) : Lt(k, b)
    }), y = T(r, q.presentation, "spPr"), v = nt(y, o.defs);
    if (v && m.setAttribute("filter", v), u) {
      const A = T(k, q.drawing, "chExt");
      rt(r, m, o, x, a * b.width / Z(N(A, "cx")), s * b.height / Z(N(A, "cy")));
    } else if (c === "pic") Ht(o, r, m, b, l);
    else if (c === "graphicFrame") Nt(r, o, m, b);
    else if (c === "cxnSp") jt(r, o, m, b, l);
    else {
      const A = Ne(y, o.defs, l);
      (A.fill !== "none" || A.stroke !== "none") && m.append(qt(r, b, A)), Bt(r, m, b, o.defs, a, s);
    }
    t.append(m);
  }
}
function Vt(e) {
  const t = /* @__PURE__ */ new Map();
  for (const o of Array.from(e.getElementsByTagNameNS(q.packageRelationships, "Relationship"))) {
    const n = o.getAttribute("Id"), a = o.getAttribute("Target");
    n && a && t.set(n, a);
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
  const [t, o, n, a, s, r] = await Promise.all([
    "slides/slide1.xml",
    "slides/_rels/slide1.xml.rels",
    "presentation.xml",
    "theme/theme1.xml",
    "charts/chart1.xml",
    "charts/chart2.xml"
  ].map((v) => Dt(at + v).then(zt)));
  Rt(a);
  const c = U(n, q.presentation, "sldSz"), d = Z(N(c, "cx")), l = Z(N(c, "cy")), u = {
    relationships: Vt(o),
    pictures: /* @__PURE__ */ new Map(),
    defs: G("defs"),
    charts: /* @__PURE__ */ new Map([["chart1.xml", s], ["chart2.xml", r]])
  }, k = U(t, q.presentation, "spTree");
  if (!k || !d || !l) throw new Error("Invalid PowerPoint slide");
  e.setAttribute("viewBox", `0 0 ${d} ${l}`), e.setAttribute("width", String(d)), e.setAttribute("height", String(l));
  const b = G("g", { class: "method-slide" });
  rt(k, b, u);
  const x = G("clipPath", { id: "method-window" }), m = G("rect", { width: d, height: l });
  x.append(m), u.defs.append(x);
  const y = G("g", { "clip-path": "url(#method-window)" });
  return y.append(b), e.replaceChildren(u.defs, y), { width: d, height: l, layer: b, crop: m, pictures: u.pictures };
}
const ae = 0.55, Q = 8.85, _ = 10.25, ne = 18.55, Re = ne + 1.76, ie = 23, Ee = [["Full", 0], ["Early", ae + 0.35], ["Late", _ + 0.35], ["Cost", ne + 0.38]], Wt = `
  <div class="method-figure" id="method-figure">
    <figure class="method-reader" aria-label="SKIM framework">
      <p class="method-loading" role="status">Loading figure…</p>
      <svg class="method-scene" role="img" aria-label="From multimodal history to a compact decision state. Early and late in the task, SKIM selects images, text, actions and memories. A stable prefix, selected history and the current observation go to the agent for its next action. The charts compare input tokens and latency." focusable="false"></svg>
      <svg class="method-focus" aria-hidden="true">
        <defs><clipPath id="sc-window"><rect/></clipPath></defs>
        <use href="#sc-figure" clip-path="url(#sc-window)"/>
      </svg>
      ${et(ie, `
        <div class="chapters" role="group" aria-label="Task stage">
          ${Ee.map(([e], t) => `<button type="button" aria-pressed="${t === 0}" disabled>${e}</button>`).join("")}
        </div>`, `
        <div class="figure-stage" role="status" aria-atomic="true"><b>SKIM</b><span> · ${Ee[0][0]}</span></div>`)}
    </figure>
    <dialog class="method-dialog" aria-label="Expanded SKIM figure"></dialog>
  </div>`;
function Kt(e, t, o) {
  const n = e.layer.parentElement;
  n.id = "sc-figure";
  const a = t.querySelector("rect"), s = (i) => Math.min(1, Math.max(0, i)), r = (i, p, f) => {
    const P = s((i - p) / (f - p));
    return P * P * (3 - 2 * P);
  }, c = (i, p, f, P, w) => r(i, p, f) * (1 - r(i, P, w)), d = (i, p, f) => i + (p - i) * f, l = [], u = (i, p, f) => {
    const P = G(p, f);
    return i.append(P), P;
  }, k = u(n, "g", { "aria-hidden": "true", "pointer-events": "none" }), b = u(n, "g", { "aria-hidden": "true", "pointer-events": "none" }), x = (i, p) => {
    const f = s(p).toFixed(3);
    i.getAttribute("opacity") !== f && i.setAttribute("opacity", f);
  }, m = "#117560", y = "#c02943", v = "#226b9d", A = "#983b88", $ = (i) => 0.81 * c(i, ae, ae + 0.38, ie - 0.65, ie - 0.05), C = (i) => e.layer.querySelector('[data-source-id="' + i + '"]'), L = ([i, p, f, P], w = 0) => ({ x: i - w, y: p - w, width: f + w * 2, height: P + w * 2 });
  function E(i, p) {
    const f = u(k, "rect", { ...L(i), fill: "white" });
    l.push((P) => x(f, $(P) * (1 - p(P))));
  }
  function B(i, p, f = m, P = 3, w = 5, I = 12) {
    const g = u(b, "rect", { ...L(i, P), rx: I, fill: "none", stroke: f, "stroke-width": w });
    l.push((O) => x(g, p(O)));
  }
  function F(i, p, f, P) {
    const w = u(b, "g", { fill: P }), I = u(w, "path", { d: i, fill: "none", stroke: P, "stroke-width": 5.5, "stroke-linecap": "round", pathLength: 1, "stroke-dasharray": "1 1" }), g = u(w, "circle", { r: 8.5, stroke: "white", "stroke-width": 2.5 }), O = I.getTotalLength();
    l.push((V) => {
      const W = c(V, p - 0.04, p + 0.1, f, f + 0.32);
      if (x(w, o.matches ? 0 : W), !W || o.matches) return;
      const Y = r(V, p, f);
      I.setAttribute("stroke-dashoffset", String(1 - Y));
      const K = I.getPointAtLength(O * Y);
      g.setAttribute("cx", String(K.x)), g.setAttribute("cy", String(K.y));
    });
  }
  function j(i, p, f, P) {
    const w = e.pictures.get(String(i)), I = e.pictures.get(String(p)), g = u(b, "g", {}), O = w.projection.cloneNode(!0);
    O.querySelector("image").setAttribute("opacity", String(1));
    const V = O.querySelector(".method-photo-edge") || u(O, "rect", { fill: "none", width: w.width, height: w.height });
    V.setAttribute("stroke", m), V.setAttribute("stroke-width", String(4)), g.append(O), l.push((W) => {
      x(I.group, 1 - 0.92 * c(W, ae, ae + 0.4, P - 0.24, P));
      const Y = c(W, f - 0.22, f + 0.04, P - 0.1, P + 0.08);
      if (x(g, o.matches ? 0 : Y), !Y || o.matches) return;
      const K = r(W, f, P), z = d(w.width, I.width, K), X = d(w.height, I.height, K), te = 1 - 0.36 * Math.sin(Math.PI * K), J = d(w.x, I.x, K) + z * (1 - te) / 2, le = d(w.y, I.y, K) + X * (1 - te) / 2;
      g.setAttribute("transform", "translate(" + J + " " + le + ") scale(" + z * te / w.width + " " + X * te / w.height + ")");
    });
  }
  function D({ from: i, to: p, at: f, dest: P }, w) {
    const [I, g, O, V] = f, [W, Y, K, z] = P, X = i.map(C), te = p.map(C), J = u(b, "g", {}), le = u(J, "rect", { rx: 5, fill: "#e2f6eb", stroke: m, "stroke-width": 3 }), we = u(J, "g", {});
    X.forEach((re) => we.append(re.cloneNode(!0)));
    const he = we.getBBox(), be = Math.min(1, (O - 9) / he.width, (V - 5) / he.height), ht = (O - he.width * be) / 2 - he.x * be, mt = (V - he.height * be) / 2 - he.y * be;
    we.setAttribute("transform", "translate(" + ht + " " + mt + ") scale(" + be + ")");
    const oe = w + 0.95;
    l.push((re) => {
      const ze = c(re, w - 0.42, w - 0.17, oe + 0.07, oe + 0.39), ft = r(re, oe - 0.2, oe + 0.03), gt = c(re, w - 0.42, w - 0.17, w + 0.2, w + 0.53);
      if (X.forEach((Pe) => x(Pe, 1 - gt)), te.forEach((Pe) => x(Pe, 1 - c(re, ae, ae + 0.38, oe - 0.2, oe + 0.03))), x(J, ze), !ze) return;
      const $e = o.matches ? +(re > oe - 0.16) : r(re, w, oe), Ae = 1 - 0.19 * Math.sin($e * Math.PI), De = o.matches ? $e : r(re, oe - 0.31, oe), Ge = d(O, K, De), We = d(V, z, De), bt = d(I + O / 2, W + K / 2, $e), yt = d(g + V / 2, Y + z / 2, $e);
      J.setAttribute("transform", "translate(" + (bt - Ae * Ge / 2) + " " + (yt - Ae * We / 2) + ") scale(" + Ae + ")"), le.setAttribute("width", String(Ge)), le.setAttribute("height", String(We)), le.setAttribute("fill-opacity", String(1 - 0.9 * ft)), x(we, 1 - r(re, oe - 0.32, oe - 0.1));
    });
  }
  const H = [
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
  ], R = (i) => (p) => Math.max(i(p - ae), i(p - _)), h = (i, p) => c(i, p, p + 0.36, 8.08, 8.48);
  E([85, 90, 291, 43], (i) => 1 - r(i, ne - 0.3, ne + 0.2)), E([747, 94, 27, 44], (i) => c(i, Q, Q + 0.35, _, _ + 0.35)), E([747, 138, 26, 584], (i) => 0.12), E([88, 336, 286, 51], (i) => c(i, Q - 0.15, Q + 0.16, Q + 0.56, Q + 0.95)), E([88, 387, 286, 203], (i) => c(i, Q + 0.05, Q + 0.47, _ - 0.1, _ + 0.28)), B([91, 391, 279, 195], (i) => c(i, Q + 0.05, Q + 0.47, _ - 0.1, _ + 0.28)), E([88, 590, 286, 51], (i) => c(i, Q + 0.61, Q + 0.98, _, _ + 0.32)), F("M230 340 V382", Q - 0.13, Q + 0.39, y), F("M230 595 V637", Q + 0.87, _ + 0.11, y);
  for (const { start: i, taskY: p, x: f, w: P, center: w, images: I, records: g, skipped: O, route: V } of H) {
    const W = (z) => (X) => z(X - i), Y = W((z) => h(z, 0));
    E([88, p - 4, 286, 203], Y), B([91, p, 279, 195], Y), E([f - 1, 91, P + 1, 45], Y), E([f - 1, 136, P + 1, 259], W((z) => h(z, 0) * (1 - 0.7 * r(z, 2.2, 3.72)))), B([f, 100, P, 294], W((z) => c(z, 0, 0.36, 1.34, 1.94))), E([f - 1, 395, P + 1, 60], W((z) => c(z, 1, 1.35, 3.46, 4.1))), B([w - 97, 408, 194, 34], W((z) => c(z, 1.1, 1.43, 2.98, 3.54)), y, 2, 4, 10), E([f - 1, 455, P + 1, 269], W((z) => h(z, 1.99) * (1 - 0.36 * r(z, 5.32, 6.16)))), B([f, 457, P, 264], W((z) => c(z, 3.19, 3.57, 4.19, 4.68))), I.forEach(([z, X], te) => {
      const J = i + 1.68 + te * 0.185;
      j(z, X, J, J + 1.05);
    });
    const K = O.map(C);
    l.push((z) => {
      const X = 1 - 0.84 * c(z - i, 1.24, 1.69, 3.27, 3.9);
      K.forEach((te) => x(te, X));
    }), g.forEach((z) => D(z, i + z.delay)), F(V, i + 4.08, i + 4.95, v), F("M1466 765 H1535", i + 5.92, i + 6.42, A), F("M1626 786 V805", i + 6.6, i + 7.06, A);
  }
  E([390, 724, 1075, 34], R((i) => h(i, 4.03))), E([390, 758, 326, 95], R((i) => h(i, 3.78))), E([716, 758, 49, 95], R((i) => h(i, 4.28))), E([765, 758, 308, 95], R((i) => h(i, 4.57))), E([1073, 758, 50, 95], R((i) => h(i, 4.99))), E([1123, 758, 342, 95], R((i) => h(i, 5.17)));
  for (const [i, p, f] of [[400, 305, 3.78], [774, 289, 4.57], [1134, 317, 5.17]])
    B([i, 764, p, 62], R((P) => c(P, f, f + 0.31, f + 0.64, f + 1)), v, 2, 5, 10);
  B([391, 742, 1071, 107], R((i) => c(i, 5.56, 5.91, 6.22, 6.62)), v, 1, 4), E([1465, 736, 70, 57], R((i) => h(i, 5.84))), E([1535, 736, 189, 52], R((i) => h(i, 6.15))), E([1535, 788, 189, 15], R((i) => h(i, 6.53))), E([1535, 803, 189, 55], R((i) => h(i, 6.85))), B([1538, 744, 175, 41], R((i) => c(i, 6.12, 6.44, 6.72, 7)), A), B([1538, 806, 174, 40], R((i) => c(i, 6.86, 7.17, 8.08, 8.42)), m), E([1476, 90, 303, 81], (i) => r(i, ne, ne + 0.34)), E([1476, 443, 303, 9], (i) => r(i, ne, ne + 0.34));
  for (const [i, p, f, P] of [[175, ne, 63, 453], [456, Re, 459, 466]]) {
    E([1476, i - 4, 303, 272], (K) => r(K, p, p + 0.42)), B([1484, i, 283, 262], (K) => c(K, p, p + 0.41, p + 1.53, p + 1.9), m, 3, 4);
    const w = C(f).querySelector("[data-swoosh]"), I = C(P), [g, O, V, W] = w.getAttribute("data-swoosh").split(" ").map(Number);
    let Y = 1;
    l.push((K) => {
      const z = 1 - r(K, ae, ae + 0.38), X = K < p ? 1 : r(K, p + 0.3, p + 1.23), te = Math.max(z, r(K, p + 0.32, p + 0.52));
      x(w, te), x(I, Math.max(z, r(K, p + 1.23, p + 1.43)));
      const J = o.matches ? 1 : X;
      Y !== J && (w.setAttribute("d", ot(g, O, V, W, J)), Y = J);
    });
  }
  function S(i) {
    if (i < ae) return ["SKIM", Ee[0][0], 0];
    if (i >= ne) return ["Task cost", i < Re ? "Input Tokens" : "Wall-Clock Latency", 3];
    if (i >= Q && i < _) return ["Mid", "Task progress", -1];
    const p = i >= _, f = i - (p ? _ : ae), P = f < 1.1 ? "Full History" : f < 3.22 ? "SKIM Select" : f < 3.78 ? "SKIM Context" : f < 4.57 ? "Stable Prefix" : f < 5.17 ? "Selected History" : f < 6.12 ? "Current Observation" : f < 6.86 ? "Agent" : "Next Action";
    return [p ? "Late" : "Early", P, p ? 2 : 1];
  }
  function M(i, p) {
    if (!p) return;
    let f;
    if (i >= ne) f = [1473, i < Re ? 162 : 444, 308, 286];
    else if (i >= Q && i < _) f = [75, 378, 312, 223];
    else {
      const { x: w, w: I, start: g } = H[i >= _ ? 1 : 0], O = i - g;
      if (O < 3.86) {
        const V = o.matches ? +(O >= 2.5) : r(O, 1.55, 3.25);
        f = [w - 10, 90 + V * 324, I + 20, 322];
      } else O < 6.09 ? f = [379 + 378 * (o.matches ? +(O >= 5.16) : r(O, 4.15, 5.69)), 717, 712, 142] : f = [1464, 729, 266, 134];
    }
    const P = f.join(" ");
    if (t.getAttribute("viewBox") !== P) {
      t.setAttribute("viewBox", P);
      for (const [w, I] of Object.entries(L(f))) a.setAttribute(w, String(I));
    }
  }
  return {
    magnify: M,
    draw(i, p) {
      return l.forEach((f) => f(i)), M(i, p), S(i);
    }
  };
}
function Zt(e) {
  const t = e.querySelector("#method-figure"), o = t.querySelector("figure"), n = o.querySelector(".method-scene"), a = o.querySelector(".method-loading"), s = matchMedia("(prefers-reduced-motion: reduce)");
  Gt(n).then((r) => {
    const c = Kt(r, o.querySelector(".method-focus"), s), { play: d, seek: l, toolbar: u, showPosition: k, showPlayback: b } = tt(t), x = o.querySelectorAll(".chapters button"), m = e.querySelectorAll("[data-figure-selection]"), y = o.querySelector(".figure-stage b"), v = o.querySelector(".figure-stage span");
    let A = 0, $ = 0, C = 0, L = ie;
    const E = 0.6, B = 0.1, F = 0.99;
    let j = 0, D = !1, H = !1, R = o.clientWidth <= 710, h = !0, S = 0;
    function M() {
      const [w, I, g] = c.draw(A, R);
      k(A), y.textContent !== w && (y.textContent = w), v.textContent !== " · " + I && (v.textContent = " · " + I), S !== g && (x.forEach((O, V) => O.setAttribute("aria-pressed", String(V === g))), m.forEach((O) => O.toggleAttribute("data-active", O.dataset.figureSelection === w)), S = g);
    }
    function i(w) {
      !H || !o.isConnected || ($ && (A = Math.min(L, A + (w - $) / 1e3)), $ = w, M(), A >= L ? (L = ie, h = !1, p(!1)) : C = requestAnimationFrame(i));
    }
    function p(w) {
      cancelAnimationFrame(C), $ = 0, H = w, b(w, A >= ie), w && !document.hidden && (C = requestAnimationFrame(i));
    }
    function f(w, I, g = ie) {
      L = g, h = I, A = w, M(), p(I);
    }
    function P() {
      const I = (H ? j >= B : j >= E && D) && !document.hidden && !s.matches && e.dataset.motion !== "paused";
      p(h && I);
    }
    if (d.addEventListener("click", () => f(A >= ie ? 0 : A, !H, L)), x.forEach((w, I) => w.addEventListener("click", () => f(Ee[I][1], H && I !== 0))), m.forEach((w) => {
      const I = w.dataset.figureSelection === "Early" ? ae : _;
      w.disabled = !1, w.addEventListener("click", () => {
        f(I + 1, !0, I + 3.7), o.scrollIntoView({ block: "nearest" });
      });
    }), l.addEventListener("input", () => f(l.valueAsNumber, !1)), new ResizeObserver(([w]) => {
      R = w.contentRect.width <= 710, c.magnify(A, R);
    }).observe(o), "IntersectionObserver" in window) {
      const w = new IntersectionObserver((I) => {
        for (const g of I)
          g.target === u ? D = g.intersectionRatio >= F : j = g.intersectionRatio;
        P();
      }, { threshold: [0, B, E, F], rootMargin: "-70px 0px 0px" });
      w.observe(o), w.observe(u);
    }
    document.addEventListener("visibilitychange", P), new MutationObserver(P).observe(e, { attributes: !0, attributeFilter: ["data-motion"] }), a.hidden = !0, M();
  }).catch((r) => {
    a.textContent = "The figure could not load. Reload the page to try again.", console.error(r);
  });
}
const ve = (e) => {
  const t = Math.floor(e * 10 + 1e-3);
  return `${Math.floor(t / 600)}:${(t % 600 / 10).toFixed(1).padStart(4, "0")}`;
}, pe = matchMedia("(prefers-reduced-motion: reduce)");
function Ut(e, t, o, n) {
  if (typeof IntersectionObserver > "u") return;
  let a = !1, s = !1;
  const r = new IntersectionObserver((d) => {
    a = d.some((l) => l.isIntersecting && l.intersectionRatio >= 0.35), c();
  }, { threshold: 0.35, rootMargin: "-70px 0px 0px" });
  function c() {
    s || !a || document.hidden || e.closest("[hidden]") || o.disabled || o.getAttribute("aria-pressed") === "true" || t.some((d) => d.readyState < 1 || d.error) || pe.matches || (s = !0, r.disconnect(), n());
  }
  t.forEach((d) => {
    d.addEventListener("loadedmetadata", c), d.addEventListener("play", () => {
      s = !0, r.disconnect();
    }, { once: !0 });
  }), document.addEventListener("visibilitychange", c), pe.addEventListener("change", c), r.observe(t[0]);
}
const Yt = `
  <div class="replay-video-retry" data-video-retry hidden>
    <p class="replay-note" role="status">A recording could not load.</p>
    <button class="button" type="button">Reload video</button>
  </div>`;
function _t(e, t, o) {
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
    for (const r of t.filter((c) => c.error)) {
      const c = new URL(r.src);
      c.searchParams.set("reload", s), r.preload = "metadata", r.src = c.href;
    }
    a();
  }), a();
}
const ge = 25;
function Qt(e, t, o) {
  const n = e.querySelector(".experiment-media"), a = [...n.querySelectorAll("video")], s = e.querySelector(".replay-play"), r = e.querySelector(".replay-scrub input"), c = e.querySelector(".replay-scrub output"), d = e.querySelector("[data-playback-error]"), l = a.map((h) => h.parentElement.querySelector(".clip-end")), u = a.map((h) => h.parentElement.querySelector(".recording-speed"));
  let k = a.map(() => 0), b = 1, x = 0, m = !1, y = !1, v = !0, A = !1, $ = 0;
  function C(h) {
    return k[h] > 0 && a[h].currentTime >= k[h] - 1e-3;
  }
  function L() {
    const h = k[x], S = Math.min(h, a[x].currentTime), M = k.map((p) => Math.min(p, S));
    r.value = String(S / b), c.value = `${ve(S / b)} / ${ve(ge)}`, r.setAttribute("aria-valuetext", c.value);
    const i = C(x);
    s.setAttribute("aria-pressed", String(m)), s.setAttribute("aria-label", m ? "暂停" : i ? "重新播放" : "播放"), l.forEach((p, f) => {
      p.hidden = !C(f), u[f].hidden = !p.hidden;
    }), t(M);
  }
  function E(h = !1) {
    v = h, $++, m = y = !1, a.forEach((S) => S.pause()), L();
  }
  function B(h) {
    a.forEach((S, M) => {
      S.currentTime = Math.min(h, k[M]);
    }), L();
  }
  async function F() {
    if (s.disabled || m || e.hidden) return;
    v = !0, C(x) && B(0), d.hidden = !0;
    const h = ++$;
    m = !0, L();
    try {
      await Promise.all(a.map((S, M) => C(M) ? void 0 : S.play()));
    } catch {
      if ($ !== h) return;
      E(), d.textContent = "Playback could not start. Try playing again.", d.hidden = !1;
    }
  }
  function j(h) {
    s.disabled = r.disabled = !h;
  }
  function D() {
    if (!a.some((h) => h.readyState < 1 || h.error)) {
      if (k = a.map((h) => h.duration), o.some((h, S) => Math.abs(h - k[S]) >= 0.05)) {
        d.textContent = "The recording lengths do not match the timing data.", d.hidden = !1;
        return;
      }
      x = k.indexOf(Math.max(...k)), b = k[x] / ge, a.forEach((h) => {
        h.defaultPlaybackRate = h.playbackRate = b;
      }), r.max = String(ge), j(!0), L(), R();
    }
  }
  a.forEach((h, S) => {
    h.addEventListener("loadedmetadata", D), h.addEventListener("timeupdate", () => {
      !m || S !== x || h.seeking || (a.forEach((M, i) => {
        if (S === i || M.seeking) return;
        const p = Math.min(k[i], h.currentTime);
        p >= k[i] && !M.paused && M.pause(), (Math.abs(M.currentTime - p) > 0.1 * b || p === k[i] && !C(i)) && (M.currentTime = p);
      }), L());
    }), h.addEventListener("ended", () => {
      S === x && h.ended && m ? E() : L();
    });
  });
  function H() {
    const h = n.getBoundingClientRect();
    (h.top < 70 || h.bottom > innerHeight) && n.scrollIntoView({ block: "start", behavior: "instant" }), F();
  }
  s.addEventListener("click", () => m ? E() : H()), r.addEventListener("input", () => {
    const h = r.valueAsNumber;
    m && (E(), y = !0), v = !1, B(h * b);
  }), r.addEventListener("change", () => {
    y && !C(x) && F(), y = !1;
  }), _t(e, a, () => {
    E(), j(!1), d.hidden = !0;
  });
  function R() {
    A && !document.hidden && v && !pe.matches && F();
  }
  return typeof IntersectionObserver < "u" && new IntersectionObserver(() => {
    const S = n.getBoundingClientRect(), M = Math.min(innerHeight, S.bottom) - Math.max(70, S.top);
    A = S.height > 0 && M >= 0.35 * S.height, M < 0.1 * S.height && m ? E(!0) : R();
  }, { threshold: [0, 0.1, 0.35], rootMargin: "-70px 0px 0px" }).observe(n), document.addEventListener("visibilitychange", () => {
    document.hidden && m ? E(!0) : R();
  }), pe.addEventListener("change", () => {
    m && pe.matches ? E(!0) : R();
  }), j(!1), D(), () => {
    (m || y) && E(!0);
  };
}
const qe = {
  input: "Input tokens",
  cached: "Cached tokens",
  latency: "Request Latency"
}, Fe = [
  { name: "Full History", color: "var(--full)" },
  { name: "SKIM-Zero", color: "var(--skim)" }
], Xt = { time: 0, requests: 0, input: 0, cached: 0, latency: 0 };
function Be(e, t) {
  return `${t < e ? "−" : t > e ? "+" : ""}${(Math.abs(t - e) / e * 100).toFixed(1)}%`;
}
function st(e, t, o, n) {
  return `Final ${Be(e, t)} Time ${Be(o, n)}`;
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
    const r = t[s - 1], c = t[s];
    return s ? s === t.length ? r : r * c > 0 ? 2 * r * c / (r + c) : 0 : c;
  });
  let n = `M${e[0].x} ${e[0].y}`;
  for (let a = 1; a < e.length; a++) {
    const s = e[a - 1], r = e[a], c = (r.x - s.x) / 3;
    n += `C${s.x + c} ${s.y + c * o[a - 1]} ${r.x - c} ${r.y - c * o[a]} ${r.x} ${r.y}`;
  }
  return n;
}
function oa(e, t, o, n = "real") {
  const a = n === "simulation", s = Math.max(...t.map((v) => v.cuts.length)), r = t.map(({ cuts: v, points: A }) => v.map(($) => Jt(A, $))), [c, d] = t.map((v) => v.cuts.at(-1)), l = e.closest(".experiment-panel").id;
  e.innerHTML = `
    <div class="robot-plot-head">
      ${a ? `
        <div role="group" aria-label="Chart metric">
          ${Object.entries(qe).map(([v, A]) => `<button type="button" data-log-metric="${v}" aria-pressed="${v === "input"}">${A}</button>`).join("")}
        </div>` : `<strong>${qe.input}</strong>`}
      <span data-difference hidden></span>
    </div>
    <svg role="img"></svg>
    <div class="robot-axis">Task progress · ${o === "Steps" ? "steps completed" : "objects handled"}</div>`;
  const u = e.querySelector("svg"), k = e.querySelector("[data-difference]"), b = [...e.querySelectorAll("button")];
  let x = "input", m = [0, 0];
  function y() {
    const v = u.clientWidth;
    if (!v) return;
    const A = v < 455, $ = A ? 37 : 46, C = v - 12, L = u.clientHeight - 25, E = r.map((g) => [0, ...g.map((O) => O[x])]), B = Math.max(...E.map((g) => g.at(-1))), F = a ? x === "latency" ? 10 : 1e4 : x === "latency" ? 60 : 1e5, j = Math.max(1, Math.ceil(B / (3 * F))) * 3 * F, D = (g) => $ + g / s * (C - $), H = (g) => L - g / j * (L - 25), R = (g) => x !== "latency" ? (a && g < 1e6 ? ea : ta).format(g) : !a && g >= 60 ? `${+(g / 60).toFixed(1)}m` : `${+g.toFixed(1)}s`, h = (g, O, V, W = "middle") => `<text x="${g}" y="${O}" text-anchor="${W}">${V}</text>`;
    let S = "";
    for (let g = 0; g <= 3; g++) {
      const O = g * j / 3;
      S += `<path d="M${$} ${H(O)}H${C}" stroke="var(--line)" opacity="${g ? 0.55 : 1}"/>`, S += h($ - 6, H(O) + 4, R(O), "end");
    }
    const M = A && s > (a ? 9 : 6) ? s === 12 ? 2 : 3 : 1;
    for (let g = 0; g <= s; g++)
      g !== s && g % M || (S += h(D(g), L + 18, String(g)));
    const i = Math.min(...m), [p, f] = E.map((g) => g[i]);
    k.hidden = p === 0 || !a && i < s, k.textContent = k.hidden ? "" : a ? `${Be(p, f)} at step ${i}` : st(p, f, c, d), !a && p > 0 && (S += `<path d="M${D(i)} ${H(p)}V${H(f)}" stroke="var(--muted)" stroke-dasharray="3 3"/>`);
    const P = E.map((g, O) => {
      const { color: V } = t[O], W = m[O], Y = g.slice(0, W + 1).map((J, le) => ({ x: D(le), y: H(J) })), K = aa(Y), z = `${l}-wash-${O}`;
      S += `<defs><linearGradient id="${z}" x2="0" y2="1"><stop stop-color="${V}" stop-opacity=".1"/><stop offset="1" stop-color="${V}" stop-opacity="0"/></linearGradient></defs>
        <path d="${K}V${L}H${$}Z" fill="url(#${z})"/>
        <path d="${K}" stroke="${V}" stroke-width="2.6" fill="none" stroke-linecap="round"/>`, i && i < W && (S += `<circle cx="${D(i)}" cy="${H(g[i])}" r="3" fill="var(--tile)" stroke="${V}" stroke-width="2"/>`);
      const X = A ? 120 : 144, te = Y[W].x > C - X;
      return { ...Y[W], text: `${Fe[O].name}  ${R(g[W])}`, color: V, labelWidth: X, alignRight: te };
    }), w = P.map((g, O) => {
      const V = H(E[1 - O][i]);
      if (g.x > P[1 - O].x || g.y <= V) return g.y - 11;
      if (a && g.alignRight) {
        const W = Math.max(0, Math.floor((g.x - g.labelWidth - $) * s / (C - $)));
        return Math.min(L - 5, H(E[O][W]) + 18);
      }
      return g.alignRight && g.y + 20 < L ? Math.min(g.y + (A ? 36 : 27), L - 4) : g.y + 20 < L ? g.y + 17 : V - 11;
    }), I = P[1].y >= P[0].y ? 1 : 0;
    Math.abs(P[0].x - P[1].x) < 160 && Math.abs(w[0] - w[1]) < 17 && (w[1 - I] = Math.max(12, w[I] - 17), w[I] = Math.max(w[I], w[1 - I] + 17)), P.forEach((g, O) => {
      const { alignRight: V } = g;
      S += `<circle cx="${g.x}" cy="${g.y}" r="4.5" fill="${g.color}" stroke="var(--tile)" stroke-width="1.5"/>
        <g fill="${g.color}" font-weight="650">${h(g.x + (V ? -5 : 5), w[O], g.text, V ? "end" : "start")}</g>`;
    }), u.innerHTML = S, u.setAttribute("aria-label", `${qe[x]} · ${P.map((g) => g.text).join(", ")}`);
  }
  return b.forEach((v) => v.addEventListener("click", () => {
    x = v.dataset.logMetric, b.forEach((A) => A.setAttribute("aria-pressed", String(A === v))), y();
  })), new ResizeObserver(y).observe(u), (v) => {
    v.every((A, $) => A === m[$]) || (m = v, y());
  };
}
const na = "Clear Workspace", ra = [993.3, 2986.9], sa = 50, Le = {
  title: na,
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
  { ...Fe[0], file: "full", index: 1 },
  { ...Fe[1], file: "skim", index: 0 }
];
function ya(e, t) {
  const { folder: o, title: n, robot: a, seconds: s, rate: r, cuts: c, unit: d } = ke[t], l = `./assets/replays/complete/${o}/`, u = ba.map(($) => ({ ...$, duration: s[$.index], cuts: c[$.index] })), k = Math.round(Math.max(...s) / ge), b = c[0].length;
  e.innerHTML = `
    <h3 class="robot-title" id="${t}-title"><span>${a}</span> ${n}${o === "handoff" || o === "packing" ? " (Hard)" : ""}</h3>
    <div class="real-replay-videos experiment-media" data-robot="${a}">
      ${u.map(({ name: $, file: C, color: L, duration: E }) => `
        <figure class="replay-frame" style="--run-color:${L}" ${C === "full" ? `id="${t}-full"` : ""}>
          <div class="robot-flags">
            <strong>${$}</strong>
            <span class="recording-speed">${k}×</span>
            <span class="clip-end" hidden>✓ Done</span>
          </div>
          <video muted playsinline preload="metadata" poster="${l}${C === "full" ? "full-" : ""}cover.webp"
            aria-label="${$} · ${n} · ${k}×" src="${l}${C}.mp4?v=${r}x"></video>
          <figcaption>
            <small>${d}</small><b data-progress>0 / ${b}</b>
            <span class="robot-progress" aria-hidden="true">${"<i></i>".repeat(b)}</span>
            <small>Time</small><output aria-live="off" data-original-time aria-label="Camera time of ${Ke(E)}">0:00</output>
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
  const x = [...e.querySelectorAll("figure")].map(($) => ({
    video: $.querySelector("video"),
    time: $.querySelector("[data-original-time]"),
    progress: $.querySelector("[data-progress]"),
    bars: [...$.querySelectorAll(".robot-progress i")]
  }));
  let m, y = [0, 0];
  const v = Qt(e, ($) => {
    y = u.map(({ duration: C, cuts: L }, E) => {
      const B = x[E], F = $[E] >= B.video.duration - 1e-3 ? C : Math.min(C, $[E] * r);
      B.time.value = Ke(F);
      const j = L.filter((D) => D <= F).length;
      return B.progress.textContent = `${j} / ${b}`, B.bars.forEach((D, H) => D.classList.toggle("filled", H < j)), j;
    }), m == null || m(y);
  }, u.map(($) => $.duration / r)), A = e.querySelector(".robot-log");
  return fetch(l + "request-log.json").then(async ($) => {
    if (!$.ok) throw new Error("Request log unavailable");
    const C = await $.json();
    m = oa(A, u.map((L) => ({ ...L, points: C[L.index].points })), d), m(y);
  }).catch(() => {
    A.innerHTML = '<p role="status">The request log could not load. Refresh the page to retry.</p>';
  }), v;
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
], se = 10, ka = va, ye = [{ key: "full", name: "Full History", color: "var(--full)" }, { key: "nc", name: "SKIM-Zero", color: "var(--skim)" }], Ue = new URL(import.meta.url).searchParams.get("v"), Oe = (e, t) => `./assets/realtime/${e}/${t}${Ue ? "?v=" + encodeURIComponent(Ue) : ""}`, wa = (e) => e === 0 ? "0" : e >= 1e6 ? `${(e / 1e6).toFixed(2)}M` : `${Math.round(e / 1e3)}k`, $a = (e) => `${Math.floor(e / 60)}:${String(Math.floor(e % 60)).padStart(2, "0")}`, xa = `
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
        <input id="simulation-time" type="range" min="0" max="${se}" step="0.05" value="0" aria-label="Playback progress" disabled>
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
  const t = [...e.querySelectorAll(".realtime-pair video")], o = [...e.querySelectorAll(".realtime-pair figure")], n = o.map((R, h) => {
    const S = R.querySelector("canvas"), M = S.getContext("2d"), i = t[h];
    return i.addEventListener("timeupdate", () => {
      !pe.matches && i.readyState >= HTMLMediaElement.HAVE_CURRENT_DATA && (M == null || M.drawImage(i, 0, 0, S.width, S.height));
    }), (p) => {
      M == null || M.clearRect(0, 0, S.width, S.height), S.style.backgroundImage = `url("${p}")`;
    };
  }), a = e.querySelector(".replay-play"), s = e.querySelector(".replay-scrub input"), r = e.querySelector("[data-progress]"), c = [...e.querySelectorAll("[data-speed]")], d = [...e.querySelectorAll("[data-state]")], l = e.querySelectorAll("[data-bar]"), u = e.querySelectorAll("[data-value]"), k = e.querySelector("[data-final]"), b = /* @__PURE__ */ new Map();
  let x, m, y = 0, v = !1, A = 0, $ = 0;
  const C = (R) => (b.has(R) || b.set(R, fetch(Oe(R, "timeline.json")).then((h) => {
    if (!h.ok) throw new Error("Could not load the episode timing.");
    return h.json();
  })), b.get(R));
  function L(R, h) {
    R.forEach((S, M) => {
      l[M].style.width = `${Math.min(100, S / h * 100)}%`, u[M].value = wa(S);
    });
  }
  function E() {
    if (s.value = String(y), r.value = `${ve(y)} / ${ve(se)}`, a.setAttribute("aria-pressed", String(v)), a.setAttribute("aria-label", v ? "Pause" : y >= se ? "Replay" : "Play"), !m) return;
    const R = Math.max(m.full.time, m.nc.time), h = y / se * R;
    k.hidden = y < se;
    const S = ye.map((p) => m[p.key]), M = S.map((p) => {
      if (h >= p.time) return { tokens: p.tokens, time: p.time, requests: p.requests };
      const f = p.reqs.filter((P) => P[0] <= h);
      return { tokens: f.reduce((P, w) => P + w[1], 0), time: h, requests: f.length };
    }), i = S.map((p) => h < p.time && p.acts.some(([f, P]) => h >= f && h <= P));
    S.forEach((p, f) => {
      const P = h >= p.time;
      d[f].textContent = i[f] ? "Acting" : "Thinking", d[f].classList.toggle("is-acting", i[f]), d[f].hidden = P, c[f].hidden = P, o[f].querySelector(".clip-end").hidden = !P, o[f].querySelector("[data-clock]").textContent = $a(M[f].time);
      const w = P ? p.requests : Math.min(p.requests, M[f].requests + 1);
      o[f].querySelector("[data-request-now]").textContent = `${w} / ${p.requests}`;
      const I = o[f].querySelectorAll("[data-progress-bar] i");
      I.forEach((g, O) => g.classList.toggle("filled", (O + 1) / I.length <= M[f].requests / p.requests + 1e-9)), o[f].classList.toggle("is-done", P);
    }), L([M[0].tokens, M[1].tokens], m.full.tokens);
  }
  function B() {
    if (!v) return;
    y = t[0].currentTime;
    const R = t[1];
    !R.seeking && Math.abs(y - R.currentTime) > 0.08 && (R.currentTime = y), E(), A = requestAnimationFrame(B);
  }
  function F() {
    $++, v = !1, cancelAnimationFrame(A), t.forEach((R) => R.pause());
  }
  function j(R) {
    F(), y = Math.max(0, Math.min(R, se)), t.forEach((h) => {
      h.readyState && (h.currentTime = y);
    }), E();
  }
  async function D() {
    if (v) {
      j(t[0].currentTime);
      return;
    }
    if (!m) return;
    j(y >= se ? 0 : y);
    const R = $;
    v = !0, E();
    try {
      await Promise.all(t.map((h) => h.play())), R === $ && (A = requestAnimationFrame(B));
    } catch {
      R === $ && (F(), E());
    }
  }
  async function H(R, h) {
    F(), x = R, k.hidden = !0, k.textContent = st(...R.tokens, ...R.time), L([0, 0], R.tokens[0]), a.disabled = s.disabled = !0, m = void 0, y = 0, E(), t.forEach((i, p) => {
      i.poster = Oe(R.id, p ? "nc-cover.webp" : "cover.webp"), n[p](i.poster), i.src = Oe(R.id, ye[p].key + "-uniform.mp4");
    });
    const S = await C(R.id);
    if (x !== R) return;
    m = S;
    const M = Math.max(S.full.time, S.nc.time) / se;
    ye.forEach((i, p) => {
      c[p].textContent = `${M.toFixed(1)}×`;
      const f = Math.min(S[i.key].requests, 40);
      o[p].querySelector("[data-progress-bar]").innerHTML = "<i></i>".repeat(f);
    }), E(), await Promise.all(t.map((i) => i.readyState ? null : new Promise((p) => i.addEventListener("loadedmetadata", p, { once: !0 })))), x === R && (a.disabled = s.disabled = !1, E(), h && !pe.matches && D());
  }
  return a.addEventListener("click", () => {
    D();
  }), s.addEventListener("input", () => j(s.valueAsNumber)), t[0].addEventListener("ended", () => {
    v && t[0].ended && j(se);
  }), document.addEventListener("visibilitychange", () => {
    document.hidden && v && j(t[0].currentTime);
  }), Ut(e, t, a, D), {
    select: (R, h) => {
      R !== x && H(R, h);
    },
    stop: () => {
      v && j(t[0].currentTime);
    }
  };
}
const He = Object.keys(ke).map((e) => ({
  id: e,
  kind: "Real robot",
  label: ke[e].title
})), ce = [
  "libero-aap-6",
  "libero-po-4",
  "libero-cap-4",
  // Moka pots, butter, bottle
  "robocasa-cap-5",
  "robocasa-po-1",
  "robocasa-aap-5"
  // Fridge, toaster oven, sink
].map((e) => ka.find((t) => t.id === e)), Ma = ["Policy Orchestration", "Agent-as-Policy", "Code-as-Policy"], Ea = [...new Set(ce.map((e) => e.benchmark))], Ye = {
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
  return ((o = e.map(({ id: n }, a) => ({ id: n, index: a })).sort((n, a) => a.id.length - n.id.length).find(({ id: n }) => t === n || t.startsWith(`${n}-`))) == null ? void 0 : o.index) ?? -1;
}
function Pa(e) {
  return e.map(({ id: t, label: o }, n) => `<div class="experiment-panel" id="${t}" role="tabpanel" aria-labelledby="${t}-tab"${n ? " hidden" : ""} tabindex="0">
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
        ${He.map(({ id: e, label: t }, o) => `
          <button id="${e}-tab" type="button" role="tab" aria-controls="${e}" aria-label="${t}" aria-selected="${o === 0}" tabindex="${o === 0 ? 0 : -1}">
            <img src="./assets/replays/complete/${ke[e].folder}/cover.webp" alt="" loading="lazy" decoding="async">
            <span>${t}</span><span>${ke[e].short}</span>
          </button>`).join("")}
      </div>
      ${Pa(He)}
    </div>`;
function qa(e, t) {
  const o = t.map(({ id: l }) => e.querySelector(`#${l}-tab`)), n = t.map(({ id: l }) => e.querySelector(`#${l}`)), a = n.map(() => {
  }), s = n.map(() => !1);
  let r = 0;
  function c(l) {
    s[l] || (s[l] = !0, a[l] = ya(n[l], t[l].id));
  }
  const d = ct(o, n, (l) => {
    var u;
    l !== r && ((u = a[r]) == null || u.call(a)), r = l, c(l);
  });
  return (l, u = !1) => {
    const k = Aa(t, l);
    k >= 0 ? d(k) : u && d(0);
  };
}
function it(e) {
  const t = ce.find((n) => n.id === e);
  if (t) return t;
  const o = e.startsWith("libero") ? "LIBERO-PRO" : e.startsWith("robocasa") ? "RoboCasa365" : "";
  return ce.find((n) => n.benchmark === o);
}
function La(e) {
  const t = e.querySelectorAll('[data-simulation="benchmark"] button'), o = e.querySelectorAll('[data-simulation="paradigm"] button'), n = e.querySelector("#simulation-instruction"), a = Sa(e.querySelector("#simulation-realtime"));
  let s = ce[0];
  function r(c, d) {
    s = c, t.forEach((l) => l.setAttribute("aria-pressed", String(l.value === s.benchmark))), o.forEach((l) => l.setAttribute("aria-pressed", String(l.value === s.paradigm))), n.textContent = s.instruction, a.select(s, d);
  }
  return t.forEach((c) => c.addEventListener("click", () => {
    c.value !== s.benchmark && r(ce.find((d) => d.benchmark === c.value), !0);
  })), o.forEach((c) => c.addEventListener("click", () => {
    r(ce.find((d) => d.benchmark === s.benchmark && d.paradigm === c.value), !0);
  })), (c, d = !1) => {
    const l = it(c);
    l ? r(l, !1) : d && r(ce[0], !1);
  };
}
function ct(e, t, o) {
  function n(a) {
    t.forEach((s, r) => {
      s.hidden = r !== a;
    }), e.forEach((s, r) => {
      s.setAttribute("aria-selected", String(r === a)), s.tabIndex = r === a ? 0 : -1;
    }), o == null || o(a);
  }
  return e.forEach((a, s) => {
    function r(c) {
      n(c), history.replaceState(null, "", `#${t[c].id}`);
    }
    a.addEventListener("click", () => r(s)), a.addEventListener("keydown", (c) => {
      const d = c.key;
      if (!["ArrowRight", "ArrowLeft", "Home", "End"].includes(d)) return;
      c.preventDefault();
      const l = d === "Home" ? 0 : d === "End" ? e.length - 1 : (s + (d === "ArrowRight" ? 1 : -1) + e.length) % e.length;
      r(l), e[l].focus({ preventScroll: !0 });
    });
  }), n;
}
function Ca(e) {
  const t = qa(e, He), o = La(e);
  function n(a, s = !1) {
    const r = Object.keys(Ye).find((d) => a === d || a.startsWith(d + "-")), c = !r && !ce.some((d) => d.id === a) && it(a);
    if (r || c) {
      a = r ? Ye[r] : a;
      const d = r ? a : "simulation-tasks";
      history.replaceState(null, "", "#" + d);
      const l = document.getElementById(d);
      requestAnimationFrame(() => l == null ? void 0 : l.scrollIntoView({ behavior: "instant" }));
    }
    t(a, s), o(a, s);
  }
  return n(location.hash.slice(1), !0), n;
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
function dt([e, t, o], n) {
  return o ?? (n ? t - e : (t - e) / e * 100);
}
function Ta(e, t) {
  const [o, n] = e, a = t === 0, s = dt(e, a), r = a ? n - o : o - n, c = r === 0 ? " is-tie" : "", d = s < 0 ? "−" : "+", l = s === 0 ? "" : `${d}${Math.abs(s).toFixed(2)}${a ? " pp" : "%"}`, u = (k, b) => b ? `<strong>${k.toFixed(2)}</strong>` : k.toFixed(2);
  return [
    `<td class="result-full${c}">${u(o, r < 0)}</td>`,
    `<td class="result-skim${r > 0 ? " is-win" : c}">${u(n, r > 0)}<span class="result-change${r < 0 ? " is-worse" : ""}">${l}</span></td>`
  ];
}
function _e({ id: e, group: t, label: o, unit: n, groups: a }, s) {
  const r = ["Success Rate (%) ↑", `Input Tokens (${n}) ↓`, "Latency (s) ↓"], c = s ? `
    <tr><th scope="col">Method</th>
      <th scope="col">Success Rate<br>(%) ↑</th><th scope="col">Input Tokens<br>(${n}) ↓</th><th scope="col">Latency<br>(s) ↓</th></tr>` : `
    <tr><th scope="col" rowspan="2">${t}</th><th scope="col" rowspan="2">${o}</th>
      ${r.map((l) => `<th scope="colgroup" colspan="2">${l}</th>`).join("")}</tr>
    <tr>${r.map(() => '<th scope="col" class="result-full">Full History</th><th scope="col" class="result-skim">SKIM-Zero</th>').join("")}</tr>`, d = a.map(({ name: l, benchmark: u, results: k }, b) => {
    var v;
    const x = u !== ((v = a[b - 1]) == null ? void 0 : v.benchmark) ? u : "", m = k.map(([A, ...$], C) => {
      const L = $.map(Ta);
      return s ? `<tbody>
          <tr class="result-task"><th scope="rowgroup" colspan="4">${l} — ${A}</th></tr>
          <tr><th scope="row" class="result-full">Full History</th>${L.map((E) => E[0]).join("")}</tr>
          <tr><th scope="row" class="result-skim">SKIM-Zero</th>${L.map((E) => E[1]).join("")}</tr>
        </tbody>` : `<tr>
        ${C ? "" : `<th scope="rowgroup" rowspan="${k.length}">${l}</th>`}
        <th scope="row">${A}</th>${L.flat().join("")}</tr>`;
    }).join("");
    return (x ? `<tbody class="result-band"><tr><th colspan="${s ? 4 : 8}">${x}</th></tr></tbody>` : "") + (s ? m : `<tbody>${m}</tbody>`);
  }).join("");
  return `<table class="result-table ${s ? "compact" : "wide"}" aria-labelledby="${e}-title">
    ${s ? "" : `<colgroup><col><col></colgroup>${r.map(() => '<colgroup><col class="result-full"><col></colgroup>').join("")}`}
    <thead>${c}</thead>${d}
  </table>`;
}
function Fa({ title: e, summary: t }) {
  const o = t.results;
  function n(a) {
    const s = a === 1, c = o.reduce((l, u) => l + dt(u[a], s), 0) / o.length;
    return `${c < 0 ? "−" : c > 0 ? "+" : ""}${Math.abs(c).toFixed(1)}${s ? " pp" : "%"}`;
  }
  return `<div class="result-summary">
    <h3>${e} <span>${t.name}</span></h3>
    <dl class="evaluation-metrics">
      <div><dt>Success Rate</dt><dd>${n(1)}</dd></div>
      <div><dt>Input Tokens</dt><dd>${n(2)}</dd></div>
      <div><dt>Wall-Clock Latency</dt><dd>${n(3)}</dd></div>
    </dl>
  </div>`;
}
const Ba = `
  <header class="section-head evaluation">
    <h2 id="experiments-title">Experiments</h2>
    <p class="section-intro">
      We compare <strong class="evaluation-full">Full History</strong> and <strong class="evaluation-skim">SKIM-Zero</strong> using frozen embodied agents across three paradigms.
      In simulation, we evaluate four LIBERO-PRO suites (Object, Spatial, Goal, and LIBERO-10) and two RoboCasa365 suites (Atomic and Composite-seen).
      We also conduct paired trials across six real-world task settings on Dual-Franka, YAM, and AGIBOT G2.
    </p>
  </header>
  <section class="results-view" id="results" aria-label="Experiment results">
    ${xe.map(Fa).join("")}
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
function Ha(e) {
  const t = [...e.querySelectorAll('#results [role="tab"]')], o = [...e.querySelectorAll('#results [role="tabpanel"]')], n = ct(t, o);
  return (a) => {
    const s = xe.findIndex(({ id: r }) => a === r || a === r + "-panel" || a === r + "-title");
    s >= 0 && n(s);
  };
}
const Ve = (e, t = 0, o = 1) => Math.max(t, Math.min(o, e)), ja = (e) => {
  const t = Ve(e);
  return t * t * (3 - 2 * t);
};
function Na(e) {
  var k;
  const t = matchMedia("(prefers-reduced-motion: reduce)"), o = /* @__PURE__ */ new Map();
  let n = 0, a = 0, s = 0;
  function r(b) {
    n = 0;
    const x = a ? Math.min(0.08, (b - a) / 1e3) : 0;
    if (a && b - a < 32 && !c()) {
      n = requestAnimationFrame(r);
      return;
    }
    a = b, c() || (s += x), o.forEach((m) => {
      m.visible && m.draw(s, c() ? 0 : x);
    }), !c() && [...o.values()].some((m) => m.visible) && (n = requestAnimationFrame(r));
  }
  function c() {
    return t.matches || document.hidden || !u;
  }
  function d() {
    n || (a = 0, n = requestAnimationFrame(r));
  }
  function l() {
    e.dataset.motion = c() ? "paused" : "running", d();
  }
  const u = typeof IntersectionObserver > "u" ? null : new IntersectionObserver((b) => {
    b.forEach((x) => {
      const m = o.get(x.target);
      m && (m.visible = x.isIntersecting);
    }), d();
  }, { rootMargin: "60px 0px" });
  return (k = t.addEventListener) == null || k.call(t, "change", l), document.addEventListener("visibilitychange", l), l(), {
    get reduced() {
      return t.matches || !u;
    },
    get paused() {
      return c();
    },
    refresh: d,
    watch(b, x) {
      o.set(b, { draw: x, visible: !u }), u == null || u.observe(b), x(s, 0);
    }
  };
}
function Va(e, t) {
  const o = (n) => {
    const a = Math.sin(n * 127.1 + 311.7) * 43758.5453;
    return a - Math.floor(a);
  };
  e.querySelectorAll("#context .section-head").forEach((n) => {
    const a = document.createElement("canvas");
    a.width = 360, a.height = 240, a.className = "particle-glyph", a.setAttribute("aria-hidden", "true"), n.append(a), n.classList.add("has-glyph");
    const s = document.createElement("canvas");
    s.width = 60, s.height = 40;
    const r = s.getContext("2d");
    r.strokeStyle = "#fff", r.fillStyle = "#fff", r.lineWidth = 2, [10, 23, 36, 49].forEach((m, y) => r.fillRect(m, 32 - (y + 1) * 6, 6, (y + 1) * 6)), r.fillRect(7, 34, 50, 1);
    const c = r.getImageData(0, 0, 60, 40).data, d = [];
    for (let m = 0; m < 40; m++) for (let y = 0; y < 60; y++) {
      if (c[(m * 60 + y) * 4 + 3] < 100) continue;
      const v = m * 60 + y, A = Math.sqrt(-2 * Math.log(Math.max(1e-4, o(v + 1)))) * 90, $ = o(v + 2) * Math.PI * 2;
      d.push({ x: y * 6, y: m * 6, x0: 180 + Math.cos($) * A, y0: 120 + Math.sin($) * A, delay: o(v + 3) * 0.24 });
    }
    const l = a.getContext("2d"), u = getComputedStyle(n), k = u.getPropertyValue("--ink").trim(), b = u.getPropertyValue("--signal").trim();
    let x = 0;
    t.watch(n, (m, y) => {
      const v = a.getBoundingClientRect().top, A = t.reduced ? 1 : Ve((innerHeight * 0.95 - v) / Math.max(1, innerHeight * 0.6));
      x += (A - x) * (y ? 1 - Math.exp(-y / 0.14) : 1), l.clearRect(0, 0, 360, 240), l.fillStyle = k;
      for (let $ = 0; $ < 180; $++) {
        const C = o($ + Math.floor(m * 2) * 53);
        C < 0.65 || (l.globalAlpha = (0.08 + C * 0.1) * (1 - x * 0.6), l.fillRect(Math.floor(o($) * 60) * 6, Math.floor(o($ + 9) * 40) * 6, 3, 3));
      }
      d.forEach(($, C) => {
        const L = ja((x - $.delay) / (1 - $.delay)), E = $.x0 + ($.x - $.x0) * L, B = $.y0 + ($.y - $.y0) * L;
        l.fillStyle = C % 11 === 0 ? b : k, l.globalAlpha = 0.35 + L * 0.6, l.fillRect(E, B, 1.5 + L * 2, 1.5 + L * 2), L > 0 && L < 0.95 && (l.strokeStyle = b, l.globalAlpha = 0.1 * Math.sin(L * Math.PI), l.beginPath(), l.moveTo($.x0, $.y0), l.lineTo(E, B), l.stroke());
      }), l.globalAlpha = 1, a.dataset.progress = x.toFixed(2);
    });
  });
}
function za(e, t) {
  if (typeof IntersectionObserver > "u") return;
  const o = new IntersectionObserver((n) => n.forEach((a) => {
    a.isIntersecting && (a.target.classList.add("is-revealed"), o.unobserve(a.target), a.target.matches(".results") && a.target.querySelectorAll("dd").forEach((s) => {
      const r = s.textContent, c = r.match(/^([−+]?)(\d+(?:\.\d+)?)(.*)$/);
      if (!c || r.includes("→") || t.reduced || t.paused) return;
      const d = performance.now(), l = c[2].includes(".") ? 1 : 0;
      function u(k) {
        const b = t.paused ? 1 : Ve((k - d) / 1100);
        s.textContent = c[1] + (Number(c[2]) * (1 - Math.pow(1 - b, 3))).toFixed(l) + c[3], b < 1 ? requestAnimationFrame(u) : s.textContent = r;
      }
      requestAnimationFrame(u);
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
function Da(e) {
  const t = Na(e);
  Va(e, t), za(e, t);
}
function Ga() {
  const e = document.querySelector(".section-nav"), t = [...e.querySelectorAll("a")].map((r) => ({
    link: r,
    target: document.getElementById(r.hash.slice(1))
  })), o = e.querySelector(".section-toggle");
  let n;
  function a() {
    o.getAttribute("aria-expanded") === "true" && o.setAttribute("aria-expanded", "false");
  }
  function s() {
    const r = t[0].target.getBoundingClientRect().top > 1;
    if (e.hidden !== r && (e.hidden = r, a()), r) return;
    const c = Math.min(116, innerHeight * 0.25);
    let d = t[0];
    for (const l of t) {
      if (l.target.getBoundingClientRect().top > c) break;
      d = l;
    }
    scrollY + innerHeight >= document.documentElement.scrollHeight - 2 && (d = t[t.length - 1]), n !== d.link && (n == null || n.removeAttribute("aria-current"), n = d.link, n.setAttribute("aria-current", "location"), e.style.setProperty("--current-row", String(Math.max(0, t.indexOf(d) - 1))));
  }
  o.addEventListener("click", () => {
    o.setAttribute("aria-expanded", String(o.getAttribute("aria-expanded") !== "true"));
  }), document.addEventListener("click", (r) => {
    o.contains(r.target) || a();
  }), e.addEventListener("focusout", (r) => {
    e.contains(r.relatedTarget) || a();
  }), e.addEventListener("keydown", (r) => {
    r.key === "Escape" && o.getAttribute("aria-expanded") === "true" && (a(), o.focus());
  }), window.addEventListener("scroll", s, { passive: !0 }), window.addEventListener("resize", s), window.addEventListener("hashchange", s), new ResizeObserver(s).observe(document.body), s();
}
function Wa(e) {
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
      var c;
      s.getBoundingClientRect().top < innerHeight || (s.classList.add("enter", `enter-${a}`), (c = s.parentElement) != null && c.classList.contains("grid") && s.style.setProperty("--enter-delay", `${r * 90}ms`), o.observe(s));
    });
}
const ee = document.querySelector("#app");
if (!ee) throw new Error("Missing #app root element.");
const Ka = {
  tokens: { label: "Input tokens", values: [20.1, 4.3], unit: "M", reduction: "78.6%" },
  latency: { label: "Latency", values: [81.7, 20.2], unit: " min", reduction: "75.3%" }
};
ee.querySelector("#glance").insertAdjacentHTML("beforeend", Wt);
ee.insertAdjacentHTML("beforeend", `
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
    ${Ba}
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
Da(ee);
Ga();
Zt(ee);
xt(ee);
Wa(ee);
const Za = ee.querySelector("#comparison");
function ut(e) {
  const { label: t, values: o, unit: n, reduction: a } = Ka[e];
  Za.innerHTML = `
    <p class="chart-summary"><strong>${a} lower</strong> <span>${t.toLowerCase()} with SKIM</span></p>
    ${o.map((s, r) => `
      <div class="bar-row">
        <span>${r === 0 ? "Full History" : "SKIM"}</span><strong>${s.toFixed(1)}${n}</strong>
        <div class="track" aria-hidden="true"><div class="bar ${r === 1 ? "skim-bar" : ""}" style="width:${s / Math.max(...o) * 100}%"></div></div>
      </div>`).join("")}`;
}
const Qe = ee.querySelectorAll("[data-metric]");
Qe.forEach((e) => e.addEventListener("click", () => {
  Qe.forEach((t) => t.setAttribute("aria-pressed", String(t === e))), ut(e.dataset.metric === "latency" ? "latency" : "tokens");
}));
const Ua = Ca(ee), Ya = Ha(ee);
ut("tokens");
function pt() {
  var n, a;
  const e = location.hash.slice(1);
  Ua(e), Ya(e);
  const t = document.getElementById(e);
  if (!t || !(ee != null && ee.contains(t))) return;
  const o = t.closest(".replay-information-dialog");
  o && !o.open && ((a = (n = o.parentElement) == null ? void 0 : n.querySelector("[data-information-open]")) == null || a.click());
  for (let s = t; s && s !== ee; s = s.parentElement)
    s instanceof HTMLDetailsElement && (s.open = !0);
  requestAnimationFrame(() => t.scrollIntoView({ behavior: "instant" }));
}
pt();
window.addEventListener("hashchange", pt);
