import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';

const html = readFileSync('index.html', 'utf8');
assert.match(html, /<section class="intro" id="intro"/);
assert.match(html, /<div id="app"><\/div>/);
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
assert.doesNotMatch(script, /Simulation overall|actions completed|data-video-state/);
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
  assert.ok(script.includes(label), 'Missing playlist entry ' + replay);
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
assert.match(script, /data-method-process/);
assert.match(script, /data-method-step/);
assert.match(script, /stable prefix|Stable prefix/);
assert.match(script, /real-robot visual example/i);
assert.match(script, /Task relevance/);
assert.match(script, /Novelty/);
assert.match(script, /Cumulative coverage/);
assert.match(script, /Image modality/);
assert.match(script, /share of score total/);
assert.match(script, /coverage-description/);
assert.match(script, /same coverage rule separately to each modality/);
assert.match(script, /data-method-coverage/);
assert.match(script, /Frame scores illustrate the selection rule/);
assert.match(script, /data-method-visual="3" aria-label="Next request composition"/);
assert.doesNotMatch(script, /data-method-visual="4"|method-repeat-layout|method-policy-chart/);
for (const asset of ['rank-0.jpg', 'rank-1.jpg', 'rank-2.jpg', 'rank-3.jpg', 'rank-4.jpg',
  'focus.jpg', 'now.jpg']) {
  assert.ok(existsSync('assets/method-robot/' + asset), `Missing Method example asset ${asset}`);
}
assert.doesNotMatch(script, /Twenty screenshots from one LIBERO task appear in pixel frames/);
assert.doesNotMatch(script, /context-compose|compose-replay/);
assert.match(script, /method-figure/);
assert.ok(existsSync('assets/method-source/theme/theme1.xml'));
assert.ok(existsSync('assets/method-source/presentation.xml'));
const methodSlide = readFileSync('assets/method-source/slides/slide1.xml', 'utf8');
const methodLinks = readFileSync('assets/method-source/slides/_rels/slide1.xml.rels', 'utf8');
for (const [, file] of methodLinks.matchAll(/Target="\.\.\/((?:media|charts)\/[^"]+)"/g)) {
  assert.ok(existsSync('assets/method-source/' + file), 'Missing slide resource ' + file);
}
assert.equal((methodSlide.match(/prst="isometricRightUp"/g) || []).length, 32);
assert.match(script, /isometricRightUp/);
assert.match(script, /data-figure-play/);
assert.match(script, /data-figure-expand/);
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
assert.match(script, /role="tablist" aria-label="Experiment recordings"/);
assert.match(script, /class="experiment-playlist" aria-label="Recording playlist"/);
assert.match(script, /data-playlist-position/);
assert.match(script, /class="pixel-vessels replay-sim-pair"/);
assert.match(script, /<p data-instruction><\/p>/);
assert.match(script, /class="recording-speed"/);
assert.match(script, /role="tabpanel"/);
assert.match(script, /id="context" hidden/);
assert.match(script, /class="button replay-play"/);
assert.match(script, /class="replay-log-plot"/);
assert.match(script, /data-request-replay/);
assert.doesNotMatch(script, /Optional: tabletop action walkthrough|id="tabletop-canvas"/);
assert.match(script, /class="replay-information-dialog"/);
assert.match(script, />More information<\/button>/);
assert.doesNotMatch(script, /<details class="replay-more"|<summary[^>]*>View request data/);
assert.doesNotMatch(script, /Play both runs|Play both from start|Play both from cue|Compare with Full History/);
assert.doesNotMatch(script, /task-library|stage-stacks|stage-ring|stage-viewer/);
assert.match(script, /class="wordmark" href="#top"/);
assert.doesNotMatch(script, /aria-label="Project sections"/);
assert.match(script, /id="citation"/);
assert.doesNotMatch(script, /At a Glance|id="conclusion"/i);
for (const section of ['glance', 'method', 'experiments', 'context', 'results']) {
  assert.ok(script.includes(`id="${section}"`), `Missing section #${section}`);
}
console.log('Verified the static intro, content assets and migrated sections.');
