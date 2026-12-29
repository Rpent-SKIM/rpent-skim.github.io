const at = "M3 1.5 14 8 3 14.5Z", St = "M3 2h3.5v12H3zM9.5 2H13v12H9.5z", ot = "M9 4H4V9M15 4H20V9M4 15V20H9M20 15V20H15", Mt = "M5 5L19 19M5 19L19 5", Pe = (e) => Math.floor(e / 60) + ":" + String(Math.floor(e % 60)).padStart(2, "0");
function rt(e, t = "", o = "") {
  return `<figcaption class="method-toolbar">
    <button type="button" data-figure-play disabled>
      <svg aria-hidden="true" viewBox="0 0 16 16"><path d="${at}"/></svg><span>Play</span>
    </button>
    ${t}
    <label class="scrub">
      <input type="range" min="0" max="${e}" step="0.01" value="0" aria-label="Playback position in seconds" disabled>
      <span>0:00 / ${Pe(e)}</span>
    </label>
    ${o}
    <button type="button" data-figure-expand aria-label="Expand figure" disabled>
      <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="${ot}"/></svg>
    </button>
  </figcaption>`;
}
function st(e) {
  const t = e.querySelector("figure"), o = t.querySelector(".method-toolbar"), a = o.querySelector("[data-figure-play]"), n = a.querySelector("span"), s = a.querySelector("path"), r = o.querySelector(".scrub input"), i = o.querySelector(".scrub span"), c = o.querySelector("[data-figure-expand]"), l = e.querySelector("dialog"), u = t.querySelector("video") ? "video" : "figure";
  c.setAttribute("aria-label", "Expand " + u), o.querySelectorAll("button,input").forEach((m) => m.removeAttribute("disabled"));
  function b(m) {
    r.value = m.toFixed(2);
    const y = Pe(m) + " / " + Pe(Number(r.max));
    i.textContent !== y && (i.textContent = y, r.setAttribute("aria-valuetext", y));
  }
  function g(m, y) {
    const $ = m ? "Pause" : y ? "Replay" : "Play";
    n.textContent !== $ && (n.textContent = $, s.setAttribute("d", m ? St : at));
  }
  function v(m) {
    c.setAttribute("aria-label", (m ? "Close expanded " : "Expand ") + u), c.querySelector("path").setAttribute("d", m ? Mt : ot), c.focus({ preventScroll: !0 });
  }
  function p() {
    e.style.minHeight = e.offsetHeight + "px", l.append(t), l.showModal(), v(!0);
  }
  return t.addEventListener("fullscreenchange", () => v(document.fullscreenElement === t)), c.addEventListener("click", () => {
    l.open ? l.close() : document.fullscreenElement === t ? document.exitFullscreen() : u === "video" && document.fullscreenEnabled ? t.requestFullscreen().catch(p) : p();
  }), l.addEventListener("close", () => {
    e.prepend(t), e.style.removeProperty("min-height"), v(!1);
  }), { toolbar: o, play: a, seek: r, showPosition: b, showPlayback: g };
}
const ge = 53, be = [
  { at: 0, label: "History" },
  { at: 17.3, label: "Score" },
  { at: 30.1, label: "Select" },
  { at: 40.9, label: "Render" }
], Et = {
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
}, At = `
  <div class="method-film" data-method-film>
    <figure class="method-reader" aria-label="SKIM Method animation">
      <div class="mf-chapters" role="group" aria-label="Animation chapters">
        ${be.map(({ at: e, label: t }) => `
          <button type="button" data-film-chapter="${t}" aria-controls="method-video" title="${t} · ${Pe(e)}">
            <svg aria-hidden="true" viewBox="0 0 26 20" fill="currentColor">${Et[t]}</svg>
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
      ${rt(ge)}
    </figure>
    <dialog class="method-dialog" aria-label="Expanded SKIM video"></dialog>
  </div>`;
function Pt(e) {
  var k;
  const t = e.querySelector("[data-method-film]"), o = t.querySelector("figure"), a = o.querySelector("video"), n = o.querySelector(".mf-error"), s = n.querySelector("button"), r = o.querySelectorAll("[data-film-chapter]"), i = e.querySelectorAll("[data-film-jump]"), { play: c, seek: l, toolbar: u, showPosition: b, showPlayback: g } = st(t), v = matchMedia("(prefers-reduced-motion: reduce)"), p = (k = navigator.connection) == null ? void 0 : k.saveData;
  let m = !v.matches && !p, y = null, $ = -1;
  const S = be.slice(1).map(({ at: h }) => {
    const M = h / ge * 100 + "%", E = `calc(${M} - 1px)`, d = `calc(${M} + 1px)`;
    return `transparent ${E}, white ${E} ${d}, transparent ${d}`;
  });
  l.style.setProperty("--marks", `linear-gradient(to right, ${S.join(", ")})`);
  function C() {
    const h = y ?? a.currentTime;
    b(h), l.style.setProperty("--position", h / ge * 100 + "%");
    const M = be.reduce((E, d, f) => h >= d.at ? f : E, 0);
    $ !== M && ($ = M, r.forEach((E, d) => d === $ ? E.setAttribute("aria-current", "step") : E.removeAttribute("aria-current")), i.forEach((E) => E.toggleAttribute("data-active", E.dataset.filmJump === be[$].label))), g(!a.paused, h >= ge);
  }
  function q(h) {
    a.readyState >= 1 ? (a.currentTime = h, y = null) : (y = h, a.preload === "none" && (a.preload = "auto", a.load())), C();
  }
  async function P() {
    m = !1;
    try {
      await a.play();
    } catch {
      C();
    }
  }
  function H() {
    if (m = !1, !a.paused) {
      a.pause();
      return;
    }
    (y ?? a.currentTime) >= ge && q(0), P();
  }
  function F(h) {
    n.hidden || (n.hidden = !0, c.disabled = l.disabled = !1, a.preload = "auto", a.load()), q(h);
    const M = o.getBoundingClientRect();
    if (M.bottom > innerHeight + 1 || M.top < 0) {
      const E = t.closest("section");
      E && E.offsetHeight + parseFloat(getComputedStyle(E).scrollMarginTop) <= innerHeight ? E.scrollIntoView({ block: "start", behavior: "instant" }) : o.scrollIntoView({ block: "end", behavior: "instant" });
    }
    P();
  }
  r.forEach((h, M) => h.addEventListener("click", () => F(be[M].at))), i.forEach((h) => {
    const M = be.find((E) => E.label === h.dataset.filmJump);
    h.addEventListener("click", (E) => {
      E.preventDefault(), F(M.at);
    }), h.addEventListener("keydown", (E) => {
      E.key === " " && (E.preventDefault(), E.repeat || h.click());
    });
  }), c.addEventListener("click", H), a.addEventListener("click", H), l.addEventListener("input", () => {
    m = !1, q(l.valueAsNumber);
  }), a.addEventListener("loadedmetadata", () => {
    y !== null && q(y);
  }), a.addEventListener("error", () => {
    m = !1, y ?? (y = l.valueAsNumber), n.hidden = !1, c.disabled = l.disabled = !0, g(!1, !1);
  }), s.addEventListener("click", () => {
    F(y !== null && y < ge ? y : 0), c.focus({ preventScroll: !0 });
  });
  for (const h of ["play", "pause", "ended", "timeupdate", "seeked"]) a.addEventListener(h, C);
  let T = 0, j = !1;
  function B() {
    document.hidden || T < 0.1 ? !a.paused && !a.ended && (m = !0, a.pause()) : m && T >= 0.6 && j && !v.matches && !p && P();
  }
  if ("IntersectionObserver" in window) {
    const h = new IntersectionObserver((M) => {
      for (const E of M)
        E.target === u ? j = E.intersectionRatio >= 0.99 : T = E.intersectionRatio;
      B();
    }, { threshold: [0, 0.1, 0.6, 0.99] });
    h.observe(o), h.observe(u), document.addEventListener("visibilitychange", B);
  }
  C();
}
const it = "./assets/method-source/", L = {
  presentation: "http://schemas.openxmlformats.org/presentationml/2006/main",
  drawing: "http://schemas.openxmlformats.org/drawingml/2006/main",
  relationships: "http://schemas.openxmlformats.org/officeDocument/2006/relationships",
  packageRelationships: "http://schemas.openxmlformats.org/package/2006/relationships",
  chart: "http://schemas.openxmlformats.org/drawingml/2006/chart"
}, Y = (e) => e / 12700, Rt = "http://www.w3.org/2000/svg", ue = {};
function G(e, t = {}) {
  const o = document.createElementNS(Rt, e);
  for (const [a, n] of Object.entries(t)) o.setAttribute(a, String(n));
  return o;
}
function N(e, t, o) {
  if (!e) return null;
  for (const a of Array.from(e.children))
    if (a.namespaceURI === t && a.localName === o) return a;
  return null;
}
function Z(e, t, o) {
  return (e == null ? void 0 : e.getElementsByTagNameNS(t, o).item(0)) ?? null;
}
function V(e, t, o = 0) {
  const a = e == null ? void 0 : e.getAttribute(t);
  if (a == null || a === "") return o;
  const n = Number(a);
  return Number.isFinite(n) ? n : o;
}
function Lt(e) {
  return Array.from(e.children).filter((t) => t.namespaceURI === L.presentation);
}
function qt(e, t) {
  let o = null;
  if (t === "group") o = N(e, L.presentation, "grpSpPr");
  else {
    if (t === "frame") return N(e, L.presentation, "xfrm");
    o = N(e, L.presentation, "spPr");
  }
  return N(o, L.drawing, "xfrm");
}
function Ct(e) {
  const t = N(e, L.drawing, "off") ?? N(e, L.presentation, "off"), o = N(e, L.drawing, "ext") ?? N(e, L.presentation, "ext");
  return {
    x: Y(V(t, "x")),
    y: Y(V(t, "y")),
    width: Y(V(o, "cx")),
    height: Y(V(o, "cy"))
  };
}
function It(e) {
  const t = N(e, L.presentation, {
    sp: "nvSpPr",
    pic: "nvPicPr",
    cxnSp: "nvCxnSpPr",
    grpSp: "nvGrpSpPr",
    graphicFrame: "nvGraphicFramePr"
  }[e.localName] ?? "nvSpPr");
  return N(t, L.presentation, "cNvPr");
}
function Ot(e) {
  const t = Z(e, L.drawing, "clrScheme");
  for (const o of Array.from((t == null ? void 0 : t.children) ?? [])) {
    const a = o.firstElementChild;
    ue[o.localName] = (a == null ? void 0 : a.getAttribute("lastClr")) || (a == null ? void 0 : a.getAttribute("val")) || "000000";
  }
  Object.assign(ue, { tx1: ue.dk1, tx2: ue.dk2, bg1: ue.lt1, bg2: ue.lt2 });
}
function Ne(e) {
  const t = (e == null ? void 0 : e.getAttribute("val")) ?? "", o = ((e == null ? void 0 : e.localName) === "schemeClr" ? ue[t] : t) || "000000", a = [0, 2, 4].map((l) => parseInt(o.slice(l, l + 2), 16) / 255), n = (l, u) => V(N(e, L.drawing, l), "val", u * 1e5) / 1e5, s = (Math.min(...a) + Math.max(...a)) / 2, r = Math.max(0, Math.min(1, s * n("lumMod", 1) + n("lumOff", 0))), i = Math.min(r, 1 - r) / (Math.min(s, 1 - s) || 1);
  return { color: "#" + a.map((l) => {
    const u = Number.isFinite(l) ? r + i * (l - s) : 0;
    return Math.round(255 * Math.max(0, Math.min(1, u))).toString(16).padStart(2, "0");
  }).join(""), opacity: n("alpha", 1) };
}
function pe(e) {
  const t = N(e, L.drawing, "solidFill");
  if (!t) return null;
  const o = Array.from(t.children).find((a) => a.namespaceURI === L.drawing) ?? null;
  return Ne(o);
}
function Ge(e, t, o) {
  var i;
  const a = { fill: "none", stroke: "none" };
  if (!e) return a;
  const n = pe(e);
  n && (a.fill = n.color, n.opacity < 1 && (a["fill-opacity"] = String(n.opacity)));
  const s = N(e, L.drawing, "gradFill");
  if (s) {
    const c = `ppt-gradient-${o}`, l = N(s, L.drawing, "lin"), u = V(l, "ang") / 6e4 * Math.PI / 180, b = Math.cos(u) * 0.5, g = Math.sin(u) * 0.5, v = G("linearGradient", {
      id: c,
      x1: `${50 - b * 100}%`,
      y1: `${50 - g * 100}%`,
      x2: `${50 + b * 100}%`,
      y2: `${50 + g * 100}%`
    }), p = N(s, L.drawing, "gsLst");
    for (const m of Array.from((p == null ? void 0 : p.children) ?? []).sort((y, $) => V(y, "pos") - V($, "pos"))) {
      const y = V(m, "pos") / 1e3, $ = Array.from(m.children).find((C) => C.namespaceURI === L.drawing) ?? null, S = Ne($);
      v.append(G("stop", { offset: `${y}%`, "stop-color": S.color, "stop-opacity": S.opacity }));
    }
    t.append(v), a.fill = `url(#${c})`;
  }
  const r = N(e, L.drawing, "ln");
  if (r) {
    const c = N(r, L.drawing, "noFill"), l = Z(e.parentElement, L.drawing, "lnRef"), u = pe(r) ?? (!c && l && Ne(l.firstElementChild));
    if (u) {
      a.stroke = u.color, a["stroke-width"] = String(Y(V(r, "w", 9525))), a["stroke-linecap"] = r.getAttribute("cap") === "rnd" ? "round" : "butt", a["stroke-linejoin"] = "round", u.opacity < 1 && (a["stroke-opacity"] = String(u.opacity));
      const b = (i = N(r, L.drawing, "prstDash")) == null ? void 0 : i.getAttribute("val");
      if (b && b !== "solid") {
        const g = Number(a["stroke-width"]);
        a["stroke-dasharray"] = b === "sysDash" ? `${3 * g} ${g}` : `${4 * g} ${3 * g}`;
      }
    } else c && (a.stroke = "none");
  }
  return a;
}
function ct(e, t, o, a, n) {
  const s = (H, F, T) => {
    const j = n * H, B = t + n * (F - t);
    return [j, B, 2 * (1 - n) * j + n * n * (e - a), B * (1 - n) + n * (F + n * (T - F))];
  }, [r, i, c, l] = s(0.24 * e, 0.16 * o, o / 2), [u, b, g, v] = s(0.31 * e, 1.14 * o, 1.5 * o), p = Math.atan2((o - t) * (1 - n), 0.275 * e * (1 - n) + (e - a - 0.275 * e) * n), m = Math.cos(p), y = Math.sin(p), $ = Math.sqrt(n), S = a * Math.tan(Math.PI / 30), C = (c + g) / 2, q = (l + v) / 2 + S * n, P = (o + S) * $;
  return `M0 ${t} Q${r} ${i} ${c} ${l} L${C + y * P} ${q - m * P} ${C + m * a * $} ${q + y * a * $} ${C - y * P} ${q + m * P} ${g} ${v} Q${u} ${b} 0 ${t}Z`;
}
function Tt(e, t, o) {
  const a = N(N(e, L.presentation, "spPr"), L.drawing, "prstGeom"), n = (a == null ? void 0 : a.getAttribute("prst")) ?? "rect", { width: s, height: r } = t, i = Math.min(s, r), c = (u, b) => {
    var v, p;
    const g = Array.from(((v = N(a, L.drawing, "avLst")) == null ? void 0 : v.children) ?? []).find((m) => m.getAttribute("name") === u);
    return g ? Number((p = g.getAttribute("fmla")) == null ? void 0 : p.split(" ")[1]) / 1e5 : b;
  }, l = (u) => G("path", { d: u, ...o });
  if (n === "line") return G("line", { x1: 0, y1: 0, x2: s, y2: r, ...o });
  if (n === "ellipse") return G("ellipse", { cx: s / 2, cy: r / 2, rx: s / 2, ry: r / 2, ...o });
  if (n === "downArrow") {
    const u = s * (1 - c("adj1", 0.5)) / 2, b = Math.max(0, r - i * c("adj2", 0.5));
    return l(`M${u} 0 H${s - u} V${b} H${s} L${s / 2} ${r} 0 ${b} H${u}Z`);
  }
  if (n === "plus") {
    const u = i * c("adj", 0.25);
    return l(`M${u} 0H${s - u}V${u}H${s}V${r - u}H${s - u}V${r}H${u}V${r - u}H0V${u}H${u}Z`);
  }
  if (n === "swooshArrow") {
    const u = i * c("adj1", 0.25), b = i * c("adj2", 0.25), g = l(ct(s, r, u, b, 1));
    return g.setAttribute("data-swoosh", [s, r, u, b].join(" ")), g;
  }
  if (n === "round2SameRect") {
    const u = i * c("adj1", 0.16667);
    return l(`M0 ${r}V${u}A${u} ${u} 0 0 1 ${u} 0H${s - u}A${u} ${u} 0 0 1 ${s} ${u}V${r}Z`);
  }
  return G("rect", { width: s, height: r, rx: n === "roundRect" ? i * c("adj", 0.16667) : 0, ...o });
}
function Ft(e, t) {
  const o = V(e, "rot") / 6e4, a = (e == null ? void 0 : e.getAttribute("flipH")) === "1" ? -1 : 1, n = (e == null ? void 0 : e.getAttribute("flipV")) === "1" ? -1 : 1, s = t.width / 2, r = t.height / 2;
  return `translate(${t.x} ${t.y}) translate(${s} ${r}) rotate(${o}) scale(${a} ${n}) translate(${-s} ${-r})`;
}
function Bt(e, t) {
  const o = N(e, L.drawing, "chOff"), a = N(e, L.drawing, "chExt"), n = a && Y(V(a, "cx")) ? t.width / Y(V(a, "cx")) : 1, s = a && Y(V(a, "cy")) ? t.height / Y(V(a, "cy")) : 1, r = V(e, "rot") / 6e4, i = (e == null ? void 0 : e.getAttribute("flipH")) === "1" ? -1 : 1, c = (e == null ? void 0 : e.getAttribute("flipV")) === "1" ? -1 : 1, l = t.width / 2, u = t.height / 2;
  return `translate(${t.x} ${t.y}) translate(${l} ${u}) rotate(${r}) scale(${i} ${c}) translate(${-l} ${-u}) scale(${n} ${s}) translate(${-Y(V(o, "x"))} ${-Y(V(o, "y"))})`;
}
function Ht({ x: e, y: t, width: o, height: a }, n) {
  const s = e + o / 2, r = t + a / 2;
  return ["572", "546", "749", "570", "4", "3"].includes(n) ? "paper" : s < 390 ? "task" : r > 730 ? s < 1464 ? "request" : "agent" : s > 1464 ? "cost" : s < 761 ? r < 395 ? "early-history" : "early-selection" : r < 395 ? "late-history" : "late-selection";
}
function lt(e, t) {
  const o = N(N(e, L.drawing, "effectLst"), L.drawing, "outerShdw");
  if (!o) return "";
  const a = Y(V(o, "blurRad")) / 2, n = Y(V(o, "dist")), s = V(o, "dir"), r = s / 6e4 * Math.PI / 180, i = V(Z(o, L.drawing, "alpha"), "val", 4e4) / 1e5, c = "ppt-shadow-" + [a, n, s, i].join("-").replaceAll(".", "_");
  if (!t.querySelector("#" + c)) {
    const l = G("filter", {
      id: c,
      x: "-36%",
      y: "-65%",
      width: "172%",
      height: "230%",
      "color-interpolation-filters": "sRGB"
    });
    l.append(G("feDropShadow", {
      dx: n * Math.cos(r),
      dy: n * Math.sin(r),
      stdDeviation: a,
      "flood-color": "#000",
      "flood-opacity": i
    })), t.append(l);
  }
  return "url(#" + c + ")";
}
const Nt = {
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
function Re(e, t = e.value) {
  return Array.from(t).reduce((o, a) => {
    var n;
    return o + (((n = Nt[a]) == null ? void 0 : n[e.bold ? 1 : 0]) ?? 540);
  }, 0) * e.size / 1e3;
}
function jt(e, t) {
  const o = [[]];
  let a = 0;
  for (const n of e) {
    const s = Number.isFinite(t) ? n.value.split(new RegExp("(?<=\\s|-)", "u")) : [n.value];
    for (const r of s) {
      a && a + Re(n, r.trimEnd()) > t + 0.4 && r.trim() && (o.push([]), a = 0);
      const i = o.at(-1), c = i.at(-1);
      c && c.bold === n.bold && c.size === n.size && c.color === n.color && c.shadow === n.shadow ? c.value += r : i.push({ ...n, value: r }), a += Re(n, r);
    }
  }
  return o.filter((n) => n.length);
}
const Vt = /* @__PURE__ */ new Set([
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
function zt(e, t, o, a, n, s) {
  var P, H, F, T;
  const r = N(e, L.presentation, "txBody");
  if (!r || !Z(r, L.drawing, "t")) return;
  const i = N(r, L.drawing, "bodyPr"), c = N(r, L.drawing, "lstStyle"), l = N(c, L.drawing, "lvl1pPr") ?? N(c, L.drawing, "defPPr"), u = ((P = Z(e, L.drawing, "prstGeom")) == null ? void 0 : P.getAttribute("prst")) === "ellipse", b = G("g", { class: "method-source-text", transform: `scale(${1 / n} ${1 / s})` });
  Vt.has(Number(t.dataset.sourceId)) && b.classList.add("method-display");
  const g = o.width * n, v = o.height * s, p = Y(V(i, "lIns", 91440)), m = Y(V(i, "rIns", 91440)), y = Y(V(i, "tIns", 45720)), $ = (i == null ? void 0 : i.getAttribute("wrap")) === "square" ? g - p - m : 1 / 0, S = t.dataset.sourceId === "534", C = S || t.dataset.sourceId === "558";
  let q = y;
  for (const j of Array.from(r.children).filter((B) => B.localName === "p")) {
    const B = N(j, L.drawing, "pPr"), k = N(B, L.drawing, "defRPr") ?? N(l, L.drawing, "defRPr"), h = (B == null ? void 0 : B.getAttribute("algn")) ?? (l == null ? void 0 : l.getAttribute("algn")) ?? "l", M = S ? 1 : V(Z(N(B, L.drawing, "lnSpc"), L.drawing, "spcPct"), "val", 1e5) / 1e5, E = [[]];
    for (const d of Array.from(j.children)) {
      if (d.localName === "br") {
        E.push([]);
        continue;
      }
      const f = (H = N(d, L.drawing, "t")) == null ? void 0 : H.textContent;
      if (!f) continue;
      const w = C ? f.replace(/([a-z])-(?=[a-z])/g, "$1") : f, R = N(d, L.drawing, "rPr"), A = {
        value: w,
        size: V(R, "sz", V(k, "sz", 1880)) / 100,
        bold: ((R == null ? void 0 : R.getAttribute("b")) ?? (k == null ? void 0 : k.getAttribute("b"))) === "1",
        color: ((F = pe(R)) == null ? void 0 : F.color) ?? ((T = pe(k)) == null ? void 0 : T.color) ?? (u ? "#fff" : "#000"),
        shadow: lt(R, a)
      }, I = E.at(-1).at(-1);
      I && I.size === A.size && I.bold === A.bold && I.color === A.color && I.shadow === A.shadow ? I.value += w : E.at(-1).push(A);
    }
    for (const d of E.flatMap((f) => jt(f, $))) {
      const f = Math.max(...d.map((x) => x.size)), w = f * 1.2 * M, R = d.reduce((x, O) => x + Re(O), 0);
      let A = h === "ctr" ? (g - R) / 2 : h === "r" ? g - m - R : p;
      const I = u ? v / 2 + f * 0.345 : q + f * (0.955 + (M - 1) * 0.72);
      for (const x of d) {
        const O = Re(x);
        if (x.value.trim()) {
          const z = G("text", {
            x: A,
            y: I,
            "font-size": x.size,
            "font-weight": x.bold ? "bold" : "normal",
            "xml:space": "preserve",
            fill: x.color,
            textLength: O,
            lengthAdjust: "spacingAndGlyphs"
          });
          x.shadow && z.setAttribute("filter", x.shadow), z.textContent = x.value, b.append(z);
        }
        A += O;
      }
      q += w;
    }
  }
  t.append(b);
}
function Dt(e, t, o, a, n) {
  var q, P, H;
  const s = Z(t, L.drawing, "blip"), r = (s == null ? void 0 : s.getAttributeNS(L.relationships, "embed")) ?? ((q = t.getElementsByTagNameNS("*", "svgBlip")[0]) == null ? void 0 : q.getAttributeNS(L.relationships, "embed")), i = (P = e.relationships.get(r ?? "")) == null ? void 0 : P.split("/").at(-1);
  if (!i) throw new Error("Missing slide image " + n);
  const c = N(t, L.presentation, "spPr"), l = (H = Z(c, L.drawing, "camera")) == null ? void 0 : H.getAttribute("prst"), u = G("g", { class: "method-photo" }), { width: b, height: g } = a;
  if (l === "isometricRightUp") {
    const F = Math.SQRT1_2, T = Math.sqrt(1 / 6), j = Math.sqrt(2 / 3);
    u.dataset.projection = l, u.setAttribute(
      "transform",
      `matrix(${F} ${-T} 0 ${j} ${b * (1 - F) / 2} ${(g * (1 - j) + b * T) / 2})`
    );
  }
  const v = Z(t, L.drawing, "srcRect"), p = (F) => V(v, F) / 1e5, m = b / (1 - p("l") - p("r")), y = g / (1 - p("t") - p("b")), $ = V(N(s, L.drawing, "alphaModFix"), "amt", 1e5) / 1e5, S = G("image", {
    href: it + "media/" + i,
    preserveAspectRatio: "none",
    x: -m * p("l"),
    y: -y * p("t"),
    width: m,
    height: y,
    opacity: $
  });
  if (v) {
    const F = G("clipPath", { id: "ppt-crop-" + n });
    F.append(G("rect", { width: b, height: g })), e.defs.append(F), S.setAttribute("clip-path", "url(#ppt-crop-" + n + ")");
  }
  const C = Ge(c, e.defs, n);
  C.fill !== "none" && u.append(G("rect", { width: b, height: g, fill: C.fill })), u.append(S), C.stroke !== "none" && u.append(G("rect", { width: b, height: g, ...C, fill: "none", class: "method-photo-edge" })), o.append(u), e.pictures.set(n, { ...a, group: o, projection: u, image: S });
}
function Gt(e, t, o, a, n) {
  const s = N(e, L.presentation, "spPr"), r = Ge(s, t.defs, n), i = Z(s, L.drawing, "tailEnd");
  let c = 0;
  if ((i == null ? void 0 : i.getAttribute("type")) === "triangle") {
    c = 3 * Number(r["stroke-width"]);
    const u = G("marker", {
      id: "ppt-tip-" + n,
      markerWidth: 3,
      markerHeight: 3,
      refX: 0,
      refY: 1.5,
      orient: "auto"
    });
    u.append(G("path", { d: "M0 0L3 1.5L0 3Z", fill: r.stroke })), t.defs.append(u), r["marker-end"] = "url(#ppt-tip-" + n + ")";
  }
  const l = 1 - c / Math.max(1, Math.hypot(a.width, a.height));
  o.append(G("line", { x1: 0, y1: 0, x2: a.width * l, y2: a.height * l, ...r }));
}
function Wt(e, t, o, a) {
  var j, B, k, h;
  const n = (j = Z(e, L.chart, "chart")) == null ? void 0 : j.getAttributeNS(L.relationships, "id"), s = (B = t.relationships.get(n ?? "")) == null ? void 0 : B.split("/").at(-1), r = t.charts.get(s ?? "");
  if (!r) throw new Error("Missing chart data");
  const i = Z(r, L.chart, "ser"), c = Array.from(N(i, L.chart, "val").getElementsByTagNameNS(L.chart, "v"), (M) => Number(M.textContent)), l = Array.from(i.getElementsByTagNameNS(L.chart, "dPt"), (M) => {
    var E;
    return ((E = pe(N(M, L.chart, "spPr"))) == null ? void 0 : E.color) ?? "#a9cdeb";
  }), u = Math.max(...c) < 30 ? 5 : 20, b = Math.ceil(Math.max(...c) / u) * u, g = V(Z(r, L.chart, "gapWidth"), "val") / 100, v = Z(r, L.chart, "manualLayout"), p = (M) => V(N(v, L.chart, M), "val"), m = 33.3, y = a.height * p("y"), $ = a.height * p("h"), S = Math.min(a.width * p("w"), a.width - m - 1.8), C = S / c.length, q = C / (1 + g), P = Z(r, L.chart, "valAx"), H = Z(N(P, L.chart, "majorGridlines"), L.drawing, "ln"), F = Z(P, L.drawing, "defRPr"), T = V(F, "sz", 1400) / 100;
  for (let M = 0; M <= b; M += u) {
    const E = y + $ * (1 - M / b);
    o.append(G("line", {
      x1: m,
      x2: m + S,
      y1: E,
      y2: E,
      stroke: ((k = pe(H)) == null ? void 0 : k.color) ?? "#d9d9d9",
      "stroke-width": Y(V(H, "w", 9525))
    }));
    const d = G("text", {
      x: m - 14,
      y: E + T * 0.32,
      "text-anchor": "end",
      fill: ((h = pe(F)) == null ? void 0 : h.color) ?? "#595959",
      "font-size": T
    });
    d.textContent = String(M), o.append(d);
  }
  c.forEach((M, E) => {
    const d = $ * M / b;
    o.append(G("rect", {
      class: "method-bar",
      "data-value": M,
      fill: l[E],
      x: m + (E + 0.5) * C - q / 2,
      y: y + $ - d,
      width: q,
      height: d
    }));
  });
}
function dt(e, t, o, a, n = 1, s = 1) {
  for (const r of Lt(e)) {
    const i = r.localName;
    if (!["sp", "pic", "cxnSp", "grpSp", "graphicFrame"].includes(i)) continue;
    const c = It(r), l = c.getAttribute("id"), u = i === "grpSp", b = qt(r, u ? "group" : i === "graphicFrame" ? "frame" : "shape"), g = Ct(b), v = a ?? Ht(g, l), p = G("g", {
      "data-source-id": l,
      "data-source-type": i,
      "data-source-name": c.getAttribute("name") || i,
      "data-region": v,
      transform: u ? Bt(b, g) : Ft(b, g)
    }), m = N(r, L.presentation, "spPr"), y = lt(m, o.defs);
    if (y && p.setAttribute("filter", y), u) {
      const $ = N(b, L.drawing, "chExt");
      dt(r, p, o, v, n * g.width / Y(V($, "cx")), s * g.height / Y(V($, "cy")));
    } else if (i === "pic") Dt(o, r, p, g, l);
    else if (i === "graphicFrame") Wt(r, o, p, g);
    else if (i === "cxnSp") Gt(r, o, p, g, l);
    else {
      const $ = Ge(m, o.defs, l);
      ($.fill !== "none" || $.stroke !== "none") && p.append(Tt(r, g, $)), zt(r, p, g, o.defs, n, s);
    }
    t.append(p);
  }
}
function Kt(e) {
  const t = /* @__PURE__ */ new Map();
  for (const o of Array.from(e.getElementsByTagNameNS(L.packageRelationships, "Relationship"))) {
    const a = o.getAttribute("Id"), n = o.getAttribute("Target");
    a && n && t.set(a, n);
  }
  return t;
}
function Yt(e) {
  const t = new DOMParser().parseFromString(e, "application/xml");
  if (t.getElementsByTagName("parsererror").length) throw new Error("The PowerPoint source XML could not be read.");
  return t;
}
async function Zt(e) {
  const t = await fetch(e);
  if (!t.ok) throw new Error(`Could not load ${e} (${t.status}).`);
  return t.text();
}
async function Ut(e) {
  const [t, o, a, n, s, r] = await Promise.all([
    "slides/slide1.xml",
    "slides/_rels/slide1.xml.rels",
    "presentation.xml",
    "theme/theme1.xml",
    "charts/chart1.xml",
    "charts/chart2.xml"
  ].map((y) => Zt(it + y).then(Yt)));
  Ot(n);
  const i = Z(a, L.presentation, "sldSz"), c = Y(V(i, "cx")), l = Y(V(i, "cy")), u = {
    relationships: Kt(o),
    pictures: /* @__PURE__ */ new Map(),
    defs: G("defs"),
    charts: /* @__PURE__ */ new Map([["chart1.xml", s], ["chart2.xml", r]])
  }, b = Z(t, L.presentation, "spTree");
  if (!b || !c || !l) throw new Error("Invalid PowerPoint slide");
  e.setAttribute("viewBox", `0 0 ${c} ${l}`), e.setAttribute("width", String(c)), e.setAttribute("height", String(l));
  const g = G("g", { class: "method-slide" });
  dt(b, g, u);
  const v = G("clipPath", { id: "method-window" }), p = G("rect", { width: c, height: l });
  v.append(p), u.defs.append(v);
  const m = G("g", { "clip-path": "url(#method-window)" });
  return m.append(g), e.replaceChildren(u.defs, m), { width: c, height: l, layer: g, crop: p, pictures: u.pictures };
}
const ne = 0.55, Q = 8.85, _ = 10.25, oe = 18.55, Ie = oe + 1.76, ce = 23, Le = [["Full", 0], ["Early", ne + 0.35], ["Late", _ + 0.35], ["Cost", oe + 0.38]], Xt = `
  <div class="method-figure" id="method-figure">
    <figure class="method-reader" aria-label="SKIM framework">
      <p class="method-loading" role="status">Loading figure…</p>
      <svg class="method-scene" role="img" aria-label="From multimodal history to a compact decision state. Early and late in the task, SKIM selects images, text, actions and memories. A stable prefix, selected history and the current observation go to the agent for its next action. The charts compare input tokens and latency." focusable="false"></svg>
      <svg class="method-focus" aria-hidden="true">
        <defs><clipPath id="sc-window"><rect/></clipPath></defs>
        <use href="#sc-figure" clip-path="url(#sc-window)"/>
      </svg>
      ${rt(ce, `
        <div class="chapters" role="group" aria-label="Task stage">
          ${Le.map(([e], t) => `<button type="button" aria-pressed="${t === 0}" disabled>${e}</button>`).join("")}
        </div>`, `
        <div class="figure-stage" role="status" aria-atomic="true"><b>SKIM</b><span> · ${Le[0][0]}</span></div>`)}
    </figure>
    <dialog class="method-dialog" aria-label="Expanded SKIM figure"></dialog>
  </div>`;
function _t(e, t, o) {
  const a = e.layer.parentElement;
  a.id = "sc-figure";
  const n = t.querySelector("rect"), s = (d) => Math.min(1, Math.max(0, d)), r = (d, f, w) => {
    const R = s((d - f) / (w - f));
    return R * R * (3 - 2 * R);
  }, i = (d, f, w, R, A) => r(d, f, w) * (1 - r(d, R, A)), c = (d, f, w) => d + (f - d) * w, l = [], u = (d, f, w) => {
    const R = G(f, w);
    return d.append(R), R;
  }, b = u(a, "g", { "aria-hidden": "true", "pointer-events": "none" }), g = u(a, "g", { "aria-hidden": "true", "pointer-events": "none" }), v = (d, f) => {
    const w = s(f).toFixed(3);
    d.getAttribute("opacity") !== w && d.setAttribute("opacity", w);
  }, p = "#117560", m = "#c02943", y = "#226b9d", $ = "#983b88", S = (d) => 0.81 * i(d, ne, ne + 0.38, ce - 0.65, ce - 0.05), C = (d) => e.layer.querySelector('[data-source-id="' + d + '"]'), q = ([d, f, w, R], A = 0) => ({ x: d - A, y: f - A, width: w + A * 2, height: R + A * 2 });
  function P(d, f) {
    const w = u(b, "rect", { ...q(d), fill: "white" });
    l.push((R) => v(w, S(R) * (1 - f(R))));
  }
  function H(d, f, w = p, R = 3, A = 5, I = 12) {
    const x = u(g, "rect", { ...q(d, R), rx: I, fill: "none", stroke: w, "stroke-width": A });
    l.push((O) => v(x, f(O)));
  }
  function F(d, f, w, R) {
    const A = u(g, "g", { fill: R }), I = u(A, "path", { d, fill: "none", stroke: R, "stroke-width": 5.5, "stroke-linecap": "round", pathLength: 1, "stroke-dasharray": "1 1" }), x = u(A, "circle", { r: 8.5, stroke: "white", "stroke-width": 2.5 }), O = I.getTotalLength();
    l.push((z) => {
      const W = i(z, f - 0.04, f + 0.1, w, w + 0.32);
      if (v(A, o.matches ? 0 : W), !W || o.matches) return;
      const X = r(z, f, w);
      I.setAttribute("stroke-dashoffset", String(1 - X));
      const K = I.getPointAtLength(O * X);
      x.setAttribute("cx", String(K.x)), x.setAttribute("cy", String(K.y));
    });
  }
  function T(d, f, w, R) {
    const A = e.pictures.get(String(d)), I = e.pictures.get(String(f)), x = u(g, "g", {}), O = A.projection.cloneNode(!0);
    O.querySelector("image").setAttribute("opacity", String(1));
    const z = O.querySelector(".method-photo-edge") || u(O, "rect", { fill: "none", width: A.width, height: A.height });
    z.setAttribute("stroke", p), z.setAttribute("stroke-width", String(4)), x.append(O), l.push((W) => {
      v(I.group, 1 - 0.92 * i(W, ne, ne + 0.4, R - 0.24, R));
      const X = i(W, w - 0.22, w + 0.04, R - 0.1, R + 0.08);
      if (v(x, o.matches ? 0 : X), !X || o.matches) return;
      const K = r(W, w, R), D = c(A.width, I.width, K), J = c(A.height, I.height, K), te = 1 - 0.36 * Math.sin(Math.PI * K), ee = c(A.x, I.x, K) + D * (1 - te) / 2, de = c(A.y, I.y, K) + J * (1 - te) / 2;
      x.setAttribute("transform", "translate(" + ee + " " + de + ") scale(" + D * te / A.width + " " + J * te / A.height + ")");
    });
  }
  function j({ from: d, to: f, at: w, dest: R }, A) {
    const [I, x, O, z] = w, [W, X, K, D] = R, J = d.map(C), te = f.map(C), ee = u(g, "g", {}), de = u(ee, "rect", { rx: 5, fill: "#e2f6eb", stroke: p, "stroke-width": 3 }), Se = u(ee, "g", {});
    J.forEach((re) => Se.append(re.cloneNode(!0)));
    const fe = Se.getBBox(), ke = Math.min(1, (O - 9) / fe.width, (z - 5) / fe.height), yt = (O - fe.width * ke) / 2 - fe.x * ke, vt = (z - fe.height * ke) / 2 - fe.y * ke;
    Se.setAttribute("transform", "translate(" + yt + " " + vt + ") scale(" + ke + ")");
    const ae = A + 0.95;
    l.push((re) => {
      const We = i(re, A - 0.42, A - 0.17, ae + 0.07, ae + 0.39), kt = r(re, ae - 0.2, ae + 0.03), wt = i(re, A - 0.42, A - 0.17, A + 0.2, A + 0.53);
      if (J.forEach((Ce) => v(Ce, 1 - wt)), te.forEach((Ce) => v(Ce, 1 - i(re, ne, ne + 0.38, ae - 0.2, ae + 0.03))), v(ee, We), !We) return;
      const Me = o.matches ? +(re > ae - 0.16) : r(re, A, ae), qe = 1 - 0.19 * Math.sin(Me * Math.PI), Ke = o.matches ? Me : r(re, ae - 0.31, ae), Ye = c(O, K, Ke), Ze = c(z, D, Ke), xt = c(I + O / 2, W + K / 2, Me), $t = c(x + z / 2, X + D / 2, Me);
      ee.setAttribute("transform", "translate(" + (xt - qe * Ye / 2) + " " + ($t - qe * Ze / 2) + ") scale(" + qe + ")"), de.setAttribute("width", String(Ye)), de.setAttribute("height", String(Ze)), de.setAttribute("fill-opacity", String(1 - 0.9 * kt)), v(Se, 1 - r(re, ae - 0.32, ae - 0.1));
    });
  }
  const B = [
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
  ], k = (d) => (f) => Math.max(d(f - ne), d(f - _)), h = (d, f) => i(d, f, f + 0.36, 8.08, 8.48);
  P([85, 90, 291, 43], (d) => 1 - r(d, oe - 0.3, oe + 0.2)), P([747, 94, 27, 44], (d) => i(d, Q, Q + 0.35, _, _ + 0.35)), P([747, 138, 26, 584], (d) => 0.12), P([88, 336, 286, 51], (d) => i(d, Q - 0.15, Q + 0.16, Q + 0.56, Q + 0.95)), P([88, 387, 286, 203], (d) => i(d, Q + 0.05, Q + 0.47, _ - 0.1, _ + 0.28)), H([91, 391, 279, 195], (d) => i(d, Q + 0.05, Q + 0.47, _ - 0.1, _ + 0.28)), P([88, 590, 286, 51], (d) => i(d, Q + 0.61, Q + 0.98, _, _ + 0.32)), F("M230 340 V382", Q - 0.13, Q + 0.39, m), F("M230 595 V637", Q + 0.87, _ + 0.11, m);
  for (const { start: d, taskY: f, x: w, w: R, center: A, images: I, records: x, skipped: O, route: z } of B) {
    const W = (D) => (J) => D(J - d), X = W((D) => h(D, 0));
    P([88, f - 4, 286, 203], X), H([91, f, 279, 195], X), P([w - 1, 91, R + 1, 45], X), P([w - 1, 136, R + 1, 259], W((D) => h(D, 0) * (1 - 0.7 * r(D, 2.2, 3.72)))), H([w, 100, R, 294], W((D) => i(D, 0, 0.36, 1.34, 1.94))), P([w - 1, 395, R + 1, 60], W((D) => i(D, 1, 1.35, 3.46, 4.1))), H([A - 97, 408, 194, 34], W((D) => i(D, 1.1, 1.43, 2.98, 3.54)), m, 2, 4, 10), P([w - 1, 455, R + 1, 269], W((D) => h(D, 1.99) * (1 - 0.36 * r(D, 5.32, 6.16)))), H([w, 457, R, 264], W((D) => i(D, 3.19, 3.57, 4.19, 4.68))), I.forEach(([D, J], te) => {
      const ee = d + 1.68 + te * 0.185;
      T(D, J, ee, ee + 1.05);
    });
    const K = O.map(C);
    l.push((D) => {
      const J = 1 - 0.84 * i(D - d, 1.24, 1.69, 3.27, 3.9);
      K.forEach((te) => v(te, J));
    }), x.forEach((D) => j(D, d + D.delay)), F(z, d + 4.08, d + 4.95, y), F("M1466 765 H1535", d + 5.92, d + 6.42, $), F("M1626 786 V805", d + 6.6, d + 7.06, $);
  }
  P([390, 724, 1075, 34], k((d) => h(d, 4.03))), P([390, 758, 326, 95], k((d) => h(d, 3.78))), P([716, 758, 49, 95], k((d) => h(d, 4.28))), P([765, 758, 308, 95], k((d) => h(d, 4.57))), P([1073, 758, 50, 95], k((d) => h(d, 4.99))), P([1123, 758, 342, 95], k((d) => h(d, 5.17)));
  for (const [d, f, w] of [[400, 305, 3.78], [774, 289, 4.57], [1134, 317, 5.17]])
    H([d, 764, f, 62], k((R) => i(R, w, w + 0.31, w + 0.64, w + 1)), y, 2, 5, 10);
  H([391, 742, 1071, 107], k((d) => i(d, 5.56, 5.91, 6.22, 6.62)), y, 1, 4), P([1465, 736, 70, 57], k((d) => h(d, 5.84))), P([1535, 736, 189, 52], k((d) => h(d, 6.15))), P([1535, 788, 189, 15], k((d) => h(d, 6.53))), P([1535, 803, 189, 55], k((d) => h(d, 6.85))), H([1538, 744, 175, 41], k((d) => i(d, 6.12, 6.44, 6.72, 7)), $), H([1538, 806, 174, 40], k((d) => i(d, 6.86, 7.17, 8.08, 8.42)), p), P([1476, 90, 303, 81], (d) => r(d, oe, oe + 0.34)), P([1476, 443, 303, 9], (d) => r(d, oe, oe + 0.34));
  for (const [d, f, w, R] of [[175, oe, 63, 453], [456, Ie, 459, 466]]) {
    P([1476, d - 4, 303, 272], (K) => r(K, f, f + 0.42)), H([1484, d, 283, 262], (K) => i(K, f, f + 0.41, f + 1.53, f + 1.9), p, 3, 4);
    const A = C(w).querySelector("[data-swoosh]"), I = C(R), [x, O, z, W] = A.getAttribute("data-swoosh").split(" ").map(Number);
    let X = 1;
    l.push((K) => {
      const D = 1 - r(K, ne, ne + 0.38), J = K < f ? 1 : r(K, f + 0.3, f + 1.23), te = Math.max(D, r(K, f + 0.32, f + 0.52));
      v(A, te), v(I, Math.max(D, r(K, f + 1.23, f + 1.43)));
      const ee = o.matches ? 1 : J;
      X !== ee && (A.setAttribute("d", ct(x, O, z, W, ee)), X = ee);
    });
  }
  function M(d) {
    if (d < ne) return ["SKIM", Le[0][0], 0];
    if (d >= oe) return ["Task cost", d < Ie ? "Input Tokens" : "Wall-Clock Latency", 3];
    if (d >= Q && d < _) return ["Mid", "Task progress", -1];
    const f = d >= _, w = d - (f ? _ : ne), R = w < 1.1 ? "Full History" : w < 3.22 ? "SKIM Select" : w < 3.78 ? "SKIM Context" : w < 4.57 ? "Stable Prefix" : w < 5.17 ? "Selected History" : w < 6.12 ? "Current Observation" : w < 6.86 ? "Agent" : "Next Action";
    return [f ? "Late" : "Early", R, f ? 2 : 1];
  }
  function E(d, f) {
    if (!f) return;
    let w;
    if (d >= oe) w = [1473, d < Ie ? 162 : 444, 308, 286];
    else if (d >= Q && d < _) w = [75, 378, 312, 223];
    else {
      const { x: A, w: I, start: x } = B[d >= _ ? 1 : 0], O = d - x;
      if (O < 3.86) {
        const z = o.matches ? +(O >= 2.5) : r(O, 1.55, 3.25);
        w = [A - 10, 90 + z * 324, I + 20, 322];
      } else O < 6.09 ? w = [379 + 378 * (o.matches ? +(O >= 5.16) : r(O, 4.15, 5.69)), 717, 712, 142] : w = [1464, 729, 266, 134];
    }
    const R = w.join(" ");
    if (t.getAttribute("viewBox") !== R) {
      t.setAttribute("viewBox", R);
      for (const [A, I] of Object.entries(q(w))) n.setAttribute(A, String(I));
    }
  }
  return {
    magnify: E,
    draw(d, f) {
      return l.forEach((w) => w(d)), E(d, f), M(d);
    }
  };
}
function Qt(e) {
  const t = e.querySelector("#method-figure"), o = t.querySelector("figure"), a = o.querySelector(".method-scene"), n = o.querySelector(".method-loading"), s = matchMedia("(prefers-reduced-motion: reduce)");
  Ut(a).then((r) => {
    const i = _t(r, o.querySelector(".method-focus"), s), { play: c, seek: l, toolbar: u, showPosition: b, showPlayback: g } = st(t), v = o.querySelectorAll(".chapters button"), p = e.querySelectorAll("[data-figure-selection]"), m = o.querySelector(".figure-stage b"), y = o.querySelector(".figure-stage span");
    let $ = 0, S = 0, C = 0, q = ce;
    const P = 0.6, H = 0.1, F = 0.99;
    let T = 0, j = !1, B = !1, k = o.clientWidth <= 710, h = !0, M = 0;
    function E() {
      const [A, I, x] = i.draw($, k);
      b($), m.textContent !== A && (m.textContent = A), y.textContent !== " · " + I && (y.textContent = " · " + I), M !== x && (v.forEach((O, z) => O.setAttribute("aria-pressed", String(z === x))), p.forEach((O) => O.toggleAttribute("data-active", O.dataset.figureSelection === A)), M = x);
    }
    function d(A) {
      !B || !o.isConnected || (S && ($ = Math.min(q, $ + (A - S) / 1e3)), S = A, E(), $ >= q ? (q = ce, h = !1, f(!1)) : C = requestAnimationFrame(d));
    }
    function f(A) {
      cancelAnimationFrame(C), S = 0, B = A, g(A, $ >= ce), A && !document.hidden && (C = requestAnimationFrame(d));
    }
    function w(A, I, x = ce) {
      q = x, h = I, $ = A, E(), f(I);
    }
    function R() {
      const I = (B ? T >= H : T >= P && j) && !document.hidden && !s.matches && e.dataset.motion !== "paused";
      f(h && I);
    }
    if (c.addEventListener("click", () => w($ >= ce ? 0 : $, !B, q)), v.forEach((A, I) => A.addEventListener("click", () => w(Le[I][1], B && I !== 0))), p.forEach((A) => {
      const I = A.dataset.figureSelection === "Early" ? ne : _;
      A.disabled = !1, A.addEventListener("click", () => {
        w(I + 1, !0, I + 3.7), o.scrollIntoView({ block: "nearest" });
      });
    }), l.addEventListener("input", () => w(l.valueAsNumber, !1)), new ResizeObserver(([A]) => {
      k = A.contentRect.width <= 710, i.magnify($, k);
    }).observe(o), "IntersectionObserver" in window) {
      const A = new IntersectionObserver((I) => {
        for (const x of I)
          x.target === u ? j = x.intersectionRatio >= F : T = x.intersectionRatio;
        R();
      }, { threshold: [0, H, P, F], rootMargin: "-70px 0px 0px" });
      A.observe(o), A.observe(u);
    }
    document.addEventListener("visibilitychange", R), new MutationObserver(R).observe(e, { attributes: !0, attributeFilter: ["data-motion"] }), n.hidden = !0, E();
  }).catch((r) => {
    n.textContent = "The figure could not load. Reload the page to try again.", console.error(r);
  });
}
const xe = (e) => {
  const t = Math.floor(e * 10 + 1e-3);
  return `${Math.floor(t / 600)}:${(t % 600 / 10).toFixed(1).padStart(4, "0")}`;
}, he = matchMedia("(prefers-reduced-motion: reduce)");
function Jt(e, t, o, a) {
  if (typeof IntersectionObserver > "u") return;
  let n = !1, s = !1;
  const r = new IntersectionObserver((c) => {
    n = c.some((l) => l.isIntersecting && l.intersectionRatio >= 0.35), i();
  }, { threshold: 0.35, rootMargin: "-70px 0px 0px" });
  function i() {
    s || !n || document.hidden || e.closest("[hidden]") || o.disabled || o.getAttribute("aria-pressed") === "true" || t.some((c) => c.readyState < 1 || c.error) || he.matches || (s = !0, r.disconnect(), a());
  }
  t.forEach((c) => {
    c.addEventListener("loadedmetadata", i), c.addEventListener("play", () => {
      s = !0, r.disconnect();
    }, { once: !0 });
  }), document.addEventListener("visibilitychange", i), he.addEventListener("change", i), r.observe(t[0]);
}
const en = `
  <div class="replay-video-retry" data-video-retry hidden>
    <p class="replay-note" role="status">A recording could not load.</p>
    <button class="button" type="button">Reload video</button>
  </div>`;
function tn(e, t, o) {
  const a = e.querySelector("[data-video-retry]");
  function n() {
    a.hidden = !t.some((s) => s.error);
  }
  t.forEach((s) => {
    s.addEventListener("error", () => {
      o(), n();
    }), s.addEventListener("loadedmetadata", n);
  }), a.querySelector("button").addEventListener("click", () => {
    o();
    const s = String(Date.now());
    for (const r of t.filter((i) => i.error)) {
      const i = new URL(r.src);
      i.searchParams.set("reload", s), r.preload = "metadata", r.src = i.href;
    }
    n();
  }), n();
}
const ye = 25;
function nn(e, t, o) {
  const a = e.querySelector(".experiment-media"), n = [...a.querySelectorAll("video")], s = e.querySelector(".replay-play"), r = e.querySelector(".replay-scrub input"), i = e.querySelector(".replay-scrub output"), c = e.querySelector("[data-playback-error]"), l = n.map((h) => h.parentElement.querySelector(".clip-end")), u = n.map((h) => h.parentElement.querySelector(".recording-speed"));
  let b = n.map(() => 0), g = 1, v = 0, p = !1, m = !1, y = !0, $ = !1, S = 0;
  function C(h) {
    return b[h] > 0 && n[h].currentTime >= b[h] - 1e-3;
  }
  function q() {
    const h = b[v], M = Math.min(h, n[v].currentTime), E = b.map((f) => Math.min(f, M));
    r.value = String(M / g), i.value = `${xe(M / g)} / ${xe(ye)}`, r.setAttribute("aria-valuetext", i.value);
    const d = C(v);
    s.setAttribute("aria-pressed", String(p)), s.setAttribute("aria-label", p ? "暂停" : d ? "重新播放" : "播放"), l.forEach((f, w) => {
      f.hidden = !C(w), u[w].hidden = !f.hidden;
    }), t(E);
  }
  function P(h = !1) {
    y = h, S++, p = m = !1, n.forEach((M) => M.pause()), q();
  }
  function H(h) {
    n.forEach((M, E) => {
      M.currentTime = Math.min(h, b[E]);
    }), q();
  }
  async function F() {
    if (s.disabled || p || e.hidden) return;
    y = !0, C(v) && H(0), c.hidden = !0;
    const h = ++S;
    p = !0, q();
    try {
      await Promise.all(n.map((M, E) => C(E) ? void 0 : M.play()));
    } catch {
      if (S !== h) return;
      P(), c.textContent = "Playback could not start. Try playing again.", c.hidden = !1;
    }
  }
  function T(h) {
    s.disabled = r.disabled = !h;
  }
  function j() {
    if (!n.some((h) => h.readyState < 1 || h.error)) {
      if (b = n.map((h) => h.duration), o.some((h, M) => Math.abs(h - b[M]) >= 0.05)) {
        c.textContent = "The recording lengths do not match the timing data.", c.hidden = !1;
        return;
      }
      v = b.indexOf(Math.max(...b)), g = b[v] / ye, n.forEach((h) => {
        h.defaultPlaybackRate = h.playbackRate = g;
      }), r.max = String(ye), T(!0), q(), k();
    }
  }
  n.forEach((h, M) => {
    h.addEventListener("loadedmetadata", j), h.addEventListener("timeupdate", () => {
      !p || M !== v || h.seeking || (n.forEach((E, d) => {
        if (M === d || E.seeking) return;
        const f = Math.min(b[d], h.currentTime);
        f >= b[d] && !E.paused && E.pause(), (Math.abs(E.currentTime - f) > 0.1 * g || f === b[d] && !C(d)) && (E.currentTime = f);
      }), q());
    }), h.addEventListener("ended", () => {
      M === v && h.ended && p ? P() : q();
    });
  });
  function B() {
    const h = a.getBoundingClientRect();
    (h.top < 70 || h.bottom > innerHeight) && a.scrollIntoView({ block: "start", behavior: "instant" }), F();
  }
  s.addEventListener("click", () => p ? P() : B()), r.addEventListener("input", () => {
    const h = r.valueAsNumber;
    p && (P(), m = !0), y = !1, H(h * g);
  }), r.addEventListener("change", () => {
    m && !C(v) && F(), m = !1;
  }), tn(e, n, () => {
    P(), T(!1), c.hidden = !0;
  });
  function k() {
    $ && !document.hidden && y && !he.matches && F();
  }
  return typeof IntersectionObserver < "u" && new IntersectionObserver(() => {
    const M = a.getBoundingClientRect(), E = Math.min(innerHeight, M.bottom) - Math.max(70, M.top);
    $ = M.height > 0 && E >= 0.35 * M.height, E < 0.1 * M.height && p ? P(!0) : k();
  }, { threshold: [0, 0.1, 0.35], rootMargin: "-70px 0px 0px" }).observe(a), document.addEventListener("visibilitychange", () => {
    document.hidden && p ? P(!0) : k();
  }), he.addEventListener("change", () => {
    p && he.matches ? P(!0) : k();
  }), T(!1), j(), () => {
    (p || m) && P(!0);
  };
}
const Oe = {
  input: "Input tokens",
  cached: "Cached tokens",
  latency: "Request Latency"
}, je = [
  { name: "Full History", color: "var(--full)" },
  { name: "SKIM-Zero", color: "var(--skim)" }
], an = { time: 0, requests: 0, input: 0, cached: 0, latency: 0 };
function Ve(e, t) {
  return `${t < e ? "−" : t > e ? "+" : ""}${(Math.abs(t - e) / e * 100).toFixed(1)}%`;
}
function ut(e, t, o, a) {
  return `Final ${Ve(e, t)} Time ${Ve(o, a)}`;
}
function Ue(e, t = !1) {
  const o = t ? Math.floor(e * 10 + 1e-3) / 10 : Math.floor(e);
  return `${Math.floor(o / 60)}:${(o % 60).toFixed(t ? 1 : 0).padStart(t ? 4 : 2, "0")}`;
}
function on(e, t) {
  for (let o = e.length - 1; o >= 0; o--)
    if (e[o].time <= t + 1e-3) return e[o];
  return an;
}
const rn = new Intl.NumberFormat("en", { notation: "compact", maximumFractionDigits: 1 }), sn = new Intl.NumberFormat("en", { notation: "compact", maximumFractionDigits: 2 });
function cn(e) {
  const t = e.slice(1).map((n, s) => (n.y - e[s].y) / (n.x - e[s].x)), o = e.map((n, s) => {
    const r = t[s - 1], i = t[s];
    return s ? s === t.length ? r : r * i > 0 ? 2 * r * i / (r + i) : 0 : i;
  });
  let a = `M${e[0].x} ${e[0].y}`;
  for (let n = 1; n < e.length; n++) {
    const s = e[n - 1], r = e[n], i = (r.x - s.x) / 3;
    a += `C${s.x + i} ${s.y + i * o[n - 1]} ${r.x - i} ${r.y - i * o[n]} ${r.x} ${r.y}`;
  }
  return a;
}
function ln(e, t, o, a = "real") {
  const n = a === "simulation", s = Math.max(...t.map((y) => y.cuts.length)), r = t.map(({ cuts: y, points: $ }) => y.map((S) => on($, S))), [i, c] = t.map((y) => y.cuts.at(-1)), l = e.closest(".experiment-panel").id;
  e.innerHTML = `
    <div class="robot-plot-head">
      ${n ? `
        <div role="group" aria-label="Chart metric">
          ${Object.entries(Oe).map(([y, $]) => `<button type="button" data-log-metric="${y}" aria-pressed="${y === "input"}">${$}</button>`).join("")}
        </div>` : `<strong>${Oe.input}</strong>`}
      <span data-difference hidden></span>
    </div>
    <svg role="img"></svg>
    <div class="robot-axis">Task progress · ${o === "Steps" ? "steps completed" : "objects handled"}</div>`;
  const u = e.querySelector("svg"), b = e.querySelector("[data-difference]"), g = [...e.querySelectorAll("button")];
  let v = "input", p = [0, 0];
  function m() {
    const y = u.clientWidth;
    if (!y) return;
    const $ = y < 455, S = $ ? 37 : 46, C = y - 12, q = u.clientHeight - 25, P = r.map((x) => [0, ...x.map((O) => O[v])]), H = Math.max(...P.map((x) => x.at(-1))), F = n ? v === "latency" ? 10 : 1e4 : v === "latency" ? 60 : 1e5, T = Math.max(1, Math.ceil(H / (3 * F))) * 3 * F, j = (x) => S + x / s * (C - S), B = (x) => q - x / T * (q - 25), k = (x) => v !== "latency" ? (n && x < 1e6 ? rn : sn).format(x) : !n && x >= 60 ? `${+(x / 60).toFixed(1)}m` : `${+x.toFixed(1)}s`, h = (x, O, z, W = "middle") => `<text x="${x}" y="${O}" text-anchor="${W}">${z}</text>`;
    let M = "";
    for (let x = 0; x <= 3; x++) {
      const O = x * T / 3;
      M += `<path d="M${S} ${B(O)}H${C}" stroke="var(--line)" opacity="${x ? 0.55 : 1}"/>`, M += h(S - 6, B(O) + 4, k(O), "end");
    }
    const E = $ && s > (n ? 9 : 6) ? s === 12 ? 2 : 3 : 1;
    for (let x = 0; x <= s; x++)
      x !== s && x % E || (M += h(j(x), q + 18, String(x)));
    const d = Math.min(...p), [f, w] = P.map((x) => x[d]);
    b.hidden = f === 0 || !n && d < s, b.textContent = b.hidden ? "" : n ? `${Ve(f, w)} at step ${d}` : ut(f, w, i, c), !n && f > 0 && (M += `<path d="M${j(d)} ${B(f)}V${B(w)}" stroke="var(--muted)" stroke-dasharray="3 3"/>`);
    const R = P.map((x, O) => {
      const { color: z } = t[O], W = p[O], X = x.slice(0, W + 1).map((ee, de) => ({ x: j(de), y: B(ee) })), K = cn(X), D = `${l}-wash-${O}`;
      M += `<defs><linearGradient id="${D}" x2="0" y2="1"><stop stop-color="${z}" stop-opacity=".1"/><stop offset="1" stop-color="${z}" stop-opacity="0"/></linearGradient></defs>
        <path d="${K}V${q}H${S}Z" fill="url(#${D})"/>
        <path d="${K}" stroke="${z}" stroke-width="2.6" fill="none" stroke-linecap="round"/>`, d && d < W && (M += `<circle cx="${j(d)}" cy="${B(x[d])}" r="3" fill="var(--tile)" stroke="${z}" stroke-width="2"/>`);
      const J = $ ? 120 : 144, te = X[W].x > C - J;
      return { ...X[W], text: `${je[O].name}  ${k(x[W])}`, color: z, labelWidth: J, alignRight: te };
    }), A = R.map((x, O) => {
      const z = B(P[1 - O][d]);
      if (x.x > R[1 - O].x || x.y <= z) return x.y - 11;
      if (n && x.alignRight) {
        const W = Math.max(0, Math.floor((x.x - x.labelWidth - S) * s / (C - S)));
        return Math.min(q - 5, B(P[O][W]) + 18);
      }
      return x.alignRight && x.y + 20 < q ? Math.min(x.y + ($ ? 36 : 27), q - 4) : x.y + 20 < q ? x.y + 17 : z - 11;
    }), I = R[1].y >= R[0].y ? 1 : 0;
    Math.abs(R[0].x - R[1].x) < 160 && Math.abs(A[0] - A[1]) < 17 && (A[1 - I] = Math.max(12, A[I] - 17), A[I] = Math.max(A[I], A[1 - I] + 17)), R.forEach((x, O) => {
      const { alignRight: z } = x;
      M += `<circle cx="${x.x}" cy="${x.y}" r="4.5" fill="${x.color}" stroke="var(--tile)" stroke-width="1.5"/>
        <g fill="${x.color}" font-weight="650">${h(x.x + (z ? -5 : 5), A[O], x.text, z ? "end" : "start")}</g>`;
    }), u.innerHTML = M, u.setAttribute("aria-label", `${Oe[v]} · ${R.map((x) => x.text).join(", ")}`);
  }
  return g.forEach((y) => y.addEventListener("click", () => {
    v = y.dataset.logMetric, g.forEach(($) => $.setAttribute("aria-pressed", String($ === y))), m();
  })), new ResizeObserver(m).observe(u), (y) => {
    y.every(($, S) => $ === p[S]) || (p = y, m());
  };
}
const dn = "Clear Workspace", un = [993.3, 2986.9], pn = 50, Te = {
  title: dn,
  seconds: un,
  rate: pn
}, hn = "Arrange Objects", mn = [1296.066667, 4908.745], fn = 82, Fe = {
  title: hn,
  seconds: mn,
  rate: fn
}, gn = "Organize Tabletop", bn = [1292.1, 3009.966], yn = 51, Be = {
  title: gn,
  seconds: bn,
  rate: yn
}, vn = "Sort Bottles", kn = [593.533333, 800.2], wn = 14, Xe = {
  title: vn,
  seconds: kn,
  rate: wn
}, xn = [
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
], $e = {
  "robot-yam-double-bottle": {
    ...Xe,
    folder: "bottles",
    robot: "YAM",
    short: "Bottles",
    unit: "Bottles",
    // Charge the return home to the second bottle so the last point covers the whole trial.
    cuts: xn.map((e, t) => [e.cuts[1], Xe.seconds[t]])
  },
  "robot-desk": {
    ...Be,
    folder: "desktop",
    robot: "AGIBOT G2",
    short: "Tabletop",
    unit: "Items",
    // Cumulative durations of the original robot-desk chapters: marker, tissue, laptop, pen case.
    cuts: [
      [358.333333, 583.333333, 900, Be.seconds[0]],
      [500, 1016.666667, 1650, Be.seconds[1]]
    ]
  },
  // Franka camera-time boundaries from assets/real-world/sections/分段对照表.csv.
  "real-robot": {
    ...Te,
    folder: "handoff",
    robot: "Dual-Franka",
    short: "Clear",
    unit: "Objects",
    cuts: [
      [223.3, 436.933333, 785.9, 870, 906.733333, 930.9, 954.1, 965.7, Te.seconds[0]],
      [205, 486, 2009, 2099, 2139, 2189, 2248, 2887, Te.seconds[1]]
    ]
  },
  "robot-packing": {
    ...Fe,
    folder: "packing",
    robot: "Dual-Franka",
    short: "Arrange",
    unit: "Placed",
    cuts: [
      [121.8, 197.2, 282.266667, 376.033334, 463.033334, 551.966667, 648.633334, 773.333334, 899, 1018.866667, 1133.900001, Fe.seconds[0]],
      [170.871667, 463.126667, 866.495, 1620.008333, 1962.685, 2265.21, 2740.475, 3482.785, 3877.75, 4308.195, 4564.035, Fe.seconds[1]]
    ]
  }
}, $n = [
  { ...je[0], file: "full", index: 1 },
  { ...je[1], file: "skim", index: 0 }
];
function Sn(e, t) {
  const { folder: o, title: a, robot: n, seconds: s, rate: r, cuts: i, unit: c } = $e[t], l = `./assets/replays/complete/${o}/`, u = $n.map((S) => ({ ...S, duration: s[S.index], cuts: i[S.index] })), b = Math.round(Math.max(...s) / ye), g = i[0].length;
  e.innerHTML = `
    <h3 class="robot-title" id="${t}-title"><span>${n}</span> ${a}${o === "handoff" || o === "packing" ? " (Hard)" : ""}</h3>
    <div class="real-replay-videos experiment-media" data-robot="${n}">
      ${u.map(({ name: S, file: C, color: q, duration: P }) => `
        <figure class="replay-frame" style="--run-color:${q}" ${C === "full" ? `id="${t}-full"` : ""}>
          <div class="robot-flags">
            <strong>${S}</strong>
            <span class="recording-speed">${b}×</span>
            <span class="clip-end" hidden>✓ Done</span>
          </div>
          <video muted playsinline preload="metadata" poster="${l}${C === "full" ? "full-" : ""}cover.webp"
            aria-label="${S} · ${a} · ${b}×" src="${l}${C}.mp4?v=${r}x"></video>
          <figcaption>
            <small>${c}</small><b data-progress>0 / ${g}</b>
            <span class="robot-progress" aria-hidden="true">${"<i></i>".repeat(g)}</span>
            <small>Time</small><output aria-live="off" data-original-time aria-label="Camera time of ${Ue(P)}">0:00</output>
          </figcaption>
        </figure>`).join("")}
    </div>
    <div class="replay-scrub">
      <button class="button replay-play" id="${t}-stats-play" type="button" aria-label="播放" aria-pressed="false" disabled></button>
      <input id="${t}-time" type="range" min="0" max="${ye}" step="any" value="0" aria-label="播放进度" disabled>
      <label for="${t}-time"><output id="${t}-clock">0:00.0 / ${xe(ye)}</output></label>
    </div>
    <p class="replay-note" data-playback-error role="status" hidden></p>
    ${en}
    <div class="robot-log"><p role="status">Loading request log…</p></div>`;
  const v = [...e.querySelectorAll("figure")].map((S) => ({
    video: S.querySelector("video"),
    time: S.querySelector("[data-original-time]"),
    progress: S.querySelector("[data-progress]"),
    bars: [...S.querySelectorAll(".robot-progress i")]
  }));
  let p, m = [0, 0];
  const y = nn(e, (S) => {
    m = u.map(({ duration: C, cuts: q }, P) => {
      const H = v[P], F = S[P] >= H.video.duration - 1e-3 ? C : Math.min(C, S[P] * r);
      H.time.value = Ue(F);
      const T = q.filter((j) => j <= F).length;
      return H.progress.textContent = `${T} / ${g}`, H.bars.forEach((j, B) => j.classList.toggle("filled", B < T)), T;
    }), p == null || p(m);
  }, u.map((S) => S.duration / r)), $ = e.querySelector(".robot-log");
  return fetch(l + "request-log.json").then(async (S) => {
    if (!S.ok) throw new Error("Request log unavailable");
    const C = await S.json();
    p = ln($, u.map((q) => ({ ...q, points: C[q.index].points })), c), p(m);
  }).catch(() => {
    $.innerHTML = '<p role="status">The request log could not load. Refresh the page to retry.</p>';
  }), y;
}
const Mn = [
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
], se = 10, En = Mn, we = [{ key: "full", name: "Full History", color: "var(--full)" }, { key: "nc", name: "SKIM-Zero", color: "var(--skim)" }], _e = new URL(import.meta.url).searchParams.get("v"), He = (e, t) => `./assets/realtime/${e}/${t}${_e ? "?v=" + encodeURIComponent(_e) : ""}`, An = (e) => e === 0 ? "0" : e >= 1e6 ? `${(e / 1e6).toFixed(2)}M` : `${Math.round(e / 1e3)}k`, Pn = (e) => `${Math.floor(e / 60)}:${String(Math.floor(e % 60)).padStart(2, "0")}`, Rn = `
    <div class="realtime-stage">
      <div class="real-replay-videos experiment-media realtime-pair">
        ${we.map((e) => `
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
        ${we.map((e) => `
          <div class="realtime-bar" style="--run-color:${e.color}">
            <span>${e.name}</span>
            <div class="realtime-track"><i data-bar></i></div>
            <output data-value>0</output>
          </div>`).join("")}
      </div>
    </div>`;
function Ln(e) {
  const t = [...e.querySelectorAll(".realtime-pair video")], o = [...e.querySelectorAll(".realtime-pair figure")], a = o.map((k, h) => {
    const M = k.querySelector("canvas"), E = M.getContext("2d"), d = t[h];
    return d.addEventListener("timeupdate", () => {
      !he.matches && d.readyState >= HTMLMediaElement.HAVE_CURRENT_DATA && (E == null || E.drawImage(d, 0, 0, M.width, M.height));
    }), (f) => {
      E == null || E.clearRect(0, 0, M.width, M.height), M.style.backgroundImage = `url("${f}")`;
    };
  }), n = e.querySelector(".replay-play"), s = e.querySelector(".replay-scrub input"), r = e.querySelector("[data-progress]"), i = [...e.querySelectorAll("[data-speed]")], c = [...e.querySelectorAll("[data-state]")], l = e.querySelectorAll("[data-bar]"), u = e.querySelectorAll("[data-value]"), b = e.querySelector("[data-final]"), g = /* @__PURE__ */ new Map();
  let v, p, m = 0, y = !1, $ = 0, S = 0;
  const C = (k) => (g.has(k) || g.set(k, fetch(He(k, "timeline.json")).then((h) => {
    if (!h.ok) throw new Error("Could not load the episode timing.");
    return h.json();
  })), g.get(k));
  function q(k, h) {
    k.forEach((M, E) => {
      l[E].style.width = `${Math.min(100, M / h * 100)}%`, u[E].value = An(M);
    });
  }
  function P() {
    if (s.value = String(m), r.value = `${xe(m)} / ${xe(se)}`, n.setAttribute("aria-pressed", String(y)), n.setAttribute("aria-label", y ? "Pause" : m >= se ? "Replay" : "Play"), !p) return;
    const k = Math.max(p.full.time, p.nc.time), h = m / se * k;
    b.hidden = m < se;
    const M = we.map((f) => p[f.key]), E = M.map((f) => {
      if (h >= f.time) return { tokens: f.tokens, time: f.time, requests: f.requests };
      const w = f.reqs.filter((R) => R[0] <= h);
      return { tokens: w.reduce((R, A) => R + A[1], 0), time: h, requests: w.length };
    }), d = M.map((f) => h < f.time && f.acts.some(([w, R]) => h >= w && h <= R));
    M.forEach((f, w) => {
      const R = h >= f.time;
      c[w].textContent = d[w] ? "Acting" : "Thinking", c[w].classList.toggle("is-acting", d[w]), c[w].hidden = R, i[w].hidden = R, o[w].querySelector(".clip-end").hidden = !R, o[w].querySelector("[data-clock]").textContent = Pn(E[w].time);
      const A = R ? f.requests : Math.min(f.requests, E[w].requests + 1);
      o[w].querySelector("[data-request-now]").textContent = `${A} / ${f.requests}`;
      const I = o[w].querySelectorAll("[data-progress-bar] i");
      I.forEach((x, O) => x.classList.toggle("filled", (O + 1) / I.length <= E[w].requests / f.requests + 1e-9)), o[w].classList.toggle("is-done", R);
    }), q([E[0].tokens, E[1].tokens], p.full.tokens);
  }
  function H() {
    if (!y) return;
    m = t[0].currentTime;
    const k = t[1];
    !k.seeking && Math.abs(m - k.currentTime) > 0.08 && (k.currentTime = m), P(), $ = requestAnimationFrame(H);
  }
  function F() {
    S++, y = !1, cancelAnimationFrame($), t.forEach((k) => k.pause());
  }
  function T(k) {
    F(), m = Math.max(0, Math.min(k, se)), t.forEach((h) => {
      h.readyState && (h.currentTime = m);
    }), P();
  }
  async function j() {
    if (y) {
      T(t[0].currentTime);
      return;
    }
    if (!p) return;
    T(m >= se ? 0 : m);
    const k = S;
    y = !0, P();
    try {
      await Promise.all(t.map((h) => h.play())), k === S && ($ = requestAnimationFrame(H));
    } catch {
      k === S && (F(), P());
    }
  }
  async function B(k, h) {
    F(), v = k, b.hidden = !0, b.textContent = ut(...k.tokens, ...k.time), q([0, 0], k.tokens[0]), n.disabled = s.disabled = !0, p = void 0, m = 0, P(), t.forEach((d, f) => {
      d.poster = He(k.id, f ? "nc-cover.webp" : "cover.webp"), a[f](d.poster), d.src = He(k.id, we[f].key + "-uniform.mp4");
    });
    const M = await C(k.id);
    if (v !== k) return;
    p = M;
    const E = Math.max(M.full.time, M.nc.time) / se;
    we.forEach((d, f) => {
      i[f].textContent = `${E.toFixed(1)}×`;
      const w = Math.min(M[d.key].requests, 40);
      o[f].querySelector("[data-progress-bar]").innerHTML = "<i></i>".repeat(w);
    }), P(), await Promise.all(t.map((d) => d.readyState ? null : new Promise((f) => d.addEventListener("loadedmetadata", f, { once: !0 })))), v === k && (n.disabled = s.disabled = !1, P(), h && !he.matches && j());
  }
  return n.addEventListener("click", () => {
    j();
  }), s.addEventListener("input", () => T(s.valueAsNumber)), t[0].addEventListener("ended", () => {
    y && t[0].ended && T(se);
  }), document.addEventListener("visibilitychange", () => {
    document.hidden && y && T(t[0].currentTime);
  }), Jt(e, t, n, j), {
    select: (k, h) => {
      k !== v && B(k, h);
    },
    stop: () => {
      y && T(t[0].currentTime);
    }
  };
}
const ze = Object.keys($e).map((e) => ({
  id: e,
  kind: "Real robot",
  label: $e[e].title
})), le = [
  "libero-aap-6",
  "libero-po-4",
  "libero-cap-4",
  // Moka pots, butter, bottle
  "robocasa-cap-5",
  "robocasa-po-1",
  "robocasa-aap-5"
  // Fridge, toaster oven, sink
].map((e) => En.find((t) => t.id === e)), qn = ["Policy Orchestration", "Agent-as-Policy", "Code-as-Policy"], Cn = [...new Set(le.map((e) => e.benchmark))], Qe = {
  ...Object.fromEntries(["blue-bowl", "blue-package", "biscuit", "bottle", "sponge", "pink-plate"].map((e) => ["robot-" + e, "real-robot"])),
  "robot-desk-marker": "robot-desk",
  "robot-desk-tissue": "robot-desk",
  "robot-desk-laptop": "robot-desk",
  "robot-desk-pens": "robot-desk",
  "robot-yam-coca-cola": "robot-yam-double-bottle",
  "robot-yam-home": "robot-yam-double-bottle"
};
function In(e, t) {
  var o;
  return ((o = e.map(({ id: a }, n) => ({ id: a, index: n })).sort((a, n) => n.id.length - a.id.length).find(({ id: a }) => t === a || t.startsWith(`${a}-`))) == null ? void 0 : o.index) ?? -1;
}
function On(e) {
  return e.map(({ id: t, label: o }, a) => `<div class="experiment-panel" id="${t}" role="tabpanel" aria-labelledby="${t}-tab"${a ? " hidden" : ""} tabindex="0">
    <p data-replay-loading role="status">Loading ${o} recording…</p>
  </div>`).join("");
}
const Tn = `
  <section class="part" aria-labelledby="simulation-tasks">
    <h3 class="experiment-group-title" id="simulation-tasks">Simulation experiments</h3>
    <p class="experiment-analysis">
      We evaluate frozen robot-use agents on LIBERO-PRO and RoboCasa365 across three paradigms: Policy Orchestration, Agent-as-Policy, and Code-as-Policy.
      Each video pair compares Full History and SKIM-Zero on the same task with the same random seed.
    </p>
    <div class="experiment-workspace">
      <div class="simulation-picker">
        <div class="simulation-options" role="group" aria-label="Benchmark" data-simulation="benchmark">
          ${Cn.map((e) => `<button type="button" value="${e}">${e}</button>`).join("")}
        </div>
        <div class="simulation-options" role="group" aria-label="Paradigm" data-simulation="paradigm">
          ${qn.map((e) => `<button type="button" value="${e}">${e}</button>`).join("")}
        </div>
        <div id="simulation-instruction" aria-live="polite"></div>
      </div>
      <div class="experiment-panel realtime-panel" id="simulation-realtime" role="region" aria-label="Real-time comparison" tabindex="0">${Rn}</div>
    </div>
  </section>
  <section class="part" aria-labelledby="robot-tasks">
    <h3 class="experiment-group-title" id="robot-tasks">Real-world experiments</h3>
    <p class="experiment-analysis">
      We conduct paired real-world evaluations of Full History and SKIM-Zero across six task settings on YAM, AGIBOT G2, and Dual-Franka.
      The tasks include bottle sorting, tabletop organization, workspace clearing, and object arrangement.
    </p>
    <div class="robot-workspace">
      <div class="experiment-tabs robot-tabs" role="tablist" aria-label="Real-world tasks">
        ${ze.map(({ id: e, label: t }, o) => `
          <button id="${e}-tab" type="button" role="tab" aria-controls="${e}" aria-label="${t}" aria-selected="${o === 0}" tabindex="${o === 0 ? 0 : -1}">
            <img src="./assets/replays/complete/${$e[e].folder}/cover.webp" alt="" loading="lazy" decoding="async">
            <span>${t}</span><span>${$e[e].short}</span>
          </button>`).join("")}
      </div>
      ${On(ze)}
    </div>
  </section>`;
function Fn(e, t) {
  const o = t.map(({ id: l }) => e.querySelector(`#${l}-tab`)), a = t.map(({ id: l }) => e.querySelector(`#${l}`)), n = a.map(() => {
  }), s = a.map(() => !1);
  let r = 0;
  function i(l) {
    s[l] || (s[l] = !0, n[l] = Sn(a[l], t[l].id));
  }
  const c = ht(o, a, (l) => {
    var u;
    l !== r && ((u = n[r]) == null || u.call(n)), r = l, i(l);
  });
  return (l, u = !1) => {
    const b = In(t, l);
    b >= 0 ? c(b) : u && c(0);
  };
}
function pt(e) {
  const t = le.find((a) => a.id === e);
  if (t) return t;
  const o = e.startsWith("libero") ? "LIBERO-PRO" : e.startsWith("robocasa") ? "RoboCasa365" : "";
  return le.find((a) => a.benchmark === o);
}
function Bn(e) {
  const t = e.querySelectorAll('[data-simulation="benchmark"] button'), o = e.querySelectorAll('[data-simulation="paradigm"] button'), a = e.querySelector("#simulation-instruction"), n = Ln(e.querySelector("#simulation-realtime"));
  let s = le[0];
  function r(i, c) {
    s = i, t.forEach((l) => l.setAttribute("aria-pressed", String(l.value === s.benchmark))), o.forEach((l) => l.setAttribute("aria-pressed", String(l.value === s.paradigm))), a.textContent = s.instruction, n.select(s, c);
  }
  return t.forEach((i) => i.addEventListener("click", () => {
    i.value !== s.benchmark && r(le.find((c) => c.benchmark === i.value), !0);
  })), o.forEach((i) => i.addEventListener("click", () => {
    r(le.find((c) => c.benchmark === s.benchmark && c.paradigm === i.value), !0);
  })), (i, c = !1) => {
    const l = pt(i);
    l ? r(l, !1) : c && r(le[0], !1);
  };
}
function ht(e, t, o) {
  function a(n) {
    t.forEach((s, r) => {
      s.hidden = r !== n;
    }), e.forEach((s, r) => {
      s.setAttribute("aria-selected", String(r === n)), s.tabIndex = r === n ? 0 : -1;
    }), o == null || o(n);
  }
  return e.forEach((n, s) => {
    function r(i) {
      a(i), history.replaceState(null, "", `#${t[i].id}`);
    }
    n.addEventListener("click", () => r(s)), n.addEventListener("keydown", (i) => {
      const c = i.key;
      if (!["ArrowRight", "ArrowLeft", "Home", "End"].includes(c)) return;
      i.preventDefault();
      const l = c === "Home" ? 0 : c === "End" ? e.length - 1 : (s + (c === "ArrowRight" ? 1 : -1) + e.length) % e.length;
      r(l), e[l].focus({ preventScroll: !0 });
    });
  }), a;
}
function Hn(e) {
  const t = Fn(e, ze), o = Bn(e);
  function a(n, s = !1) {
    const r = Object.keys(Qe).find((c) => n === c || n.startsWith(c + "-")), i = !r && !le.some((c) => c.id === n) && pt(n);
    if (r || i) {
      n = r ? Qe[r] : n;
      const c = r ? n : "simulation-tasks";
      history.replaceState(null, "", "#" + c);
      const l = document.getElementById(c);
      requestAnimationFrame(() => l == null ? void 0 : l.scrollIntoView({ behavior: "instant" }));
    }
    t(n, s), o(n, s);
  }
  return a(location.hash.slice(1), !0), a;
}
const mt = {
  benchmark: "LIBERO-PRO",
  name: "LIBERO-10",
  results: [
    ["Policy Orch.", [61.67, 73.33, 11.67], [819.57, 370.14, -54.84], [299.06, 218.07, -27.08]],
    ["Agent-as-Policy", [80, 80, 0], [1276.13, 472.46, -62.98], [252.34, 178.16, -29.4]],
    ["Code-as-Policy", [51.67, 65, 13.33], [424.43, 249.88, -41.13], [271.01, 225.51, -16.79]]
  ]
}, Nn = [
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
  mt,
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
], De = ["Arrange Objects (Hard)", [30, 70], [18.54, 4.33], [3101.33, 1370.43]], jn = [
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
      De
    ]
  }
], Ae = [
  {
    id: "table-1",
    title: "Simulation",
    summary: mt,
    group: "Suite",
    label: "Paradigm",
    unit: "k",
    groups: Nn
  },
  {
    id: "figure-5",
    title: "Real World",
    summary: { name: De[0], results: [De] },
    group: "Platform",
    label: "Task",
    unit: "M",
    groups: jn
  }
];
function ft([e, t, o], a) {
  return o ?? (a ? t - e : (t - e) / e * 100);
}
function Vn(e, t) {
  const [o, a] = e, n = t === 0, s = ft(e, n), r = n ? a - o : o - a, i = r === 0 ? " is-tie" : "", c = s < 0 ? "−" : "+", l = s === 0 ? "" : `${c}${Math.abs(s).toFixed(2)}${n ? " pp" : "%"}`, u = (b, g) => g ? `<strong>${b.toFixed(2)}</strong>` : b.toFixed(2);
  return [
    `<td class="result-full${i}">${u(o, r < 0)}</td>`,
    `<td class="result-skim${r > 0 ? " is-win" : i}">${u(a, r > 0)}<span class="result-change${r < 0 ? " is-worse" : ""}">${l}</span></td>`
  ];
}
function Je({ id: e, group: t, label: o, unit: a, groups: n }, s) {
  const r = ["Success Rate (%) ↑", `Input Tokens (${a}) ↓`, "Latency (s) ↓"], i = s ? `
    <tr><th scope="col">Method</th>
      <th scope="col">Success Rate<br>(%) ↑</th><th scope="col">Input Tokens<br>(${a}) ↓</th><th scope="col">Latency<br>(s) ↓</th></tr>` : `
    <tr><th scope="col" rowspan="2">${t}</th><th scope="col" rowspan="2">${o}</th>
      ${r.map((l) => `<th scope="colgroup" colspan="2">${l}</th>`).join("")}</tr>
    <tr>${r.map(() => '<th scope="col" class="result-full">Full History</th><th scope="col" class="result-skim">SKIM-Zero</th>').join("")}</tr>`, c = n.map(({ name: l, benchmark: u, results: b }, g) => {
    var y;
    const v = u !== ((y = n[g - 1]) == null ? void 0 : y.benchmark) ? u : "", p = b.map(([$, ...S], C) => {
      const q = S.map(Vn);
      return s ? `<tbody>
          <tr class="result-task"><th scope="rowgroup" colspan="4">${l} — ${$}</th></tr>
          <tr><th scope="row" class="result-full">Full History</th>${q.map((P) => P[0]).join("")}</tr>
          <tr><th scope="row" class="result-skim">SKIM-Zero</th>${q.map((P) => P[1]).join("")}</tr>
        </tbody>` : `<tr>
        ${C ? "" : `<th scope="rowgroup" rowspan="${b.length}">${l}</th>`}
        <th scope="row">${$}</th>${q.flat().join("")}</tr>`;
    }).join("");
    return (v ? `<tbody class="result-band"><tr><th colspan="${s ? 4 : 8}">${v}</th></tr></tbody>` : "") + (s ? p : `<tbody>${p}</tbody>`);
  }).join("");
  return `<table class="result-table ${s ? "compact" : "wide"}" aria-labelledby="${e}-title">
    ${s ? "" : `<colgroup><col><col></colgroup>${r.map(() => '<colgroup><col class="result-full"><col></colgroup>').join("")}`}
    <thead>${i}</thead>${c}
  </table>`;
}
function zn({ title: e, summary: t }) {
  const o = t.results;
  function a(n) {
    const s = n === 1, i = o.reduce((l, u) => l + ft(u[n], s), 0) / o.length;
    return `${i < 0 ? "−" : i > 0 ? "+" : ""}${Math.abs(i).toFixed(1)}${s ? " pp" : "%"}`;
  }
  return `<div class="result-summary">
    <h3>${e} <span>${t.name}</span></h3>
    <dl class="evaluation-metrics">
      <div><dt>Success Rate</dt><dd>${a(1)}</dd></div>
      <div><dt>Input Tokens</dt><dd>${a(2)}</dd></div>
      <div><dt>Wall-Clock Latency</dt><dd>${a(3)}</dd></div>
    </dl>
  </div>`;
}
const Dn = `
  <header class="section-head evaluation">
    <h2 id="experiments-title">Experiments</h2>
    <p class="section-intro">
      We compare <strong class="evaluation-full">Full History</strong> and <strong class="evaluation-skim">SKIM-Zero</strong> using frozen robot-use agents across three paradigms.
      In simulation, we evaluate four LIBERO-PRO suites (Object, Spatial, Goal, and LIBERO-10) and two RoboCasa365 suites (Atomic and Composite-seen).
      We also conduct paired trials across six real-world task settings on Dual-Franka, YAM, and AGIBOT G2.
    </p>
  </header>
  <section class="results-view part" id="results" aria-label="Experiment results">
    ${Ae.map(zn).join("")}
    <details class="result-details">
      <summary><span>Show table</span><span>Hide table</span></summary>
      <div class="result-tabs" id="results-title" role="tablist" aria-label="Results">
        ${Ae.map((e, t) => `
          <button type="button" id="${e.id}-title" role="tab" aria-controls="${e.id}-panel" aria-selected="${t === 0}" tabindex="${t ? -1 : 0}">${e.title}</button>`).join("")}
      </div>
      ${Ae.map((e, t) => `<div role="tabpanel" id="${e.id}-panel" aria-labelledby="${e.id}-title" tabindex="0"${t ? " hidden" : ""}>
        <div class="result-group" id="${e.id}">${Je(e, !1)}${Je(e, !0)}</div>
      </div>`).join("")}
    </details>
  </section>`;
function Gn(e) {
  const t = [...e.querySelectorAll('#results [role="tab"]')], o = [...e.querySelectorAll('#results [role="tabpanel"]')], a = ht(t, o);
  return (n) => {
    const s = Ae.findIndex(({ id: r }) => n === r || n === r + "-panel" || n === r + "-title");
    s >= 0 && a(s);
  };
}
const me = (e, t = 0, o = 1) => Math.max(t, Math.min(o, e)), Wn = (e) => {
  const t = me(e);
  return t * t * (3 - 2 * t);
};
function Kn(e) {
  var b;
  const t = matchMedia("(prefers-reduced-motion: reduce)"), o = /* @__PURE__ */ new Map();
  let a = 0, n = 0, s = 0;
  function r(g) {
    a = 0;
    const v = n ? Math.min(0.08, (g - n) / 1e3) : 0;
    if (n && g - n < 32 && !i()) {
      a = requestAnimationFrame(r);
      return;
    }
    n = g, i() || (s += v), o.forEach((p) => {
      p.visible && p.draw(s, i() ? 0 : v);
    }), !i() && [...o.values()].some((p) => p.visible) && (a = requestAnimationFrame(r));
  }
  function i() {
    return t.matches || document.hidden || !u;
  }
  function c() {
    a || (n = 0, a = requestAnimationFrame(r));
  }
  function l() {
    e.dataset.motion = i() ? "paused" : "running", c();
  }
  const u = typeof IntersectionObserver > "u" ? null : new IntersectionObserver((g) => {
    g.forEach((v) => {
      const p = o.get(v.target);
      p && (p.visible = v.isIntersecting);
    }), c();
  }, { rootMargin: "60px 0px" });
  return (b = t.addEventListener) == null || b.call(t, "change", l), document.addEventListener("visibilitychange", l), l(), {
    get reduced() {
      return t.matches || !u;
    },
    get paused() {
      return i();
    },
    refresh: c,
    watch(g, v) {
      o.set(g, { draw: v, visible: !u }), u == null || u.observe(g), v(s, 0);
    }
  };
}
function Yn(e, t) {
  const o = (a) => {
    const n = Math.sin(a * 127.1 + 311.7) * 43758.5453;
    return n - Math.floor(n);
  };
  e.querySelectorAll("#context .section-head").forEach((a) => {
    const n = document.createElement("canvas");
    n.width = 360, n.height = 240, n.className = "particle-glyph", n.setAttribute("aria-hidden", "true"), a.append(n), a.classList.add("has-glyph");
    const s = document.createElement("canvas");
    s.width = 60, s.height = 40;
    const r = s.getContext("2d");
    r.strokeStyle = "#fff", r.fillStyle = "#fff", r.lineWidth = 2, [10, 23, 36, 49].forEach((p, m) => r.fillRect(p, 32 - (m + 1) * 6, 6, (m + 1) * 6)), r.fillRect(7, 34, 50, 1);
    const i = r.getImageData(0, 0, 60, 40).data, c = [];
    for (let p = 0; p < 40; p++) for (let m = 0; m < 60; m++) {
      if (i[(p * 60 + m) * 4 + 3] < 100) continue;
      const y = p * 60 + m, $ = Math.sqrt(-2 * Math.log(Math.max(1e-4, o(y + 1)))) * 90, S = o(y + 2) * Math.PI * 2;
      c.push({ x: m * 6, y: p * 6, x0: 180 + Math.cos(S) * $, y0: 120 + Math.sin(S) * $, delay: o(y + 3) * 0.24 });
    }
    const l = n.getContext("2d"), u = getComputedStyle(a), b = u.getPropertyValue("--ink").trim(), g = u.getPropertyValue("--signal").trim();
    let v = 0;
    t.watch(a, (p, m) => {
      const y = n.getBoundingClientRect().top, $ = t.reduced ? 1 : me((innerHeight * 0.95 - y) / Math.max(1, innerHeight * 0.6));
      v += ($ - v) * (m ? 1 - Math.exp(-m / 0.14) : 1), l.clearRect(0, 0, 360, 240), l.fillStyle = b;
      for (let S = 0; S < 180; S++) {
        const C = o(S + Math.floor(p * 2) * 53);
        C < 0.65 || (l.globalAlpha = (0.08 + C * 0.1) * (1 - v * 0.6), l.fillRect(Math.floor(o(S) * 60) * 6, Math.floor(o(S + 9) * 40) * 6, 3, 3));
      }
      c.forEach((S, C) => {
        const q = Wn((v - S.delay) / (1 - S.delay)), P = S.x0 + (S.x - S.x0) * q, H = S.y0 + (S.y - S.y0) * q;
        l.fillStyle = C % 11 === 0 ? g : b, l.globalAlpha = 0.35 + q * 0.6, l.fillRect(P, H, 1.5 + q * 2, 1.5 + q * 2), q > 0 && q < 0.95 && (l.strokeStyle = g, l.globalAlpha = 0.1 * Math.sin(q * Math.PI), l.beginPath(), l.moveTo(S.x0, S.y0), l.lineTo(P, H), l.stroke());
      }), l.globalAlpha = 1, n.dataset.progress = v.toFixed(2);
    });
  });
}
function Zn(e, t) {
  if (typeof IntersectionObserver > "u") return;
  const o = new IntersectionObserver((a) => a.forEach((n) => {
    n.isIntersecting && (n.target.classList.add("is-revealed"), o.unobserve(n.target), n.target.matches(".results") && n.target.querySelectorAll("dd").forEach((s) => {
      const r = s.textContent, i = r.match(/^([−+]?)(\d+(?:\.\d+)?)(.*)$/);
      if (!i || r.includes("→") || t.reduced || t.paused) return;
      const c = performance.now(), l = i[2].includes(".") ? 1 : 0;
      function u(b) {
        const g = t.paused ? 1 : me((b - c) / 1100);
        s.textContent = i[1] + (Number(i[2]) * (1 - Math.pow(1 - g, 3))).toFixed(l) + i[3], g < 1 ? requestAnimationFrame(u) : s.textContent = r;
      }
      requestAnimationFrame(u);
    }));
  }), { threshold: 0.16 });
  e.querySelectorAll(".section-head h2, .results").forEach((a) => {
    if (a.matches("h2")) {
      const n = document.createElement("span");
      n.className = "reveal-line";
      const s = document.createElement("span");
      s.append(...a.childNodes), n.append(s), a.append(n);
    }
    a.classList.add("scroll-reveal"), o.observe(a);
  });
}
function Un(e) {
  const t = Kn(e);
  Yn(e, t), Zn(e, t);
}
function Xn() {
  const e = document.querySelector(".section-nav"), t = [...e.querySelectorAll("a")].map((r) => ({
    link: r,
    target: document.getElementById(r.hash.slice(1))
  })), o = e.querySelector(".section-toggle");
  let a;
  function n() {
    o.getAttribute("aria-expanded") === "true" && o.setAttribute("aria-expanded", "false");
  }
  function s() {
    const r = t[0].target.getBoundingClientRect().top > 1;
    if (e.hidden !== r && (e.hidden = r, n()), r) return;
    const i = (o.offsetHeight ? e.offsetHeight : 0) + 48;
    let c = t[0];
    for (const l of t) {
      if (l.target.getBoundingClientRect().top > i) break;
      c = l;
    }
    scrollY + innerHeight >= document.documentElement.scrollHeight - 2 && (c = t[t.length - 1]), a !== c.link && (a == null || a.removeAttribute("aria-current"), a = c.link, a.setAttribute("aria-current", "location"));
  }
  o.addEventListener("click", () => {
    o.setAttribute("aria-expanded", String(o.getAttribute("aria-expanded") !== "true"));
  }), document.addEventListener("click", (r) => {
    o.contains(r.target) || n();
  }), e.addEventListener("focusout", (r) => {
    e.contains(r.relatedTarget) || n();
  }), e.addEventListener("keydown", (r) => {
    r.key === "Escape" && o.getAttribute("aria-expanded") === "true" && (n(), o.focus());
  }), window.addEventListener("scroll", s, { passive: !0 }), window.addEventListener("resize", s), window.addEventListener("hashchange", s), new ResizeObserver(s).observe(document.body), s();
}
function _n(e) {
  if (typeof IntersectionObserver > "u" || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const t = [
    ["#overview-title", "rise"],
    ["#overview-video", "rise"],
    ["#overview .part, #experiments .part", "rise"],
    ["#method .section-head", "rise"],
    ["#experiments .section-head", "rise"],
    [".method-film", "rise"],
    [".simulation-results", "rise"],
    [".paper-results", "rise"],
    [".citation", "rise"],
    [".footer", "rise"]
  ], o = new IntersectionObserver((a) => {
    a.filter((s) => s.isIntersecting).map((s) => s.target).sort((s, r) => s.getBoundingClientRect().top - r.getBoundingClientRect().top).forEach((s, r) => {
      s.style.getPropertyValue("--enter-delay") || s.style.setProperty("--enter-delay", `${Math.min(r, 4) * 90}ms`), s.classList.add("is-in"), o.unobserve(s);
    });
  }, { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });
  for (const [a, n] of t)
    e.querySelectorAll(a).forEach((s, r) => {
      var i;
      s.getBoundingClientRect().top < innerHeight || (s.classList.add("enter", `enter-${n}`), (i = s.parentElement) != null && i.classList.contains("grid") && s.style.setProperty("--enter-delay", `${r * 90}ms`), o.observe(s));
    });
}
function Qn() {
  const e = document.getElementById("section-links");
  if (!e) return;
  const t = document.createElement("span"), o = document.createElement("span"), a = document.createElement("span");
  t.className = "nav-rail", o.className = "nav-rail-fill", a.className = "nav-rail-dot", t.setAttribute("aria-hidden", "true"), t.append(o, a), e.prepend(t);
  const n = [...e.querySelectorAll("a")].map((c) => ({ link: c, target: document.getElementById(c.hash.slice(1)) })).filter((c) => c.target !== null);
  if (!n.length) return;
  let s = !1;
  function r() {
    if (s = !1, !e.offsetParent) return;
    const c = e.getBoundingClientRect(), l = n.map(({ link: m }) => {
      const y = m.getBoundingClientRect();
      return y.top + y.height / 2 - c.top;
    }), u = l[0], b = l[l.length - 1];
    t.style.top = u + "px", t.style.height = b - u + "px";
    const g = innerHeight / 3, v = n.map(({ target: m }) => m.getBoundingClientRect().top);
    let p = u;
    if (scrollY + innerHeight >= document.documentElement.scrollHeight - 2) p = b;
    else for (let m = 0; m < n.length && !(v[m] > g); m++) {
      const y = m + 1 < n.length ? Math.min(1, (g - v[m]) / Math.max(1, v[m + 1] - v[m])) : 0;
      p = l[m] + y * ((m + 1 < l.length ? l[m + 1] : l[m]) - l[m]);
    }
    o.style.height = p - u + "px", a.style.top = p - u + "px";
  }
  const i = () => {
    s || (s = !0, requestAnimationFrame(r));
  };
  addEventListener("scroll", i, { passive: !0 }), addEventListener("resize", i), new ResizeObserver(i).observe(document.body), r();
}
const ve = matchMedia("(prefers-reduced-motion: reduce)"), ie = (e) => {
  const t = me(e);
  return t * t * (3 - 2 * t);
};
function Jn() {
  const e = document.createElement("canvas"), t = e.width = 192, o = e.height = 90, a = e.getContext("2d"), n = a.createImageData(t, o), s = Float32Array.from({ length: 16384 }, Math.random), r = (c, l) => s[(c & 127) + ((l & 127) << 7)];
  function i(c, l) {
    const u = Math.floor(c), b = Math.floor(l), g = ie(c - u), v = ie(l - b);
    return (r(u, b) * (1 - g) + r(u + 1, b) * g) * (1 - v) + (r(u, b + 1) * (1 - g) + r(u + 1, b + 1) * g) * v;
  }
  for (let c = 0; c < o; c++) for (let l = 0; l < t; l++) {
    const u = l / t, b = c / o, g = 4 * (c * t + l), v = u * 7, p = b * 6 + 1.8 * i(u * 4, b * 2) + 0.6 * Math.sin(u * 8), m = i(v, p) * 0.56 + i(v * 2.4, p * 2.4) * 0.26 + i(v * 6, p * 6) * 0.13 + i(v * 14, p * 14) * 0.05, y = Math.pow(Math.sin(u * Math.PI) * Math.sin(b * Math.PI), 1.55);
    n.data[g] = 38 + m * 38, n.data[g + 1] = 76 + m * 44, n.data[g + 2] = 134 + m * 68, n.data[g + 3] = 255 * y * ie((m - 0.29) / 0.46);
  }
  return a.putImageData(n, 0, 0), e;
}
let ea;
function ta(e) {
  const t = document.createElement("canvas"), o = t.getContext("2d");
  if (!o) return;
  const a = document.createElement("span");
  a.className = "chapter-rule", a.setAttribute("aria-hidden", "true"), a.append(t), e.classList.add("forming-rule"), e.append(a);
  let n = 0, s;
  function r() {
    cancelAnimationFrame(n), a.remove(), e.classList.remove("forming-rule");
  }
  const { width: i, height: c } = a.getBoundingClientRect();
  if (i < 2) {
    r();
    return;
  }
  const l = Math.min(2, devicePixelRatio || 1);
  t.width = Math.ceil(i * l), t.height = Math.ceil(108 * l), o.scale(l, l);
  const u = getComputedStyle(e), b = u.getPropertyValue("--lagoon").trim(), g = [b, u.getPropertyValue("--ocean"), u.getPropertyValue("--jade"), "#679fc9", "#696eae"], v = ea ?? (ea = Jn()), p = o.createLinearGradient(0, 0, i, 0), m = Math.min(0.14, 52 / i);
  p.addColorStop(0, "transparent"), p.addColorStop(m, "black"), p.addColorStop(1 - m, "black"), p.addColorStop(1, "transparent");
  const y = Math.min(1, 0.46 + i / 950), $ = Math.random, S = Math.PI * 2, C = Math.round(1.5 * i), q = Array.from({ length: C }, (F, T) => {
    const j = T / C, B = j * S, k = Math.sin(B * 1.7 + 1.4) * 10 + Math.sin(B * 3.2) * 4;
    return {
      dest: j,
      color: g[T % g.length],
      drift: ($() - 0.5) * 106 * y,
      high: (k + ($() + $() + $() - 1.5) * 33) * y,
      angle: $() * S,
      radius: 0.35 + $() ** 3 * 1.04,
      alpha: 0.4 + 0.6 * $(),
      wait: 0.07 * $() + 0.16 * Math.abs(j - 0.5),
      speed: 0.51 + 0.26 * $()
    };
  }), P = Array.from({ length: Math.max(6, Math.ceil(i / 48)) }, (F, T) => ({
    x: (T + 0.4) / Math.max(6, Math.ceil(i / 48)),
    phase: $() * S,
    length: (130 + $() * 164) * y,
    dir: $() > 0.5 ? 1 : -1
  })), H = (F) => {
    s ?? (s = F);
    const T = me((F - s) / 1390);
    if (T >= 1 || ve.matches || document.hidden) {
      r();
      return;
    }
    o.clearRect(0, 0, i, 108);
    const j = ie(T / 0.17), B = 1 - ie((T - 0.09) / 0.8);
    o.globalAlpha = j * (1 - ie((T - 0.66) / 0.32)) * 0.27;
    for (const k of P) {
      const h = k.x * i + Math.sin(k.phase + T * 3.9) * 29 * B, M = 54 + (13 * Math.sin(k.x * 10 + T * 3.6) + 10 * k.dir) * B * y, E = y * (60 * B + 3);
      o.drawImage(v, h - k.length / 2, M - E / 2, k.length, E);
    }
    for (const k of q) {
      const h = ie((T - k.wait) / k.speed), M = 1 - h;
      if (M < 1e-3) continue;
      const E = k.angle + T * 5, d = k.dest * i + M * (k.drift + Math.cos(E) * 12), f = 54 + M * (k.high + Math.sin(E + k.dest * 12) * 6 * y);
      o.fillStyle = k.color, o.globalAlpha = j * k.alpha * (0.76 + 0.24 * Math.sin(E * 2)) * (1 - ie((h - 0.88) / 0.12)), o.beginPath(), o.arc(d, f, k.radius * (0.62 + 0.38 * M), 0, S), o.fill();
    }
    o.globalCompositeOperation = "destination-in", o.globalAlpha = 1, o.fillStyle = p, o.fillRect(0, 0, i, 108), o.globalCompositeOperation = "source-over", o.fillStyle = b;
    for (let k = 0; k < i; k += 2) {
      const h = k / i, M = 0.48 + 0.13 * Math.abs(h - 0.5) + 0.045 * Math.sin(h * 12), E = h < 0.45 ? 1 - 0.65 * h / 0.45 : 0.35 * (1 - h) / 0.55;
      o.globalAlpha = ie((T - M) / 0.34) * E, o.fillRect(k, 54 - c / 2, 2, c);
    }
    n = requestAnimationFrame(H);
  };
  return n = requestAnimationFrame(H), r;
}
function na(e) {
  const t = /* @__PURE__ */ new Map(), o = new IntersectionObserver((a) => {
    var n, s;
    for (const { target: r, isIntersecting: i, intersectionRatio: c } of a)
      i ? c >= 0.48 && !t.has(r) && !ve.matches && ((s = r.closest(".enter")) == null || s.classList.add("is-in"), t.set(r, ta(r))) : ((n = t.get(r)) == null || n(), t.delete(r));
  }, { threshold: [0, 0.48] });
  e.querySelectorAll("#overview-title, #method-title, #experiments-title, #citation-title").forEach((a) => o.observe(a)), ve.addEventListener("change", () => t.forEach((a) => a == null ? void 0 : a()));
}
function aa(e) {
  const t = /* @__PURE__ */ new Map(), o = new IntersectionObserver((a) => {
    for (const { target: n, isIntersecting: s, intersectionRatio: r } of a) {
      if (!s || r < 0.68) continue;
      o.unobserve(n);
      const i = n.closest(".enter"), c = i && !i.classList.contains("is-in") ? 260 : 150;
      i == null || i.classList.add("is-in"), setTimeout(t.get(n), c);
    }
  }, { threshold: 0.68, rootMargin: "0px 0px -4% 0px" });
  for (const a of e.querySelectorAll("#overview .part > h3, #experiments .experiment-group-title")) {
    let n = function() {
      u.isConnected || ve.matches || document.hidden || (i.append(u), i.classList.add("rolling"), setTimeout(() => {
        i.classList.remove("rolling"), u.remove();
      }, Math.ceil(l * (c - 1)) + 365));
    }, s = function(p) {
      p.pointerType !== "touch" && (p.type === "pointermove" && Math.hypot(p.clientX - g, p.clientY - v) <= 3 || (g = p.clientX, v = p.clientY, n()));
    };
    const r = a.textContent.trim(), i = document.createElement("span");
    i.className = "turn-type", i.textContent = r, a.replaceChildren(i);
    const c = r.replace(/\s/g, "").length, l = Math.min(39, 470 / Math.max(1, c - 1)), u = document.createElement("span");
    u.className = "turn-faces", u.setAttribute("aria-hidden", "true");
    let b = 0;
    for (const p of r.split(/(\s+)/)) {
      if (!p.trim()) {
        u.append(p);
        continue;
      }
      const m = document.createElement("span");
      m.className = "turn-word";
      for (const y of p) {
        const $ = document.createElement("span"), S = document.createElement("span");
        S.textContent = y, $.className = "turn-letter", $.dataset.face = y, $.style.setProperty("--phase", Math.round(l * b++) + "ms"), $.append(S), m.append($);
      }
      u.append(m);
    }
    let g = 0, v = 0;
    i.addEventListener("pointerenter", s), i.addEventListener("pointermove", s), i.addEventListener("pointerdown", (p) => {
      p.pointerType === "touch" && n();
    }), t.set(a, n), o.observe(a);
  }
}
function oa(e) {
  var o;
  const t = "#paper-abstract-text, .glance-intro p, .method-intro, .evaluation .section-intro";
  for (const a of e.querySelectorAll(t)) {
    let n = function(c) {
      clearTimeout(i), r !== c && (r == null || r.classList.remove("lit"), c == null || c.classList.add("lit"), r = c, a.classList.toggle("has-focus", !!c));
    };
    const s = a.querySelectorAll("strong, [data-film-jump], [data-figure-selection]");
    if (!s.length) continue;
    for (const c of [...a.childNodes]) {
      if (c.nodeType !== Node.TEXT_NODE || !((o = c.textContent) != null && o.trim())) continue;
      const l = document.createElement("span");
      c.replaceWith(l), l.append(c);
    }
    a.classList.add("focus-copy");
    let r, i;
    for (const c of s)
      c.addEventListener("pointerenter", (l) => {
        l.pointerType !== "touch" && n(c);
      }), c.addEventListener("pointerleave", (l) => {
        l.pointerType !== "touch" && r === c && n();
      }), c.addEventListener("focus", () => {
        c.matches(":focus-visible") && n(c);
      }), c.addEventListener("blur", () => n()), c.addEventListener("pointerdown", (l) => {
        l.pointerType === "touch" && (n(c), i = window.setTimeout(() => n(), 1200));
      }), c.addEventListener("pointercancel", () => n());
  }
}
function ra(e) {
  for (const t of e.querySelectorAll(".robot-tabs [role=tab]")) {
    let o = function(c) {
      s = c, n || (n = requestAnimationFrame(i));
    };
    const a = document.createElement("div");
    a.className = "task-slot", a.setAttribute("role", "presentation"), t.replaceWith(a), a.append(t);
    let n = 0, s;
    const r = () => {
      cancelAnimationFrame(n), n = 0, t.classList.remove("tracking");
      for (const c of ["--rx", "--ry", "--mx", "--my", "--foil-x"]) t.style.removeProperty(c);
    }, i = () => {
      if (n = 0, ve.matches) return;
      const c = a.getBoundingClientRect(), l = me((s.clientX - c.left) / c.width), u = me((s.clientY - c.top) / c.height);
      t.style.setProperty("--rx", (0.5 - u) * 15 + "deg"), t.style.setProperty("--ry", (l - 0.5) * 20 + "deg"), t.style.setProperty("--mx", l * 100 + "%"), t.style.setProperty("--my", u * 100 + "%"), t.style.setProperty("--foil-x", 91 - 82 * l + "%"), t.classList.add("tracking");
    };
    a.addEventListener("pointerenter", o), a.addEventListener("pointermove", o), a.addEventListener("pointerleave", r), a.addEventListener("pointercancel", r), a.addEventListener("pointerup", (c) => {
      c.pointerType === "touch" && r();
    }), ve.addEventListener("change", r);
  }
}
function sa(e) {
  "IntersectionObserver" in window && (na(e), aa(e)), oa(e), ra(e);
}
const U = document.querySelector("#app");
if (!U) throw new Error("Missing #app root element.");
const ia = {
  tokens: { label: "Input tokens", values: [20.1, 4.3], unit: "M", reduction: "78.6%" },
  latency: { label: "Latency", values: [81.7, 20.2], unit: " min", reduction: "75.3%" }
};
U.querySelector("#glance").insertAdjacentHTML("beforeend", Xt);
U.insertAdjacentHTML("beforeend", `
  <section class="shell section section-tint" id="method" aria-labelledby="method-title">
    <header class="section-head">
      <h2 id="method-title">Method</h2>
      <p class="method-intro">
        SKIM independently <a href="#method-video" role="button" data-film-jump="Score" aria-controls="method-video" aria-label="scores, play the scoring example">scores</a> historical records across four modalities: visual observations, textual plans, action feedback, and experience memory.
        For each modality, SKIM ranks records by their scores and retains the smallest subset that reaches the target <a href="#method-video" role="button" data-film-jump="Select" aria-controls="method-video" aria-label="cumulative score coverage, play the selection example">cumulative score coverage</a>.
        The selected history is then arranged behind a <a href="#method-video" role="button" data-film-jump="Render" aria-controls="method-video" aria-label="stable prefix, play context rendering">stable prefix</a> and combined with the <strong>intact current observation</strong> to construct a compact decision state for the frozen robot-use agent.
      </p>
    </header>
    ${At}
  </section>
  <section class="shell section" id="experiments" aria-labelledby="experiments-title">
    ${Dn}
    ${Tn}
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
    <div class="citation-block">
      <button type="button" class="button citation-copy" aria-controls="bibtex" aria-live="polite">Copy</button>
      <pre tabindex="0" role="group" aria-label="BibTeX"><code id="bibtex">@misc{rao2026selectioncompressionadaptivecontext,
  title         = {Selection, Not Compression: Adaptive Context Management for Embodied Agents in Long-Horizon Manipulation},
  author        = {Jiaji Rao and Shengbang Liu and Yixian Zhang and Xinyu Shi and Chang Ge and Yuyang Yan and Yufan Chen and Zhilong Wan and Wenbo Li and Wenhao Tang and Yang Zhao and Gongyue Teng and Feng Gao and Ziyu Xiong and Guanghui Ren and Maoqing Yao and Yu Wang and Wenbo Ding and Chao Yu},
  year          = {2026},
  eprint        = {2612.39037},
  archivePrefix = {arXiv},
  primaryClass  = {cs.RO},
  url           = {https://arxiv.org/abs/2612.39037},
}</code></pre>
    </div>
  </section>
  <footer class="shell footer"><a class="wordmark" href="#top">SKIM<span>.</span></a><a href="#top">Back to top ↑</a></footer>
`);
U.querySelectorAll("#paper-abstract, #glance").forEach((e) => e.classList.add("part"));
Un(U);
Xn();
Qt(U);
Pt(U);
_n(U);
Qn();
const et = U.querySelector("#bibtex"), Ee = U.querySelector(".citation-copy");
let tt;
Ee.addEventListener("click", async () => {
  var e;
  window.clearTimeout(tt);
  try {
    await navigator.clipboard.writeText(et.textContent), Ee.textContent = "Copied ✓";
  } catch {
    (e = window.getSelection()) == null || e.selectAllChildren(et), Ee.textContent = "Copy manually";
  }
  tt = window.setTimeout(() => {
    Ee.textContent = "Copy";
  }, 2e3);
});
const ca = U.querySelector("#comparison");
function gt(e) {
  const { label: t, values: o, unit: a, reduction: n } = ia[e];
  ca.innerHTML = `
    <p class="chart-summary"><strong>${n} lower</strong> <span>${t.toLowerCase()} with SKIM</span></p>
    ${o.map((s, r) => `
      <div class="bar-row">
        <span>${r === 0 ? "Full History" : "SKIM"}</span><strong>${s.toFixed(1)}${a}</strong>
        <div class="track" aria-hidden="true"><div class="bar ${r === 1 ? "skim-bar" : ""}" style="width:${s / Math.max(...o) * 100}%"></div></div>
      </div>`).join("")}`;
}
const nt = U.querySelectorAll("[data-metric]");
nt.forEach((e) => e.addEventListener("click", () => {
  nt.forEach((t) => t.setAttribute("aria-pressed", String(t === e))), gt(e.dataset.metric === "latency" ? "latency" : "tokens");
}));
const la = Hn(U), da = Gn(U);
sa(U);
gt("tokens");
function bt() {
  var a, n;
  const e = location.hash.slice(1);
  la(e), da(e);
  const t = document.getElementById(e);
  if (!t || !(U != null && U.contains(t))) return;
  const o = t.closest(".replay-information-dialog");
  o && !o.open && ((n = (a = o.parentElement) == null ? void 0 : a.querySelector("[data-information-open]")) == null || n.click());
  for (let s = t; s && s !== U; s = s.parentElement)
    s instanceof HTMLDetailsElement && (s.open = !0);
  requestAnimationFrame(() => t.scrollIntoView({ behavior: "instant" }));
}
bt();
window.addEventListener("hashchange", bt);
