import { methodProcessMarkup, mountMethodProcess } from './method-process';
import './method-film.css';

// The extract starts on the source keyframe at 43.900 s, before the title draws.
const fps = 60;
const last = 4136 - 1;
const duration = (last + 1) / fps;
const frameAt = (sourceTime: number) => Math.round((sourceTime - 43.9) * fps);
const clock = (seconds: number) => Math.floor(seconds / 60) + ':' + String(Math.floor(seconds % 60)).padStart(2, '0');
const chapters = [
  { at: 43.9, label: 'History', lab: 0 },
  { at: 61.2, label: 'Score', lab: 1 },
  { at: 74.0, label: 'Select', lab: 2 },
  { at: 84.8, label: 'Render', lab: 3 },
  { at: 96.7, label: 'Retention', lab: 2 },
  { at: 104.4, label: 'Feedback', lab: 3 },
];

// Source seconds, English and Chinese guide, and the focal point for the optional 2× view.
const cues: [number, string, string, number, number][] = [
  [43.9, 'SKIM selects records for the next action and keeps their original content.', 'SKIM 为下一步动作挑选历史记录，保留记录的原始内容。', 50, 48],
  [47.3, 'Two robot arms are moving 12 objects into a bin.', '两只机械臂要把 12 件物品放入收纳盒。', 50, 50],
  [50.5, 'Each step adds a new observation to the history.', '每执行一步，历史里就多一条观测。', 42, 49],
  [53.8, 'Nine objects are in the bin. SKIM keeps the current view in full.', '已有 9 件物品入盒。SKIM 完整保留当前观测。', 74, 50],
  [57.8, 'SKIM scores images, text, actions and memories separately.', 'SKIM 分别为图像、文本、动作和记忆评分。', 36, 49],
  [61.2, 'Follow the third image through scoring and selection.', '跟着第 3 张图，看看它如何获得分数并被选中。', 34, 36],
  [62.7, 'Task relevance compares the execution command with the goal.', '任务相关性衡量执行指令与任务目标的匹配程度。', 57, 39],
  [65.8, 'Visual novelty measures how much this view differs from earlier frames.', '视觉新颖性衡量当前画面与先前画面的差异。', 57, 53],
  [68.6, 'The image score is the mean of relevance and novelty. (0.90 + 0.70) / 2 = 0.80.', '相关性和新颖性取平均值，得到图像分数 (0.90 + 0.70) / 2 = 0.80。', 75, 45],
  [71.8, 'Each image now has a score. Frame 03 scores 0.80.', '每张图都有了分数，第 3 张得分 0.80。', 42, 25],
  [74, 'The bars show each image’s share of the total score.', '柱高表示每张图片的得分占总分的比例，柱顶标出原始得分。', 46, 71],
  [75.6, 'Sorting by score gives frames 02, 03, 05, 01 and 04.', '按分数从高到低，图像顺序变为 02、03、05、01、04。', 43, 71],
  [77.5, 'The example sets the coverage threshold ρ to 75%.', '本例把累计分数覆盖率阈值 ρ 设为 75%。', 73, 49],
  [79, 'Cumulative coverage rises from 29% to 55% to 80%.', '累计覆盖率从 29% 升至 55%，再到 80%。', 33, 55],
  [81, 'Three images reach 75% coverage. SKIM keeps those three.', '前三张图的累计覆盖率首次超过 75%，因此保留这三张。', 32, 57],
  [83.8, 'The selected records from each modality move into the next request.', '各模态选中的记录进入下一次请求。', 38, 34],
  [85.2, 'Instructions, tools and the goal form the stable prefix.', '指令、工具和任务目标构成稳定前缀。', 25, 45],
  [87.5, 'This prefix stays fixed across steps so the model can reuse its KV cache.', '各步的前缀保持一致，模型可以复用这部分的 KV 缓存。', 25, 44],
  [90.2, 'Selected memories come first, followed by the other records in time order.', '先放入选中的记忆，再按时间顺序放回其余入选记录。', 52, 51],
  [93.3, 'The full current observation goes at the end of the request.', '完整的当前观测放在请求末尾。', 65, 55],
  [96.4, 'The retention policy sets how much of the total score to cover.', '保留策略决定每一步需要覆盖多少分数。', 48, 51],
  [99, 'SKIM-Zero uses a preset threshold.', 'SKIM-Zero 使用预设阈值。', 50, 56],
  [100.6, 'SKIM-Adapt raises ρ during recovery after a slip, then lowers it for routine steps.', '物体滑落后，SKIM-Adapt 提高 ρ 以保留更多记录，恢复常规操作后再调低。', 47, 52],
  [104.4, 'The agent receives the compact context. Its weights stay fixed.', '智能体接收精简的上下文，模型权重保持不变。', 50, 43],
  [109.4, 'The robot grasps the white bag and moves it to the bin.', '机械臂抓起白色包装袋并将它放入盒中。', 75, 53],
  [111.5, 'Ten of 12 objects are in the bin. The new observation enters the next step.', '已有 10 件物品入盒。新观测回到历史中，供下一步使用。', 60, 70],
];

const icon = (d: string) => `<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path d="${d}"/></svg>`;
const playIcon = icon('M6 4L19 12 6 20Z');
const pauseIcon = icon('M8 5V19M16 5V19');
const replayIcon = icon('M4 10a8 8 0 1 1 2 8M4 4v6h6');
const expandIcon = icon('M3 9V4h6m6 0h6v5m0 6v5h-6M9 20H3v-5');
const closeIcon = icon('M9 4v5H3m12-5v5h6m0 6h-6v5M9 20v-5H3');
const control = (action: string, label: string, content: string) =>
  `<button type="button" data-mf-${action} aria-label="${label}" title="${label}">${content}</button>`;

export const methodFilmMarkup = `
  <div class="method-film" data-method-film>
    <div class="mf-player" role="region" aria-label="SKIM Method animation">
      <div class="mf-chapters" role="group" aria-label="Play from a chapter">
        ${chapters.map(({ at, label }, i) => `<button type="button" data-film-chapter="${i}" title="${label} · ${clock(frameAt(at) / fps)}"><span>0${i+1}</span>${label}</button>`).join('')}
      </div>
      <div class="mf-stage">
        <div class="mf-window" tabindex="0" role="button" aria-label="Play animation" aria-describedby="mf-guide">
          <video data-film-video playsinline muted preload="none" width="1920" height="1080"
            poster="./assets/method-robot/method-poster.jpg" src="./assets/method-robot/method-animation.mp4"></video>
          <span class="mf-start">${playIcon} Play walkthrough · 1:09</span>
        </div>
        <div class="mf-error" role="alert" hidden>Video unavailable. <button type="button" data-mf-retry>Retry</button></div>
      </div>
      <div class="mf-tools">
        <div class="mf-track">
          <div class="mf-line">${chapters.slice(1).map(({at}) => `<i style="left:${100 * frameAt(at) / last}%"></i>`).join('')}</div>
          <input type="range" min="0" max="${last}" step="1" value="0" aria-label="Animation frame" data-film-scrub>
          <div class="mf-preview" hidden><div><img loading="lazy" alt="" src="./assets/method-robot/method-seek.jpg"></div><span></span></div>
        </div>
        <div class="mf-buttons">
          ${control('toggle', 'Play', playIcon)}
          ${control('prev', 'Previous frame (,)', icon('M5 5v14M19 5L9 12l10 7Z'))}
          ${control('next', 'Next frame (.)', icon('M19 5v14M5 5l10 7L5 19Z'))}
          <span class="mf-time"><b>0:00</b><span> / 1:09</span></span>
          <select aria-label="Playback speed" title="Playback speed" data-mf-speed>
            ${[.5, .75, 1, 1.25, 1.5, 2].map(rate => `<option value="${rate}" ${rate === 1 ? 'selected' : ''}>${rate}×</option>`).join('')}
          </select>
          ${control('zoom', 'Zoom in 2× and drag to pan', icon('M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0ZM15 15l6 6M7 10h6M10 7v6'))}
          ${control('full', 'Full screen', expandIcon)}
        </div>
      </div>
      <div class="mf-guide-row">
        <button type="button" data-mf-lang></button>
        <span id="mf-guide"></span>
        <button type="button" data-mf-explore aria-controls="mf-example">${icon('M3 7h4m4 0h10M3 17h10m4 0h4M11 7a2 2 0 1 1-4 0 2 2 0 1 1 4 0ZM17 17a2 2 0 1 1-4 0 2 2 0 1 1 4 0Z')} Try it</button>
      </div>
    </div>
    <div id="mf-example" hidden>
      <div class="mf-lab-head">
        <button type="button" data-mf-back>${icon('M20 12H4m6-6-6 6 6 6')} Back to animation</button>
        <button type="button" data-mf-reset>${replayIcon} Reset example</button>
      </div>
      ${methodProcessMarkup}
    </div>
  </div>`;

export function mountMethodFilm(root: HTMLElement) {
  const host = root.querySelector<HTMLElement>('[data-method-film]')!;
  const get = <T extends HTMLElement = HTMLElement>(s: string) => host.querySelector<T>(s)!;
  const player = get('.mf-player');
  const screen = get('.mf-window');
  const video = get<HTMLVideoElement>('video');
  const timeline = get<HTMLInputElement>('[data-film-scrub]');
  const play = get('[data-mf-toggle]');
  const zoom = get('[data-mf-zoom]');
  const full = get('[data-mf-full]');
  const lang = get('[data-mf-lang]');
  const guide = get('#mf-guide');
  const time = get('.mf-time b');
  const tabs = [...host.querySelectorAll<HTMLButtonElement>('[data-film-chapter]')];
  const example = get('#mf-example');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const saveData = (navigator as Navigator & {connection?: {saveData: boolean}}).connection?.saveData;
  let chinese = document.documentElement.lang.startsWith('zh');
  let chapter = -1, cue = -1, raf = 0, pending: number | null = null;
  let visible = false, resume = !motion.matches && !saveData;
  let enlarged = false, x = 0, y = 0;
  const clamp = (n: number, min: number, max: number) => Math.max(min, Math.min(n, max));
  const frame = () => pending ?? clamp(Math.floor(video.currentTime * fps + .001), 0, last);
  const label = (el: HTMLElement, value: string) => {
    el.title = value;
    el.setAttribute('aria-label', value);
  };
  function pan(left: number, top: number) {
    x = clamp(left, -50, 50);
    y = clamp(top, -50, 50);
    video.style.transform = enlarged ? `translate(${x}%, ${y}%) scale(2)` : '';
  }
  function focusCue() {
    const [, , , fx, fy] = cues[cue];
    pan(100 - 2 * fx, 100 - 2 * fy);
  }
  function caption() {
    guide.lang = chinese ? 'zh-CN' : 'en';
    guide.textContent = cues[cue][chinese ? 2 : 1];
    lang.textContent = chinese ? 'EN' : '中';
    label(lang, chinese ? 'Show the English guide' : '切换为中文解说');
  }
  function sync() {
    const f = frame();
    timeline.value = String(f);
    timeline.parentElement!.style.setProperty('--played', f / last * 100 + '%');
    const elapsed = video.ended ? Math.ceil(duration) : f / fps;
    const stamp = clock(elapsed);
    if (time.textContent !== stamp) time.textContent = stamp;
    time.title = `Frame ${f + 1} / ${last + 1}`;
    timeline.setAttribute('aria-valuetext', stamp + ', ' + time.title);
    const next = chapters.reduce((n, c, i) => f >= frameAt(c.at) ? i : n, 0);
    if (chapter !== next) {
      chapter = next;
      tabs.forEach((tab, i) => i === chapter ? tab.setAttribute('aria-current', 'step') : tab.removeAttribute('aria-current'));
    }
    const current = cues.reduce((n, c, i) => f >= frameAt(c[0]) ? i : n, 0);
    if (cue !== current) {
      cue = current;
      caption();
      if (enlarged && !video.paused) focusCue();
    }
  }
  function playback() {
    const action = video.ended ? 'Replay' : video.paused ? 'Play' : 'Pause';
    label(play, action);
    screen.setAttribute('aria-label', action + ' animation');
    play.innerHTML = video.ended ? replayIcon : video.paused ? playIcon : pauseIcon;
    cancelAnimationFrame(raf);
    const tick = () => { sync(); if (!video.paused) raf = requestAnimationFrame(tick); };
    tick();
  }
  function seek(n: number) {
    screen.classList.add('mf-started');
    pending = clamp(Math.round(n), 0, last);
    if (video.readyState >= 1) {
      video.currentTime = pending / fps;
      pending = null;
    } else if (video.preload === 'none') {
      video.preload = 'auto';
      video.load();
    }
    sync();
    if (enlarged) focusCue();
  }
  async function start() {
    if (video.ended) seek(0);
    resume = false;
    try { await video.play(); } catch { playback(); }
  }
  function pause() {
    resume = false;
    video.pause();
  }
  function toggle() { if (video.paused) void start(); else pause(); }
  function step(delta: number) {
    pause();
    seek(frame() + delta);
  }
  video.addEventListener('loadedmetadata', () => {
    if (pending !== null) seek(pending);
    get('.mf-error').hidden = true;
  });
  video.addEventListener('playing', () => screen.classList.add('mf-started'));
  video.addEventListener('error', () => { get('.mf-error').hidden = false; });
  get('[data-mf-retry]').onclick = () => { video.load(); void start(); };
  for (const event of ['play', 'pause', 'ended']) video.addEventListener(event, playback);
  video.addEventListener('seeked', sync);
  play.onclick = toggle;
  get('[data-mf-prev]').onclick = () => step(-1);
  get('[data-mf-next]').onclick = () => step(1);
  const speed = get<HTMLSelectElement>('[data-mf-speed]');
  speed.onchange = () => { video.defaultPlaybackRate = video.playbackRate = Number(speed.value); };
  tabs.forEach((tab, i) => tab.onclick = () => { seek(frameAt(chapters[i].at)); void start(); });
  lang.onclick = () => { chinese = !chinese; caption(); };

  const preview = get('.mf-preview');
  function previewAt(relative: number) {
    const seconds = Math.min(68, Math.floor(relative * duration));
    const half = Math.min(player.clientWidth * .215, 93) + 3;
    preview.style.left = `clamp(${half}px, ${relative * 100}%, calc(100% - ${half}px))`;
    get('.mf-preview img').style.transform = `translate(${-(seconds % 10) * 10}%,${-Math.floor(seconds / 10) * 100 / 7}%)`;
    get('.mf-preview span').textContent = clock(seconds);
    preview.hidden = false;
  }
  let restart = false;
  timeline.onpointerdown = () => { restart = !video.paused; pause(); };
  timeline.onpointermove = e => {
    const box = timeline.getBoundingClientRect();
    previewAt(clamp((e.clientX - box.left) / box.width, 0, 1));
  };
  timeline.onpointerleave = () => { preview.hidden = true; };
  timeline.oninput = () => { pause(); seek(timeline.valueAsNumber); };
  const finish = () => {
    preview.hidden = true;
    if (restart) void start();
    restart = false;
  };
  timeline.onpointerup = timeline.onpointercancel = timeline.onblur = finish;

  zoom.onclick = () => {
    enlarged = !enlarged;
    screen.classList.toggle('mf-zoom', enlarged);
    zoom.setAttribute('aria-pressed', String(enlarged));
    label(zoom, enlarged ? 'Restore full view' : 'Zoom in 2× and drag to pan');
    focusCue();
  };
  let drag: { id: number, left: number, top: number, x: number, y: number } | null = null;
  let moved = false;
  screen.onpointerdown = e => {
    moved = false;
    if (!enlarged || !e.isPrimary) return;
    drag = { id: e.pointerId, left: e.clientX, top: e.clientY, x, y };
    screen.setPointerCapture(e.pointerId);
  };
  screen.onpointermove = e => {
    if (!drag || drag.id !== e.pointerId) return;
    const dx = e.clientX - drag.left, dy = e.clientY - drag.top;
    if (Math.abs(dx) + Math.abs(dy) > 4) moved = true;
    if (moved) pan(drag.x + dx * 100 / screen.clientWidth, drag.y + dy * 100 / screen.clientHeight);
  };
  screen.onlostpointercapture = () => { drag = null; };
  screen.onclick = () => { if (!moved) toggle(); };
  player.onkeydown = e => {
    if (e.altKey || e.ctrlKey || e.metaKey || e.target === speed) return;
    if (e.key === ',' || e.key === '.') step(e.key === ',' ? -1 : 1);
    else if (e.target === screen && [' ', 'Enter'].includes(e.key)) toggle();
    else if (e.target === screen && e.key.startsWith('Arrow')) {
      if (enlarged) pan(x + (e.key === 'ArrowLeft' ? 10 : e.key === 'ArrowRight' ? -10 : 0),
        y + (e.key === 'ArrowUp' ? 10 : e.key === 'ArrowDown' ? -10 : 0));
      else if (['ArrowLeft', 'ArrowRight'].includes(e.key)) seek(frame() + (e.key === 'ArrowLeft' ? -5 : 5) * fps);
      else return;
    } else return;
    e.preventDefault();
  };
  const fullscreen = () => {
    const active = document.fullscreenElement === player || player.classList.contains('mf-expanded');
    label(full, active ? 'Exit full screen' : 'Full screen');
    full.innerHTML = active ? closeIcon : expandIcon;
  };
  document.addEventListener('fullscreenchange', fullscreen);
  full.onclick = async () => {
    if (document.fullscreenElement === player) await document.exitFullscreen();
    else if (player.classList.contains('mf-expanded')) player.classList.remove('mf-expanded');
    else {
      try { await player.requestFullscreen(); }
      catch { player.classList.add('mf-expanded'); }
    }
    fullscreen();
  };
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && player.classList.contains('mf-expanded')) full.click();
  });

  mountMethodProcess(host);
  const explore = get('[data-mf-explore]');
  const back = get('[data-mf-back]');
  const align = (el: HTMLElement) => {
    el.focus({preventScroll: true});
    host.scrollIntoView({block: 'nearest', behavior: motion.matches ? 'instant' : 'smooth'});
  };
  explore.onclick = () => {
    pause();
    if (document.fullscreenElement === player) void document.exitFullscreen();
    player.classList.remove('mf-expanded');
    fullscreen();
    player.hidden = true;
    example.hidden = false;
    get(`[data-method-step="${chapters[chapter].lab}"]`).click();
    align(back);
  };
  back.onclick = () => {
    example.hidden = true;
    player.hidden = false;
    align(play);
  };
  get('[data-mf-reset]').onclick = () => {
    const inputs = example.querySelectorAll('input');
    inputs.forEach(input => input.value = input.defaultValue);
    inputs[0].dispatchEvent(new Event('input', { bubbles: true }));
  };

  function visibility() {
    if (document.hidden || !visible || player.hidden) {
      if (!video.paused) { resume = true; video.pause(); }
    } else if (resume) void start();
  }
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
      visible = entry.intersectionRatio >= .5 || entry.intersectionRect.height >= innerHeight * .65;
      visibility();
    }, {threshold: [0, .25, .5, .75, 1]}).observe(screen);
    document.addEventListener('visibilitychange', visibility);
  }
  playback();
}
