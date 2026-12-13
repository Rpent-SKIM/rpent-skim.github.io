/* Preview of three ways to open a section, chosen with ?h=a|b|c (no parameter keeps the current headers).
   A: the heading arrives word by word like the opening narration; the nav marks the current section.
   B: a rule carries the section name; heading left, explanation right.
   C: the section name is pinned in a side column; the heading becomes the first line of the content. */
import './section-openers.css';

type Variant = 'a' | 'b' | 'c';
const emphasis: Record<string, string> = {
  glance: 'next request', method: 'useful records', experiments: 'runs', results: 'Less context', context: 'context consumption',
};
const esc = (text: string) => text.replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[c]!);

export function mountSectionOpeners(root: HTMLElement) {
  const param = new URLSearchParams(location.search).get('h');
  const variant = (['a', 'b', 'c'] as const).find(v => v === param) as Variant | undefined;
  mountSwitcher(variant);
  if (!variant) return;
  root.classList.add(`openers-${variant}`);

  root.querySelectorAll<HTMLElement>('.section-head').forEach(head => {
    const section = head.closest<HTMLElement>('section');
    const id = section?.id ?? '';
    const eyebrow = head.querySelector<HTMLElement>('.eyebrow');
    const h2 = head.querySelector<HTMLElement>('h2');
    if (!h2) return;
    const [label, sub = ''] = eyebrow ? eyebrow.textContent!.split('·').map(part => part.trim()) : [h2.textContent!.trim()];
    const title = h2.textContent!.replace(/\s+/g, ' ').trim();

    if (variant === 'a') {
      // keep the h2 element (the existing observer reveals it), but rebuild it as words
      const key = emphasis[id];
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
    } else if (variant === 'b') {
      h2.textContent = title;
      if (eyebrow) {
        const rule = document.createElement('div');
        rule.className = 'opener-rule';
        rule.innerHTML = `<span>${esc(label)}</span>${sub ? `<span>${esc(sub)}</span>` : ''}`;
        eyebrow.replaceWith(rule);
      }
      const split = document.createElement('div');
      split.className = 'opener-split';
      const intro = head.querySelector<HTMLElement>('.section-intro');
      h2.before(split); split.append(h2); if (intro) split.append(intro);
    } else {
      h2.textContent = title;
      const side = document.createElement('div');
      side.className = 'opener-side';
      side.innerHTML = `<b>${esc(label)}</b>${sub ? `<small>${esc(sub)}</small>` : ''}`;
      if (eyebrow) eyebrow.replaceWith(side);
      else { head.prepend(side); h2.classList.add('opener-hidden'); }
      if (section && head.parentElement === section) section.classList.add('opener-grid');
    }
  });

  if (variant === 'a' && typeof IntersectionObserver !== 'undefined') {
    // the nav underlines the section in view, standing in for the removed labels
    const links = [...root.querySelectorAll<HTMLAnchorElement>('.content-nav nav a')];
    const spy = new IntersectionObserver(entries => entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      links.forEach(link => link.classList.toggle('is-current', link.getAttribute('href') === `#${entry.target.id}`));
    }), { rootMargin: '-40% 0px -55% 0px' });
    links.forEach(link => { const target = root.querySelector(link.getAttribute('href')!); if (target) spy.observe(target); });
  }
}

function mountSwitcher(current: Variant | undefined) {
  if (!new URLSearchParams(location.search).has('h')) return;
  const bar = document.createElement('nav');
  bar.className = 'opener-switch';
  bar.setAttribute('aria-label', 'Section opener preview');
  const options: [string, string][] = [['', 'Current'], ['a', 'A · Narration'], ['b', 'B · Split'], ['c', 'C · Side title']];
  bar.innerHTML = options.map(([v, name]) => {
    const url = new URL(location.href); url.searchParams.set('h', v || 'none'); url.hash = 'glance';
    const on = (current ?? '') === v;
    return `<a href="${url.pathname}${url.search}${url.hash}"${on ? ' aria-current="true"' : ''}>${name}</a>`;
  }).join('');
  document.body.append(bar);
}
