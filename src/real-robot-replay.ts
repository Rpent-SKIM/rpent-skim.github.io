import './real-robot-replay.css';
import { mountYamTimeline, yamCases, yamResults, yamTimeline } from './yam-replay';
import { mountReplayAutoplay, mountReplayVideoRetry, preciseClock, replayVideoRetryMarkup } from './replay-media';
import { mountReplayLogChart, replayLogChartMarkup, type LogPoint } from './replay-log-chart';

type RobotCase = {
  label: string;
  title: string;
  stage: string;
  description: string;
  durations: readonly string[];
};

const deskCases = {
  'robot-desk-marker': {
    label: 'Desk · Marker', title: 'Put the marker away', stage: 'Stage 1 of 4',
    description: 'The robot picks up the whiteboard marker and drops it into the mesh holder beside the laptop.',
    durations: ['5:58.3', '8:20'],
  },
  'robot-desk-tissue': {
    label: 'Desk · Tissue', title: 'Discard the tissue', stage: 'Stage 2 of 4',
    description: 'The robot lifts the tissue from the desk and releases it into the yellow bin.',
    durations: ['3:45', '8:36.7'],
  },
  'robot-desk-laptop': {
    label: 'Desk · Laptop', title: 'Close the laptop', stage: 'Stage 3 of 4',
    description: 'The gripper presses the lid down until the laptop is closed, then lifts away.',
    durations: ['5:16.7', '10:33.3'],
  },
  'robot-desk-pens': {
    label: 'Desk · Pen case', title: 'Stand the pen case upright', stage: 'Stage 4 of 4',
    description: 'The robot lifts the pink case of colored pens, rotates it and sets it upright on the desk.',
    durations: ['6:32.1', '22:40'],
  },
} as const satisfies Record<string, RobotCase>;

export const realRobotCases = {
  'real-robot': {
    label: 'Green bowl handoff', title: 'A two-arm handoff', stage: 'Stage 1',
    description: 'The robot grasps a green bowl, passes it between arms, and places it in the tray.',
    durations: ['5:49', '25:23'],
  },
  'robot-blue-bowl': {
    label: 'Blue bowl', title: 'From tray to box', stage: 'Stage 2 · 1 / 6',
    description: 'The stage changes. After resetting its joints, the robot packs the blue bowl.',
    durations: ['1:24.1', '1:30'],
  },
  'robot-blue-package': {
    label: 'Blue package', title: 'Pack the blue package', stage: 'Stage 2 · 2 / 6',
    description: 'The robot picks up the blue package and places it in the box.',
    durations: ['0:36.7', '0:40'],
  },
  'robot-biscuit': {
    label: 'Biscuit package', title: 'Next, the biscuits', stage: 'Stage 2 · 3 / 6',
    description: 'The robot continues the packing task with the biscuit package.',
    durations: ['0:24.2', '0:50'],
  },
  'robot-bottle': {
    label: 'Bottle', title: 'Pack the bottle', stage: 'Stage 2 · 4 / 6',
    description: 'The robot transfers the bottle from the work surface into the box.',
    durations: ['0:23.2', '0:59'],
  },
  'robot-sponge': {
    label: 'Sponge', title: 'A quick sponge transfer', stage: 'Stage 2 · 5 / 6',
    description: 'The SKIM run continues with the sponge, from pickup to placement.',
    durations: ['0:11.6'],
  },
  'robot-pink-plate': {
    label: 'Pink plate', title: 'The final plate', stage: 'Stage 2 · 6 / 6',
    description: 'The robot packs the pink plate and completes the second stage.',
    durations: ['0:27.6', '1:39.9'],
  },
  ...deskCases,
  ...yamCases,
} as const satisfies Record<string, RobotCase>;

export type RobotCaseId = keyof typeof realRobotCases;
const runModes = [
  { name: 'SKIM', file: 'nc', color: '#346b59' },
  { name: 'Full History', file: 'full', color: '#646158' },
] as const;

const cues = [
  { name: 'Grasp', image: 'grasp.jpg', times: [0, 0] },
  { name: 'Handoff', image: 'nc.jpg', times: [14, 17] },
  { name: 'Place in tray', image: 'place.jpg', times: [32, 35] },
] as const;

const deskResults = `
  <table class="desk-results">
    <caption>Full four-stage task · 10 trials per method</caption>
    <thead><tr><th scope="col">Metric</th><th scope="col">SKIM</th><th scope="col">Full History</th></tr></thead>
    <tbody>
      <tr><th scope="row">Success rate</th><td>50% (5/10)</td><td>40% (4/10)</td></tr>
      <tr><th scope="row">Mean input tokens</th><td>3.76M</td><td>8.87M</td></tr>
      <tr><th scope="row">Mean runtime</th><td>22m 52s</td><td>54m 02s</td></tr>
    </tbody>
  </table>
  <p class="replay-note">Input tokens and runtime are averaged over successful trials for each method.</p>`;

function realRobotReplayMarkup(id: RobotCaseId) {
  const replay = realRobotCases[id];
  const assets = `./assets/replays/${id}/`;
  const runs = runModes.slice(0, replay.durations.length);
  const edited = id === 'real-robot';
  const desk = id in deskCases;
  const yam = 'chapter' in replay;
  const summary = yam ? yamResults : desk ? deskResults : '';
  const scrub = `<div class="replay-scrub"><button class="button replay-play" type="button" data-play-both aria-label="播放" aria-pressed="false" disabled></button><label for="${id}-time"><output data-replay-clock>0:00.0</output></label><input id="${id}-time" type="range" min="0" max="0" step="0.05" value="0" aria-label="播放进度" disabled></div>`;
  const category = yam ? 'YAM · Two-bottle sorting' : desk ? 'Desk organization' : 'Task 7';
  return `
  <div class="robot-replay-panel">
    <header class="experiment-case-heading">
      <p class="eyebrow">Real-robot replay · ${category} · ${replay.stage}</p>
      <h3 id="${id}-title">${replay.title}</h3>
      <p>${replay.description}</p>
    </header>
    <div class="experiment-layout">
    <div class="real-replay experiment-media">
      <div class="real-replay-videos${yam ? ' yam-videos' : ''}">
        ${runs.map((run, i) => `<figure data-run-panel="${i}" ${i ? `id="${id}-full"` : ''}>
          <figcaption><strong>${run.name}${yam ? (i === 0 ? ' v7.5.1 · Trial 02' : ' · Trial 06') : ''}</strong><span>${replay.durations[i]}</span></figcaption>
          <video muted playsinline preload="metadata" poster="${assets}${run.file === 'nc' ? 'cover' : 'full-cover'}.webp" aria-label="${run.name} · ${replay.label}${edited ? ' excerpt' : ' continuous recording'}" src="${assets}${(desk || yam) && run.file === 'nc' ? 'skim' : run.file}.mp4"></video>
        </figure>`).join('')}
      </div>
    </div>
    ${yam ? yamTimeline(replay.chapter) : desk ? '' : `<div class="experiment-log">
      <div data-robot-log><p role="status">Loading request log…</p></div>
    </div>`}
    <div class="experiment-playback">
      ${yam ? '' : scrub}
      <p class="replay-note" data-playback-error role="status" hidden>播放失败，请重试。</p>
      ${replayVideoRetryMarkup}
      ${summary || `<p class="replay-note">${edited ? 'Log times are approximately aligned to the original recording. Dashed lines mark cuts. The totals include recorded requests before and between the excerpts.' : 'Log times are approximately aligned to the recording. Cumulative totals include requests before this chapter. Each comparison starts at the same subtask in its own run.'}</p>
      <p class="replay-note" data-usage-note hidden></p>`}
      ${yam ? scrub : ''}
      ${yam ? '' : `<p class="real-replay-note">${edited ? 'Edited excerpts at original speed. Cuts skip intervening portions of each recording.' : 'Continuous chapter at original speed.'}</p>`}
      ${edited ? `<div class="replay-frames real-replay-cues" role="group" aria-label="Jump to an action">
        ${cues.map((cue, i) => `<button type="button" aria-pressed="${i === 0}"><img src="${assets}${cue.image}" width="320" height="180" loading="lazy" alt=""><span>${cue.name}</span></button>`).join('')}
      </div>` : ''}
    </div>
    </div>
  </div>`;
}

type RobotLog = { runs: Record<string, {
  duration: number; cuts: number[]; points: LogPoint[]; missingUsageRequests?: number;
}> };

export function mountRealRobotReplay(root: HTMLElement, id: RobotCaseId = 'real-robot') {
  root.innerHTML = realRobotReplayMarkup(id);
  const assets = `./assets/replays/${id}/`;
  const runs = runModes.slice(0, realRobotCases[id].durations.length);
  const videos = [...root.querySelectorAll('video')];
  const playBoth = root.querySelector<HTMLButtonElement>('[data-play-both]')!;
  const range = root.querySelector<HTMLInputElement>('.replay-scrub input')!;
  const clock = root.querySelector<HTMLOutputElement>('[data-replay-clock]')!;
  const playbackError = root.querySelector<HTMLElement>('[data-playback-error]')!;
  const cueButtons = [...root.querySelectorAll<HTMLButtonElement>('.real-replay-cues button')];
  const updateTimeline = id in yamCases ? mountYamTimeline(root, videos) : undefined;
  let playGeneration = 0;
  let cueIndex = 0;
  let chart: ReturnType<typeof mountReplayLogChart> | undefined;

  function updateChart() {
    chart?.(videos.map(video => video.currentTime));
    const duration = Math.max(...videos.map(video => Number.isFinite(video.duration) ? video.duration : 0));
    const time = Math.max(...videos.map(video => video.currentTime));
    updateTimeline?.();
    range.max = String(duration);
    range.value = String(time);
    clock.value = `${preciseClock(time)} / ${preciseClock(duration)}`;
    const ready = videos.every(video => video.readyState >= 1 && !video.error);
    playBoth.disabled = range.disabled = !ready;
    cueButtons.forEach(button => { button.disabled = !ready; });
  }

  function updateCue(index: number) {
    cueIndex = index;
    cueButtons.forEach((button, i) => button.setAttribute('aria-pressed', String(i === index)));
  }

  function seek(run: number) {
    const video = videos[run];
    video.preload = 'metadata';
    video.currentTime = id === 'real-robot' ? cues[cueIndex].times[run] : 0;
    updateChart();
  }

  function pause() {
    playGeneration++;
    videos.forEach(video => video.pause());
    updatePlayButton();
  }

  cueButtons.forEach((button, index) => button.addEventListener('click', () => {
    pause();
    updateCue(index);
    videos.forEach((_, run) => seek(run));
  }));

  function updatePlayButton() {
    const playing = videos.some(video => !video.paused && !video.ended);
    playBoth.setAttribute('aria-pressed', String(playing));
    playBoth.setAttribute('aria-label', playing ? '暂停' : videos.every(video => video.ended) ? '重新播放' : '播放');
  }

  async function togglePlayback() {
    if (playBoth.getAttribute('aria-pressed') === 'true') {
      pause();
      return;
    }
    if (videos.every(video => video.ended)) videos.forEach((_, run) => seek(run));
    playbackError.hidden = true;
    playBoth.setAttribute('aria-pressed', 'true');
    playBoth.setAttribute('aria-label', '暂停');
    const generation = ++playGeneration;
    try {
      await Promise.all(videos.filter(video => !video.ended).map(video => video.play()));
    } catch {
      if (generation === playGeneration) { pause(); playbackError.hidden = false; }
    }
    if (generation === playGeneration) updatePlayButton();
  }
  playBoth.addEventListener('click', () => { void togglePlayback(); });
  range.addEventListener('input', () => {
    const time = range.valueAsNumber;
    pause();
    videos.forEach(video => { video.currentTime = Math.min(time, video.duration); });
    updateChart();
  });

  videos.forEach((video, run) => {
    for (const event of ['play', 'pause', 'ended']) video.addEventListener(event, updatePlayButton);
    for (const event of ['loadedmetadata', 'seeking', 'seeked', 'ended', 'error']) video.addEventListener(event, updateChart);
    video.addEventListener('timeupdate', () => {
      updateChart();
      if (id !== 'real-robot' || run !== 0 || video.seeking) return;
      const nextCue = cues.reduce((last, cue, i) => cue.times[run] <= video.currentTime ? i : last, 0);
      if (nextCue !== cueIndex) updateCue(nextCue);
    });
  });
  mountReplayVideoRetry(root, videos, pause);
  const chartHost = root.querySelector<HTMLElement>('[data-robot-log]');
  if (chartHost) fetch(`${assets}request-log.json`).then(async response => {
    if (!response.ok) throw new Error('Could not load robot request log');
    const data: RobotLog = await response.json();
    chartHost.innerHTML = replayLogChartMarkup;
    chart = mountReplayLogChart(chartHost.querySelector<HTMLElement>('.replay-log-chart')!, runs.map(run => ({
      name: run.name,
      color: run.color,
      ...data.runs[run.file],
    })));
    const incomplete = runs.filter(run => data.runs[run.file].missingUsageRequests);
    const usageNote = root.querySelector<HTMLElement>('[data-usage-note]')!;
    usageNote.hidden = incomplete.length === 0;
    usageNote.textContent = incomplete.map(run => `${run.name} has ${data.runs[run.file].missingUsageRequests} earlier requests with unreported token usage.`).join(' ') + ' Token totals sum reported usage. Latency includes every request.';
    updateChart();
  }).catch(() => {
    chartHost.innerHTML = '<p role="status">The request log could not load. Refresh the page to retry.</p>';
  });
  document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); });
  updateChart();
  mountReplayAutoplay(root, videos, playBoth, togglePlayback);
  return pause;
}
