import './method-figure.css';

const playIcon = 'M3 1.5 14 8 3 14.5Z';
const pauseIcon = 'M3 2h3.5v12H3zM9.5 2H13v12H9.5z';
const expandIcon = 'M9 4H4V9M15 4H20V9M4 15V20H9M20 15V20H15';
const closeIcon = 'M5 5L19 19M5 19L19 5';

export const displayTime = (t: number) => Math.floor(t / 60) + ':' + String(Math.floor(t % 60)).padStart(2, '0');

export function methodToolbar(end: number, chapters = '', stage = '') {
  return `<figcaption class="method-toolbar">
    <button type="button" data-figure-play disabled>
      <svg aria-hidden="true" viewBox="0 0 16 16"><path d="${playIcon}"/></svg><span>Play</span>
    </button>
    ${chapters}
    <label class="scrub">
      <input type="range" min="0" max="${end}" step="0.01" value="0" aria-label="Playback position in seconds" disabled>
      <span>0:00 / ${displayTime(end)}</span>
    </label>
    ${stage}
    <button type="button" data-figure-expand aria-label="Expand figure" disabled>
      <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="${expandIcon}"/></svg>
    </button>
  </figcaption>`;
}

// Both readers use the same controls, but the figure and the film keep separate clocks.
export function mountMethodControls(host: HTMLElement) {
  const reader = host.querySelector<HTMLElement>('figure')!;
  const toolbar = reader.querySelector<HTMLElement>('.method-toolbar')!;
  const play = toolbar.querySelector<HTMLButtonElement>('[data-figure-play]')!;
  const playText = play.querySelector('span')!;
  const playGlyph = play.querySelector('path')!;
  const seek = toolbar.querySelector<HTMLInputElement>('.scrub input')!;
  const clock = toolbar.querySelector('.scrub span')!;
  const expand = toolbar.querySelector<HTMLButtonElement>('[data-figure-expand]')!;
  const dialog = host.querySelector<HTMLDialogElement>('dialog')!;
  const name = reader.querySelector('video') ? 'video' : 'figure';
  expand.setAttribute('aria-label', 'Expand ' + name);
  toolbar.querySelectorAll('button,input').forEach(control => control.removeAttribute('disabled'));

  function showPosition(time: number) {
    seek.value = time.toFixed(2);
    const stamp = displayTime(time) + ' / ' + displayTime(Number(seek.max));
    if (clock.textContent !== stamp) {
      clock.textContent = stamp;
      seek.setAttribute('aria-valuetext', stamp);
    }
  }

  function showPlayback(playing: boolean, ended: boolean) {
    const label = playing ? 'Pause' : ended ? 'Replay' : 'Play';
    if (playText.textContent === label) return;
    playText.textContent = label;
    playGlyph.setAttribute('d', playing ? pauseIcon : playIcon);
  }

  function showExpanded(expanded: boolean) {
    expand.setAttribute('aria-label', (expanded ? 'Close expanded ' : 'Expand ') + name);
    expand.querySelector('path')!.setAttribute('d', expanded ? closeIcon : expandIcon);
    expand.focus({ preventScroll: true });
  }
  function openDialog() {
    host.style.minHeight = host.offsetHeight + 'px';
    dialog.append(reader);
    dialog.showModal();
    showExpanded(true);
  }
  reader.addEventListener('fullscreenchange', () => showExpanded(document.fullscreenElement === reader));
  expand.addEventListener('click', () => {
    if (dialog.open) dialog.close();
    else if (document.fullscreenElement === reader) void document.exitFullscreen();
    else if (name === 'video' && document.fullscreenEnabled) void reader.requestFullscreen().catch(openDialog);
    else openDialog();
  });
  dialog.addEventListener('close', () => {
    host.prepend(reader);
    host.style.removeProperty('min-height');
    showExpanded(false);
  });

  return { toolbar, play, seek, showPosition, showPlayback };
}
