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
