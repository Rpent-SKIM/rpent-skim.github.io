export const logMetrics = {
  input: 'Input tokens',
  cached: 'Cached tokens',
  latency: 'Request latency',
} as const;

export type LogMetric = keyof typeof logMetrics;
export type LogUsage = Record<LogMetric, number | null>;
export type LogPoint = Record<LogMetric, number> & { time: number; requests: number };
type Run = { name: string; color: string; duration: number; points: LogPoint[]; cuts?: readonly number[] };

const compact = new Intl.NumberFormat('en', { notation: 'compact', maximumFractionDigits: 1 });
const whole = new Intl.NumberFormat('en');
const empty: LogPoint = { time: 0, requests: 0, input: 0, cached: 0, latency: 0 };
function clock(time: number, tenths = false) {
  const seconds = tenths ? Math.floor(time * 10 + .001) / 10 : Math.floor(time);
  return `${Math.floor(seconds / 60)}:${(seconds % 60).toFixed(tenths ? 1 : 0).padStart(tenths ? 4 : 2, '0')}`;
}

export function cumulativeLog(requests: LogUsage[], times: number[]) {
  let last = empty;
  return requests.map((row, i) => last = {
    time: times[i], requests: i + 1,
    input: last.input + (row.input ?? 0),
    cached: last.cached + (row.cached ?? 0),
    latency: last.latency + (row.latency ?? 0),
  });
}

export const replayLogChartMarkup = `
  <section class="replay-log-chart" aria-label="Synchronized request log">
    <div class="replay-log-plot">
      <canvas height="180" role="img" aria-label="Cumulative request metrics up to the current video time"></canvas>
      <div class="replay-log-legend"></div>
    </div>
    <div class="replay-log-head">
      <h4>Request log over time</h4>
      <div class="controls" role="group" aria-label="Chart metric">
        ${Object.entries(logMetrics).map(([metric, label]) => `<button type="button" data-log-metric="${metric}">${label}</button>`).join('')}
      </div>
    </div>
  </section>`;

export function mountReplayLogChart(host: HTMLElement, runs: Run[], initialMetric: LogMetric = 'input', timeLabel = 'Video time') {
  const canvas = host.querySelector('canvas')!;
  const ctx = canvas.getContext('2d');
  const buttons = [...host.querySelectorAll<HTMLButtonElement>('[data-log-metric]')];
  const plot = host.querySelector<HTMLElement>('.replay-log-plot')!;
  const legend = host.querySelector<HTMLElement>('.replay-log-legend')!;
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  legend.innerHTML = runs.map(run => `<div style="--run-color:${run.color}"><span>${run.name}</span><strong></strong><small></small></div>`).join('');
  const entries = [...legend.querySelectorAll('div')].map(element => ({
    element,
    value: element.querySelector('strong')!,
    caption: element.querySelector('small')!,
  }));
  let metric = initialMetric;
  let selectedMetric = initialMetric;
  let metricGeneration = 0;
  let transition: Animation | undefined;
  let times = runs.map(() => 0);
  let visible = runs.map(() => true);
  const duration = Math.max(...runs.map(run => run.duration));

  function draw() {
    const current = runs.map((run, i) => lastPoint(run.points, times[i]));
    entries.forEach(({ element, value, caption }, i) => {
      element.hidden = !visible[i];
      const point = current[i];
      element.dataset.requests = String(point.requests);
      element.dataset.time = times[i].toFixed(2);
      value.textContent = metric === 'latency'
        ? `${point.latency.toFixed(2)} s` : `${whole.format(point[metric])} tokens`;
      caption.textContent = `${point.requests} requests · ${clock(times[i], true)}`;
    });
    if (!ctx || canvas.clientWidth === 0) return;
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    const density = window.devicePixelRatio || 1;
    const pixels = [Math.round(width * density), Math.round(height * density)];
    if (canvas.width !== pixels[0] || canvas.height !== pixels[1]) {
      canvas.width = pixels[0];
      canvas.height = pixels[1];
    }
    ctx.setTransform(density, 0, 0, density, 0, 0);
    ctx.clearRect(0, 0, width, height);
    const style = getComputedStyle(host);
    const muted = style.getPropertyValue('--muted').trim() || '#a5a6ba';
    const line = style.getPropertyValue('--line-strong').trim() || '#4a4d62';
    const top = 16;
    const bottom = height - 45;
    const left = 52;
    const right = width - 15;
    const maximum = Math.max(1, ...runs.map(run => run.points.at(-1)?.[metric] ?? 0));
    const x = (time: number) => left + (right - left) * time / duration;
    const y = (value: number) => bottom - (bottom - top) * value / maximum;
    ctx.font = '11px ui-monospace, monospace';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = muted;
    ctx.strokeStyle = line;
    ctx.lineWidth = 1;
    ctx.textAlign = 'right';
    for (let tick = 0; tick <= 4; tick++) {
      const value = maximum * tick / 4;
      const row = y(value);
      ctx.beginPath();
      ctx.moveTo(left, row);
      ctx.lineTo(right, row);
      ctx.stroke();
      ctx.fillText(compact.format(value), left - 8, row);
    }
    ctx.textAlign = 'center';
    const columns = width < 420 ? 2 : 4;
    for (let tick = 0; tick <= columns; tick++) {
      const time = duration * tick / columns;
      ctx.fillText(clock(time), x(time), bottom + 14);
    }
    ctx.fillText(timeLabel, (left + right) / 2, bottom + 32);

    function marker(at: number) {
      ctx!.beginPath();
      ctx!.moveTo(x(at), top);
      ctx!.lineTo(x(at), bottom);
      ctx!.stroke();
    }

    runs.forEach((run, i) => {
      if (!visible[i]) return;
      const time = Math.max(0, Math.min(times[i], run.duration));
      ctx.strokeStyle = run.color;
      ctx.fillStyle = run.color;
      ctx.globalAlpha = .33;
      ctx.lineWidth = 1;
      ctx.setLineDash([3, 4]);
      for (const cut of run.cuts ?? []) if (cut <= time) marker(cut);
      ctx.setLineDash([]);
      ctx.globalAlpha = .65;
      marker(time);
      ctx.globalAlpha = 1;
      trace(run, time);
      ctx.beginPath();
      ctx.arc(x(time), y(current[i][metric]), 4, 0, 2 * Math.PI);
      ctx.fill();
    });

    function trace(run: Run, end: number) {
      let value = 0;
      ctx!.lineWidth = 2;
      ctx!.beginPath();
      ctx!.moveTo(left, y(run.points[0]?.time === 0 ? run.points[0][metric] : 0));
      if (run.points[0]?.time === 0) value = run.points[0][metric];
      for (const point of run.points) {
        if (point.time > end + .001) break;
        ctx!.lineTo(x(Math.min(point.time, end)), y(value));
        value = point[metric];
        ctx!.lineTo(x(Math.min(point.time, end)), y(value));
      }
      ctx!.lineTo(x(end), y(value));
      ctx!.stroke();
    }
  }

  async function selectMetric(next: LogMetric, animate = true) {
    const generation = ++metricGeneration;
    selectedMetric = next;
    transition?.cancel();
    transition = undefined;
    buttons.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.logMetric === next)));
    if (next === metric || !animate || reducedMotion.matches || typeof plot.animate !== 'function' || document.querySelector('#motion-toggle')?.getAttribute('aria-pressed') === 'true') {
      metric = next;
      draw();
      return;
    }
    try {
      transition = plot.animate([
        { opacity: 1, transform: 'translateY(0)' },
        { opacity: 0, transform: 'translateY(-8px)' },
      ], { duration: 120, easing: 'ease-in', fill: 'forwards' });
      await transition.finished;
      if (generation !== metricGeneration) return;
      metric = next;
      draw();
      transition.cancel();
      transition = plot.animate([
        { opacity: 0, transform: 'translateY(10px)' },
        { opacity: 1, transform: 'translateY(0)' },
      ], { duration: 220, easing: 'cubic-bezier(.16,1,.3,1)' });
      await transition.finished;
    } catch {
      if (generation !== metricGeneration) return;
      metric = next;
      draw();
    }
    if (generation === metricGeneration) {
      transition?.cancel();
      transition = undefined;
    }
  }
  buttons.forEach(button => button.addEventListener('click', () => { void selectMetric(button.dataset.logMetric as LogMetric); }));
  reducedMotion.addEventListener('change', () => { void selectMetric(selectedMetric, false); });
  if (typeof ResizeObserver !== 'undefined') new ResizeObserver(draw).observe(canvas);
  void selectMetric(metric, false);
  return (nextTimes: number[], nextVisibility = visible) => {
    times = nextTimes;
    visible = nextVisibility;
    draw();
  };
}

function lastPoint(points: LogPoint[], time: number) {
  for (let i = points.length - 1; i >= 0; i--) {
    if (points[i].time <= time + .001) return points[i];
  }
  return empty;
}
