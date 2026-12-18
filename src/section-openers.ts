export function mountSectionNavigation() {
  const nav = document.querySelector<HTMLElement>('.section-nav')!;
  const items = [...nav.querySelectorAll('a')].map(link => ({
    link, target: document.getElementById(link.hash.slice(1))!,
  }));
  const toggle = nav.querySelector<HTMLButtonElement>('.section-toggle')!;
  let current: HTMLAnchorElement | undefined;

  function closeMenu() {
    if (toggle.getAttribute('aria-expanded') === 'true') toggle.setAttribute('aria-expanded', 'false');
  }

  function update() {
    const inIntro = items[0].target.getBoundingClientRect().top > 1;
    if (nav.hidden !== inIntro) {
      nav.hidden = inIntro;
      closeMenu();
    }
    if (inIntro) return;

    // The abstract and figure share Overview. Both tables and players share Experiments.
    const line = Math.min(116, innerHeight * .25);
    let active = items[0];
    for (const item of items) {
      if (item.target.getBoundingClientRect().top > line) break;
      active = item;
    }
    // The short citation can never scroll all the way to the top.
    if (scrollY + innerHeight >= document.documentElement.scrollHeight - 2) {
      active = items[items.length - 1];
    }
    if (current === active.link) return;
    current?.removeAttribute('aria-current');
    current = active.link;
    current.setAttribute('aria-current', 'location');
    // The first link is the brand above the list.
    nav.style.setProperty('--current-row', String(Math.max(0, items.indexOf(active) - 1)));
  }

  toggle.addEventListener('click', () => {
    toggle.setAttribute('aria-expanded', String(toggle.getAttribute('aria-expanded') !== 'true'));
  });
  document.addEventListener('click', event => {
    if (!toggle.contains(event.target as Node)) closeMenu();
  });
  nav.addEventListener('focusout', event => {
    if (!nav.contains(event.relatedTarget as Node | null)) closeMenu();
  });
  nav.addEventListener('keydown', event => {
    if (event.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
      closeMenu();
      toggle.focus();
    }
  });
  window.addEventListener('scroll', update, { passive: true });
  window.addEventListener('resize', update);
  window.addEventListener('hashchange', update);
  new ResizeObserver(update).observe(document.body);
  update();
}
