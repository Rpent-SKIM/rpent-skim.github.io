/* Light entrance motion for the content: blocks rise into place as they arrive, cards in a row follow
   one another, and the paper figure is uncovered top to bottom. Nothing moves when motion is reduced. */
export function mountEnterMotion(root: HTMLElement) {
  if (typeof IntersectionObserver === 'undefined' || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const groups: [string, string][] = [
    ['.request-demo', 'rise'],
    ['.paper-teaser', 'wipe'],
    ['#method .grid > .panel', 'rise'],
    ['.experiment-workspace', 'rise'],
    ['.simulation-results', 'rise'],
    ['.paper-results', 'rise'],
    ['.citation', 'rise'],
    ['.footer', 'rise'],
  ];
  const observer = new IntersectionObserver(entries => entries.forEach(entry => {
    if (!entry.isIntersecting) return;
    entry.target.classList.add('is-in');
    observer.unobserve(entry.target);
  }), { threshold: .12, rootMargin: '0px 0px -6% 0px' });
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
