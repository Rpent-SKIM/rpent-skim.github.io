import './simulation-results.css';

type Comparison = [fullHistory: string, skimZero: string, change?: string];
type Result = [paradigm: string, success: Comparison, tokens: Comparison, latency: Comparison];

// Table I (tab:simulation). The reported changes use the paper's precision.
const suites: { benchmark: string; name: string; results: Result[] }[] = [
  {
    benchmark: 'LIBERO-PRO',
    name: 'Object',
    results: [
      ['Policy Orchestration', ['100.00', '98.33', '−1.67 pp'], ['398.28', '229.90', '−42.28%'], ['164.63', '139.66', '−15.17%']],
      ['Agent-as-Policy', ['100.00', '100.00'], ['389.67', '234.01', '−39.95%'], ['115.77', '99.94', '−13.67%']],
      ['Code-as-Policy', ['100.00', '100.00'], ['182.67', '137.14', '−24.92%'], ['153.86', '135.40', '−12.00%']],
    ],
  },
  {
    benchmark: 'LIBERO-PRO',
    name: 'LIBERO-10',
    results: [
      ['Policy Orchestration', ['61.67', '73.33', '+11.67 pp'], ['820.41', '369.21', '−55.00%'], ['299.06', '218.07', '−27.08%']],
      ['Agent-as-Policy', ['80.00', '80.00'], ['1257.68', '467.32', '−62.84%'], ['252.34', '178.16', '−29.40%']],
      ['Code-as-Policy', ['51.67', '65.00', '+13.33 pp'], ['407.09', '247.14', '−39.29%'], ['271.01', '225.51', '−16.79%']],
    ],
  },
  {
    benchmark: 'RoboCasa365',
    name: 'Atomic',
    results: [
      ['Policy Orchestration', ['73.89', '72.22', '−1.67 pp'], ['128.56', '108.81', '−15.36%'], ['103.82', '95.90', '−7.63%']],
      ['Agent-as-Policy', ['20.00', '22.22', '+2.22 pp'], ['586.86', '416.86', '−28.97%'], ['210.45', '185.08', '−12.06%']],
    ],
  },
  {
    benchmark: 'RoboCasa365',
    name: 'Composite-seen',
    results: [
      ['Policy Orchestration', ['21.25', '21.25'], ['299.48', '226.22', '−24.46%'], ['226.17', '189.11', '−16.39%']],
      ['Agent-as-Policy', ['6.25', '6.25'], ['1058.19', '721.64', '−31.80%'], ['371.42', '353.58', '−4.80%']],
    ],
  },
];

const simulationSettings = suites.flatMap(suite => suite.results);
const signedDecimal = new Intl.NumberFormat('en-US', {
  signDisplay: 'always', minimumFractionDigits: 1, maximumFractionDigits: 1,
});

function formatAverageChange(metric: 1 | 2 | 3) {
  const average = simulationSettings.reduce((total, result) => {
    const [full, skim] = result[metric];
    const difference = Number(skim) - Number(full);
    return total + (metric === 1 ? difference : difference / Number(full) * 100);
  }, 0) / simulationSettings.length;
  return `${signedDecimal.format(average).replace('-', '−')}${metric === 1 ? ' pp' : '%'}`;
}

export const simulationSummary = {
  title: 'Simulation overall',
  numbers: [
    [formatAverageChange(2), 'Input tokens'],
    [formatAverageChange(3), 'Latency'],
    [formatAverageChange(1), 'Success rate'],
  ],
  note: `Equal-weight averages of per-setting changes for SKIM-Zero vs. Full History across all ${simulationSettings.length} settings in Table 1.`,
};

const metrics = ['Success rate (%)', 'Input tokens (k)', 'Wall-clock latency (s)'];

function comparisonCells([full, skim, change]: Comparison, index: number) {
  const advantage = index === 0 ? Number(skim) - Number(full) : Number(full) - Number(skim);
  return `<td>${advantage <= 0 ? `<strong>${full}</strong>` : full}</td>
    <td class="simulation-skim">${advantage >= 0 ? `<strong>${skim}</strong>` : skim}${
      change ? `<small class="simulation-change${advantage < 0 ? ' is-decrease' : ''}">${change}</small>` : ''
    }</td>`;
}

export const simulationResultsMarkup = `
  <section id="table-1" class="simulation-results" aria-labelledby="table-1-title">
    <h3 id="table-1-title">Table 1. Simulation results</h3>
    <p id="table-1-note">Success rates use all valid episodes. Input tokens and wall-clock latency are averaged over matched successful episodes. Success differences are in percentage points (pp).</p>
    <a class="simulation-replay-link" href="#libero">Watch replays with synchronized logs ↑</a>
    <p class="simulation-scroll-hint">Scroll horizontally to see all metrics.</p>
    <div class="simulation-table-scroll" role="region" aria-labelledby="table-1-title" tabindex="0">
      <table class="simulation-table" aria-labelledby="table-1-title" aria-describedby="table-1-note">
        <colgroup></colgroup>
        ${metrics.map(() => '<colgroup span="2"></colgroup>').join('')}
        <thead>
          <tr><th scope="col" rowspan="2">Paradigm</th>${metrics.map(metric => `<th scope="colgroup" colspan="2">${metric}</th>`).join('')}</tr>
          <tr>${metrics.map(() => '<th scope="col">Full History</th><th scope="col" class="simulation-skim">SKIM-Zero</th>').join('')}</tr>
        </thead>
        ${suites.map(({ benchmark, name, results }) => `<tbody>
          <tr class="simulation-suite"><th scope="rowgroup" colspan="7"><span class="simulation-suite-label"><strong>${benchmark}</strong> · ${name}</span></th></tr>
          ${results.map(([paradigm, ...values]) => `<tr><th scope="row">${paradigm}</th>${values.map(comparisonCells).join('')}</tr>`).join('')}
        </tbody>`).join('')}
      </table>
    </div>
  </section>`;
