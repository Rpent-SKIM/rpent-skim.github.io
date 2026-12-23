/* Titles, paragraphs and cards rise into place as they arrive; whatever arrives together follows in reading order.
   The interactive figures control their own motion. */
export function mountEnterMotion(root: HTMLElement) {
  if (typeof IntersectionObserver === 'undefined' || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const groups: [string, string][] = [
    ['#overview-title', 'rise'],
    ['#overview-video', 'rise'],
    ['#paper-abstract', 'rise'],
    ['#glance > h3', 'rise'],
    ['#glance .glance-intro', 'rise'],
    ['#method-figure', 'rise'],
    ['#method .section-head', 'rise'],
    ['#experiments .section-head', 'rise'],
    ['#results', 'rise'],
    ['.experiment-group-title', 'rise'],
    ['.experiment-analysis', 'rise'],
    ['.robot-workspace', 'rise'],
    ['.method-film', 'rise'],
    ['.experiment-workspace', 'rise'],
    ['.simulation-results', 'rise'],
    ['.paper-results', 'rise'],
    ['.citation', 'rise'],
    ['.footer', 'rise'],
  ];
  const observer = new IntersectionObserver(entries => {
    const arriving = entries.filter(entry => entry.isIntersecting).map(entry => entry.target as HTMLElement)
      .sort((a, b) => a.getBoundingClientRect().top - b.getBoundingClientRect().top);
    arriving.forEach((element, order) => {
      if (!element.style.getPropertyValue('--enter-delay')) element.style.setProperty('--enter-delay', `${Math.min(order, 4) * 90}ms`);
      element.classList.add('is-in');
      observer.unobserve(element);
    });
  }, { threshold: .12, rootMargin: '0px 0px -6% 0px' });
  for (const [selector, kind] of groups) {
    root.querySelectorAll<HTMLElement>(selector).forEach((element, index) => {
      // only animate what starts below the fold, so nothing already on screen blinks
      if (element.getBoundingClientRect().top < innerHeight) return;
      element.classList.add('enter', `enter-${kind}`);
      if (element.parentElement?.classList.contains('grid')) element.style.setProperty('--enter-delay', `${index * 90}ms`);
      observer.observe(element);
    });
  }
}
