import { formatReplayDelta, formatReplaySummary, lastPoint, logMetrics, replayMethods, type LogMetric, type LogPoint } from './replay-log-chart';

type Run = { color: string; cuts: readonly number[]; points: LogPoint[] };
type ProgressUnit = 'Bottles' | 'Items' | 'Objects' | 'Steps' | 'Placed';
type Point = { x: number; y: number };
const short = new Intl.NumberFormat('en', { notation: 'compact', maximumFractionDigits: 1 });
const compact = new Intl.NumberFormat('en', { notation: 'compact', maximumFractionDigits: 2 });

// Monotone cubic interpolation keeps each observation and avoids dips between requests.
function curve(points: Point[]) {
  const slopes = points.slice(1).map((p, i) => (p.y - points[i].y) / (p.x - points[i].x));
  const tangents = points.map((_, i) => {
    const a = slopes[i - 1], b = slopes[i];
    if (!i) return b;
    if (i === slopes.length) return a;
    return a * b > 0 ? 2 * a * b / (a + b) : 0;
  });
  let path = `M${points[0].x} ${points[0].y}`;
  for (let i = 1; i < points.length; i++) {
    const a = points[i - 1], b = points[i], h = (b.x - a.x) / 3;
    path += `C${a.x + h} ${a.y + h * tangents[i - 1]} ${b.x - h} ${b.y - h * tangents[i]} ${b.x} ${b.y}`;
  }
  return path;
}

export function mountRobotLogChart(host: HTMLElement, runs: Run[], unit: ProgressUnit, source: 'real' | 'simulation' = 'real') {
  const simulation = source === 'simulation';
  const stages = Math.max(...runs.map(run => run.cuts.length));
  // Start at (0, 0). The first completed milestone includes all setup requests.
  const series = runs.map(({ cuts, points }) => cuts.map(end => lastPoint(points, end)));
  // The last real-robot milestone includes the full camera time, including any return home.
  const [fullSeconds, skimSeconds] = runs.map(run => run.cuts.at(-1)!);
  const panelId = host.closest('.experiment-panel')!.id;
  host.innerHTML = `
    <div class="robot-plot-head">
      ${simulation ? `
        <div role="group" aria-label="Chart metric">
          ${Object.entries(logMetrics).map(([key, label]) => `<button type="button" data-log-metric="${key}" aria-pressed="${key === 'input'}">${label}</button>`).join('')}
        </div>` : `<strong>${logMetrics.input}</strong>`}
      <span data-difference hidden></span>
    </div>
    <svg role="img"></svg>
    <div class="robot-axis">Task progress · ${unit === 'Steps' ? 'steps completed' : 'objects handled'}</div>`;
  const svg = host.querySelector('svg')!;
  const difference = host.querySelector<HTMLElement>('[data-difference]')!;
  const buttons = [...host.querySelectorAll<HTMLButtonElement>('button')];
  let metric: LogMetric = 'input';
  let progress = [0, 0];

  function draw() {
    const width = svg.clientWidth;
    if (!width) return;
    const small = width < 455;
    const left = small ? 37 : 46, right = width - 12, bottom = svg.clientHeight - 25;
    const values = series.map(points => [0, ...points.map(point => point[metric])]);
    const maximum = Math.max(...values.map(row => row.at(-1)!));
    const increment = simulation ? (metric === 'latency' ? 10 : 1e4) : (metric === 'latency' ? 60 : 1e5);
    const ceiling = Math.max(1, Math.ceil(maximum / (3 * increment))) * 3 * increment;
    const x = (value: number) => left + value / stages * (right - left);
    const y = (value: number) => bottom - value / ceiling * (bottom - 25);
    const format = (v: number) => metric !== 'latency' ? (simulation && v < 1e6 ? short : compact).format(v)
      : !simulation && v >= 60 ? `${+(v / 60).toFixed(1)}m` : `${+v.toFixed(1)}s`;
    const label = (px: number, py: number, text: string, align = 'middle') =>
      `<text x="${px}" y="${py}" text-anchor="${align}">${text}</text>`;
    let markup = '';
    for (let i = 0; i <= 3; i++) {
      const value = i * ceiling / 3;
      markup += `<path d="M${left} ${y(value)}H${right}" stroke="var(--line)" opacity="${i ? .55 : 1}"/>`;
      markup += label(left - 6, y(value) + 4, format(value), 'end');
    }
    const stride = small && stages > (simulation ? 9 : 6) ? (stages === 12 ? 2 : 3) : 1;
    for (let i = 0; i <= stages; i++) {
      if (i !== stages && i % stride) continue;
      markup += label(x(i), bottom + 18, String(i));
    }

    // Keep the shared progress marker while waiting for both robots to finish.
    const common = Math.min(...progress);
    const [full, skim] = values.map(row => row[common]);
    difference.hidden = full === 0 || (!simulation && common < stages);
    difference.textContent = difference.hidden ? '' : simulation
      ? `${formatReplayDelta(full, skim)} at step ${common}`
      : formatReplaySummary(full, skim, fullSeconds, skimSeconds);
    if (!simulation && full > 0) {
      markup += `<path d="M${x(common)} ${y(full)}V${y(skim)}" stroke="var(--muted)" stroke-dasharray="3 3"/>`;
    }

    const ends = values.map((row, i) => {
      const { color } = runs[i];
      const end = progress[i];
      const points = row.slice(0, end + 1).map((value, j) => ({ x: x(j), y: y(value) }));
      const path = curve(points);
      const wash = `${panelId}-wash-${i}`;
      markup += `<defs><linearGradient id="${wash}" x2="0" y2="1"><stop stop-color="${color}" stop-opacity=".1"/><stop offset="1" stop-color="${color}" stop-opacity="0"/></linearGradient></defs>
        <path d="${path}V${bottom}H${left}Z" fill="url(#${wash})"/>
        <path d="${path}" stroke="${color}" stroke-width="2.6" fill="none" stroke-linecap="round"/>`;
      if (common && common < end) markup += `<circle cx="${x(common)}" cy="${y(row[common])}" r="3" fill="var(--tile)" stroke="${color}" stroke-width="2"/>`;
      const labelWidth = small ? 120 : 144;
      const alignRight = points[end].x > right - labelWidth;
      return { ...points[end], text: `${replayMethods[i].name}  ${format(row[end])}`, color, labelWidth, alignRight };
    });

    // Keep labels outside both curves when endpoints or shared progress marks are close.
    const labels = ends.map((p, i) => {
      const other = y(values[1 - i][common]);
      if (p.x > ends[1 - i].x || p.y <= other) return p.y - 11;
      // At the right edge the label extends back over the rising curve.
      if (simulation && p.alignRight) {
        const start = Math.max(0, Math.floor((p.x - p.labelWidth - left) * stages / (right - left)));
        return Math.min(bottom - 5, y(values[i][start]) + 18);
      }
      // On narrow charts the label spans more of the rising curve.
      if (p.alignRight && p.y + 20 < bottom) return Math.min(p.y + (small ? 36 : 27), bottom - 4);
      return p.y + 20 < bottom ? p.y + 17 : other - 11;
    });
    const lower = ends[1].y >= ends[0].y ? 1 : 0;
    if (Math.abs(ends[0].x - ends[1].x) < 160 && Math.abs(labels[0] - labels[1]) < 17) {
      labels[1 - lower] = Math.max(12, labels[lower] - 17);
      labels[lower] = Math.max(labels[lower], labels[1 - lower] + 17);
    }
    ends.forEach((p, i) => {
      const { alignRight } = p;
      markup += `<circle cx="${p.x}" cy="${p.y}" r="4.5" fill="${p.color}" stroke="var(--tile)" stroke-width="1.5"/>
        <g fill="${p.color}" font-weight="650">${label(p.x + (alignRight ? -5 : 5), labels[i], p.text, alignRight ? 'end' : 'start')}</g>`;
    });
    svg.innerHTML = markup;
    svg.setAttribute('aria-label', `${logMetrics[metric]} · ${ends.map(p => p.text).join(', ')}`);
  }

  buttons.forEach(button => button.addEventListener('click', () => {
    metric = button.dataset.logMetric as LogMetric;
    buttons.forEach(item => item.setAttribute('aria-pressed', String(item === button)));
    draw();
  }));
  new ResizeObserver(draw).observe(svg);
  return (next: number[]) => {
    if (next.every((value, i) => value === progress[i])) return;
    progress = next;
    draw();
  };
}
