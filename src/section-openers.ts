/* Section openers: the section name sits in a pinned side column on wide screens (on top on narrow ones),
   with a short progress line for how far you are through that section. The question becomes the first
   line of the section's content, at reading size. */
import './section-openers.css';

const esc = (text: string) => text.replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[c]!);

export function mountSectionOpeners(root: HTMLElement) {
  root.classList.add('openers-c');
  const tracked: { section: HTMLElement; line: HTMLElement }[] = [];
  root.querySelectorAll<HTMLElement>('.section-head').forEach(head => {
    const section = head.closest<HTMLElement>('section');
    const eyebrow = head.querySelector<HTMLElement>('.eyebrow');
    const h2 = head.querySelector<HTMLElement>('h2');
    if (!section || !h2) return;
    const title = h2.textContent!.replace(/\s+/g, ' ').trim();
    const [label, sub = ''] = eyebrow ? eyebrow.textContent!.split('·').map(part => part.trim()) : [title];
    const side = document.createElement('div');
    side.className = 'opener-side';
    side.innerHTML = `<b>${esc(label)}</b>${sub ? `<small>${esc(sub)}</small>` : ''}<i class="opener-track" aria-hidden="true"><i></i></i>`;
    if (eyebrow) eyebrow.replaceWith(side);
    else { head.prepend(side); h2.classList.add('opener-hidden'); }
    if (head.parentElement === section) section.classList.add('opener-grid');
    tracked.push({ section, line: side.querySelector<HTMLElement>('.opener-track > i')! });
  });
  let raf = 0;
  const update = () => {
    raf = 0;
    for (const { section, line } of tracked) {
      const r = section.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, (innerHeight * .35 - r.top) / Math.max(1, r.height - innerHeight * .5)));
      line.style.transform = `scaleY(${p.toFixed(4)})`;
    }
  };
  const schedule = () => { if (!raf) raf = requestAnimationFrame(update); };
  addEventListener('scroll', schedule, { passive: true });
  addEventListener('resize', schedule);
  update();
}
