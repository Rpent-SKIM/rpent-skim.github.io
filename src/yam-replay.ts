import logs from './yam-log.json';

// Controller gaps from the two-bottle trials, in playback order. The workbook
// reports durations, not video timestamps. Each end is aligned to motion resuming
// in the overhead view. A pause can straddle the cut after a bottle release.
const methods = ['SKIM', 'Full History'];
const displayNumber = (n: number) => n.toLocaleString('en-US');
const clock = (seconds: number) => {
  const n = Math.round(seconds);
  return `${Math.floor(n / 60)}:${String(n % 60).padStart(2, '0')}`;
};

export const yamCases = {
  'robot-yam-double-bottle': {
    label: 'YAM · Pepsi', title: 'Pepsi to the left bag', stage: 'Stage 1 of 3', chapter: 0,
    description: 'The right arm picks up the blue-label bottle and releases it at the opening of the left bag.',
    durations: ['3:39.9', '5:54'],
  },
  'robot-yam-coca-cola': {
    label: 'YAM · Coca-Cola', title: 'Coca-Cola to the right bag', stage: 'Stage 2 of 3', chapter: 1,
    description: 'The arm withdraws from the left bag, grasps the red-label bottle and releases it at the right bag.',
    durations: ['4:03.9', '5:10.5'],
  },
  'robot-yam-home': {
    label: 'YAM · Return home', title: 'Return to the home position', stage: 'Stage 3 of 3', chapter: 2,
    description: 'The empty gripper clears the right bag and the controller checks the arm’s final position.',
    durations: ['2:09.7', '2:15.7'],
  },
} as const;

export function yamTimeline(chapter: number) {
  const lengths = logs.map(log => log.cuts[chapter + 1] - log.cuts[chapter]);
  const scale = Math.max(...lengths);
  const percent = (seconds: number) => (seconds / scale * 100).toFixed(4) + '%';
  return `<section class="yam-log" aria-label="Batch timing for this stage" data-yam-duration="${scale}">
    <h4>Time between action batches</h4>
    ${logs.map((log, i) => {
      const start = log.cuts[chapter];
      const stop = log.cuts[chapter + 1];
      const bars = log.gaps.map(({ end, seconds, still, from, to }, j) => {
        const left = Math.max(start, end - seconds);
        const right = Math.min(stop, end);
        if (right <= left) return '';
        const partial = left > end - seconds || right < end;
        const title = `${methods[i]} · gap ${j + 1} · ${from} → ${to} · ${seconds.toFixed(2)} s gap · ${still.toFixed(2)} s stationary${partial ? ' (partial view)' : ''}`;
        return `<i role="img" aria-label="${title}" title="${title}" style="left:${percent(left - start)};width:${percent(right - left)}"></i>`;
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

export function mountYamTimeline(root: HTMLElement, videos: HTMLVideoElement[]) {
  const scale = Number(root.querySelector<HTMLElement>('[data-yam-duration]')!.dataset.yamDuration);
  const lanes = [...root.querySelectorAll<HTMLElement>('.yam-lane')].map(lane => ({
    marker: lane.querySelector<HTMLElement>('[data-yam-marker]')!,
    time: lane.querySelector('output')!,
  }));
  return () => lanes.forEach(({ marker, time }, i) => {
    const t = videos[i].currentTime;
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
  <p class="replay-note">Both recordings play at original speed. Gaps in camera capture can leave a frame on screen for about six seconds.</p>
  ${resultsTable('median')}
  <p class="replay-note">Task time runs from the first home-position reading to the last. Stationary time counts only the pauses within batch gaps. Total tokens include all input (including cached tokens) and output. All 20 trials passed the 40 mm endpoint check. The team did not verify where the bottles landed.</p>
  <details class="yam-details">
    <summary>View the two recorded trials</summary>
    ${resultsTable('run')}
    <p class="replay-note">Both trials used GPT-6 Astra. SKIM grouped the actions into 9 batches and Full History used 18. The logs give token counts for each trial as a whole.</p>
  </details>`;
