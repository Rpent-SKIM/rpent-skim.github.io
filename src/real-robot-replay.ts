import './real-robot-replay.css';
import { preciseClock, replayVideoRetryMarkup } from './replay-media';
import { mountRobotTransport } from './robot-transport';
import { mountReplayLogChart, replayLogChartMarkup, type LogPoint } from './replay-log-chart';
import handoff from '../assets/replays/complete/handoff/recording.json';
import packing from '../assets/replays/complete/packing/recording.json';
import desktop from '../assets/replays/complete/desktop/recording.json';
import bottles from '../assets/replays/complete/bottles/recording.json';

export const realRobotCases = {
  'real-robot': { ...handoff, folder: 'handoff' },
  'robot-packing': { ...packing, folder: 'packing' },
  'robot-desk': { ...desktop, folder: 'desktop' },
  'robot-yam-double-bottle': { ...bottles, folder: 'bottles' },
} as const;
export type RobotCaseId = keyof typeof realRobotCases;
const methods = [
  { name: 'SKIM', file: 'skim', color: '#5f3e54' },
  { name: 'Full History', file: 'full', color: '#5d6874' },
];
type Log = { duration: number; points: LogPoint[]; missingUsageRequests: number };

export function mountRealRobotReplay(root: HTMLElement, id: RobotCaseId) {
  const { folder, title, seconds, rate } = realRobotCases[id];
  const assets = `./assets/replays/complete/${folder}/`;
  root.innerHTML = `
    <div class="robot-replay-panel">
      <header class="experiment-case-heading">
        <p class="eyebrow">Real-robot replay</p>
        <h3 id="${id}-title">${title}</h3>
        <p>${rate}× playback · Original time above each video</p>
      </header>
      <div class="experiment-layout">
        <div class="real-replay experiment-media">
          <div class="real-replay-videos">
            ${methods.map(({ name, file }, i) => `
              <figure data-run-panel="${i}" ${i ? `id="${id}-full"` : ''}>
                <figcaption>
                  <strong>${name}</strong>
                  <span><output aria-live="off" data-original-time>0:00.0</output> / ${preciseClock(seconds[i])}</span>
                </figcaption>
                <div class="replay-picture">
                  <video muted playsinline preload="metadata" poster="${assets}${i ? 'full-cover' : 'cover'}.webp"
                    aria-label="${name} · ${title} · ${rate}×" src="${assets}${file}.mp4?v=${rate}x"></video>
                  <span class="clip-end" hidden>Completed · ${preciseClock(seconds[i])}</span>
                </div>
              </figure>`).join('')}
          </div>
        </div>
        <div class="experiment-log">
          <div data-robot-log><p role="status">Loading request log…</p></div>
        </div>
        <div class="experiment-playback">
          <div class="replay-scrub">
            <button class="button replay-play" id="${id}-stats-play" type="button" aria-label="播放" aria-pressed="false" disabled></button>
            <label for="${id}-time"><output id="${id}-clock">0:00.0 / ${preciseClock(Math.max(...seconds) / rate)}</output></label>
            <input id="${id}-time" type="range" min="0" max="0" step="any" value="0" aria-label="播放进度" disabled>
            <span class="recording-speed">${rate}×</span>
          </div>
          <p class="replay-note" data-playback-error role="status" hidden></p>
          ${replayVideoRetryMarkup}
          <p class="replay-note">Request completion times are approximately aligned to each camera timeline.</p>
          <p class="replay-note" data-usage-note hidden></p>
        </div>
      </div>
    </div>`;

  const clocks = [...root.querySelectorAll<HTMLOutputElement>('[data-original-time]')];
  const videos = [...root.querySelectorAll('video')];
  let chart: ReturnType<typeof mountReplayLogChart> | undefined;
  let original = [0, 0];
  const stop = mountRobotTransport(root, times => {
    // Media already runs at the common task speed. Map the playhead back to camera time once.
    original = times.map((t, i) => t >= videos[i].duration - .001 ? seconds[i] : Math.min(seconds[i], t * rate));
    clocks.forEach((clock, i) => { clock.value = preciseClock(original[i]); });
    chart?.([...original].reverse());
  }, seconds.map(s => s / rate));

  const logHost = root.querySelector<HTMLElement>('[data-robot-log]');
  if (logHost) fetch(assets + 'request-log.json').then(async response => {
    if (!response.ok) throw new Error('Request log unavailable');
    const logs: Log[] = await response.json();
    logHost.innerHTML = replayLogChartMarkup;
    chart = mountReplayLogChart(logHost.querySelector<HTMLElement>('.replay-log-chart')!,
      methods.map((method, i) => ({ ...method, ...logs[i] })).reverse(), 'input', 'Original time');
    chart([...original].reverse());
    const incomplete = logs.flatMap((log, i) => log.missingUsageRequests ? [`${methods[i].name} (${log.missingUsageRequests})`] : []);
    if (incomplete.length) {
      const note = root.querySelector<HTMLElement>('[data-usage-note]')!;
      note.textContent = `Token totals exclude requests with missing usage data · ${incomplete.join(', ')}. Latency includes all requests.`;
      note.hidden = false;
    }
  }).catch(() => {
    logHost.innerHTML = '<p role="status">The request log could not load. Refresh the page to retry.</p>';
  });
  return stop;
}
