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
assert.ok(existsSync('assets/figure1-overview.png'), 'Missing paper teaser');
const script = readFileSync('site-content/content.js', 'utf8');
assert.match(script, /title: "Simulation"/);
assert.doesNotMatch(script, /Simulation overall|actions completed|data-video-state/);
assert.doesNotMatch(script, /Long-horizon LIBERO-10/);
assert.doesNotMatch(script, /Paired replay logs|Ten selected successful|simulation-log-cards/i);
const simulations = ['libero', 'libero-mug', 'libero-bowl', 'libero-stove', 'libero-basket',
  'robocasa-fridge', 'robocasa-egg', 'robocasa-scrub', 'robocasa-toast', 'robocasa'];
let simulationRequests = 0;
for (const replay of simulations) {
  const base = `assets/replays/${replay}/`;
  for (const file of ['episode.json', 'frame-map.json', 'memory.json', 'full.mp4', 'nc_new.mp4', 'cover.webp', 'nc-cover.webp']) {
    assert.ok(existsSync(base + file), `Missing ${replay} replay asset ${file}`);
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
assert.equal(simulationRequests, 663);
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
assert.match(script, /9 \/ 12 → 10 \/ 12 objects placed/);
for (const asset of ['rank-0.jpg', 'rank-1.jpg', 'rank-2.jpg', 'rank-3.jpg', 'rank-4.jpg',
  'focus.jpg', 'now.jpg', 'late.jpg', 'end.webm']) {
  assert.ok(existsSync('assets/method-robot/' + asset), `Missing Method example asset ${asset}`);
}
assert.doesNotMatch(script, /Twenty screenshots from one LIBERO task appear in pixel frames/);
assert.match(script, /assets\/figure1-overview\.png/);
assert.doesNotMatch(script, /context-compose|compose-replay/);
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
for (const stage of ['marker', 'tissue', 'laptop', 'pens']) {
  const replay = 'robot-desk-' + stage;
  assert.ok(script.includes(replay), `Missing desk replay ${stage}`);
  for (const file of ['skim.mp4', 'full.mp4', 'cover.webp', 'full-cover.webp']) {
    assert.ok(existsSync(`assets/replays/${replay}/${file}`), `Missing ${replay} asset ${file}`);
  }
}
const yam = JSON.parse(readFileSync('src/yam-log.json', 'utf8'));
assert.deepEqual(yam.map(log => [log.trial, log.run.requests, log.gaps.length]), [[2, 29, 8], [6, 49, 17]]);
for (const { cuts, run, gaps } of yam) {
  assert.equal(cuts.length, 4);
  assert.equal(cuts[0], 0);
  assert.ok(cuts.every((cut, i) => i === 0 || cut > cuts[i - 1]));
  assert.equal(run.input + run.output, run.total);
  assert.equal(run.total - run.cached, run.uncachedPlusOutput);
  assert.ok(Math.abs(gaps.reduce((sum, gap) => sum + gap.still, 0) - run.idle) < 0.01);
  gaps.forEach(({ end, seconds, still, from, to }, i) => {
    assert.match(from, /^[a-z_]+$/);
    assert.match(to, /^[a-z_]+$/);
    assert.ok(still >= 0 && still <= seconds + 0.02);
    assert.ok(seconds > 0 && end <= cuts.at(-1) && end - seconds >= (gaps[i - 1]?.end ?? 0));
  });
}
for (const replay of ['robot-yam-double-bottle', 'robot-yam-coca-cola', 'robot-yam-home']) {
  assert.ok(script.includes(replay));
  for (const file of ['skim.mp4', 'full.mp4', 'cover.webp', 'full-cover.webp']) {
    const size = statSync(`assets/replays/${replay}/${file}`).size;
    assert.ok(size > 0 && size < 100 * 1024 ** 2);
  }
}
assert.match(script, /role="tablist" aria-label="Experiment recordings"/);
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
assert.match(script, /href="#glance">Abstraction</);
assert.match(script, /id="citation"/);
assert.doesNotMatch(script, /At a Glance|id="conclusion"/i);
for (const section of ['glance', 'method', 'experiments', 'context', 'results']) {
  assert.ok(script.includes(`id="${section}"`), `Missing section #${section}`);
}
console.log('Verified the static intro, content assets and migrated sections.');
