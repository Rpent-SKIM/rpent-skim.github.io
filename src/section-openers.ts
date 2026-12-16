// The title can include inline emphasis for the key phrase in each chapter.
export function sectionHeading(id: string, label: string, title: string, intro?: string) {
  return `<header class="section-head">
    <p class="eyebrow">${label}</p>
    <h2 id="${id}-title">${title}</h2>${intro ? `<p class="section-intro">${intro}</p>` : ''}
  </header>`;
}

export function mountSectionNavigation() {
  const nav = document.querySelector<HTMLElement>('.section-nav')!;
  const items = [...nav.querySelectorAll('a')].map(link => ({
    link, target: document.getElementById(link.hash.slice(1))!,
  }));
  const abstract = document.querySelector<HTMLDetailsElement>('#paper-abstract')!;
  let current: HTMLAnchorElement | undefined;

  function update() {
    const inIntro = items[0].target.getBoundingClientRect().top > 1;
    if (nav.hidden !== inIntro) nav.hidden = inIntro;
    if (inIntro) return;

    // Keep the section heading active until its first subsection reaches the reading line.
    const line = Math.min(116, innerHeight * .25);
    let active = items[0];
    for (const item of items) {
      if (item.target.getBoundingClientRect().top > line) break;
      active = item;
    }
    // The short citation can never scroll all the way to the top.
    if (scrollY + innerHeight >= document.documentElement.scrollHeight - 2) {
      const atResults = location.hash === '#results' && document.getElementById('results')!.getBoundingClientRect().top >= -1;
      if (!atResults) active = items[items.length - 1];
    }
    if (current === active.link) return;
    current?.removeAttribute('aria-current');
    current = active.link;
    current.setAttribute('aria-current', 'location');
  }

  nav.querySelector('a[href="#paper-abstract"]')!.addEventListener('click', () => {
    abstract.open = true;
  });
  window.addEventListener('scroll', update, { passive: true });
  window.addEventListener('resize', update);
  window.addEventListener('hashchange', update);
  new ResizeObserver(update).observe(document.body);
  update();
}
