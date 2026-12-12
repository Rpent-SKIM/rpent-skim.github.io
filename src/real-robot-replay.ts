import './real-robot-replay.css';
import { mountReplayVideoRetry, replayVideoRetryMarkup } from './replay-media';
import { mountReplayLogChart, replayLogChartMarkup, type LogPoint } from './replay-log-chart';

type RobotCase = {
  label: string;
  title: string;
  stage: string;
  description: string;
  durations: readonly string[];
};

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
    description: 'The NC run continues with the sponge, from pickup to placement.',
    durations: ['0:11.6'],
  },
  'robot-pink-plate': {
    label: 'Pink plate', title: 'The final plate', stage: 'Stage 2 · 6 / 6',
    description: 'The robot packs the pink plate and completes the second stage.',
    durations: ['0:27.6', '1:39.9'],
  },
} as const satisfies Record<string, RobotCase>;

export type RobotCaseId = keyof typeof realRobotCases;
const runModes = [
  { name: 'NC', file: 'nc', color: '#346b59' },
  { name: 'Full History', file: 'full', color: '#646158' },
] as const;

const cues = [
  { name: 'Grasp', image: 'grasp.jpg', times: [0, 0] },
  { name: 'Handoff', image: 'nc.jpg', times: [14, 17] },
  { name: 'Place in tray', image: 'place.jpg', times: [32, 35] },
] as const;

function realRobotReplayMarkup(id: RobotCaseId) {
  const replay = realRobotCases[id];
  const assets = `./assets/replays/${id}/`;
  const runs = runModes.slice(0, replay.durations.length);
  const edited = id === 'real-robot';
  return `
  <div class="panel robot-replay-panel">
    <header class="experiment-case-heading">
      <p class="eyebrow">Real-robot replay · Task 7 · ${replay.stage}</p>
      <h3 id="${id}-title">${replay.title}</h3>
      <p>${replay.description}</p>
    </header>
    <div class="experiment-layout">
    <div class="real-replay" data-run="0">
      ${runs.length > 1 ? `<div class="real-replay-tools">
        <button class="button" type="button" data-compare aria-expanded="false" aria-controls="${id}-full">Compare with Full History</button>
        <button class="button" type="button" data-play-both hidden>${edited ? 'Play both from cue' : 'Play both from start'}</button>
        <div class="controls real-replay-runs" role="group" aria-label="Recording" hidden>
          ${runs.map((run, i) => `<button type="button" data-run-choice="${i}" aria-pressed="${i === 0}">${run.name}</button>`).join('')}
        </div>
      </div>` : ''}
      <div class="real-replay-videos">
        ${runs.map((run, i) => `<figure data-run-panel="${i}" ${i ? `id="${id}-full" hidden` : ''}>
          <figcaption><strong>${run.name}</strong><span>${edited ? 'Original chapter' : 'Continuous chapter'} · ${replay.durations[i]}</span></figcaption>
          <video controls muted playsinline preload="${i ? 'none' : 'metadata'}" poster="${assets}${run.file === 'nc' ? 'cover' : 'full-cover'}.webp" aria-label="${run.name} · ${replay.label}${edited ? ' excerpt' : ' continuous recording'}" src="${assets}${run.file}.mp4"></video>
        </figure>`).join('')}
      </div>
      ${replayVideoRetryMarkup}
      ${edited ? `<div class="replay-frames real-replay-cues" role="group" aria-label="Jump to an action">
        ${cues.map((cue, i) => `<button type="button" aria-pressed="${i === 0}"><img src="${assets}${cue.image}" width="320" height="180" loading="lazy" alt=""><span>${cue.name}</span></button>`).join('')}
      </div>` : ''}
      <p class="real-replay-note">${edited ? 'Edited excerpts at original speed. Cuts skip intervening portions of each recording.' : 'Continuous chapter at original speed.'}</p>
    </div>
    <div class="experiment-log">
      <div data-robot-log><p role="status">Loading request log…</p></div>
      <p class="replay-note">${edited ? 'Log times are approximately aligned to the original recording. Dashed lines mark cuts. The totals include recorded requests before and between the excerpts.' : 'Log times are approximately aligned to the recording. Cumulative totals include requests before this chapter. Each comparison starts at the same subtask in its own run.'}</p>
      <p class="replay-note" data-usage-note hidden></p>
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
  const host = root.querySelector<HTMLElement>('.real-replay')!;
  const videos = [...host.querySelectorAll('video')];
  const compare = host.querySelector<HTMLButtonElement>('[data-compare]')!;
  const playBoth = host.querySelector<HTMLButtonElement>('[data-play-both]')!;
  const fullPanel = host.querySelector<HTMLElement>('[data-run-panel="1"]')!;
  const runChoices = host.querySelector<HTMLElement>('.real-replay-runs')!;
  const runButtons = [...host.querySelectorAll<HTMLButtonElement>('[data-run-choice]')];
  const cueButtons = [...host.querySelectorAll<HTMLButtonElement>('.real-replay-cues button')];
  const narrow = matchMedia('(max-width: 680px)');
  let comparing = false;
  let activeRun = 0;
  let cueIndex = 0;
  let chart: ReturnType<typeof mountReplayLogChart> | undefined;

  function updateChart() {
    chart?.(videos.map(video => video.currentTime), videos.map((_, i) =>
      comparing && !narrow.matches || i === activeRun));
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
    videos.forEach(video => video.pause());
  }

  compare?.addEventListener('click', () => {
    pause();
    comparing = !comparing;
    activeRun = 0;
    host.dataset.run = '0';
    host.toggleAttribute('data-comparing', comparing);
    compare.setAttribute('aria-expanded', String(comparing));
    compare.textContent = comparing ? 'Close comparison' : 'Compare with Full History';
    fullPanel.hidden = !comparing;
    playBoth.hidden = !comparing;
    runChoices.hidden = !comparing;
    runButtons.forEach((button, i) => button.setAttribute('aria-pressed', String(i === 0)));
    seek(0);
    if (comparing && !narrow.matches) seek(1);
  });

  runButtons.forEach((button, run) => button.addEventListener('click', () => {
    if (run === activeRun) return;
    pause();
    activeRun = run;
    host.dataset.run = String(run);
    runButtons.forEach((item, i) => item.setAttribute('aria-pressed', String(i === run)));
    seek(run);
  }));

  cueButtons.forEach((button, index) => button.addEventListener('click', () => {
    pause();
    updateCue(index);
    if (comparing && !narrow.matches) {
      seek(0);
      seek(1);
    } else {
      seek(activeRun);
    }
  }));

  function updatePlayButton() {
    if (playBoth) playBoth.textContent = videos.some(video => !video.paused && !video.ended) ? 'Pause both' : id === 'real-robot' ? 'Play both from cue' : 'Play both from start';
  }

  playBoth?.addEventListener('click', () => {
    if (videos.some(video => !video.paused && !video.ended)) {
      pause();
      return;
    }
    videos.forEach((video, run) => {
      seek(run);
      void video.play().catch(updatePlayButton);
    });
  });

  videos.forEach((video, run) => {
    for (const event of ['play', 'pause', 'ended']) video.addEventListener(event, updatePlayButton);
    for (const event of ['loadedmetadata', 'seeking', 'seeked', 'ended']) video.addEventListener(event, updateChart);
    video.addEventListener('timeupdate', () => {
      updateChart();
      if (id !== 'real-robot' || run !== (narrow.matches ? activeRun : 0) || video.seeking) return;
      const nextCue = cues.reduce((last, cue, i) => cue.times[run] <= video.currentTime ? i : last, 0);
      if (nextCue !== cueIndex) updateCue(nextCue);
    });
  });
  mountReplayVideoRetry(root, videos, pause);
  narrow.addEventListener?.('change', () => { pause(); updateChart(); });
  const chartHost = root.querySelector<HTMLElement>('[data-robot-log]')!;
  fetch(`${assets}request-log.json`).then(async response => {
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
  return pause;
}
