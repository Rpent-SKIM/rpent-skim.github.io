import logs from './yam-log.json';

// Controller gaps from the two-bottle trials, in playback order. The workbook
// reports durations, not video timestamps. Each end is aligned to motion resuming
// in the overhead view. The marker follows the original clock across both bottle releases.
const methods = ['SKIM', 'Full History'];
const displayNumber = (n: number) => n.toLocaleString('en-US');
const clock = (seconds: number) => {
  const n = Math.round(seconds);
  return `${Math.floor(n / 60)}:${String(n % 60).padStart(2, '0')}`;
};

export function yamTimeline() {
  const lengths = logs.map(log => log.cuts.at(-1)!);
  const scale = Math.max(...lengths);
  const percent = (seconds: number) => (seconds / scale * 100).toFixed(4) + '%';
  return `<section class="yam-log" aria-label="Batch timing for the full task" data-yam-duration="${scale}">
    <h4>Time between action batches</h4>
    ${logs.map((log, i) => {
      const bars = log.gaps.map(({ end, seconds, still, from, to }, j) => {
        const title = `${methods[i]} · gap ${j + 1} · ${from} → ${to} · ${seconds.toFixed(2)} s gap · ${still.toFixed(2)} s stationary`;
        return `<i role="img" aria-label="${title}" title="${title}" style="left:${percent(end - seconds)};width:${percent(seconds)}"></i>`;
      }).join('');
      return `<div class="yam-lane">
        <span>${methods[i]}</span>
        <div class="yam-timeline">
          <div class="yam-track" style="width:${percent(lengths[i])}"></div>
          ${bars}<b data-yam-marker aria-hidden="true"></b>
        </div>
        <output aria-live="off">0:00</output>
      </div>`;
    }).join('')}
    <p class="replay-note">Colored bars show the time between action batches. The controller logged each gap’s duration. Its position in the video is approximate.</p>
  </section>`;
}

export function mountYamTimeline(root: HTMLElement) {
  const scale = Number(root.querySelector<HTMLElement>('[data-yam-duration]')!.dataset.yamDuration);
  const lanes = [...root.querySelectorAll<HTMLElement>('.yam-lane')].map(lane => ({
    marker: lane.querySelector<HTMLElement>('[data-yam-marker]')!,
    time: lane.querySelector('output')!,
  }));
  return (times: number[]) => lanes.forEach(({ marker, time }, i) => {
    const t = times[i];
    marker.style.left = `${100 * Math.min(1, t / scale)}%`;
    time.value = clock(t);
  });
}

const metrics = [
  ['Task duration (mm:ss)', 'seconds'], ['Stationary time between batches', 'idle'],
  ['Model requests', 'requests'], ['Input tokens', 'input'], ['Cached input tokens', 'cached'],
  ['Output tokens', 'output'], ['Total tokens', 'total'], ['Uncached input + output', 'uncachedPlusOutput'],
] as const;

function resultsTable(scope: 'run' | 'median') {
  const selected = scope === 'run';
  return `<table class="desk-results">
    <caption>${selected ? 'Recorded trials · all three stages' : 'Full-task medians · 10 trials per method'}</caption>
    <thead><tr><th scope="col">Metric</th>${methods.map((name, i) =>
      `<th scope="col">${name}${selected ? ' · ' + String(logs[i].trial).padStart(2, '0') : ''}</th>`).join('')}</tr></thead>
    <tbody>${metrics.map(([label, key]) => `<tr><th scope="row">${label}</th>${logs.map(log => {
      const n = log[scope][key];
      return `<td>${key === 'seconds' ? clock(n) : key === 'idle' ? n.toFixed(2) + ' s' : displayNumber(n)}</td>`;
    }).join('')}</tr>`).join('')}</tbody>
  </table>`;
}

export const yamResults = `
  <p class="replay-note">The camera occasionally held a single frame for up to six seconds of recording time.</p>
  ${resultsTable('median')}
  <p class="replay-note">Task time runs from the first home-position reading to the last. Stationary time counts only the pauses within batch gaps. Total tokens include all input (including cached tokens) and output. All 20 trials passed the 40 mm endpoint check. The team did not verify where the bottles landed.</p>
  <details class="yam-details">
    <summary>View the two recorded trials</summary>
    ${resultsTable('run')}
    <p class="replay-note">Both trials used GPT-6 Astra. SKIM grouped the actions into 9 batches and Full History used 18. The logs give token counts for each trial as a whole.</p>
  </details>`;
