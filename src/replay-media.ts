export const preciseClock = (time: number) => {
  const tenths = Math.floor(time * 10 + .001);
  return `${Math.floor(tenths / 600)}:${((tenths % 600) / 10).toFixed(1).padStart(4, '0')}`;
};

export function mountReplayAutoplay(host: HTMLElement, videos: HTMLVideoElement[], play: HTMLButtonElement, start: () => Promise<void>) {
  if (typeof IntersectionObserver === 'undefined') return;
  let visible = false;
  let started = false;
  const observer = new IntersectionObserver(entries => {
    visible = entries.some(entry => entry.isIntersecting && entry.intersectionRatio >= .35);
    attempt();
  }, { threshold: .35, rootMargin: '-70px 0px 0px' });

  function attempt() {
    if (started || !visible || document.hidden || host.closest('[hidden]')) return;
    if (play.disabled || play.getAttribute('aria-pressed') === 'true') return;
    if (videos.some(video => video.readyState < 1 || video.error)) return;
    if (document.querySelector('#motion-toggle')?.getAttribute('aria-pressed') === 'true') return;
    started = true;
    observer.disconnect();
    void start();
  }

  videos.forEach(video => {
    video.addEventListener('loadedmetadata', attempt);
    video.addEventListener('play', () => { started = true; observer.disconnect(); }, { once: true });
  });
  document.addEventListener('visibilitychange', attempt);
  document.querySelector('#motion-toggle')?.addEventListener('click', () => queueMicrotask(attempt));
  observer.observe(videos[0]);
}

export const replayVideoRetryMarkup = `
  <div class="replay-video-retry" data-video-retry hidden>
    <p class="replay-note" role="status">A recording could not load.</p>
    <button class="button" type="button">Reload video</button>
  </div>`;

export function mountReplayVideoRetry(host: HTMLElement, videos: HTMLVideoElement[], pause: () => void) {
  const retry = host.querySelector<HTMLElement>('[data-video-retry]')!;
  function update() {
    retry.hidden = !videos.some(video => video.error);
  }
  videos.forEach(video => {
    video.addEventListener('error', () => { pause(); update(); });
    video.addEventListener('loadedmetadata', update);
  });
  retry.querySelector('button')!.addEventListener('click', () => {
    pause();
    const attempt = String(Date.now());
    for (const video of videos.filter(video => video.error)) {
      const url = new URL(video.src);
      url.searchParams.set('reload', attempt);
      video.preload = 'metadata';
      video.src = url.href;
    }
    update();
  });
  update();
}
