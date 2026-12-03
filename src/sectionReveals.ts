// Animate content inside each section, leaving sticky containers and scrubbed titles alone.
// Elements stay readable before observation, on deep links and during keyboard navigation.
export function bindSectionReveals(root: HTMLElement) {
  const groups = [
    '.hero-kpis > div',
    '.workbench > :is(header,.ops-toolbar,.preset-detail,.wb-tabs)',
    '#systems [data-section-motion] > *',
    '.offering-selector',
    '.ops-panel > :is(.ops-heading,.ops-toolbar)',
    '.scenario-grid > div',
    '.blueprint-grid > div',
    '.scope-portrait-card',
    '#verticals > :is(header,.wb-tabs,.industry-deck)',
    '#index > header > *',
    '.book-stage-wrap, .principle-portrait-card',
    'footer.ops-toolbar > a',
  ];
  const delays = new Map<Element, number>();
  const running = new Set<Animation>();
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      const element = entry.target;
      observer.unobserve(element);
      if (element.contains(document.activeElement)) continue;
      // Individual translate composes with the heading's GSAP transform.
      const animation = element.animate([
        { opacity: 0, translate: '0 16px' },
        { opacity: 1, translate: '0 0' },
      ], { duration: 520, delay: delays.get(element), easing: 'cubic-bezier(.2,.75,.2,1)', fill: 'backwards' });
      running.add(animation);
      animation.onfinish = () => running.delete(animation);
    }
  }, { rootMargin: '0px 0px -4% 0px' });

  for (const selector of groups) {
    root.querySelectorAll(selector).forEach((element, i) => {
      delays.set(element, (i % 4) * 65);
      observer.observe(element);
    });
  }
  return () => {
    observer.disconnect();
    running.forEach(animation => animation.cancel());
  };
}
