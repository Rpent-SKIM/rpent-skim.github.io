const je = [
  ["History", "Multimodal History", "Example history"],
  ["Score", "Visual Observation Scoring", "Illustrative scores"],
  ["Select", "Coverage Selection", "Illustrative threshold"],
  ["Render", "Cache-aware Prefix Layout", "Next request"]
], He = [
  { rank: 3, score: 43 },
  { rank: 0, score: 88 },
  { rank: 1, score: 80 },
  { rank: 4, score: 17 },
  { rank: 2, score: 78 }
], Re = (e) => String(e).padStart(2, "0"), Oe = (e) => "./assets/method-robot/" + e;
function pt(e, t, a, n) {
  return `<div class="signal">
    <div class="method-row"><label for="${e}">${t}</label><output for="${e}"></output></div>
    <input id="${e}" type="range" min="0" max="100" step="2" value="${a}">
    <p>${n}</p>
  </div>`;
}
const Wt = `
  <div class="method-process" data-method-process>
    <div class="stagebar" role="group" aria-label="SKIM selection stages">
      ${je.map(([e], t) => `
        <button type="button" data-method-step="${t}" aria-pressed="${t === 1}" aria-controls="method-panel-${t}">
          <span>${Re(t + 1)}</span>${e}
        </button>`).join("")}
    </div>
    <div class="method-row">
      <h3 data-method-title></h3>
      <span class="example" data-method-example></span>
    </div>
    <p class="method-context">Try scoring Frame 03. SKIM scores and selects images, text, actions and memories within each modality.</p>
    <div class="frames" data-method-frames>
      ${He.map(({ rank: e }, t) => `
        <figure>
          <div class="snapshot">
            <img src="${Oe("rank-" + e + ".jpg")}" width="258" height="142" loading="lazy"
              alt="Frame ${Re(t + 1)} from the Dual-Franka recording">
            <b>${Re(t + 1)}</b>
          </div>
          <div class="image-meter" aria-hidden="true"><i></i></div>
          <figcaption><span></span><small></small></figcaption>
        </figure>`).join("")}
    </div>
    <div class="footrow history-notes" id="method-panel-0" data-method-visual="0" hidden>
      <p><b>Textual Plan</b>Place the remaining items in the bin.</p>
      <p><b>Action Feedback</b>The package slipped during the grasp.</p>
      <p><b>Experience Memory</b>Grip thin packages near the center.</p>
    </div>
    <div class="footrow signals" id="method-panel-1" data-method-visual="1">
      <img class="score-focus" src="${Oe("focus.jpg")}" alt="Frame 03. The right gripper is above the snack bar in the bin." loading="lazy">
      <div class="signal-pair">
        ${pt("method-relevance", "Task relevance", 90, "Execution command ↔ Goal")}
        ${pt("method-novelty", "Visual Novelty", 70, "Earlier frames ↔ This frame")}
      </div>
      <div class="score-box" aria-live="polite">
        <span>Frame 03 · Image Score</span>
        <div class="formula">(<b data-rel></b> + <b data-nov></b>) / 2</div>
        <output for="method-relevance method-novelty"></output>
        <b data-method-keep></b>
      </div>
    </div>
    <div id="method-panel-2" data-method-visual="2" hidden>
      <div class="footrow">
        <div class="method-row">
          <div class="chart-key">
            <span>Score share</span><span>Cumulative Score Coverage</span><span>Threshold ρ</span>
          </div>
          <strong data-selection-result aria-live="polite"></strong>
        </div>
        <div class="rank-strip" role="img" data-score-chart>
          ${He.map(() => `
            <div class="rank-column">
              <i class="share-bar"></i><small></small>
              <span class="coverage-point"></span>
            </div>`).join("")}
          <i class="threshold-line"></i>
          <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
            <polyline class="coverage-rest" vector-effect="non-scaling-stroke"/>
            <polyline class="coverage-kept" vector-effect="non-scaling-stroke" pathLength="1"/>
          </svg>
        </div>
        <p class="selection-rule">Keep the highest-scoring frames until their combined share reaches ρ.</p>
      </div>
      <div class="footrow threshold">
        <label for="method-coverage">Coverage threshold ρ</label>
        <input type="range" min="10" max="100" step="1" id="method-coverage" data-method-coverage value="75">
        <output for="method-coverage"></output>
      </div>
      <div class="policy">
        <span><b>SKIM-Zero</b>Preset Thresholds</span>
        <span><b>SKIM-Adapt</b>Learned Per-step Thresholds</span>
      </div>
    </div>
    <div id="method-panel-3" data-method-visual="3" aria-label="Next request composition" hidden>
      <div class="footrow build">
        <div class="part">Stable Prefix<div>Instructions · Tools · Goal</div><div>KV cache reused</div></div>
        <span>+</span>
        <div class="part">Selected History
          <div class="request-images" aria-hidden="true">
            ${He.map(({ rank: e }) => `<img alt="" src="${Oe("rank-" + e + ".jpg")}" loading="lazy">`).join("")}
          </div>
          <div data-request-frame-order></div><div>Text · Action · Memory</div>
        </div>
        <span>+</span>
        <div class="part">Current Observation<img alt="Current observation of the Dual-Franka task" src="${Oe("now.jpg")}" loading="lazy"></div>
      </div>
    </div>
  </div>`;
function Dt(e, t) {
  const a = He.map(({ score: u }, h) => ({ id: h + 1, score: h === 2 ? e : u })), n = [...a].sort((u, h) => h.score - u.score || h.id - u.id);
  let o = 0;
  const s = n.map(({ score: u }) => o += u), r = s.findIndex((u) => u * 100 >= t * o) + 1, l = new Set(n.slice(0, r).map((u) => u.id)), c = a.filter((u) => l.has(u.id)).map((u) => Re(u.id)), m = n.map((u) => u.score / o * 100), i = s.map((u) => u / o * 100);
  return { frames: a, ranked: n, kept: l, ordered: c, shares: m, coverage: i };
}
function Gt(e, t, a) {
  const { ranked: n, kept: o, shares: s, coverage: r } = t, l = (i) => i.toFixed(1) + "%", c = [];
  e.style.setProperty("--threshold", a + "%"), e.querySelectorAll(".rank-column").forEach((i, u) => {
    const h = o.has(n[u].id);
    i.classList.toggle("in", h), i.classList.toggle("last", u === o.size - 1), i.style.setProperty("--share", s[u] + "%"), i.style.setProperty("--coverage", r[u] + "%"), i.querySelector("small").textContent = l(s[u]), i.querySelector("span").textContent = l(r[u]), c.push(`Frame ${Re(n[u].id)}, ${l(s[u])} share, ${l(r[u])} cumulative, ${h ? "kept" : "skipped"}.`);
  }), e.setAttribute("aria-label", `Coverage threshold ${a}%. ` + c.join(" "));
  const m = r.map((i, u) => `${(u + 0.5) * 100 / r.length},${100 - i}`);
  e.querySelector(".coverage-kept").setAttribute("points", ["0,100", ...m.slice(0, o.size)].join(" ")), e.querySelector(".coverage-rest").setAttribute("points", m.slice(o.size - 1).join(" "));
}
function Zt(e, t, a) {
  if (t.every((s, r) => e.children[r] === s)) return;
  const n = a && e.offsetWidth ? t.map((s) => s.getBoundingClientRect().left) : [];
  t.forEach((s, r) => {
    s.getAnimations().forEach((l) => l.cancel()), e.children[r] !== s && e.insertBefore(s, e.children[r]);
  }), n.map((s, r) => s - t[r].getBoundingClientRect().left).forEach((s, r) => {
    if (Math.abs(s) < 1) return;
    const l = s > 0 ? -9 : 9;
    t[r].animate([
      { transform: `translateX(${s}px)` },
      { transform: `translate(${s / 2}px, ${l}px) scale(.92)` },
      { transform: "none" }
    ], { duration: 520, easing: "cubic-bezier(.33, 0, .16, 1)" });
  });
}
function Ut(e) {
  const t = e.querySelector("[data-method-process]"), a = (v) => t.querySelector(v), n = t.querySelectorAll("[data-method-step]"), o = t.querySelectorAll("[data-method-visual]"), s = a("[data-method-frames]"), r = [...s.querySelectorAll("figure")], l = a("[data-score-chart]"), c = t.querySelectorAll(".request-images img"), m = matchMedia("(prefers-reduced-motion: reduce)"), i = a("#method-relevance"), u = a("#method-novelty"), h = a("#method-coverage"), y = (v) => (v / 100).toFixed(2);
  let f = 1;
  function A() {
    const v = (i.valueAsNumber + u.valueAsNumber) / 2, k = Dt(v, h.valueAsNumber), { frames: x, ranked: H, kept: $, ordered: F } = k, O = h.value + "%";
    for (const P of [i, u, h]) {
      const B = P === h ? O : y(P.valueAsNumber);
      a(`output[for="${P.id}"]`).textContent = B, P.setAttribute("aria-valuetext", B);
    }
    a(".score-box output").textContent = y(v), a("[data-rel]").textContent = y(i.valueAsNumber), a("[data-nov]").textContent = y(u.valueAsNumber), a(".score-box").dataset.kept = String($.has(3)), a("[data-method-keep]").textContent = ($.has(3) ? "Kept" : "Skipped") + " at ρ = " + O;
    const L = f === 2 ? H : x;
    Zt(s, L.map((P) => r[P.id - 1]), !m.matches && e.dataset.motion !== "paused"), L.forEach(({ id: P, score: B }) => {
      const j = r[P - 1];
      j.style.setProperty("--score", B + "%"), P === 3 && j.style.setProperty("--relevance", i.valueAsNumber / 2 + "%"), c[P - 1].hidden = !$.has(P), j.classList.toggle("focus-frame", f === 1 && P === 3), j.classList.toggle("keep", f === 1 && P === 3 || f >= 2 && $.has(P)), j.classList.toggle("omit", f >= 2 && !$.has(P));
      const E = j.querySelector("figcaption");
      E.hidden = f === 0, E.querySelector("span").textContent = f === 1 || f === 2 ? y(B) : "", E.querySelector("small").textContent = f >= 2 ? $.has(P) ? "Kept" : "Skipped" : "";
    }), Gt(l, k, h.valueAsNumber), a("[data-selection-result]").textContent = `${$.size} of ${x.length} kept · ${k.coverage[$.size - 1].toFixed(1)}%`, a("[data-request-frame-order]").textContent = (F.length === 1 ? "Frame " : "Frames ") + F.join(" → ");
  }
  function R(v) {
    f = v, t.dataset.stage = je[v][0], a("[data-method-title]").textContent = je[v][1], a("[data-method-example]").textContent = "Dual-Franka · " + je[v][2], n.forEach((k, x) => k.setAttribute("aria-pressed", String(x === v))), o.forEach((k, x) => k.hidden = x !== v), A();
  }
  n.forEach((v, k) => v.addEventListener("click", () => R(k))), [i, u, h].forEach((v) => v.addEventListener("input", A)), R(f);
}
const ve = 60, $e = 4135, ht = ($e + 1) / ve, Le = (e) => Math.round((e - 43.9) * ve), _e = (e) => Math.floor(e / 60) + ":" + String(Math.floor(e % 60)).padStart(2, "0"), Ce = [
  { at: 43.9, label: "History", lab: 0 },
  { at: 61.2, label: "Score", lab: 1 },
  { at: 74, label: "Select", lab: 2 },
  { at: 84.8, label: "Render", lab: 3 },
  { at: 96.7, label: "Retention", lab: 2 },
  { at: 104.4, label: "Feedback", lab: 3 }
], Ke = [
  [43.9, "SKIM selects records for the next action and keeps their original content.", "SKIM 为下一步动作挑选历史记录，保留记录的原始内容。", 50, 48],
  [47.3, "Two robot arms are moving 12 objects into a bin.", "两只机械臂要把 12 件物品放入收纳盒。", 50, 50],
  [50.5, "Each step adds a new observation to the history.", "每执行一步，历史里就多一条观测。", 42, 49],
  [53.8, "Nine objects are in the bin. SKIM keeps the current view in full.", "已有 9 件物品入盒。SKIM 完整保留当前观测。", 74, 50],
  [57.8, "SKIM scores images, text, actions and memories separately.", "SKIM 分别为图像、文本、动作和记忆评分。", 36, 49],
  [61.2, "Follow the third image through scoring and selection.", "跟着第 3 张图，看看它如何获得分数并被选中。", 34, 36],
  [62.7, "Task relevance compares the execution command with the goal.", "任务相关性衡量执行指令与任务目标的匹配程度。", 57, 39],
  [65.8, "Visual novelty measures how much this view differs from earlier frames.", "视觉新颖性衡量当前画面与先前画面的差异。", 57, 53],
  [68.6, "The image score is the mean of relevance and novelty. (0.90 + 0.70) / 2 = 0.80.", "相关性和新颖性取平均值，得到图像分数 (0.90 + 0.70) / 2 = 0.80。", 75, 45],
  [71.8, "Each image now has a score. Frame 03 scores 0.80.", "每张图都有了分数，第 3 张得分 0.80。", 42, 25],
  [74, "The bars show each image’s share of the total score.", "柱高表示每张图片的得分占总分的比例，柱顶标出原始得分。", 46, 71],
  [75.6, "Sorting by score gives frames 02, 03, 05, 01 and 04.", "按分数从高到低，图像顺序变为 02、03、05、01、04。", 43, 71],
  [77.5, "The example sets the coverage threshold ρ to 75%.", "本例把累计分数覆盖率阈值 ρ 设为 75%。", 73, 49],
  [79, "Cumulative coverage rises from 29% to 55% to 80%.", "累计覆盖率从 29% 升至 55%，再到 80%。", 33, 55],
  [81, "Three images reach 75% coverage. SKIM keeps those three.", "前三张图的累计覆盖率首次超过 75%，因此保留这三张。", 32, 57],
  [83.8, "The selected records from each modality move into the next request.", "各模态选中的记录进入下一次请求。", 38, 34],
  [85.2, "Instructions, tools and the goal form the stable prefix.", "指令、工具和任务目标构成稳定前缀。", 25, 45],
  [87.5, "This prefix stays fixed across steps so the model can reuse its KV cache.", "各步的前缀保持一致，模型可以复用这部分的 KV 缓存。", 25, 44],
  [90.2, "Selected memories come first, followed by the other records in time order.", "先放入选中的记忆，再按时间顺序放回其余入选记录。", 52, 51],
  [93.3, "The full current observation goes at the end of the request.", "完整的当前观测放在请求末尾。", 65, 55],
  [96.4, "The retention policy sets how much of the total score to cover.", "保留策略决定每一步需要覆盖多少分数。", 48, 51],
  [99, "SKIM-Zero uses a preset threshold.", "SKIM-Zero 使用预设阈值。", 50, 56],
  [100.6, "SKIM-Adapt raises ρ during recovery after a slip, then lowers it for routine steps.", "物体滑落后，SKIM-Adapt 提高 ρ 以保留更多记录，恢复常规操作后再调低。", 47, 52],
  [104.4, "The agent receives the compact context. Its weights stay fixed.", "智能体接收精简的上下文，模型权重保持不变。", 50, 43],
  [109.4, "The robot grasps the white bag and moves it to the bin.", "机械臂抓起白色包装袋并将它放入盒中。", 75, 53],
  [111.5, "Ten of 12 objects are in the bin. The new observation enters the next step.", "已有 10 件物品入盒。新观测回到历史中，供下一步使用。", 60, 70]
], me = (e) => `<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path d="${e}"/></svg>`, Qe = me("M6 4L19 12 6 20Z"), Yt = me("M8 5V19M16 5V19"), Mt = me("M4 10a8 8 0 1 1 2 8M4 4v6h6"), At = me("M3 9V4h6m6 0h6v5m0 6v5h-6M9 20H3v-5"), Xt = me("M9 4v5H3m12-5v5h6m0 6h-6v5M9 20v-5H3"), qe = (e, t, a) => `<button type="button" data-mf-${e} aria-label="${t}" title="${t}">${a}</button>`, _t = `
  <div class="method-film" data-method-film>
    <div class="mf-player" role="region" aria-label="SKIM Method animation">
      <div class="mf-chapters" role="group" aria-label="Play from a chapter">
        ${Ce.map(({ at: e, label: t }, a) => `<button type="button" data-film-chapter="${a}" title="${t} · ${_e(Le(e) / ve)}"><span>0${a + 1}</span>${t}</button>`).join("")}
      </div>
      <div class="mf-stage">
        <div class="mf-window" tabindex="0" role="button" aria-label="Play animation" aria-describedby="mf-guide">
          <video data-film-video playsinline muted preload="none" width="1920" height="1080"
            poster="./assets/method-robot/method-poster.jpg" src="./assets/method-robot/method-animation.mp4"></video>
          <span class="mf-start">${Qe} Play walkthrough · 1:09</span>
        </div>
        <div class="mf-error" role="alert" hidden>Video unavailable. <button type="button" data-mf-retry>Retry</button></div>
      </div>
      <div class="mf-tools">
        <div class="mf-track">
          <div class="mf-line">${Ce.slice(1).map(({ at: e }) => `<i style="left:${100 * Le(e) / $e}%"></i>`).join("")}</div>
          <input type="range" min="0" max="${$e}" step="1" value="0" aria-label="Animation frame" data-film-scrub>
          <div class="mf-preview" hidden><div><img loading="lazy" alt="" src="./assets/method-robot/method-seek.jpg"></div><span></span></div>
        </div>
        <div class="mf-buttons">
          ${qe("toggle", "Play", Qe)}
          ${qe("prev", "Previous frame (,)", me("M5 5v14M19 5L9 12l10 7Z"))}
          ${qe("next", "Next frame (.)", me("M19 5v14M5 5l10 7L5 19Z"))}
          <span class="mf-time"><b>0:00</b><span> / 1:09</span></span>
          <select aria-label="Playback speed" title="Playback speed" data-mf-speed>
            ${[0.5, 0.75, 1, 1.25, 1.5, 2].map((e) => `<option value="${e}" ${e === 1 ? "selected" : ""}>${e}×</option>`).join("")}
          </select>
          ${qe("zoom", "Zoom in 2× and drag to pan", me("M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0ZM15 15l6 6M7 10h6M10 7v6"))}
          ${qe("full", "Full screen", At)}
        </div>
      </div>
      <div class="mf-guide-row">
        <button type="button" data-mf-lang></button>
        <span id="mf-guide"></span>
        <button type="button" data-mf-explore aria-controls="mf-example">${me("M3 7h4m4 0h10M3 17h10m4 0h4M11 7a2 2 0 1 1-4 0 2 2 0 1 1 4 0ZM17 17a2 2 0 1 1-4 0 2 2 0 1 1 4 0Z")} Try it</button>
      </div>
    </div>
    <div id="mf-example" hidden>
      <div class="mf-lab-head">
        <button type="button" data-mf-back>${me("M20 12H4m6-6-6 6 6 6")} Back to animation</button>
        <button type="button" data-mf-reset>${Mt} Reset example</button>
      </div>
      ${Wt}
    </div>
  </div>`;
function Qt(e) {
  var ke;
  const t = e.querySelector("[data-method-film]"), a = (S) => t.querySelector(S), n = a(".mf-player"), o = a(".mf-window"), s = a("video"), r = a("[data-film-scrub]"), l = a("[data-mf-toggle]"), c = a("[data-mf-zoom]"), m = a("[data-mf-full]"), i = a("[data-mf-lang]"), u = a("#mf-guide"), h = a(".mf-time b"), y = [...t.querySelectorAll("[data-film-chapter]")], f = a("#mf-example"), A = matchMedia("(prefers-reduced-motion: reduce)"), R = (ke = navigator.connection) == null ? void 0 : ke.saveData;
  let v = document.documentElement.lang.startsWith("zh"), k = -1, x = -1, H = 0, $ = null, F = !1, O = !A.matches && !R, L = !1, P = 0, B = 0;
  const j = (S, D, ne) => Math.max(D, Math.min(S, ne)), E = () => $ ?? j(Math.floor(s.currentTime * ve + 1e-3), 0, $e), M = (S, D) => {
    S.title = D, S.setAttribute("aria-label", D);
  };
  function N(S, D) {
    P = j(S, -50, 50), B = j(D, -50, 50), s.style.transform = L ? `translate(${P}%, ${B}%) scale(2)` : "";
  }
  function d() {
    const [, , , S, D] = Ke[x];
    N(100 - 2 * S, 100 - 2 * D);
  }
  function w() {
    u.lang = v ? "zh-CN" : "en", u.textContent = Ke[x][v ? 2 : 1], i.textContent = v ? "EN" : "中", M(i, v ? "Show the English guide" : "切换为中文解说");
  }
  function b() {
    const S = E();
    r.value = String(S), r.parentElement.style.setProperty("--played", S / $e * 100 + "%");
    const D = s.ended ? Math.ceil(ht) : S / ve, ne = _e(D);
    h.textContent !== ne && (h.textContent = ne), h.title = `Frame ${S + 1} / ${$e + 1}`, r.setAttribute("aria-valuetext", ne + ", " + h.title);
    const Te = Ce.reduce((ue, fe, xe) => S >= Le(fe.at) ? xe : ue, 0);
    k !== Te && (k = Te, y.forEach((ue, fe) => fe === k ? ue.setAttribute("aria-current", "step") : ue.removeAttribute("aria-current")));
    const Fe = Ke.reduce((ue, fe, xe) => S >= Le(fe[0]) ? xe : ue, 0);
    x !== Fe && (x = Fe, w(), L && !s.paused && d());
  }
  function I() {
    const S = s.ended ? "Replay" : s.paused ? "Play" : "Pause";
    M(l, S), o.setAttribute("aria-label", S + " animation"), l.innerHTML = s.ended ? Mt : s.paused ? Qe : Yt, cancelAnimationFrame(H);
    const D = () => {
      b(), s.paused || (H = requestAnimationFrame(D));
    };
    D();
  }
  function g(S) {
    o.classList.add("mf-started"), $ = j(Math.round(S), 0, $e), s.readyState >= 1 ? (s.currentTime = $ / ve, $ = null) : s.preload === "none" && (s.preload = "auto", s.load()), b(), L && d();
  }
  async function T() {
    s.ended && g(0), O = !1;
    try {
      await s.play();
    } catch {
      I();
    }
  }
  function z() {
    O = !1, s.pause();
  }
  function W() {
    s.paused ? T() : z();
  }
  function Z(S) {
    z(), g(E() + S);
  }
  s.addEventListener("loadedmetadata", () => {
    $ !== null && g($), a(".mf-error").hidden = !0;
  }), s.addEventListener("playing", () => o.classList.add("mf-started")), s.addEventListener("error", () => {
    a(".mf-error").hidden = !1;
  }), a("[data-mf-retry]").onclick = () => {
    s.load(), T();
  };
  for (const S of ["play", "pause", "ended"]) s.addEventListener(S, I);
  s.addEventListener("seeked", b), l.onclick = W, a("[data-mf-prev]").onclick = () => Z(-1), a("[data-mf-next]").onclick = () => Z(1);
  const U = a("[data-mf-speed]");
  U.onchange = () => {
    s.defaultPlaybackRate = s.playbackRate = Number(U.value);
  }, y.forEach((S, D) => S.onclick = () => {
    g(Le(Ce[D].at)), T();
  }), i.onclick = () => {
    v = !v, w();
  };
  const _ = a(".mf-preview");
  function Y(S) {
    const D = Math.min(68, Math.floor(S * ht)), ne = Math.min(n.clientWidth * 0.215, 93) + 3;
    _.style.left = `clamp(${ne}px, ${S * 100}%, calc(100% - ${ne}px))`, a(".mf-preview img").style.transform = `translate(${-(D % 10) * 10}%,${-Math.floor(D / 10) * 100 / 7}%)`, a(".mf-preview span").textContent = _e(D), _.hidden = !1;
  }
  let p = !1;
  r.onpointerdown = () => {
    p = !s.paused, z();
  }, r.onpointermove = (S) => {
    const D = r.getBoundingClientRect();
    Y(j((S.clientX - D.left) / D.width, 0, 1));
  }, r.onpointerleave = () => {
    _.hidden = !0;
  }, r.oninput = () => {
    z(), g(r.valueAsNumber);
  };
  const q = () => {
    _.hidden = !0, p && T(), p = !1;
  };
  r.onpointerup = r.onpointercancel = r.onblur = q, c.onclick = () => {
    L = !L, o.classList.toggle("mf-zoom", L), c.setAttribute("aria-pressed", String(L)), M(c, L ? "Restore full view" : "Zoom in 2× and drag to pan"), d();
  };
  let K = null, Q = !1;
  o.onpointerdown = (S) => {
    Q = !1, !(!L || !S.isPrimary) && (K = { id: S.pointerId, left: S.clientX, top: S.clientY, x: P, y: B }, o.setPointerCapture(S.pointerId));
  }, o.onpointermove = (S) => {
    if (!K || K.id !== S.pointerId) return;
    const D = S.clientX - K.left, ne = S.clientY - K.top;
    Math.abs(D) + Math.abs(ne) > 4 && (Q = !0), Q && N(K.x + D * 100 / o.clientWidth, K.y + ne * 100 / o.clientHeight);
  }, o.onlostpointercapture = () => {
    K = null;
  }, o.onclick = () => {
    Q || W();
  }, n.onkeydown = (S) => {
    if (!(S.altKey || S.ctrlKey || S.metaKey || S.target === U)) {
      if (S.key === "," || S.key === ".") Z(S.key === "," ? -1 : 1);
      else if (S.target === o && [" ", "Enter"].includes(S.key)) W();
      else if (S.target === o && S.key.startsWith("Arrow"))
        if (L) N(
          P + (S.key === "ArrowLeft" ? 10 : S.key === "ArrowRight" ? -10 : 0),
          B + (S.key === "ArrowUp" ? 10 : S.key === "ArrowDown" ? -10 : 0)
        );
        else if (["ArrowLeft", "ArrowRight"].includes(S.key)) g(E() + (S.key === "ArrowLeft" ? -5 : 5) * ve);
        else return;
      else return;
      S.preventDefault();
    }
  };
  const te = () => {
    const S = document.fullscreenElement === n || n.classList.contains("mf-expanded");
    M(m, S ? "Exit full screen" : "Full screen"), m.innerHTML = S ? Xt : At;
  };
  document.addEventListener("fullscreenchange", te), m.onclick = async () => {
    if (document.fullscreenElement === n) await document.exitFullscreen();
    else if (n.classList.contains("mf-expanded")) n.classList.remove("mf-expanded");
    else
      try {
        await n.requestFullscreen();
      } catch {
        n.classList.add("mf-expanded");
      }
    te();
  }, document.addEventListener("keydown", (S) => {
    S.key === "Escape" && n.classList.contains("mf-expanded") && m.click();
  }), Ut(t);
  const ae = a("[data-mf-explore]"), le = a("[data-mf-back]"), ce = (S) => {
    S.focus({ preventScroll: !0 }), t.scrollIntoView({ block: "nearest", behavior: A.matches ? "instant" : "smooth" });
  };
  ae.onclick = () => {
    z(), document.fullscreenElement === n && document.exitFullscreen(), n.classList.remove("mf-expanded"), te(), n.hidden = !0, f.hidden = !1, a(`[data-method-step="${Ce[k].lab}"]`).click(), ce(le);
  }, le.onclick = () => {
    f.hidden = !0, n.hidden = !1, ce(l);
  }, a("[data-mf-reset]").onclick = () => {
    const S = f.querySelectorAll("input");
    S.forEach((D) => D.value = D.defaultValue), S[0].dispatchEvent(new Event("input", { bubbles: !0 }));
  };
  function de() {
    document.hidden || !F || n.hidden ? s.paused || (O = !0, s.pause()) : O && T();
  }
  "IntersectionObserver" in window && (new IntersectionObserver(([S]) => {
    F = S.intersectionRatio >= 0.5 || S.intersectionRect.height >= innerHeight * 0.65, de();
  }, { threshold: [0, 0.25, 0.5, 0.75, 1] }).observe(o), document.addEventListener("visibilitychange", de)), I();
}
const Et = "./assets/method-source/", C = {
  presentation: "http://schemas.openxmlformats.org/presentationml/2006/main",
  drawing: "http://schemas.openxmlformats.org/drawingml/2006/main",
  relationships: "http://schemas.openxmlformats.org/officeDocument/2006/relationships",
  packageRelationships: "http://schemas.openxmlformats.org/package/2006/relationships",
  chart: "http://schemas.openxmlformats.org/drawingml/2006/chart"
}, J = (e) => e / 12700, Jt = "http://www.w3.org/2000/svg", be = {};
function X(e, t = {}) {
  const a = document.createElementNS(Jt, e);
  for (const [n, o] of Object.entries(t)) a.setAttribute(n, String(o));
  return a;
}
function V(e, t, a) {
  if (!e) return null;
  for (const n of Array.from(e.children))
    if (n.namespaceURI === t && n.localName === a) return n;
  return null;
}
function ee(e, t, a) {
  return (e == null ? void 0 : e.getElementsByTagNameNS(t, a).item(0)) ?? null;
}
function G(e, t, a = 0) {
  const n = e == null ? void 0 : e.getAttribute(t);
  if (n == null || n === "") return a;
  const o = Number(n);
  return Number.isFinite(o) ? o : a;
}
function ea(e) {
  return Array.from(e.children).filter((t) => t.namespaceURI === C.presentation);
}
function ta(e, t) {
  let a = null;
  if (t === "group") a = V(e, C.presentation, "grpSpPr");
  else {
    if (t === "frame") return V(e, C.presentation, "xfrm");
    a = V(e, C.presentation, "spPr");
  }
  return V(a, C.drawing, "xfrm");
}
function aa(e) {
  const t = V(e, C.drawing, "off") ?? V(e, C.presentation, "off"), a = V(e, C.drawing, "ext") ?? V(e, C.presentation, "ext");
  return {
    x: J(G(t, "x")),
    y: J(G(t, "y")),
    width: J(G(a, "cx")),
    height: J(G(a, "cy"))
  };
}
function oa(e) {
  const t = V(e, C.presentation, {
    sp: "nvSpPr",
    pic: "nvPicPr",
    cxnSp: "nvCxnSpPr",
    grpSp: "nvGrpSpPr",
    graphicFrame: "nvGraphicFramePr"
  }[e.localName] ?? "nvSpPr");
  return V(t, C.presentation, "cNvPr");
}
function sa(e) {
  const t = ee(e, C.drawing, "clrScheme");
  for (const a of Array.from((t == null ? void 0 : t.children) ?? [])) {
    const n = a.firstElementChild;
    be[a.localName] = (n == null ? void 0 : n.getAttribute("lastClr")) || (n == null ? void 0 : n.getAttribute("val")) || "000000";
  }
  Object.assign(be, { tx1: be.dk1, tx2: be.dk2, bg1: be.lt1, bg2: be.lt2 });
}
function Je(e) {
  const t = (e == null ? void 0 : e.getAttribute("val")) ?? "", a = ((e == null ? void 0 : e.localName) === "schemeClr" ? be[t] : t) || "000000", n = [0, 2, 4].map((m) => parseInt(a.slice(m, m + 2), 16) / 255), o = (m, i) => G(V(e, C.drawing, m), "val", i * 1e5) / 1e5, s = (Math.min(...n) + Math.max(...n)) / 2, r = Math.max(0, Math.min(1, s * o("lumMod", 1) + o("lumOff", 0))), l = Math.min(r, 1 - r) / (Math.min(s, 1 - s) || 1);
  return { color: "#" + n.map((m) => {
    const i = Number.isFinite(m) ? r + l * (m - s) : 0;
    return Math.round(255 * Math.max(0, Math.min(1, i))).toString(16).padStart(2, "0");
  }).join(""), opacity: o("alpha", 1) };
}
function we(e) {
  const t = V(e, C.drawing, "solidFill");
  if (!t) return null;
  const a = Array.from(t.children).find((n) => n.namespaceURI === C.drawing) ?? null;
  return Je(a);
}
function rt(e, t, a) {
  var l;
  const n = { fill: "none", stroke: "none" };
  if (!e) return n;
  const o = we(e);
  o && (n.fill = o.color, o.opacity < 1 && (n["fill-opacity"] = String(o.opacity)));
  const s = V(e, C.drawing, "gradFill");
  if (s) {
    const c = `ppt-gradient-${a}`, m = V(s, C.drawing, "lin"), i = G(m, "ang") / 6e4 * Math.PI / 180, u = Math.cos(i) * 0.5, h = Math.sin(i) * 0.5, y = X("linearGradient", {
      id: c,
      x1: `${50 - u * 100}%`,
      y1: `${50 - h * 100}%`,
      x2: `${50 + u * 100}%`,
      y2: `${50 + h * 100}%`
    }), f = V(s, C.drawing, "gsLst");
    for (const A of Array.from((f == null ? void 0 : f.children) ?? []).sort((R, v) => G(R, "pos") - G(v, "pos"))) {
      const R = G(A, "pos") / 1e3, v = Array.from(A.children).find((x) => x.namespaceURI === C.drawing) ?? null, k = Je(v);
      y.append(X("stop", { offset: `${R}%`, "stop-color": k.color, "stop-opacity": k.opacity }));
    }
    t.append(y), n.fill = `url(#${c})`;
  }
  const r = V(e, C.drawing, "ln");
  if (r) {
    const c = V(r, C.drawing, "noFill"), m = ee(e.parentElement, C.drawing, "lnRef"), i = we(r) ?? (!c && m && Je(m.firstElementChild));
    if (i) {
      n.stroke = i.color, n["stroke-width"] = String(J(G(r, "w", 9525))), n["stroke-linecap"] = r.getAttribute("cap") === "rnd" ? "round" : "butt", n["stroke-linejoin"] = "round", i.opacity < 1 && (n["stroke-opacity"] = String(i.opacity));
      const u = (l = V(r, C.drawing, "prstDash")) == null ? void 0 : l.getAttribute("val");
      if (u && u !== "solid") {
        const h = Number(n["stroke-width"]);
        n["stroke-dasharray"] = u === "sysDash" ? `${3 * h} ${h}` : `${4 * h} ${3 * h}`;
      }
    } else c && (n.stroke = "none");
  }
  return n;
}
function qt(e, t, a, n, o) {
  const s = (F, O, L) => {
    const P = o * F, B = t + o * (O - t);
    return [P, B, 2 * (1 - o) * P + o * o * (e - n), B * (1 - o) + o * (O + o * (L - O))];
  }, [r, l, c, m] = s(0.24 * e, 0.16 * a, a / 2), [i, u, h, y] = s(0.31 * e, 1.14 * a, 1.5 * a), f = Math.atan2((a - t) * (1 - o), 0.275 * e * (1 - o) + (e - n - 0.275 * e) * o), A = Math.cos(f), R = Math.sin(f), v = Math.sqrt(o), k = n * Math.tan(Math.PI / 30), x = (c + h) / 2, H = (m + y) / 2 + k * o, $ = (a + k) * v;
  return `M0 ${t} Q${r} ${l} ${c} ${m} L${x + R * $} ${H - A * $} ${x + A * n * v} ${H + R * n * v} ${x - R * $} ${H + A * $} ${h} ${y} Q${i} ${u} 0 ${t}Z`;
}
function na(e, t, a) {
  const n = V(V(e, C.presentation, "spPr"), C.drawing, "prstGeom"), o = (n == null ? void 0 : n.getAttribute("prst")) ?? "rect", { width: s, height: r } = t, l = Math.min(s, r), c = (i, u) => {
    var y, f;
    const h = Array.from(((y = V(n, C.drawing, "avLst")) == null ? void 0 : y.children) ?? []).find((A) => A.getAttribute("name") === i);
    return h ? Number((f = h.getAttribute("fmla")) == null ? void 0 : f.split(" ")[1]) / 1e5 : u;
  }, m = (i) => X("path", { d: i, ...a });
  if (o === "line") return X("line", { x1: 0, y1: 0, x2: s, y2: r, ...a });
  if (o === "ellipse") return X("ellipse", { cx: s / 2, cy: r / 2, rx: s / 2, ry: r / 2, ...a });
  if (o === "downArrow") {
    const i = s * (1 - c("adj1", 0.5)) / 2, u = Math.max(0, r - l * c("adj2", 0.5));
    return m(`M${i} 0 H${s - i} V${u} H${s} L${s / 2} ${r} 0 ${u} H${i}Z`);
  }
  if (o === "plus") {
    const i = l * c("adj", 0.25);
    return m(`M${i} 0H${s - i}V${i}H${s}V${r - i}H${s - i}V${r}H${i}V${r - i}H0V${i}H${i}Z`);
  }
  if (o === "swooshArrow") {
    const i = l * c("adj1", 0.25), u = l * c("adj2", 0.25), h = m(qt(s, r, i, u, 1));
    return h.setAttribute("data-swoosh", [s, r, i, u].join(" ")), h;
  }
  if (o === "round2SameRect") {
    const i = l * c("adj1", 0.16667);
    return m(`M0 ${r}V${i}A${i} ${i} 0 0 1 ${i} 0H${s - i}A${i} ${i} 0 0 1 ${s} ${i}V${r}Z`);
  }
  return X("rect", { width: s, height: r, rx: o === "roundRect" ? l * c("adj", 0.16667) : 0, ...a });
}
function ra(e, t) {
  const a = G(e, "rot") / 6e4, n = (e == null ? void 0 : e.getAttribute("flipH")) === "1" ? -1 : 1, o = (e == null ? void 0 : e.getAttribute("flipV")) === "1" ? -1 : 1, s = t.width / 2, r = t.height / 2;
  return `translate(${t.x} ${t.y}) translate(${s} ${r}) rotate(${a}) scale(${n} ${o}) translate(${-s} ${-r})`;
}
function ia(e, t) {
  const a = V(e, C.drawing, "chOff"), n = V(e, C.drawing, "chExt"), o = n && J(G(n, "cx")) ? t.width / J(G(n, "cx")) : 1, s = n && J(G(n, "cy")) ? t.height / J(G(n, "cy")) : 1, r = G(e, "rot") / 6e4, l = (e == null ? void 0 : e.getAttribute("flipH")) === "1" ? -1 : 1, c = (e == null ? void 0 : e.getAttribute("flipV")) === "1" ? -1 : 1, m = t.width / 2, i = t.height / 2;
  return `translate(${t.x} ${t.y}) translate(${m} ${i}) rotate(${r}) scale(${l} ${c}) translate(${-m} ${-i}) scale(${o} ${s}) translate(${-J(G(a, "x"))} ${-J(G(a, "y"))})`;
}
function la({ x: e, y: t, width: a, height: n }, o) {
  const s = e + a / 2, r = t + n / 2;
  return ["572", "546", "749", "570", "4", "3"].includes(o) ? "paper" : s < 390 ? "task" : r > 730 ? s < 1464 ? "request" : "agent" : s > 1464 ? "cost" : s < 761 ? r < 395 ? "early-history" : "early-selection" : r < 395 ? "late-history" : "late-selection";
}
function Rt(e, t) {
  const a = V(V(e, C.drawing, "effectLst"), C.drawing, "outerShdw");
  if (!a) return "";
  const n = J(G(a, "blurRad")) / 2, o = J(G(a, "dist")), s = G(a, "dir"), r = s / 6e4 * Math.PI / 180, l = G(ee(a, C.drawing, "alpha"), "val", 4e4) / 1e5, c = "ppt-shadow-" + [n, o, s, l].join("-").replaceAll(".", "_");
  if (!t.querySelector("#" + c)) {
    const m = X("filter", {
      id: c,
      x: "-36%",
      y: "-65%",
      width: "172%",
      height: "230%",
      "color-interpolation-filters": "sRGB"
    });
    m.append(X("feDropShadow", {
      dx: o * Math.cos(r),
      dy: o * Math.sin(r),
      stdDeviation: n,
      "flood-color": "#000",
      "flood-opacity": l
    })), t.append(m);
  }
  return "url(#" + c + ")";
}
const Lt = '"Comic Sans MS", "Chalkboard SE", "Comic Neue", "Trebuchet MS", sans-serif', ca = {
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
function Ne(e, t = e.value) {
  return Array.from(t).reduce((a, n) => {
    var o;
    return a + (((o = ca[n]) == null ? void 0 : o[e.bold ? 1 : 0]) ?? 540);
  }, 0) * e.size / 1e3;
}
function da(e, t) {
  const a = [[]];
  let n = 0;
  for (const o of e) {
    const s = Number.isFinite(t) ? o.value.split(new RegExp("(?<=\\s|-)", "u")) : [o.value];
    for (const r of s) {
      n && n + Ne(o, r.trimEnd()) > t + 0.4 && r.trim() && (a.push([]), n = 0);
      const l = a.at(-1), c = l.at(-1);
      c && c.bold === o.bold && c.size === o.size && c.color === o.color && c.shadow === o.shadow ? c.value += r : l.push({ ...o, value: r }), n += Ne(o, r);
    }
  }
  return a.filter((o) => o.length);
}
function ua(e, t, a, n, o, s) {
  var x, H, $, F;
  const r = V(e, C.presentation, "txBody");
  if (!r || !ee(r, C.drawing, "t")) return;
  const l = V(r, C.drawing, "bodyPr"), c = V(r, C.drawing, "lstStyle"), m = V(c, C.drawing, "lvl1pPr") ?? V(c, C.drawing, "defPPr"), i = ((x = ee(e, C.drawing, "prstGeom")) == null ? void 0 : x.getAttribute("prst")) === "ellipse", u = X("g", { class: "method-source-text", transform: `scale(${1 / o} ${1 / s})` }), h = a.width * o, y = a.height * s, f = J(G(l, "lIns", 91440)), A = J(G(l, "rIns", 91440)), R = J(G(l, "tIns", 45720)), v = (l == null ? void 0 : l.getAttribute("wrap")) === "square" ? h - f - A : 1 / 0;
  let k = R;
  for (const O of Array.from(r.children).filter((L) => L.localName === "p")) {
    const L = V(O, C.drawing, "pPr"), P = V(L, C.drawing, "defRPr") ?? V(m, C.drawing, "defRPr"), B = (L == null ? void 0 : L.getAttribute("algn")) ?? (m == null ? void 0 : m.getAttribute("algn")) ?? "l", j = G(ee(V(L, C.drawing, "lnSpc"), C.drawing, "spcPct"), "val", 1e5) / 1e5, E = [[]];
    for (const M of Array.from(O.children)) {
      if (M.localName === "br") {
        E.push([]);
        continue;
      }
      const N = (H = V(M, C.drawing, "t")) == null ? void 0 : H.textContent;
      if (!N) continue;
      const d = V(M, C.drawing, "rPr"), w = {
        value: N,
        size: G(d, "sz", G(P, "sz", 1880)) / 100,
        bold: ((d == null ? void 0 : d.getAttribute("b")) ?? (P == null ? void 0 : P.getAttribute("b"))) === "1",
        color: (($ = we(d)) == null ? void 0 : $.color) ?? ((F = we(P)) == null ? void 0 : F.color) ?? (i ? "#fff" : "#000"),
        shadow: Rt(d, n)
      }, b = E.at(-1).at(-1);
      b && b.size === w.size && b.bold === w.bold && b.color === w.color && b.shadow === w.shadow ? b.value += N : E.at(-1).push(w);
    }
    for (const M of E.flatMap((N) => da(N, v))) {
      const N = Math.max(...M.map((g) => g.size)), d = N * 1.2 * j, w = M.reduce((g, T) => g + Ne(T), 0);
      let b = B === "ctr" ? (h - w) / 2 : B === "r" ? h - A - w : f;
      const I = i ? y / 2 + N * 0.345 : k + N * (0.955 + (j - 1) * 0.72);
      for (const g of M) {
        const T = Ne(g);
        if (g.value.trim()) {
          const z = X("text", {
            x: b,
            y: I,
            "font-family": Lt,
            "font-size": g.size,
            "font-weight": g.bold ? "bold" : "normal",
            "xml:space": "preserve",
            fill: g.color,
            textLength: T,
            lengthAdjust: "spacingAndGlyphs"
          });
          g.shadow && z.setAttribute("filter", g.shadow), z.textContent = g.value, u.append(z);
        }
        b += T;
      }
      k += d;
    }
  }
  t.append(u);
}
function pa(e, t, a, n, o) {
  var H, $, F;
  const s = ee(t, C.drawing, "blip"), r = (s == null ? void 0 : s.getAttributeNS(C.relationships, "embed")) ?? ((H = t.getElementsByTagNameNS("*", "svgBlip")[0]) == null ? void 0 : H.getAttributeNS(C.relationships, "embed")), l = ($ = e.relationships.get(r ?? "")) == null ? void 0 : $.split("/").at(-1);
  if (!l) throw new Error("Missing slide image " + o);
  const c = V(t, C.presentation, "spPr"), m = (F = ee(c, C.drawing, "camera")) == null ? void 0 : F.getAttribute("prst"), i = X("g", { class: "method-photo" }), { width: u, height: h } = n;
  if (m === "isometricRightUp") {
    const O = Math.SQRT1_2, L = Math.sqrt(1 / 6), P = Math.sqrt(2 / 3);
    i.dataset.projection = m, i.setAttribute(
      "transform",
      `matrix(${O} ${-L} 0 ${P} ${u * (1 - O) / 2} ${(h * (1 - P) + u * L) / 2})`
    );
  }
  const y = ee(t, C.drawing, "srcRect"), f = (O) => G(y, O) / 1e5, A = u / (1 - f("l") - f("r")), R = h / (1 - f("t") - f("b")), v = G(V(s, C.drawing, "alphaModFix"), "amt", 1e5) / 1e5, k = X("image", {
    href: Et + "media/" + l,
    preserveAspectRatio: "none",
    x: -A * f("l"),
    y: -R * f("t"),
    width: A,
    height: R,
    opacity: v
  });
  if (y) {
    const O = X("clipPath", { id: "ppt-crop-" + o });
    O.append(X("rect", { width: u, height: h })), e.defs.append(O), k.setAttribute("clip-path", "url(#ppt-crop-" + o + ")");
  }
  const x = rt(c, e.defs, o);
  x.fill !== "none" && i.append(X("rect", { width: u, height: h, fill: x.fill })), i.append(k), x.stroke !== "none" && i.append(X("rect", { width: u, height: h, ...x, fill: "none", class: "method-photo-edge" })), a.append(i), e.pictures.set(o, { ...n, group: a, projection: i, image: k });
}
function ha(e, t, a, n, o) {
  const s = V(e, C.presentation, "spPr"), r = rt(s, t.defs, o), l = ee(s, C.drawing, "tailEnd");
  let c = 0;
  if ((l == null ? void 0 : l.getAttribute("type")) === "triangle") {
    c = 3 * Number(r["stroke-width"]);
    const i = X("marker", {
      id: "ppt-tip-" + o,
      markerWidth: 3,
      markerHeight: 3,
      refX: 0,
      refY: 1.5,
      orient: "auto"
    });
    i.append(X("path", { d: "M0 0L3 1.5L0 3Z", fill: r.stroke })), t.defs.append(i), r["marker-end"] = "url(#ppt-tip-" + o + ")";
  }
  const m = 1 - c / Math.max(1, Math.hypot(n.width, n.height));
  a.append(X("line", { x1: 0, y1: 0, x2: n.width * m, y2: n.height * m, ...r }));
}
function ma(e, t, a, n) {
  var P, B, j, E;
  const o = (P = ee(e, C.chart, "chart")) == null ? void 0 : P.getAttributeNS(C.relationships, "id"), s = (B = t.relationships.get(o ?? "")) == null ? void 0 : B.split("/").at(-1), r = t.charts.get(s ?? "");
  if (!r) throw new Error("Missing chart data");
  const l = ee(r, C.chart, "ser"), c = Array.from(V(l, C.chart, "val").getElementsByTagNameNS(C.chart, "v"), (M) => Number(M.textContent)), m = Array.from(l.getElementsByTagNameNS(C.chart, "dPt"), (M) => {
    var N;
    return ((N = we(V(M, C.chart, "spPr"))) == null ? void 0 : N.color) ?? "#a9cdeb";
  }), i = Math.max(...c) < 30 ? 5 : 20, u = Math.ceil(Math.max(...c) / i) * i, h = G(ee(r, C.chart, "gapWidth"), "val") / 100, y = ee(r, C.chart, "manualLayout"), f = (M) => G(V(y, C.chart, M), "val"), A = 33.3, R = n.height * f("y"), v = n.height * f("h"), k = Math.min(n.width * f("w"), n.width - A - 1.8), x = k / c.length, H = x / (1 + h), $ = ee(r, C.chart, "valAx"), F = ee(V($, C.chart, "majorGridlines"), C.drawing, "ln"), O = ee($, C.drawing, "defRPr"), L = G(O, "sz", 1400) / 100;
  for (let M = 0; M <= u; M += i) {
    const N = R + v * (1 - M / u);
    a.append(X("line", {
      x1: A,
      x2: A + k,
      y1: N,
      y2: N,
      stroke: ((j = we(F)) == null ? void 0 : j.color) ?? "#d9d9d9",
      "stroke-width": J(G(F, "w", 9525))
    }));
    const d = X("text", {
      x: A - 14,
      y: N + L * 0.32,
      "text-anchor": "end",
      fill: ((E = we(O)) == null ? void 0 : E.color) ?? "#595959",
      "font-size": L,
      "font-family": Lt
    });
    d.textContent = String(M), a.append(d);
  }
  c.forEach((M, N) => {
    const d = v * M / u;
    a.append(X("rect", {
      class: "method-bar",
      "data-value": M,
      fill: m[N],
      x: A + (N + 0.5) * x - H / 2,
      y: R + v - d,
      width: H,
      height: d
    }));
  });
}
function Ct(e, t, a, n, o = 1, s = 1) {
  for (const r of ea(e)) {
    const l = r.localName;
    if (!["sp", "pic", "cxnSp", "grpSp", "graphicFrame"].includes(l)) continue;
    const c = oa(r), m = c.getAttribute("id"), i = l === "grpSp", u = ta(r, i ? "group" : l === "graphicFrame" ? "frame" : "shape"), h = aa(u), y = n ?? la(h, m), f = X("g", {
      "data-source-id": m,
      "data-source-type": l,
      "data-source-name": c.getAttribute("name") || l,
      "data-region": y,
      transform: i ? ia(u, h) : ra(u, h)
    }), A = V(r, C.presentation, "spPr"), R = Rt(A, a.defs);
    if (R && f.setAttribute("filter", R), i) {
      const v = V(u, C.drawing, "chExt");
      Ct(r, f, a, y, o * h.width / J(G(v, "cx")), s * h.height / J(G(v, "cy")));
    } else if (l === "pic") pa(a, r, f, h, m);
    else if (l === "graphicFrame") ma(r, a, f, h);
    else if (l === "cxnSp") ha(r, a, f, h, m);
    else {
      const v = rt(A, a.defs, m);
      (v.fill !== "none" || v.stroke !== "none") && f.append(na(r, h, v)), ua(r, f, h, a.defs, o, s);
    }
    t.append(f);
  }
}
function fa(e) {
  const t = /* @__PURE__ */ new Map();
  for (const a of Array.from(e.getElementsByTagNameNS(C.packageRelationships, "Relationship"))) {
    const n = a.getAttribute("Id"), o = a.getAttribute("Target");
    n && o && t.set(n, o);
  }
  return t;
}
function ga(e) {
  const t = new DOMParser().parseFromString(e, "application/xml");
  if (t.getElementsByTagName("parsererror").length) throw new Error("The PowerPoint source XML could not be read.");
  return t;
}
async function ba(e) {
  const t = await fetch(e);
  if (!t.ok) throw new Error(`Could not load ${e} (${t.status}).`);
  return t.text();
}
async function ya(e) {
  const [t, a, n, o, s, r] = await Promise.all([
    "slides/slide1.xml",
    "slides/_rels/slide1.xml.rels",
    "presentation.xml",
    "theme/theme1.xml",
    "charts/chart1.xml",
    "charts/chart2.xml"
  ].map((R) => ba(Et + R).then(ga)));
  sa(o);
  const l = ee(n, C.presentation, "sldSz"), c = J(G(l, "cx")), m = J(G(l, "cy")), i = {
    relationships: fa(a),
    pictures: /* @__PURE__ */ new Map(),
    defs: X("defs"),
    charts: /* @__PURE__ */ new Map([["chart1.xml", s], ["chart2.xml", r]])
  }, u = ee(t, C.presentation, "spTree");
  if (!u || !c || !m) throw new Error("Invalid PowerPoint slide");
  e.setAttribute("viewBox", `0 0 ${c} ${m}`), e.setAttribute("width", String(c)), e.setAttribute("height", String(m));
  const h = X("g", { class: "method-slide" });
  Ct(u, h, i);
  const y = X("clipPath", { id: "method-window" }), f = X("rect", { width: c, height: m });
  y.append(f), i.defs.append(y);
  const A = X("g", { "clip-path": "url(#method-window)" });
  return A.append(h), e.replaceChildren(i.defs, A), { width: c, height: m, layer: h, crop: f, pictures: i.pictures };
}
const re = 0.55, oe = 8.85, se = 10.25, pe = 18.55, We = pe + 1.76, he = 23, Pt = [["Overview", 0], ["Early", re + 0.35], ["Late", se + 0.35], ["Cost", pe + 0.38]], It = "M3 1.5 14 8 3 14.5Z", va = "M3 2h3.5v12H3zM9.5 2H13v12H9.5z", Tt = "M9 4H4V9M15 4H20V9M4 15V20H9M20 15V20H15", $a = "M5 5L19 19M5 19L19 5", wa = `
  <div class="method-figure" id="method-figure">
    <figure class="method-reader" aria-label="SKIM framework">
      <p class="method-loading" role="status">Loading figure…</p>
      <svg class="method-scene" role="img" aria-label="Early and late in the task, SKIM selects images, text, actions and memories. A stable prefix, selected history and the current observation go to the agent for its next action. The charts compare input tokens and latency." focusable="false"></svg>
      <figcaption class="method-toolbar">
        <button type="button" data-figure-play disabled>
          <svg aria-hidden="true" viewBox="0 0 16 16"><path d="${It}"/></svg><span>Play</span>
        </button>
        <div class="chapters" role="group" aria-label="Task stage">
          ${Pt.map(([e], t) => `<button type="button" aria-pressed="${t === 0}" disabled>${e}</button>`).join("")}
        </div>
        <label class="scrub">
          <input type="range" min="0" max="${he}" step="0.01" value="0" aria-label="Playback position in seconds" disabled>
          <span>0:00 / 0:${he}</span>
        </label>
        <div class="figure-stage" role="status" aria-atomic="true"><b>SKIM</b><span> · Overview</span></div>
        <button type="button" data-figure-expand aria-label="Expand figure" disabled>
          <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="${Tt}"/></svg>
        </button>
      </figcaption>
      <svg class="method-focus" aria-hidden="true">
        <defs><clipPath id="sc-window"><rect/></clipPath></defs>
        <use href="#sc-figure" clip-path="url(#sc-window)"/>
      </svg>
    </figure>
    <dialog class="method-dialog" aria-label="Expanded SKIM figure"></dialog>
  </div>`;
function ka(e, t, a) {
  const n = e.layer.parentElement;
  n.id = "sc-figure";
  const o = t.querySelector("rect"), s = (d) => Math.min(1, Math.max(0, d)), r = (d, w, b) => {
    const I = s((d - w) / (b - w));
    return I * I * (3 - 2 * I);
  }, l = (d, w, b, I, g) => r(d, w, b) * (1 - r(d, I, g)), c = (d, w, b) => d + (w - d) * b, m = [], i = (d, w, b) => {
    const I = X(w, b);
    return d.append(I), I;
  }, u = i(n, "g", { "aria-hidden": "true", "pointer-events": "none" }), h = i(n, "g", { "aria-hidden": "true", "pointer-events": "none" }), y = (d, w) => {
    const b = s(w).toFixed(3);
    d.getAttribute("opacity") !== b && d.setAttribute("opacity", b);
  }, f = "#117560", A = "#c02943", R = "#226b9d", v = "#983b88", k = (d) => 0.81 * l(d, re, re + 0.38, he - 0.65, he - 0.05), x = (d) => e.layer.querySelector('[data-source-id="' + d + '"]'), H = ([d, w, b, I], g = 0) => ({ x: d - g, y: w - g, width: b + g * 2, height: I + g * 2 });
  function $(d, w) {
    const b = i(u, "rect", { ...H(d), fill: "white" });
    m.push((I) => y(b, k(I) * (1 - w(I))));
  }
  function F(d, w, b = f, I = 3, g = 5, T = 12) {
    const z = i(h, "rect", { ...H(d, I), rx: T, fill: "none", stroke: b, "stroke-width": g });
    m.push((W) => y(z, w(W)));
  }
  function O(d, w, b, I) {
    const g = i(h, "g", { fill: I }), T = i(g, "path", { d, fill: "none", stroke: I, "stroke-width": 5.5, "stroke-linecap": "round", pathLength: 1, "stroke-dasharray": "1 1" }), z = i(g, "circle", { r: 8.5, stroke: "white", "stroke-width": 2.5 }), W = T.getTotalLength();
    m.push((Z) => {
      const U = l(Z, w - 0.04, w + 0.1, b, b + 0.32);
      if (y(g, a.matches ? 0 : U), !U || a.matches) return;
      const _ = r(Z, w, b);
      T.setAttribute("stroke-dashoffset", String(1 - _));
      const Y = T.getPointAtLength(W * _);
      z.setAttribute("cx", String(Y.x)), z.setAttribute("cy", String(Y.y));
    });
  }
  function L(d, w, b, I) {
    const g = e.pictures.get(String(d)), T = e.pictures.get(String(w)), z = i(h, "g", {}), W = g.projection.cloneNode(!0);
    W.querySelector("image").setAttribute("opacity", String(1));
    const Z = W.querySelector(".method-photo-edge") || i(W, "rect", { fill: "none", width: g.width, height: g.height });
    Z.setAttribute("stroke", f), Z.setAttribute("stroke-width", String(4)), z.append(W), m.push((U) => {
      y(T.group, 1 - 0.92 * l(U, re, re + 0.4, I - 0.24, I));
      const _ = l(U, b - 0.22, b + 0.04, I - 0.1, I + 0.08);
      if (y(z, a.matches ? 0 : _), !_ || a.matches) return;
      const Y = r(U, b, I), p = c(g.width, T.width, Y), q = c(g.height, T.height, Y), K = 1 - 0.36 * Math.sin(Math.PI * Y), Q = c(g.x, T.x, Y) + p * (1 - K) / 2, te = c(g.y, T.y, Y) + q * (1 - K) / 2;
      z.setAttribute("transform", "translate(" + Q + " " + te + ") scale(" + p * K / g.width + " " + q * K / g.height + ")");
    });
  }
  function P({ from: d, to: w, at: b, dest: I }, g) {
    const [T, z, W, Z] = b, [U, _, Y, p] = I, q = d.map(x), K = w.map(x), Q = i(h, "g", {}), te = i(Q, "rect", { rx: 5, fill: "#e2f6eb", stroke: f, "stroke-width": 3 }), ae = i(Q, "g", {});
    q.forEach((D) => ae.append(D.cloneNode(!0)));
    const le = ae.getBBox(), ce = Math.min(1, (W - 9) / le.width, (Z - 5) / le.height), de = (W - le.width * ce) / 2 - le.x * ce, ke = (Z - le.height * ce) / 2 - le.y * ce;
    ae.setAttribute("transform", "translate(" + de + " " + ke + ") scale(" + ce + ")");
    const S = g + 0.95;
    m.push((D) => {
      const ne = l(D, g - 0.42, g - 0.17, S + 0.07, S + 0.39), Te = r(D, S - 0.2, S + 0.03), Fe = l(D, g - 0.42, g - 0.17, g + 0.2, g + 0.53);
      if (q.forEach((Ve) => y(Ve, 1 - Fe)), K.forEach((Ve) => y(Ve, 1 - l(D, re, re + 0.38, S - 0.2, S + 0.03))), y(Q, ne), !ne) return;
      const ue = a.matches ? +(D > S - 0.16) : r(D, g, S), fe = 1 - 0.19 * Math.sin(ue * Math.PI), xe = a.matches ? ue : r(D, S - 0.31, S), dt = c(W, Y, xe), ut = c(Z, p, xe), Vt = c(T + W / 2, U + Y / 2, ue), Kt = c(z + Z / 2, _ + p / 2, ue);
      Q.setAttribute("transform", "translate(" + (Vt - fe * dt / 2) + " " + (Kt - fe * ut / 2) + ") scale(" + fe + ")"), te.setAttribute("width", String(dt)), te.setAttribute("height", String(ut)), te.setAttribute("fill-opacity", String(1 - 0.9 * Te)), y(ae, 1 - r(D, S - 0.32, S - 0.1));
    });
  }
  const B = [
    {
      start: re,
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
      start: se,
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
  ], j = (d) => (w) => Math.max(d(w - re), d(w - se)), E = (d, w) => l(d, w, w + 0.36, 8.08, 8.48);
  $([85, 90, 291, 43], (d) => 1 - r(d, pe - 0.3, pe + 0.2)), $([747, 94, 27, 44], (d) => l(d, oe, oe + 0.35, se, se + 0.35)), $([747, 138, 26, 584], (d) => 0.12), $([88, 336, 286, 51], (d) => l(d, oe - 0.15, oe + 0.16, oe + 0.56, oe + 0.95)), $([88, 387, 286, 203], (d) => l(d, oe + 0.05, oe + 0.47, se - 0.1, se + 0.28)), F([91, 391, 279, 195], (d) => l(d, oe + 0.05, oe + 0.47, se - 0.1, se + 0.28)), $([88, 590, 286, 51], (d) => l(d, oe + 0.61, oe + 0.98, se, se + 0.32)), O("M230 340 V382", oe - 0.13, oe + 0.39, A), O("M230 595 V637", oe + 0.87, se + 0.11, A);
  for (const { start: d, taskY: w, x: b, w: I, center: g, images: T, records: z, skipped: W, route: Z } of B) {
    const U = (p) => (q) => p(q - d), _ = U((p) => E(p, 0));
    $([88, w - 4, 286, 203], _), F([91, w, 279, 195], _), $([b - 1, 91, I + 1, 45], _), $([b - 1, 136, I + 1, 259], U((p) => E(p, 0) * (1 - 0.7 * r(p, 2.2, 3.72)))), F([b, 100, I, 294], U((p) => l(p, 0, 0.36, 1.34, 1.94))), $([b - 1, 395, I + 1, 60], U((p) => l(p, 1, 1.35, 3.46, 4.1))), F([g - 97, 408, 194, 34], U((p) => l(p, 1.1, 1.43, 2.98, 3.54)), A, 2, 4, 10), $([b - 1, 455, I + 1, 269], U((p) => E(p, 1.99) * (1 - 0.36 * r(p, 5.32, 6.16)))), F([b, 457, I, 264], U((p) => l(p, 3.19, 3.57, 4.19, 4.68))), T.forEach(([p, q], K) => {
      const Q = d + 1.68 + K * 0.185;
      L(p, q, Q, Q + 1.05);
    });
    const Y = W.map(x);
    m.push((p) => {
      const q = 1 - 0.84 * l(p - d, 1.24, 1.69, 3.27, 3.9);
      Y.forEach((K) => y(K, q));
    }), z.forEach((p) => P(p, d + p.delay)), O(Z, d + 4.08, d + 4.95, R), O("M1466 765 H1535", d + 5.92, d + 6.42, v), O("M1626 786 V805", d + 6.6, d + 7.06, v);
  }
  $([390, 724, 1075, 34], j((d) => E(d, 4.03))), $([390, 758, 326, 95], j((d) => E(d, 3.78))), $([716, 758, 49, 95], j((d) => E(d, 4.28))), $([765, 758, 308, 95], j((d) => E(d, 4.57))), $([1073, 758, 50, 95], j((d) => E(d, 4.99))), $([1123, 758, 342, 95], j((d) => E(d, 5.17)));
  for (const [d, w, b] of [[400, 305, 3.78], [774, 289, 4.57], [1134, 317, 5.17]])
    F([d, 764, w, 62], j((I) => l(I, b, b + 0.31, b + 0.64, b + 1)), R, 2, 5, 10);
  F([391, 742, 1071, 107], j((d) => l(d, 5.56, 5.91, 6.22, 6.62)), R, 1, 4), $([1465, 736, 70, 57], j((d) => E(d, 5.84))), $([1535, 736, 189, 52], j((d) => E(d, 6.15))), $([1535, 788, 189, 15], j((d) => E(d, 6.53))), $([1535, 803, 189, 55], j((d) => E(d, 6.85))), F([1538, 744, 175, 41], j((d) => l(d, 6.12, 6.44, 6.72, 7)), v), F([1538, 806, 174, 40], j((d) => l(d, 6.86, 7.17, 8.08, 8.42)), f), $([1476, 90, 303, 81], (d) => r(d, pe, pe + 0.34)), $([1476, 443, 303, 9], (d) => r(d, pe, pe + 0.34));
  for (const [d, w, b, I] of [[175, pe, 63, 453], [456, We, 459, 466]]) {
    $([1476, d - 4, 303, 272], (Y) => r(Y, w, w + 0.42)), F([1484, d, 283, 262], (Y) => l(Y, w, w + 0.41, w + 1.53, w + 1.9), f, 3, 4);
    const g = x(b).querySelector("[data-swoosh]"), T = x(I), [z, W, Z, U] = g.getAttribute("data-swoosh").split(" ").map(Number);
    let _ = 1;
    m.push((Y) => {
      const p = 1 - r(Y, re, re + 0.38), q = Y < w ? 1 : r(Y, w + 0.3, w + 1.23), K = Math.max(p, r(Y, w + 0.32, w + 0.52));
      y(g, K), y(T, Math.max(p, r(Y, w + 1.23, w + 1.43)));
      const Q = a.matches ? 1 : q;
      _ !== Q && (g.setAttribute("d", qt(z, W, Z, U, Q)), _ = Q);
    });
  }
  function M(d) {
    if (d < re || d >= he - 0.35) return ["SKIM", "Overview", 0];
    if (d >= pe) return ["Task cost", d < We ? "Input Tokens" : "Wall-Clock Latency", 3];
    if (d >= oe && d < se) return ["Mid", "Task progress", -1];
    const w = d >= se, b = d - (w ? se : re), I = b < 1.1 ? "Full History" : b < 3.22 ? "SKIM Select" : b < 3.78 ? "SKIM Context" : b < 4.57 ? "Stable Prefix" : b < 5.17 ? "Selected History" : b < 6.12 ? "Current Observation" : b < 6.86 ? "Agent" : "Next Action";
    return [w ? "Late" : "Early", I, w ? 2 : 1];
  }
  function N(d, w) {
    const b = d >= re && d < he - 0.35;
    if (t.hasAttribute("data-active") !== b && t.toggleAttribute("data-active", b), !b || !w) return;
    let I;
    if (d >= pe) I = [1473, d < We ? 162 : 444, 308, 286];
    else if (d >= oe && d < se) I = [75, 378, 312, 223];
    else {
      const { x: T, w: z, start: W } = B[d >= se ? 1 : 0], Z = d - W;
      if (Z < 3.86) {
        const U = a.matches ? +(Z >= 2.5) : r(Z, 1.55, 3.25);
        I = [T - 10, 90 + U * 324, z + 20, 322];
      } else Z < 6.09 ? I = [379 + 378 * (a.matches ? +(Z >= 5.16) : r(Z, 4.15, 5.69)), 717, 712, 142] : I = [1464, 729, 266, 134];
    }
    const g = I.join(" ");
    if (t.getAttribute("viewBox") !== g) {
      t.setAttribute("viewBox", g);
      for (const [T, z] of Object.entries(H(I))) o.setAttribute(T, String(z));
    }
  }
  return {
    magnify: N,
    draw(d, w) {
      return m.forEach((b) => b(d)), N(d, w), M(d);
    }
  };
}
const mt = (e) => "0:" + String(Math.floor(e)).padStart(2, "0");
function xa(e) {
  const t = e.querySelector("#method-figure"), a = t.querySelector("figure"), n = a.querySelector(".method-scene"), o = a.querySelector(".method-loading"), s = matchMedia("(prefers-reduced-motion: reduce)");
  ya(n).then((r) => {
    const l = ka(r, a.querySelector(".method-focus"), s), c = a.querySelector("[data-figure-play]"), m = a.querySelectorAll(".chapters button"), i = a.querySelector(".scrub input"), u = a.querySelector(".scrub span"), h = a.querySelector(".figure-stage b"), y = a.querySelector(".figure-stage span"), f = a.querySelector("[data-figure-expand]"), A = t.querySelector("dialog");
    let R = 0, v = 0, k = 0, x = !1, H = !1, $ = a.clientWidth <= 710, F = !0, O = 0;
    function L() {
      const [M, N, d] = l.draw(R, $);
      i.value = R.toFixed(2);
      const w = mt(R) + " / " + mt(he);
      u.textContent !== w && (u.textContent = w), h.textContent !== M && (h.textContent = M), y.textContent !== " · " + N && (y.textContent = " · " + N), O !== d && (m.forEach((b, I) => b.setAttribute("aria-pressed", String(I === d))), O = d);
    }
    function P(M) {
      !x || !a.isConnected || (v && (R = Math.min(he, R + (M - v) / 1e3)), v = M, L(), R >= he ? (F = !1, B(!1)) : k = requestAnimationFrame(P));
    }
    function B(M) {
      cancelAnimationFrame(k), v = 0, x = M, c.querySelector("span").textContent = M ? "Pause" : R >= he ? "Replay" : "Play", c.querySelector("path").setAttribute("d", M ? va : It), M && !document.hidden && (k = requestAnimationFrame(P));
    }
    function j(M, N) {
      F = N, R = M, L(), B(N);
    }
    function E() {
      const M = H && !document.hidden && !s.matches && e.dataset.motion !== "paused";
      B(F && M);
    }
    c.addEventListener("click", () => j(R >= he ? 0 : R, !x)), m.forEach((M, N) => M.addEventListener("click", () => j(Pt[N][1], N !== 0))), i.addEventListener("input", () => j(i.valueAsNumber, !1)), f.addEventListener("click", () => {
      if (A.open) {
        A.close();
        return;
      }
      t.style.minHeight = t.offsetHeight + "px", A.append(a), A.showModal(), f.setAttribute("aria-label", "Close expanded figure"), f.querySelector("path").setAttribute("d", $a), f.focus({ preventScroll: !0 });
    }), A.addEventListener("close", () => {
      t.prepend(a), t.style.removeProperty("min-height"), f.setAttribute("aria-label", "Expand figure"), f.querySelector("path").setAttribute("d", Tt), f.focus({ preventScroll: !0 });
    }), new ResizeObserver(([M]) => {
      $ = M.contentRect.width <= 710, l.magnify(R, $);
    }).observe(a), "IntersectionObserver" in window && new IntersectionObserver(([d]) => {
      if (d.intersectionRatio >= 0.6) H = !0;
      else if (d.intersectionRatio < 0.1) H = !1;
      else return;
      E();
    }, { threshold: [0, 0.1, 0.6], rootMargin: "-70px 0px 0px" }).observe(a), document.addEventListener("visibilitychange", E), new MutationObserver(E).observe(e, { attributes: !0, attributeFilter: ["data-motion"] }), o.hidden = !0, a.querySelectorAll("button,input").forEach((M) => M.removeAttribute("disabled")), L();
  }).catch((r) => {
    o.textContent = "The figure could not load. Reload the page to try again.", console.error(r);
  });
}
function Be(e, t, a, n) {
  return `<header class="section-head">
    <p class="eyebrow">${t}</p>
    <h2 id="${e}-title">${a}</h2>
  </header>`;
}
function Sa() {
  const e = document.querySelector(".section-nav"), t = [...e.querySelectorAll("a")].map((s) => ({
    link: s,
    target: document.getElementById(s.hash.slice(1))
  })), a = document.querySelector("#paper-abstract");
  let n;
  function o() {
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
    a.open = !0;
  }), window.addEventListener("scroll", o, { passive: !0 }), window.addEventListener("resize", o), window.addEventListener("hashchange", o), new ResizeObserver(o).observe(document.body), o();
}
const Me = (e) => {
  const t = Math.floor(e * 10 + 1e-3);
  return `${Math.floor(t / 600)}:${(t % 600 / 10).toFixed(1).padStart(4, "0")}`;
}, ge = matchMedia("(prefers-reduced-motion: reduce)");
function Ma(e, t, a, n) {
  if (typeof IntersectionObserver > "u") return;
  let o = !1, s = !1;
  const r = new IntersectionObserver((c) => {
    o = c.some((m) => m.isIntersecting && m.intersectionRatio >= 0.35), l();
  }, { threshold: 0.35, rootMargin: "-70px 0px 0px" });
  function l() {
    s || !o || document.hidden || e.closest("[hidden]") || a.disabled || a.getAttribute("aria-pressed") === "true" || t.some((c) => c.readyState < 1 || c.error) || ge.matches || (s = !0, r.disconnect(), n());
  }
  t.forEach((c) => {
    c.addEventListener("loadedmetadata", l), c.addEventListener("play", () => {
      s = !0, r.disconnect();
    }, { once: !0 });
  }), document.addEventListener("visibilitychange", l), ge.addEventListener("change", l), r.observe(t[0]);
}
const Ft = `
  <div class="replay-video-retry" data-video-retry hidden>
    <p class="replay-note" role="status">A recording could not load.</p>
    <button class="button" type="button">Reload video</button>
  </div>`;
function Ot(e, t, a) {
  const n = e.querySelector("[data-video-retry]");
  function o() {
    n.hidden = !t.some((s) => s.error);
  }
  t.forEach((s) => {
    s.addEventListener("error", () => {
      a(), o();
    }), s.addEventListener("loadedmetadata", o);
  }), n.querySelector("button").addEventListener("click", () => {
    a();
    const s = String(Date.now());
    for (const r of t.filter((l) => l.error)) {
      const l = new URL(r.src);
      l.searchParams.set("reload", s), r.preload = "metadata", r.src = l.href;
    }
    o();
  }), o();
}
const et = 208, tt = 122, Aa = 65, Ea = 48, ye = 8, qa = Array.from(
  { length: Math.ceil(tt / ye) },
  (e, t) => Array.from({ length: et / ye }, (a, n) => {
    const o = n * ye, s = t * ye, r = (t * 37 + n * 17) % 43 / 42;
    return {
      x: o,
      y: s,
      height: Math.min(ye, tt - s),
      delay: (1 - o / et) * 0.26 + r * 0.18,
      driftX: 12 + r * 51,
      driftY: -14 - (t * 19 + n * 29) % 34,
      spark: (t * 3 + n * 7) % 13 === 0
    };
  })
).flat();
function ft(e, t, a) {
  const n = e.getContext("2d");
  n.clearRect(0, 0, e.width, e.height), n.fillStyle = "#7fe9d6";
  const o = (t instanceof HTMLImageElement ? t.naturalWidth : t.width) / et, s = (t instanceof HTMLImageElement ? t.naturalHeight : t.height) / tt;
  for (const r of qa) {
    const l = Math.max(0, (a - r.delay) / (1 - r.delay)), c = l * (0.55 + l * 0.45), m = Math.round(Aa + r.x + r.driftX * c), i = Math.round(Ea + r.y + r.driftY * c), u = 1 - 0.7 * l;
    n.globalAlpha = 1 - l, n.drawImage(t, r.x * o, r.y * s, ye * o, r.height * s, m, i, Math.ceil(ye * u), Math.ceil(r.height * u)), r.spark && l > 0.06 && (n.globalAlpha = (1 - l) * 0.55, n.fillRect(m, i, Math.ceil(4 * u), Math.ceil(4 * u)));
  }
  n.globalAlpha = 1;
}
const gt = { pending: "Not yet observed", kept: "Included in model input", dropped: "Not included in model input", current: "Latest step, included in model input" };
function Ra(e, t, a, n) {
  return `<section class="memory-flow-method" aria-labelledby="replay-memory-${a}">
    <header><h4 id="replay-memory-${a}">${t}</h4><span class="memory-flow-budget"></span><span class="memory-flow-count"></span></header>
    <div class="memory-flow-board" data-phase="timeline">
      <ol class="memory-flow-grid" aria-label="Sampled visual observations in step order">${e.steps.map((o) => `<li class="memory-flow-record" data-state="pending">
        <div class="memory-flow-slot"><img src="${n(o)}" width="208" height="122" alt=""><canvas width="338" height="218" aria-hidden="true" hidden></canvas></div>
        <span class="replay-memory-label">Step ${o}</span></li>`).join("")}</ol>
      <div class="memory-flow-stack" aria-hidden="true" hidden><div class="memory-flow-deck"></div></div>
    </div></section>`;
}
function La(e, t) {
  const a = e.querySelector(".memory-flow-board"), n = e.querySelector(".memory-flow-stack"), o = e.querySelector(".memory-flow-deck"), s = e.querySelector(".memory-flow-count"), r = e.querySelector(".memory-flow-budget"), l = [...e.querySelectorAll(".memory-flow-record")].map((h) => ({ element: h, image: h.querySelector("img"), canvas: h.querySelector("canvas"), state: "pending" }));
  let c = -1, m = !1, i = 0;
  function u() {
    cancelAnimationFrame(i), l.forEach(({ element: h, canvas: y }) => {
      y.hidden = !0, h.classList.remove("is-dissolving");
    });
  }
  return (h, y, f, A, R, v) => {
    if (c === h && m === A && !v) return;
    u();
    const k = a.getBoundingClientRect();
    R && (R = k.bottom > 0 && k.top < innerHeight);
    const x = t.requests[h - 1], H = [], $ = [];
    if (l.forEach((F, O) => {
      const L = t.steps[O], P = (x == null ? void 0 : x.states[O]) ?? "pending", B = P === "kept" && L === y && !A ? "current" : P;
      B === "dropped" && (F.state === "kept" || F.state === "current") && F.image.naturalWidth && H.push(F), (B === "kept" || B === "current") && $.push(F), F.state = B, F.element.dataset.state = B, F.element.setAttribute("aria-label", `Step ${L} · ${gt[B]}`), F.element.title = gt[B];
    }), r.textContent = f === void 0 ? "—" : `${f.toLocaleString("en-US")} input tokens`, s.textContent = x ? `${x.images} / ${x.candidates} images sent · ${$.length} / ${l.length} sample cards included` : "Waiting for first request", n.hidden = !A || !$.length, A && $.length && !m) {
      const F = o.getBoundingClientRect();
      o.replaceChildren(...$.map(({ image: O }, L) => {
        const P = document.createElement("img");
        P.className = "memory-flow-layer", P.src = O.src, P.alt = "";
        const B = L - ($.length - 1) / 2;
        if (P.style.setProperty("--pile-layer", String($.length - L)), P.style.setProperty("--pile-rest", `translate(${B * 7}px, ${B * 3}px) rotate(${B * 2}deg)`), R && F.width) {
          const j = O.getBoundingClientRect();
          P.style.setProperty("--pile-start", `translate(${j.left - F.left}px, ${j.top - F.top}px) scale(${j.width / F.width})`), P.style.setProperty("--pile-delay", `${L * 35}ms`), P.classList.add("memory-flow-layer-in");
        }
        return P;
      }));
    } else A || o.replaceChildren();
    if (a.dataset.phase = n.hidden ? "timeline" : "stack", R && !A && h > c && H.length) {
      const F = performance.now();
      for (const { element: L, canvas: P, image: B } of H)
        L.classList.add("is-dissolving"), ft(P, B, 0), P.hidden = !1;
      const O = (L) => {
        const P = (L - F) / 520;
        if (P >= 1) {
          u();
          return;
        }
        for (const { canvas: B, image: j } of H) ft(B, j, P);
        i = requestAnimationFrame(O);
      };
      i = requestAnimationFrame(O);
    }
    c = h, m = A;
  };
}
const at = {
  input: "Input tokens",
  cached: "Cached tokens",
  latency: "Request Latency"
}, Ee = [
  { name: "Full History", color: "var(--full)" },
  { name: "SKIM", color: "var(--skim)" }
], jt = { time: 0, requests: 0, input: 0, cached: 0, latency: 0 };
function ot(e, t = !1) {
  const a = t ? Math.floor(e * 10 + 1e-3) / 10 : Math.floor(e);
  return `${Math.floor(a / 60)}:${(a % 60).toFixed(t ? 1 : 0).padStart(t ? 4 : 2, "0")}`;
}
function Ca(e, t) {
  let a = jt;
  return e.map((n, o) => a = {
    time: t[o],
    requests: o + 1,
    input: a.input + (n.input ?? 0),
    cached: a.cached + (n.cached ?? 0),
    latency: a.latency + (n.latency ?? 0)
  });
}
function Pa(e, t) {
  for (let a = e.length - 1; a >= 0; a--)
    if (e[a].time <= t + 1e-3) return e[a];
  return jt;
}
const Ia = new Intl.NumberFormat("en", { notation: "compact", maximumFractionDigits: 1 }), Ta = new Intl.NumberFormat("en", { notation: "compact", maximumFractionDigits: 2 });
function Fa(e) {
  const t = e.slice(1).map((o, s) => (o.y - e[s].y) / (o.x - e[s].x)), a = e.map((o, s) => {
    const r = t[s - 1], l = t[s];
    return s ? s === t.length ? r : r * l > 0 ? 2 * r * l / (r + l) : 0 : l;
  });
  let n = `M${e[0].x} ${e[0].y}`;
  for (let o = 1; o < e.length; o++) {
    const s = e[o - 1], r = e[o], l = (r.x - s.x) / 3;
    n += `C${s.x + l} ${s.y + l * a[o - 1]} ${r.x - l} ${r.y - l * a[o]} ${r.x} ${r.y}`;
  }
  return n;
}
function Ht(e, t, a, n = "real") {
  const o = n === "simulation", s = Math.max(...t.map((f) => f.cuts.length)), r = t.map(({ cuts: f, points: A }) => f.map((R) => Pa(A, R))), l = e.closest(".experiment-panel").id;
  e.innerHTML = `
    <div class="robot-plot-head">
      <div role="group" aria-label="Chart metric">
        ${Object.entries(at).map(([f, A]) => `<button type="button" data-log-metric="${f}" aria-pressed="${f === "input"}">${A}</button>`).join("")}
      </div>
      <span data-difference hidden></span>
    </div>
    <svg role="img"></svg>
    <div class="robot-axis">Task progress · ${a === "Steps" ? "steps completed" : "objects handled"}</div>`;
  const c = e.querySelector("svg"), m = e.querySelector("[data-difference]"), i = [...e.querySelectorAll("button")];
  let u = "input", h = [0, 0];
  function y() {
    const f = c.clientWidth;
    if (!f) return;
    const A = f < 455, R = A ? 37 : 46, v = f - 12, k = c.clientHeight - 25, x = r.map((g) => [0, ...g.map((T) => T[u])]), H = Math.max(...x.map((g) => g.at(-1))), $ = o ? u === "latency" ? 10 : 1e4 : u === "latency" ? 60 : 1e5, F = Math.max(1, Math.ceil(H / (3 * $))) * 3 * $, O = (g) => R + g / s * (v - R), L = (g) => k - g / F * (k - 25), P = (g) => u !== "latency" ? (o && g < 1e6 ? Ia : Ta).format(g) : !o && g >= 60 ? `${+(g / 60).toFixed(1)}m` : `${+g.toFixed(1)}s`, B = (g, T, z, W = "middle") => `<text x="${g}" y="${T}" text-anchor="${W}">${z}</text>`;
    let j = "";
    for (let g = 0; g <= 3; g++) {
      const T = g * F / 3;
      j += `<path d="M${R} ${L(T)}H${v}" stroke="var(--line)" opacity="${g ? 0.55 : 1}"/>`, j += B(R - 6, L(T) + 4, P(T), "end");
    }
    const E = A && s > (o ? 9 : 6) ? s === 12 ? 2 : 3 : 1;
    for (let g = 0; g <= s; g++)
      g !== s && g % E || (j += B(O(g), k + 18, String(g)));
    const M = Math.min(...h), [N, d] = x.map((g) => g[M]);
    if (m.hidden = M === 0 || N === 0, m.hidden)
      m.textContent = "";
    else {
      const g = Math.round(1e3 * (d / N - 1)) / 10, T = a === "Steps" ? `step ${M}` : a === "Placed" ? `${M} placed` : `${M}/${s} ${a.toLowerCase()}`;
      m.innerHTML = `<strong>${g > 0 ? "+" : ""}${g.toFixed(1)}%</strong> at ${T}`, m.style.color = g < 0 ? "var(--signal)" : "var(--ink)", o || (j += `<path d="M${O(M)} ${L(N)}V${L(d)}" stroke="var(--muted)" stroke-dasharray="3 3"/>`);
    }
    const w = x.map((g, T) => {
      const { color: z } = t[T], W = h[T], Z = g.slice(0, W + 1).map((q, K) => ({ x: O(K), y: L(q) })), U = Fa(Z), _ = `${l}-wash-${T}`;
      j += `<defs><linearGradient id="${_}" x2="0" y2="1"><stop stop-color="${z}" stop-opacity=".1"/><stop offset="1" stop-color="${z}" stop-opacity="0"/></linearGradient></defs>
        <path d="${U}V${k}H${R}Z" fill="url(#${_})"/>
        <path d="${U}" stroke="${z}" stroke-width="2.6" fill="none" stroke-linecap="round"/>`, M && M < W && (j += `<circle cx="${O(M)}" cy="${L(g[M])}" r="3" fill="var(--tile)" stroke="${z}" stroke-width="2"/>`);
      const Y = T === 0 ? A ? 120 : 144 : 102, p = Z[W].x > v - Y;
      return { ...Z[W], text: `${Ee[T].name}  ${P(g[W])}`, color: z, labelWidth: Y, alignRight: p };
    }), b = w.map((g, T) => {
      const z = L(x[1 - T][M]);
      if (g.x > w[1 - T].x || g.y <= z) return g.y - 11;
      if (o && g.alignRight) {
        const W = Math.max(0, Math.floor((g.x - g.labelWidth - R) * s / (v - R)));
        return Math.min(k - 5, L(x[T][W]) + 18);
      }
      return g.alignRight && g.y + 30 < k ? g.y + 27 : g.y + 20 < k ? g.y + 17 : z - 11;
    }), I = w[1].y >= w[0].y ? 1 : 0;
    Math.abs(w[0].x - w[1].x) < 160 && Math.abs(b[0] - b[1]) < 17 && (b[1 - I] = Math.max(12, b[I] - 17), b[I] = Math.max(b[I], b[1 - I] + 17)), w.forEach((g, T) => {
      const { alignRight: z } = g;
      j += `<circle cx="${g.x}" cy="${g.y}" r="4.5" fill="${g.color}" stroke="var(--tile)" stroke-width="1.5"/>
        <g fill="${g.color}" font-weight="650">${B(g.x + (z ? -5 : 5), b[T], g.text, z ? "end" : "start")}</g>`;
    }), c.innerHTML = j, c.setAttribute("aria-label", `${at[u]} · ${w.map((g) => g.text).join(", ")}`);
  }
  return i.forEach((f) => f.addEventListener("click", () => {
    u = f.dataset.logMetric, i.forEach((A) => A.setAttribute("aria-pressed", String(A === f))), y();
  })), new ResizeObserver(y).observe(c), (f) => {
    f.every((A, R) => A === h[R]) || (h = f, y());
  };
}
const Oa = { label: "LIBERO · Fill the basket", title: "Pack the cream cheese and tomato sauce.", eyebrow: "LIBERO-PRO · 10-Task · Task 00 · Agent-as-Policy · Seed 0", chapters: [0, 4, 7.95, 11.95, 15.95, 19.9, 23.9] }, ja = {
  libero: Oa,
  "libero-mug": { label: "LIBERO-PRO · Moka Pot", title: "Moka pot on the stove.", eyebrow: "LIBERO-PRO · 10-Swap · Task 02 · Agent-as-Policy · Seed 1", chapters: [0, 3.05, 6.1, 9.15, 12.2, 15.25, 18.3] },
  "libero-bowl": { label: "LIBERO · Bowl on plate", title: "Move the black bowl from the cabinet.", eyebrow: "LIBERO-PRO · Spatial-Task · Task 07 · Agent-as-Policy · Seed 2", chapters: [0, 2.5, 5.05, 7.6, 10.1, 12.6, 15.15] },
  "libero-drawer": { label: "LIBERO · Top drawer", title: "Store the cream cheese.", eyebrow: "LIBERO-PRO · Goal-Task · Task 03 · Agent-as-Policy · Seed 2", chapters: [0, 3.95, 7.9, 11.9, 15.85, 19.8, 23.75] },
  "libero-pudding": { label: "LIBERO · Pudding in basket", title: "Put away the chocolate pudding.", eyebrow: "LIBERO-PRO · Object-Task · Task 09 · Agent-as-Policy · Seed 1", chapters: [0, 1.2, 2.35, 3.5, 4.7, 5.9, 7.05] },
  "libero-cabinet": { label: "LIBERO · Bowl on cabinet", title: "Place the bowl on top of the drawer unit.", eyebrow: "LIBERO-PRO · Goal-Swap · Task 04 · Agent + VLA · Seed 2", chapters: [0, 2.25, 4.5, 6.8, 9.05, 11.3, 13.55] },
  "robocasa-toast": { label: "RoboCasa · Toast & serve", title: "Toast the bread and serve it.", eyebrow: "RoboCasa · Composite-Seen · Agent-as-Policy · Seed 3", chapters: [0, 17.4, 34.85, 52.3, 69.7, 87.1, 104.55] },
  "robocasa-scrub": { label: "RoboCasa · Cutting board", title: "Scrub the cutting board.", eyebrow: "RoboCasa · Composite-Seen · Agent-as-Policy · Seed 5", chapters: [0, 18.8, 37.55, 56.3, 75.1, 93.9, 112.65] },
  "robocasa-microwave": { label: "RoboCasa · Microwave", title: "Start the microwave.", eyebrow: "RoboCasa · Atomic · Agent-as-Policy · Seed 1", chapters: [0, 3.15, 6.35, 9.5, 12.65, 15.85, 19] },
  "robocasa-fridge": { label: "RoboCasa365 · Fridge Door", title: "Close the fridge door.", eyebrow: "RoboCasa365 · Atomic · Agent-as-Policy · Seed 2", chapters: [0, 4.95, 9.9, 14.85, 19.8, 24.75, 29.7] }
}, Se = Ee.map((e) => e.name), st = new Intl.NumberFormat("en-US"), bt = (e) => `${e.toFixed(2)} s`, De = (e) => e === null ? "Not reported" : st.format(e), Ge = (e, t) => e.requests.reduce((a, n) => a + (n[t] ?? 0), 0), it = ja, yt = new URL(import.meta.url).searchParams.get("v"), Ha = yt ? "?v=" + encodeURIComponent(yt) : "";
function Nt(e, t) {
  return `./assets/replays/${e}/${t}${Ha}`;
}
async function Na(e, t) {
  const { eyebrow: a, chapters: n } = it[t], o = (p) => Nt(t, p), [s, r, l] = await Promise.all(
    ["episode.json", "frame-map.json", "memory.json"].map((p) => fetch(o(p)))
  );
  if (!s.ok || !r.ok || !l.ok) throw new Error("Could not load the local replay data.");
  const c = await s.json(), m = await r.json(), i = await l.json(), u = c.runs.map((p) => m[p.mode]), h = u.map(({ fps: p, endFrames: q }) => q[q.length - 1] / p), y = Math.max(...h), f = c.runs.reduce((p, q) => p + q.requests.length, 0), A = c.runs.map((p) => p.requests.filter((q) => q.input !== null).length), R = c.runs.some((p, q) => A[q] < p.requests.length), v = u.some((p) => p.alignment === "estimated");
  e.innerHTML = `
    <div class="replay-panel">
      <header class="experiment-case-heading">
        <h3 id="${t}-title" data-instruction></h3>
        <button type="button" data-information-open aria-haspopup="dialog" aria-controls="${t}-information">Run details</button>
      </header>
      <div class="experiment-media replay-sim-pair">
        ${c.runs.map((p, q) => `
          <figure style="--run-color:${Ee[q].color}">
            <figcaption><strong>${Se[q]}</strong><small><span data-step-count>0</span> / ${p.steps} steps</small></figcaption>
            <div class="replay-frame">
              <video muted playsinline preload="metadata" aria-label="${Se[q]} simulation recording" poster="${o(q === 0 ? "cover.webp" : "nc-cover.webp")}" src="${o(p.mode + ".mp4")}"></video>
              <span class="clip-end" hidden>✓<span> Done</span></span>
            </div>
          </figure>`).join("")}
      </div>
      <div class="replay-scrub">
        <button class="button replay-play" id="${t}-stats-play" type="button" aria-label="播放" aria-pressed="false" disabled></button>
        <input id="${t}-time" type="range" min="0" max="${y}" step="0.05" value="0" aria-label="播放进度" disabled>
        <label for="${t}-time"><output id="${t}-clock">0:00.0 / ${Me(y)}</output></label>
      </div>
      <p class="replay-note" data-sync-error role="status" hidden></p>
      ${Ft}
      <div class="robot-log"></div>
      <dialog class="replay-information-dialog" id="${t}-information" aria-labelledby="${t}-information-title">
      <header class="replay-information-header"><h3 id="${t}-information-title">Run details</h3><button class="button replay-information-close" type="button" data-information-close aria-label="关闭" autofocus><span aria-hidden="true">×</span></button></header>
      <div class="replay-information-content">
      <div>
        <p class="eyebrow">${a}</p>
        ${c.model ? `<p class="replay-note">Model · ${c.model}</p>` : ""}
        <p class="replay-note">${v ? "Video alignment is estimated from the logged motion counts and recording length. " : ""}The chart starts at zero. Step 1 includes setup and step 0 requests. The percentage compares cumulative SKIM usage with Full History at the latest step both runs have completed. Episode totals include every step. Request latency is the sum of model request times. The recordings omit model waiting time.</p>
        ${R ? `<p class="replay-note">Token usage reported: ${c.runs.map((p, q) => `${Se[q]} ${A[q]}/${p.requests.length}`).join(" · ")}. Request latency includes all requests.</p>` : ""}
      </div>
      <div>
      <section class="memory-flow replay-memory" aria-labelledby="${t}-memory-title">
        <header class="memory-flow-header"><h3 id="${t}-memory-title">Memory over time</h3><span class="replay-tag">Synced to playback</span></header>
        <p class="replay-note">Up to 12 sampled image groups per run, labeled by the step where they first appear in the request log. A card stays visible when the current request includes an image from that group. Omitted cards dissolve, and the final request’s retained groups form a stack. Thumbnails use corresponding video stills.</p>
        <ul class="replay-memory-key"><li>◇ Not yet observed</li><li>▣ Included</li><li>▧ Not included</li></ul>
        <div class="memory-flow-methods">${c.runs.map((p, q) => Ra(i[p.mode], Se[q], `${t}-${q}`, (K) => o(`${p.mode}-obs-${K}.jpg`))).join("")}</div>
        <p class="replay-note">The token badge shows the current request. The main chart shows cumulative usage.</p>
      </section>
      <div class="replay-head replay-history"><div><p class="eyebrow">Task History</p><h3>Jump to a recorded moment</h3></div><span class="replay-tag">Full History thumbnails · shared video clock</span></div>
      <div class="replay-frames">${n.map((p, q) => `<button type="button" data-chapter="${p}" aria-pressed="${q === 0}" disabled><img width="256" height="256" src="${o("frame-" + p + ".jpg")}" alt="" loading="lazy"><span>${p === 0 ? "Initial scene" : q === n.length - 1 ? "Final scene" : `Checkpoint ${String(q).padStart(2, "0")}`} <b>${ot(p)}</b></span></button>`).join("")}</div>
      </div>
      <section aria-labelledby="${t}-request-log"><h3 id="${t}-request-log">Request data (${f} rows)</h3><div class="cost-scroll" role="region" aria-label="Request data" tabindex="0">
      <table class="cost-table"><thead><tr>${["Run", "Request", "Latest step", v ? "Estimated video time" : "Video time", "Input tokens", "Cached input", "Output tokens", at.latency].map((p) => `<th scope="col">${p}</th>`).join("")}</tr></thead><tbody>${c.runs.map((p, q) => p.requests.map((K, Q) => `<tr><th scope="row">${Se[q]}</th><td>${Q + 1}</td><td>${K.step ?? "—"}</td><td>${K.step === null ? "Setup" : `${(u[q].endFrames[K.step] / u[q].fps).toFixed(2)} s`}</td><td>${De(K.input)}</td><td>${De(K.cached)}</td><td>${De(K.output)}</td><td>${bt(K.latency)}</td></tr>`).join("")).join("")}</tbody></table></div></section>
      <section aria-labelledby="${t}-totals-title"><h3 id="${t}-totals-title">Episode totals</h3>
      <div class="cost-scroll" role="region" aria-label="Episode totals" tabindex="0"><table class="cost-table"><thead><tr><th scope="col">Metric</th>${Se.map((p) => `<th scope="col">${p}</th>`).join("")}</tr></thead><tbody>${[
    ["Task outcome", ...c.runs.map((p) => p.success ? "Success" : "Failure")],
    ["Steps completed", ...c.runs.map((p) => p.steps)],
    ["Model requests", ...c.runs.map((p) => p.requests.length)],
    ["Total input tokens (incl. cached)", ...c.runs.map((p) => st.format(Ge(p, "input")))],
    ["Total cached input tokens", ...c.runs.map((p) => st.format(Ge(p, "cached")))],
    ["Summed model request latency", ...c.runs.map((p) => bt(Ge(p, "latency")))],
    ...c.runs.every((p) => p.elapsed !== void 0) ? [["Total run elapsed", ...c.runs.map((p) => `${p.elapsed.toFixed(1)} s`)]] : [],
    ["Task wall-clock duration", ...c.runs.map((p) => `${p.duration.toFixed(2)} s`)]
  ].map(([p, q, K]) => `<tr><th scope="row">${p}</th><td>${q}</td><td>${K}</td></tr>`).join("")}</tbody></table></div>
      <p class="replay-note">Both runs start with the same task and seed. Totals reflect each run’s request count and usage per request.</p>
      </section>
      </div>
      </dialog>
    </div>`, e.querySelector("[data-instruction]").textContent = c.task.endsWith(".") ? c.task : c.task + ".";
  const k = [...e.querySelectorAll("video")], x = k[h.indexOf(y)], H = [...e.querySelectorAll("[data-chapter]")], $ = e.querySelector(`#${t}-time`), F = e.querySelector(`#${t}-clock`), O = e.querySelector(`#${t}-stats-play`), L = e.querySelector(".replay-information-dialog"), P = e.querySelector("[data-information-open]"), B = e.querySelector("[data-sync-error]"), j = [...e.querySelectorAll(".replay-memory .memory-flow-method")].map((p, q) => La(p, i[c.runs[q].mode])), E = u.map((p) => p.endFrames.map((q) => q / p.fps)), M = c.runs.map((p, q) => p.requests.map((K) => K.step === null ? 0 : E[q][K.step])), N = [...e.querySelectorAll("[data-step-count]")], d = [...e.querySelectorAll(".clip-end")], w = Ht(e.querySelector(".robot-log"), c.runs.map((p, q) => ({
    color: Ee[q].color,
    cuts: E[q].slice(1),
    points: Ca(p.requests, M[q])
  })), "Steps", "simulation");
  let b = 0, I = !1, g = 0;
  function T(p = !1, q = !1) {
    $.value = String(b), F.value = `${Me(b)} / ${Me(y)}`, O.setAttribute("aria-pressed", String(I)), O.setAttribute("aria-label", I ? "暂停" : b >= y ? "重新播放" : "播放");
    const K = n.filter((te) => te <= b + 1e-3).length - 1;
    H.forEach((te, ae) => te.setAttribute("aria-pressed", String(ae === K)));
    const Q = E.map((te) => te.filter((ae) => ae <= b + 1e-3).length - 1);
    w(Q), c.runs.forEach((te, ae) => {
      const le = M[ae].filter((ke) => ke <= b + 1e-3).length, ce = b >= h[ae];
      N[ae].textContent = String(Q[ae]), d[ae].hidden = !ce || !te.success;
      const de = te.requests[le - 1];
      j[ae](le, (de == null ? void 0 : de.step) ?? null, (de == null ? void 0 : de.input) ?? void 0, ce, p && !ge.matches, q || !p);
    });
  }
  function z() {
    g++, I = !1, k.forEach((p) => p.pause());
  }
  function W(p) {
    z(), b = Math.max(0, Math.min(p, y)), k.forEach((q, K) => {
      q.currentTime = Math.min(b, h[K]);
    }), T(!1, !0);
  }
  function Z(p) {
    B.hidden = !1, B.textContent = p;
  }
  function U(p) {
    O.disabled = $.disabled = !p, H.forEach((q) => {
      q.disabled = !p;
    });
  }
  async function _() {
    if (I) {
      b = x.currentTime, W(b);
      return;
    }
    b >= y ? W(0) : W(b), B.hidden = !0;
    const p = g;
    I = !0, T();
    try {
      await Promise.all(k.map((q, K) => b < h[K] ? q.play() : Promise.resolve()));
    } catch {
      p === g && (z(), T(), Z("Playback could not start. Try playing again."));
    }
  }
  O.addEventListener("click", () => {
    _();
  }), x.addEventListener("timeupdate", () => {
    I && (b = x.currentTime, k.forEach((p, q) => {
      p !== x && (b >= h[q] ? (p.paused || p.pause(), p.currentTime !== h[q] && (p.currentTime = h[q])) : !p.seeking && Math.abs(p.currentTime - b) > 0.15 && (p.currentTime = b));
    }), T(!0));
  }), x.addEventListener("ended", () => {
    I && (z(), b = y, T(!0, !0));
  });
  function Y() {
    if (!k.some((p) => p.readyState < 1)) {
      if (k.some((p, q) => Math.abs(p.duration - h[q]) >= 0.05)) {
        Z("The recording lengths do not match the local step timings.");
        return;
      }
      B.hidden = !0, U(!0), b > 0 && W(b);
    }
  }
  return k.forEach((p) => p.addEventListener("loadedmetadata", Y)), Ot(e, k, () => {
    z(), U(!1), B.hidden = !0, T();
  }), $.addEventListener("input", () => W($.valueAsNumber)), H.forEach((p) => p.addEventListener("click", () => W(Number(p.dataset.chapter)))), P.addEventListener("click", () => {
    L.open || (L.showModal(), T(!1, !0));
  }), L.querySelector("[data-information-close]").addEventListener("click", () => L.close()), L.addEventListener("click", (p) => {
    if (p.target !== L) return;
    const q = L.getBoundingClientRect();
    (p.clientX < q.left || p.clientX > q.right || p.clientY < q.top || p.clientY > q.bottom) && L.close();
  }), ge.addEventListener("change", () => {
    ge.matches && I ? W(x.currentTime) : T();
  }), document.addEventListener("visibilitychange", () => {
    document.hidden && I && W(x.currentTime);
  }), T(), Y(), Ma(e, k, O, _), {
    stop: () => {
      I && W(x.currentTime), L.close();
    }
  };
}
const Ae = 25;
function Ba(e, t, a) {
  const n = e.querySelector(".experiment-media"), o = [...n.querySelectorAll("video")], s = e.querySelector(".replay-play"), r = e.querySelector(".replay-scrub input"), l = e.querySelector(".replay-scrub output"), c = e.querySelector("[data-playback-error]"), m = o.map((E) => E.parentElement.querySelector(".clip-end")), i = o.map((E) => E.parentElement.querySelector(".recording-speed"));
  let u = o.map(() => 0), h = 1, y = 0, f = !1, A = !1, R = !0, v = !1, k = 0;
  function x(E) {
    return u[E] > 0 && o[E].currentTime >= u[E] - 1e-3;
  }
  function H() {
    const E = u[y], M = Math.min(E, o[y].currentTime), N = u.map((w) => Math.min(w, M));
    r.value = String(M / h), l.value = `${Me(M / h)} / ${Me(Ae)}`, r.setAttribute("aria-valuetext", l.value);
    const d = x(y);
    s.setAttribute("aria-pressed", String(f)), s.setAttribute("aria-label", f ? "暂停" : d ? "重新播放" : "播放"), m.forEach((w, b) => {
      w.hidden = !x(b), i[b].hidden = !w.hidden;
    }), t(N);
  }
  function $(E = !1) {
    R = E, k++, f = A = !1, o.forEach((M) => M.pause()), H();
  }
  function F(E) {
    o.forEach((M, N) => {
      M.currentTime = Math.min(E, u[N]);
    }), H();
  }
  async function O() {
    if (s.disabled || f || e.hidden) return;
    R = !0, x(y) && F(0), c.hidden = !0;
    const E = ++k;
    f = !0, H();
    try {
      await Promise.all(o.map((M, N) => x(N) ? void 0 : M.play()));
    } catch {
      if (k !== E) return;
      $(), c.textContent = "Playback could not start. Try playing again.", c.hidden = !1;
    }
  }
  function L(E) {
    s.disabled = r.disabled = !E;
  }
  function P() {
    if (!o.some((E) => E.readyState < 1 || E.error)) {
      if (u = o.map((E) => E.duration), a.some((E, M) => Math.abs(E - u[M]) >= 0.05)) {
        c.textContent = "The recording lengths do not match the timing data.", c.hidden = !1;
        return;
      }
      y = u.indexOf(Math.max(...u)), h = u[y] / Ae, o.forEach((E) => {
        E.defaultPlaybackRate = E.playbackRate = h;
      }), r.max = String(Ae), L(!0), H(), j();
    }
  }
  o.forEach((E, M) => {
    E.addEventListener("loadedmetadata", P), E.addEventListener("timeupdate", () => {
      !f || M !== y || E.seeking || (o.forEach((N, d) => {
        if (M === d || N.seeking) return;
        const w = Math.min(u[d], E.currentTime);
        w >= u[d] && !N.paused && N.pause(), (Math.abs(N.currentTime - w) > 0.1 * h || w === u[d] && !x(d)) && (N.currentTime = w);
      }), H());
    }), E.addEventListener("ended", () => {
      M === y && E.ended && f ? $() : H();
    });
  });
  function B() {
    const E = n.getBoundingClientRect();
    (E.top < 70 || E.bottom > innerHeight) && n.scrollIntoView({ block: "start", behavior: "instant" }), O();
  }
  s.addEventListener("click", () => f ? $() : B()), r.addEventListener("input", () => {
    const E = r.valueAsNumber;
    f && ($(), A = !0), R = !1, F(E * h);
  }), r.addEventListener("change", () => {
    A && !x(y) && O(), A = !1;
  }), Ot(e, o, () => {
    $(), L(!1), c.hidden = !0;
  });
  function j() {
    v && !document.hidden && R && !ge.matches && O();
  }
  return typeof IntersectionObserver < "u" && new IntersectionObserver(() => {
    const M = n.getBoundingClientRect(), N = Math.min(innerHeight, M.bottom) - Math.max(70, M.top);
    v = M.height > 0 && N >= 0.35 * M.height, N < 0.1 * M.height && f ? $(!0) : j();
  }, { threshold: [0, 0.1, 0.35], rootMargin: "-70px 0px 0px" }).observe(n), document.addEventListener("visibilitychange", () => {
    document.hidden && f ? $(!0) : j();
  }), ge.addEventListener("change", () => {
    f && ge.matches ? $(!0) : j();
  }), L(!1), P(), () => {
    (f || A) && $(!0);
  };
}
const za = "Clear Workspace", Va = [993.3, 2986.9], Ka = 50, Ze = {
  title: za,
  seconds: Va,
  rate: Ka
}, Wa = "Arrange Objects", Da = [1296.066667, 4908.745], Ga = 82, Ue = {
  title: Wa,
  seconds: Da,
  rate: Ga
}, Za = "Organize Tabletop", Ua = [1292.1, 3009.966], Ya = 51, Ye = {
  title: Za,
  seconds: Ua,
  rate: Ya
}, Xa = "Sort Bottles", _a = [593.533333, 800.2], Qa = 14, vt = {
  title: Xa,
  seconds: _a,
  rate: Qa
}, Ja = [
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
], Ie = {
  "robot-yam-double-bottle": {
    ...vt,
    folder: "bottles",
    robot: "YAM",
    short: "Bottles",
    unit: "Bottles",
    // Charge the return home to the second bottle so the last point covers the whole trial.
    cuts: Ja.map((e, t) => [e.cuts[1], vt.seconds[t]])
  },
  "robot-desk": {
    ...Ye,
    folder: "desktop",
    robot: "AGIBOT G2",
    short: "Tabletop",
    unit: "Items",
    // Cumulative durations of the original robot-desk chapters: marker, tissue, laptop, pen case.
    cuts: [
      [358.333333, 583.333333, 900, Ye.seconds[0]],
      [500, 1016.666667, 1650, Ye.seconds[1]]
    ]
  },
  // Franka camera-time boundaries from assets/real-world/sections/分段对照表.csv.
  "real-robot": {
    ...Ze,
    folder: "handoff",
    robot: "Dual-Franka",
    short: "Clear",
    unit: "Objects",
    cuts: [
      [223.3, 436.933333, 785.9, 870, 906.733333, 930.9, 954.1, 965.7, Ze.seconds[0]],
      [205, 486, 2009, 2099, 2139, 2189, 2248, 2887, Ze.seconds[1]]
    ]
  },
  "robot-packing": {
    ...Ue,
    folder: "packing",
    robot: "Dual-Franka",
    short: "Arrange",
    unit: "Placed",
    cuts: [
      [121.8, 197.2, 282.266667, 376.033334, 463.033334, 551.966667, 648.633334, 773.333334, 899, 1018.866667, 1133.900001, Ue.seconds[0]],
      [170.871667, 463.126667, 866.495, 1620.008333, 1962.685, 2265.21, 2740.475, 3482.785, 3877.75, 4308.195, 4564.035, Ue.seconds[1]]
    ]
  }
}, eo = [
  { ...Ee[0], file: "full", index: 1 },
  { ...Ee[1], file: "skim", index: 0 }
];
function to(e, t) {
  const { folder: a, title: n, robot: o, seconds: s, rate: r, cuts: l, unit: c } = Ie[t], m = `./assets/replays/complete/${a}/`, i = eo.map((k) => ({ ...k, duration: s[k.index], cuts: l[k.index] })), u = Math.round(Math.max(...s) / Ae), h = l[0].length;
  e.innerHTML = `
    <h3 class="robot-title" id="${t}-title"><span>${o}</span> ${n}${a === "handoff" || a === "packing" ? " (Hard)" : ""}</h3>
    <div class="real-replay-videos experiment-media" data-robot="${o}">
      ${i.map(({ name: k, file: x, color: H, duration: $ }) => `
        <figure class="replay-frame" style="--run-color:${H}" ${x === "full" ? `id="${t}-full"` : ""}>
          <div class="robot-flags">
            <strong>${k}</strong>
            <span class="recording-speed">${u}×</span>
            <span class="clip-end" hidden>✓ Done</span>
          </div>
          <video muted playsinline preload="metadata" poster="${m}${x === "full" ? "full-" : ""}cover.webp"
            aria-label="${k} · ${n} · ${u}×" src="${m}${x}.mp4?v=${r}x"></video>
          <figcaption>
            <small>${c}</small><b data-progress>0 / ${h}</b>
            <span class="robot-progress" aria-hidden="true">${"<i></i>".repeat(h)}</span>
            <small>Time</small><output aria-live="off" data-original-time aria-label="Camera time of ${ot($)}">0:00</output>
          </figcaption>
        </figure>`).join("")}
    </div>
    <div class="replay-scrub">
      <button class="button replay-play" id="${t}-stats-play" type="button" aria-label="播放" aria-pressed="false" disabled></button>
      <input id="${t}-time" type="range" min="0" max="${Ae}" step="any" value="0" aria-label="播放进度" disabled>
      <label for="${t}-time"><output id="${t}-clock">0:00.0 / ${Me(Ae)}</output></label>
    </div>
    <p class="replay-note" data-playback-error role="status" hidden></p>
    ${Ft}
    <div class="robot-log"><p role="status">Loading request log…</p></div>`;
  const y = [...e.querySelectorAll("figure")].map((k) => ({
    video: k.querySelector("video"),
    time: k.querySelector("[data-original-time]"),
    progress: k.querySelector("[data-progress]"),
    bars: [...k.querySelectorAll(".robot-progress i")]
  }));
  let f, A = [0, 0];
  const R = Ba(e, (k) => {
    A = i.map(({ duration: x, cuts: H }, $) => {
      const F = y[$], O = k[$] >= F.video.duration - 1e-3 ? x : Math.min(x, k[$] * r);
      F.time.value = ot(O);
      const L = H.filter((P) => P <= O).length;
      return F.progress.textContent = `${L} / ${h}`, F.bars.forEach((P, B) => P.classList.toggle("filled", B < L)), L;
    }), f == null || f(A);
  }, i.map((k) => k.duration / r)), v = e.querySelector(".robot-log");
  return fetch(m + "request-log.json").then(async (k) => {
    if (!k.ok) throw new Error("Request log unavailable");
    const x = await k.json();
    f = Ht(v, i.map((H) => ({ ...H, points: x[H.index].points })), c), f(A);
  }).catch(() => {
    v.innerHTML = '<p role="status">The request log could not load. Refresh the page to retry.</p>';
  }), R;
}
const ze = ["libero-mug", "robocasa-fridge"].map((e) => ({
  id: e,
  kind: "Simulation",
  label: it[e].label
})), nt = Object.keys(Ie).map((e) => ({
  id: e,
  kind: "Real robot",
  label: Ie[e].title
})), $t = {
  ...Object.fromEntries(["blue-bowl", "blue-package", "biscuit", "bottle", "sponge", "pink-plate"].map((e) => ["robot-" + e, "real-robot"])),
  "robot-desk-marker": "robot-desk",
  "robot-desk-tissue": "robot-desk",
  "robot-desk-laptop": "robot-desk",
  "robot-desk-pens": "robot-desk",
  "robot-yam-coca-cola": "robot-yam-double-bottle",
  "robot-yam-home": "robot-yam-double-bottle"
};
function Xe(e, t) {
  var a;
  return ((a = e.map(({ id: n }, o) => ({ id: n, index: o })).sort((n, o) => o.id.length - n.id.length).find(({ id: n }) => t === n || t.startsWith(`${n}-`))) == null ? void 0 : a.index) ?? -1;
}
function wt(e) {
  return e.map(({ id: t, label: a, kind: n }, o) => `<div class="experiment-panel${n === "Simulation" ? " recorded-replay" : ""}" id="${t}" role="tabpanel" aria-labelledby="${t}-tab"${o ? " hidden" : ""} tabindex="0">
    <p data-replay-loading role="status">Loading ${a} recording…</p>
  </div>`).join("");
}
const ao = `
  <section class="shell section" id="experiments" aria-labelledby="experiments-title">
    ${Be("experiments", "Experiments", "<em>SKIM</em> in real-world and simulation tasks.")}
    <h3 class="experiment-group-title">Real-world experiments</h3>
    <div class="robot-workspace" id="robot-tasks">
      <div class="experiment-tabs robot-tabs" role="tablist" aria-label="Real-world tasks">
        ${nt.map(({ id: e, label: t }, a) => `
          <button id="${e}-tab" type="button" role="tab" aria-controls="${e}" aria-label="${t}" aria-selected="${a === 0}" tabindex="${a === 0 ? 0 : -1}">
            <img src="./assets/replays/complete/${Ie[e].folder}/cover.webp" alt="" loading="lazy" decoding="async">
            <span>${t}</span><span>${Ie[e].short}</span>
          </button>`).join("")}
      </div>
      ${wt(nt)}
    </div>
    <h3 class="experiment-group-title" id="simulation-tasks">Simulation</h3>
    <div class="experiment-workspace">
      <div class="experiment-tabs simulation-tabs" role="tablist" aria-label="Experiment recordings">
        ${ze.map(({ id: e, label: t }, a) => {
  const [n, o] = t.split(" · ");
  return `<button id="${e}-tab" type="button" role="tab" aria-label="${t}" aria-controls="${e}" aria-selected="${a === 0}" tabindex="${a === 0 ? 0 : -1}">
            <img src="${Nt(e, "cover.webp")}" alt="" loading="lazy" decoding="async">
            <span>${n}</span><b>${o}</b>
          </button>`;
}).join("")}
      </div>
      ${wt(ze)}
    </div>
  </section>`;
function kt(e, t, a) {
  const n = t.map(({ id: i }) => e.querySelector(`#${i}-tab`)), o = t.map(({ id: i }) => e.querySelector(`#${i}`)), s = o.map(() => {
  }), r = o.map(() => !1);
  let l = 0;
  function c(i) {
    if (r[i]) return;
    r[i] = !0;
    const u = t[i], h = o[i];
    if (u.kind === "Real robot") {
      s[i] = to(h, u.id);
      return;
    }
    const y = Xe(t, location.hash.slice(1)) === i;
    Na(h, u.id).then(({ stop: f }) => {
      s[i] = f, l !== i && f(), y && Xe(t, location.hash.slice(1)) === i && a();
    }).catch(() => {
      r[i] = !1, h.innerHTML = `<p role="status">The ${u.label} recording could not load.</p><button class="button" type="button">Retry loading</button>`, h.querySelector("button").addEventListener("click", () => c(i));
    });
  }
  const m = Bt(n, o, (i) => {
    var u;
    i !== l && ((u = s[l]) == null || u.call(s)), l = i, c(i);
  });
  return (i, u = !1) => {
    const h = Xe(t, i);
    h >= 0 ? m(h) : u && m(0);
  };
}
function Bt(e, t, a) {
  function n(o) {
    t.forEach((s, r) => {
      s.hidden = r !== o;
    }), e.forEach((s, r) => {
      s.setAttribute("aria-selected", String(r === o)), s.tabIndex = r === o ? 0 : -1;
    }), a == null || a(o);
  }
  return e.forEach((o, s) => {
    function r(l) {
      n(l), history.replaceState(null, "", `#${t[l].id}`);
    }
    o.addEventListener("click", () => r(s)), o.addEventListener("keydown", (l) => {
      const c = l.key;
      if (!["ArrowRight", "ArrowLeft", "Home", "End"].includes(c)) return;
      l.preventDefault();
      const m = c === "Home" ? 0 : c === "End" ? e.length - 1 : (s + (c === "ArrowRight" ? 1 : -1) + e.length) % e.length;
      r(m), e[m].focus({ preventScroll: !0 });
    });
  }), n;
}
function oo(e, t) {
  const a = kt(e, nt, t), n = kt(e, ze, t);
  function o(s, r = !1) {
    const l = Object.keys($t).find((m) => s === m || s.startsWith(m + "-")), c = Object.keys(it).find((m) => !ze.some((i) => i.id === m) && (s === m || m !== "libero" && s.startsWith(m + "-")));
    if (l || c) {
      s = l ? $t[l] : c != null && c.startsWith("libero") ? "libero-mug" : "robocasa-fridge", history.replaceState(null, "", "#" + s);
      const m = document.getElementById(s);
      requestAnimationFrame(() => m == null ? void 0 : m.scrollIntoView({ behavior: "instant" }));
    }
    a(s, r), n(s, r);
  }
  return o(location.hash.slice(1), !0), o;
}
const so = [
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
], no = [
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
], Pe = [
  { id: "figure-5", title: "Real world", group: "Platform", label: "Task", unit: "M", groups: no },
  { id: "table-1", title: "Simulation", group: "Suite", label: "Paradigm", unit: "k", groups: so }
];
function ro([e, t, a], n) {
  const o = n === 0, s = a ?? (o ? t - e : (t - e) / e * 100), r = o ? s : -s, l = s < 0 ? "−" : "+", c = s === 0 ? "" : `${l}${Math.abs(s).toFixed(2)}${o ? " pp" : "%"}`, m = (i, u) => u ? `<strong>${i.toFixed(2)}</strong>` : i.toFixed(2);
  return [
    `<td>${m(e, r <= 0)}</td>`,
    `<td class="result-skim">${m(t, r >= 0)}<span class="result-change${r < 0 ? " is-worse" : ""}">${c}</span></td>`
  ];
}
function xt({ id: e, group: t, label: a, unit: n, groups: o }, s) {
  const r = ["Success rate (%) ↑", `Input tokens (${n}) ↓`, "Latency (s) ↓"], l = s ? `
    <tr><th scope="col">${a}</th><th scope="col">Method</th>
      <th scope="col">Success<br>(%) ↑</th><th scope="col">Tokens<br>(${n}) ↓</th><th scope="col">Latency<br>(s) ↓</th></tr>` : `
    <tr><th scope="col" rowspan="2">${t}</th><th scope="col" rowspan="2">${a}</th>
      ${r.map((m) => `<th scope="colgroup" colspan="2">${m}</th>`).join("")}</tr>
    <tr>${r.map(() => '<th scope="col">Full History</th><th scope="col" class="result-skim">SKIM-Zero</th>').join("")}</tr>`, c = o.map(({ name: m, benchmark: i, results: u }, h) => {
    var A;
    const y = s ? [i, m].filter(Boolean).join(" · ") : i !== ((A = o[h - 1]) == null ? void 0 : A.benchmark) ? i : "", f = u.map(([R, ...v], k) => {
      const x = v.map(ro);
      return s ? `<tr${k ? ' class="result-break"' : ""}>
          <th scope="rowgroup" rowspan="2">${R}</th><th scope="row">Full History</th>
          ${x.map((H) => H[0]).join("")}</tr>
          <tr><th scope="row" class="result-skim">SKIM-Zero</th>${x.map((H) => H[1]).join("")}</tr>` : `<tr${h && !k && !y ? ' class="result-break"' : ""}>
        ${k ? "" : `<th scope="rowgroup" rowspan="${u.length}">${m}</th>`}
        <th scope="row">${R}</th>${x.flat().join("")}</tr>`;
    }).join("");
    return `<tbody>${y ? `<tr class="result-band"><th scope="rowgroup" colspan="${s ? 5 : 8}">${y}</th></tr>` : ""}${f}</tbody>`;
  }).join("");
  return `<table class="result-table ${s ? "compact" : "wide"}" aria-labelledby="${e}-tab">
    ${s ? "" : `<colgroup><col><col></colgroup>${r.map(() => '<colgroup><col class="result-full"><col></colgroup>').join("")}`}
    <thead>${l}</thead>${c}
  </table>`;
}
const io = `
  <section class="shell section section-tint" id="results" aria-labelledby="results-title">
    ${Be("results", "Results", "<em>SKIM-Zero</em> vs. Full History.")}
    <div class="results-view">
      <div class="experiment-tabs result-tabs" role="tablist" aria-label="Results">
        ${Pe.map(({ id: e, title: t }, a) => `<button id="${e}-tab" type="button" role="tab" aria-controls="${e}"
          aria-selected="${a === 0}" tabindex="${a ? -1 : 0}">${t}</button>`).join("")}
      </div>
      ${Pe.map((e, t) => `<div id="${e.id}" role="tabpanel" aria-labelledby="${e.id}-tab" tabindex="0"${t ? " hidden" : ""}>
        ${xt(e, !1)}${xt(e, !0)}
      </div>`).join("")}
    </div>
  </section>`;
function lo(e) {
  const t = Pe.map(({ id: o }) => e.querySelector(`#${o}-tab`)), a = Pe.map(({ id: o }) => e.querySelector(`#${o}`)), n = Bt(t, a);
  return (o) => {
    const s = o === "results" ? 0 : Pe.findIndex(({ id: r }) => r === o);
    s >= 0 && n(s);
  };
}
const lt = (e, t = 0, a = 1) => Math.max(t, Math.min(a, e)), co = (e) => {
  const t = lt(e);
  return t * t * (3 - 2 * t);
};
function uo(e) {
  var u;
  const t = matchMedia("(prefers-reduced-motion: reduce)"), a = /* @__PURE__ */ new Map();
  let n = 0, o = 0, s = 0;
  function r(h) {
    n = 0;
    const y = o ? Math.min(0.08, (h - o) / 1e3) : 0;
    if (o && h - o < 32 && !l()) {
      n = requestAnimationFrame(r);
      return;
    }
    o = h, l() || (s += y), a.forEach((f) => {
      f.visible && f.draw(s, l() ? 0 : y);
    }), !l() && [...a.values()].some((f) => f.visible) && (n = requestAnimationFrame(r));
  }
  function l() {
    return t.matches || document.hidden || !i;
  }
  function c() {
    n || (o = 0, n = requestAnimationFrame(r));
  }
  function m() {
    e.dataset.motion = l() ? "paused" : "running", c();
  }
  const i = typeof IntersectionObserver > "u" ? null : new IntersectionObserver((h) => {
    h.forEach((y) => {
      const f = a.get(y.target);
      f && (f.visible = y.isIntersecting);
    }), c();
  }, { rootMargin: "60px 0px" });
  return (u = t.addEventListener) == null || u.call(t, "change", m), document.addEventListener("visibilitychange", m), m(), {
    get reduced() {
      return t.matches || !i;
    },
    get paused() {
      return l();
    },
    refresh: c,
    watch(h, y) {
      a.set(h, { draw: y, visible: !i }), i == null || i.observe(h), y(s, 0);
    }
  };
}
function po(e, t) {
  const a = (n) => {
    const o = Math.sin(n * 127.1 + 311.7) * 43758.5453;
    return o - Math.floor(o);
  };
  ["context", "results"].forEach((n) => {
    const o = e.querySelector(`#${n} .section-head`), s = document.createElement("canvas");
    s.width = 360, s.height = 240, s.className = "particle-glyph", s.setAttribute("aria-hidden", "true"), o.append(s), o.classList.add("has-glyph");
    const r = document.createElement("canvas");
    r.width = 60, r.height = 40;
    const l = r.getContext("2d");
    l.strokeStyle = "#fff", l.fillStyle = "#fff", l.lineWidth = 2, [10, 23, 36, 49].forEach((y, f) => l.fillRect(y, 32 - (f + 1) * 6, 6, (f + 1) * 6)), l.fillRect(7, 34, 50, 1);
    const c = l.getImageData(0, 0, 60, 40).data, m = [];
    for (let y = 0; y < 40; y++) for (let f = 0; f < 60; f++) {
      if (c[(y * 60 + f) * 4 + 3] < 100) continue;
      const A = y * 60 + f, R = Math.sqrt(-2 * Math.log(Math.max(1e-4, a(A + 1)))) * 90, v = a(A + 2) * Math.PI * 2;
      m.push({ x: f * 6, y: y * 6, x0: 180 + Math.cos(v) * R, y0: 120 + Math.sin(v) * R, delay: a(A + 3) * 0.24 });
    }
    const i = s.getContext("2d"), u = getComputedStyle(o).getPropertyValue("--ink").trim() || "#eef0ff";
    let h = 0;
    t.watch(o, (y, f) => {
      const A = s.getBoundingClientRect().top, R = t.reduced ? 1 : lt((innerHeight * 0.95 - A) / Math.max(1, innerHeight * 0.6));
      h += (R - h) * (f ? 1 - Math.exp(-f / 0.14) : 1), i.clearRect(0, 0, 360, 240), i.fillStyle = u;
      for (let v = 0; v < 180; v++) {
        const k = a(v + Math.floor(y * 2) * 53);
        k < 0.65 || (i.globalAlpha = (0.08 + k * 0.1) * (1 - h * 0.6), i.fillRect(Math.floor(a(v) * 60) * 6, Math.floor(a(v + 9) * 40) * 6, 3, 3));
      }
      m.forEach((v, k) => {
        const x = co((h - v.delay) / (1 - v.delay)), H = v.x0 + (v.x - v.x0) * x, $ = v.y0 + (v.y - v.y0) * x;
        i.fillStyle = k % 11 === 0 ? "#0f9d87" : u, i.globalAlpha = 0.35 + x * 0.6, i.fillRect(H, $, 1.5 + x * 2, 1.5 + x * 2), x > 0 && x < 0.95 && (i.strokeStyle = "#0f9d87", i.globalAlpha = 0.1 * Math.sin(x * Math.PI), i.beginPath(), i.moveTo(v.x0, v.y0), i.lineTo(H, $), i.stroke());
      }), i.globalAlpha = 1, s.dataset.progress = h.toFixed(2);
    });
  });
}
function ho(e, t) {
  if (typeof IntersectionObserver > "u") return;
  const a = new IntersectionObserver((n) => n.forEach((o) => {
    o.isIntersecting && (o.target.classList.add("is-revealed"), a.unobserve(o.target), o.target.matches(".results") && o.target.querySelectorAll("dd").forEach((s) => {
      const r = s.textContent, l = r.match(/^([−+]?)(\d+(?:\.\d+)?)(.*)$/);
      if (!l || r.includes("→") || t.reduced || t.paused) return;
      const c = performance.now(), m = l[2].includes(".") ? 1 : 0;
      function i(u) {
        const h = t.paused ? 1 : lt((u - c) / 1100);
        s.textContent = l[1] + (Number(l[2]) * (1 - Math.pow(1 - h, 3))).toFixed(m) + l[3], h < 1 ? requestAnimationFrame(i) : s.textContent = r;
      }
      requestAnimationFrame(i);
    }));
  }), { threshold: 0.16 });
  e.querySelectorAll(".section-head h2, .results").forEach((n) => {
    if (n.matches("h2")) {
      const o = document.createElement("span");
      o.className = "reveal-line";
      const s = document.createElement("span");
      s.append(...n.childNodes), o.append(s), n.append(o);
    }
    n.classList.add("scroll-reveal"), a.observe(n);
  });
}
function mo(e) {
  const t = uo(e);
  po(e, t), ho(e, t);
}
function fo(e) {
  if (typeof IntersectionObserver > "u" || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const t = [
    [".method-film", "rise"],
    [".experiment-workspace", "rise"],
    [".simulation-results", "rise"],
    [".paper-results", "rise"],
    [".citation", "rise"],
    [".footer", "rise"]
  ], a = new IntersectionObserver((n) => n.forEach((o) => {
    o.isIntersecting && (o.target.classList.add("is-in"), a.unobserve(o.target));
  }), { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });
  for (const [n, o] of t)
    e.querySelectorAll(n).forEach((s, r) => {
      var l;
      s.getBoundingClientRect().top < innerHeight || (s.classList.add("enter", `enter-${o}`), (l = s.parentElement) != null && l.classList.contains("grid") && s.style.setProperty("--enter-delay", `${r * 90}ms`), a.observe(s));
    });
}
const ie = document.querySelector("#app");
if (!ie) throw new Error("Missing #app root element.");
const go = {
  tokens: { label: "Input tokens", values: [20.1, 4.3], unit: "M", reduction: "78.6%" },
  latency: { label: "Latency", values: [81.7, 20.2], unit: " min", reduction: "75.3%" }
};
ie.innerHTML = `
  <section class="shell section" id="glance" aria-labelledby="glance-title">
    ${Be("glance", "At a Glance", "From multimodal history to a <em>compact decision state.</em>")}
    ${wa}
  </section>
  <section class="shell section section-tint" id="method" aria-labelledby="method-title">
    ${Be("method", "Method", "How SKIM <em>scores and selects</em> records.")}
    ${_t}
  </section>
  ${ao}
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
  ${io}
  <section class="shell section citation" id="citation" aria-labelledby="citation-title">
    <h2 id="citation-title">BibTeX</h2>
    <p>Camera-ready citation pending.</p>
  </section>
  <footer class="shell footer"><a class="wordmark" href="#top">SKIM<span>.</span></a><a href="#top">Back to top ↑</a></footer>
`;
mo(ie);
Sa();
xa(ie);
Qt(ie);
fo(ie);
const bo = ie.querySelector("#comparison");
function zt(e) {
  const { label: t, values: a, unit: n, reduction: o } = go[e];
  bo.innerHTML = `
    <p class="chart-summary"><strong>${o} lower</strong> <span>${t.toLowerCase()} with SKIM</span></p>
    ${a.map((s, r) => `
      <div class="bar-row">
        <span>${r === 0 ? "Full History" : "SKIM"}</span><strong>${s.toFixed(1)}${n}</strong>
        <div class="track" aria-hidden="true"><div class="bar ${r === 1 ? "skim-bar" : ""}" style="width:${s / Math.max(...a) * 100}%"></div></div>
      </div>`).join("")}`;
}
const St = ie.querySelectorAll("[data-metric]");
St.forEach((e) => e.addEventListener("click", () => {
  St.forEach((t) => t.setAttribute("aria-pressed", String(t === e))), zt(e.dataset.metric === "latency" ? "latency" : "tokens");
}));
const yo = oo(ie, ct), vo = lo(ie);
zt("tokens");
function ct() {
  var n, o;
  const e = location.hash.slice(1);
  yo(e), vo(e);
  const t = document.getElementById(e);
  if (!t || !(ie != null && ie.contains(t))) return;
  const a = t.closest(".replay-information-dialog");
  a && !a.open && ((o = (n = a.parentElement) == null ? void 0 : n.querySelector("[data-information-open]")) == null || o.click());
  for (let s = t.parentElement; s && s !== ie; s = s.parentElement)
    s instanceof HTMLDetailsElement && (s.open = !0);
  requestAnimationFrame(() => t.scrollIntoView({ behavior: "instant" }));
}
ct();
window.addEventListener("hashchange", ct);
