import './real-robot-replay.css';
import { preciseClock, replayVideoRetryMarkup } from './replay-media';
import { mountRobotTransport, replaySeconds } from './robot-transport';
import { clock, replayMethods, type LogPoint } from './replay-log-chart';
import { mountRobotLogChart } from './robot-log-chart';
import handoff from '../assets/replays/complete/handoff/recording.json';
import packing from '../assets/replays/complete/packing/recording.json';
import desktop from '../assets/replays/complete/desktop/recording.json';
import bottles from '../assets/replays/complete/bottles/recording.json';
import yamLog from './yam-log.json';

// Keep the same SKIM, Full History order as recording.json and request-log.json.
export const realRobotCases = {
  'robot-yam-double-bottle': {
    ...bottles, folder: 'bottles', robot: 'YAM', short: 'Bottles', unit: 'Bottles',
    // Charge the return home to the second bottle so the last point covers the whole trial.
    cuts: yamLog.map((run, i) => [run.cuts[1], bottles.seconds[i]]),
  },
  'robot-desk': {
    ...desktop, folder: 'desktop', robot: 'AGIBOT G2', short: 'Tabletop', unit: 'Items',
    // Cumulative durations of the original robot-desk chapters: marker, tissue, laptop, pen case.
    cuts: [
      [358.333333, 583.333333, 900, desktop.seconds[0]],
      [500, 1016.666667, 1650, desktop.seconds[1]],
    ],
  },
  // Franka camera-time boundaries from assets/real-world/sections/分段对照表.csv.
  'real-robot': {
    ...handoff, folder: 'handoff', robot: 'Dual-Franka', short: 'Clear', unit: 'Objects',
    cuts: [
      [223.3, 436.933333, 785.9, 870, 906.733333, 930.9, 954.1, 965.7, handoff.seconds[0]],
      [205, 486, 2009, 2099, 2139, 2189, 2248, 2887, handoff.seconds[1]],
    ],
  },
  'robot-packing': {
    ...packing, folder: 'packing', robot: 'Dual-Franka', short: 'Arrange', unit: 'Placed',
    cuts: [
      [121.8, 197.2, 282.266667, 376.033334, 463.033334, 551.966667, 648.633334, 773.333334, 899, 1018.866667, 1133.900001, packing.seconds[0]],
      [170.871667, 463.126667, 866.495, 1620.008333, 1962.685, 2265.21, 2740.475, 3482.785, 3877.75, 4308.195, 4564.035, packing.seconds[1]],
    ],
  },
} as const;
export type RobotCaseId = keyof typeof realRobotCases;
const methods = [
  { ...replayMethods[0], file: 'full', index: 1 },
  { ...replayMethods[1], file: 'skim', index: 0 },
] as const;

export function mountRealRobotReplay(root: HTMLElement, id: RobotCaseId) {
  const { folder, title, robot, seconds, rate, cuts, unit } = realRobotCases[id];
  const assets = `./assets/replays/complete/${folder}/`;
  const runs = methods.map(method => ({ ...method, duration: seconds[method.index], cuts: cuts[method.index] }));
  const speed = Math.round(Math.max(...seconds) / replaySeconds);
  const stages = cuts[0].length;
  root.innerHTML = `
    <h3 class="robot-title" id="${id}-title"><span>${robot}</span> ${title}${folder === 'handoff' || folder === 'packing' ? ' (Hard)' : ''}</h3>
    <div class="real-replay-videos experiment-media" data-robot="${robot}">
      ${runs.map(({ name, file, color, duration }) => `
        <figure class="replay-frame" style="--run-color:${color}" ${file === 'full' ? `id="${id}-full"` : ''}>
          <div class="robot-flags">
            <strong>${name}</strong>
            <span class="recording-speed">${speed}×</span>
            <span class="clip-end" hidden>✓ Done</span>
          </div>
          <video muted playsinline preload="metadata" poster="${assets}${file === 'full' ? 'full-' : ''}cover.webp"
            aria-label="${name} · ${title} · ${speed}×" src="${assets}${file}.mp4?v=${rate}x"></video>
          <figcaption>
            <small>${unit}</small><b data-progress>0 / ${stages}</b>
            <span class="robot-progress" aria-hidden="true">${'<i></i>'.repeat(stages)}</span>
            <small>Time</small><output aria-live="off" data-original-time aria-label="Camera time of ${clock(duration)}">0:00</output>
          </figcaption>
        </figure>`).join('')}
    </div>
    <div class="replay-scrub">
      <button class="button replay-play" id="${id}-stats-play" type="button" aria-label="播放" aria-pressed="false" disabled></button>
      <input id="${id}-time" type="range" min="0" max="${replaySeconds}" step="any" value="0" aria-label="播放进度" disabled>
      <label for="${id}-time"><output id="${id}-clock">0:00.0 / ${preciseClock(replaySeconds)}</output></label>
    </div>
    <p class="replay-note" data-playback-error role="status" hidden></p>
    ${replayVideoRetryMarkup}
    <div class="robot-log"><p role="status">Loading request log…</p></div>`;

  const views = [...root.querySelectorAll('figure')].map(figure => ({
    video: figure.querySelector('video')!,
    time: figure.querySelector<HTMLOutputElement>('[data-original-time]')!,
    progress: figure.querySelector<HTMLElement>('[data-progress]')!,
    bars: [...figure.querySelectorAll<HTMLElement>('.robot-progress i')],
  }));
  let chart: ReturnType<typeof mountRobotLogChart> | undefined;
  let progress = [0, 0];
  const stop = mountRobotTransport(root, times => {
    // File seconds already include the recording's original time compression.
    progress = runs.map(({ duration, cuts }, i) => {
      const view = views[i];
      const time = times[i] >= view.video.duration - .001 ? duration : Math.min(duration, times[i] * rate);
      view.time.value = clock(time);
      const count = cuts.filter(end => end <= time).length;
      view.progress.textContent = `${count} / ${stages}`;
      view.bars.forEach((bar, j) => bar.classList.toggle('filled', j < count));
      return count;
    });
    chart?.(progress);
  }, runs.map(run => run.duration / rate));

  const logHost = root.querySelector<HTMLElement>('.robot-log')!;
  fetch(assets + 'request-log.json').then(async response => {
    if (!response.ok) throw new Error('Request log unavailable');
    const logs: { points: LogPoint[] }[] = await response.json();
    chart = mountRobotLogChart(logHost, runs.map(run => ({ ...run, points: logs[run.index].points })), unit);
    chart(progress);
  }).catch(() => {
    logHost.innerHTML = '<p role="status">The request log could not load. Refresh the page to retry.</p>';
  });
  return stop;
}
