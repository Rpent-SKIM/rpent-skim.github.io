import { requestDemoMarkup } from './request-demo';
import { methodProcessMarkup } from './method-process';
import { methodFigureMarkup, mountMethodFigure } from './method-figure';
import './method-figure.css';
import { experimentPlayerMarkup, mountExperimentPlayer } from './experiment-player';
import { simulationResultsMarkup, simulationSummary } from './simulation-results';
import './styles.css';
import { createSiteMotion } from './site-motion';
import { mountSectionOpeners } from './section-openers';
import { mountEnterMotion } from './enter-motion';
import './theme.css';

const root = document.querySelector<HTMLDivElement>('#app');
if (!root) throw new Error('Missing #app root element.');

const groups: { title: string; numbers: string[][]; note?: string }[] = [
  simulationSummary,
  { title: 'Real world', numbers: [['−71.9%', 'Input tokens'], ['−52.5%', 'Latency'], ['+15.3 pp', 'Success rate change']] },
];
const comparisons = {
  tokens: { label: 'Input tokens', values: [20.1, 4.3], unit: 'M', reduction: '78.6%' },
  latency: { label: 'Latency', values: [81.7, 20.2], unit: ' min', reduction: '75.3%' },
};
type Metric = keyof typeof comparisons;

root.innerHTML = `
  <header class="content-nav"><div class="shell header">
    <a class="wordmark" href="#top">SKIM<span>.</span></a>
    <nav aria-label="Project sections">
      <a href="#glance">Abstraction</a><a href="#method">Method</a><a href="#experiments">Experiments</a><a href="#results">Results</a>
    </nav>
    <button class="motion-toggle" id="motion-toggle" type="button" aria-pressed="false">Pause motion</button>
  </div></header>
  <section class="shell section" id="glance" aria-labelledby="glance-title">
    <header class="section-head"><p class="eyebrow">Abstraction · Request by request</p><h2 id="glance-title">What belongs in the next request?</h2><p class="section-intro">One growing history, three ways to build the next request.</p></header>
    ${requestDemoMarkup}
  </section>
  <section class="shell section" id="method" aria-labelledby="method-title">
    <header class="section-head">
      <p class="eyebrow">Method</p>
      <h2 id="method-title">Selective context for long-horizon manipulation.</h2>
      <p class="section-intro">Trace how SKIM filters multimodal history, restores selected records in order, and rebuilds the next request.</p>
    </header>
    ${methodFigureMarkup}
    <section class="method-example" aria-labelledby="method-example-heading">
      <header class="method-example-heading">
        <h3 id="method-example-heading">Explore scoring and selection</h3>
        <p>See how SKIM scores records, applies coverage, and rebuilds the next request.</p>
      </header>
      ${methodProcessMarkup}
    </section>
    <div class="method-policy" aria-label="Retention policies">
      <p><strong>SKIM-Zero</strong><span>Uses a preset coverage threshold.</span></p>
      <p><strong>SKIM-Adapt</strong><span>Adjusts the coverage threshold by task stage.</span></p>
    </div>
  </section>
  ${experimentPlayerMarkup}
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
  <section class="shell section" id="results">
    <header class="section-head">
      <p class="eyebrow">Results</p><h2>Less context, higher task success.</h2>
      <p class="section-intro">Simulation across LIBERO-PRO and RoboCasa365, plus real-world evaluation from Section IV of the paper.</p>
    </header>
    <div class="grid two">${groups.map(group => `
      <article class="panel results"><h3>${group.title}</h3>
        <dl>${group.numbers.map(([value, label]) => `<div><dt>${label}</dt><dd>${value}</dd></div>`).join('')}</dl>
        ${group.note ? `<p>${group.note}</p>` : ''}
      </article>`).join('')}
    </div>
    ${simulationResultsMarkup}
    <details class="paper-results"><summary>Adaptive retention · Paper Table II</summary>
      <p>On in-distribution LIBERO-10 tasks, SKIM-Adapt matches the high-coverage preset at 100% success (331.57k → 277.54k input tokens; 234.13 → 174.34 s). Out of distribution, average success is 3.71 percentage points lower (66.67% to 62.96%), with 287.96k → 255.54k input tokens and 250.25 → 241.91 s.</p>
    </details>
  </section>
  <div class="shell citation" id="citation"><h3>BibTeX</h3><p>Camera-ready citation pending.</p></div>
  <footer class="shell footer"><a class="wordmark" href="#top">SKIM<span>.</span></a><a href="#top">Back to top ↑</a></footer>
`;

createSiteMotion(root);
mountMethodFigure(root);
mountSectionOpeners(root);
mountEnterMotion(root);

const comparison = root.querySelector<HTMLDivElement>('#comparison')!;
function renderComparison(metric: Metric) {
  const { label, values, unit, reduction } = comparisons[metric];
  comparison.innerHTML = `
    <p class="chart-summary"><strong>${reduction} lower</strong> <span>${label.toLowerCase()} with SKIM</span></p>
    ${values.map((value, index) => `
      <div class="bar-row">
        <span>${index === 0 ? 'Full History' : 'SKIM'}</span><strong>${value.toFixed(1)}${unit}</strong>
        <div class="track" aria-hidden="true"><div class="bar ${index === 1 ? 'skim-bar' : ''}" style="width:${value / Math.max(...values) * 100}%"></div></div>
      </div>`).join('')}`;
}

const metricButtons = root.querySelectorAll<HTMLButtonElement>('[data-metric]');
metricButtons.forEach(button => button.addEventListener('click', () => {
  metricButtons.forEach(item => item.setAttribute('aria-pressed', String(item === button)));
  renderComparison(button.dataset.metric === 'latency' ? 'latency' : 'tokens');
}));

const revealExperiment = mountExperimentPlayer(root, revealContentFragment);
renderComparison('tokens');

// The static page can receive a fragment before the interactive sections mount.
function revealContentFragment() {
  const fragment = location.hash.slice(1);
  revealExperiment(fragment);
  const target = document.getElementById(fragment);
  if (!target || !root?.contains(target)) return;
  const information = target.closest<HTMLDialogElement>('.replay-information-dialog');
  if (information && !information.open) information.parentElement?.querySelector<HTMLButtonElement>('[data-information-open]')?.click();
  for (let parent = target.parentElement; parent && parent !== root; parent = parent.parentElement) {
    if (parent instanceof HTMLDetailsElement) parent.open = true;
  }
  requestAnimationFrame(() => target.scrollIntoView({ behavior: 'instant' }));
}
revealContentFragment();
window.addEventListener('hashchange', revealContentFragment);
