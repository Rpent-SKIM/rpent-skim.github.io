import { build } from 'esbuild';
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const repo = fileURLToPath(new URL('../', import.meta.url));
const target = resolve(process.argv[2] || resolve(repo, '../SKIM-Method-Replica.html'));
const mediaDir = resolve(repo, 'assets/method-robot');
const files = ['method-animation.mp4', 'method-poster.jpg', 'method-seek.jpg', 'now.jpg', 'focus.jpg',
  ...Array.from({length: 5}, (_, n) => 'rank-' + n + '.jpg')];
const media = Object.fromEntries(files.map(name => {
  const mime = name.endsWith('.mp4') ? 'video/mp4' : 'image/jpeg';
  return ['./assets/method-robot/' + name, 'data:' + mime + ';base64,' + readFileSync(resolve(mediaDir, name)).toString('base64')];
}));
const entry = `import { methodFilmMarkup, mountMethodFilm } from './src/method-film';
const root = document.querySelector('#app');
root.insertAdjacentHTML('beforeend', methodFilmMarkup);
const media = JSON.parse(document.querySelector('#offline-media').textContent);
for(const el of root.querySelectorAll('[src], [poster]')) {
  for(const attr of ['src', 'poster']) {
    if (!el.hasAttribute(attr)) continue;
    const uri = media[el.getAttribute(attr)];
    if (!uri) throw new Error('Missing embedded asset ' + el.getAttribute(attr));
    if (uri.startsWith('data:video/')) {
      const bytes = Uint8Array.from(atob(uri.split(',')[1]), c => c.charCodeAt(0));
      el.setAttribute(attr, URL.createObjectURL(new Blob([bytes], {type: 'video/mp4'})));
    } else el.setAttribute(attr, uri);
  }
}
mountMethodFilm(root);
document.querySelector('#offline-media').remove();`;
const result = await build({
  stdin: {contents: entry, resolveDir: repo, sourcefile: 'method-preview.ts', loader: 'ts'},
  bundle: true, minify: true, write: false, outdir: '/preview-output', format: 'iife', target: 'es2022',
});
const css = result.outputFiles.find(f => f.path.endsWith('.css')).text;
const js = result.outputFiles.find(f => f.path.endsWith('.js')).text;
const style = `
:root {
  color-scheme:light;
  --sheet:#f5f7f8;--wash:#eaf0f3;--navy:#1d3340;--copy:#364956;--ocean:#15516c;
  --jade:#3d6e62;--lagoon:#215f65;--rule:#d0dde3;--blend:linear-gradient(110deg,var(--ocean),var(--jade));
  --shadow:0 8px 28px #19384e08,0 1px 3px #19384e05;
  --mono:ui-monospace,Consolas,monospace;--body:"Segoe UI","Microsoft YaHei",system-ui,sans-serif;
  --ink:var(--navy);--muted:#526775;--signal:var(--lagoon);--selected:#e1f0ed;--deep:var(--wash);--line:var(--rule);
}
*{box-sizing:border-box}html,body{margin:0;background:var(--sheet);color:var(--ink);font-family:var(--body)}
body{padding:clamp(18px,3vw,40px) max(16px,calc((100% - 1120px)/2))}
button,input,select{font:inherit}button{cursor:pointer}
.offline-head{display:flex;justify-content:space-between;align-items:center;gap:16px;margin-bottom:26px}
.offline-head a{color:var(--signal);text-decoration:none;font-size:22px;font-weight:700;letter-spacing:-.7px}
.offline-head span{font:11px var(--mono);letter-spacing:.11em;color:var(--muted)}
.eyebrow{font:500 11px var(--mono);letter-spacing:.2em;color:var(--signal);margin:0 0 12px}
h1{font-size:clamp(28px,4vw,48px);font-weight:650;line-height:1.1;letter-spacing:-.04em;margin:0}
.intro{font-size:14px;line-height:1.6;color:var(--muted);margin:12px 0 24px}
h3{margin:0}h1 em{font-style:normal;color:var(--signal)}
.offline-note{font-size:12px;color:var(--muted);line-height:1.7;margin:16px 0 0}
.offline-note span{float:right}
@media(max-width:600px){.offline-head{margin-bottom:24px}.offline-head span{font-size:9px}.intro{font-size:13px}.offline-note span{float:none;display:block}}
`;
writeFileSync(target, `<!doctype html>
<html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>SKIM · Method 原片复刻</title><style>${style}\n${css}</style></head>
<body><header class="offline-head"><a href="#">SKIM<span style="color:#b5533b">.</span></a><span>METHOD / LOCAL PREVIEW</span></header>
<main id="app"><p class="eyebrow">METHOD</p><h1>从完整历史到<em>下一步动作</em></h1>
<p class="intro">完整观看 Method 流程，或点击章节直达关键步骤。点击 Try it 调节评分和覆盖率。</p></main>
<p class="offline-note">原片 00:43.900–01:52.833 · 1920 × 1080 · 60 fps · 无声
<span>拖动进度 / 中英解说 / 逐帧 , . / 2× 放大拖拽</span></p>
<script type="application/json" id="offline-media">${JSON.stringify(media)}</script>
<script>${js.replaceAll('</script', '<\\/script')}</script></body></html>`);
console.log(target + '\n' + (Buffer.byteLength(readFileSync(target)) / 1024 / 1024).toFixed(1) + ' MB · self-contained');
