# Method 动画与交互示例

## 展示方式

网站的 `#method` 区块从 History 播放到 Render，展示四条历史轨道、评分、排序、累计覆盖率、请求组装和缓存复用。

网页视频从原片 43.900 秒开始，移除片头的旧章节标签，截到原片 96.300 秒并将最后一帧延长 0.6 秒。完整上下文显示约 2.5 秒。视频为 1920 × 1080、60 fps，共 3,180 帧，时长 53 秒，无音轨。

## 视频拆解

| 原片时间 | 动画内容 | 网页对应 |
| --- | --- | --- |
| 43.900–57.800 | 标题、双臂任务、历史记录增长、当前观测分离 | History |
| 57.800–61.200 | Image、Text、Action、Memory 四轨候选记录 | History |
| 61.200–74.000 | 放大第三张图、相关性 0.90、新颖性 0.70、取均值 0.80 | Score |
| 74.000–84.800 | 分数柱、降序排序、累计覆盖率、75% 阈值、保留前三张 | Select |
| 84.800–96.300 | 稳定前缀、KV 缓存复用、记忆、按时间排序的历史、完整当前观测 | Render |

原片中的烧录字幕随视频保留。

## 网页适配

- 视频上方的四个章节在桌面和手机上都显示为一行，播放时同步高亮。正文中的 scores、cumulative score coverage 和 stable prefix 分别从 Score、Select 和 Render 开始播放。
- 播放器主体和下方控制栏进入视口后自动播放，离开视口或隐藏页面时暂停。
- 开启减少动态效果或节省流量时不自动播放。选择阶段可开始播放。
- 下方控制栏支持暂停、拖动进度、重播及全屏，与 At a Glance 共用 `src/method-controls.ts`。

## 文件入口

- src/method-film.ts 与 src/method-film.css 负责原片播放和阶段导航。
- assets/method-robot/method-animation.mp4 为四章节网页视频。
- assets/method-robot/method-poster.jpg 取自网页视频 12.4 秒处的 History 画面。
- scripts/preview-method.mjs 从相同组件生成单文件离线预览，内嵌视频和封面。

运行 `node scripts/preview-method.mjs` 可重新生成仓库上一级的 SKIM-Method-Replica.html。该文件约 22 MB，可断网打开，无需开发服务器。网站发布目录仍为原有 site-content 和 assets。

## 验证

`npm run typecheck`、`npm run build` 与 `git diff --check` 通过。
