import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';

const html = readFileSync('index.html', 'utf8');
assert.match(html, /class="h-sub">Adaptive Context Management for Robot-Use Agents in Long-Horizon Manipulation</);
assert.match(html, /<section class="intro" id="intro"/);
assert.deepEqual([...html.matchAll(/<p class="caption" data-a="([^"]+)" data-b="([^"]+)">(.+?)<\/p>/g)]
  .map(([, start, end, copy]) => [start, end, copy.replace(/<\/?em>/g, '')]), [
  ['0', '0.13', 'At each step, the agent receives the full interaction history.'],
  ['0.15', '0.28', 'Image, text, action, and memory.<br>The context grows.'],
  ['0.405', '0.53', 'SKIM scores records within each modality,'],
  ['0.545', '0.665', 'then selects key records for the next action.'],
]);
assert.match(html, /<div id="app">\s*<section [^>]*id="overview"/);
assert.doesNotMatch(html, /<section class="next"/);
assert.deepEqual(readdirSync('site-content').sort(), ['content.css', 'content.js']);
for (const file of ['content.css', 'content.js']) {
  assert.ok(html.includes('./site-content/' + file), `Missing entry for ${file}`);
  assert.doesNotMatch(readFileSync('site-content/' + file, 'utf8'), /private-replay|data-wall-record/);
}
for (const asset of ['history.json', 'history_images.jpg', 'history_kept.jpg']) {
  assert.ok(existsSync('assets/' + asset), `Missing intro asset ${asset}`);
}
assert.ok(existsSync('assets/method-source/slides/slide1.xml'), 'Missing source PowerPoint slide XML');
assert.ok(existsSync('assets/method-source/slides/_rels/slide1.xml.rels'), 'Missing slide relationships');
assert.ok(existsSync('assets/method-source/charts/chart1.xml'), 'Missing token chart data');
assert.ok(existsSync('assets/method-source/charts/chart2.xml'), 'Missing latency chart data');
const script = readFileSync('site-content/content.js', 'utf8');
assert.match(script, /title: "Simulation"/);
assert.doesNotMatch(script, /Simulation overall|data-video-state/);
assert.match(script, /steps completed/);
assert.doesNotMatch(script, /Robot actions completed|data-action-count|stroke-dasharray="4 4"/);
assert.doesNotMatch(script, /Long-horizon LIBERO-10/);
assert.doesNotMatch(script, /Paired replay logs|Ten selected successful|simulation-log-cards/i);
const simulationCases = JSON.parse(readFileSync('assets/replays/cases.json', 'utf8'));
const simulations = Object.keys(simulationCases);
assert.equal(simulations.length, 10);
for (const replay of ['libero-stove', 'libero-basket', 'robocasa-egg', 'robocasa']) {
  const legacyVideos = readdirSync(`assets/replays/${replay}`).filter(file => file.endsWith('.mp4'));
  assert.deepEqual(legacyVideos, [], `Legacy simulation videos remain in ${replay}`);
}
let simulationRequests = 0;
for (const replay of simulations) {
  const base = `assets/replays/${replay}/`;
  for (const file of ['episode.json', 'frame-map.json', 'memory.json', 'full.mp4', 'nc_new.mp4', 'cover.webp', 'nc-cover.webp']) {
    assert.ok(existsSync(base + file), `Missing ${replay} replay asset ${file}`);
  }
  const { label, chapters } = simulationCases[replay];
  assert.ok(label.length > 0, 'Missing recording label ' + replay);
  for (const time of chapters) {
    assert.ok(existsSync(`${base}frame-${time}.jpg`), `Missing ${replay} chapter frame at ${time}`);
  }
  const episode = JSON.parse(readFileSync(base + 'episode.json', 'utf8'));
  const maps = JSON.parse(readFileSync(base + 'frame-map.json', 'utf8'));
  const memories = JSON.parse(readFileSync(base + 'memory.json', 'utf8'));
  assert.deepEqual(episode.runs.map(run => run.mode), ['full', 'nc_new']);
  for (const run of episode.runs) {
    const map = maps[run.mode];
    const memory = memories[run.mode];
    assert.equal(run.success, true);
    assert.ok(run.duration > 0 && run.elapsed > 0);
    assert.equal(map.endFrames.length, run.steps + 1);
    assert.equal(map.endFrames[0], 0);
    assert.ok(map.fps > 0 && map.endFrames.at(-1) > 0);
    assert.ok(['action-frames', 'estimated'].includes(map.alignment));
    assert.ok(map.method.length > 0);
    map.endFrames.forEach((frame, index) => {
      assert.ok(Number.isInteger(frame) && frame >= 0);
      if (index) assert.ok(frame >= map.endFrames[index - 1]);
    });
    assert.ok(memory.steps.length > 0 && memory.steps.length <= 12);
    for (const step of memory.steps) {
      assert.ok(step >= 0 && step <= run.steps);
      assert.ok(existsSync(`${base}${run.mode}-obs-${step}.jpg`));
    }
    assert.equal(memory.requests.length, run.requests.length);
    memory.requests.forEach(row => {
      assert.equal(row.states.length, memory.steps.length);
      assert.ok(row.states.every(state => ['pending', 'kept', 'dropped'].includes(state)));
      assert.ok(row.images >= 0 && row.images <= row.candidates);
    });
    run.requests.forEach((request, index) => {
      assert.ok(request.step === null || Number.isInteger(request.step) && request.step >= 0 && request.step <= run.steps);
      assert.ok((request.step ?? 0) >= (run.requests[index - 1]?.step ?? 0));
      for (const key of ['input', 'cached', 'output', 'latency']) {
        assert.ok(Number.isFinite(request[key]) && request[key] >= 0, `${replay} ${key} usage`);
      }
      assert.ok(request.cached <= request.input);
    });
    simulationRequests += run.requests.length;
  }
}
assert.equal(simulationRequests, 478);
assert.ok(existsSync('assets/replays/real-robot/cover.webp'));
assert.match(script, /data-film-chapter/);
assert.deepEqual([...script.matchAll(/\{ at: ([\d.]+), label: "(\w+)" \}/g)].map(([, at, name]) => [Number(at), name]),
  [[0, 'History'], [17.3, 'Score'], [30.1, 'Select'], [40.9, 'Render']]);
assert.deepEqual([...script.matchAll(/data-film-jump="(\w+)"/g)].map(match => match[1]), ['Score', 'Select', 'Render']);
assert.equal(movieSeconds('assets/method-robot/method-animation.mp4'), 53);
assert.doesNotMatch(script, /mf-guide-row|data-mf-explore|data-method-process/);
for (const file of ['method-animation.mp4', 'method-poster.jpg']) {
  const asset = 'assets/method-robot/' + file;
  assert.ok(script.includes(asset) && statSync(asset).size > 0, 'Missing animation asset ' + asset);
}
assert.doesNotMatch(script, /Twenty screenshots from one LIBERO task appear in pixel frames/);
assert.doesNotMatch(script, /context-compose|compose-replay/);
assert.match(script, /method-figure/);
assert.ok(existsSync('assets/method-source/theme/theme1.xml'));
assert.ok(existsSync('assets/method-source/presentation.xml'));
const methodSlide = readFileSync('assets/method-source/slides/slide1.xml', 'utf8');
assert.ok(methodSlide.includes('<a:t>55.8</a:t>'), 'Expected 55.8% latency reduction in At a Glance');
const methodLinks = readFileSync('assets/method-source/slides/_rels/slide1.xml.rels', 'utf8');
for (const [, file] of methodLinks.matchAll(/Target="\.\.\/((?:media|charts)\/[^"]+)"/g)) {
  assert.ok(existsSync('assets/method-source/' + file), 'Missing slide resource ' + file);
}
assert.equal((methodSlide.match(/prst="isometricRightUp"/g) || []).length, 32);
assert.match(script, /isometricRightUp/);
assert.match(script, /data-figure-play/);
assert.match(script, /data-figure-expand/);
assert.match(script, /Playback position in seconds/);
assert.match(script, /data-swoosh/);
assert.doesNotMatch(script, /figure1-overview\.png/);
assert.doesNotMatch(script, /paper-teaser/);
for (const asset of ['nc.mp4', 'full.mp4', 'nc.jpg', 'full-cover.webp', 'grasp.jpg', 'place.jpg', 'request-log.json']) {
  assert.ok(existsSync(`assets/replays/real-robot/${asset}`), `Missing real-robot replay asset ${asset}`);
}
for (const replay of ['robot-blue-bowl', 'robot-blue-package', 'robot-biscuit', 'robot-bottle', 'robot-sponge', 'robot-pink-plate']) {
  const base = `assets/replays/${replay}/`;
  const log = JSON.parse(readFileSync(base + 'request-log.json', 'utf8'));
  assert.ok(existsSync(base + 'cover.webp'), `Missing first-frame cover for ${replay}`);
  for (const [mode, run] of Object.entries(log.runs)) {
    assert.ok(existsSync(base + mode + '.mp4'), `Missing ${replay} ${mode} video`);
    if (mode === 'full') assert.ok(existsSync(base + 'full-cover.webp'));
    assert.ok(run.duration > 0);
    assert.deepEqual(run.cuts, []);
    assert.equal(run.points[0].time, 0);
    assert.ok(Math.abs(run.sourceRange[1] - run.sourceRange[0] - run.duration) < 0.04);
    run.points.forEach((point, index) => {
      assert.ok(point.time >= 0 && point.time <= run.duration);
      if (index) {
        for (const key of ['time', 'requests', 'input', 'cached', 'latency']) {
          assert.ok(point[key] >= run.points[index - 1][key], `Non-monotonic ${replay} ${mode} ${key}`);
        }
      }
    });
  }
}
// FFmpeg writes a fast-start MP4. Check its movie header so an old encode
// cannot silently pass validation after only the playback rate has changed.
function movieSeconds(path) {
  const data = readFileSync(path);
  const header = data.indexOf('mvhd');
  assert.ok(header > 0 && header < data.indexOf('mdat'), 'Missing fast-start movie header in ' + path);
  const version = data[header + 4];
  assert.ok(version === 0 || version === 1, 'Invalid movie header in ' + path);
  const timescale = data.readUInt32BE(header + (version === 1 ? 24 : 16));
  const duration = version === 1 ? Number(data.readBigUInt64BE(header + 28)) : data.readUInt32BE(header + 20);
  return duration / timescale;
}

for (const { id } of JSON.parse(readFileSync('assets/realtime/cases.json', 'utf8'))) {
  for (const side of ['full', 'nc']) {
    const file = `assets/realtime/${id}/${side}-uniform.mp4`;
    assert.equal(movieSeconds(file), 10, `Expected a 10-second simulation replay in ${file}`);
  }
}

// Every published task uses the metadata and request logs shipped with its recordings.
const maxPlaybackSeconds = 60;
for (const task of ['handoff','packing','desktop','bottles']) {
  const base = 'assets/replays/complete/' + task + '/';
  const { title, seconds, rate } = JSON.parse(readFileSync(base + 'recording.json', 'utf8'));
  assert.ok(script.includes(title), 'Missing task ' + task);
  assert.equal(seconds.length, 2);
  assert.equal(rate, Math.ceil(Math.max(...seconds) / maxPlaybackSeconds));
  for (const [i, file] of ['skim.mp4', 'full.mp4'].entries()) {
    const duration = movieSeconds(base + file);
    assert.ok(duration > 0 && duration <= maxPlaybackSeconds, `${task}/${file} lasts ${duration}s`);
    assert.ok(Math.abs(duration - seconds[i] / rate) < .05, `${task}/${file} does not match the camera timeline`);
  }
  for (const file of ['skim.mp4','full.mp4','cover.webp','full-cover.webp']) {
    const size = statSync(base + file).size;
    assert.ok(size > 0 && size < 100 * 1024 ** 2, base + file);
  }
  const logs = JSON.parse(readFileSync(base + 'request-log.json', 'utf8'));
  assert.equal(logs.length, 2);
  if (task === 'desktop' || task === 'bottles') {
    const expected = task === 'desktop' ? [[112, 3627364, 2595072, 2], [101, 8470102, 8312832, 1]]
      : [[29, 770894, 663168, 0], [49, 2198196, 2097664, 0]];
    assert.deepEqual(logs.map(({ points, missingUsageRequests }) =>
      [points.length, points.at(-1).input, points.at(-1).cached, missingUsageRequests]), expected);
  }
  logs.forEach(({duration, points, missingUsageRequests}, i) => {
    assert.equal(duration, seconds[i]);
    assert.ok(points.length && missingUsageRequests >= 0);
    points.forEach((point, j) => {
      assert.equal(point.requests, j + 1);
      assert.ok(point.time >= 0 && point.time <= duration);
      for (const key of ['time','input','cached','latency']) {
        assert.ok(point[key] >= (points[j-1]?.[key] ?? 0), task + ' ' + key);
      }
    });
  });
}
assert.match(script, /class="simulation-picker"[\s\S]*data-simulation="benchmark"[\s\S]*data-simulation="paradigm"[\s\S]*id="simulation-instruction"/);
assert.doesNotMatch(script, /data-simulation="task"|<select [^>]*id="simulation-task"/);
assert.match(script, /<strong>Input tokens<\/strong>\s*<span data-final hidden><\/span>/);
assert.match(script, /class="real-replay-videos experiment-media realtime-pair"[\s\S]*data-request-now[\s\S]*class="replay-scrub"[\s\S]*id="simulation-time"[\s\S]*class="realtime-meter"/);
assert.doesNotMatch(script, /data-now|data-times|data-(full|skim)-requests|realtime-sync-note|Episode playback|How sync works|\(synced\)/);
assert.doesNotMatch(script, /experiment-playlist|data-playlist-position|data-playlist-scroll/);
assert.doesNotMatch(script, /step-by-step replay|replay-sim-pair/);  // the two step-by-step sim replays were removed (2026-12-17)
assert.match(script, /robot: "AGIBOT G2"/);
assert.match(script, /class="recording-speed"/);
assert.match(script, /role="tabpanel"/);
assert.match(script, /id="context" hidden/);
assert.match(script, /class="button replay-play"/);
assert.match(script, /class="robot-plot-head"[\s\S]*<strong>\$\{\w+\.input\}<\/strong>/);
assert.match(script, /data-difference hidden/);
assert.match(script, /objects handled/);
assert.doesNotMatch(script, /Full run /);
assert.doesNotMatch(script, /data-request-replay|class="method-scroll"/);
assert.match(script, /\["Full",\s*0\],\s*\["Early",/);
assert.match(script, /<h2 id="method-title">Method<\/h2>/);
assert.match(script, /<h2 id="experiments-title">Experiments<\/h2>/);
assert.match(script, /<dl class="evaluation-metrics">[\s\S]*Success Rate[\s\S]*Input Tokens[\s\S]*Wall-Clock Latency[\s\S]*<\/dl>/);
assert.match(script, /id: "table-1",\s*title: "Simulation"[\s\S]*id: "figure-5",\s*title: "Real World"/);
assert.match(script, /class="result-summary"[\s\S]*<details class="result-details">\s*<summary>.*Show table.*<\/summary>\s*<div class="result-tabs"[^>]*role="tablist"[\s\S]*role="tabpanel"/);
assert.match(script, /id="simulation-tasks"[\s\S]*id="simulation-realtime"[\s\S]*id="robot-tasks"[\s\S]*class="robot-workspace"/);
assert.equal(script.match(/<p class="experiment-analysis">/g)?.length, 2);
assert.doesNotMatch(script, /Optional: tabletop action walkthrough|id="tabletop-canvas"/);
assert.doesNotMatch(script, /<details class="replay-more"|<summary[^>]*>View request data/);
assert.doesNotMatch(script, /Play both runs|Play both from start|Play both from cue|Compare with Full History/);
assert.doesNotMatch(script, /task-library|stage-stacks|stage-ring|stage-viewer/);
assert.match(script, /class="wordmark" href="#top"/);
assert.doesNotMatch(script, /content-nav|motion-toggle|Pause motion/);
const resources = html.match(/<div class="links"[^>]*>[\s\S]*?<\/div>/)?.[0];
assert.ok(resources, 'Missing paper resources');
assert.doesNotMatch(resources, /At a Glance|Coming Soon/);
const resourceLabel = markup => {
  assert.match(markup, /<svg aria-hidden="true"/);
  return markup.replace(/<[^>]+>/g, '').trim();
};
const paperUrl = 'https://arxiv.org/abs/2612.39037';
assert.deepEqual([...resources.matchAll(/<a\b[^>]*\bhref="([^"]+)"[^>]*>([\s\S]*?)<\/a>/g)]
  .map(([, href, markup]) => [href, resourceLabel(markup)]), [
    [paperUrl, 'Paper'],
    ['https://github.com/RLinf/RPent/tree/dev/rpent-skim', 'Code'],
    ['https://www.bilibili.com/video/BV1GR1ZzDE3k/', 'Bilibili'],
    ['https://www.youtube.com/watch?v=Pm2c-bnB4OU', 'YouTube'],
    ['#citation', 'BibTeX'],
  ]);
assert.doesNotMatch(resources, /<button\b[^>]*disabled/);
const contents = html.match(/<nav class="section-nav"[\s\S]*?<\/nav>/)?.[0];
assert.ok(contents, 'Missing section navigation');
const targets = [...contents.matchAll(/<a\b[^>]*\bhref="#([^"]+)"/g)].map(match => match[1]);
assert.deepEqual(targets, [
  'paper', 'overview', 'paper-abstract', 'glance', 'method',
  'experiments', 'results', 'simulation-tasks', 'robot-tasks', 'citation',
]);
assert.match(contents, /aria-expanded="false" aria-controls="section-links"/);
const overview = html.match(/<section [^>]*id="overview"[\s\S]*?<\/section>\s*<\/section>/)?.[0];
assert.ok(overview, 'Missing Overview');
assert.match(overview, /id="overview-title"[\s\S]*<video [^>]*id="overview-video"[^>]*controls[^>]*>[\s\S]*<section id="paper-abstract"[\s\S]*<h3 id="abstract-title">Abstract<\/h3>/);
assert.ok(overview.includes('poster="./assets/skim-poster.webp"') && existsSync('assets/skim-poster.webp'));
assert.match(overview, /src="\.\/assets\/skim\.mp4(?:\?v=[a-f0-9]{12})?"/);
assert.ok(movieSeconds('assets/skim.mp4') > 0);
assert.match(overview, /id="paper-abstract-text"[\s\S]*<section id="glance"[\s\S]*<h3 id="glance-title">At a Glance<\/h3>/);
const [abstract, glance] = overview.split('<section id="glance"');
assert.equal(abstract.match(/<p\b/g)?.length, 1);
assert.match(abstract.replace(/<[^>]+>/g, '').replace(/\s+/g, ' '),
  /53\.0%.*24\.4%.*8\.3 percentage points.*58\.3% to 71\.7%.*73\.0%.*55\.0%/);
assert.deepEqual([...abstract.matchAll(/<strong class="metric">([^<]+)<\/strong>/g)].map(m => m[1]),
  ['53.0%', '24.4%', '8.3', '58.3%', '71.7%', '73.0%', '55.0%']);
assert.equal(glance.match(/<p>/g)?.length, 2);
assert.match(glance, /data-figure-selection="Early"[^>]*>2 of 33<\/button>/);
assert.match(glance, /data-figure-selection="Late"[^>]*>4 of 123<\/button>/);
assert.doesNotMatch(overview, /<(details|summary)\b/);
for (const id of targets) {
  assert.ok((html + script).includes(`id="${id}"`), `Missing navigation target #${id}`);
}
assert.match(script, /id="citation"[\s\S]*aria-controls="bibtex"/);
const bibtex = script.match(/<code id="bibtex">([\s\S]*?)<\/code>/)?.[1]
  .replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').replace(/\s*=\s*/g, '=');
assert.ok(bibtex?.startsWith('@misc{rao2026selectioncompressionadaptivecontext,'));
assert.ok(bibtex.includes('eprint={2612.39037}') && bibtex.includes('url={' + paperUrl + '}'));
const authors = [...html.matchAll(/class="author-name"><a [^>]+>([^<]+)<\/a>/g)].map(match => match[1]);
assert.equal(bibtex.match(/author=\{([^}]+)\}/)?.[1], authors.join(' and '));
assert.doesNotMatch(script, /id="conclusion"/i);
for (const section of ['method', 'experiments', 'context', 'results']) {
  assert.ok(script.includes(`id="${section}"`), `Missing section #${section}`);
}
console.log('Verified the static intro, content assets and migrated sections.');
