import { methodProcessMarkup, mountMethodProcess } from './method-process';
import { methodFigureMarkup, mountMethodFigure } from './method-figure';
import './method-figure.css';
import { experimentPlayerMarkup, mountExperimentPlayer } from './experiment-player';
import { resultsMarkup, mountResults } from './simulation-results';
import './styles.css';
import { createSiteMotion } from './site-motion';
import { mountSectionNavigation, sectionHeading } from './section-openers';
import { mountEnterMotion } from './enter-motion';
import './theme.css';
import './section-openers.css';

const root = document.querySelector<HTMLDivElement>('#app');
if (!root) throw new Error('Missing #app root element.');

const comparisons = {
  tokens: { label: 'Input tokens', values: [20.1, 4.3], unit: 'M', reduction: '78.6%' },
  latency: { label: 'Latency', values: [81.7, 20.2], unit: ' min', reduction: '75.3%' },
};
type Metric = keyof typeof comparisons;

root.innerHTML = `
  <section class="shell section" id="glance" aria-labelledby="glance-title">
    ${sectionHeading('glance', 'At a Glance', 'From multimodal history to a <em>compact decision state.</em>')}
    ${methodFigureMarkup}
  </section>
  <section class="shell section section-tint" id="method" aria-labelledby="method-title">
    ${sectionHeading('method', 'Method', 'How SKIM <em>scores and selects</em> records.')}
    ${methodProcessMarkup}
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
  ${resultsMarkup}
  <section class="shell section citation" id="citation" aria-labelledby="citation-title">
    <h2 id="citation-title">BibTeX</h2>
    <p>Camera-ready citation pending.</p>
  </section>
  <footer class="shell footer"><a class="wordmark" href="#top">SKIM<span>.</span></a><a href="#top">Back to top ↑</a></footer>
`;

createSiteMotion(root);
mountSectionNavigation();
mountMethodFigure(root);
mountMethodProcess(root);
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
const revealResults = mountResults(root);
renderComparison('tokens');

// The static page can receive a fragment before the interactive sections mount.
function revealContentFragment() {
  const fragment = location.hash.slice(1);
  revealExperiment(fragment);
  revealResults(fragment);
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
