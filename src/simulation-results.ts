import './simulation-results.css';
import { mountTabs } from './experiment-player';

type Comparison = [fullHistory: number, skimZero: number, reportedChange?: number];
type Result = [label: string, success: Comparison, tokens: Comparison, latency: Comparison];
type Group = { benchmark?: string; name: string; results: Result[] };

// Table I gives the changes before rounding the individual measurements.
const libero10: Group = {
  benchmark: 'LIBERO-PRO',
  name: 'LIBERO-10',
  results: [
    ['Policy Orch.', [61.67, 73.33, 11.67], [819.57, 370.14, -54.84], [299.06, 218.07, -27.08]],
    ['Agent-as-Policy', [80.00, 80.00, 0.00], [1276.13, 472.46, -62.98], [252.34, 178.16, -29.40]],
    ['Code-as-Policy', [51.67, 65.00, 13.33], [424.43, 249.88, -41.13], [271.01, 225.51, -16.79]],
  ],
};

const suites: Group[] = [
  {
    benchmark: 'LIBERO-PRO',
    name: 'Object',
    results: [
      ['Policy Orch.', [100.00, 98.33, -1.67], [395.85, 228.95, -42.16], [164.63, 139.66, -15.17]],
      ['Agent-as-Policy', [100.00, 100.00, 0.00], [390.60, 234.41, -39.99], [115.77, 99.94, -13.67]],
      ['Code-as-Policy', [100.00, 100.00, 0.00], [182.67, 137.14, -24.93], [153.86, 135.40, -12.00]],
    ],
  },
  {
    benchmark: 'LIBERO-PRO',
    name: 'Spatial',
    results: [
      ['Policy Orch.', [93.33, 85.00, -8.33], [410.11, 228.14, -44.37], [161.45, 141.44, -12.39]],
      ['Agent-as-Policy', [100.00, 96.67, -3.33], [838.16, 391.96, -53.24], [232.68, 180.44, -22.45]],
      ['Code-as-Policy', [95.00, 91.67, -3.33], [197.76, 152.94, -22.66], [155.50, 149.58, -3.81]],
    ],
  },
  {
    benchmark: 'LIBERO-PRO',
    name: 'Goal',
    results: [
      ['Policy Orch.', [80.00, 80.00, 0.00], [280.01, 171.75, -38.66], [131.34, 113.38, -13.67]],
      ['Agent-as-Policy', [93.33, 95.00, 1.67], [599.33, 333.14, -44.41], [136.82, 128.77, -5.88]],
      ['Code-as-Policy', [81.67, 78.33, -3.33], [214.59, 153.12, -28.64], [177.87, 156.39, -12.08]],
    ],
  },
  libero10,
  {
    benchmark: 'RoboCasa365',
    name: 'Atomic',
    results: [
      ['Policy Orch.', [73.89, 72.22, -1.67], [128.56, 108.81, -15.36], [103.82, 95.90, -7.63]],
      ['Agent-as-Policy', [20.00, 22.22, 2.22], [586.86, 416.86, -28.97], [210.45, 185.08, -12.06]],
      ['Code-as-Policy', [73.33, 77.78, 4.44], [120.12, 100.61, -16.24], [125.48, 104.42, -16.78]],
    ],
  },
  {
    benchmark: 'RoboCasa365',
    name: 'Composite-seen',
    results: [
      ['Policy Orch.', [21.25, 21.25, 0.00], [299.48, 226.22, -24.46], [226.17, 189.11, -16.39]],
      ['Agent-as-Policy', [6.25, 6.25, 0.00], [1058.19, 721.64, -31.80], [371.42, 353.58, -4.80]],
      ['Code-as-Policy', [37.50, 35.00, -2.50], [294.15, 116.22, -60.49], [310.68, 155.60, -49.91]],
    ],
  },
];

// Figure 5 reports the two measurements, with input tokens in millions.
const arrangeHard: Result = ['Arrange Objects (Hard)', [30.00, 70.00], [18.54, 4.33], [3101.33, 1370.43]];

const robots: Group[] = [
  {
    name: 'YAM',
    results: [
      // Both methods succeeded in 3/3 trials. Use the reported reductions before rounding.
      ['Sort Bottles', [100.00, 100.00], [10.85, 3.65, -66.35], [1523.17, 796.06, -47.74]],
    ],
  },
  {
    name: 'AGIBOT G2',
    results: [
      ['Organize Tabletop', [40.00, 50.00], [8.87, 3.76], [3242.32, 1371.83]],
    ],
  },
  {
    name: 'Dual-Franka',
    results: [
      ['Clear Workspace (Easy)', [70.00, 80.00], [7.55, 1.59], [1336.86, 624.63]],
      ['Clear Workspace (Hard)', [30.00, 30.00], [11.14, 2.19], [1906.00, 848.67]],
      ['Arrange Objects (Easy)', [80.00, 100.00], [10.17, 2.20], [1667.50, 662.00]],
      arrangeHard,
    ],
  },
];

const views = [
  {
    id: 'table-1', title: 'Simulation',
    summary: libero10,
    group: 'Suite', label: 'Paradigm', unit: 'k', groups: suites,
  },
  {
    id: 'figure-5', title: 'Real World',
    summary: { name: arrangeHard[0], results: [arrangeHard] },
    group: 'Platform', label: 'Task', unit: 'M', groups: robots,
  },
];

function metricChange([full, skim, reported]: Comparison, success: boolean) {
  return reported ?? (success ? skim - full : (skim - full) / full * 100);
}

function comparisonCells(values: Comparison, metric: number) {
  const [full, skim] = values;
  const success = metric === 0;
  const change = metricChange(values, success);
  const gain = success ? skim - full : full - skim;
  const tie = gain === 0 ? ' is-tie' : '';
  const sign = change < 0 ? '−' : '+';
  const delta = change === 0 ? '' : `${sign}${Math.abs(change).toFixed(2)}${success ? ' pp' : '%'}`;
  const value = (n: number, best: boolean) => best ? `<strong>${n.toFixed(2)}</strong>` : n.toFixed(2);
  return [
    `<td class="result-full${tie}">${value(full, gain < 0)}</td>`,
    `<td class="result-skim${gain > 0 ? ' is-win' : tie}">${value(skim, gain > 0)}<span class="result-change${gain < 0 ? ' is-worse' : ''}">${delta}</span></td>`,
  ];
}

function resultTable({ id, group, label, unit, groups }: typeof views[number], compact: boolean) {
  const metrics = ['Success Rate (%) ↑', `Input Tokens (${unit}) ↓`, 'Latency (s) ↓'];
  const headings = compact ? `
    <tr><th scope="col">Method</th>
      <th scope="col">Success Rate<br>(%) ↑</th><th scope="col">Input Tokens<br>(${unit}) ↓</th><th scope="col">Latency<br>(s) ↓</th></tr>` : `
    <tr><th scope="col" rowspan="2">${group}</th><th scope="col" rowspan="2">${label}</th>
      ${metrics.map(metric => `<th scope="colgroup" colspan="2">${metric}</th>`).join('')}</tr>
    <tr>${metrics.map(() => '<th scope="col" class="result-full">Full History</th><th scope="col" class="result-skim">SKIM-Zero</th>').join('')}</tr>`;

  const body = groups.map(({ name, benchmark, results }, i) => {
    const band = benchmark !== groups[i - 1]?.benchmark ? benchmark : '';
    const rows = results.map(([task, ...values], j) => {
      const cells = values.map(comparisonCells);
      if (compact) {
        return `<tbody>
          <tr class="result-task"><th scope="rowgroup" colspan="4">${name} — ${task}</th></tr>
          <tr><th scope="row" class="result-full">Full History</th>${cells.map(pair => pair[0]).join('')}</tr>
          <tr><th scope="row" class="result-skim">SKIM-Zero</th>${cells.map(pair => pair[1]).join('')}</tr>
        </tbody>`;
      }
      return `<tr>
        ${j ? '' : `<th scope="rowgroup" rowspan="${results.length}">${name}</th>`}
        <th scope="row">${task}</th>${cells.flat().join('')}</tr>`;
    }).join('');
    const heading = band ? `<tbody class="result-band"><tr><th colspan="${compact ? 4 : 8}">${band}</th></tr></tbody>` : '';
    return heading + (compact ? rows : `<tbody>${rows}</tbody>`);
  }).join('');

  return `<table class="result-table ${compact ? 'compact' : 'wide'}" aria-labelledby="${id}-title">
    ${compact ? '' : `<colgroup><col><col></colgroup>${metrics.map(() => '<colgroup><col class="result-full"><col></colgroup>').join('')}`}
    <thead>${headings}</thead>${body}
  </table>`;
}

function metricCards({ title, summary }: typeof views[number]) {
  const rows = summary.results;
  function averageChange(metric: 1 | 2 | 3) {
    const success = metric === 1;
    const total = rows.reduce((sum, row) => sum + metricChange(row[metric], success), 0);
    const mean = total / rows.length;
    const sign = mean < 0 ? '−' : mean > 0 ? '+' : '';
    return `${sign}${Math.abs(mean).toFixed(1)}${success ? ' pp' : '%'}`;
  }

  return `<div class="result-summary">
    <h3>${title} <span>${summary.name}</span></h3>
    <dl class="evaluation-metrics">
      <div><dt>Success Rate</dt><dd>${averageChange(1)}</dd></div>
      <div><dt>Input Tokens</dt><dd>${averageChange(2)}</dd></div>
      <div><dt>Wall-Clock Latency</dt><dd>${averageChange(3)}</dd></div>
    </dl>
  </div>`;
}

export const evaluationMarkup = `
  <header class="section-head evaluation">
    <h2 id="experiments-title">Experiments</h2>
    <p class="section-intro">
      We compare <strong class="evaluation-full">Full History</strong> and <strong class="evaluation-skim">SKIM-Zero</strong> using frozen robot-use agents across three paradigms.
      In simulation, we evaluate four LIBERO-PRO suites (Object, Spatial, Goal, and LIBERO-10) and two RoboCasa365 suites (Atomic and Composite-seen).
      We also conduct paired trials across six real-world task settings on Dual-Franka, YAM, and AGIBOT G2.
    </p>
  </header>
  <section class="results-view part" id="results" aria-label="Experiment results">
    ${views.map(metricCards).join('')}
    <details class="result-details">
      <summary><span>Show table</span><span>Hide table</span></summary>
      <div class="result-tabs" id="results-title" role="tablist" aria-label="Results">
        ${views.map((view, i) => `
          <button type="button" id="${view.id}-title" role="tab" aria-controls="${view.id}-panel" aria-selected="${i === 0}" tabindex="${i ? -1 : 0}">${view.title}</button>`).join('')}
      </div>
      ${views.map((view, i) => `<div role="tabpanel" id="${view.id}-panel" aria-labelledby="${view.id}-title" tabindex="0"${i ? ' hidden' : ''}>
        <div class="result-group" id="${view.id}">${resultTable(view, false)}${resultTable(view, true)}</div>
      </div>`).join('')}
    </details>
  </section>`;

export function mountResults(root: HTMLElement) {
  const tabs = [...root.querySelectorAll<HTMLButtonElement>('#results [role="tab"]')];
  const panels = [...root.querySelectorAll<HTMLElement>('#results [role="tabpanel"]')];
  const select = mountTabs(tabs, panels);

  // Select the right view before the page opens the table for a direct link.
  return (fragment: string) => {
    const index = views.findIndex(({ id }) => fragment === id || fragment === id + '-panel' || fragment === id + '-title');
    if (index >= 0) select(index);
  };
}
