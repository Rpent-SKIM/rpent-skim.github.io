import { methodFilmMarkup, mountMethodFilm } from './method-film';
import { methodFigureMarkup, mountMethodFigure } from './method-figure';
import { experimentPlayerMarkup, mountExperimentPlayer } from './experiment-player';
import { evaluationMarkup, mountResults } from './simulation-results';
import './styles.css';
import { createSiteMotion } from './site-motion';
import { mountSectionNavigation } from './section-openers';
import { mountEnterMotion } from './enter-motion';
import { mountReadingRail } from './reading';
import './theme.css';
import './section-openers.css';
import './rhythm.css';
import { mountPaperEffects } from './paper-effects';

const root = document.querySelector<HTMLDivElement>('#app');
if (!root) throw new Error('Missing #app root element.');

const comparisons = {
  tokens: { label: 'Input tokens', values: [20.1, 4.3], unit: 'M', reduction: '78.6%' },
  latency: { label: 'Latency', values: [81.7, 20.2], unit: ' min', reduction: '75.3%' },
};
type Metric = keyof typeof comparisons;

root.querySelector('#glance')!.insertAdjacentHTML('beforeend', methodFigureMarkup);
root.insertAdjacentHTML('beforeend', `
  <section class="shell section section-tint" id="method" aria-labelledby="method-title">
    <header class="section-head">
      <h2 id="method-title">Method</h2>
      <p class="method-intro">
        SKIM independently <a href="#method-video" role="button" data-film-jump="Score" aria-controls="method-video" aria-label="scores, play the scoring example">scores</a> historical records across four modalities: visual observations, textual plans, action feedback, and experience memory.
        For each modality, SKIM ranks records by their scores and retains the smallest subset that reaches the target <a href="#method-video" role="button" data-film-jump="Select" aria-controls="method-video" aria-label="cumulative score coverage, play the selection example">cumulative score coverage</a>.
        The selected history is then arranged behind a <a href="#method-video" role="button" data-film-jump="Render" aria-controls="method-video" aria-label="stable prefix, play context rendering">stable prefix</a> and combined with the <strong>intact current observation</strong> to construct a compact decision state for the frozen robot-use agent.
      </p>
    </header>
    ${methodFilmMarkup}
  </section>
  <section class="shell section" id="experiments" aria-labelledby="experiments-title">
    ${evaluationMarkup}
    ${experimentPlayerMarkup}
  </section>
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
  <section class="shell section citation" id="citation" aria-labelledby="citation-title">
    <h2 id="citation-title">BibTeX</h2>
    <div class="citation-block">
      <button type="button" class="button citation-copy" aria-controls="bibtex" aria-live="polite">Copy</button>
      <pre tabindex="0" role="group" aria-label="BibTeX"><code id="bibtex">@misc{rao2026selectioncompressionadaptivecontext,
  title         = {Selection, Not Compression: Adaptive Context Management for Embodied Agents in Long-Horizon Manipulation},
  author        = {Jiaji Rao and Shengbang Liu and Yixian Zhang and Xinyu Shi and Chang Ge and Yuyang Yan and Yufan Chen and Zhilong Wan and Wenbo Li and Wenhao Tang and Yang Zhao and Gongyue Teng and Feng Gao and Ziyu Xiong and Guanghui Ren and Maoqing Yao and Yu Wang and Wenbo Ding and Chao Yu},
  year          = {2026},
  eprint        = {2612.39037},
  archivePrefix = {arXiv},
  primaryClass  = {cs.RO},
  url           = {https://arxiv.org/abs/2612.39037},
}</code></pre>
    </div>
  </section>
  <footer class="shell footer"><a class="wordmark" href="#top">SKIM<span>.</span></a><a href="#top">Back to top ↑</a></footer>
`);

// The overview's abstract and figure are parts of the chapter, like the experiments' parts.
root.querySelectorAll('#paper-abstract, #glance').forEach(part => part.classList.add('part'));
createSiteMotion(root);
mountSectionNavigation();
mountMethodFigure(root);
mountMethodFilm(root);
mountEnterMotion(root);
mountReadingRail();

const citation = root.querySelector<HTMLElement>('#bibtex')!;
const copyButton = root.querySelector<HTMLButtonElement>('.citation-copy')!;
let copyReset: number | undefined;
copyButton.addEventListener('click', async () => {
  window.clearTimeout(copyReset);
  try {
    await navigator.clipboard.writeText(citation.textContent!);
    copyButton.textContent = 'Copied ✓';
  } catch {
    window.getSelection()?.selectAllChildren(citation);
    copyButton.textContent = 'Copy manually';
  }
  copyReset = window.setTimeout(() => { copyButton.textContent = 'Copy'; }, 2000);
});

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

const revealExperiment = mountExperimentPlayer(root);
const revealResults = mountResults(root);
mountPaperEffects(root);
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
  for (let parent: HTMLElement | null = target; parent && parent !== root; parent = parent.parentElement) {
    if (parent instanceof HTMLDetailsElement) parent.open = true;
  }
  requestAnimationFrame(() => target.scrollIntoView({ behavior: 'instant' }));
}
revealContentFragment();
window.addEventListener('hashchange', revealContentFragment);
