import './experiment-player.css';
import { mountRecordedReplay, replayCases, simulationAsset } from './libero-replay';
import { mountRealRobotReplay, realRobotCases, type RobotCaseId } from './real-robot-replay';

type Experiment = (
  { id: keyof typeof replayCases; kind: 'Simulation' } |
  { id: RobotCaseId; kind: 'Real robot' }
) & { label: string; coverSize: readonly [number, number] };

const experiments: Experiment[] = [
  ...(Object.keys(replayCases) as (keyof typeof replayCases)[]).map(id => ({
    id, kind: 'Simulation' as const, label: replayCases[id].label, coverSize: [256, 256] as const,
  })),
  ...(Object.keys(realRobotCases) as RobotCaseId[]).map(id => ({
    id, kind: 'Real robot' as const, label: realRobotCases[id].title, coverSize: id.startsWith('robot-yam-') ? [960, 682] as const : [960, 540] as const,
  })),
];

// Resolve links to the former chapters to the corresponding complete task.
const legacyTasks: Record<string, RobotCaseId> = {
  ...Object.fromEntries(['blue-bowl', 'blue-package', 'biscuit', 'bottle', 'sponge', 'pink-plate']
    .map(name => ['robot-' + name, 'real-robot' as const])),
  'robot-desk-marker': 'robot-desk', 'robot-desk-tissue': 'robot-desk',
  'robot-desk-laptop': 'robot-desk', 'robot-desk-pens': 'robot-desk',
  'robot-yam-coca-cola': 'robot-yam-double-bottle', 'robot-yam-home': 'robot-yam-double-bottle',
};

function experimentForFragment(fragment: string) {
  return experiments.map(({ id }, index) => ({ id, index }))
    .sort((a, b) => b.id.length - a.id.length)
    .find(({ id }) => fragment === id || fragment.startsWith(`${id}-`))?.index ?? -1;
}

export const experimentPlayerMarkup = `
  <section class="shell section" id="experiments" aria-labelledby="experiments-title">
    <header class="section-head">
      <p class="eyebrow">Experiments</p>
      <h2 id="experiments-title">Watch the runs</h2>
      <p class="section-intro">Compare SKIM and Full History side by side. Follow the request log where available.</p>
    </header>
    <div class="experiment-workspace">
      <aside class="experiment-playlist" aria-label="Recording playlist">
        <div class="experiment-playlist-tools">
          <output data-playlist-position aria-live="polite">1 / ${experiments.length}</output>
          <div class="experiment-scroll-controls" role="group" aria-label="Scroll recordings">
            <button type="button" data-playlist-scroll="-1" aria-label="Scroll to earlier recordings" aria-controls="experiment-tabs"><span aria-hidden="true">↑</span></button>
            <button type="button" data-playlist-scroll="1" aria-label="Scroll to later recordings" aria-controls="experiment-tabs"><span aria-hidden="true">↓</span></button>
          </div>
        </div>
        <div class="experiment-tabs" id="experiment-tabs" role="tablist" aria-label="Experiment recordings">
          ${experiments.map(({ id, kind, label, coverSize: [width, height] }, index) => `
            <button class="experiment-tab" id="${id}-tab" type="button" role="tab" aria-controls="${id}" aria-selected="${index === 0}" tabindex="${index === 0 ? 0 : -1}">
              <img src="${kind === 'Real robot' ? './assets/replays/complete/' + realRobotCases[id].folder + '/cover.webp' : simulationAsset(id, 'cover.webp')}" alt="" width="${width}" height="${height}" loading="lazy" decoding="async">
              <span class="experiment-tab-copy"><small>${kind}</small><strong>${label}</strong></span>
              <span class="experiment-tab-icon" aria-hidden="true"></span>
            </button>`).join('')}
        </div>
      </aside>
      <div class="experiment-stage">
        ${experiments.map(({ id, label, kind }, index) => `<div class="experiment-panel${kind === 'Simulation' ? ' recorded-replay' : ''}" id="${id}" role="tabpanel" aria-labelledby="${id}-tab"${index ? ' hidden' : ''} tabindex="0">
          <p data-replay-loading role="status">Loading ${label} recording…</p>
        </div>`).join('')}
      </div>
    </div>
  </section>`;

export function mountExperimentPlayer(root: HTMLElement, onReady: () => void) {
  const tablist = root.querySelector<HTMLElement>('.experiment-tabs')!;
  const tabs = experiments.map(({ id }) => root.querySelector<HTMLButtonElement>(`#${id}-tab`)!);
  const panels = experiments.map(({ id }) => root.querySelector<HTMLElement>(`#${id}`)!);
  const stops = panels.map<(() => void) | undefined>(() => undefined);
  const mounted = panels.map(() => false);
  const position = root.querySelector<HTMLOutputElement>('[data-playlist-position]')!;
  const scrollButtons = [...root.querySelectorAll<HTMLButtonElement>('[data-playlist-scroll]')];
  const sidebar = matchMedia('(min-width: 820px)');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  let current = 0;

  function updateScrollControls() {
    const offset = sidebar.matches ? tablist.scrollTop : tablist.scrollLeft;
    const maximum = sidebar.matches ? tablist.scrollHeight - tablist.clientHeight : tablist.scrollWidth - tablist.clientWidth;
    scrollButtons[0].disabled = offset <= 1;
    scrollButtons[1].disabled = offset >= maximum - 1;
  }

  function revealSelected() {
    const list = tablist.getBoundingClientRect();
    const selected = tabs[current].getBoundingClientRect();
    const start = sidebar.matches ? selected.top - list.top : selected.left - list.left;
    const end = sidebar.matches ? selected.bottom - list.bottom : selected.right - list.right;
    if (start >= 2 && end <= -2) return;
    if (sidebar.matches) {
      const gap = parseFloat(getComputedStyle(tablist).rowGap) || 0;
      const stride = selected.height + gap;
      const visible = Math.max(1, Math.floor((tablist.clientHeight - 6 + gap) / stride));
      const first = start < 3 ? current : current - visible + 1;
      tablist.scrollTo({ top: Math.max(0, first * stride), behavior: 'instant' });
      return;
    }
    const distance = start < 3 ? start - 3 : end + 3;
    tablist.scrollBy({
      left: distance,
      behavior: 'instant',
    });
  }

  function resizePlaylist() {
    const gap = parseFloat(getComputedStyle(tablist).rowGap) || 0;
    tablist.style.setProperty('--playlist-height', `${tabs[0].getBoundingClientRect().height * 4 + gap * 3 + 6}px`);
    tablist.setAttribute('aria-orientation', sidebar.matches ? 'vertical' : 'horizontal');
    updateScrollControls();
    revealSelected();
  }
  sidebar.addEventListener('change', resizePlaylist);
  new ResizeObserver(resizePlaylist).observe(tabs[0]);
  tablist.addEventListener('scroll', updateScrollControls, { passive: true });
  scrollButtons.forEach(button => button.addEventListener('click', () => {
    const direction = Number(button.dataset.playlistScroll);
    const gap = parseFloat(getComputedStyle(tablist).rowGap) || 0;
    const stride = tabs[0].getBoundingClientRect().height + gap;
    const pageSize = Math.max(1, Math.floor((tablist.clientHeight - 6 + gap) / stride));
    tablist.scrollBy({
      top: sidebar.matches ? direction * stride * pageSize : 0,
      left: sidebar.matches ? 0 : direction * tablist.clientWidth,
      behavior: reducedMotion.matches ? 'instant' : 'smooth',
    });
  }));

  function mount(index: number) {
    if (mounted[index]) return;
    mounted[index] = true;
    const experiment = experiments[index];
    const panel = panels[index];
    if (experiment.kind === 'Real robot') {
      stops[index] = mountRealRobotReplay(panel, experiment.id);
      return;
    }
    mountRecordedReplay(panel, experiment.id).then(({ stop }) => {
      stops[index] = stop;
      if (current !== index) stop();
      if (experimentForFragment(location.hash.slice(1)) === index) onReady();
    }).catch(() => {
      mounted[index] = false;
      panel.innerHTML = `<p role="status">The ${experiment.label} recording could not load.</p><button class="button" type="button">Retry loading</button>`;
      panel.querySelector('button')!.addEventListener('click', () => mount(index));
    });
  }

  function select(index: number) {
    if (index !== current) stops[current]?.();
    current = index;
    panels.forEach((panel, i) => { panel.hidden = i !== index; });
    tabs.forEach((tab, i) => {
      tab.setAttribute('aria-selected', String(i === index));
      tab.tabIndex = i === index ? 0 : -1;
    });
    position.value = `${index + 1} / ${experiments.length}`;
    mount(index);
    requestAnimationFrame(revealSelected);
  }

  tabs.forEach((tab, index) => {
    function activate(next: number) {
      select(next);
      history.replaceState(null, '', `#${experiments[next].id}`);
    }
    tab.addEventListener('click', () => activate(index));
    tab.addEventListener('keydown', event => {
      const key = event.key;
      const nextArrow = sidebar.matches ? 'ArrowDown' : 'ArrowRight';
      const previousArrow = sidebar.matches ? 'ArrowUp' : 'ArrowLeft';
      if (![nextArrow, previousArrow, 'Home', 'End'].includes(key)) return;
      event.preventDefault();
      const next = key === 'Home' ? 0 : key === 'End' ? tabs.length - 1
        : (index + (key === nextArrow ? 1 : -1) + tabs.length) % tabs.length;
      activate(next);
      tabs[next].focus({ preventScroll: true });
    });
  });

  function reveal(fragment: string) {
    const old = Object.keys(legacyTasks).find(id => fragment === id || fragment.startsWith(id + '-'));
    if (old) {
      fragment = legacyTasks[old];
      history.replaceState(null, '', '#' + fragment);
      const panel = document.getElementById(fragment);
      requestAnimationFrame(() => panel?.scrollIntoView({ behavior: 'instant' }));
    }
    const index = experimentForFragment(fragment);
    if (index >= 0) select(index);
  }
  const initialHash = location.hash.slice(1);
  const initial = experimentForFragment(Object.hasOwn(legacyTasks, initialHash) ? legacyTasks[initialHash] : initialHash);
  select(Math.max(0, initial));
  resizePlaylist();
  return reveal;
}
