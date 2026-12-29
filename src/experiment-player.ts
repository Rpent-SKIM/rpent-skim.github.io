import './experiment-player.css';
import './libero-replay.css';   // shared replay styles (green scrub bar, tags) used by the real-robot and realtime players
import { mountRealRobotReplay, realRobotCases, type RobotCaseId } from './real-robot-replay';
import { mountRealtime, realtimeCases, realtimePanelMarkup } from './simulation-realtime';

const robots = (Object.keys(realRobotCases) as RobotCaseId[]).map(id => ({
  id, kind: 'Real robot' as const, label: realRobotCases[id].title,
}));
type Experiment = typeof robots[number];

// One recording per paradigm. The first entry for each benchmark is its default.
const featuredSimulations = [
  'libero-aap-6', 'libero-po-4', 'libero-cap-4', // Moka pots, butter, bottle
  'robocasa-cap-5', 'robocasa-po-1', 'robocasa-aap-5', // Fridge, toaster oven, sink
].map(id => realtimeCases.find(c => c.id === id)!);
const paradigms = ['Policy Orchestration', 'Agent-as-Policy', 'Code-as-Policy'];
const simulationBenchmarks = [...new Set(featuredSimulations.map(o => o.benchmark))];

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
  <section class="part" aria-labelledby="simulation-tasks">
    <h3 class="experiment-group-title" id="simulation-tasks">Simulation experiments</h3>
    <p class="experiment-analysis">
      We evaluate frozen robot-use agents on LIBERO-PRO and RoboCasa365 across three paradigms: Policy Orchestration, Agent-as-Policy, and Code-as-Policy.
      Each video pair compares Full History and SKIM-Zero on the same task with the same random seed.
    </p>
    <div class="experiment-workspace">
      <div class="simulation-picker">
        <div class="simulation-options" role="group" aria-label="Benchmark" data-simulation="benchmark">
          ${simulationBenchmarks.map(b => `<button type="button" value="${b}">${b}</button>`).join('')}
        </div>
        <div class="simulation-options" role="group" aria-label="Paradigm" data-simulation="paradigm">
          ${paradigms.map(p => `<button type="button" value="${p}">${p}</button>`).join('')}
        </div>
        <div id="simulation-instruction" aria-live="polite"></div>
      </div>
      <div class="experiment-panel realtime-panel" id="simulation-realtime" role="region" aria-label="Real-time comparison" tabindex="0">${realtimePanelMarkup}</div>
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
        ${robots.map(({ id, label }, index) => `
          <button id="${id}-tab" type="button" role="tab" aria-controls="${id}" aria-label="${label}" aria-selected="${index === 0}" tabindex="${index === 0 ? 0 : -1}">
            <img src="./assets/replays/complete/${realRobotCases[id].folder}/cover.webp" alt="" loading="lazy" decoding="async">
            <span>${label}</span><span>${realRobotCases[id].short}</span>
          </button>`).join('')}
      </div>
      ${panelsMarkup(robots)}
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

// Older links fall back to the featured recording for their benchmark.
function simulationForFragment(fragment: string) {
  const exact = featuredSimulations.find(c => c.id === fragment);
  if (exact) return exact;
  const legacy = fragment.startsWith('libero') ? 'LIBERO-PRO' : fragment.startsWith('robocasa') ? 'RoboCasa365' : '';
  return featuredSimulations.find(c => c.benchmark === legacy);
}

function mountSimulations(root: HTMLElement) {
  const benchmarks = root.querySelectorAll<HTMLButtonElement>('[data-simulation="benchmark"] button');
  const options = root.querySelectorAll<HTMLButtonElement>('[data-simulation="paradigm"] button');
  const instruction = root.querySelector<HTMLElement>('#simulation-instruction')!;
  const realtime = mountRealtime(root.querySelector<HTMLElement>('#simulation-realtime')!);
  let current = featuredSimulations[0];

  function show(next: typeof current, autoplay: boolean) {
    current = next;
    benchmarks.forEach(button => button.setAttribute('aria-pressed', String(button.value === current.benchmark)));
    options.forEach(button => button.setAttribute('aria-pressed', String(button.value === current.paradigm)));
    instruction.textContent = current.instruction;
    realtime.select(current, autoplay);
  }

  benchmarks.forEach(button => button.addEventListener('click', () => {
    if (button.value !== current.benchmark) {
      show(featuredSimulations.find(c => c.benchmark === button.value)!, true);
    }
  }));
  options.forEach(button => button.addEventListener('click', () => {
    show(featuredSimulations.find(c => c.benchmark === current.benchmark && c.paradigm === button.value)!, true);
  }));

  return (fragment: string, initial = false) => {
    const selected = simulationForFragment(fragment);
    if (selected) show(selected, false);
    else if (initial) show(featuredSimulations[0], false);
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
    const sim = !old && !featuredSimulations.some(c => c.id === fragment) && simulationForFragment(fragment);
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
