/* Preview of section openers, chosen with ?h=… (no parameter keeps the current headers).
   Every option opens a section the same way: the heading arrives word by word like the opening narration.
   They differ in how the page keeps telling you which section you are in:
   a  the nav underlines the current section
   d  the sticky nav also shows a breadcrumb (SKIM. / At a Glance) and a progress line for the section
   e  once a heading has scrolled away, a slim bar with the section name and heading stays under the nav
   f  a vertical section label and progress line sit in the empty left margin (breadcrumb on narrow screens) */
import './section-openers.css';

const VARIANTS = ['a', 'd', 'e', 'f'] as const;
type Variant = typeof VARIANTS[number];
const emphasis: Record<string, string> = {
  glance: 'next request', method: 'useful records', experiments: 'runs', results: 'Less context', context: 'context consumption',
};
const esc = (text: string) => text.replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[c]!);
interface Chapter { section: HTMLElement; head: HTMLElement; h2: HTMLElement; label: string; title: string }

export function mountSectionOpeners(root: HTMLElement) {
  const param = new URLSearchParams(location.search).get('h');
  const variant = VARIANTS.find(v => v === param);
  mountSwitcher(variant);
  if (!variant) return;
  root.classList.add('openers-a', `openers-${variant}`);

  const chapters: Chapter[] = [];
  root.querySelectorAll<HTMLElement>('.section-head').forEach(head => {
    const section = head.closest<HTMLElement>('section');
    const h2 = head.querySelector<HTMLElement>('h2');
    if (!section || !h2 || section.hidden) return;
    const eyebrow = head.querySelector<HTMLElement>('.eyebrow');
    const title = h2.textContent!.replace(/\s+/g, ' ').trim();
    const label = eyebrow ? eyebrow.textContent!.split('·')[0].trim() : title;
    chapters.push({ section, head, h2, label, title });
    // rebuild the heading as words; the existing reveal observer still adds .is-revealed to the h2
    const key = emphasis[section.id];
    let html = esc(title);
    if (key && title.includes(key)) html = html.replace(esc(key), `<em>${esc(key)}</em>`);
    const holder = document.createElement('div'); holder.innerHTML = html;
    const parts: string[] = [];
    holder.childNodes.forEach(node => {
      const em = node.nodeType === 1;
      node.textContent!.split(/(\s+)/).forEach(t => parts.push(t.trim() ? `<span class="w">${em ? `<em>${esc(t)}</em>` : esc(t)}</span>` : t));
    });
    h2.innerHTML = parts.join('');
    h2.querySelectorAll<HTMLElement>('.w').forEach((w, i) => w.style.setProperty('--wi', String(i)));
    h2.style.setProperty('--wn', String(h2.querySelectorAll('.w').length));
  });

  const nav = root.querySelector<HTMLElement>('.content-nav')!;
  const links = [...nav.querySelectorAll<HTMLAnchorElement>('nav a')];
  const wordmark = nav.querySelector<HTMLElement>('.wordmark');

  // indicators
  let crumb: HTMLElement | null = null, crumbText: HTMLElement | null = null, bar: HTMLElement | null = null, rail: HTMLElement | null = null;
  const progressLine = document.createElement('i');
  progressLine.className = 'opener-progress';
  if (variant === 'd' || variant === 'f') {
    crumb = document.createElement('span');
    crumb.className = 'opener-crumb';
    crumb.innerHTML = '<span class="opener-crumb-sep">/</span><span class="opener-crumb-text"><span></span></span>';
    crumbText = crumb.querySelector<HTMLElement>('.opener-crumb-text')!;
    wordmark?.after(crumb);
    nav.append(progressLine);
  }
  if (variant === 'e') {
    bar = document.createElement('div');
    bar.className = 'opener-bar';
    bar.innerHTML = '<div class="opener-bar-inner"><b></b><span></span></div>';
    bar.append(progressLine);
    root.append(bar);
  }
  if (variant === 'f') {
    rail = document.createElement('div');
    rail.className = 'opener-rail';
    rail.innerHTML = '<span class="opener-rail-text"></span><i class="opener-rail-line"><i></i></i>';
    root.append(rail);
  }

  let current = -1, raf = 0;
  const setText = (holder: HTMLElement, text: string) => {
    // the new name slides up into place
    const next = document.createElement('span'); next.textContent = text; next.className = 'in';
    holder.querySelectorAll('span').forEach(old => { old.className = 'out'; setTimeout(() => old.remove(), 450); });
    holder.append(next);
    requestAnimationFrame(() => requestAnimationFrame(() => { next.className = ''; }));
  };
  function update() {
    raf = 0;
    const navBottom = nav.getBoundingClientRect().bottom;
    let index = -1;
    chapters.forEach((chapter, i) => { if (chapter.section.getBoundingClientRect().top <= navBottom + 24) index = i; });
    if (index >= 0 && chapters[index].section.getBoundingClientRect().bottom < navBottom) index = -1;
    const chapter = chapters[index];
    const rect = chapter?.section.getBoundingClientRect();
    const progress = rect ? Math.min(1, Math.max(0, (navBottom - rect.top) / Math.max(1, rect.height - (innerHeight - navBottom)))) : 0;
    progressLine.style.transform = `scaleX(${progress.toFixed(4)})`;
    if (index !== current) {
      current = index;
      links.forEach(link => link.classList.toggle('is-current', !!chapter && link.getAttribute('href') === `#${chapter.section.id}`));
      if (crumb && crumbText) { crumb.classList.toggle('on', !!chapter); if (chapter) setText(crumbText, chapter.label); }
      if (bar && chapter) { bar.querySelector('b')!.textContent = chapter.label; bar.querySelector('span')!.textContent = chapter.title; }
      if (rail && chapter) rail.querySelector('.opener-rail-text')!.textContent = chapter.label;
    }
    if (bar) {
      const past = !!chapter && chapter.h2.getBoundingClientRect().bottom < navBottom;
      bar.classList.toggle('on', past);
      bar.style.top = `${Math.max(0, navBottom).toFixed(1)}px`;
    }
    if (rail) {
      const shell = chapter ? chapter.section.getBoundingClientRect().left + parseFloat(getComputedStyle(chapter.section).paddingLeft) : 0;
      rail.classList.toggle('on', !!chapter && shell >= 56);
      rail.style.left = `${(shell / 2).toFixed(1)}px`;
      rail.style.top = `${navBottom.toFixed(1)}px`;
      rail.querySelector<HTMLElement>('.opener-rail-line > i')!.style.transform = `scaleY(${progress.toFixed(4)})`;
      crumb?.classList.toggle('wide', shell >= 56);
    }
  }
  const schedule = () => { if (!raf) raf = requestAnimationFrame(update); };
  addEventListener('scroll', schedule, { passive: true });
  addEventListener('resize', schedule);
  update();
}

function mountSwitcher(current: Variant | undefined) {
  if (!new URLSearchParams(location.search).has('h')) return;
  const bar = document.createElement('nav');
  bar.className = 'opener-switch';
  bar.setAttribute('aria-label', 'Section opener preview');
  const options: [string, string][] = [['', 'Current'], ['a', 'A'], ['d', 'D · Breadcrumb'], ['e', 'E · Title bar'], ['f', 'F · Margin']];
  bar.innerHTML = options.map(([v, name]) => {
    const url = new URL(location.href); url.searchParams.set('h', v || 'none'); url.hash = 'glance';
    return `<a href="${url.pathname}${url.search}${url.hash}"${(current ?? '') === v ? ' aria-current="true"' : ''}>${name}</a>`;
  }).join('');
  document.body.append(bar);
}
