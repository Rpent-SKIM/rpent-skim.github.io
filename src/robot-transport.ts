import { mountReplayVideoRetry, preciseClock, reducedMotion } from './replay-media';

export const replaySeconds = 25;

// Each pair is pre-accelerated at one speed. Use the longer recording as
// the common clock and keep the shorter recording on its final frame.
export function mountRobotTransport(
  host: HTMLElement,
  onTime: (times: number[]) => void,
  expected: number[],
) {
  const media = host.querySelector<HTMLElement>('.experiment-media')!;
  const videos = [...media.querySelectorAll('video')];
  const play = host.querySelector<HTMLButtonElement>('.replay-play')!;
  const range = host.querySelector<HTMLInputElement>('.replay-scrub input')!;
  const clock = host.querySelector<HTMLOutputElement>('.replay-scrub output')!;
  const error = host.querySelector<HTMLElement>('[data-playback-error]')!;
  const badges = videos.map(video => video.parentElement!.querySelector<HTMLElement>('.clip-end')!);
  const speeds = videos.map(video => video.parentElement!.querySelector<HTMLElement>('.recording-speed')!);
  let durations = videos.map(() => 0);
  let speed = 1;
  let leader = 0;
  let playing = false;
  let resumeAfterSeek = false;
  let autoPlay = true;
  let visible = false;
  let generation = 0;

  // Seeking to the last frame can land a few microseconds before the container ends.
  function atEnd(i: number) {
    return durations[i] > 0 && videos[i].currentTime >= durations[i] - .001;
  }

  function update() {
    const duration = durations[leader];
    const time = Math.min(duration, videos[leader].currentTime);
    // Both overlays and the chart follow one clock even if decoding differs by a frame.
    const times = durations.map(end => Math.min(end, time));
    range.value = String(time / speed);
    clock.value = `${preciseClock(time / speed)} / ${preciseClock(replaySeconds)}`;
    range.setAttribute('aria-valuetext', clock.value);
    const ended = atEnd(leader);
    play.setAttribute('aria-pressed', String(playing));
    play.setAttribute('aria-label', playing ? '暂停' : ended ? '重新播放' : '播放');
    badges.forEach((badge, i) => {
      badge.hidden = !atEnd(i);
      speeds[i].hidden = !badge.hidden;
    });
    onTime(times);
  }

  function pause(resumeWhenVisible = false) {
    autoPlay = resumeWhenVisible;
    generation++;
    playing = resumeAfterSeek = false;
    videos.forEach(video => video.pause());
    update();
  }

  function seek(time: number) {
    videos.forEach((video, i) => { video.currentTime = Math.min(time, durations[i]); });
    update();
  }

  async function start() {
    if (play.disabled || playing || host.hidden) return;
    autoPlay = true;
    if (atEnd(leader)) seek(0);
    error.hidden = true;
    const attempt = ++generation;
    playing = true;
    update();
    try {
      await Promise.all(videos.map((video, i) => atEnd(i) ? undefined : video.play()));
    } catch {
      if (generation !== attempt) return;
      pause();
      error.textContent = 'Playback could not start. Try playing again.';
      error.hidden = false;
    }
  }

  function enable(ready: boolean) {
    play.disabled = range.disabled = !ready;
  }
  function ready() {
    if (videos.some(video => video.readyState < 1 || video.error)) return;
    durations = videos.map(video => video.duration);
    if (expected.some((end, i) => Math.abs(end - durations[i]) >= .05)) {
      error.textContent = 'The recording lengths do not match the timing data.';
      error.hidden = false;
      return;
    }
    leader = durations.indexOf(Math.max(...durations));
    speed = durations[leader] / replaySeconds;
    videos.forEach(video => { video.defaultPlaybackRate = video.playbackRate = speed; });
    range.max = String(replaySeconds);
    enable(true);
    update();
    tryAutoplay();
  }
  videos.forEach((video, i) => {
    video.addEventListener('loadedmetadata', ready);
    video.addEventListener('timeupdate', () => {
      if (!playing || i !== leader || video.seeking) return;
      videos.forEach((other, j) => {
        if (i === j || other.seeking) return;
        const target = Math.min(durations[j], video.currentTime);
        if (target >= durations[j] && !other.paused) other.pause();
        if (Math.abs(other.currentTime - target) > .1 * speed || (target === durations[j] && !atEnd(j))) {
          other.currentTime = target;
        }
      });
      update();
    });
    video.addEventListener('ended', () => {
      if (i === leader && video.ended && playing) pause();
      else update();
    });
  });

  function playInView() {
    const rect = media.getBoundingClientRect();
    if (rect.top < 70 || rect.bottom > innerHeight) media.scrollIntoView({ block: 'start', behavior: 'instant' });
    void start();
  }
  play.addEventListener('click', () => playing ? pause() : playInView());
  range.addEventListener('input', () => {
    const target = range.valueAsNumber;
    if (playing) { pause(); resumeAfterSeek = true; }
    autoPlay = false;
    seek(target * speed);
  });
  range.addEventListener('change', () => {
    if (resumeAfterSeek && !atEnd(leader)) void start();
    resumeAfterSeek = false;
  });

  mountReplayVideoRetry(host, videos, () => { pause(); enable(false); error.hidden = true; });
  function tryAutoplay() {
    if (visible && !document.hidden && autoPlay && !reducedMotion.matches) void start();
  }
  if (typeof IntersectionObserver !== 'undefined') {
    const observer = new IntersectionObserver(() => {
      const rect = media.getBoundingClientRect();
      const height = Math.min(innerHeight, rect.bottom) - Math.max(70, rect.top);
      visible = rect.height > 0 && height >= .35 * rect.height;
      if (height < .1 * rect.height && playing) pause(true);
      else tryAutoplay();
    }, { threshold: [0, .1, .35], rootMargin: '-70px 0px 0px' });
    observer.observe(media);
  }
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && playing) pause(true);
    else tryAutoplay();
  });
  reducedMotion.addEventListener('change', () => {
    if (playing && reducedMotion.matches) pause(true);
    else tryAutoplay();
  });
  enable(false);
  ready();
  return () => { if (playing || resumeAfterSeek) pause(true); };
}
