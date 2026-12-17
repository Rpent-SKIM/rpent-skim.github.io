import './experiment-player.css';
import { sectionHeading } from './section-openers';
import { mountRecordedReplay, replayCases, simulationAsset } from './libero-replay';
import { mountRealRobotReplay, realRobotCases, type RobotCaseId } from './real-robot-replay';
import { cut, mountRealtime, percent, realtimeCases, realtimePanelMarkup } from './simulation-realtime';

const simulations = (['libero-mug', 'robocasa-fridge'] as const).map(id => ({
  id, kind: 'Simulation' as const, label: replayCases[id].label,
}));
const robots = (Object.keys(realRobotCases) as RobotCaseId[]).map(id => ({
  id, kind: 'Real robot' as const, label: realRobotCases[id].title,
}));
type Experiment = typeof simulations[number] | typeof robots[number];

// The simulation picker lists the real-time pairs and the two step-by-step replays together.
const paradigms = ['Policy Orchestration', 'Agent-as-Policy', 'Code-as-Policy'];
type SimulationOption = { id: string; benchmark: string; paradigm: string; label: string; featured: boolean };
const simulationOptions: SimulationOption[] = [
  ...realtimeCases.map(c => ({
    id: c.id, benchmark: c.benchmark, paradigm: c.paradigm, featured: false,
    label: `${c.label} (${percent(cut(c.tokens))} tokens, ${percent(cut(c.time))} time)`,
  })),
  ...simulations.map(({ id, label }) => ({
    id, featured: true, benchmark: label.split(' · ')[0],
    paradigm: paradigms.find(p => replayCases[id].eyebrow.includes(p))!,
    label: `${label.split(' · ')[1]} (step-by-step replay)`,
  })),
];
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
  return experiments.map(({ id, label, kind }, index) => `<div class="experiment-panel${kind === 'Simulation' ? ' recorded-replay' : ''}" id="${id}" ${kind === 'Simulation' ? `role="region" aria-label="${label}" hidden` : `role="tabpanel" aria-labelledby="${id}-tab"${index ? ' hidden' : ''}`} tabindex="0">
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
      ${panelsMarkup(simulations)}
      <div class="experiment-panel realtime-panel" id="simulation-realtime" role="region" aria-label="Real-time comparison" tabindex="0">${realtimePanelMarkup}</div>
    </div>
  </section>`;

function mountGroup(root: HTMLElement, experiments: readonly Experiment[], onReady: () => void) {
  const tabs = experiments.map(({ id }) => root.querySelector<HTMLButtonElement>(`#${id}-tab`)!);
  const panels = experiments.map(({ id }) => root.querySelector<HTMLElement>(`#${id}`)!);
  const stops = panels.map<(() => void) | undefined>(() => undefined);
  const mounted = panels.map(() => false);
  let current = 0;

  function mount(index: number) {
    if (mounted[index]) return;
    mounted[index] = true;
    const experiment = experiments[index];
    const panel = panels[index];
    if (experiment.kind === 'Real robot') {
      stops[index] = mountRealRobotReplay(panel, experiment.id);
      return;
    }
    // A link may need its target after loading. Switching tabs should keep the page in place.
    const linked = experimentForFragment(experiments, location.hash.slice(1)) === index;
    mountRecordedReplay(panel, experiment.id).then(({ stop }) => {
      stops[index] = stop;
      if (current !== index) stop();
      if (linked && experimentForFragment(experiments, location.hash.slice(1)) === index) onReady();
    }).catch(() => {
      mounted[index] = false;
      panel.innerHTML = `<p role="status">The ${experiment.label} recording could not load.</p><button class="button" type="button">Retry loading</button>`;
      panel.querySelector('button')!.addEventListener('click', () => mount(index));
    });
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

function mountSimulations(root: HTMLElement, onReady: () => void) {
  const [benchmark, paradigm, task] = ['benchmark', 'paradigm', 'task'].map(key => root.querySelector<HTMLSelectElement>(`[data-simulation="${key}"]`)!);
  const replayPanels = simulations.map(({ id }) => root.querySelector<HTMLElement>(`#${id}`)!);
  const realtimePanel = root.querySelector<HTMLElement>('#simulation-realtime')!;
  const realtime = mountRealtime(realtimePanel);
  const stops = simulations.map<(() => void) | undefined>(() => undefined);
  const mounted = simulations.map(() => false);
  let current: SimulationOption | undefined;

  const fill = (select: HTMLSelectElement, options: { value: string; label: string }[], value: string) => {
    select.innerHTML = options.map(o => `<option value="${o.value}">${o.label}</option>`).join('');
    select.value = value;
  };

  function mountReplay(index: number) {
    if (mounted[index]) return;
    mounted[index] = true;
    const { id, label } = simulations[index];
    const panel = replayPanels[index];
    const linked = location.hash.slice(1).startsWith(id);
    mountRecordedReplay(panel, id).then(({ stop }) => {
      stops[index] = stop;
      if (current?.id !== id) stop();
      if (linked) onReady();
    }).catch(() => {
      mounted[index] = false;
      panel.innerHTML = `<p role="status">The ${label} recording could not load.</p><button class="button" type="button">Retry loading</button>`;
      panel.querySelector('button')!.addEventListener('click', () => mountReplay(index));
    });
  }

  function show(id: string, autoplay: boolean) {
    const next = simulationOptions.find(o => o.id === id)!;
    fill(benchmark, simulationBenchmarks.map(b => ({ value: b, label: b })), next.benchmark);
    fill(paradigm, paradigms.filter(p => simulationOptions.some(o => o.benchmark === next.benchmark && o.paradigm === p))
      .map(p => ({ value: p, label: p })), next.paradigm);
    fill(task, simulationOptions.filter(o => o.benchmark === next.benchmark && o.paradigm === next.paradigm)
      .map(o => ({ value: o.id, label: o.label })), next.id);
    if (current?.id === id) return;
    if (current) {
      const index = simulations.findIndex(s => s.id === current!.id);
      if (index >= 0) stops[index]?.(); else realtime.stop();
    }
    current = next;
    const index = simulations.findIndex(s => s.id === id);
    replayPanels.forEach((panel, i) => { panel.hidden = i !== index; });
    realtimePanel.hidden = index >= 0;
    if (index >= 0) mountReplay(index);
    else realtime.select(realtimeCases.find(c => c.id === id)!, autoplay);
  }

  const first = (b: string, p?: string) =>
    (simulationOptions.find(o => o.benchmark === b && o.paradigm === p) ?? simulationOptions.find(o => o.benchmark === b)!).id;
  benchmark.addEventListener('change', () => show(first(benchmark.value, paradigm.value), true));
  paradigm.addEventListener('change', () => show(first(benchmark.value, paradigm.value), true));
  task.addEventListener('change', () => show(task.value, true));

  return (fragment: string, initial = false) => {
    const index = experimentForFragment(simulations, fragment);
    if (index >= 0) show(simulations[index].id, false);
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

export function mountExperimentPlayer(root: HTMLElement, onReady: () => void) {
  const showRobot = mountGroup(root, robots, onReady);
  const showSimulation = mountSimulations(root, onReady);
  function reveal(fragment: string, initial = false) {
    const old = Object.keys(legacyTasks).find(id => fragment === id || fragment.startsWith(id + '-'));
    // Old recording links go to the featured task from the same benchmark.
    const hidden = Object.keys(replayCases).find(id =>
      !simulations.some(task => task.id === id) &&
      (fragment === id || (id !== 'libero' && fragment.startsWith(id + '-'))));
    if (old || hidden) {
      fragment = old ? legacyTasks[old] : hidden?.startsWith('libero') ? 'libero-mug' : 'robocasa-fridge';
      history.replaceState(null, '', '#' + fragment);
      const panel = document.getElementById(fragment);
      requestAnimationFrame(() => panel?.scrollIntoView({ behavior: 'instant' }));
    }
    showRobot(fragment, initial);
    showSimulation(fragment, initial);
  }
  reveal(location.hash.slice(1), true);
  return reveal;
}
