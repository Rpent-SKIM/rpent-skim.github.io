const St = ["Vision", "Plan", "Action", "Experience"], Wt = [
  ["Vision", "Dock marker", 0.96, 0.88],
  ["Plan", "Use the east aisle", 0.91, 0.64, 0.7],
  ["Action", "Alignment failed", 0.9, 0.98],
  ["Experience", "Retry from the side", 0.84],
  ["Vision", "Repeated aisle view", 0.4, 0.08],
  ["Action", "Small pose correction", 0.19, 0.12],
  ["Plan", "Continue forward", 0.45, 0.09, 0.12],
  ["Experience", "Generic approach", 0.22],
  ["Vision", "Gauge state changed", 0.93, 0.95],
  ["Action", "Latch confirmed", 0.87, 0.94],
  ["Plan", "Verify the latch", 0.87, 0.53, 0.74],
  ["Vision", "Repeated gauge view", 0.55, 0.06],
  ["Experience", "Check before moving", 0.72],
  ["Action", "Hold position", 0.18, 0.09],
  ["Plan", "Read the current state", 0.68, 0.15, 0.11],
  ["Vision", "Final confirmation", 0.73, 0.66]
], Qe = [
  { end: 6, label: "Navigate to the dock" },
  { end: 8, label: "Recover from misalignment" },
  { end: 11, label: "Verify the equipment state" },
  { end: 14, label: "Confirm the latch" },
  { end: 16, label: "Decide what to do next" }
];
function Dt([e, , t, a = 0, s = 0]) {
  return e === "Vision" || e === "Action" ? (t + a) / 2 : e === "Plan" ? (t + a + t * s) / 3 : t;
}
const Mt = Wt.map((e, t) => ({ id: t, modality: e[0], title: e[1], value: Dt(e) })), qt = 0.6;
function zt(e, t = qt) {
  const a = /* @__PURE__ */ new Set();
  for (const s of St) {
    const o = e.filter((p) => p.modality === s).sort((p, i) => i.value - p.value || i.id - p.id), u = o.reduce((p, i) => p + i.value, 0);
    let d = 0;
    for (const p of o)
      if (a.add(p.id), d += p.value, t < 1 && u > 0 && d >= u * t) break;
  }
  return a;
}
const Kt = `<div class="panel request-demo">
  <header class="request-demo-head"><h3>Memory over time</h3><button class="button" type="button" data-request-play>▶ Play requests</button></header>
  <div class="request-controls"><label>Model request <output data-request-number></output><input aria-label="Model request" data-request type="range" min="1" max="${Qe.length}" value="1"></label><label>Sliding Window size <output data-request-window-label></output><input aria-label="Sliding Window size" data-request-window type="range" min="1" max="8" value="4"></label></div>
  <p data-request-goal class="request-goal"></p>
  <div class="request-lanes">${["Sliding Window", "NC · Score coverage"].map((e, t) => `<section class="request-lane" aria-label="${e}"><h4>${e}</h4><p class="request-shared">Stable prefix · Intact current observation</p><p class="request-coverage" data-request-coverage></p><ol>${Mt.map((a) => `<li data-record="${a.id}" hidden><small>${a.modality}</small><strong>${a.title}</strong><span>${a.value.toFixed(2)} · <b></b></span></li>`).join("")}</ol><details><summary>Coverage by modality</summary><dl data-request-channels></dl></details><span class="request-lane-hint">${t ? "Ranked within each modality; rendered in original order." : "Keeps the latest eligible records, regardless of score."}</span></section>`).join("")}</div>
  <details><summary>How the scores are calculated</summary><p>Vision: (relevance + novelty) / 2. Plans: (relevance + critical event + relevance × novelty) / 3. Actions: (state transition + critical event) / 2. Experience: relevance. NC ranks within each modality and retains the smallest subset meeting its target.</p></details>
  <p class="motion-note">Illustrative normalized inputs, scored using the paper’s equations. NC targets ${qt * 100}% of eligible score mass per modality, not a fixed number of records. Omitted records stay in history and can be selected again. The axis is model requests, not robot actions.</p>
</div>`;
function Vt(e) {
  var f;
  const t = e.querySelector(".request-demo"), a = t.querySelector("[data-request]"), s = t.querySelector("[data-request-window]"), o = t.querySelector("[data-request-play]"), u = [...t.querySelectorAll(".request-lane")], d = t.querySelector("[data-request-goal]"), p = t.querySelector("[data-request-number]"), i = t.querySelector("[data-request-window-label]");
  let c;
  function v() {
    const w = a.valueAsNumber - 1, M = Qe[w], m = Mt.slice(0, M.end), x = [new Set(m.slice(-s.valueAsNumber).map((n) => n.id)), zt(m)];
    d.textContent = M.label, p.textContent = `${w + 1} / ${Qe.length}`, i.textContent = `${s.value} records`, u.forEach((n, r) => {
      const g = x[r];
      n.querySelector("[data-request-coverage]").textContent = `${g.size} of ${m.length} history records included`, n.querySelectorAll("[data-record]").forEach((l, b) => {
        l.hidden = b >= m.length;
        const S = g.has(b) ? "included" : "omitted";
        l.dataset.status !== S && (l.dataset.status = S, l.querySelector("b").textContent = S);
      }), n.querySelector("[data-request-channels]").innerHTML = St.map((l) => {
        const b = m.filter((k) => k.modality === l), S = b.reduce((k, A) => k + A.value, 0), q = b.filter((k) => g.has(k.id)).reduce((k, A) => k + A.value, 0);
        return `<div><dt>${l}</dt><dd>${S ? `${Math.round(100 * q / S)}%` : "—"}</dd></div>`;
      }).join("");
    });
  }
  function h() {
    c !== void 0 && window.clearInterval(c), c = void 0, o.textContent = a.value === a.max ? "↻ Replay requests" : "▶ Play requests";
  }
  a.addEventListener("input", () => {
    h(), v();
  }), s.addEventListener("input", v), o.addEventListener("click", () => {
    if (c !== void 0) {
      h();
      return;
    }
    a.value === a.max && (a.value = a.min, v()), o.textContent = "Ⅱ Pause requests", c = window.setInterval(() => {
      a.value = String(a.valueAsNumber + 1), v(), a.value === a.max && h();
    }, 1400);
  }), (f = e.querySelector("#motion-toggle")) == null || f.addEventListener("click", () => {
    e.dataset.motion === "paused" && h();
  }), document.addEventListener("visibilitychange", () => {
    document.hidden && h();
  }), v();
}
const Ee = 16, $e = 14, Xt = Ee * $e;
function Yt(e) {
  const t = /* @__PURE__ */ new Map(), a = window.matchMedia("(prefers-reduced-motion: reduce)"), s = e.querySelector(".pixel-grid");
  let o = 0;
  return (u, d, p) => {
    var v;
    const i = Math.min(Xt, Math.floor(u / d));
    e.dataset.blocks = String(i), (!p || a.matches) && s.getAnimations({ subtree: !0 }).forEach((h) => h.cancel());
    for (let h = o - 1; h >= i; h--)
      (v = t.get(h)) == null || v.remove(), t.delete(h);
    const c = s.clientHeight;
    for (let h = o; h < i; h++) {
      const f = document.createElement("span"), w = Math.floor(h / Ee), M = h % Ee, m = (w % 2 ? Ee - 1 - M : M) + 1;
      f.className = "pixel-grain", f.style.gridArea = `${$e - w} / ${m}`, s.append(f), t.set(h, f), p && !a.matches && f.animate([
        { translate: `0 ${-c * ($e - w) / $e}px`, opacity: 0 },
        { opacity: 1, offset: 0.25 },
        { translate: "0 0", opacity: 1 }
      ], { duration: 300 + h % 3 * 24, delay: Math.min(110, (h - o) * 12), easing: "cubic-bezier(.56,.16,.85,.55)", fill: "backwards" });
    }
    o = i;
  };
}
const F = [
  { name: "Read task", action: "Read the three destinations", memory: "Ring → A · Cube → B · Cylinder → C", key: !0 },
  { name: "Pick ring", action: "Grip and lift the ring", memory: "Ring grasped", key: !1 },
  { name: "Place ring", action: "Carry the ring to A and release", memory: "Ring in A · placement recorded", key: !1 },
  { name: "Pick cube", action: "Grip and lift the cube", memory: "Ring in A · cube grasped", key: !0 },
  { name: "Place cube", action: "Carry the cube to B and release", memory: "Cube in B · placement recorded", key: !1 },
  { name: "Pick cylinder", action: "Grip and lift the cylinder", memory: "Cube in B · cylinder grasped", key: !0 },
  { name: "Place cylinder", action: "Carry the cylinder to C and release", memory: "Cylinder in C · placement recorded", key: !1 },
  { name: "Verify placements", action: "Check all three destinations", memory: "Ring in A · Cube in B · Cylinder in C", key: !0 },
  { name: "Finish", action: "Return the gripper to rest", memory: "All three placements verified", key: !1 }
], ve = 0.8, Le = 820, Pe = 420;
function _t(e) {
  return [2, 4, 6].filter((t) => e >= t + ve).length;
}
function ke([e, t, a]) {
  return [412 + 118 * e + 63 * a, 291 + 15 * e + 48 * a - 109 * t, a];
}
function Gt(e, t, a, s) {
  const o = Math.round(t * s), u = Math.round(a * s), d = e.createImageData(o, u), p = new Uint32Array(d.data.buffer), i = new Float32Array(p.length), c = [], v = [], h = /* @__PURE__ */ new Map();
  function f() {
    i.fill(-1 / 0), p.fill(4278190080), c.length = 0, v.length = 0;
  }
  function w(l, b, S, q) {
    const k = Math.max(0, Math.floor(Math.min(l[0], b[0], S[0]))), A = Math.max(0, Math.floor(Math.min(l[1], b[1], S[1]))), H = Math.min(o - 1, Math.ceil(Math.max(l[0], b[0], S[0]))), O = Math.min(u - 1, Math.ceil(Math.max(l[1], b[1], S[1]))), j = b[0] - l[0], V = b[1] - l[1], _ = S[0] - l[0], P = S[1] - l[1], D = j * P - V * _;
    if (!(Math.abs(D) < 1e-3))
      for (let X = A; X <= O; X++) {
        const z = X + 0.5 - l[1];
        let J = X * o + k;
        for (let K = k; K <= H; K++, J++) {
          const N = K + 0.5 - l[0], Q = (N * P - z * _) / D, G = (z * j - N * V) / D;
          if (Q < 0 || G < 0 || Q + G > 1) continue;
          const W = l[2] + Q * (b[2] - l[2]) + G * (S[2] - l[2]);
          W > i[J] && (i[J] = W, p[J] = q);
        }
      }
  }
  function M(l, b) {
    let S = h.get(b);
    if (S === void 0) {
      const k = Number.parseInt(b.slice(1), 16);
      S = 4278190080 | (k & 255) << 16 | k & 65280 | k >> 16, h.set(b, S);
    }
    const q = l.map((k) => {
      const [A, H, O] = ke(k);
      return [A * s, H * s, O];
    });
    for (let k = 1; k < q.length - 1; k++)
      w(q[0], q[k], q[k + 1], S);
  }
  function m(l, b, S) {
    const q = Math.floor(l * s), k = Math.floor(b * s);
    return q >= 0 && q < o && k >= 0 && k < u && S + 0.028 >= i[k * o + q];
  }
  function x(l, b, S = 1, q = !1) {
    c.push({ points: l, tone: b, thickness: S, dashed: q });
  }
  function n(l, b, S) {
    v.push({ text: l, position: b, tone: S });
  }
  function r() {
    e.putImageData(d, 0, 0), e.lineCap = "round", e.lineJoin = "round";
    for (const { points: l, tone: b, thickness: S, dashed: q } of c) {
      const k = l.map(ke);
      e.beginPath();
      let A = !1, H = 0;
      for (let O = 1; O < k.length; O++) {
        const [j, V, _] = k[O - 1], [P, D, X] = k[O], z = Math.hypot(P - j, D - V), J = Math.max(1, Math.ceil(z * 1.35));
        for (let K = 0; K <= J; K++) {
          const N = K / J, Q = j + (P - j) * N, G = V + (D - V) * N;
          (!q || (H + N * z) % 9 < 4) && m(Q, G, _ + (X - _) * N) ? (A ? e.lineTo(Q, G) : e.moveTo(Q, G), A = !0) : A = !1;
        }
        H += z;
      }
      e.strokeStyle = b, e.lineWidth = S, e.stroke();
    }
    e.font = '600 13px "IBM Plex Mono", monospace';
    for (const { text: l, position: b, tone: S } of v) {
      const [q, k, A] = ke(b);
      m(q, k, A) && (e.fillStyle = S, e.fillText(l, q, k));
    }
  }
  function g(l) {
    return m(...ke(l));
  }
  return { begin: f, surface: M, stroke: x, label: n, finish: r, pointVisible: g };
}
const U = [-1.84, 0.56, -0.41], Ve = [-1.14, 0.7, 0.39], ie = {
  A: [1.5, 0, -0.98],
  B: [1.74, 0, 0.08],
  C: [1.45, 0, 1.18]
}, Xe = { w: 0.34, d: 0.32, h: 0.055 }, Ye = 0.028, ut = 0.072, _e = 0.212, Ut = 0.249, pt = {
  ring: [-0.78, 0, 0.92],
  cube: [0.12, 0, 1.18],
  cylinder: [0.5, 0, -0.55]
}, Ge = {
  ring: [ie.A[0], Ye, ie.A[2]],
  cube: [ie.B[0], Ye, ie.B[2]],
  cylinder: [ie.C[0], Ye, ie.C[2]]
}, R = {
  line: "#b8b8bd",
  dim: "#6d6d73",
  grid: "#222225",
  teal: "#3fd6c4",
  faintTeal: "#28685f",
  pale: "#f5f5f7",
  panel: "#111113"
}, le = (e) => {
  const t = Math.max(0, Math.min(1, e));
  return t * t * (3 - 2 * t);
}, kt = (e, t, a) => [
  e[0] + (t[0] - e[0]) * a,
  e[1] + (t[1] - e[1]) * a,
  e[2] + (t[2] - e[2]) * a
], B = ([e, t, a], s) => [e, t + s, a];
function ht(e, t, a, s) {
  const o = le((a - 0.18) / 0.64), u = Math.min(le(a / 0.22), le((1 - a) / 0.22));
  return B(kt(e, t, o), s * u);
}
const et = [
  { part: "ring", handle: 0.16 },
  { part: "cube", handle: 0.27 },
  { part: "cylinder", handle: 0.3 }
];
function Zt(e) {
  const t = Math.min(F.length - 1, Math.floor(e)), a = Math.min(1, e - t), s = { ...pt };
  let o = Ve, u, d = !1;
  const p = 0.55, i = 0.46;
  et.forEach(({ part: v, handle: h }, f) => {
    const w = f * 2 + 1, M = w + 1, m = pt[v], x = Ge[v], n = et[f - 1], r = n ? B(Ge[n.part], n.handle + 0.24) : Ve;
    if (t === w)
      u = v, a < p ? o = ht(r, B(m, h), a / p, 0.14) : (s[v] = B(m, i * le((a - p) / (1 - p))), o = B(s[v], h), d = !0);
    else if (t === M) {
      u = v;
      const g = Math.min(1, a / ve), [l, , b] = kt(m, x, le(g / 0.72));
      s[v] = [l, i + (x[1] - i) * le((g - 0.65) / 0.35), b], d = a < ve, o = B(s[v], h + (d ? 0 : 0.24 * le((a - ve) / (1 - ve))));
    } else t > M && (s[v] = x);
  });
  const c = B(Ge.cylinder, 0.54);
  return t === 7 && (o = c), t === 8 && (o = ht(c, Ve, a, 0.16)), { tip: o, objects: s, activePart: u, closed: d };
}
function st(e, t = window.devicePixelRatio) {
  const a = Math.min(2, Math.max(1, t));
  e.width = Math.round(Le * a), e.height = Math.round(Pe * a);
  const s = e.getContext("2d");
  if (!s) return (n) => !1;
  const o = s;
  o.scale(a, a);
  const u = Gt(o, Le, Pe, a), { stroke: d, label: p } = u;
  function i(n, r, g = R.panel) {
    u.surface(n, g), d([...n, n[0]], r, 1.15);
  }
  function c([n, r, g], l) {
    return Array.from({ length: 24 }, (b, S) => {
      const q = S * Math.PI / 12;
      return [n + l * Math.cos(q), r, g + l * Math.sin(q)];
    });
  }
  function v(n, r, g) {
    const l = c(n, r);
    d([...l, l[0]], g, 1.25);
  }
  function h([n, r, g], l, b) {
    return [[n - l, r, g - b], [n + l, r, g - b], [n + l, r, g + b], [n - l, r, g + b]];
  }
  function f(n, r, g, l, b, S = !1) {
    const q = h(n, r, g), k = q.map((A) => B(A, l));
    S ? i(q, b, "#070708") : i(k, b);
    for (let A = 0; A < 4; A++) {
      const H = (A + 1) % 4;
      i([q[A], q[H], k[H], k[A]], b);
    }
  }
  function w(n, r) {
    const g = c(n, 0.145), l = c(B(n, ut), 0.145), b = c(B(n, ut), 0.078), S = c(n, 0.078);
    for (let q = 0; q < l.length; q++) {
      const k = (q + 1) % l.length;
      u.surface([l[q], l[k], b[k], b[q]], "#1a2422"), u.surface([g[q], g[k], l[k], l[q]], R.panel), u.surface([S[q], S[k], b[k], b[q]], R.panel);
    }
    for (const q of [g, l, b]) d([...q, q[0]], r, 1.3);
  }
  function M(n, r) {
    const g = c(n, 0.106), l = c(B(n, Ut), 0.106);
    i(l, r, "#1a2422");
    for (let b = 0; b < l.length; b++) {
      const S = (b + 1) % l.length;
      u.surface([g[b], g[S], l[S], l[b]], R.panel);
    }
    d([...g, g[0]], r, 1.25);
    for (const b of [0, 12]) d([g[b], l[b]], r);
  }
  function m(n, r, g) {
    i([
      B(n, g),
      B(r, g),
      B(r, -g),
      B(n, -g)
    ], R.line);
  }
  function x(n, r) {
    const g = c(n, r);
    i(g, R.line, "#101012");
  }
  return (n) => {
    var _;
    const { tip: r, objects: g, activePart: l, closed: b } = Zt(n);
    u.begin();
    for (let P = -6; P <= 5; P++) d([[P * 0.38, 0, -1.68], [P * 0.38, 0, 1.56]], R.grid);
    for (let P = -4; P <= 3; P++) d([[-2.28, 0, P * 0.4], [2.08, 0, P * 0.4]], R.grid);
    const S = h([-0.1, 0, -0.06], 2.18, 1.62);
    d([...S, S[0]], R.dim);
    for (const [P, D] of Object.entries(ie)) {
      const X = l !== void 0 && l === ((_ = et[["A", "B", "C"].indexOf(P)]) == null ? void 0 : _.part);
      f(D, Xe.w, Xe.d, Xe.h, X ? R.faintTeal : R.dim, !0), p(P, [D[0] + 0.4, 0.16, D[2]], X ? R.teal : R.line);
    }
    w(g.ring, l === "ring" ? R.teal : R.pale), f(g.cube, _e / 2, _e / 2, _e, l === "cube" ? R.teal : R.pale), M(g.cylinder, l === "cylinder" ? R.teal : R.pale);
    const q = [U[0] + (r[0] - U[0]) * 0.47, 1.46 - 0.09 * r[0], -0.47], k = B(r, 0.16);
    f([U[0], 0, U[2]], 0.3, 0.22, 0.15, R.dim), v([U[0], 0.16, U[2]], 0.21, R.line), m([U[0], 0.16, U[2]], U, 0.08), m(U, q, 0.085), m(q, k, 0.057), x(U, 0.082), x(q, 0.069), x(k, 0.049), d([k, r], R.line, 1.4);
    const A = b ? l === "ring" ? 0.15 : 0.112 : 0.205, [H, O, j] = r, V = [[H - A, O, j], [H + A, O, j]];
    d(V, R.pale, 1.4);
    for (const P of V)
      d([P, B(P, -0.12)], b ? R.teal : R.line, 1.65);
    u.finish();
  };
}
const Ae = ["Full History", "Sliding Window", "SKIM"], mt = 7, ce = F.map((e, t) => ({
  title: e.name,
  detail: e.memory,
  focus: [[25, 16], [40, 70], [68, 48], [49, 77], [75, 61], [57, 44], [79, 75], [72, 61], [63, 58]][t]
})), ft = [
  { name: "Ring to A", first: 0, end: 3 },
  { name: "Cube to B", first: 3, end: 5 },
  { name: "Cylinder to C and verify", first: 5, end: F.length }
];
function Be(e, t, a, s = 3) {
  return a > t ? "pending" : a === t ? "current" : e === 0 || e === 1 && a > t - s || e === 2 && F[a].key ? "kept" : "dropped";
}
function Jt(e, t, a) {
  const s = e.querySelector("#stage-stacks"), o = e.querySelector("#stage-ring"), u = o.querySelector(".stage-ring"), d = document.createElement("canvas");
  d.width = 410, d.height = 210, d.className = "ring-live-preview";
  const p = d.getContext("2d"), i = document.createElement("dialog");
  i.className = "stage-viewer", i.setAttribute("aria-labelledby", "viewer-title"), i.innerHTML = `<div class="viewer-content">
    <header><div><span class="eyebrow">Illustrative task replay</span><h3 id="viewer-title"></h3></div><button type="button" class="button" data-viewer-close aria-label="Close stage player">✕</button></header>
    <canvas class="viewer-scene" width="820" height="420" aria-label="Animated tabletop stage"></canvas>
    <p class="viewer-detail"></p>
    <div class="viewer-controls"><button type="button" class="button" data-viewer-prev aria-label="Previous stage">←</button><button type="button" class="button primary" data-viewer-play>Ⅱ Pause</button><span class="counter viewer-time"></span><button type="button" class="button" data-viewer-next aria-label="Next stage">→</button></div>
    </div><canvas class="viewer-genie" aria-hidden="true"></canvas>`, e.append(i);
  const c = i.querySelector(".viewer-scene"), v = c.getContext("2d"), h = i.querySelector(".viewer-genie"), f = h.getContext("2d"), w = i.querySelector("[data-viewer-play]"), M = i.querySelector(".viewer-time");
  let m = null, x = 0, n = 0, r = !1, g = 0, l = 0, b = 0, S = -1, q = "", k = !1;
  function A() {
    v.drawImage(a.frame(x + n), 0, 0), M.textContent = `${(n * 3.6).toFixed(1)} / 3.6 s`, w.textContent = r ? "Ⅱ Pause" : n >= 1 ? "↻ Replay" : "▶ Play", w.setAttribute("aria-label", r ? "Pause stage replay" : "Play stage replay");
  }
  function H(y) {
    if (g = 0, !i.open || !r || document.hidden) {
      b = 0;
      return;
    }
    b && (n = Math.min(1, n + Math.min(80, y - b) / 3600)), b = y, (Math.floor(y / 80) !== S || n >= 1) && (S = Math.floor(y / 80), n >= 1 && (r = !1), A()), r && (g = requestAnimationFrame(H));
  }
  function O() {
    b = 0, !g && r && (g = requestAnimationFrame(H));
  }
  function j(y) {
    x = (y + F.length) % F.length, n = 0, i.dataset.stage = String(x), i.querySelector("#viewer-title").textContent = F[x].name, i.querySelector(".viewer-detail").textContent = F[x].action, A(), O();
  }
  function V(y, C) {
    cancelAnimationFrame(l);
    const E = m == null ? void 0 : m.getBoundingClientRect(), L = c.getBoundingClientRect();
    if (a.reduced || !E || E.width < 1 || L.width < 1 || E.bottom < 0 || E.top > innerHeight) {
      C();
      return;
    }
    const I = document.createElement("canvas");
    I.width = c.width, I.height = c.height, I.getContext("2d").drawImage(c, 0, 0);
    const T = Math.min(2, devicePixelRatio || 1);
    h.width = Math.round(innerWidth * T), h.height = Math.round(innerHeight * T), f.setTransform(T, 0, 0, T, 0, 0), i.classList.add("viewer-morphing"), k = !0;
    const Ne = performance.now(), oe = y ? 560 : 520;
    function fe(qe) {
      const te = Y((qe - Ne) / oe), Ht = y ? te : 1 - te;
      f.clearRect(0, 0, innerWidth, innerHeight);
      let We = L.top;
      for (let ge = 0; ge <= 200; ge++) {
        const ye = ge / 200, Ot = E.top > L.top ? ye : 1 - ye, De = Y(Ht * 1.85 - 0.85 * (1 - Ot)), ze = De * De * (3 - 2 * De), Ke = L.top + ye * L.height + (E.top + ye * E.height - L.top - ye * L.height) * ze, jt = L.left + (E.left - L.left) * ze, Nt = L.width + (E.width - L.width) * ze;
        ge > 0 && f.drawImage(I, 0, (ge - 1) / 200 * 420, 820, 420 / 200, jt, Math.min(Ke, We), Nt, Math.abs(Ke - We) + 0.75), We = Ke;
      }
      te < 1 ? l = requestAnimationFrame(fe) : (l = 0, k = !1, i.classList.remove("viewer-morphing"), C());
    }
    l = requestAnimationFrame(fe);
  }
  function _(y, C) {
    m = C, q = document.body.style.overflow, document.body.style.overflow = "hidden", typeof i.showModal == "function" ? i.showModal() : i.setAttribute("open", ""), r = !a.reduced && !a.paused, j(y), V(!1, () => i.querySelector("[data-viewer-close]").focus({ preventScroll: !0 }));
  }
  function P() {
    !i.open || k || (r = !1, cancelAnimationFrame(g), g = 0, V(!0, () => {
      typeof i.close == "function" ? i.close() : i.removeAttribute("open"), document.body.style.overflow = q, m == null || m.focus({ preventScroll: !0 });
    }));
  }
  i.querySelector("[data-viewer-close]").addEventListener("click", P), i.addEventListener("cancel", (y) => {
    y.preventDefault(), P();
  }), i.addEventListener("click", (y) => {
    y.target === i && P();
  }), i.addEventListener("keydown", (y) => {
    y.key === "ArrowLeft" && (y.preventDefault(), j(x - 1)), y.key === "ArrowRight" && (y.preventDefault(), j(x + 1));
  }), i.querySelector("[data-viewer-prev]").addEventListener("click", () => j(x - 1)), i.querySelector("[data-viewer-next]").addEventListener("click", () => j(x + 1)), w.addEventListener("click", () => {
    r = !r, n >= 1 && (n = 0), A(), O();
  }), document.addEventListener("visibilitychange", () => {
    document.hidden || O();
  }), s.innerHTML = `<div class="stage-piles">${ft.map((y, C) => `
    <button class="stage-pile" type="button" data-sequence="${C}" aria-expanded="false">
      <span class="pile-cards">${Array.from({ length: Math.min(4, y.end - y.first) }, (E, L) => `<img src="${t[y.first + L].full}" alt="" style="--pile-index:${L};--pile-angle:${[-7, 4, -2, 1][L]}deg">`).join("")}</span>
      <strong>${y.name}</strong><span>${y.end - y.first} stages</span>
    </button>`).join("")}</div>
    <div class="stage-deal" hidden><div class="deal-header"><button class="button" type="button" data-deal-back>← All sequences</button><h3></h3></div><div class="stage-deal-grid"></div></div>`;
  const D = s.querySelector(".stage-deal"), X = s.querySelector(".stage-piles"), z = s.querySelector(".stage-deal-grid"), J = s.querySelector("[data-deal-back]");
  let K = null, N = !1;
  function Q(y, C, E) {
    return `translate(${C.left + C.width / 2 - y.left - y.width / 2}px,${C.top + C.height / 2 - y.top - y.height / 2}px) scale(${C.width / Math.max(1, y.width)}) rotate(${[-7, 4, -2, 1][E % 4]}deg)`;
  }
  s.querySelectorAll("[data-sequence]").forEach((y) => y.addEventListener("click", () => {
    if (N || K) return;
    N = !0, K = y;
    const C = ft[Number(y.dataset.sequence)], E = y.querySelector(".pile-cards").getBoundingClientRect();
    z.innerHTML = "", D.querySelector("h3").textContent = C.name;
    for (let I = C.first; I < C.end; I++) {
      const T = document.createElement("button");
      T.type = "button", T.className = "stage-card", T.dataset.libraryStage = String(I), T.innerHTML = `<img src="${t[I].full}" alt=""><strong>${F[I].name}</strong><span>${(I * 3.6).toFixed(1)} s</span>`, T.addEventListener("click", () => _(I, T)), z.append(T);
    }
    D.hidden = !1, s.classList.add("deal-open"), X.inert = !0, y.setAttribute("aria-expanded", "true");
    const L = [...z.querySelectorAll(".stage-card")];
    L.forEach((I, T) => {
      I.style.transform = Q(I.getBoundingClientRect(), E, T), I.style.opacity = "0";
    }), z.offsetWidth, L.forEach((I, T) => {
      I.style.transition = a.reduced ? "none" : `transform .78s cubic-bezier(.25,1.18,.4,1) ${T * 18}ms, opacity .3s ease ${T * 18}ms`, I.style.transform = "", I.style.opacity = "1";
    }), setTimeout(() => {
      N = !1, J.focus({ preventScroll: !0 });
    }, a.reduced ? 0 : 900);
  })), J.addEventListener("click", () => {
    if (N || !K) return;
    N = !0;
    const y = K, C = y.querySelector(".pile-cards").getBoundingClientRect();
    z.querySelectorAll(".stage-card").forEach((E, L) => {
      E.style.transition = a.reduced ? "none" : `transform .52s cubic-bezier(.45,0,.15,1) ${L * 35}ms, opacity .4s ease`, E.style.transform = Q(E.getBoundingClientRect(), C, L), E.style.opacity = "0";
    }), setTimeout(() => {
      D.hidden = !0, z.innerHTML = "", s.classList.remove("deal-open"), X.inert = !1, y.setAttribute("aria-expanded", "false"), y.focus({ preventScroll: !0 }), K = null, N = !1;
    }, a.reduced ? 0 : 700);
  });
  const G = F.map((y, C) => {
    const E = document.createElement("button");
    return E.type = "button", E.className = "stage-ring-tile", E.dataset.ringStage = String(C), E.innerHTML = `<img src="${t[C].full}" alt="" draggable="false"><strong>${y.name}</strong><span class="ring-shade"></span>`, u.append(E), E.addEventListener("click", (L) => {
      if (xe && L.detail > 0) {
        L.preventDefault();
        return;
      }
      _(C, E);
    }), E;
  });
  let W = 0, ue = 0, ee = null, we = !1, xe = !1, He = 0, lt = 0, Oe = 0, ct = -1, pe = -1, je = !1, Se = "stacks";
  function dt(y) {
    ee = Math.round(W / 40) * 40 + y * 40, a.paused && (W = ee, ee = null), a.refresh();
  }
  e.querySelectorAll("[data-ring-turn]").forEach((y) => y.addEventListener("click", () => dt(Number(y.dataset.ringTurn)))), o.addEventListener("pointerdown", (y) => {
    y.button !== 0 || y.target.closest(".ring-tools") || (we = !0, xe = !1, He = lt = y.clientX, Oe = performance.now(), ee = null, ue = 0);
  }), o.addEventListener("pointermove", (y) => {
    if (!we) return;
    const C = performance.now(), E = y.clientX - He;
    Math.abs(y.clientX - lt) > 6 && (xe = !0, o.hasPointerCapture(y.pointerId) || o.setPointerCapture(y.pointerId)), W += E * 0.25, ue = E / Math.max(1, C - Oe) * 250, He = y.clientX, Oe = C, o.classList.toggle("is-dragging", xe), a.refresh();
  });
  const Me = () => {
    we = !1, o.classList.remove("is-dragging");
  };
  o.addEventListener("pointerup", Me), addEventListener("pointerup", Me), o.addEventListener("lostpointercapture", Me), o.addEventListener("pointercancel", () => {
    Me(), ue = 0;
  }), o.addEventListener("pointerenter", () => {
    je = !0;
  }), o.addEventListener("pointerleave", () => {
    je = !1;
  }), o.addEventListener("keydown", (y) => {
    (y.key === "ArrowLeft" || y.key === "ArrowRight") && !y.target.closest(".ring-tools") && (y.preventDefault(), dt(y.key === "ArrowLeft" ? -1 : 1));
  }), e.querySelectorAll("[data-library-view]").forEach((y) => y.addEventListener("click", () => {
    N || (Se = y.dataset.libraryView, e.querySelectorAll("[data-library-view]").forEach((C) => C.setAttribute("aria-pressed", String(C === y))), s.hidden = Se !== "stacks", o.hidden = Se !== "ring", a.refresh());
  })), a.watch(o, (y, C) => {
    if (Se !== "ring") return;
    const E = Math.max(320, o.clientWidth), L = Y(E * 0.22, 145, 260), I = (L + 20) * G.length / (Math.PI * 2);
    !i.open && !we && (ee !== null ? (W += (ee - W) * (1 - Math.exp(-C / 0.14)), Math.abs(ee - W) < 0.1 && (W = ee, ee = null)) : Math.abs(ue) > 0.5 ? (W += ue * C, ue *= Math.exp(-C / 0.42)) : !je && !o.contains(document.activeElement) && (W += C * 8)), u.style.transform = `translateZ(${-I}px) rotateX(-5deg) rotateY(${W}deg)`;
    let T = 180;
    const Ne = pe;
    G.forEach((oe, fe) => {
      const qe = fe * 40;
      oe.style.width = `${L}px`, oe.style.transform = `translate(-50%,-50%) rotateY(${qe}deg) translateZ(${I}px)`;
      const te = ((qe + W) % 360 + 540) % 360 - 180;
      oe.style.setProperty("--ring-shade", String((1 - Math.max(0, Math.cos(te / 180 * Math.PI))) * 0.8)), oe.tabIndex = Math.abs(te) < 95 ? 0 : -1, oe.classList.toggle("is-front", Math.abs(te) < 20), Math.abs(te) < T && (T = Math.abs(te), pe = fe);
    }), pe >= 0 && (pe !== Ne || Math.floor(y * 6) !== ct) && !i.open && (G[pe].append(d), p.drawImage(a.frame(pe + y % 3.6 / 3.6), 0, 0, 410, 210), ct = Math.floor(y * 6)), o.dataset.rotation = W.toFixed(1);
  });
}
const tt = 208, at = 122, Qt = 65, ea = 48, re = 8, ta = Array.from(
  { length: Math.ceil(at / re) },
  (e, t) => Array.from({ length: tt / re }, (a, s) => {
    const o = s * re, u = t * re, d = (t * 37 + s * 17) % 43 / 42;
    return {
      x: o,
      y: u,
      height: Math.min(re, at - u),
      delay: (1 - o / tt) * 0.26 + d * 0.18,
      driftX: 12 + d * 51,
      driftY: -14 - (t * 19 + s * 29) % 34,
      spark: (t * 3 + s * 7) % 13 === 0
    };
  })
).flat();
function gt(e, t, a) {
  const s = e.getContext("2d");
  s.clearRect(0, 0, e.width, e.height), s.fillStyle = "#ffb3a1";
  const o = (t instanceof HTMLImageElement ? t.naturalWidth : t.width) / tt, u = (t instanceof HTMLImageElement ? t.naturalHeight : t.height) / at;
  for (const d of ta) {
    const p = Math.max(0, (a - d.delay) / (1 - d.delay)), i = p * (0.55 + p * 0.45), c = Math.round(Qt + d.x + d.driftX * i), v = Math.round(ea + d.y + d.driftY * i), h = 1 - 0.7 * p;
    s.globalAlpha = 1 - p, s.drawImage(t, d.x * o, d.y * u, re * o, d.height * u, c, v, Math.ceil(re * h), Math.ceil(d.height * h)), d.spark && p > 0.06 && (s.globalAlpha = (1 - p) * 0.55, s.fillRect(c, v, Math.ceil(4 * h), Math.ceil(4 * h)));
  }
  s.globalAlpha = 1;
}
const aa = { pending: "Upcoming", current: "Current", kept: "Retained", dropped: "Dropped" };
function na(e, t, a) {
  const o = [...e.querySelector("#memory-flow").querySelectorAll("[data-flow-method]")].map((h) => ({
    strategy: Number(h.dataset.flowMethod),
    board: h.querySelector(".memory-flow-board"),
    count: h.querySelector(".memory-flow-count"),
    stack: h.querySelector(".memory-flow-stack"),
    deck: h.querySelector(".memory-flow-deck"),
    states: [],
    records: [...h.querySelectorAll("[data-flow-record]")].map((f, w) => {
      const M = f.querySelector("img");
      return M.src = t[w].thumbnail, { element: f, image: M, canvas: f.querySelector("canvas") };
    })
  }));
  let u = -1, d = 3, p = !1, i = 0;
  function c(h) {
    if (!h.length) return;
    function f() {
      h.forEach(({ element: m, canvas: x }) => {
        x.hidden = !0, m.classList.remove("is-dissolving");
      });
    }
    const w = performance.now();
    h.forEach(({ element: m, image: x, canvas: n }) => {
      m.classList.add("is-dissolving"), gt(n, x, 0), n.hidden = !1;
    });
    function M(m) {
      const x = (m - w) / 920;
      if (x >= 1 || a.paused) {
        f();
        return;
      }
      h.forEach(({ image: n, canvas: r }) => gt(r, n, x)), i = requestAnimationFrame(M);
    }
    i = requestAnimationFrame(M);
  }
  function v(h, f, w) {
    h.stack.hidden = !1;
    const M = h.deck.getBoundingClientRect();
    h.deck.replaceChildren(...f.map((m, x) => {
      const n = document.createElement("img");
      n.className = "memory-flow-layer", n.src = t[m].thumbnail, n.alt = "", n.dataset.stackRecord = String(m);
      const r = x - (f.length - 1) / 2, g = x === 0 ? 0 : (x % 2 === 0 ? -1 : 1) * (2 + x * 0.45);
      if (n.style.setProperty("--pile-rest", `translate(${r * 8}px, ${r * 4}px) rotate(${g}deg)`), n.style.setProperty("--pile-layer", String(f.length - x)), w && M.width > 0) {
        const l = h.records[m].image.getBoundingClientRect();
        n.style.setProperty("--pile-start", `translate(${l.left - M.left}px, ${l.top - M.top}px) scale(${l.width / M.width})`), n.style.setProperty("--pile-delay", `${x * 65}ms`), n.classList.add("memory-flow-layer-in");
      }
      return n;
    }));
  }
  return (h, f, w) => {
    if (u === h && d === f && p === w) return;
    cancelAnimationFrame(i);
    const M = !w && h === u + 1 && f === d, m = w && !p;
    u = h, d = f, p = w;
    const x = [];
    o.forEach((n) => {
      const r = n.board.getBoundingClientRect(), g = !a.paused && r.bottom > 0 && r.top < innerHeight, l = n.records.map((S, q) => Be(n.strategy, u, q, d)), b = l.flatMap((S, q) => S === "kept" || S === "current" ? [q] : []);
      g && M && x.push(...n.records.filter(({ image: S }, q) => l[q] === "dropped" && (n.states[q] === "kept" || n.states[q] === "current") && S.complete && S.naturalWidth > 0)), n.records.forEach(({ element: S, canvas: q }, k) => {
        const A = l[k];
        S.dataset.state = A, S.setAttribute("aria-label", `${ce[k].title} · ${(k * 3.6).toFixed(1)} s · ${aa[A]}`), S.classList.remove("is-dissolving"), q.hidden = !0;
      }), n.states = l, n.count.textContent = p ? `${b.length} / ${n.records.length} in final stack` : `${b.length} / ${u + 1} in context`, p ? v(n, b, g && m) : (n.stack.hidden = !0, n.deck.replaceChildren()), n.board.dataset.phase = p ? "stack" : "timeline";
    }), c(x);
  };
}
const Y = (e, t = 0, a = 1) => Math.max(t, Math.min(a, e)), Ct = (e) => {
  const t = Y(e);
  return t * t * (3 - 2 * t);
};
function sa(e) {
  var x;
  const t = matchMedia("(prefers-reduced-motion: reduce)"), a = e.querySelector("#motion-toggle"), s = document.createElement("canvas"), o = st(s, 1), u = /* @__PURE__ */ new Map(), d = /* @__PURE__ */ new Map();
  let p = !1, i = 0, c = 0, v = 0;
  function h(n) {
    i = 0;
    const r = c ? Math.min(0.08, (n - c) / 1e3) : 0;
    if (c && n - c < 32 && !f()) {
      i = requestAnimationFrame(h);
      return;
    }
    c = n, f() || (v += r), d.forEach((g) => {
      g.visible && g.draw(v, f() ? 0 : r);
    }), !f() && [...d.values()].some((g) => g.visible) && (i = requestAnimationFrame(h));
  }
  function f() {
    return p || t.matches || document.hidden || !m;
  }
  function w() {
    i || (c = 0, i = requestAnimationFrame(h));
  }
  function M() {
    e.dataset.motion = f() ? "paused" : "running", a.textContent = p ? "Resume motion" : t.matches || !m ? "Motion reduced" : "Pause motion", a.setAttribute("aria-pressed", String(p || t.matches || !m)), a.disabled = t.matches || !m, w();
  }
  const m = typeof IntersectionObserver > "u" ? null : new IntersectionObserver((n) => {
    n.forEach((r) => {
      const g = d.get(r.target);
      g && (g.visible = r.isIntersecting);
    }), w();
  }, { rootMargin: "60px 0px" });
  return a.addEventListener("click", () => {
    p = !p, M();
  }), (x = t.addEventListener) == null || x.call(t, "change", M), document.addEventListener("visibilitychange", M), M(), {
    get reduced() {
      return t.matches || !m;
    },
    get paused() {
      return f();
    },
    refresh: w,
    watch(n, r) {
      d.set(n, { draw: r, visible: !m }), m == null || m.observe(n), r(v, 0);
    },
    frame(n) {
      const r = Math.round(Y(n, 0, 9) * 30);
      let g = u.get(r);
      return g || (o(r / 30), g = document.createElement("canvas"), g.width = 820, g.height = 420, g.getContext("2d").drawImage(s, 0, 0), u.set(r, g), u.size > 16 && u.delete(u.keys().next().value)), g;
    }
  };
}
function oa(e, t) {
  const a = e.querySelector(".observation-strip"), s = a.querySelector(".strip-track"), o = [2, 4, 5, 6, 7, 8].map((i) => {
    const c = document.createElement("div");
    return c.className = "observation-card", c.innerHTML = `<canvas class="strip-live" width="410" height="210" aria-hidden="true"></canvas><canvas class="strip-snapshot" width="410" height="210" aria-hidden="true"></canvas><span class="observation-age"></span><strong>${F[i].name}</strong>`, s.append(c), {
      element: c,
      stage: i,
      captured: -1,
      lastFrame: -1,
      live: c.querySelector(".strip-live").getContext("2d"),
      snapshot: c.querySelector(".strip-snapshot").getContext("2d"),
      age: c.querySelector(".observation-age")
    };
  });
  let u = 0, d = scrollY, p = 0;
  t.watch(a, (i, c) => {
    const v = Y(a.clientWidth * 0.27, 240, 420), h = v * 0.055, f = o.length * (v + h);
    p += (Math.min(80, Math.abs(scrollY - d)) * 5 - p) * (1 - Math.exp(-c / 0.25)), d = scrollY, u = (u + (34 + p) * c) % f, s.style.height = `${v * 420 / 820}px`, o.forEach((w, M) => {
      const m = (M * (v + h) + u) % f - v - h;
      if (w.element.style.width = `${v}px`, w.element.style.transform = `translate3d(${m}px,0,0)`, m + v < 0 || m > a.clientWidth) return;
      if (Math.floor(i * 8) !== w.lastFrame && (w.live.drawImage(t.frame(w.stage + i % 3.6 / 3.6), 0, 0, 410, 210), w.lastFrame = Math.floor(i * 8)), !(m + v > a.clientWidth / 2)) {
        w.captured = -1, w.age.textContent = "", w.element.style.setProperty("--cut", "100%");
        return;
      }
      w.captured < 0 && (w.captured = i, w.snapshot.drawImage(w.live.canvas, 0, 0)), w.element.style.setProperty("--cut", `${Y((a.clientWidth / 2 - m) / v) * 100}%`), w.age.textContent = `observed ${(i - w.captured).toFixed(1)} s ago`;
    });
  });
}
function ia(e, t) {
  const a = (s) => {
    const o = Math.sin(s * 127.1 + 311.7) * 43758.5453;
    return o - Math.floor(o);
  };
  ["method", "context", "results"].forEach((s, o) => {
    const u = o + 1, d = e.querySelector(`#${s} .section-head`), p = document.createElement("canvas");
    p.width = 360, p.height = 240, p.className = "particle-glyph", p.setAttribute("aria-hidden", "true"), d.append(p), d.classList.add("has-glyph");
    const i = document.createElement("canvas");
    i.width = 60, i.height = 40;
    const c = i.getContext("2d");
    c.strokeStyle = "#fff", c.fillStyle = "#fff", c.lineWidth = 2, u === 0 ? (c.beginPath(), c.arc(30, 22, 13, 0, Math.PI * 2), c.stroke(), c.fillRect(26, 3, 8, 3), c.fillRect(29, 6, 2, 4)) : u === 1 ? ([[10, 15], [26, 8], [42, 18]].forEach(([M, m]) => {
      c.strokeRect(M, m, 9, 12);
    }), c.beginPath(), c.moveTo(19, 21), c.lineTo(26, 14), c.moveTo(35, 14), c.lineTo(42, 24), c.stroke()) : ([10, 23, 36, 49].forEach((M, m) => c.fillRect(M, 32 - (m + 1) * 6, 6, (m + 1) * 6)), c.fillRect(7, 34, 50, 1));
    const v = c.getImageData(0, 0, 60, 40).data, h = [];
    for (let M = 0; M < 40; M++) for (let m = 0; m < 60; m++) {
      if (v[(M * 60 + m) * 4 + 3] < 100) continue;
      const x = M * 60 + m, n = Math.sqrt(-2 * Math.log(Math.max(1e-4, a(x + 1)))) * 90, r = a(x + 2) * Math.PI * 2;
      h.push({ x: m * 6, y: M * 6, x0: 180 + Math.cos(r) * n, y0: 120 + Math.sin(r) * n, delay: a(x + 3) * 0.24 });
    }
    const f = p.getContext("2d");
    let w = 0;
    t.watch(d, (M, m) => {
      const x = p.getBoundingClientRect().top, n = t.reduced ? 1 : Y((innerHeight * 0.95 - x) / Math.max(1, innerHeight * 0.6));
      w += (n - w) * (m ? 1 - Math.exp(-m / 0.14) : 1), f.clearRect(0, 0, 360, 240), f.fillStyle = "#f5f5f7";
      for (let r = 0; r < 180; r++) {
        const g = a(r + Math.floor(M * 2) * 53);
        g < 0.65 || (f.globalAlpha = (0.08 + g * 0.1) * (1 - w * 0.6), f.fillRect(Math.floor(a(r) * 60) * 6, Math.floor(a(r + 9) * 40) * 6, 3, 3));
      }
      if (h.forEach((r, g) => {
        const l = Ct((w - r.delay) / (1 - r.delay)), b = r.x0 + (r.x - r.x0) * l, S = r.y0 + (r.y - r.y0) * l;
        f.fillStyle = g % 11 === 0 ? "#ffb3a1" : "#f5f5f7", f.globalAlpha = 0.35 + l * 0.6, f.fillRect(b, S, 1.5 + l * 2, 1.5 + l * 2), l > 0 && l < 0.95 && (f.strokeStyle = "#3fd6c4", f.globalAlpha = 0.1 * Math.sin(l * Math.PI), f.beginPath(), f.moveTo(r.x0, r.y0), f.lineTo(b, S), f.stroke());
      }), u === 0 && w > 0.9) {
        const r = M / 6 * Math.PI * 2 - Math.PI / 2;
        f.globalAlpha = w, f.strokeStyle = "#ffb3a1", f.lineWidth = 3, f.beginPath(), f.moveTo(180, 132), f.lineTo(180 + Math.cos(r) * 55, 132 + Math.sin(r) * 55), f.stroke();
      }
      f.globalAlpha = 1, p.dataset.progress = w.toFixed(2);
    });
  });
}
function ra(e, t) {
  const a = e.querySelector(".context-compose"), s = a.querySelector(".compose-prefix"), o = a.querySelector(".compose-history"), u = a.querySelector(".compose-output"), d = a.querySelector(".compose-plus");
  let p = 0, i = !1;
  function c() {
    p = t.paused ? 2.6 : 0, i = !0, a.classList.remove("compose-hit"), t.refresh();
  }
  e.querySelector("#compose-replay").addEventListener("click", c), t.watch(a, (v, h) => {
    !i && h && (i = !0, p = 0), i && (p += h);
    const f = t.reduced || !i ? 1 : Y(p / 2.6), w = Math.pow(Y(f / 0.4), 1.5), M = Ct((f - 0.4) / 0.2), m = a.clientWidth < 600, x = (m ? a.clientHeight : a.clientWidth) * (0.44 - w * 0.22 + M * 0.08);
    [s, o].forEach((n, r) => {
      const g = r === 0 ? -1 : 1;
      n.style.transform = `translate(-50%,-50%) translate${m ? "Y" : "X"}(${x * g}px) rotate(${g * (1 - w) * 6}deg) scale(${0.8 + w * 0.2})`, n.style.opacity = String(1 - M);
    }), u.style.clipPath = m ? `inset(${(1 - M) * 50}% 0 round 12px)` : `inset(0 ${(1 - M) * 50}% round 12px)`, u.style.visibility = M ? "visible" : "hidden", u.classList.toggle("is-composed", M > 0.8), d.style.opacity = String((1 - w) * 0.8), f >= 0.4 && f < 1 && a.classList.add("compose-hit"), a.dataset.phase = f >= 1 ? "complete" : f < 0.4 ? "approaching" : "merging";
  });
}
function la(e, t) {
  if (typeof IntersectionObserver > "u") return;
  const a = new IntersectionObserver((s) => s.forEach((o) => {
    o.isIntersecting && (o.target.classList.add("is-revealed"), a.unobserve(o.target), o.target.matches(".results") && o.target.querySelectorAll("dd").forEach((u) => {
      const d = u.textContent, p = d.match(/^([−+]?)(\d+(?:\.\d+)?)(.*)$/);
      if (!p || d.includes("→") || t.reduced || t.paused) return;
      const i = performance.now(), c = p[2].includes(".") ? 1 : 0;
      function v(h) {
        const f = t.paused ? 1 : Y((h - i) / 1100);
        u.textContent = p[1] + (Number(p[2]) * (1 - Math.pow(1 - f, 3))).toFixed(c) + p[3], f < 1 ? requestAnimationFrame(v) : u.textContent = d;
      }
      requestAnimationFrame(v);
    }));
  }), { threshold: 0.16 });
  e.querySelectorAll(".section-head h2, .results").forEach((s) => {
    if (s.matches("h2")) {
      const o = s.textContent.match(/[^.]+\.?/g) ?? [];
      s.textContent = "", o.forEach((u, d) => {
        const p = document.createElement("span");
        p.className = "reveal-line";
        const i = document.createElement("span");
        i.textContent = u.trim() + " ", i.style.setProperty("--line-index", String(d)), p.append(i), s.append(p);
      });
    }
    s.classList.add("scroll-reveal"), a.observe(s);
  });
}
function ca(e, t) {
  e.querySelectorAll("[data-motion-image]").forEach((c) => {
    c.src = t[Number(c.dataset.motionImage)].full;
  });
  const a = sa(e);
  oa(e, a), ia(e, a), ra(e, a), la(e, a), Jt(e, t, a);
  const s = na(e, t, a), o = e.querySelector("#memory-image"), u = e.querySelector("#memory-glitch"), d = u.getContext("2d");
  let p = 0, i = -1;
  return o.addEventListener("load", () => {
    if (cancelAnimationFrame(p), a.reduced || a.paused) {
      u.hidden = !0;
      return;
    }
    const c = document.createElement("canvas");
    c.width = 820, c.height = 420;
    const v = c.getContext("2d");
    v.filter = "grayscale(.85) contrast(1.3) brightness(1.2)", v.drawImage(o, 0, 0, 820, 420);
    const h = v.getImageData(0, 0, 820, 420), f = new Uint8ClampedArray(h.data);
    for (let m = 0; m < 420; m++) for (let x = 0; x < 820; x++) {
      const n = (m * 820 + x) * 4, r = (m * 820 + Math.min(819, x + 4)) * 4, g = (m * 820 + Math.max(0, x - 4)) * 4;
      h.data[n] = f[r], h.data[n + 2] = f[g + 2];
    }
    v.putImageData(h, 0, 0);
    const w = performance.now();
    u.hidden = !1;
    function M(m) {
      const x = Y((m - w) / 650);
      d.clearRect(0, 0, 820, 420), d.globalAlpha = 1 - x;
      for (let n = 0; n < 420; n += 14) {
        const r = Math.sin(n * 3.1 + m * 0.07) * 22 * (1 - x);
        d.drawImage(c, 0, n, 820, Math.min(14, 420 - n), r, n, 820, Math.min(14, 420 - n)), d.fillStyle = n % 28 === 0 ? "#ffb3a122" : "#3fd6c422", d.fillRect(r, n, 820, 1);
      }
      x < 1 && !a.paused ? p = requestAnimationFrame(M) : (u.hidden = !0, d.globalAlpha = 1);
    }
    p = requestAnimationFrame(M);
  }), {
    memoryChanged(c) {
      if (c === i) return;
      i = c;
      const v = o.parentElement;
      v.classList.remove("memory-pop"), v.offsetWidth, v.classList.add("memory-pop");
    },
    syncReplay(c, v, h) {
      s(c, v, h);
    }
  };
}
const $ = document.querySelector("#app");
if (!$) throw new Error("Missing #app root element.");
const da = F.length - 1, ne = 100, Z = F.length * ne, Re = 3600, Et = (e) => (e * Re / 1e3).toFixed(1), $t = { pending: "Pending", current: "Current", kept: "Available", dropped: "Dropped" }, ua = [
  { title: "Long-horizon LIBERO-10", numbers: [["−52.4%", "Input tokens"], ["−24.4%", "Latency"], ["+8.3 pp", "Success rate"]] },
  { title: "Real world", numbers: [["−71.9%", "Input tokens"], ["−52.5%", "Latency"], ["69.7% → 85.0%", "Success rate"]] }
], pa = {
  tokens: { label: "Input tokens", values: [20.1, 4.3], unit: "M", reduction: "78.6%" },
  latency: { label: "Latency", values: [81.7, 20.2], unit: " min", reduction: "75.3%" }
};
$.innerHTML = `
  <header class="content-nav"><div class="shell header">
    <nav aria-label="Project sections">
      <a href="#glance">At a Glance</a><a href="#method">Method</a><a href="#experiments">Performance</a><a href="#results">Results</a>
    </nav>
    <button class="motion-toggle" id="motion-toggle" type="button" aria-pressed="false">Pause motion</button>
  </div></header>
  <section class="observation-strip" aria-label="Live scene and remembered observation">
    <div class="shell strip-labels"><span>Live scene</span><p>The task moves on. An observation stays in the past.</p><span>Remembered frame</span></div>
    <div class="strip-track"><div class="observation-line"><span>Observe</span></div></div>
    <p class="shell motion-note">Illustrative scenes from the tabletop replay.</p>
  </section>
  <section class="shell section" id="glance" aria-labelledby="glance-title">
    <header class="section-head"><p class="eyebrow">At a Glance · Request by request</p><h2 id="glance-title">What belongs in the next request?</h2><p class="section-intro">Recent does not always mean useful. Follow the same history as a fixed window and a score-based selector decide what to send.</p></header>
    ${Kt}
    <details class="glance-details"><summary>Optional: tabletop action walkthrough</summary>
    <div class="timeline panel">
      <div class="tabletop-player" aria-label="Illustrative tabletop replay">
        <div class="timeline-row">
          <button id="play-stage" class="button primary play" type="button" data-play-timeline aria-label="Play timeline">▶ Play</button>
          <label class="timeline-scrubber" for="stage-range">
            <span>Replay position</span>
            <span class="counter" id="replay-time" aria-hidden="true"></span>
            <input id="stage-range" type="range" data-timeline-position min="0" max="${Z}" value="0" aria-label="Replay position">
          </label>
          <button id="full-replay" class="button replay-full" type="button" aria-label="Full screen" hidden>⛶</button>
        </div>
        <div class="tabletop-screen">
          <canvas id="tabletop-canvas" width="${Le}" height="${Pe}" aria-hidden="true"></canvas>
          <p class="tabletop-overlay tabletop-task"><span>Task</span>Sort the ring, cube and cylinder into A, B and C.</p>
          <p class="tabletop-overlay tabletop-action"><span>Action</span><strong id="robot-action"></strong></p>
          <p class="tabletop-overlay tabletop-count" id="sort-count">0 / 3 sorted</p>
          <p class="tabletop-overlay tabletop-memory"><span>SKIM context</span><strong id="robot-memory"></strong></p>
        </div>
      </div>
      <section class="memory-flow" id="memory-flow" aria-labelledby="memory-flow-title">
        <header class="memory-flow-header">
          <h3 id="memory-flow-title">Memory over time</h3>
          <button class="button" type="button" data-play-timeline aria-label="Play timeline">▶ Play</button>
        </header>
        <div class="memory-flow-toolbar">
          <label class="timeline-scrubber memory-flow-scrubber" for="flow-position">
            <span>Replay position</span><span class="counter" data-replay-clock aria-hidden="true"></span>
            <input id="flow-position" type="range" data-timeline-position min="0" max="${Z}" value="0" aria-label="Memory replay position">
          </label>
          <label class="window-control" for="window-size"><span>Sliding Window retention</span><output id="window-value">3 records</output><input id="window-size" type="range" min="1" max="6" value="3"></label>
        </div>
        <div class="memory-flow-methods">
          ${Ae.map((e, t) => `<section class="memory-flow-method" data-flow-method="${t}" aria-labelledby="flow-method-${t}">
            <header><h4 id="flow-method-${t}">${e}</h4><span class="memory-flow-count" role="status"></span></header>
            <div class="memory-flow-board" data-phase="timeline">
              <ol class="memory-flow-grid" aria-label="${e} keyframes in chronological order">
                ${ce.map((a, s) => `<li class="memory-flow-record" data-flow-record="${s}">
                  <div class="memory-flow-slot"><img width="208" height="122" alt=""><canvas width="338" height="218" aria-hidden="true" hidden></canvas></div>
                </li>`).join("")}
              </ol>
              <div class="memory-flow-stack" aria-hidden="true" hidden><div class="memory-flow-deck"></div></div>
            </div>
          </section>`).join("")}
        </div>
      </section>
      <details class="glance-details"><summary>Inspect individual memory records</summary>
      <section class="memory-inspector" aria-labelledby="memory-title">
        <h3 id="memory-title">Which records are in context?</h3>
        <p id="memory-stage" aria-live="polite"></p>
        <p>Select a keyframe to inspect it. The current observation is included in all three strategies.</p>
        <div class="memory-scroll" role="region" aria-label="Keyframe comparison, scroll horizontally on small screens" tabindex="0">
          <table class="memory-matrix">
            <thead><tr><th scope="col">Strategy</th>
              ${ce.map(({ title: e }, t) => `
                <th scope="col"><button type="button" class="frame-button" data-frame="${t}" aria-pressed="false">
                  <img data-thumb="${t}" alt="" width="104" height="61">
                  <span>${e}</span>
                </button></th>
              `).join("")}
            </tr></thead>
            <tbody>${Ae.map((e, t) => `
              <tr data-lane="${t}">
                <th scope="row">${e}</th>
                ${ce.map(() => '<td class="memory-cell"></td>').join("")}
              </tr>`).join("")}</tbody>
          </table>
        </div>
        <figure class="frame-preview">
          <div class="frame-screen"><img id="memory-image" alt="" width="${Le}" height="${Pe}">
            <canvas id="memory-glitch" width="820" height="420" aria-hidden="true"></canvas>
            <span id="frame-focus" aria-hidden="true"></span>
          </div>
          <figcaption>
            <span class="counter" id="frame-time"></span>
            <strong id="frame-title"></strong>
            <p id="frame-detail"></p>
            <ul id="memory-status"></ul>
          </figcaption>
        </figure>
      </section>
      </details>
      <p class="timeline-note">One animated action sequence illustrates how the three policies retain history; it is not three recorded runs.</p>
      <section class="demo-metrics" hidden aria-labelledby="demo-metrics-title">
        <div class="replay-head"><div><p class="eyebrow">Qualitative comparison · not measured</p><h3 id="demo-metrics-title">How much context stays in play?</h3></div></div>
        <div class="pixel-vessels demo-vessels">${Ae.map((e, t) => `<figure class="pixel-vessel demo-vessel-${t}"><figcaption><strong>${e}</strong></figcaption><div class="pixel-tank" aria-hidden="true"><div class="pixel-grid"></div></div><p class="pixel-state"></p></figure>`).join("")}</div>
        <p class="motion-note">The stacks illustrate relative input-token load at each task stage. They do not count or align model requests. The same task can take different actions and a different number of requests under each policy.</p>
      </section>
    </div>
    </details>
  </section>
  <section class="shell section" id="method">
    <header class="section-head">
      <p class="eyebrow">Method</p><h2>Select the useful records. Keep the prefix stable.</h2>
      <p class="section-intro">SKIM scores a mixed history, preserves the order of the selected records, and adjusts how much to keep as the task changes.</p>
    </header>
    <figure class="panel context-figure">
      <figcaption>How SKIM builds the next context</figcaption>
      <div class="context-compose">
        <div class="compose-input compose-prefix"><img data-motion-image="0" alt=""><small>Fixed</small><strong>Static prefix</strong></div>
        <div class="compose-input compose-history"><img data-motion-image="3" alt=""><small>Selected</small><strong>Key history</strong></div>
        <div class="compose-plus" aria-hidden="true">+</div>
        <div class="compose-output"><img data-motion-image="6" alt=""><div><small>Next model context</small><strong>Static prefix + key history + current observation</strong><p>Selected records retain their chronological order.</p></div></div>
        <div class="compose-flash" aria-hidden="true"></div>
        <div class="compose-ring" aria-hidden="true"></div>
      </div>
      <button class="text-control" id="compose-replay" type="button">↻ Replay composition</button>
    </figure>
    <div class="grid four">
      <article class="panel"><h3>Mixed History</h3><p>Collect visual history, plans, action feedback and experience as the task progresses.</p></article>
      <article class="panel"><h3>Select</h3><p>Score records within each modality and retain the smallest ranked subset that reaches the relevance coverage threshold.</p></article>
      <article class="panel"><h3>Render</h3><p>Keep the prefix stable for KV cache reuse, preserve the order of selected records and keep tool calls paired with their results.</p></article>
      <article class="panel"><h3>Retention Policy</h3><p>SKIM-Zero uses a preset coverage threshold. SKIM-Adapt adjusts the threshold to the task stage.</p></article>
    </div>
  </section>
  <section class="shell section" id="task-library">
    <header class="section-head"><p class="eyebrow">Task history</p><h2>One task. Every stage.</h2><p class="section-intro">Open a sequence or spin the stage library to inspect the nine-stage illustrative replay.</p></header>
    <div class="controls library-controls" role="group" aria-label="Browse task stages"><button type="button" data-library-view="stacks" aria-pressed="true">Sequences</button><button type="button" data-library-view="ring" aria-pressed="false">3D stage library</button></div>
    <div id="stage-stacks"></div>
    <div id="stage-ring" hidden><div class="stage-ring-camera"><div class="stage-ring"></div></div><div class="ring-tools"><button type="button" class="button" data-ring-turn="-1" aria-label="Turn stage library left">←</button><p>Drag to spin · select a stage to play</p><button type="button" class="button" data-ring-turn="1" aria-label="Turn stage library right">→</button></div></div>
  </section>
  <section class="shell section" id="experiments">
    <header class="section-head"><p class="eyebrow">Policy Performance</p><h2>Fewer tokens. Lower latency.</h2></header>
    <div class="grid two">
      <article class="panel"><h3>Real-world policy</h3><p>Organize Tabletop is a long-horizon task that requires the robot to arrange 12 objects. The paper reports the task-level token and latency comparison below.</p><p class="status">Task recordings and synchronized camera views pending.</p><a href="#context">See the tabletop totals ↓</a></article>
      <article class="panel"><h3>Simulation baselines</h3><p>The Sliding Window comparison above illustrates how a fixed window selects history.</p><a href="#results">See the reported simulation results ↓</a></article>
    </div>
  </section>
  <section class="shell section" id="context">
    <header class="section-head">
      <p class="eyebrow">Context Consumption</p><h2>Real-robot context consumption</h2>
      <p class="section-intro">Organize Tabletop / 12-Object Arrangement. Approximate totals for a single example reported in the paper (§IV-C). Real-robot rollout footage is pending.</p>
    </header>
    <div class="panel chart-panel">
      <div class="controls metric-controls" role="group" aria-label="Comparison metric">
        <button type="button" data-metric="tokens" aria-pressed="true">Input tokens</button>
        <button type="button" data-metric="latency" aria-pressed="false">Latency</button>
      </div>
      <div id="comparison" aria-live="polite"></div>
    </div>
  </section>
  <section class="shell section" id="results">
    <header class="section-head">
      <p class="eyebrow">Results</p><h2>Less context, higher task success.</h2>
      <p class="section-intro">Paper §IV: long-horizon LIBERO-10 simulation and the real-world evaluation. Simulation success rates use all valid episodes; efficiency uses matched successful episodes (Table I).</p>
    </header>
    <div class="grid two">${ua.map((e) => `
      <article class="panel results"><h3>${e.title}</h3>
        <dl>${e.numbers.map(([t, a]) => `<div><dt>${a}</dt><dd>${t}</dd></div>`).join("")}</dl>
      </article>`).join("")}
    </div>
    <details class="paper-results"><summary>Simulation breakdown · Paper Table I</summary>
      <div class="cost-scroll" role="region" aria-label="Simulation results" tabindex="0"><table class="cost-table">
        <thead><tr><th scope="col">Suite / paradigm</th><th scope="col">Success (%)</th><th scope="col">Input tokens (k)</th><th scope="col">Latency (s)</th></tr></thead><tbody>
          ${[
  ["LIBERO Object · Policy Orch.", "100 → 98.33", "398.28 → 229.90", "164.63 → 139.66"],
  ["LIBERO Object · Agent-as-Policy", "100 → 100", "389.67 → 234.01", "115.77 → 99.94"],
  ["LIBERO Object · Code-as-Policy", "100 → 100", "182.67 → 137.14", "153.86 → 135.40"],
  ["LIBERO-10 · Policy Orch.", "61.67 → 73.33", "820.41 → 369.21", "299.06 → 218.07"],
  ["LIBERO-10 · Agent-as-Policy", "80 → 80", "1257.68 → 467.32", "252.34 → 178.16"],
  ["LIBERO-10 · Code-as-Policy", "51.67 → 65", "407.09 → 247.14", "271.01 → 225.51"],
  ["RoboCasa Atomic · Policy Orch.", "73.89 → 72.22", "128.56 → 108.81", "103.82 → 95.90"],
  ["RoboCasa Atomic · Agent-as-Policy", "20 → 22.22", "586.86 → 416.86", "210.45 → 185.08"],
  ["RoboCasa Composite-Seen · Policy Orch.", "21.25 → 21.25", "299.48 → 226.22", "226.17 → 189.11"],
  ["RoboCasa Composite-Seen · Agent-as-Policy", "6.25 → 6.25", "1058.19 → 721.64", "371.42 → 353.58"]
].map(([e, ...t]) => `<tr><th scope="row">${e}</th>${t.map((a) => `<td>${a}</td>`).join("")}</tr>`).join("")}
        </tbody></table></div><p>Each cell reads Full History → SKIM-Zero.</p>
    </details>
    <details class="paper-results"><summary>Adaptive retention · Paper Table II</summary>
      <p>On in-distribution LIBERO-10 tasks, SKIM-Adapt matches the high-coverage preset’s 100% success (331.57k → 277.54k input tokens; 234.13 → 174.34 s). Out of distribution, the corresponding comparison is 66.67% → 62.96% success, 287.96k → 255.54k input tokens, and 250.25 → 241.91 s.</p>
    </details>
  </section>
  <section class="shell section" id="conclusion">
    <header class="section-head">
      <h2>Conclusion</h2>
      <p class="section-intro">SKIM selects key context while retaining a stable prefix for cache reuse. Adaptive retention lets the amount of history change with the task stage. The reported evaluation covers fixed goals and tabletop settings. Future work includes goals that change during execution and a wider range of embodied platforms.</p>
    </header>
    <div class="citation" id="citation"><h3>BibTeX</h3><p>Camera-ready citation pending.</p></div>
  </section>
  <footer class="shell footer"><a class="wordmark" href="#top">SKIM<span>.</span></a><a href="#top">Back to top ↑</a></footer>
`;
const ha = $.querySelector("#tabletop-canvas"), ma = st(ha), yt = $.querySelector("#robot-action"), vt = $.querySelector("#robot-memory"), bt = $.querySelector("#sort-count"), fa = $.querySelector("#memory-stage"), Ue = $.querySelector("#memory-image"), Ze = $.querySelector("#frame-focus"), ga = $.querySelector("#frame-time"), ya = $.querySelector("#frame-title"), va = $.querySelector("#frame-detail"), ba = $.querySelector("#memory-status"), ot = $.querySelectorAll("[data-frame]"), wa = $.querySelectorAll("[data-lane]"), ae = document.createElement("canvas"), xa = st(ae, 1), he = ae.getContext("2d"), Ie = ce.map((e, t) => {
  var i;
  xa(t), t === 0 && he && (he.fillStyle = "#111113", he.fillRect(42, 36, 327, 56), he.font = "600 15px monospace", he.fillStyle = "#3fd6c4", he.fillText("Ring → A · Cube → B · Cylinder → C", 54, 70));
  const a = ae.toDataURL(), s = document.createElement("canvas");
  s.width = 208, s.height = 122;
  const o = Math.round(ae.width * 0.46), u = Math.round(o * s.height / s.width), d = Math.max(0, Math.min(ae.width - o, ae.width * e.focus[0] / 100 - o / 2)), p = Math.max(0, Math.min(ae.height - u, ae.height * e.focus[1] / 100 - u / 2));
  return (i = s.getContext("2d")) == null || i.drawImage(ae, d, p, o, u, 0, 0, s.width, s.height), { full: a, thumbnail: s.toDataURL() };
}), it = ca($, Ie);
let se = 3;
function At(e, t) {
  const a = ce[e];
  Ue.src !== Ie[e].full && (Ue.src = Ie[e].full), Ue.alt = a.detail, Ze.style.left = `${a.focus[0]}%`, Ze.style.top = `${a.focus[1]}%`, Ze.classList.toggle("rule-focus", e === 0), ga.textContent = `${Et(e)} s`, ya.textContent = a.title, va.textContent = a.detail, ba.innerHTML = Ae.map((s, o) => {
    const u = Be(o, t, e, se);
    return `<li data-state="${u}">${s} <strong>${$t[u]}</strong></li>`;
  }).join(""), ot.forEach((s, o) => s.setAttribute("aria-pressed", String(o === e))), it.memoryChanged(e);
}
function Lt(e) {
  fa.textContent = `At ${Et(e)} s · ${F[e].name}` + (e >= mt ? " · The routing rule remains available to Full History and SKIM." : ""), ot.forEach((t, a) => {
    const s = a > e, o = t.querySelector("img");
    t.disabled = s, o.hidden = s, !s && !o.hasAttribute("src") && (o.src = Ie[a].thumbnail);
  }), wa.forEach((t, a) => {
    t.querySelectorAll("td").forEach((s, o) => {
      const u = Be(a, e, o, se);
      s.dataset.state = u, s.textContent = $t[u];
    });
  }), At(e >= mt ? 0 : e, e);
}
const Pt = $.querySelector(".demo-metrics"), Rt = [...Pt.querySelectorAll(".pixel-vessel")], Sa = Rt.map(Yt), Ma = ["Keeps the full history", "Keeps only recent records", "Keeps selected records"];
let wt = "";
function It(e, t) {
  if (Pt.hidden) return;
  const a = `${e}:${se}`;
  a !== wt && (wt = a, Rt.forEach((s, o) => {
    var d;
    const u = ce.filter((p, i) => {
      const c = Be(o, e, i, se);
      return c === "kept" || c === "current";
    }).length;
    Sa[o](16 + 20 * u, 1, t && ((d = $.querySelector("#motion-toggle")) == null ? void 0 : d.getAttribute("aria-pressed")) !== "true"), s.querySelector(".pixel-state").textContent = Ma[o];
  }));
}
const qa = $.querySelector("#comparison");
function Tt(e) {
  const { label: t, values: a, unit: s, reduction: o } = pa[e];
  qa.innerHTML = `
    <p class="chart-summary"><strong>${o} lower</strong> <span>${t.toLowerCase()} with SKIM</span></p>
    ${a.map((u, d) => `
      <div class="bar-row">
        <span>${d === 0 ? "Full History" : "SKIM"}</span><strong>${u.toFixed(1)}${s}</strong>
        <div class="track" aria-hidden="true"><div class="bar ${d === 1 ? "skim-bar" : ""}" style="width:${u / Math.max(...a) * 100}%"></div></div>
      </div>`).join("")}`;
}
const nt = $.querySelectorAll("[data-timeline-position]"), rt = $.querySelectorAll("[data-play-timeline]"), ka = $.querySelectorAll("#replay-time, [data-replay-clock]"), Je = $.querySelector("#full-replay"), Ce = $.querySelector(".tabletop-player");
document.fullscreenEnabled && Ce.requestFullscreen && (Je.hidden = !1, Je.addEventListener("click", () => {
  (document.fullscreenElement === Ce ? document.exitFullscreen() : Ce.requestFullscreen()).catch(() => {
  });
}), document.addEventListener("fullscreenchange", () => {
  Je.setAttribute("aria-label", document.fullscreenElement === Ce ? "Exit full screen" : "Full screen");
}));
const Ft = window.matchMedia("(prefers-reduced-motion: reduce)");
let me = -1, be = 0, de;
function Te(e) {
  be = e;
  const t = Math.min(da, Math.floor(e / ne)), a = String(Math.round(e));
  nt.forEach((v) => {
    v.value !== a && (v.value = a);
  });
  const s = Math.floor(e / ne * Re / 1e3), o = Math.floor(F.length * Re / 1e3), u = `0:${String(s).padStart(2, "0")} / 0:${o}`, d = `${_t(e / ne)} / 3 sorted`;
  bt.textContent !== d && (bt.textContent = d), ka.forEach((v) => {
    v.textContent !== u && (v.textContent = u);
  });
  const p = Ft.matches && e < Z ? t : e / ne;
  ma(p), it.syncReplay(t, se, e === Z);
  const i = F[t].memory;
  vt.textContent !== i && (vt.textContent = i);
  const c = e === Z ? "Complete · all three objects sorted" : F[t].action;
  It(t, de !== void 0), yt.textContent !== c && (yt.textContent = c), t !== me && (me = t, nt.forEach((v) => v.setAttribute("aria-valuetext", F[t].name)), Lt(t));
}
function Fe() {
  de !== void 0 && window.cancelAnimationFrame(de), de = void 0;
  const e = be === Z;
  rt.forEach((t) => {
    t.textContent = e ? "↻ Replay" : "▶ Play", t.setAttribute("aria-label", e ? "Replay timeline" : "Play timeline");
  });
}
function Ca(e) {
  Fe(), Te(e);
}
function Ea() {
  if (de !== void 0) {
    Fe();
    return;
  }
  be === Z && Te(0), rt.forEach((s) => {
    s.textContent = "Ⅱ Pause", s.setAttribute("aria-label", "Pause timeline");
  });
  const e = performance.now(), t = be;
  function a(s) {
    const o = Math.min(Z, t + (s - e) * ne / Re);
    Te(Ft.matches && o < Z ? Math.floor(o / ne) * ne : o), o === Z ? Fe() : de = window.requestAnimationFrame(a);
  }
  de = window.requestAnimationFrame(a);
}
rt.forEach((e) => e.addEventListener("click", Ea));
nt.forEach((e) => e.addEventListener("input", () => Ca(e.valueAsNumber)));
ot.forEach((e, t) => e.addEventListener("click", () => {
  Fe(), At(t, me);
}));
const xt = $.querySelectorAll("[data-metric]");
xt.forEach((e) => e.addEventListener("click", () => {
  xt.forEach((t) => t.setAttribute("aria-pressed", String(t === e))), Tt(e.dataset.metric === "latency" ? "latency" : "tokens");
}));
$.querySelector("#window-size").addEventListener("input", (e) => {
  se = e.target.valueAsNumber, $.querySelector("#window-value").textContent = `${se} records`, Lt(me), It(me, !1), it.syncReplay(me, se, be === Z);
});
Vt($);
Te(0);
Tt("tokens");
function Bt() {
  const e = document.getElementById(location.hash.slice(1));
  if (!(!e || !($ != null && $.contains(e)))) {
    for (let t = e.parentElement; t && t !== $; t = t.parentElement)
      t instanceof HTMLDetailsElement && (t.open = !0);
    requestAnimationFrame(() => e.scrollIntoView({ behavior: "instant" }));
  }
}
Bt();
window.addEventListener("hashchange", Bt);
