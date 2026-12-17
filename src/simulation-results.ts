import { mountTabs } from './experiment-player';
import { sectionHeading } from './section-openers';
import './simulation-results.css';

type Comparison = [fullHistory: number, skimZero: number, reportedChange?: number];
type Result = [label: string, success: Comparison, tokens: Comparison, latency: Comparison];
type Group = { benchmark?: string; name: string; results: Result[] };

// Table I gives the changes before rounding the individual measurements.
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
  {
    benchmark: 'LIBERO-PRO',
    name: 'LIBERO-10',
    results: [
      ['Policy Orch.', [61.67, 73.33, 11.67], [819.57, 370.14, -54.84], [299.06, 218.07, -27.08]],
      ['Agent-as-Policy', [80.00, 80.00, 0.00], [1276.13, 472.46, -62.98], [252.34, 178.16, -29.40]],
      ['Code-as-Policy', [51.67, 65.00, 13.33], [424.43, 249.88, -41.13], [271.01, 225.51, -16.79]],
    ],
  },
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

// Real-world successes are counts. Keep the reported reductions alongside the rounded measurements.
const robots: Group[] = [
  {
    name: '(a) Dual-Franka / Policy Orchestration',
    results: [
      ['Object Clearing', [3, 3], [7.26, 1.50, -79.34], [1504.00, 674.33, -55.16]],
      ['Assisted Manipulation', [1, 2], [0.84, 0.39, -53.57], [265.00, 245.00, -7.55]],
      ['Full Task', [2, 2], [11.14, 2.17, -80.52], [1906.00, 966.50, -49.29]],
    ],
  },
  {
    name: '(b) Dual-Franka / Agent-as-Policy',
    results: [
      ['6-Object Arrangement', [3, 3], [9.46, 2.12, -77.59], [1989.33, 710.00, -64.31]],
      ['12-Object Arrangement', [1, 3], [20.12, 4.29, -78.68], [4904.00, 1211.67, -75.29]],
    ],
  },
  {
    name: '(c) YAM / Policy Orchestration',
    results: [
      ['Bottle Sorting', [3, 3], [10.85, 3.65, -66.35], [1523.17, 796.06, -47.74]],
    ],
  },
  {
    name: '(d) AGIBOT G2 / Agent-as-Policy',
    results: [
      ['Tabletop Tidying', [2, 3], [2.21, 0.87, -60.70], [1181.50, 802.00, -32.12]],
    ],
  },
];

const views = [
  { id: 'figure-5', title: 'Real world', trials: 3, label: 'Task', unit: 'M', groups: robots },
  { id: 'table-1', title: 'Simulation', group: 'Suite', label: 'Paradigm', unit: 'k', groups: suites },
];

function comparisonCells([full, skim, reported]: Comparison, metric: number, trials?: number) {
  const success = metric === 0;
  const counts = success && trials !== undefined;
  const change = reported ?? (success ? skim - full : (skim - full) / full * 100);
  const gain = success ? change : -change;
  const sign = change < 0 ? '−' : '+';
  const delta = change === 0 ? '' : `${sign}${Math.abs(change).toFixed(2)}${success ? ' pp' : '%'}`;
  const value = (n: number, best: boolean) => {
    const text = counts ? `${n}/${trials}` : n.toFixed(2);
    return best ? `<strong>${text}</strong>` : text;
  };
  const annotation = counts ? '' : `<span class="result-change${gain < 0 ? ' is-worse' : ''}">${delta}</span>`;
  return [
    `<td>${value(full, gain <= 0)}</td>`,
    `<td class="result-skim">${value(skim, gain >= 0)}${annotation}</td>`,
  ];
}

function resultTable({ id, group, label, unit, groups, trials }: typeof views[number], compact: boolean) {
  const successUnit = trials ? `n/${trials}` : '%';
  const metrics = [trials ? `Success (${successUnit}) ↑` : 'Success rate (%) ↑', `Input tokens (${unit}) ↓`, 'Latency (s) ↓'];
  const columns = compact ? 5 : group ? 8 : 7;
  const headings = compact ? `
    <tr><th scope="col">${label}</th><th scope="col">Method</th>
      <th scope="col">Success<br>(${successUnit}) ↑</th><th scope="col">Tokens<br>(${unit}) ↓</th><th scope="col">Latency<br>(s) ↓</th></tr>` : `
    <tr>${group ? `<th scope="col" rowspan="2">${group}</th>` : ''}<th scope="col" rowspan="2">${label}</th>
      ${metrics.map(metric => `<th scope="colgroup" colspan="2">${metric}</th>`).join('')}</tr>
    <tr>${metrics.map(() => '<th scope="col">Full History</th><th scope="col" class="result-skim">SKIM-Zero</th>').join('')}</tr>`;

  const body = groups.map(({ name, benchmark, results }, i) => {
    const band = compact || !group ? [benchmark, name].filter(Boolean).join(' · ')
      : benchmark !== groups[i - 1]?.benchmark ? benchmark : '';
    const rows = results.map(([task, ...values], j) => {
      const cells = values.map((pair, metric) => comparisonCells(pair, metric, trials));
      if (compact) {
        return `<tr${j ? ' class="result-break"' : ''}>
          <th scope="rowgroup" rowspan="2">${task}</th><th scope="row">Full History</th>
          ${cells.map(pair => pair[0]).join('')}</tr>
          <tr><th scope="row" class="result-skim">SKIM-Zero</th>${cells.map(pair => pair[1]).join('')}</tr>`;
      }
      return `<tr${i && !j && !band ? ' class="result-break"' : ''}>
        ${group && !j ? `<th scope="rowgroup" rowspan="${results.length}">${name}</th>` : ''}
        <th scope="row">${task}</th>${cells.flat().join('')}</tr>`;
    }).join('');
    return `<tbody>${band ? `<tr class="result-band"><th scope="rowgroup" colspan="${columns}">${band}</th></tr>` : ''}${rows}</tbody>`;
  }).join('');

  return `<table class="result-table ${compact ? 'compact' : 'wide'}" aria-labelledby="${id}-tab">
    ${compact ? '' : `<colgroup>${group ? '<col>' : ''}<col></colgroup>${metrics.map(() => '<colgroup><col class="result-full"><col></colgroup>').join('')}`}
    <thead>${headings}</thead>${body}
  </table>`;
}

export const resultsMarkup = `
  <section class="shell section section-tint" id="results" aria-labelledby="results-title">
    ${sectionHeading('results', 'Results', '<em>SKIM-Zero</em> vs. Full History.')}
    <div class="results-view">
      <div class="experiment-tabs result-tabs" role="tablist" aria-label="Results">
        ${views.map(({ id, title }, i) => `<button id="${id}-tab" type="button" role="tab" aria-controls="${id}"
          aria-selected="${i === 0}" tabindex="${i ? -1 : 0}">${title}</button>`).join('')}
      </div>
      ${views.map((view, i) => `<div id="${view.id}" role="tabpanel" aria-labelledby="${view.id}-tab" tabindex="0"${i ? ' hidden' : ''}>
        ${resultTable(view, false)}${resultTable(view, true)}
      </div>`).join('')}
    </div>
  </section>`;

export function mountResults(root: HTMLElement) {
  const tabs = views.map(({ id }) => root.querySelector<HTMLButtonElement>(`#${id}-tab`)!);
  const panels = views.map(({ id }) => root.querySelector<HTMLElement>(`#${id}`)!);
  const select = mountTabs(tabs, panels);
  return (fragment: string) => {
    const index = fragment === 'results' ? 0 : views.findIndex(({ id }) => id === fragment);
    if (index >= 0) select(index);
  };
}
