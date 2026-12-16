export const logMetrics = {
  input: 'Input tokens',
  cached: 'Cached tokens',
  latency: 'Request Latency',
} as const;

export type LogMetric = keyof typeof logMetrics;
export type LogUsage = Record<LogMetric, number | null>;
export type LogPoint = Record<LogMetric, number> & { time: number; requests: number };
export const replayMethods = [
  { name: 'Full History', color: 'var(--full)' },
  { name: 'SKIM', color: 'var(--skim)' },
] as const;

const empty: LogPoint = { time: 0, requests: 0, input: 0, cached: 0, latency: 0 };
export function clock(time: number, tenths = false) {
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

export function lastPoint(points: LogPoint[], time: number) {
  for (let i = points.length - 1; i >= 0; i--) {
    if (points[i].time <= time + .001) return points[i];
  }
  return empty;
}
