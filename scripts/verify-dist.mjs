import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';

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
const script = readFileSync('site-content/content.js', 'utf8');
for (const section of ['glance', 'memory-flow', 'method', 'task-library', 'experiments', 'context', 'results', 'conclusion']) {
  assert.ok(script.includes(`id="${section}"`), `Missing section #${section}`);
}
console.log('Verified the static intro, content assets and migrated sections.');
