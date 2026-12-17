import './experiment-player.css';
import './libero-replay.css';   // shared replay styles (green scrub bar, tags) used by the real-robot and realtime players
import { sectionHeading } from './section-openers';
import { mountRealRobotReplay, realRobotCases, type RobotCaseId } from './real-robot-replay';
import { cut, mountRealtime, percent, realtimeCases, realtimePanelMarkup } from './simulation-realtime';

const robots = (Object.keys(realRobotCases) as RobotCaseId[]).map(id => ({
  id, kind: 'Real robot' as const, label: realRobotCases[id].title,
}));
type Experiment = typeof robots[number];

// The simulation picker lists the real-time Full History / SKIM-Zero pairs.
const paradigms = ['Policy Orchestration', 'Agent-as-Policy', 'Code-as-Policy'];
type SimulationOption = { id: string; benchmark: string; paradigm: string; label: string };
const simulationOptions: SimulationOption[] = realtimeCases.map(c => ({
  id: c.id, benchmark: c.benchmark, paradigm: c.paradigm,
  label: `${c.label} (${percent(cut(c.tokens))} tokens, ${percent(cut(c.time))} time)`,
}));
const simulationBenchmarks = [...new Set(simulationOptions.map(o => o.benchmark))];

// Resolve links to the former chapters to the corresponding complete task.
const legacyTasks: Record<string, RobotCaseId> = {
  ...Object.fromEntries(['blue-bowl', 'blue-package', 'biscuit', 'bottle', 'sponge', 'pink-plate']
    .map(name => ['robot-' + name, 'real-robot' as const])),
  'robot-desk-marker': 'robot-desk', 'robot-desk-tissue': 'robot-desk',
  'robot-desk-laptop': 'robot-desk', 'robot-desk-pens': 'robot-desk',
  'robot-yam-coca-cola': 'robot-yam-double-bottle', 'robot-yam-home': 'robot-yam-double-bottle',
};

function experimentForFragment(experiments: readonly Experiment[], fragment: string) {
  return experiments.map(({ id }, index) => ({ id, index }))
    .sort((a, b) => b.id.length - a.id.length)
    .find(({ id }) => fragment === id || fragment.startsWith(`${id}-`))?.index ?? -1;
}

function panelsMarkup(experiments: readonly Experiment[]) {
  return experiments.map(({ id, label }, index) => `<div class="experiment-panel" id="${id}" role="tabpanel" aria-labelledby="${id}-tab"${index ? ' hidden' : ''} tabindex="0">
    <p data-replay-loading role="status">Loading ${label} recording…</p>
  </div>`).join('');
}

export const experimentPlayerMarkup = `
  <section class="shell section" id="experiments" aria-labelledby="experiments-title">
    ${sectionHeading('experiments', 'Experiments', '<em>SKIM</em> in real-world and simulation tasks.')}
    <h3 class="experiment-group-title">Real-world experiments</h3>
    <div class="robot-workspace" id="robot-tasks">
      <div class="experiment-tabs robot-tabs" role="tablist" aria-label="Real-world tasks">
        ${robots.map(({ id, label }, index) => `
          <button id="${id}-tab" type="button" role="tab" aria-controls="${id}" aria-label="${label}" aria-selected="${index === 0}" tabindex="${index === 0 ? 0 : -1}">
            <img src="./assets/replays/complete/${realRobotCases[id].folder}/cover.webp" alt="" loading="lazy" decoding="async">
            <span>${label}</span><span>${realRobotCases[id].short}</span>
          </button>`).join('')}
      </div>
      ${panelsMarkup(robots)}
    </div>
    <h3 class="experiment-group-title" id="simulation-tasks">Simulation</h3>
    <div class="experiment-workspace">
      <div class="simulation-picker">
        <label><span>Benchmark</span><select data-simulation="benchmark"></select></label>
        <label><span>Paradigm</span><select data-simulation="paradigm"></select></label>
        <label><span>Task</span><select data-simulation="task"></select></label>
      </div>
      <div class="experiment-panel realtime-panel" id="simulation-realtime" role="region" aria-label="Real-time comparison" tabindex="0">${realtimePanelMarkup}</div>
    </div>
  </section>`;

function mountGroup(root: HTMLElement, experiments: readonly Experiment[]) {
  const tabs = experiments.map(({ id }) => root.querySelector<HTMLButtonElement>(`#${id}-tab`)!);
  const panels = experiments.map(({ id }) => root.querySelector<HTMLElement>(`#${id}`)!);
  const stops = panels.map<(() => void) | undefined>(() => undefined);
  const mounted = panels.map(() => false);
  let current = 0;

  function mount(index: number) {
    if (mounted[index]) return;
    mounted[index] = true;
    stops[index] = mountRealRobotReplay(panels[index], experiments[index].id);
  }

  const select = mountTabs(tabs, panels, index => {
    if (index !== current) stops[current]?.();
    current = index;
    mount(index);
  });

  return (fragment: string, initial = false) => {
    const index = experimentForFragment(experiments, fragment);
    if (index >= 0) select(index);
    else if (initial) select(0);
  };
}

// Links to the removed step-by-step replays (#libero-…, #robocasa-…) open the first pair of the same benchmark.
function simulationForFragment(fragment: string) {
  const exact = realtimeCases.find(c => fragment === c.id);
  if (exact) return exact.id;
  const legacy = fragment.startsWith('libero') ? 'LIBERO-PRO' : fragment.startsWith('robocasa') ? 'RoboCasa365' : '';
  return legacy ? simulationOptions.find(o => o.benchmark === legacy)?.id : undefined;
}

function mountSimulations(root: HTMLElement) {
  const [benchmark, paradigm, task] = ['benchmark', 'paradigm', 'task'].map(key => root.querySelector<HTMLSelectElement>(`[data-simulation="${key}"]`)!);
  const realtime = mountRealtime(root.querySelector<HTMLElement>('#simulation-realtime')!);
  let current: SimulationOption | undefined;

  const fill = (select: HTMLSelectElement, options: { value: string; label: string }[], value: string) => {
    select.innerHTML = options.map(o => `<option value="${o.value}">${o.label}</option>`).join('');
    select.value = value;
  };

  function show(id: string, autoplay: boolean) {
    const next = simulationOptions.find(o => o.id === id)!;
    fill(benchmark, simulationBenchmarks.map(b => ({ value: b, label: b })), next.benchmark);
    fill(paradigm, paradigms.filter(p => simulationOptions.some(o => o.benchmark === next.benchmark && o.paradigm === p))
      .map(p => ({ value: p, label: p })), next.paradigm);
    fill(task, simulationOptions.filter(o => o.benchmark === next.benchmark && o.paradigm === next.paradigm)
      .map(o => ({ value: o.id, label: o.label })), next.id);
    if (current?.id === id) return;
    current = next;
    realtime.select(realtimeCases.find(c => c.id === id)!, autoplay);
  }

  const first = (b: string, p?: string) =>
    (simulationOptions.find(o => o.benchmark === b && o.paradigm === p) ?? simulationOptions.find(o => o.benchmark === b)!).id;
  benchmark.addEventListener('change', () => show(first(benchmark.value, paradigm.value), true));
  paradigm.addEventListener('change', () => show(first(benchmark.value, paradigm.value), true));
  task.addEventListener('change', () => show(task.value, true));

  return (fragment: string, initial = false) => {
    const id = simulationForFragment(fragment);
    if (id) show(id, false);
    else if (initial) show(simulationOptions[0].id, false);
  };
}

export function mountTabs(tabs: HTMLButtonElement[], panels: HTMLElement[], onSelect?: (index: number) => void) {
  function select(index: number) {
    panels.forEach((panel, i) => { panel.hidden = i !== index; });
    tabs.forEach((tab, i) => {
      tab.setAttribute('aria-selected', String(i === index));
      tab.tabIndex = i === index ? 0 : -1;
    });
    onSelect?.(index);
  }

  tabs.forEach((tab, index) => {
    function activate(next: number) {
      select(next);
      history.replaceState(null, '', `#${panels[next].id}`);
    }
    tab.addEventListener('click', () => activate(index));
    tab.addEventListener('keydown', event => {
      const key = event.key;
      if (!['ArrowRight', 'ArrowLeft', 'Home', 'End'].includes(key)) return;
      event.preventDefault();
      const next = key === 'Home' ? 0 : key === 'End' ? tabs.length - 1
        : (index + (key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length;
      activate(next);
      tabs[next].focus({ preventScroll: true });
    });
  });

  return select;
}

export function mountExperimentPlayer(root: HTMLElement) {
  const showRobot = mountGroup(root, robots);
  const showSimulation = mountSimulations(root);
  function reveal(fragment: string, initial = false) {
    const old = Object.keys(legacyTasks).find(id => fragment === id || fragment.startsWith(id + '-'));
    const sim = !old && !realtimeCases.some(c => c.id === fragment) && simulationForFragment(fragment);
    if (old || sim) {
      fragment = old ? legacyTasks[old] : fragment;
      const target = old ? fragment : 'simulation-tasks';
      history.replaceState(null, '', '#' + target);
      const panel = document.getElementById(target);
      requestAnimationFrame(() => panel?.scrollIntoView({ behavior: 'instant' }));
    }
    showRobot(fragment, initial);
    showSimulation(fragment, initial);
  }
  reveal(location.hash.slice(1), true);
  return reveal;
}
